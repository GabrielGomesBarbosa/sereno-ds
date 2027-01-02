import { DENSITIES, isFontName, own, RADII, SERENO_ACCENT, SERENO_BRAND, type Density, type Radius, type ThemeOptions } from './create.js';
import { SERENO_BACKGROUND, SERENO_GRAY } from './neutral.js';

/**
 * A theme as a short string, to put in a link (#203): `encodeTheme` makes it from the options of `createTheme`, `decodeTheme` takes it back.
 *
 *     s1.0d9488.e11d48.lc.Lora.DM_Sans.
 *     |  |      |      || |    |       the mono family (empty: the Sereno one)
 *     |  |      |      || |    the body family (a space is written `_`)
 *     |  |      |      || the display family
 *     |  |      |      |the density: c compact, d default, x comfortable
 *     |  |      |      the radius: n none, s small, m medium, l large, f full
 *     |  |      the accent colour, 6 hex digits (empty: the Sereno one)
 *     |  the brand colour, 6 hex digits (empty: the Sereno one)
 *     the version of the format
 *
 * A theme with its own greys or background is `s2`, with three more parts: the gray, the light background and the dark one, each 6 hex digits or empty.
 *
 * What is the Sereno look is left out, so the look itself is `s1...md...` and stays short. The code is plain text with no characters a URL needs
 * to escape. It is a convenience for sharing, not a secret and not a signature: `decodeTheme` trusts nothing in it.
 */
const VERSION = 's1';
/** The version of a code that also has greys or a background of its own (#258): three more parts at the end. */
const VERSION_NEUTRALS = 's2';

const RADIUS_CODE: Record<Radius, string> = { none: 'n', small: 's', medium: 'm', large: 'l', full: 'f' };
const DENSITY_CODE: Record<Density, string> = { compact: 'c', default: 'd', comfortable: 'x' };
const invert = <K extends string>(table: Record<K, string>) => Object.fromEntries(Object.entries<string>(table).map(([k, v]) => [v, k])) as Record<string, K>;
const RADIUS_BY_CODE = invert(RADIUS_CODE);
const DENSITY_BY_CODE = invert(DENSITY_CODE);

const HEX = /^[0-9a-f]{6}$/i;
/** The longest code `decodeTheme` reads: the longest legal one is about 230 characters (three 64 character names). */
const MAX_LENGTH = 300;

/** The theme a code stands for: the same shape `createTheme` takes, with the colours, the radius and the density always set, and `fonts` only for the families it names. */
export type DecodedTheme = Required<Pick<ThemeOptions, 'brand' | 'accent' | 'radius' | 'density'>> & Pick<ThemeOptions, 'gray' | 'background' | 'fonts'>;

const sameColor = (a: string, b: string) => a.replace('#', '').toLowerCase() === b.replace('#', '').toLowerCase();

function colorSegment(value: string | undefined, sereno: string, field: string): string {
  if (value === undefined || sameColor(value, sereno)) return '';
  const hex = value.trim().replace('#', '');
  if (!HEX.test(hex)) throw new TypeError(`${field} needs a colour of 6 hex digits such as "#0d9488", got ${JSON.stringify(value)}`);
  return hex.toLowerCase();
}

/**
 * The code of a theme. It throws a `TypeError` for something `createTheme` would refuse (a colour that is not 6 hex digits, a radius or a
 * density it does not know, a family name it would not accept). Three digit colours are not accepted: the code is of the 6 digit form.
 */
export function encodeTheme(options: ThemeOptions = {}): string {
  const { brand, accent, gray, background = {}, radius = 'medium', density = 'default', fonts = {} } = options;
  if (!own(RADII, radius)) throw new TypeError(`radius is ${JSON.stringify(radius)}: expected ${Object.keys(RADII).join(', ')}`);
  if (!own(DENSITIES, density)) throw new TypeError(`density is ${JSON.stringify(density)}: expected ${Object.keys(DENSITIES).join(', ')}`);
  const family = (kind: 'display' | 'body' | 'mono') => {
    const name = fonts[kind];
    if (name === undefined) return '';
    if (!isFontName(name)) throw new TypeError(`fonts.${kind} is ${JSON.stringify(name)}: a family name is letters, digits, spaces and hyphens, up to 64`);
    return name.replace(/ /g, '_');
  };
  const parts = [colorSegment(brand, SERENO_BRAND, 'brand'), colorSegment(accent, SERENO_ACCENT, 'accent'), RADIUS_CODE[radius] + DENSITY_CODE[density], family('display'), family('body'), family('mono')];
  const neutrals = [
    colorSegment(gray, SERENO_GRAY, 'gray'),
    colorSegment(background.light, SERENO_BACKGROUND.light, 'background.light'),
    colorSegment(background.dark, SERENO_BACKGROUND.dark, 'background.dark'),
  ];
  return neutrals.some(Boolean) ? [VERSION_NEUTRALS, ...parts, ...neutrals].join('.') : [VERSION, ...parts].join('.');
}

/**
 * The theme a code stands for, or `null` when it is not a code this version wrote: the wrong shape, an unknown version, a colour that is not 6 hex
 * digits, an unknown radius or density, a family name `createTheme` would refuse, or something that is not a string. It never throws, so a
 * broken link is a reason to start from the Sereno look, not an error page.
 */
export function decodeTheme(code: unknown): DecodedTheme | null {
  if (typeof code !== 'string' || code.length > MAX_LENGTH) return null;
  const parts = code.trim().split('.');
  const known = (parts[0] === VERSION && parts.length === 7) || (parts[0] === VERSION_NEUTRALS && parts.length === 10);
  if (!known) return null;
  const [, brand, accent, look, display, body, mono, gray = '', bgLight = '', bgDark = ''] = parts;

  if ([brand, accent, gray, bgLight, bgDark].some((hex) => hex && !HEX.test(hex))) return null;
  if (look.length !== 2) return null;
  const radius = RADIUS_BY_CODE[look[0]];
  const density = DENSITY_BY_CODE[look[1]];
  if (!radius || !density) return null;

  const fonts: NonNullable<ThemeOptions['fonts']> = {};
  for (const [kind, written] of [['display', display], ['body', body], ['mono', mono]] as const) {
    if (!written) continue;
    const name = written.replace(/_/g, ' ');
    if (!isFontName(name)) return null;
    fonts[kind] = name;
  }

  const decoded: DecodedTheme = { brand: brand ? `#${brand.toLowerCase()}` : SERENO_BRAND, accent: accent ? `#${accent.toLowerCase()}` : SERENO_ACCENT, radius, density };
  if (Object.keys(fonts).length) decoded.fonts = fonts;
  if (gray) decoded.gray = `#${gray.toLowerCase()}`;
  if (bgLight || bgDark) decoded.background = { ...(bgLight && { light: `#${bgLight.toLowerCase()}` }), ...(bgDark && { dark: `#${bgDark.toLowerCase()}` }) };
  return decoded;
}
