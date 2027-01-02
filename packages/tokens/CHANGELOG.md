# @sereno-ds/tokens

## 0.64.1

### Patch Changes

- 991ef5f: The README shows how to apply your own brand in an app: where the CSS of `createTheme` goes, colours from a database, and your own fonts with `next/font`.

## 0.64.0

### Minor Changes

- bd57297: `createTheme()` takes two new options. `gray` tints every grey of the system (texts, borders, surfaces) with the hue of a colour, keeping the lightness, and `background: { light, dark }` sets the page canvas of each theme. The brand, the accent and the text greys are checked against them. Left out, nothing changes. A theme code that uses them is `s2`; `s1` links keep working.

## 0.63.2

## 0.63.1

## 0.63.0

## 0.62.1

## 0.62.0

## 0.61.0

## 0.60.1

## 0.60.0

## 0.59.1

## 0.59.0

## 0.58.0

## 0.57.0

### Minor Changes

- 059b88b: The element defaults of `base.css` (body, headings, links, box sizing, selection) are in the CSS cascade layer `base` (#230). A utility class now wins over them: in a Tailwind v4 app, `text-white`, `underline` or `mb-4` on a link or a heading used to do nothing. Headings and links keep the Sereno look next to Tailwind's preflight in either import order, and nothing has to be declared by the app.

  One behaviour changes: CSS of the app that is in no layer now wins over these defaults too, for example a global `a { color: inherit }`, even when it is loaded before `tokens.css`.

## 0.56.0

### Minor Changes

- 4ff4505: New token `--scaling`: one number that multiplies the spacing and the control heights (#195, part of the theming work of #191).

  `spacing.css` declares `--scaling: 1` and builds from it `--space-1` to `--space-12`, `--gutter-mobile` and `--gutter-desktop`, `--stack-tight`, `--stack-default`, `--stack-loose` and `--stack-section`, `--control-height-sm`, `-md`, `-lg` and `-xl`, `--topbar-height` and `--bottom-nav-height`, as `calc(Npx * var(--scaling))`. Below `1` the interface is denser, above `1` it is roomier; the documented range is `0.9` to `1.1`.

  ```css
  :root {
    --scaling: 0.9;
  } /* denser */
  ```

  Not scaled, on purpose: `--space-0`, the text sizes (`--text-*`), the icon sizes (`--icon-*`), `--tap-target-min` (a floor for touch, it must not shrink), the container widths, `--sidebar-width` and the breakpoints. Set `--scaling` on `:root`: a custom property that uses `var()` is resolved where it is declared, so a wrapper does not reach the tokens.

  What changes for an app: nothing at the default (`calc(8px * 1)` is `8px`), and the visual reference images of the package did not change. Components that still have a fixed pixel size in their own styles do not follow the scaling yet; that is the next step of #191 (#196).

- c23cae9: New entry point `@sereno-ds/tokens/theme` with `createPalette(colour)`: the brand scale of a theme from one colour (#198, part of the theming work of #192).

  ```ts
  import { createPalette } from "@sereno-ds/tokens/theme";

  createPalette("#0D9488"); // { 50: '#EAF4F3', 100: '#D8EDEA', ..., 600: '#0D9488', ..., 950: '#032421' }
  ```

  The colour is the solid step, `600`, exactly. The other ten steps (`50` to `950`, as `--brand-50` to `--brand-950`) follow the lightness curve, the chroma shape (held inside the sRGB gamut) and the small hue drift of the Sereno brand scale, measured in OKLCH, so a scale made from any colour reads like the Sereno one; made from the Sereno colour it reproduces the Sereno scale exactly. A grey, a white and a black make a grey scale. It throws a `TypeError` when the colour is not a hex colour (`#abc`, `abc`, `#aabbcc`).

  No runtime dependency: the OKLab and OKLCH maths is in the package. It does not check contrast yet; that is the next step of the theme engine, so a scale from `createPalette` is a starting point and not a guarantee of WCAG AA. Exports: `createPalette`, `PALETTE_STEPS`, and the types `Palette` and `PaletteStep`.

  What changes for an app: nothing, it is a new entry point. The CSS tokens are unchanged.

- bd336ca: `@sereno-ds/tokens/theme` has `createTheme()`: a theme from a few choices, as variables and as CSS (#200, part of the theming work of #192).

  ```ts
  import { createTheme } from "@sereno-ds/tokens/theme";

  const { css, variables, adjustments } = createTheme({
    brand: "#0D9488",
    accent: "#E11D48",
    radius: "large",
    density: "compact",
    fonts: { body: "Poppins" },
  });
  ```

  Every option is optional and what is left out stays the Sereno look: `createTheme()` makes the Sereno values and applying it changes nothing. `brand` and `accent` are hex colours, run through the engine and made accessible (for the accent too, the label on its fill holds 4.5:1 at rest, on hover and pressed, in both themes). `radius` is `none`, `small`, `medium`, `large` or `full` and sets `--radius-factor` (0, 0.6, 1, 1.5, 3); `density` is `compact`, `default` or `comfortable` and sets `--scaling` (0.9, 1, 1.1); `fonts` are family names for `--font-display`, `--font-body` and `--font-mono`, in front of the generic stacks, and a name that is not letters, digits, spaces and hyphens throws, because it can come from a URL. An option it does not understand throws a `TypeError` that says which.

  It returns `variables` (`root` for the multipliers, fonts and the two scales; `light` and `dark` for the semantic tokens that had to point somewhere else), the same as `css` (load it after `tokens.css`; the variables are set on `:root`), the `adjustments` of the contrast fit in words, and `results`. The semantic overrides of the light theme are scoped with `:root:not([data-theme="dark"]), [data-theme="light"]`, so they do not leak into the dark theme. New exports: `createTheme`, `RADII`, `DENSITIES`, `SERENO_BRAND`, `SERENO_ACCENT` and the types `Theme`, `ThemeOptions`, `ThemeVariables`, `Radius`, `Density`.

  What changes for an app: nothing, it is an addition to the `./theme` entry point.

- d0da7db: `@sereno-ds/tokens/theme` makes a theme accessible: `fitTheme`, `checkTheme` and `contrastRatio` (#199, part of the theming work of #192).

  A scale that looks right can still fail contrast (a yellow under white text, a pale colour as a text colour). `fitTheme(palette)` checks, in both themes, the pairs a theme of the brand has to keep (the brand text on the surface, the canvas and the soft brand background; the link and its hover; the text on the primary fill and on its hover and active step; the focus border; the text of the info tone), and, for each that fails WCAG AA (4.5:1 for text, 3:1 for the border), points the token at the nearest step of the same scale that holds it. A text colour goes darker on the light theme and lighter on the dark one; the text on the solid fill goes to white, to `#0F1220` or to black; hover and active move the way that keeps it readable. It never changes the scale, the hue or the colour that was chosen.

  ```ts
  import { createPalette, fitTheme } from "@sereno-ds/tokens/theme";

  const { overrides, adjustments, results } = fitTheme(
    createPalette("#EAB308")
  );
  // overrides.light['--text-brand'] is 'var(--brand-800)'; overrides.light['--interactive-primary-fg'] is '#0F1220'
  // adjustments says each change in words: from, to, reason
  ```

  `overrides` has only the tokens that differ from the default reading of the semantic layer, so from the Sereno colour it is empty and `adjustments` is empty: the default does not move. `checkTheme(palette, overrides?)` measures every pair, and `contrastRatio(a, b)` is the WCAG ratio of two hex colours. New exports: `fitTheme`, `checkTheme`, `contrastRatio` and the types `Adjustment`, `Overrides`, `PairResult`, `ThemeFit`, `ThemeName`.

  What changes for an app: nothing, they are additions to the new `./theme` entry point. The CSS tokens are unchanged.

- 72d7160: `@sereno-ds/tokens/theme` has `encodeTheme()` and `decodeTheme()`: a theme as a short string to put in a link (#203, part of the theming work of #193).

  ```ts
  import { decodeTheme, encodeTheme } from "@sereno-ds/tokens/theme";

  const code = encodeTheme({
    brand: "#0D9488",
    radius: "large",
    density: "compact",
    fonts: { body: "DM Sans" },
  });
  // 's1.0d9488..lc..DM_Sans.'
  const theme = decodeTheme(code); // { brand: '#0d9488', accent: '#0FA695', radius: 'large', density: 'compact', fonts: { body: 'DM Sans' } }
  ```

  `encodeTheme` takes the options of `createTheme` and leaves out what is the Sereno look, so the look itself is the short `s1...md...`; the code has no character a URL has to escape. It throws a `TypeError` for something `createTheme` would refuse. `decodeTheme` takes the code back as a complete set of options (the colours, the radius and the density always set, `fonts` only for the families the code names), and returns `null` for anything that is not a code this version wrote: the wrong shape or version, a colour that is not 6 hex digits, an unknown radius or density, a family name `createTheme` would refuse, a value that is not a string. It never throws, and what it returns is always something `createTheme` accepts, so a broken link is a reason to start from the Sereno look, not an error. New exports: `encodeTheme`, `decodeTheme` and the type `DecodedTheme`.

  Also fixed on the way: `createTheme({ radius: 'constructor' })` (or `toString`, any name every object has) passed the check and put a function in `--radius-factor`; the radius and the density now have to be one of their own names.

  What changes for an app: nothing, it is an addition to the `./theme` entry point.

### Patch Changes

- 9b712bf: The accent `Button` (`variant="accent"`) now holds WCAG AA on hover and when pressed in the light theme (#214). Its label is dark (`#04231F`), and the fill used to go **darker** under it: `--interactive-accent-hover` was `accent-600` (3.95:1) and `--interactive-accent-active` was `accent-700` (2.74:1); 4.5:1 is needed. In the light theme they are now `accent-400` (6.99:1) and `accent-300` (8.74:1): the fill goes lighter, as it already did in the dark theme. The resting state (5.46:1) and the dark theme (8.74:1 and 10.96:1) are unchanged.

  What changes for an app: the accent button looks lighter, not darker, while hovered and pressed in the light theme. An app that overrode `--interactive-accent-hover` or `--interactive-accent-active` itself is not affected. The theme engine (`@sereno-ds/tokens/theme`) now guarantees the label of the accent fill in all three states for any accent colour, as it does for the brand (see the changeset of `createTheme`).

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
