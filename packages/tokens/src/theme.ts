/**
 * The theme engine of `@sereno-ds/tokens` (#192): makes the colour scales of a theme from one colour. Pure TypeScript, no runtime
 * dependency. See `docs/theming.md` for what a theme replaces and what it keeps.
 */
export { createPalette, PALETTE_STEPS } from './theme/palette.js';
export type { Palette, PaletteStep } from './theme/palette.js';
export { checkTheme, fitTheme } from './theme/fit.js';
export type { Adjustment, Overrides, PairResult, ThemeFit, ThemeName } from './theme/fit.js';
export { contrastRatio } from './theme/contrast.js';
export { createTheme, DENSITIES, RADII, SERENO_ACCENT, SERENO_BRAND } from './theme/create.js';
export { SERENO_BACKGROUND, SERENO_GRAY } from './theme/neutral.js';
export type { Density, Radius, Theme, ThemeOptions, ThemeVariables } from './theme/create.js';
export { decodeTheme, encodeTheme } from './theme/code.js';
export type { DecodedTheme } from './theme/code.js';
