---
"@sereno-ds/tokens": minor
---

New token `--radius-factor`: one number that multiplies every radius (#194, part of the theming work of #191).

`radii.css` declares `--radius-factor: 1` and builds `--radius-xs`, `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-xl`, `--radius-2xl`, `--radius-control`, `--radius-card` and `--radius-sheet` as `calc(Npx * var(--radius-factor))`. At `0` the corners are square, above `1` they are rounder. `--radius-pill` and `--radius-avatar` stay `999px`: a pill and a circle are what they are at any factor. `--radius-chip`, the radius of the `Badge`, follows the factor like the others (`calc(16px * var(--radius-factor))`): at `1` a badge is still a pill, because the browser clips a radius to half the height, and below `1` it is squarer, square at `0`.

```css
:root { --radius-factor: 0.5; } /* squarer */
```

Set it on `:root`. A custom property that uses `var()` is resolved where it is declared, so setting the factor on a wrapper does not reach the radius tokens.

What changes for an app: nothing at the default. At `1` every radius is the same number of pixels as before (`calc(6px * 1)` is `6px`; the chip is `16px` instead of `999px` and draws the same pill), and the visual reference images of the package did not change. An app that redefines a `--radius-*` token itself keeps working, because its own value replaces the `calc`.
