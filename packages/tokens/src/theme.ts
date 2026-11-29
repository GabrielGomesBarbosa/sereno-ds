/**
 * The theme engine of `@sereno-ds/tokens` (#192): makes the colour scales of a theme from one colour. Pure TypeScript, no runtime
 * dependency. See `docs/theming.md` for what a theme replaces and what it keeps.
 */
export { createPalette, PALETTE_STEPS } from './theme/palette.js';
export type { Palette, PaletteStep } from './theme/palette.js';
