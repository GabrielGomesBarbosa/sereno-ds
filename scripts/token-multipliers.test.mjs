import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/**
 * The two multipliers of the tokens (#191): `--radius-factor` (radii.css, #194) and `--scaling` (spacing.css, #195). With both at 1 the
 * look is the Sereno one; these tests read the CSS, so a token added later cannot forget the multiplier.
 */

const read = (file) => readFileSync(new URL(`../packages/tokens/${file}`, import.meta.url), 'utf8');

/** `--name: value;` of a stylesheet, comments out of the way. */
function declarations(css) {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
  return Object.fromEntries([...plain.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

const radii = declarations(read('radii.css'));
/** A pill and an avatar are round at any factor: 999px, not a multiple of anything. The chip (the Badge) is not here: it follows the factor. */
const PILLS = ['--radius-pill', '--radius-avatar'];

test('radii: --radius-factor is declared and is 1, the Sereno look', () => {
  assert.equal(radii['--radius-factor'], '1');
});

test('radii: every radius token that is not a pill is built from --radius-factor', () => {
  const radiusTokens = Object.keys(radii).filter((name) => name.startsWith('--radius-') && name !== '--radius-factor' && !PILLS.includes(name));
  assert.ok(radiusTokens.length >= 9, `expected the nine radius tokens, found ${radiusTokens.join(', ')}`);
  for (const name of radiusTokens) {
    assert.match(radii[name], /^calc\(\d+(\.\d+)?px \* var\(--radius-factor\)\)$/, `${name} is ${radii[name]}: build it as calc(Npx * var(--radius-factor))`);
  }
});

test('radii: the pill and the avatar stay 999px, so a factor of 0 squares the corners but not them', () => {
  for (const name of PILLS) assert.equal(radii[name], '999px', name);
});

test('radii: the values at factor 1 are the ones the pixel references were made with', () => {
  const px = (name) => Number(/^calc\((\d+(?:\.\d+)?)px/.exec(radii[name])[1]);
  const expected = { xs: 4, sm: 6, md: 10, lg: 14, xl: 20, '2xl': 28, control: 10, card: 14, sheet: 20, chip: 16 };
  for (const [step, value] of Object.entries(expected)) assert.equal(px(`--radius-${step}`), value, `--radius-${step}`);
});

test('radii: the chip follows the factor (the Badge is no longer a fixed pill)', () => {
  // The geometry (16px is over half the height of a badge, so at 1 it still draws a pill) is checked in the browser, in
  // apps/docs/e2e/token-multipliers.spec.ts; here, that the token is built from the factor and is not 999px.
  assert.match(radii['--radius-chip'], /^calc\(16px \* var\(--radius-factor\)\)$/);
});
