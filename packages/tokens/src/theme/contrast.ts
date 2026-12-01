import { parseHex, toHex, type RGB } from './oklch.js';

const channel = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

/** The relative luminance of a colour, as WCAG defines it (0 black, 1 white). */
export function luminance([r, g, b]: RGB): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function rgbOf(hex: string): RGB {
  const rgb = parseHex(hex);
  if (!rgb) throw new TypeError(`expected a hex colour, got ${JSON.stringify(hex)}`);
  return rgb;
}

/** The WCAG contrast ratio of two hex colours, from 1 (the same) to 21 (black on white). */
export function contrastRatio(a: string, b: string): number {
  const x = luminance(rgbOf(a));
  const y = luminance(rgbOf(b));
  const [hi, lo] = x > y ? [x, y] : [y, x];
  return (hi + 0.05) / (lo + 0.05);
}

/** What CSS `color-mix(in srgb, A p%, B)` makes: each channel mixed as it is written, `weight` being the share of `a`. */
export function mixSrgb(a: string, b: string, weight: number): string {
  const x = rgbOf(a);
  const y = rgbOf(b);
  return toHex([x[0] * weight + y[0] * (1 - weight), x[1] * weight + y[1] * (1 - weight), x[2] * weight + y[2] * (1 - weight)]);
}
