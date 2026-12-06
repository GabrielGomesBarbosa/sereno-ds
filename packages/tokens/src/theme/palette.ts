import { ACHROMATIC, fitChroma, oklchToRgb, parseHex, rgbToOklch, toHex, type OKLCH } from './oklch.js';
import { BRAND, type Reference } from './reference.js';

/** The steps of a brand scale, as in `--brand-50` to `--brand-950`. */
export const PALETTE_STEPS = BRAND.steps as readonly [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

export type PaletteStep = (typeof PALETTE_STEPS)[number];

/** A scale: each step name and its colour, `#RRGGBB`. */
export type Palette = Record<PaletteStep, string>;

/**
 * Makes a scale from a reference and a colour: the lightness curve of the reference, rescaled so that the solid step is exactly the colour the
 * person chose; the chroma shape of the reference, scaled to the chroma of that colour and held inside the sRGB gamut; the hue of the colour,
 * with the small drift the reference has. The lightest and the darkest step stay where the reference puts them, unless the colour is itself
 * lighter or darker than they are, and then the scale is stretched so that it stays in order.
 */
export function generateScale(seed: string, reference: Reference): Record<number, string> {
  const rgb = parseHex(seed);
  if (!rgb) throw new TypeError(`createPalette needs a hex colour such as "#4a55b4", got ${JSON.stringify(seed)}`);
  const base = rgbToOklch(rgb);
  const { steps, seedStep, L: refL, k, dH } = reference;
  const j = steps.indexOf(seedStep);
  const last = steps.length - 1;
  // Where the lightest and the darkest steps go: the reference's, or, for a seed outside that range, just past the seed. A seed as light as the
  // reference's own keeps the reference's dark end (halving its lightness would move it for a reference whose dark end is not that far down).
  const top = Math.max(refL[0], base.L + (1 - base.L) * 0.5);
  const bottom = base.L >= refL[j] - 1e-3 ? refL[last] : Math.min(refL[last], base.L * 0.5);
  const grey = base.C < ACHROMATIC;

  const out: Record<number, string> = {};
  steps.forEach((step, i) => {
    if (i === j) {
      out[step] = toHex(rgb); // the colour the person chose, exactly
      return;
    }
    const L =
      i < j
        ? base.L + ((refL[i] - refL[j]) / (refL[0] - refL[j])) * (top - base.L)
        : base.L - ((refL[j] - refL[i]) / (refL[j] - refL[last])) * (base.L - bottom);
    const H = (base.H + dH[i] + 360) % 360;
    const C = grey ? 0 : fitChroma(L, base.C * k[i], H);
    const color: OKLCH = { L, C, H };
    out[step] = toHex(oklchToRgb(color));
  });
  return out;
}

/**
 * The brand scale of a theme, made from one colour (`#4a55b4`, `#abc`, with or without the `#`). The colour is the solid step, `600`, exactly;
 * the others follow the lightness curve and the chroma shape of the Sereno brand scale, so the Sereno look is what you get from the Sereno
 * colour and a scale of the same character from any other. It throws a `TypeError` when the colour is not a hex colour.
 *
 * It makes the scale and nothing else: it does not check contrast (the next step of the theme engine does).
 */
export function createPalette(seed: string): Palette {
  return generateScale(seed, BRAND) as Palette;
}
