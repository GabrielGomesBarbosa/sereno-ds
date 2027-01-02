import { DENSITIES, RADII, type ThemeOptions } from '@sereno-ds/tokens/theme';

/**
 * What the URL of the theme preview (`/theme-preview/`) says (#201): the look of a theme as plain query parameters, so the playground of
 * #203 only has to put a string in an iframe, and anyone can open the preview alone with a link.
 *
 *   ?brand=4a55b4  &accent=0fa695  &gray=78716c  &bg=fdfbf7  &bgdark=141210  &radius=large  &density=compact  &font=Poppins  &display=  &body=  &mono=  &mode=dark
 *
 * Everything is optional, and a value that is not understood is ignored (never an error: a half typed colour in the playground must not
 * blank the preview). `font` sets the display and the body family together; `display`, `body` and `mono` set one each, and win over it.
 */
export type PreviewMode = 'light' | 'dark';

export interface PreviewParams {
  options: ThemeOptions;
  /** `null` when the URL does not say: the page keeps the theme the visitor already has. */
  mode: PreviewMode | null;
}

/** A colour with or without the `#` (a `#` in a URL has to be escaped: `brand=4a55b4` is the plain way). */
const HEX = /^#?([0-9a-f]{6})$/i;
/** The same rule `createTheme` has for a family name (letters, digits, spaces, hyphens, up to 64): nothing a stylesheet could be broken out of. */
const FONT = /^[A-Za-z0-9][A-Za-z0-9 -]{0,63}$/;

const hex = (value: string | null) => {
  const match = value ? HEX.exec(value.trim()) : null;
  return match ? `#${match[1].toLowerCase()}` : undefined;
};

const font = (value: string | null) => (value && FONT.test(value.trim()) ? value.trim() : undefined);

const own = <T extends object>(table: T, key: string | null): key is Extract<keyof T, string> => key !== null && Object.prototype.hasOwnProperty.call(table, key);

export function parsePreviewParams(search: string | URLSearchParams): PreviewParams {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  const options: ThemeOptions = {};

  const brand = hex(params.get('brand'));
  if (brand) options.brand = brand;
  const accent = hex(params.get('accent'));
  if (accent) options.accent = accent;
  const gray = hex(params.get('gray'));
  if (gray) options.gray = gray;
  const light = hex(params.get('bg'));
  const dark = hex(params.get('bgdark'));
  if (light || dark) options.background = { ...(light && { light }), ...(dark && { dark }) };

  const radius = params.get('radius');
  if (own(RADII, radius)) options.radius = radius;
  const density = params.get('density');
  if (own(DENSITIES, density)) options.density = density;

  const both = font(params.get('font'));
  const fonts = { display: font(params.get('display')) ?? both, body: font(params.get('body')) ?? both, mono: font(params.get('mono')) };
  for (const [kind, name] of Object.entries(fonts)) {
    if (name) (options.fonts ??= {})[kind as keyof typeof fonts] = name;
  }

  const mode = params.get('mode');
  return { options, mode: mode === 'light' || mode === 'dark' ? mode : null };
}

/**
 * The query string that says a theme to the preview: the other way round from `parsePreviewParams`, and what the playground (#203) sends it. Colours go
 * without the `#` (a `#` in a URL has to be escaped). `mode` is left out when it is `null` (the preview keeps the visitor's theme).
 */
export function toPreviewSearch(options: ThemeOptions, mode: PreviewMode | null = null): string {
  const params = new URLSearchParams();
  if (options.brand) params.set('brand', options.brand.replace('#', ''));
  if (options.accent) params.set('accent', options.accent.replace('#', ''));
  if (options.gray) params.set('gray', options.gray.replace('#', ''));
  if (options.background?.light) params.set('bg', options.background.light.replace('#', ''));
  if (options.background?.dark) params.set('bgdark', options.background.dark.replace('#', ''));
  if (options.radius) params.set('radius', options.radius);
  if (options.density) params.set('density', options.density);
  for (const kind of ['display', 'body', 'mono'] as const) {
    const name = options.fonts?.[kind];
    if (name) params.set(kind, name);
  }
  if (mode) params.set('mode', mode);
  return params.toString();
}
