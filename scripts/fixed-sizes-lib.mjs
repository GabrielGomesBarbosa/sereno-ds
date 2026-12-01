/**
 * The pure parts of the fixed-size audit (#196): finds the literal pixel sizes in the inline styles of the components, and decides
 * which are benign. `scripts/fixed-sizes.test.mjs` runs it over `packages/ui/src` as a ratchet: a literal size that is neither
 * benign, nor built from a token, nor decided in `scripts/fixed-sizes-allowlist.json` fails, so the multipliers of #191 keep reaching
 * everything that should follow them.
 */

const PROPS = [
  'width', 'height', 'minWidth', 'minHeight', 'maxWidth', 'maxHeight',
  'padding', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'paddingInline', 'paddingBlock',
  'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight', 'marginInline', 'marginBlock',
  'gap', 'rowGap', 'columnGap', 'top', 'left', 'right', 'bottom', 'inset', 'fontSize', 'borderRadius', 'flexBasis', 'letterSpacing', 'outlineOffset', 'borderWidth',
];
const PATTERN = new RegExp(`\\b(${PROPS.join('|')})\\s*:\\s*(-?\\d+(?:\\.\\d+)?|'[^']*'|"[^"]*"|\`[^\`]*\`)`, 'g');

/** Every `property: value` of a style whose value holds a literal pixel size (a bare number, or a string with `Npx`). */
export function scanSource(source) {
  const found = [];
  source.split('\n').forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) return;
    for (const m of line.matchAll(PATTERN)) {
      const [, prop, value] = m;
      const bare = /^-?\d+(?:\.\d+)?$/.test(value);
      const withPx = /(?<![\w(-])-?\d+(?:\.\d+)?px/.test(value);
      if (value.includes('var(--scaling)')) continue; // already built from the multiplier
      if (bare || withPx) found.push({ prop, value, line: i + 1 });
    }
  });
  return found;
}

/** The numbers (in pixels) of a literal value, `'5px 9px'` gives 5 and 9. A value with no number has none. */
function numbersOf(value) {
  return [...value.matchAll(/(?<![\w(-])(-?\d+(?:\.\d+)?)(?:px)?/g)].map((m) => Number(m[1]));
}

/**
 * Sizes that must not follow the density, whatever the component: a zero, a pill (`999px`), a hairline or an optical offset of a few
 * pixels (up to 3), the 1 pixel box of a visually hidden element, and the off-screen parking of a measured popup.
 */
export function isBenign({ prop, value }) {
  const clean = value.replace(/^['"`]|['"`]$/g, '');
  const nums = numbersOf(clean);
  if (nums.length === 0) return true;
  if (clean.includes('999')) return true; // a pill
  if (nums.every((n) => n === 0)) return true;
  if (nums.includes(-9999)) return true; // parked off screen to be measured
  if (prop === 'width' || prop === 'height') return nums.every((n) => Math.abs(n) <= 3); // a hairline, a 1px sr-only box, a thin bar
  if (/^(margin|top|left|right|bottom|inset|outlineOffset|borderWidth|gap|rowGap|columnGap)/.test(prop)) return nums.every((n) => Math.abs(n) <= 3);
  if (prop === 'borderRadius') return nums.every((n) => Math.abs(n) <= 3); // the 1px corner of a small arrow, not a shape
  return false;
}

/** The key of a decision: file, property and value, not the line, so moving code does not break the list. */
export const keyOf = (file, { prop, value }) => `${file} | ${prop}: ${value}`;
