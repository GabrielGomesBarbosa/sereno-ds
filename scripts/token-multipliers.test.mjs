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

// ── --scaling (spacing.css, #195) ───────────────────────────────────────────────────────────────────────────────────────────────

const spacing = declarations(read('spacing.css'));
/** What density scales: the space scale (but 0), the gutters, the stacks, the control heights and the two bars. */
const SCALED = /^--(space-[1-9]\d*|gutter-[a-z]+|stack-[a-z]+|control-height-[a-z]+|topbar-height|bottom-nav-height)$/;
/** What it does not: a floor (the tap target), widths of the layout, breakpoints and icons. Plain pixels, on purpose. */
const FIXED = ['--space-0', '--tap-target-min', '--container-narrow', '--container-content', '--container-app', '--sidebar-width', '--bp-sm', '--bp-md', '--bp-lg', '--bp-xl', '--icon-xs', '--icon-sm', '--icon-md', '--icon-lg', '--icon-xl'];

test('spacing: --scaling is declared and is 1, the Sereno look', () => {
  assert.equal(spacing['--scaling'], '1');
});

test('spacing: every space, gutter, stack, control height and bar token is built from --scaling', () => {
  const names = Object.keys(spacing).filter((name) => SCALED.test(name));
  assert.ok(names.length >= 24, `expected 24 scaled tokens, found ${names.length}: ${names.join(', ')}`);
  for (const name of names) {
    assert.match(spacing[name], /^calc\(\d+(\.\d+)?px \* var\(--scaling\)\)$/, `${name} is ${spacing[name]}: build it as calc(Npx * var(--scaling))`);
  }
});

test('spacing: what density does not scale stays plain pixels (the tap target floor, the widths, the breakpoints, the icons)', () => {
  for (const name of FIXED) assert.match(spacing[name], /^\d+px$/, `${name} is ${spacing[name]}`);
});

test('spacing: a token is either scaled or on the fixed list, so a new one has to be decided', () => {
  for (const name of Object.keys(spacing)) {
    if (name === '--scaling') continue;
    assert.ok(SCALED.test(name) || FIXED.includes(name), `${name} is new: scale it (calc(Npx * var(--scaling))) or add it to the fixed list of scripts/token-multipliers.test.mjs, with the reason`);
  }
});

test('spacing: the values at scaling 1 are the ones the pixel references were made with', () => {
  const px = (name) => Number(/^calc\((\d+(?:\.\d+)?)px/.exec(spacing[name])[1]);
  const expected = {
    'space-1': 4, 'space-2': 8, 'space-3': 12, 'space-4': 16, 'space-5': 20, 'space-6': 24, 'space-7': 32, 'space-8': 40, 'space-9': 48, 'space-10': 64, 'space-11': 80, 'space-12': 96,
    'gutter-mobile': 20, 'gutter-desktop': 32, 'stack-tight': 8, 'stack-default': 16, 'stack-loose': 24, 'stack-section': 40,
    'control-height-sm': 32, 'control-height-md': 40, 'control-height-lg': 48, 'control-height-xl': 56, 'bottom-nav-height': 64, 'topbar-height': 60,
  };
  for (const [name, value] of Object.entries(expected)) assert.equal(px(`--${name}`), value, `--${name}`);
});
