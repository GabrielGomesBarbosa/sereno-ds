import { checkAccentOn, createAccentPalette, fitAccentOn } from './accent.js';
import { checkThemeOn, fitThemeOn, type Adjustment, type Overrides, type PairResult } from './fit.js';
import { neutralTheme } from './neutral.js';
import { createPalette } from './palette.js';
import { parseHex } from './oklch.js';

/** The Sereno brand colour, the solid (`--brand-600`) of the default look, and the Sereno accent colour (`--accent-500`). */
export const SERENO_BRAND = '#4A55B4';
export const SERENO_ACCENT = '#0FA695';

/** How round the corners are: the number `--radius-factor` gets. `medium` is the Sereno look. */
export const RADII = { none: 0, small: 0.6, medium: 1, large: 1.5, full: 3 } as const;
/** How dense the interface is: the number `--scaling` gets. `default` is the Sereno look. */
export const DENSITIES = { compact: 0.9, default: 1, comfortable: 1.1 } as const;

export type Radius = keyof typeof RADII;
export type Density = keyof typeof DENSITIES;

/** What a theme is made from. Every field is optional: what is left out stays the Sereno look. */
export interface ThemeOptions {
  /** The brand colour, the solid of the primary fill: a hex colour. */
  brand?: string;
  /** The accent colour: a hex colour. */
  accent?: string;
  /** The colour the greys take their hue and strength from (texts, borders, surfaces): a hex colour. Their lightness does not change. */
  gray?: string;
  /** The page canvas of each theme: a hex colour. A light one has to be very light and a dark one very dark; one that is not is brought there. */
  background?: { light?: string; dark?: string };
  radius?: Radius;
  density?: Density;
  /** Font family names for the three font variables (`Poppins`, `Source Serif 4`). Loading the font files is the app's job. */
  fonts?: { display?: string; body?: string; mono?: string };
}

/** The custom properties of a theme: `root` for the whole page (the multipliers, the fonts and the two scales), `light` and `dark` for the semantic tokens that had to point somewhere else. */
export interface ThemeVariables {
  root: Record<string, string>;
  light: Overrides;
  dark: Overrides;
}

export interface Theme {
  variables: ThemeVariables;
  /** The same as CSS: load it after `tokens.css`, on the page (the variables are set on `:root`). */
  css: string;
  /** What the contrast fit changed, in words. Empty for the Sereno look. */
  adjustments: Adjustment[];
  /** The contrast of every pair of the brand and the accent after the fit, and of the greys when the theme has its own: all `ok`. */
  results: PairResult[];
}

/** The generic stacks the Sereno variables end with, after the font a theme names. */
const FALLBACK = { display: '"Segoe UI",system-ui,sans-serif', body: '"Segoe UI",system-ui,sans-serif', mono: 'ui-monospace,SFMono-Regular,monospace' } as const;
/** A family name: letters, digits, spaces and hyphens, nothing a stylesheet could be broken out of. */
const FONT_NAME = /^[A-Za-z0-9][A-Za-z0-9 -]{0,63}$/;
/** An own key of a table: `'constructor' in RADII` is true, and `RADII['constructor']` is a function, not a factor. */
export const own = (table: object, key: string): boolean => Object.prototype.hasOwnProperty.call(table, key);
/** Whether a string is a family name `createTheme` accepts. Not part of the public surface: `decodeTheme` uses it, so the two cannot disagree. */
export const isFontName = (name: string): boolean => FONT_NAME.test(name);

function color(value: string, field: string): string {
  if (!parseHex(value)) throw new TypeError(`${field} needs a hex colour such as "#4a55b4", got ${JSON.stringify(value)}`);
  return value;
}

/**
 * Makes a theme from a few choices: a brand colour and an accent (run through the engine and made accessible), the greys and the page background,
 * how round the corners are, how dense the interface is, and the fonts. With no argument it is the Sereno look: applying it changes nothing. It throws a `TypeError` for a value it does
 * not understand, and says which.
 */
export function createTheme(options: ThemeOptions = {}): Theme {
  const { brand = SERENO_BRAND, accent = SERENO_ACCENT, gray, background = {}, radius = 'medium', density = 'default', fonts = {} } = options;
  color(brand, 'brand');
  color(accent, 'accent');
  if (gray !== undefined) color(gray, 'gray');
  for (const theme of ['light', 'dark'] as const) if (background[theme] !== undefined) color(background[theme], `background.${theme}`);
  if (!own(RADII, radius)) throw new TypeError(`radius is ${JSON.stringify(radius)}: expected ${Object.keys(RADII).join(', ')}`);
  if (!own(DENSITIES, density)) throw new TypeError(`density is ${JSON.stringify(density)}: expected ${Object.keys(DENSITIES).join(', ')}`);

  const root: Record<string, string> = { '--radius-factor': String(RADII[radius]), '--scaling': String(DENSITIES[density]) };
  for (const kind of ['display', 'body', 'mono'] as const) {
    const name = fonts[kind];
    if (name === undefined) continue;
    if (!FONT_NAME.test(name)) throw new TypeError(`fonts.${kind} is ${JSON.stringify(name)}: a family name is letters, digits, spaces and hyphens, up to 64`);
    root[`--font-${kind}`] = `"${name}",${FALLBACK[kind]}`;
  }

  const brandPalette = createPalette(brand);
  const accentPalette = createAccentPalette(accent);
  for (const [step, hex] of Object.entries(brandPalette)) root[`--brand-${step}`] = hex;
  for (const [step, hex] of Object.entries(accentPalette)) root[`--accent-${step}`] = hex;

  // The greys come first: the brand and the accent are read against the surfaces they make.
  const neutral = neutralTheme(gray, background);
  Object.assign(root, neutral.scale);
  const ownNeutrals = gray !== undefined || background.light !== undefined || background.dark !== undefined;

  const b = fitThemeOn(neutral.surfaces, brandPalette);
  const a = fitAccentOn(neutral.surfaces, accentPalette);
  const variables: ThemeVariables = {
    root,
    light: { ...neutral.light, ...b.overrides.light, ...a.overrides.light },
    dark: { ...neutral.dark, ...b.overrides.dark, ...a.overrides.dark },
  };
  const results = [...checkThemeOn(neutral.surfaces, brandPalette, b.overrides), ...checkAccentOn(neutral.surfaces, accentPalette, a.overrides), ...(ownNeutrals ? neutral.results : [])];
  return { variables, css: toCss(variables), adjustments: [...neutral.adjustments, ...b.adjustments, ...a.adjustments], results };
}

const block = (selector: string, vars: Record<string, string>) => `${selector} {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`;

function toCss({ root, light, dark }: ThemeVariables): string {
  const isScale = (name: string) => /^--(brand|accent|neutral)-\d+$/.test(name);
  const page = Object.fromEntries(Object.entries(root).filter(([k]) => !isScale(k)));
  const scales = Object.fromEntries(Object.entries(root).filter(([k]) => isScale(k)));
  const parts = [
    '/* Made by createTheme (@sereno-ds/tokens/theme). Load it after tokens.css; the variables are set on :root, so this has to be a page-wide stylesheet. */',
    block(':root', page),
    // The scales are declared by colors.css on `:root, [data-theme="light"]` (a light island inside a dark page declares them again): the same selector, later, wins.
    block(':root, [data-theme="light"]', scales),
  ];
  // Not `:root` alone: it would also match a dark page, and, being later than colors.css, would win over the dark values.
  if (Object.keys(light).length) parts.push(block(':root:not([data-theme="dark"]), [data-theme="light"]', light));
  if (Object.keys(dark).length) parts.push(block('[data-theme="dark"]', dark));
  return parts.join('\n') + '\n';
}
