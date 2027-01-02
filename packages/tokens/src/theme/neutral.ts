import { contrastRatio } from './contrast.js';
import type { Adjustment, Overrides, PairResult, ThemeName } from './fit.js';
import { ACHROMATIC, fitChroma, oklchToRgb, parseHex, rgbToOklch, toHex } from './oklch.js';

/**
 * The greys and the page background of a theme (#258). Every grey of the system takes the hue and the chroma of one colour, and keeps its own
 * lightness, so the steps between them and the contrast stay. The background is the canvas of each theme.
 */

/** The colour the greys of the Sereno look are read from (`--neutral-500` of `colors.css`). */
export const SERENO_GRAY = '#6F788A';
/** The page canvas of the Sereno look (`--bg-canvas`), per theme. */
export const SERENO_BACKGROUND = { light: '#E8ECF3', dark: '#12161E' } as const;

/** The `--neutral-*` scale of `colors.css` (a test reads the CSS and fails when this is out of date, and for the tables below too). */
export const NEUTRAL_SCALE: Record<number, string> = {
  0: '#FFFFFF', 25: '#FAFBFD', 50: '#F5F7FA', 100: '#ECEFF4', 200: '#DDE2EA', 300: '#C5CBD6', 400: '#9BA3B3',
  500: '#6F788A', 600: '#545C6E', 700: '#3E4554', 800: '#2A303C', 900: '#1B202A', 950: '#12161E',
};

/** The greys the semantic layer writes as colours instead of reading a step of the scale. The canvas of the light theme is one of them. */
export const NEUTRAL_LITERALS: Record<ThemeName, Record<string, string>> = {
  light: {
    '--bg-canvas': '#E8ECF3',
    '--bg-subtle': '#DFE4EC',
    '--bg-sunken': '#D9DFE9',
    '--text-muted': '#616A7B',
    '--interactive-secondary-hover': '#E6EAF1',
    '--interactive-secondary-active': '#DAE0EA',
    '--interactive-ghost-hover': '#DFE4EC',
    '--interactive-disabled-bg': '#DFE4EC',
  },
  dark: {
    '--bg-sunken': '#0D1017',
    '--text-primary': '#E9ECF3',
    '--text-secondary': '#A8B0C0',
    '--text-muted': '#909AAD',
    '--text-disabled': '#5A6273',
    '--border-subtle': '#242B37',
    '--border-default': '#313949',
    '--border-strong': '#414A5C',
    '--interactive-secondary-hover': '#333B49',
    '--interactive-secondary-active': '#3C4553',
    '--interactive-secondary-fg': '#E9ECF3',
    '--interactive-ghost-hover': '#262E3B',
    '--interactive-disabled-bg': '#242B37',
    '--interactive-disabled-fg': '#5A6273',
    '--status-neutral-bg': '#262E3B',
    '--status-neutral-fg': '#A8B0C0',
    '--status-neutral-dot': '#6F788A',
  },
};
/** The scrim behind a dialog: a grey with transparency. */
export const NEUTRAL_OVERLAY: Record<ThemeName, { color: string; alpha: string }> = {
  light: { color: '#1B202A', alpha: '.48' },
  dark: { color: '#06090E', alpha: '.66' },
};

/** The literals of the dark theme that sit on the canvas: they go up with it when the background is lighter than the Sereno one. Text does not. */
const LIFTED = /^--(bg-|border-|interactive-(secondary-(hover|active)|ghost|disabled-bg)|status-neutral-bg)/;

/** A grey stays a grey: the strongest tint the greys take, however vivid the colour. */
const MAX_TINT = 0.05;
/** How light a background of each theme may be, in OKLab lightness: past this the text of that theme cannot be read on it. */
const CANVAS_LIGHTNESS: Record<ThemeName, { min: number; max: number }> = { light: { min: 0.93, max: 1 }, dark: { min: 0, max: 0.27 } };

const oklch = (hex: string) => rgbToOklch(parseHex(hex)!);
const colour = (L: number, C: number, H: number) => toHex(oklchToRgb({ L, H, C: fitChroma(L, C, H) }));

/** The colour with its lightness moved by `by`, the same hue and chroma. */
const shifted = (hex: string, by: number) => {
  if (by === 0) return hex;
  const c = oklch(hex);
  return colour(Math.min(1, Math.max(0, c.L + by)), c.C, c.H);
};

/** A function that gives a Sereno grey the hue and the strength of `gray`. For the Sereno gray it changes nothing. */
export function tinter(gray: string): (hex: string) => string {
  if (toHex(parseHex(gray)!) === SERENO_GRAY) return (hex) => hex.toUpperCase();
  const from = oklch(SERENO_GRAY);
  const to = oklch(gray);
  const strength = Math.min(to.C, MAX_TINT) / from.C;
  const turn = to.C < ACHROMATIC ? 0 : to.H - from.H;
  return (hex) => {
    const c = oklch(hex);
    if (c.C < ACHROMATIC) return hex.toUpperCase();
    return colour(c.L, c.C * strength, (c.H + turn + 360) % 360);
  };
}

export interface NeutralTheme {
  /** The steps of the `--neutral-*` scale that changed. */
  scale: Overrides;
  light: Overrides;
  dark: Overrides;
  /** What the brand and the accent are read against. */
  surfaces: Record<ThemeName, { surface: string; canvas: string; hover: string }>;
  adjustments: Adjustment[];
  results: PairResult[];
}

interface Background {
  light?: string;
  dark?: string;
}

/** The text pairs of the greys: the token and the backgrounds it is read on. */
const TEXT_PAIRS: Array<[token: string, on: string[]]> = [
  ['--text-primary', ['--bg-canvas', '--bg-surface', '--bg-subtle']],
  ['--text-secondary', ['--bg-canvas', '--bg-surface', '--bg-subtle']],
  ['--text-muted', ['--bg-canvas', '--bg-surface']],
];

/** The greys and the canvas for a gray and a background. Only what differs from the Sereno look is in `scale`, `light` and `dark`. */
export function neutralTheme(gray: string = SERENO_GRAY, background: Background = {}): NeutralTheme {
  const tint = tinter(gray);
  const adjustments: Adjustment[] = [];

  /** The background of a theme, brought back into the range where its text can be read; `undefined` when none was chosen. */
  const canvasOf = (theme: ThemeName): string | undefined => {
    const chosen = background[theme];
    if (chosen === undefined) return undefined;
    const hex = toHex(parseHex(chosen)!);
    const c = oklch(hex);
    const { min, max } = CANVAS_LIGHTNESS[theme];
    const L = Math.min(max, Math.max(min, c.L));
    if (Math.abs(L - c.L) < 1e-3) return hex;
    const held = colour(L, c.C, c.H);
    adjustments.push({ theme, token: '--bg-canvas', from: hex, to: held, reason: `A ${theme} background has to be ${theme === 'light' ? 'lighter' : 'darker'} than this for its text to be read` });
    return held;
  };

  const chosen = { light: canvasOf('light'), dark: canvasOf('dark') };
  const lift = chosen.dark ? Math.max(0, oklch(chosen.dark).L - oklch(SERENO_BACKGROUND.dark).L) : 0;

  const scale: Record<number, string> = Object.fromEntries(Object.entries(NEUTRAL_SCALE).map(([step, hex]) => [step, tint(hex)]));
  const literals = (theme: ThemeName) => {
    const values: Record<string, string> = Object.fromEntries(
      Object.entries(NEUTRAL_LITERALS[theme]).map(([token, hex]) => [token, theme === 'dark' && LIFTED.test(token) ? shifted(tint(hex), lift) : tint(hex)]),
    );
    if (theme === 'light' && chosen.light) values['--bg-canvas'] = chosen.light;
    return values;
  };
  const values = { light: literals('light'), dark: literals('dark') };
  // The dark surfaces are steps of the scale, so they are moved there, on the dark page only: every tint mixed over them follows.
  const darkScale: Record<number, string> = {
    800: shifted(scale[800], lift),
    900: shifted(scale[900], lift),
    950: chosen.dark ?? scale[950],
  };

  const named = (theme: ThemeName): Record<string, string> =>
    theme === 'light'
      ? { ...values.light, '--bg-surface': scale[0], '--text-primary': scale[900], '--text-secondary': scale[600] }
      : { ...values.dark, '--bg-canvas': darkScale[950], '--bg-surface': darkScale[900], '--bg-subtle': darkScale[800] };

  // A text grey that does not hold 4.5:1 on a chosen background moves away from it, a little at a time.
  const results: PairResult[] = [];
  for (const theme of ['light', 'dark'] as const) {
    const colors = named(theme);
    const step = theme === 'light' ? -0.01 : 0.01;
    for (const [token, on] of TEXT_PAIRS) {
      const worst = (hex: string) => Math.min(...on.map((b) => contrastRatio(hex, colors[b])));
      const start = colors[token];
      let hex = start;
      for (let i = 1; i <= 100 && worst(hex) < 4.5; i++) hex = shifted(start, step * i);
      if (hex !== start) {
        colors[token] = hex;
        values[theme][token] = hex;
        adjustments.push({ theme, token, from: `${start}, ${worst(start).toFixed(2)}:1 at the worst`, to: `${hex}, ${worst(hex).toFixed(2)}:1 at the worst`, reason: 'This text must be 4.5:1 on the background chosen' });
      }
      for (const b of on) {
        const ratio = contrastRatio(hex, colors[b]);
        results.push({ theme, token, against: b, ratio, min: 4.5, ok: ratio >= 4.5 });
      }
    }
  }

  const changed = (next: Record<string, string>, before: Record<string, string>) => Object.entries(next).filter(([k, v]) => v !== before[k]);
  const overlay = (theme: ThemeName): [string, string][] => {
    const { color, alpha } = NEUTRAL_OVERLAY[theme];
    const next = tint(color);
    if (next === color) return [];
    const [r, g, b] = parseHex(next)!.map((c) => Math.round(c * 255));
    return [['--bg-overlay', `rgba(${r},${g},${b},${alpha})`]];
  };

  return {
    scale: Object.fromEntries(changed(scale, NEUTRAL_SCALE).map(([step, hex]) => [`--neutral-${step}`, hex])),
    light: Object.fromEntries([...changed(values.light, NEUTRAL_LITERALS.light), ...overlay('light')]),
    dark: Object.fromEntries([
      ...changed(values.dark, NEUTRAL_LITERALS.dark),
      ...overlay('dark'),
      ...Object.entries(darkScale).filter(([step, hex]) => hex !== scale[Number(step)]).map(([step, hex]) => [`--neutral-${step}`, hex]),
    ]),
    surfaces: {
      light: { surface: scale[0], canvas: values.light['--bg-canvas'], hover: values.light['--interactive-ghost-hover'] },
      dark: { surface: darkScale[900], canvas: darkScale[950], hover: values.dark['--interactive-ghost-hover'] },
    },
    adjustments,
    results,
  };
}
