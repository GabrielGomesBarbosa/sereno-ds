/**
 * The reference the theme engine builds from (#198): the profile, in OKLCH, of the Sereno brand scale (`--brand-50` to `--brand-950` of
 * `colors.css`), made relative to its solid step. `L` is the lightness of each step, `k` the chroma of each step as a multiple of the chroma of
 * the solid, `dH` how far the hue drifts from the hue of the solid. A colour of another hue gets the same lightness curve, the same chroma
 * shape and the same drift, so the scale it makes reads like the Sereno one.
 *
 * It is a copy of what the CSS says, and `palette.test.ts` fails when it is not (it prints the new numbers): change the brand scale in
 * `colors.css` and the engine must be told.
 */

export interface Reference {
  /** The step names, from the lightest to the darkest. */
  readonly steps: readonly number[];
  /** The step that holds the colour the person chose, as the solid. */
  readonly seedStep: number;
  /** The OKLCH lightness of each step. */
  readonly L: readonly number[];
  /** The chroma of each step over the chroma of the solid. */
  readonly k: readonly number[];
  /** The hue of each step minus the hue of the solid, in degrees. */
  readonly dH: readonly number[];
}

export const BRAND: Reference = {
  steps: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
  seedStep: 600,
  L: [0.960105, 0.919734, 0.847418, 0.756321, 0.6615, 0.566022, 0.492235, 0.426429, 0.360883, 0.303908, 0.235257],
  k: [0.108407, 0.211086, 0.395362, 0.622388, 0.841951, 1.017248, 1, 0.851917, 0.685439, 0.517265, 0.372832],
  dH: [3.9438, 3.3482, 3.0697, 1.8577, 0.6882, -0.116, 0, 0.1493, 0.4822, 0.3071, 0.7937],
};
