---
"@sereno-ds/tokens": minor
---

New entry point `@sereno-ds/tokens/theme` with `createPalette(colour)`: the brand scale of a theme from one colour (#198, part of the theming work of #192).

```ts
import { createPalette } from '@sereno-ds/tokens/theme';

createPalette('#0D9488'); // { 50: '#EAF4F3', 100: '#D8EDEA', ..., 600: '#0D9488', ..., 950: '#032421' }
```

The colour is the solid step, `600`, exactly. The other ten steps (`50` to `950`, as `--brand-50` to `--brand-950`) follow the lightness curve, the chroma shape (held inside the sRGB gamut) and the small hue drift of the Sereno brand scale, measured in OKLCH, so a scale made from any colour reads like the Sereno one; made from the Sereno colour it reproduces the Sereno scale exactly. A grey, a white and a black make a grey scale. It throws a `TypeError` when the colour is not a hex colour (`#abc`, `abc`, `#aabbcc`).

No runtime dependency: the OKLab and OKLCH maths is in the package. It does not check contrast yet; that is the next step of the theme engine, so a scale from `createPalette` is a starting point and not a guarantee of WCAG AA. Exports: `createPalette`, `PALETTE_STEPS`, and the types `Palette` and `PaletteStep`.

What changes for an app: nothing, it is a new entry point. The CSS tokens are unchanged.
