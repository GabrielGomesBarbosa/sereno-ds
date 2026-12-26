#!/usr/bin/env node
/**
 * The packages the way a consumer uses them (#183): packs `@sereno-ds/tokens` and `@sereno-ds/ui`, installs the tarballs in a
 * fresh folder with React 18 and again with React 19, and checks that they can be imported, type-checked, rendered and bundled.
 * `@sereno-ds/ui` declares `react >=18` as a peer; the suite of the repo runs on React 19 only, so without this the 18 was a
 * promise nobody tested.
 *
 *   npm run check:consumer                 both majors, and the unit suite of packages/ui on React 18
 *   node scripts/consumer-smoke.mjs --react 18 --skip-unit      one major, consumer checks only
 *   node scripts/consumer-smoke.mjs --keep                       leave the folder to look at it (the path is printed)
 *
 * Needs the packages built (`npm run build`) and the network (npm install). Per major:
 *   1. the installed package exports exactly the names of the built one (no file of the tarball lost);
 *   2. `tsc --noEmit` on `scripts/consumer/types.tsx` with `skipLibCheck: false` and the `@types/react` of that major;
 *   3. the smoke suite of the package (every component rendered, plus axe) against the INSTALLED package;
 *   4. `vite build` of a tiny app that imports components, the two stylesheets and the tokens.
 * Then, once, the whole unit suite of packages/ui in an isolated copy with React 18 (a real install: an alias to a second copy of
 * React mixes the two and fails with "a React element from an older version").
 */
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { diffKeys, parseArgs, rewriteSmokeImport, withReact18 } from './consumer-lib.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURES = join(ROOT, 'scripts', 'consumer');
const opts = parseArgs(process.argv.slice(2));

/** What the consumer installs besides the two tarballs and React. Majors are pinned where a newer one needs another Node. */
const TOOLS = ['lucide-react@^1', 'typescript@5', 'vite@6', 'vitest@^4.1.12', 'jsdom@^25', '@testing-library/react@^16', '@testing-library/jest-dom@^6', 'jest-axe@^11', 'axe-core@^4'];

const results = [];

function sh(cmd, args, { cwd, input } = {}) {
  const r = spawnSync(cmd, args, { cwd, input, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, shell: process.platform === 'win32' });
  if (r.status !== 0) {
    const tail = `${r.stdout ?? ''}\n${r.stderr ?? ''}`.trim().split('\n').slice(-40).join('\n');
    throw new Error(`${cmd} ${args.join(' ')} (in ${cwd ?? '.'}) exited ${r.status}\n${tail}`);
  }
  return r.stdout.trim();
}

/** Runs one check, prints PASS or FAIL with the time it took, and keeps going: one failure must not hide the others. */
function step(label, fn) {
  const t0 = Date.now();
  try {
    fn();
    results.push({ label, ok: true });
    console.log(`  PASS  ${label}  (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
    return true;
  } catch (e) {
    results.push({ label, ok: false, error: e.message });
    console.log(`  FAIL  ${label}  (${((Date.now() - t0) / 1000).toFixed(1)}s)\n${e.message.split('\n').map((l) => '        ' + l).join('\n')}`);
    return false;
  }
}

function exportsOf(dir, specifier) {
  const out = sh('node', ['--input-type=module', '-e', `import * as m from ${JSON.stringify(specifier)}; console.log(JSON.stringify(Object.keys(m).sort()));`], { cwd: dir });
  return JSON.parse(out);
}

// ── preconditions ─────────────────────────────────────────────────────────────────────────────────────────────────────────
for (const f of ['packages/ui/dist/index.js', 'packages/ui/dist/styles.css', 'packages/tokens/dist/breakpoints.js']) {
  if (!existsSync(join(ROOT, f))) {
    console.error(`${f} is missing: run "npm run build" first (the tarballs pack the built files).`);
    process.exit(2);
  }
}

const work = mkdtempSync(join(tmpdir(), 'sereno-consumer-'));
console.log(`consumer check in ${work}`);

// ── the tarballs, exactly as npm would publish them ───────────────────────────────────────────────────────────────────────
const tarballs = join(work, 'tarballs');
mkdirSync(tarballs);
const packed = {};
for (const pkg of ['tokens', 'ui']) {
  // --ignore-scripts: the packages are already built, and `prepack` would build them again.
  const name = sh('npm', ['pack', '--ignore-scripts', '--pack-destination', tarballs], { cwd: join(ROOT, 'packages', pkg) }).split('\n').pop();
  packed[pkg] = join(tarballs, name);
}
const builtUi = exportsOf(ROOT, pathToFileURL(join(ROOT, 'packages/ui/dist/index.js')).href);

// ── one fresh app per React major ─────────────────────────────────────────────────────────────────────────────────────────
for (const major of opts.majors) {
  console.log(`\nReact ${major}`);
  const dir = join(work, `react${major}`);
  mkdirSync(join(dir, 'test'), { recursive: true });
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: `consumer-react${major}`, private: true, type: 'module' }, null, 2));

  const installed = step(`install the tarballs with react@${major}`, () => {
    sh('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error', packed.tokens, packed.ui, `react@${major}`, `react-dom@${major}`, `@types/react@${major}`, `@types/react-dom@${major}`, ...TOOLS], { cwd: dir });
    const got = JSON.parse(readFileSync(join(dir, 'node_modules/react/package.json'), 'utf8')).version;
    if (!got.startsWith(`${major}.`)) throw new Error(`asked for React ${major} and got ${got}`);
  });
  if (!installed) continue;

  step('the installed package exports what the built one does', () => {
    const { missing, unexpected } = diffKeys(builtUi, exportsOf(dir, '@sereno-ds/ui'));
    if (missing.length || unexpected.length) throw new Error(`missing from the tarball: ${missing.join(', ') || '-'}\nnot in the build: ${unexpected.join(', ') || '-'}`);
    // the second package has one JS entry, and the css entries have to resolve through its `exports`
    sh('node', ['--input-type=module', '-e', "const b = await import('@sereno-ds/tokens/breakpoints'); if (b.breakpoints.md !== 768) process.exit(3); const t = await import('@sereno-ds/tokens/theme'); if (t.createPalette('#4a55b4')[600] !== '#4A55B4') process.exit(4); if (t.fitTheme(t.createPalette('#EAB308')).overrides.light['--interactive-primary-fg'] !== '#0F1220') process.exit(5); if (!t.createTheme().css.includes('--radius-factor: 1;')) process.exit(6); if (t.decodeTheme(t.encodeTheme({ brand: '#0D9488', radius: 'large' })).radius !== 'large' || t.decodeTheme('broken') !== null) process.exit(7); import.meta.resolve('@sereno-ds/tokens/tokens.css'); import.meta.resolve('@sereno-ds/ui/styles.css');"], { cwd: dir });
  });

  cpSync(join(FIXTURES, 'types.tsx'), join(dir, 'types.tsx'));
  cpSync(join(FIXTURES, 'tsconfig.json'), join(dir, 'tsconfig.json'));
  step(`type-check against @types/react ${major} (skipLibCheck: false)`, () => {
    sh('npx', ['tsc', '-p', 'tsconfig.json'], { cwd: dir });
  });

  cpSync(join(FIXTURES, 'vitest.config.mjs'), join(dir, 'vitest.config.mjs'));
  cpSync(join(ROOT, 'packages/ui/src/test/setup.ts'), join(dir, 'test/setup.ts'));
  writeFileSync(join(dir, 'test/components.smoke.test.tsx'), rewriteSmokeImport(readFileSync(join(ROOT, 'packages/ui/src/test/components.smoke.test.tsx'), 'utf8')));
  step(`the smoke suite (every component, axe) on the installed package, React ${major}`, () => {
    sh('npx', ['vitest', 'run'], { cwd: dir });
  });

  for (const f of ['index.html', 'main.tsx', 'vite.config.mjs']) cpSync(join(FIXTURES, f), join(dir, f));
  step('vite build of an app that imports the package, its stylesheets and the tokens', () => {
    sh('npx', ['vite', 'build'], { cwd: dir });
    const assets = readdirSync(join(dir, 'dist-app/assets'));
    const css = assets.filter((a) => a.endsWith('.css')).map((a) => readFileSync(join(dir, 'dist-app/assets', a), 'utf8')).join('\n');
    if (!assets.some((a) => a.endsWith('.js'))) throw new Error('the build made no JS');
    if (!css.includes('.sereno-') || !css.includes('--space-')) throw new Error('the bundle has no stylesheet of the package or no tokens');
  });
}

// ── the unit suite of packages/ui on React 18, in an isolated copy ───────────────────────────────────────────────────────
if (opts.unit) {
  console.log('\nunit suite of packages/ui on React 18');
  const copy = join(work, 'unit18');
  const ui = join(copy, 'packages', 'ui');
  mkdirSync(ui, { recursive: true });
  cpSync(join(ROOT, 'tsconfig.base.json'), join(copy, 'tsconfig.base.json'));
  cpSync(join(ROOT, 'packages/ui'), ui, { recursive: true, filter: (src) => !/(^|\/)(node_modules|dist)(\/|$)|\.tgz$|tsbuildinfo$/.test(src.slice(ROOT.length)) });
  writeFileSync(join(ui, 'package.json'), JSON.stringify(withReact18(JSON.parse(readFileSync(join(ROOT, 'packages/ui/package.json'), 'utf8'))), null, 2));
  const ready = step('install packages/ui with react@18', () => {
    sh('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: ui });
    const got = JSON.parse(readFileSync(join(ui, 'node_modules/react/package.json'), 'utf8')).version;
    if (!got.startsWith('18.')) throw new Error(`asked for React 18 and got ${got}`);
  });
  if (ready) {
    step('every unit test of packages/ui on React 18', () => {
      sh('npx', ['vitest', 'run'], { cwd: ui });
    });
  }
}

// ── result ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const failed = results.filter((r) => !r.ok);
if (opts.keep) console.log(`\nleft in ${work}`);
else rmSync(work, { recursive: true, force: true });
console.log(`\n${results.length - failed.length} of ${results.length} checks passed.`);
process.exit(failed.length ? 1 : 0);
