import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

/**
 * The literal colours of the components (#197). A theme replaces the brand and accent scales and the semantic layer follows, so a
 * component must not write a colour by hand. The decided ones are listed here with their reason (also in `docs/theming.md`); a new one
 * fails this test: use a token, or decide it.
 */

const ROOT = new URL('../', import.meta.url);

const DECIDED = {
  'core/Brand.tsx | #7d8bdf': 'The gradient of the Sereno mark: a brand identity, not a theme colour.',
  'core/Brand.tsx | #4f46e5': 'The gradient of the Sereno mark: a brand identity, not a theme colour.',
  'styles.css | #fff': 'The thumb of the Switch: white on the track of either theme. In ColorPicker: the white end of the area and the ring of the thumbs.',
  'styles.css | #000': 'The dark end of the area of ColorPicker: the colour space, not a theme colour.',
  'styles.css | #f00': 'The hue slider of ColorPicker: the colour space, not a theme colour.',
  'styles.css | #ff0': 'The hue slider of ColorPicker: the colour space, not a theme colour.',
  'styles.css | #0f0': 'The hue slider of ColorPicker: the colour space, not a theme colour.',
  'styles.css | #0ff': 'The hue slider of ColorPicker: the colour space, not a theme colour.',
  'styles.css | #00f': 'The hue slider of ColorPicker: the colour space, not a theme colour.',
  'styles.css | #f0f': 'The hue slider of ColorPicker: the colour space, not a theme colour.',
  'styles.css | rgba(0, 0, 0, 0.4)': 'The edge of the thumbs of ColorPicker, which sit on any colour: it has to show on white, whatever the theme.',
  'forms/_internal/AvatarCaptureDialog.tsx | rgba(255, 255, 255, 0.9)': 'An outline over the live camera image: white whatever the theme.',
};

/** Comments out of the way: block comments, and `//` comments (a line of them or the end of a line, never the `//` of a URL). */
function code(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
}

function literalColours() {
  const files = execSync('find packages/ui/src \\( -name "*.tsx" -not -name "*.test.tsx" \\) -o -name styles.css', { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').sort();
  const found = [];
  for (const file of files) {
    for (const m of code(readFileSync(new URL(file, ROOT), 'utf8')).matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g)) {
      found.push(`${file.replace('packages/ui/src/', '')} | ${m[0]}`);
    }
  }
  return found;
}

test('no component or stylesheet writes a colour that nobody decided', () => {
  const undecided = literalColours().filter((key) => !(key in DECIDED));
  assert.deepEqual(undecided, [], 'a literal colour does not follow a theme: use a token (var(--...)), or decide it in scripts/literal-colors.test.mjs and docs/theming.md');
});

test('every decided colour is still there, so the list cannot rot', () => {
  const found = new Set(literalColours());
  assert.deepEqual(Object.keys(DECIDED).filter((key) => !found.has(key)), [], 'decided but gone: delete it from the list and from docs/theming.md');
});

test('every decision says why', () => {
  for (const [key, reason] of Object.entries(DECIDED)) assert.ok(reason.length >= 20, key);
});
