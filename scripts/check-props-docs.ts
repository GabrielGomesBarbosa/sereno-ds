/**
 * Fails when the prop tables of the docs drift from the real `*Props` types (#137).
 *
 * The props of each component are written by hand in `apps/docs/src/design-system/catalog/<slug>.ts`. This reads the
 * exported `*Props` types of `@sereno-ds/ui` with the TypeScript compiler API and checks, for each component with a page:
 *   - every prop its types declare themselves has a row (`missing`), unless it is in the allow-list with a reason;
 *   - every prop a row documents is one the component has, own or inherited (`stale`: renamed or removed).
 * A sub-component's props (`SidebarNav.Item`, `Dialog.Header`) are documented under the parent: its `*Props` types belong to it.
 * An allow-list entry that excuses nothing any more fails too, so the list cannot rot.
 *
 * Run: `npm run check:props-docs`. Fix a failure by adding or removing the row in the catalogue file, or, for a prop that
 * should not have one, an entry with its reason in `scripts/props-docs-allowlist.json`. The descriptions are not checked.
 */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { COMPONENTS } from '../apps/docs/src/design-system/catalog.ts';
import { compareComponent, documentedProps, ownerOf } from './props-docs-lib.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const UI = join(ROOT, 'packages/ui');
const ALLOW: Record<string, { missing?: Record<string, string>; stale?: Record<string, string> }> = JSON.parse(
  readFileSync(join(ROOT, 'scripts/props-docs-allowlist.json'), 'utf8'),
);

// The types of the package, the way `tsc` reads them (its own tsconfig).
const configFile = ts.readConfigFile(join(UI, 'tsconfig.json'), ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, UI);
const program = ts.createProgram([join(UI, 'src/index.ts')], parsed.options);
const checker = program.getTypeChecker();
const entry = program.getSourceFile(join(UI, 'src/index.ts'));
if (!entry) throw new Error('packages/ui/src/index.ts not found');
const moduleSymbol = checker.getSymbolAtLocation(entry);
if (!moduleSymbol) throw new Error('packages/ui/src/index.ts has no exports');

/** Declared in this package, not in `@types/react` or the DOM lib: the props the component adds itself. */
const isOwn = (sym: ts.Symbol) =>
  (sym.declarations ?? []).some((d) => {
    const file = d.getSourceFile().fileName;
    return file.startsWith(join(UI, 'src')) && !file.includes('node_modules');
  });

const names = COMPONENTS.map((c) => c.name);
type Found = { own: Set<string>; all: Set<string>; types: string[]; symbols: Map<string, ts.Symbol> };
const found = new Map<string, Found>();
for (const exported of checker.getExportsOfModule(moduleSymbol)) {
  const sym = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
  const owner = ownerOf(exported.name, names);
  if (!owner || !(sym.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias))) continue;
  const props = checker.getPropertiesOfType(checker.getDeclaredTypeOfSymbol(sym));
  const entryFor = found.get(owner) ?? { own: new Set<string>(), all: new Set<string>(), types: [], symbols: new Map<string, ts.Symbol>() };
  for (const p of props) {
    entryFor.all.add(p.name);
    if (isOwn(p)) {
      entryFor.own.add(p.name);
      if (!entryFor.symbols.has(p.name)) entryFor.symbols.set(p.name, p);
    }
  }
  entryFor.types.push(exported.name);
  found.set(owner, entryFor);
}

/**
 * The props of a compound component's parts (`Table.HeaderCell`, `Dialog.Footer`): the package does not export their `*Props`
 * types, so they are read from the component itself. `Table` is a function with the parts as properties, and each part is a
 * component whose first parameter is its props.
 */
function addParts(component: string, valueSymbol: ts.Symbol, into: Found) {
  const type = checker.getTypeOfSymbol(valueSymbol);
  for (const part of checker.getPropertiesOfType(type)) {
    const partType = checker.getTypeOfSymbol(part);
    for (const signature of partType.getCallSignatures()) {
      const param = signature.getParameters()[0];
      if (!param) continue;
      const propsType = checker.getTypeOfSymbolAtLocation(param, param.valueDeclaration ?? entry!);
      for (const p of checker.getPropertiesOfType(propsType)) {
        into.all.add(p.name);
        if (isOwn(p)) {
          into.own.add(p.name);
          if (!into.symbols.has(p.name)) into.symbols.set(p.name, p);
        }
      }
      into.types.push(`${component}.${part.name}`);
    }
  }
}
for (const exported of checker.getExportsOfModule(moduleSymbol)) {
  const sym = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
  const f = found.get(exported.name);
  if (f && sym.flags & ts.SymbolFlags.Value) addParts(exported.name, sym, f);
}

/** What every component is excused from (the "*" entry): `children`, which is the content of the element, not a setting. */
const WILD = ALLOW['*'] ?? {};
const allowFor = (name: string) => ({ missing: { ...WILD.missing, ...ALLOW[name]?.missing }, stale: { ...WILD.stale, ...ALLOW[name]?.stale } });
const wildUsed = new Set<string>();

const problems: string[] = [];
const seenAllow = new Set<string>(['*']);
for (const meta of COMPONENTS) {
  const f = found.get(meta.name);
  if (!f) {
    problems.push(`${meta.name}: no exported *Props type found: the check cannot compare it with its page (is it exported from packages/ui/src/index.ts?)`);
    continue;
  }
  seenAllow.add(meta.name);
  const documented = documentedProps(meta.props);
  const r = compareComponent({ own: [...f.own], all: [...f.all], documented, allow: allowFor(meta.name) });
  // A "*" entry is judged over all the components together: it is unused only if no component needs it.
  for (const p of Object.keys(WILD.missing ?? {})) if (f.own.has(p) && !documented.includes(p)) wildUsed.add(`missing: ${p}`);
  for (const p of Object.keys(WILD.stale ?? {})) if (!f.all.has(p) && documented.includes(p)) wildUsed.add(`stale: ${p}`);
  r.unusedAllow = r.unusedAllow.filter((e) => {
    const p = e.slice(e.indexOf(': ') + 2);
    const kind = e.startsWith('missing') ? 'missing' : 'stale';
    return !((WILD as Record<string, Record<string, string>>)[kind]?.[p] !== undefined && ALLOW[meta.name]?.[kind]?.[p] === undefined);
  });
  for (const p of r.missing) problems.push(`${meta.name}.${p}: a prop of the component with no row in catalog/${meta.slug}.ts`);
  for (const p of r.stale) problems.push(`${meta.name}.${p}: documented in catalog/${meta.slug}.ts, but the component has no such prop (renamed or removed?)`);
  for (const p of r.unusedAllow) problems.push(`${meta.name}: the allow-list entry "${p}" excuses nothing any more: delete it from scripts/props-docs-allowlist.json`);
}
for (const name of Object.keys(ALLOW)) {
  if (!seenAllow.has(name)) problems.push(`${name}: in scripts/props-docs-allowlist.json but it is not a component with a page`);
}
for (const kind of ['missing', 'stale'] as const) {
  for (const p of Object.keys(WILD[kind] ?? {})) {
    if (!wildUsed.has(`${kind}: ${p}`)) problems.push(`*: the allow-list entry "${kind}: ${p}" excuses no component any more: delete it from scripts/props-docs-allowlist.json`);
  }
}

// `--explain`: for each prop with no row, its declaration and its doc comment, to write the row from.
if (process.argv.includes('--explain')) {
  for (const meta of COMPONENTS) {
    const f = found.get(meta.name);
    if (!f) continue;
    const r = compareComponent({ own: [...f.own], all: [...f.all], documented: documentedProps(meta.props), allow: allowFor(meta.name) });
    for (const p of r.missing) {
      const sym = f.symbols.get(p);
      if (!sym) continue;
      const type = checker.typeToString(checker.getTypeOfSymbol(sym), undefined, ts.TypeFormatFlags.NoTruncation);
      const doc = ts.displayPartsToString(sym.getDocumentationComment(checker)).replace(/\s+/g, ' ').trim();
      console.log(`${meta.name}.${p}${sym.flags & ts.SymbolFlags.Optional ? '?' : ''}: ${type}\n    ${doc || '(no doc comment)'}`);
    }
  }
  process.exit(0);
}

if (problems.length) {
  console.error(`check-props-docs: the prop tables of the docs drift from the types (${problems.length}):\n  ${problems.join('\n  ')}`);
  console.error('\n  Add or remove the row in the catalogue file; for a prop that should not have one, add an entry with its reason to scripts/props-docs-allowlist.json.');
  process.exit(1);
}
console.log(`check-props-docs: ok (${COMPONENTS.length} components, ${[...found.values()].reduce((n, f) => n + f.own.size, 0)} props declared, all documented or allowed).`);
