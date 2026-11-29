---
"@sereno-ds/tokens": minor
---

`@sereno-ds/tokens/theme` has `createTheme()`: a theme from a few choices, as variables and as CSS (#200, part of the theming work of #192).

```ts
import { createTheme } from '@sereno-ds/tokens/theme';

const { css, variables, adjustments } = createTheme({ brand: '#0D9488', accent: '#E11D48', radius: 'large', density: 'compact', fonts: { body: 'Poppins' } });
```

Every option is optional and what is left out stays the Sereno look: `createTheme()` makes the Sereno values and applying it changes nothing. `brand` and `accent` are hex colours, run through the engine and made accessible (the accent only for its default state: the Sereno accent itself does not hold 4.5:1 on hover and active with its dark text on the light theme). `radius` is `none`, `small`, `medium`, `large` or `full` and sets `--radius-factor` (0, 0.6, 1, 1.5, 3); `density` is `compact`, `default` or `comfortable` and sets `--scaling` (0.9, 1, 1.1); `fonts` are family names for `--font-display`, `--font-body` and `--font-mono`, in front of the generic stacks, and a name that is not letters, digits, spaces and hyphens throws, because it can come from a URL. An option it does not understand throws a `TypeError` that says which.

It returns `variables` (`root` for the multipliers, fonts and the two scales; `light` and `dark` for the semantic tokens that had to point somewhere else), the same as `css` (load it after `tokens.css`; the variables are set on `:root`), the `adjustments` of the contrast fit in words, and `results`. The semantic overrides of the light theme are scoped with `:root:not([data-theme="dark"]), [data-theme="light"]`, so they do not leak into the dark theme. New exports: `createTheme`, `RADII`, `DENSITIES`, `SERENO_BRAND`, `SERENO_ACCENT` and the types `Theme`, `ThemeOptions`, `ThemeVariables`, `Radius`, `Density`.

What changes for an app: nothing, it is an addition to the `./theme` entry point.
