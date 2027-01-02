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

## Applying your brand

Nothing here is needed for the Sereno look. To use your own colours, make a theme with `createTheme` and put its CSS on the page **after** `tokens.css`.

**Next.js (App Router)**, in `app/layout.tsx`:

```tsx
import '@sereno-ds/tokens/tokens.css';
import '@sereno-ds/ui/styles.css';
import { createTheme } from '@sereno-ds/tokens/theme';

const theme = createTheme({
  brand: '#0D9488', // primary actions, links, focus
  accent: '#F59E0B', // the second colour
  gray: '#78716C', // tints texts, borders and surfaces
  background: { light: '#FDFBF7', dark: '#141210' }, // the page colour of each theme
  radius: 'large', // none | small | medium | large | full
  density: 'default', // compact | default | comfortable
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <style dangerouslySetInnerHTML={{ __html: theme.css }} />
        {children}
      </body>
    </html>
  );
}
```

Every option is optional: what you leave out stays as it is in Sereno. The theme has to come after `tokens.css` to win over it; a `<style>` in `<body>` is after the stylesheets in `<head>`.

**Without a server** (Vite and the like), at startup, after the CSS imports:

```ts
const style = document.createElement('style');
style.textContent = createTheme({ brand: '#0D9488' }).css;
document.head.append(style);
```

**Colours from a database** (one brand per company): call `createTheme` with the values of that company. It is a plain function with no dependency. It throws a `TypeError` for a value it does not understand (a colour that is not hex, for example), so check what users type, or catch the error and fall back to `createTheme()`.

**Contrast** is checked for you: where your colour does not reach WCAG AA, the theme points that token at a nearby step, and `theme.adjustments` says what changed. Status colours (success, warning, error) and shadows are not part of the theme.

### Your own fonts

The tokens read three variables. The names say which family Sereno puts there; you can put any family in them:

| Variable | Used for |
|---|---|
| `--font-inter` | body and interface |
| `--font-manrope` | headings |
| `--font-jetbrains-mono` | code and numbers |

With `next/font`, give your family that variable name and set the class on `<html>`:

```tsx
import { Poppins } from 'next/font/google';

const body = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-inter' });
const heading = Poppins({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-manrope' });

// <html lang="en" className={`${body.variable} ${heading.variable}`}>
```

`createTheme({ fonts: { body: 'Poppins' } })` is for a family that is loaded under its own name (your `@font-face`, Fontsource, a Google Fonts link). It does not work with `next/font`, which gives the family a generated name.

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

`typography.css` maps `--font-display` / `--font-body` / `--font-mono` onto three variables the host provides: `--font-manrope`, `--font-inter`, `--font-jetbrains-mono` (each with a system fallback). See the `@sereno-ds/ui` README for setup, and [Your own fonts](#your-own-fonts) to use other families.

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
