import { defineConfig } from 'tsup';

/**
 * The token layer is CSS-first (see the `.css` files at the package root,
 * published as-is via `exports` - no build step for them). This only builds
 * the small JS/TS surface for values a CSS custom property can't serve on its
 * own: the breakpoints (`src/breakpoints.ts`, for a `@media` query) and the theme
 * engine (`src/theme.ts`, #192).
 */
export default defineConfig({
  entry: ['src/**/*.ts', '!src/**/*.d.ts', '!src/**/*.test.ts'],
  format: ['esm'],
  target: 'es2022',
  outDir: 'dist',
  dts: { compilerOptions: { incremental: false, composite: false, tsBuildInfoFile: null } },
  bundle: false,
  clean: true,
  sourcemap: true,
  splitting: false,
});
