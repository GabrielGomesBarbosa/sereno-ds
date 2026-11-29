/**
 * The contract of the semantic layer (#197): which step of which scale each semantic token reads, in the light and in the dark theme.
 * `scripts/theming-contract.test.mjs` regenerates the table into `docs/theming.md` and fails when the file is out of date;
 * `npm run gen:theming` rewrites it. Pure functions, with tests.
 */

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** The `--name: value;` declarations of a block, in order. */
function declarationsOf(block) {
  return [...block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]);
}

/** Splits `colors.css` into the ramps and the two semantic layers. */
export function parseColors(css) {
  const plain = stripComments(css);
  const blocks = [...plain.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim(), body: m[2] }));
  const light = blocks.find((b) => b.selector.startsWith(':root'));
  const dark = blocks.find((b) => b.selector === '[data-theme="dark"]');
  if (!light || !dark) throw new Error('colors.css no longer has a `:root` block and a `[data-theme="dark"]` block');
  const lightDecl = declarationsOf(light.body);
  const isRamp = ([name]) => /^--(brand|accent|neutral|green|amber|red|violet)-\d+$/.test(name);
  const scales = {};
  for (const [name, value] of lightDecl.filter(isRamp)) {
    const [, scale, step] = /^--([a-z]+)-(\d+)$/.exec(name);
    (scales[scale] ||= []).push({ step: Number(step), value });
  }
  return {
    scales,
    light: Object.fromEntries(lightDecl.filter((d) => !isRamp(d))),
    dark: Object.fromEntries(declarationsOf(dark.body)),
  };
}

/** `var(--brand-600)` is `brand-600`; a mix says what it mixes; anything else is a literal. */
export function describe(value) {
  if (value === undefined) return 'same as light';
  const ref = /^var\(--([a-z]+-\d+)\)$/.exec(value);
  if (ref) return ref[1];
  const other = /^var\(--([a-z0-9-]+)\)$/.exec(value);
  if (other) return other[1];
  const mix = /^color-mix\(in srgb,\s*var\(--([a-z]+-\d+)\)\s*(\d+)%,\s*(transparent|var\(--([a-z]+-\d+)\))\)$/.exec(value);
  if (mix) return `${mix[1]} ${mix[2]}% over ${mix[4] ?? 'transparent'}`;
  const ring = /^0 0 0 (\d+)px color-mix\(in srgb,\s*var\(--([a-z]+-\d+)\)\s*(\d+)%,\s*transparent\)$/.exec(value);
  if (ring) return `${ring[1]}px ring of ${ring[2]} at ${ring[3]}%`;
  if (/^#[0-9a-fA-F]{3,8}$/.test(value)) return `literal ${value.toUpperCase()}`;
  if (/^rgba?\(/.test(value)) return `literal ${value}`;
  return `\`${value}\``;
}

/** Which scale a description reads: `brand`, `accent`, `neutral`, `status`, or `none` for a literal. */
export function scaleOf(text) {
  const m = /^(brand|accent|neutral|green|amber|red|violet)-/.exec(text);
  if (m) return m[1];
  return /(brand|accent|neutral|green|amber|red|violet)-\d/.test(text) ? (/(brand|accent|neutral|green|amber|red|violet)-\d/.exec(text))[1] : 'none';
}

const FAMILIES = [
  ['bg', 'Backgrounds'],
  ['text', 'Text'],
  ['border', 'Borders'],
  ['interactive', 'Interactive fills'],
  ['status', 'Status tones'],
  ['focus', 'Focus rings'],
];

/** The steps of the brand and accent scales that a component reads directly, bypassing the semantic layer: `[{ file, scale, step }]`. */
export function findDirectReads(files) {
  const out = [];
  for (const { path, source } of files) {
    // block comments, then `//` comments (a line of them, or the end of a line: a `//` after whitespace, never the one of a URL)
    const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
    for (const m of code.matchAll(/var\(--(brand|accent)-(\d+)\)/g)) out.push({ file: path, scale: m[1], step: Number(m[2]) });
  }
  const seen = new Set();
  return out.filter((r) => !seen.has(`${r.file}|${r.scale}|${r.step}`) && seen.add(`${r.file}|${r.scale}|${r.step}`)).sort((a, b) => a.file.localeCompare(b.file) || a.step - b.step);
}

/** The markdown of the contract: the scales, then the semantic tokens of each family with the light and the dark reading. */
export function renderContract(parsed, directReads = []) {
  const out = [];
  out.push('### The scales', '', '| Scale | Steps |', '|---|---|');
  for (const [name, steps] of Object.entries(parsed.scales)) out.push(`| \`--${name}-*\` | ${steps.map((s) => s.step).join(', ')} (${steps.length}) |`);
  out.push('', '### The semantic layer', '', 'Each token below is what a component reads. `light` and `dark` say what it points to in each theme: a step of a scale (`brand-600`), a mix of a step over a surface, or a literal colour.', '');
  const names = Object.keys(parsed.light);
  for (const [prefix, title] of FAMILIES) {
    const rows = names.filter((n) => n.startsWith(`--${prefix}-`) && n !== '--focus-ring-accent' || (prefix === 'focus' && n === '--focus-ring-accent'));
    if (!rows.length) continue;
    out.push(`#### ${title}`, '', '| Token | Light | Dark |', '|---|---|---|');
    for (const n of rows) out.push(`| \`${n}\` | ${describe(parsed.light[n])} | ${describe(parsed.dark[n])} |`);
    out.push('');
  }
  const reads = { brand: { light: new Set(), dark: new Set() }, accent: { light: new Set(), dark: new Set() } };
  const literal = new Set();
  for (const theme of ['light', 'dark']) {
    for (const [name, value] of Object.entries(parsed[theme])) {
      const d = describe(value);
      for (const m of d.matchAll(/(brand|accent)-(\d+)/g)) reads[m[1]][theme].add(Number(m[2]));
      if (/^literal /.test(d)) literal.add(name);
    }
  }
  const steps = (set) => [...set].sort((x, y) => x - y).join(', ');
  out.push('### What reads the colour scales', '');
  for (const scale of ['brand', 'accent']) {
    out.push(`- **\`${scale}\`**: the light theme reads the steps ${steps(reads[scale].light)}; the dark theme reads ${steps(reads[scale].dark)}.`);
  }
  out.push(`- **${literal.size} semantic tokens are a literal colour in at least one theme**, not a step of a scale (the tuned greys of the canvas and the borders, the on-colour text of the fills, the overlays): a theme that keeps the neutral scale keeps them.`);
  out.push('');
  out.push('### What reads a step of a scale directly', '');
  if (directReads.length) {
    out.push('A component should read the semantic layer; these read a step of the brand or accent scale themselves (a tint of the brand for the placeholder of an avatar), so a theme has to keep those steps usable:', '');
    for (const r of directReads) out.push(`- \`${r.file}\` reads \`${r.scale}-${r.step}\``);
  } else {
    out.push('No component reads a step of the brand or accent scale directly.');
  }
  out.push('');
  return out.join('\n');
}

export const START = '<!-- contract:start (generated by `npm run gen:theming`, do not edit by hand) -->';
export const END = '<!-- contract:end -->';

/** Puts the generated contract between the markers of the document. Throws when the markers are not there. */
export function injectContract(doc, contract) {
  const a = doc.indexOf(START);
  const b = doc.indexOf(END);
  if (a === -1 || b === -1 || b < a) throw new Error('docs/theming.md has lost its contract markers');
  return `${doc.slice(0, a + START.length)}\n\n${contract.trimEnd()}\n\n${doc.slice(b)}`;
}
