# @sereno-ds/tokens

## 0.55.0

### Minor Changes

- 6d2d4ba: New token `--radius-factor`: one number that multiplies every radius (#194, part of the theming work of #191).

  `radii.css` declares `--radius-factor: 1` and builds `--radius-xs`, `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-xl`, `--radius-2xl`, `--radius-control`, `--radius-card` and `--radius-sheet` as `calc(Npx * var(--radius-factor))`. At `0` the corners are square, above `1` they are rounder. `--radius-pill` and `--radius-avatar` stay `999px`: a pill and a circle are what they are at any factor. `--radius-chip`, the radius of the `Badge`, follows the factor like the others (`calc(16px * var(--radius-factor))`): at `1` a badge is still a pill, because the browser clips a radius to half the height, and below `1` it is squarer, square at `0`.

  ```css
  :root {
    --radius-factor: 0.5;
  } /* squarer */
  ```

  Set it on `:root`. A custom property that uses `var()` is resolved where it is declared, so setting the factor on a wrapper does not reach the radius tokens.

  What changes for an app: nothing at the default. At `1` every radius is the same number of pixels as before (`calc(6px * 1)` is `6px`; the chip is `16px` instead of `999px` and draws the same pill), and the visual reference images of the package did not change. An app that redefines a `--radius-*` token itself keeps working, because its own value replaces the `calc`.

## 0.54.0

## 0.53.0

## 0.52.0

## 0.51.0

## 0.50.0

## 0.49.0

## 0.48.0

## 0.47.0

## 0.46.0

## 0.45.0

## 0.44.0

## 0.43.0

## 0.42.1

## 0.42.0

## 0.41.4

## 0.41.3

## 0.41.2

## 0.41.1

## 0.41.0

## 0.40.1

## 0.40.0

## 0.39.0

## 0.38.0

## 0.37.1

## 0.37.0

## 0.36.4

## 0.36.3

## 0.36.2

## 0.36.1

## 0.36.0

## 0.35.0

## 0.34.0

## 0.33.2

## 0.33.1

## 0.33.0

## 0.32.0

## 0.31.0

### Minor Changes

- 588c9da: Adds `@sereno-ds/tokens/breakpoints` (SS-272) - a typed
  `{ sm: 560, md: 768, lg: 1024, xl: 1280 }` mirroring `--bp-*` in
  `spacing.css`, for the one thing a CSS custom property can't do on its
  own: feed a `@media` query (Tailwind's `@theme`, a `matchMedia` call, a
  React Native breakpoint check). A build-time script cross-checks the two
  against each other, so they can't silently drift apart across a release
  the way a hand-copied literal in a consuming app could.

  First real slice of SS-71 (converting the token layer to JS/TS for
  React Native) - scoped down to just breakpoints, for an immediate web
  need, rather than waiting on that epic's full theme-object conversion.

  Everything else in this package stays CSS-only on purpose: baking a
  Tailwind-specific `@theme` generator (or similar) into `@sereno-ds/tokens`
  would couple a tool-agnostic package to one consumer's build tool: this
  package doesn't otherwise know or care what CSS framework, if any, sits
  on top of it.

## 0.30.1

## 0.30.0

## 0.29.1

## 0.29.0

## 0.28.0

## 0.27.1

## 0.27.0

## 0.26.0

## 0.25.7

## 0.25.6

## 0.25.5

## 0.25.4

## 0.25.3

## 0.25.2

## 0.25.1

## 0.25.0

## 0.24.0
