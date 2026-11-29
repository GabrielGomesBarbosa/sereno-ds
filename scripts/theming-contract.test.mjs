import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { END, START, describe, findDirectReads, injectContract, parseColors, renderContract, scaleOf } from './theming-contract-lib.mjs';
import { contractNow } from './gen-theming.mjs';

const colors = readFileSync(new URL('../packages/tokens/colors.css', import.meta.url), 'utf8');

test('docs/theming.md holds the contract that the generator makes (run `npm run gen:theming` when this fails)', () => {
  const doc = readFileSync(new URL('../docs/theming.md', import.meta.url), 'utf8');
  assert.equal(doc, injectContract(doc, contractNow()), 'docs/theming.md is out of date with packages/tokens/colors.css or with the components');
});

test('parseColors: the ramps and the two themes, with the semantic tokens of both', () => {
  const p = parseColors(colors);
  assert.deepEqual(Object.keys(p.scales).slice(0, 3), ['brand', 'accent', 'neutral']);
  assert.equal(p.scales.brand.length, 11);
  assert.equal(p.scales.accent.length, 10);
  assert.equal(p.light['--interactive-primary'], 'var(--brand-600)');
  assert.equal(p.dark['--interactive-primary'], 'var(--brand-400)');
});

test('parseColors: refuses a stylesheet that lost a theme', () => {
  assert.throws(() => parseColors(':root{--a:1;}'), /no longer has/);
});

test('describe: a step, a mix, a ring, a literal', () => {
  assert.equal(describe('var(--brand-600)'), 'brand-600');
  assert.equal(describe('var(--text-brand)'), 'text-brand');
  assert.equal(describe('color-mix(in srgb,var(--brand-500) 16%,var(--neutral-900))'), 'brand-500 16% over neutral-900');
  assert.equal(describe('0 0 0 3px color-mix(in srgb,var(--brand-500) 30%,transparent)'), '3px ring of brand-500 at 30%');
  assert.equal(describe('#e8ecf3'), 'literal #E8ECF3');
  assert.equal(describe(undefined), 'same as light');
});

test('scaleOf: which scale a reading belongs to', () => {
  assert.equal(scaleOf('brand-600'), 'brand');
  assert.equal(scaleOf('accent-500 15% over neutral-900'), 'accent');
  assert.equal(scaleOf('literal #FFF'), 'none');
});

test('findDirectReads: a component that reads a step itself is listed once, comments and tests left out', () => {
  const reads = findDirectReads([
    { path: 'core/A.tsx', source: "const a = 'var(--brand-500)'; const b = 'var(--brand-500)'; // var(--brand-300)\n/* var(--accent-100) */" },
    { path: 'core/B.tsx', source: "const c = 'var(--bg-surface)'" },
  ]);
  assert.deepEqual(reads, [{ file: 'core/A.tsx', scale: 'brand', step: 500 }]);
});

test('renderContract: the semantic tokens of a family with their light and dark reading, and what reads the scales', () => {
  const md = renderContract(parseColors(colors), [{ file: 'core/Avatar.tsx', scale: 'brand', step: 500 }]);
  assert.match(md, /\| `--interactive-primary` \| brand-600 \| brand-400 \|/);
  assert.match(md, /\| `--bg-brand-soft` \| brand-100 \| brand-500 16% over neutral-900 \|/);
  assert.match(md, /`core\/Avatar.tsx` reads `brand-500`/);
  assert.match(md, /### What reads the colour scales/);
});

test('injectContract: replaces what is between the markers and refuses a document without them', () => {
  const doc = `a\n${START}\nold\n${END}\nb`;
  assert.equal(injectContract(doc, 'new'), `a\n${START}\n\nnew\n\n${END}\nb`);
  assert.throws(() => injectContract('no markers', 'x'), /lost its contract markers/);
});
