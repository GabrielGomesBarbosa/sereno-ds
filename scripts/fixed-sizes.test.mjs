import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { isBenign, keyOf, scanSource } from './fixed-sizes-lib.mjs';

/**
 * The fixed-size ratchet (#196). The multipliers of the tokens (#191) only reach what is built from them, so a literal pixel size in
 * the inline style of a component either follows them (it is built from a token or from `var(--scaling)`), or is **decided** in
 * `fixed-sizes-allowlist.json` with its reason (a graphic, an icon slot, a content width). A new literal that is neither fails here.
 */

const ROOT = new URL('../', import.meta.url);
const allowlist = JSON.parse(readFileSync(new URL('scripts/fixed-sizes-allowlist.json', ROOT), 'utf8'));

function findings() {
  const files = execSync('find packages/ui/src -name "*.tsx" -not -name "*.test.tsx"', { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').sort();
  const counts = new Map();
  for (const file of files) {
    for (const hit of scanSource(readFileSync(new URL(file, ROOT), 'utf8'))) {
      if (isBenign(hit)) continue;
      const key = keyOf(file.replace('packages/ui/src/', ''), hit);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return counts;
}

test('no component has a literal pixel size that nobody decided', () => {
  const undecided = [...findings()].filter(([key, n]) => !allowlist[key] || n > allowlist[key].count).map(([key, n]) => `${key} (${n}x)`);
  assert.deepEqual(
    undecided,
    [],
    'a literal size that does not follow --scaling: build it from a token (var(--space-N), var(--control-height-N)) or calc(Npx * var(--scaling)), ' +
      'or, if it is a graphic, an icon slot or a content width, add it to scripts/fixed-sizes-allowlist.json with the reason (docs/theming-audit.md)',
  );
});

test('the allow-list holds nothing that is gone, and every entry says why', () => {
  const found = findings();
  const stale = Object.keys(allowlist).filter((key) => !found.has(key) || found.get(key) < allowlist[key].count);
  assert.deepEqual(stale, [], 'in the allow-list but no longer in the components: delete the entry');
  const noReason = Object.entries(allowlist).filter(([, v]) => !(typeof v.reason === 'string' && v.reason.trim().length >= 15)).map(([k]) => k);
  assert.deepEqual(noReason, []);
});

test('scanSource: finds numbers and px strings, and skips what is built from the multiplier', () => {
  const src = [
    'const a = { width: 28, height: \'calc(28px * var(--scaling))\', gap: \'var(--space-2)\', padding: \'5px 9px\' };',
    '// width: 99,',
    'const b = { top: \'calc(100% + 6px)\', margin: 0 };',
  ].join('\n');
  assert.deepEqual(scanSource(src).map((h) => `${h.prop}=${h.value}`), ['width=28', "padding='5px 9px'", "top='calc(100% + 6px)'", 'margin=0']);
});

test('isBenign: zero, a pill, a hairline and an optical offset are, a box is not', () => {
  assert.ok(isBenign({ prop: 'minWidth', value: '0' }));
  assert.ok(isBenign({ prop: 'borderRadius', value: "'999px'" }));
  assert.ok(isBenign({ prop: 'width', value: '1' }));
  assert.ok(isBenign({ prop: 'marginTop', value: '1' }));
  assert.ok(isBenign({ prop: 'top', value: '-3' }));
  assert.ok(isBenign({ prop: 'left', value: '-9999' }));
  assert.ok(!isBenign({ prop: 'width', value: '28' }));
  assert.ok(!isBenign({ prop: 'padding', value: "'5px 9px'" }));
  assert.ok(!isBenign({ prop: 'gap', value: "'6px'" }));
});
