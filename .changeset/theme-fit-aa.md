---
"@sereno-ds/tokens": minor
---

`@sereno-ds/tokens/theme` makes a theme accessible: `fitTheme`, `checkTheme` and `contrastRatio` (#199, part of the theming work of #192).

A scale that looks right can still fail contrast (a yellow under white text, a pale colour as a text colour). `fitTheme(palette)` checks, in both themes, the pairs a theme of the brand has to keep (the brand text on the surface, the canvas and the soft brand background; the link and its hover; the text on the primary fill and on its hover and active step; the focus border; the text of the info tone), and, for each that fails WCAG AA (4.5:1 for text, 3:1 for the border), points the token at the nearest step of the same scale that holds it. A text colour goes darker on the light theme and lighter on the dark one; the text on the solid fill goes to white, to `#0F1220` or to black; hover and active move the way that keeps it readable. It never changes the scale, the hue or the colour that was chosen.

```ts
import { createPalette, fitTheme } from '@sereno-ds/tokens/theme';

const { overrides, adjustments, results } = fitTheme(createPalette('#EAB308'));
// overrides.light['--text-brand'] is 'var(--brand-800)'; overrides.light['--interactive-primary-fg'] is '#0F1220'
// adjustments says each change in words: from, to, reason
```

`overrides` has only the tokens that differ from the default reading of the semantic layer, so from the Sereno colour it is empty and `adjustments` is empty: the default does not move. `checkTheme(palette, overrides?)` measures every pair, and `contrastRatio(a, b)` is the WCAG ratio of two hex colours. New exports: `fitTheme`, `checkTheme`, `contrastRatio` and the types `Adjustment`, `Overrides`, `PairResult`, `ThemeFit`, `ThemeName`.

What changes for an app: nothing, they are additions to the new `./theme` entry point. The CSS tokens are unchanged.
