# @sereno-ds/tokens

The token layer of the Sereno Design System. CSS custom properties (colors, typography, spacing, radii, elevation, motion) with light and `[data-theme="dark"]` values. CSS-first: the one JS export ([Breakpoints](#breakpoints), below) exists only for values a CSS custom property can't serve on its own.

Required by [`@sereno-ds/ui`](https://www.npmjs.com/package/@sereno-ds/ui); usable on its own if you want the Sereno scales without the components.

## Install

```bash
npm i @sereno-ds/tokens
```

## Use

Import the barrel once at the app root, **before** any component styles:

```ts
import '@sereno-ds/tokens/tokens.css';
```

That pulls, in order: `colors`, `typography`, `spacing`, `radii`, `elevation`, `motion`, `base` (a light element reset). The element defaults of `base` are in the CSS cascade layer `base`, so a utility class (Tailwind's included) wins over them and you do not have to declare anything. Any CSS of yours that is in no layer wins over them too, a global reset such as `a { color: inherit }` for example. You can also import a single layer:

```ts
import '@sereno-ds/tokens/colors.css';
import '@sereno-ds/tokens/spacing.css';
```

## Breakpoints

`spacing.css` defines the canonical breakpoints as `--bp-sm` / `--bp-md` / `--bp-lg` / `--bp-xl`, but a CSS `@media` query can't read a custom property, anything that has to write one (a Tailwind `@theme`, a `matchMedia` call) needs the literal pixel number. Import it instead of retyping it by hand:

```ts
import { breakpoints } from '@sereno-ds/tokens/breakpoints';
// { sm: 560, md: 768, lg: 1024, xl: 1280 }
```

A build-time check keeps this in sync with `spacing.css`, the two can never silently drift apart.

CSS still can't import a JS value, so a tool like Tailwind v4's `@theme` (which compiles breakpoints straight into `@media` rules) still needs the literal number written in its own config; this export just gives you something to read that number *from* instead of hand-copying it, and something a consumer-side test can assert against so a future change to `--bp-*` doesn't drift silently:

```ts
// e.g. a small check in the consuming app's own test suite
import { breakpoints } from '@sereno-ds/tokens/breakpoints';
expect(TAILWIND_THEME.breakpointSm).toBe(`${breakpoints.sm}px`);
```

## Dark mode

`colors.css` and `elevation.css` carry `[data-theme="dark"]` overrides. Set `data-theme="dark"` (or `"light"`) on `<html>`: `@sereno-ds/ui`'s `ThemeProvider` does this, or wire your own.

## Fonts

`typography.css` maps `--font-display` / `--font-body` / `--font-mono` onto three variables the host provides: `--font-manrope`, `--font-inter`, `--font-jetbrains-mono` (each with a system fallback). See the `@sereno-ds/ui` README for setup.

## License

MIT

## Theme engine (preview)

`@sereno-ds/tokens/theme` makes the brand scale of a theme from one colour, with no runtime dependency:

```ts
import { createPalette } from '@sereno-ds/tokens/theme';

const brand = createPalette('#0D9488'); // { 50: '#EAF4F3', ..., 600: '#0D9488', ..., 950: '#032421' }
```

The colour is the solid step (`600`), exactly; the others follow the lightness curve and chroma shape of the Sereno brand scale.

`fitTheme(palette)` makes the theme accessible (WCAG AA) without touching the scale or your colour: it points the tokens that read the brand at the nearest step
that holds the contrast, and says what it changed. From the Sereno colour it changes nothing.

```ts
import { createPalette, fitTheme } from '@sereno-ds/tokens/theme';

const { overrides, adjustments } = fitTheme(createPalette('#EAB308'));
// overrides.light['--text-brand'] === 'var(--brand-800)'; overrides.light['--interactive-primary-fg'] === '#0F1220'
```

See [`docs/theming.md`](https://github.com/GabrielGomesBarbosa/sereno-ds/blob/main/docs/theming.md).

`createTheme({ brand, accent, gray, background, radius, density, fonts })` ties the scales, `--radius-factor`, `--scaling` and the fonts together and returns the variables and the CSS to load after
`tokens.css`; with no argument it is the Sereno look. `gray` tints the greys (texts, borders, surfaces) with the hue of a colour and
`background: { light, dark }` sets the page colour of each theme; the contrast is checked against them.
