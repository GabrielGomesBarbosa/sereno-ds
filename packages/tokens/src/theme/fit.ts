import { contrastRatio, luminance, mixSrgb } from './contrast.js';
import { parseHex } from './oklch.js';
import { PALETTE_STEPS, type Palette, type PaletteStep } from './palette.js';

/** The two themes of the semantic layer. */
export type ThemeName = 'light' | 'dark';

/** CSS custom properties that differ from the default reading of the semantic layer: the token and its value (`var(--brand-700)` or a hex colour). */
export type Overrides = Record<string, string>;

/** What a theme has to say beyond the scale: the semantic tokens that had to point somewhere else for the contrast to hold. */
export interface ThemeFit {
  light: Overrides;
  dark: Overrides;
}

/** One thing the fit changed, in words a person can read: "the text colour was darkened to pass". */
export interface Adjustment {
  theme: ThemeName;
  token: string;
  from: string;
  to: string;
  reason: string;
}

/** The contrast of one pair that a theme has to keep, and whether it does. */
export interface PairResult {
  theme: ThemeName;
  token: string;
  against: string;
  ratio: number;
  min: number;
  ok: boolean;
}

type Role = 'text' | 'link' | 'linkHover' | 'focus' | 'infoFg' | 'solid' | 'hover' | 'active' | 'fg';

/** The semantic tokens this module is about, by role. */
const TOKEN: Record<Role, string> = {
  text: '--text-brand',
  link: '--text-link',
  linkHover: '--text-link-hover',
  focus: '--border-focus',
  infoFg: '--status-info-fg',
  solid: '--interactive-primary',
  hover: '--interactive-primary-hover',
  active: '--interactive-primary-active',
  fg: '--interactive-primary-fg',
};

/**
 * The steps of the brand scale that `colors.css` points each token at, in each theme (`packages/tokens/colors.css`; a test reads the CSS
 * and fails when this is out of date), and the foreground of the solid fill.
 */
const DEFAULT_STEP: Record<ThemeName, Record<Exclude<Role, 'fg'>, PaletteStep>> = {
  light: { text: 600, link: 600, linkHover: 700, focus: 500, infoFg: 600, solid: 600, hover: 700, active: 800 },
  dark: { text: 300, link: 300, linkHover: 200, focus: 400, infoFg: 200, solid: 400, hover: 300, active: 200 },
};
const DEFAULT_FG: Record<ThemeName, string> = { light: '#FFFFFF', dark: '#0F1220' };

/**
 * The neutral surfaces something sits on (`--bg-surface`, `--bg-canvas`), per theme: what its contrast is read against. `hover` is the grey of
 * `--interactive-ghost-hover`, which also stays under the brand text: an open parent of the side nav that holds the current page.
 */
export type Surfaces = Record<ThemeName, { surface: string; canvas: string; hover: string }>;

/** The Sereno ones. A theme with its own greys or background passes its own (#258). */
export const SERENO_SURFACES: Surfaces = {
  light: { surface: '#FFFFFF', canvas: '#E8ECF3', hover: '#DFE4EC' },
  dark: { surface: '#1B202A', canvas: '#12161E', hover: '#262E3B' },
};

/** The foregrounds the fit may put on the solid, in the order it prefers them: the theme's own, then white, the dark of the dark theme, black. */
const FOREGROUNDS = ['#FFFFFF', '#0F1220', '#000000'];

const TEXT_MIN = 4.5;
const NON_TEXT_MIN = 3;

/** The semantic tokens read against the brand, and the backgrounds each is read on. */
interface Backgrounds {
  surface: string;
  canvas: string;
  hover: string; // --interactive-ghost-hover
  soft: string; // --bg-brand-soft
  infoBg: string; // --status-info-bg
}

function backgrounds(palette: Palette, theme: ThemeName, surfaces: Surfaces): Backgrounds {
  const { surface, canvas, hover } = surfaces[theme];
  return theme === 'light'
    ? { surface, canvas, hover, soft: palette[100], infoBg: palette[50] }
    : { surface, canvas, hover, soft: mixSrgb(palette[500], surface, 0.16), infoBg: mixSrgb(palette[500], surface, 0.2) };
}

/** The colour a role has in a theme: the override if there is one, the default reading of the semantic layer if not. */
function colorOf(palette: Palette, theme: ThemeName, overrides: Overrides, role: Role): string {
  const value = overrides[TOKEN[role]];
  if (value !== undefined) {
    const step = /^var\(--brand-(\d+)\)$/.exec(value);
    if (step) return palette[Number(step[1]) as PaletteStep];
    if (parseHex(value)) return value.toUpperCase();
    throw new TypeError(`${TOKEN[role]} is ${JSON.stringify(value)}: expected var(--brand-N) or a hex colour`);
  }
  return role === 'fg' ? DEFAULT_FG[theme] : palette[DEFAULT_STEP[theme][role]];
}

interface Pair {
  token: string;
  against: string;
  fg: string;
  bg: string;
  min: number;
}

function pairs(palette: Palette, theme: ThemeName, overrides: Overrides, surfaces: Surfaces): Pair[] {
  const bg = backgrounds(palette, theme, surfaces);
  const c = (role: Role) => colorOf(palette, theme, overrides, role);
  return [
    { token: TOKEN.text, against: '--bg-surface', fg: c('text'), bg: bg.surface, min: TEXT_MIN },
    { token: TOKEN.text, against: '--bg-canvas', fg: c('text'), bg: bg.canvas, min: TEXT_MIN },
    { token: TOKEN.text, against: '--bg-brand-soft', fg: c('text'), bg: bg.soft, min: TEXT_MIN },
    { token: TOKEN.text, against: '--interactive-ghost-hover', fg: c('text'), bg: bg.hover, min: TEXT_MIN },
    { token: TOKEN.link, against: '--bg-surface', fg: c('link'), bg: bg.surface, min: TEXT_MIN },
    { token: TOKEN.link, against: '--bg-canvas', fg: c('link'), bg: bg.canvas, min: TEXT_MIN },
    { token: TOKEN.linkHover, against: '--bg-surface', fg: c('linkHover'), bg: bg.surface, min: TEXT_MIN },
    { token: TOKEN.fg, against: '--interactive-primary', fg: c('fg'), bg: c('solid'), min: TEXT_MIN },
    { token: TOKEN.fg, against: '--interactive-primary-hover', fg: c('fg'), bg: c('hover'), min: TEXT_MIN },
    { token: TOKEN.fg, against: '--interactive-primary-active', fg: c('fg'), bg: c('active'), min: TEXT_MIN },
    { token: TOKEN.focus, against: '--bg-surface', fg: c('focus'), bg: bg.surface, min: NON_TEXT_MIN },
    { token: TOKEN.focus, against: '--bg-canvas', fg: c('focus'), bg: bg.canvas, min: NON_TEXT_MIN },
    { token: TOKEN.infoFg, against: '--status-info-bg', fg: c('infoFg'), bg: bg.infoBg, min: TEXT_MIN },
  ];
}

/** The contrast of every pair of the brand in both themes, with the overrides applied (none: the default reading of the semantic layer). */
export function checkTheme(palette: Palette, overrides: Partial<ThemeFit> = {}): PairResult[] {
  return checkThemeOn(SERENO_SURFACES, palette, overrides);
}

/** `checkTheme` against other surfaces than the Sereno ones. */
export function checkThemeOn(surfaces: Surfaces, palette: Palette, overrides: Partial<ThemeFit> = {}): PairResult[] {
  const out: PairResult[] = [];
  for (const theme of ['light', 'dark'] as const) {
    for (const p of pairs(palette, theme, overrides[theme] ?? {}, surfaces)) {
      const ratio = contrastRatio(p.fg, p.bg);
      out.push({ theme, token: p.token, against: p.against, ratio, min: p.min, ok: ratio >= p.min });
    }
  }
  return out;
}

const isDark = (hex: string) => luminance(parseHex(hex)!) < 0.18;
const fixed = (n: number) => n.toFixed(2);

/** The steps from `from` towards darker (a larger number) or lighter (a smaller one), `from` included. */
function stepsFrom(from: PaletteStep, darker: boolean): PaletteStep[] {
  return darker ? PALETTE_STEPS.filter((s) => s >= from) : [...PALETTE_STEPS].filter((s) => s <= from).reverse();
}

/** What `fitFill` needs to know about a scale and the fill that reads it. */
export interface FillSpec {
  /** The scale: step number to colour. */
  palette: Record<number, string>;
  /** The steps the scale has, ascending. */
  steps: readonly number[];
  /** The name of the scale, for the words of an adjustment (`brand-700`). */
  scale: 'brand' | 'accent';
  /** The name of the fill, for the words of an adjustment (`the primary fill`). */
  fill: 'primary' | 'accent';
  theme: ThemeName;
  /** The steps `colors.css` points the rest, hover and active tokens of the fill at. */
  defaults: { solid: number; hover: number; active: number };
  defaultFg: string;
  /** The foregrounds the fit may put on the solid, in the order it prefers them. */
  foregrounds: readonly string[];
  /** The tokens of the foreground, the hover and the active fill, for the overrides. */
  tokens: { fg: string; hover: string; active: string };
}

/**
 * The fit of a solid fill (a button), the same for the brand and for the accent: the fill keeps the colour the person chose and what gives is the
 * foreground on it (the theme's own if it holds 4.5:1, then white, then the dark of the theme, then black, then whichever is best) and the way the
 * hover and the active fill move: with a light foreground they go darker, with a dark one lighter, which is what keeps the contrast. The defaults are
 * kept when they already fit, so the Sereno scale has nothing to override. Returns only what differs from the defaults.
 */
export function fitFill(spec: FillSpec): { overrides: Overrides; adjustments: Adjustment[] } {
  const { palette, steps, scale, fill, theme, defaults, defaultFg, foregrounds, tokens } = spec;
  const overrides: Overrides = {};
  const adjustments: Adjustment[] = [];
  const describe = (hex: string, step: number) => `${scale}-${step} ${hex}`;
  const solid = palette[defaults.solid];
  const fg = [defaultFg, ...foregrounds].find((f) => contrastRatio(f, solid) >= TEXT_MIN) ?? foregrounds.reduce((a, b) => (contrastRatio(b, solid) > contrastRatio(a, solid) ? b : a));
  if (fg !== defaultFg) {
    overrides[tokens.fg] = fg;
    adjustments.push({
      theme,
      token: tokens.fg,
      from: `${defaultFg}, ${fixed(contrastRatio(defaultFg, solid))}:1 on the solid`,
      to: `${fg}, ${fixed(contrastRatio(fg, solid))}:1 on the solid`,
      reason: `The text on the ${fill} fill must be ${TEXT_MIN}:1; ${defaultFg} did not hold it on ${solid}`,
    });
  }
  // With a light foreground the hover and the active step go darker, with a dark one lighter: that is what keeps the contrast.
  const goDarker = !isDark(fg);
  const direction = (goDarker ? steps.filter((s) => s >= defaults.solid) : [...steps].filter((s) => s <= defaults.solid).reverse()).slice(1);
  const holds = (s: number) => contrastRatio(fg, palette[s]) >= TEXT_MIN;
  const monotone = goDarker ? defaults.hover > defaults.solid && defaults.active > defaults.hover : defaults.hover < defaults.solid && defaults.active < defaults.hover;
  if (!(monotone && holds(defaults.hover) && holds(defaults.active))) {
    const hover = direction.find(holds) ?? defaults.solid;
    const active = direction.filter((s) => (goDarker ? s > hover : s < hover)).find(holds) ?? hover;
    if (hover !== defaults.hover) {
      overrides[tokens.hover] = `var(--${scale}-${hover})`;
      adjustments.push({ theme, token: tokens.hover, from: describe(palette[defaults.hover], defaults.hover), to: describe(palette[hover], hover), reason: `With a ${goDarker ? 'light' : 'dark'} foreground on the fill, hover goes ${goDarker ? 'darker' : 'lighter'}` });
    }
    if (active !== defaults.active) {
      overrides[tokens.active] = `var(--${scale}-${active})`;
      adjustments.push({ theme, token: tokens.active, from: describe(palette[defaults.active], defaults.active), to: describe(palette[active], active), reason: `With a ${goDarker ? 'light' : 'dark'} foreground on the fill, active goes ${goDarker ? 'darker' : 'lighter'}` });
    }
  }
  return { overrides, adjustments };
}

/**
 * Makes a theme accessible: finds, for each token that reads the brand scale, whether its default step passes WCAG AA against what it is read on, and,
 * when it does not, points the token at the nearest step of the same scale that does (a text colour goes darker on the light theme and lighter on the
 * dark one; the foreground of the solid fill goes to white, the dark of the dark theme, or black; the hover and the active step move the way that keeps
 * the foreground readable). It never changes the scale, the hue or the chosen colour: only which step a token reads.
 *
 * `overrides` holds only the tokens that differ from the default reading, so from the Sereno scale it is empty. `adjustments` says each change in words.
 * `results` is the contrast of every pair after the fit, all `ok`.
 */
export function fitTheme(palette: Palette): { overrides: ThemeFit; adjustments: Adjustment[]; results: PairResult[] } {
  return fitThemeOn(SERENO_SURFACES, palette);
}

/** `fitTheme` against other surfaces than the Sereno ones. */
export function fitThemeOn(surfaces: Surfaces, palette: Palette): { overrides: ThemeFit; adjustments: Adjustment[]; results: PairResult[] } {
  const overrides: ThemeFit = { light: {}, dark: {} };
  const adjustments: Adjustment[] = [];

  for (const theme of ['light', 'dark'] as const) {
    const ov = overrides[theme];
    const bg = backgrounds(palette, theme, surfaces);
    const darker = theme === 'light';
    const step = DEFAULT_STEP[theme];
    const describe = (hex: string, step?: number) => (step === undefined ? hex : `brand-${step} ${hex}`);
    const ratioOn = (hex: string, ...on: string[]) => fixed(Math.min(...on.map((b) => contrastRatio(hex, b))));

    /** Points `role` at the first step from `start` that holds `min` on every background, and says so. `on` is each background with its name. */
    function fitRole(role: Exclude<Role, 'fg' | 'solid' | 'hover' | 'active'>, on: Array<[name: string, hex: string]>, min: number, label: string, start: PaletteStep = step[role]) {
      const found = stepsFrom(start, darker).find((s) => on.every(([, b]) => contrastRatio(palette[s], b) >= min));
      if (found === undefined) throw new RangeError(`no step of the brand scale holds ${min}:1 for ${TOKEN[role]} in the ${theme} theme`);
      if (found !== step[role]) {
        const hexes = on.map(([, b]) => b);
        ov[TOKEN[role]] = `var(--brand-${found})`;
        adjustments.push({
          theme,
          token: TOKEN[role],
          from: `${describe(palette[step[role]], step[role])}, ${ratioOn(palette[step[role]], ...hexes)}:1 at the worst`,
          to: `${describe(palette[found], found)}, ${ratioOn(palette[found], ...hexes)}:1 at the worst`,
          reason: `${label} must be ${min}:1 against ${on.map(([n]) => n).join(', ')}; the ${darker ? 'darker' : 'lighter'} step ${found} holds it`,
        });
      }
      return found;
    }

    fitRole('text', [['--bg-surface', bg.surface], ['--bg-canvas', bg.canvas], ['--bg-brand-soft', bg.soft], ['--interactive-ghost-hover', bg.hover]], TEXT_MIN, 'The brand text colour');
    const linkStep = fitRole('link', [['--bg-surface', bg.surface], ['--bg-canvas', bg.canvas]], TEXT_MIN, 'The link colour');
    // The hover of a link is at least as strong as the link.
    const hoverStart = (darker ? Math.max(linkStep, step.linkHover) : Math.min(linkStep, step.linkHover)) as PaletteStep;
    fitRole('linkHover', [['--bg-surface', bg.surface]], TEXT_MIN, 'The link hover colour', hoverStart);
    fitRole('focus', [['--bg-surface', bg.surface], ['--bg-canvas', bg.canvas]], NON_TEXT_MIN, 'The focus border');
    fitRole('infoFg', [['--status-info-bg', bg.infoBg]], TEXT_MIN, 'The text of the info tone');

    // The solid fill keeps the colour the person chose: what gives is the foreground on it, and the way hover and active move.
    const fill = fitFill({
      palette,
      steps: PALETTE_STEPS,
      scale: 'brand',
      fill: 'primary',
      theme,
      defaults: { solid: step.solid, hover: step.hover, active: step.active },
      defaultFg: DEFAULT_FG[theme],
      foregrounds: FOREGROUNDS,
      tokens: { fg: TOKEN.fg, hover: TOKEN.hover, active: TOKEN.active },
    });
    Object.assign(ov, fill.overrides);
    adjustments.push(...fill.adjustments);
  }
  return { overrides, adjustments, results: checkThemeOn(surfaces, palette, overrides) };
}
