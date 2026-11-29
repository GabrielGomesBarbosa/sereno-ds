/**
 * Colour maths for the theme engine (#198): sRGB hex to OKLab / OKLCH and back, with the sRGB gamut as the limit. OKLab is the perceptual
 * space of Bjorn Ottosson (https://bottosson.github.io/posts/oklab/); its lightness is what makes a scale made in one hue read like the same
 * scale in another. Written here, and tested, so the package has no runtime dependency.
 */

/** A colour in gamma-encoded sRGB, each channel from 0 to 1. */
export type RGB = readonly [r: number, g: number, b: number];

/** A colour in OKLCH: lightness `L` (0 to 1), chroma `C` (0 to about 0.4) and hue `H` in degrees (0 to 360). */
export interface OKLCH {
  L: number;
  C: number;
  H: number;
}

/** Below this chroma a colour is a grey: its hue is not meaningful. */
export const ACHROMATIC = 0.0015;

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

/** `#abc`, `abc`, `#aabbcc` or `aabbcc` (any case) as sRGB, or `null` when it is not a colour of that kind. */
export function parseHex(input: string): RGB | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1];
  return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
}

/** `#RRGGBB`, upper case; the channels are clamped to the gamut and rounded to 8 bits. */
export function toHex(rgb: RGB): string {
  return '#' + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** sRGB to OKLCH. */
export function rgbToOklch(rgb: RGB): OKLCH {
  const [r, g, b] = rgb.map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(a, bb);
  const H = C < ACHROMATIC ? 0 : ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
  return { L, C, H };
}

/** OKLCH to linear sRGB, not clamped: a channel outside 0 to 1 means the colour is outside the sRGB gamut. */
export function oklchToLinear({ L, C, H }: OKLCH): [number, number, number] {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}

/** OKLCH to gamma-encoded sRGB, clamped to the gamut. */
export function oklchToRgb(c: OKLCH): RGB {
  const [r, g, b] = oklchToLinear(c).map((v) => toGamma(Math.min(1, Math.max(0, v))));
  return [r, g, b];
}

/** Whether an OKLCH colour can be drawn in sRGB (a small tolerance for rounding). */
export function inGamut(c: OKLCH): boolean {
  return oklchToLinear(c).every((v) => v >= -1e-5 && v <= 1 + 1e-5);
}

/** The largest chroma, not above `C`, that `L` and `H` can have inside the sRGB gamut (found by bisection). */
export function fitChroma(L: number, C: number, H: number): number {
  if (inGamut({ L, C, H })) return C;
  let lo = 0;
  let hi = C;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut({ L, C: mid, H })) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** The distance between two colours in OKLab (what `deltaEOK` of CSS Color 4 measures); about 0.02 is a just noticeable difference. */
export function distance(x: OKLCH, y: OKLCH): number {
  const ax = x.C * Math.cos((x.H * Math.PI) / 180);
  const bx = x.C * Math.sin((x.H * Math.PI) / 180);
  const ay = y.C * Math.cos((y.H * Math.PI) / 180);
  const by = y.C * Math.sin((y.H * Math.PI) / 180);
  return Math.hypot(x.L - y.L, ax - ay, bx - by);
}
