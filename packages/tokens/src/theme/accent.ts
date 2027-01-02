import { contrastRatio, mixSrgb } from './contrast.js';
import { fitFill, SERENO_SURFACES, type Adjustment, type Overrides, type PairResult, type Surfaces, type ThemeFit, type ThemeName } from './fit.js';
import { generateScale } from './palette.js';
import type { Reference } from './reference.js';

/**
 * The accent scale of a theme (#200): the same engine as the brand scale, with the profile of the Sereno accent scale (`--accent-50` to `--accent-900`)
 * and its solid at `500`, and the fit of the pairs the accent is read on: the text colour on the surfaces and the label on the fill in all three of its
 * states (rest, hover and active), in both themes. The Sereno accent holds all of them since #214: its label is dark, so on the light theme the fill goes
 * lighter on hover (`accent-400`) and on press (`accent-300`), as it already did on the dark theme; before, it went darker and the dark label fell to
 * 3.95:1 and 2.74:1.
 */

export const ACCENT_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;
export type AccentStep = (typeof ACCENT_STEPS)[number];
export type AccentPalette = Record<AccentStep, string>;

/** The profile of the Sereno accent scale; `accent.test.ts` fails when `colors.css` says something else (it prints the numbers). */
export const ACCENT: Reference = {
  steps: [...ACCENT_STEPS],
  seedStep: 500,
  L: [0.965033, 0.920192, 0.853041, 0.78123, 0.71706, 0.651728, 0.572047, 0.487516, 0.40931, 0.343216],
  k: [0.16851, 0.393448, 0.728946, 0.978545, 1.063421, 1, 0.881108, 0.737594, 0.596992, 0.488029],
  dH: [2.8449, 3.9789, 3.1652, 2.8771, 1.7907, 0, -0.4466, 0.7478, 2.9547, 3.8568],
};

/** The accent scale from one colour (the solid, `500`, exactly). Throws a `TypeError` when it is not a hex colour. */
export function createAccentPalette(seed: string): AccentPalette {
  return generateScale(seed, ACCENT) as AccentPalette;
}

const TOKEN = { text: '--text-accent', fg: '--interactive-accent-fg', hover: '--interactive-accent-hover', active: '--interactive-accent-active' };
/** The steps `colors.css` points each accent token at (a test reads the CSS and fails when this is out of date). */
const DEFAULT_STEP: Record<ThemeName, { text: AccentStep; solid: AccentStep; hover: AccentStep; active: AccentStep }> = {
  light: { text: 700, solid: 500, hover: 400, active: 300 },
  dark: { text: 300, solid: 400, hover: 300, active: 200 },
};
const DEFAULT_FG = '#04231F';
const FOREGROUNDS = ['#FFFFFF', '#04231F', '#000000'];
function soft(palette: AccentPalette, theme: ThemeName, surfaces: Surfaces) {
  return theme === 'light' ? palette[100] : mixSrgb(palette[500], surfaces.dark.surface, 0.15);
}

/** The colour of a token that reads the accent scale: the override if there is one (`var(--accent-N)`), the default step if not. */
function stepColor(palette: AccentPalette, theme: ThemeName, overrides: Overrides, role: 'text' | 'solid' | 'hover' | 'active') {
  const v = role === 'solid' ? undefined : overrides[TOKEN[role]];
  const m = v && /^var\(--accent-(\d+)\)$/.exec(v);
  return m ? palette[Number(m[1]) as AccentStep] : palette[DEFAULT_STEP[theme][role]];
}

/** The contrast of the accent pairs in both themes: the text on the surface, the canvas and the soft accent background, and the label on the fill at rest, on hover and pressed. */
export function checkAccent(palette: AccentPalette, overrides: Partial<ThemeFit> = {}): PairResult[] {
  return checkAccentOn(SERENO_SURFACES, palette, overrides);
}

/** `checkAccent` against other surfaces than the Sereno ones. */
export function checkAccentOn(surfaces: Surfaces, palette: AccentPalette, overrides: Partial<ThemeFit> = {}): PairResult[] {
  const out: PairResult[] = [];
  for (const theme of ['light', 'dark'] as const) {
    const ov = overrides[theme] ?? {};
    const { surface, canvas } = surfaces[theme];
    const text = stepColor(palette, theme, ov, 'text');
    const fg = (ov[TOKEN.fg] ?? DEFAULT_FG).toUpperCase();
    const pair = (token: string, against: string, a: string, b: string, min: number) => {
      const ratio = contrastRatio(a, b);
      out.push({ theme, token, against, ratio, min, ok: ratio >= min });
    };
    pair(TOKEN.text, '--bg-surface', text, surface, 4.5);
    pair(TOKEN.text, '--bg-canvas', text, canvas, 4.5);
    pair(TOKEN.text, '--bg-accent-soft', text, soft(palette, theme, surfaces), 4.5);
    pair(TOKEN.fg, '--interactive-accent', fg, stepColor(palette, theme, ov, 'solid'), 4.5);
    pair(TOKEN.fg, '--interactive-accent-hover', fg, stepColor(palette, theme, ov, 'hover'), 4.5);
    pair(TOKEN.fg, '--interactive-accent-active', fg, stepColor(palette, theme, ov, 'active'), 4.5);
  }
  return out;
}

/** Makes the accent accessible the way `fitTheme` does the brand: the text colour moves to the nearest step that holds, the label on the fill may go to white or black, and hover and press move the way that keeps it readable. */
export function fitAccent(palette: AccentPalette): { overrides: ThemeFit; adjustments: Adjustment[]; results: PairResult[] } {
  return fitAccentOn(SERENO_SURFACES, palette);
}

/** `fitAccent` against other surfaces than the Sereno ones. */
export function fitAccentOn(surfaces: Surfaces, palette: AccentPalette): { overrides: ThemeFit; adjustments: Adjustment[]; results: PairResult[] } {
  const overrides: ThemeFit = { light: {}, dark: {} };
  const adjustments: Adjustment[] = [];
  for (const theme of ['light', 'dark'] as const) {
    const ov = overrides[theme];
    const { surface, canvas } = surfaces[theme];
    const darker = theme === 'light';
    const on = [surface, canvas, soft(palette, theme, surfaces)];
    const worst = (hex: string) => Math.min(...on.map((b) => contrastRatio(hex, b)));
    const start = DEFAULT_STEP[theme].text;
    const candidates = darker ? ACCENT_STEPS.filter((s) => s >= start) : [...ACCENT_STEPS].filter((s) => s <= start).reverse();
    const found = candidates.find((s) => worst(palette[s]) >= 4.5);
    if (found === undefined) throw new RangeError(`no step of the accent scale holds 4.5:1 for ${TOKEN.text} in the ${theme} theme`);
    if (found !== start) {
      ov[TOKEN.text] = `var(--accent-${found})`;
      adjustments.push({
        theme,
        token: TOKEN.text,
        from: `accent-${start} ${palette[start]}, ${worst(palette[start]).toFixed(2)}:1 at the worst`,
        to: `accent-${found} ${palette[found]}, ${worst(palette[found]).toFixed(2)}:1 at the worst`,
        reason: `The accent text colour must be 4.5:1 against --bg-surface, --bg-canvas, --bg-accent-soft; the ${darker ? 'darker' : 'lighter'} step ${found} holds it`,
      });
    }
    // The fill keeps the colour the person chose: what gives is the label on it, and the way hover and press move (the same fit as the brand's fill).
    const fill = fitFill({
      palette,
      steps: ACCENT_STEPS,
      scale: 'accent',
      fill: 'accent',
      theme,
      defaults: DEFAULT_STEP[theme],
      defaultFg: DEFAULT_FG,
      foregrounds: FOREGROUNDS,
      tokens: { fg: TOKEN.fg, hover: TOKEN.hover, active: TOKEN.active },
    });
    Object.assign(ov, fill.overrides);
    adjustments.push(...fill.adjustments);
  }
  return { overrides, adjustments, results: checkAccentOn(surfaces, palette, overrides) };
}
