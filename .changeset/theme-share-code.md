---
"@sereno-ds/tokens": minor
---

`@sereno-ds/tokens/theme` has `encodeTheme()` and `decodeTheme()`: a theme as a short string to put in a link (#203, part of the theming work of #193).

```ts
import { decodeTheme, encodeTheme } from '@sereno-ds/tokens/theme';

const code = encodeTheme({ brand: '#0D9488', radius: 'large', density: 'compact', fonts: { body: 'DM Sans' } });
// 's1.0d9488..lc..DM_Sans.'
const theme = decodeTheme(code); // { brand: '#0d9488', accent: '#0FA695', radius: 'large', density: 'compact', fonts: { body: 'DM Sans' } }
```

`encodeTheme` takes the options of `createTheme` and leaves out what is the Sereno look, so the look itself is the short `s1...md...`; the code has no character a URL has to escape. It throws a `TypeError` for something `createTheme` would refuse. `decodeTheme` takes the code back as a complete set of options (the colours, the radius and the density always set, `fonts` only for the families the code names), and returns `null` for anything that is not a code this version wrote: the wrong shape or version, a colour that is not 6 hex digits, an unknown radius or density, a family name `createTheme` would refuse, a value that is not a string. It never throws, and what it returns is always something `createTheme` accepts, so a broken link is a reason to start from the Sereno look, not an error. New exports: `encodeTheme`, `decodeTheme` and the type `DecodedTheme`.

Also fixed on the way: `createTheme({ radius: 'constructor' })` (or `toString`, any name every object has) passed the check and put a function in `--radius-factor`; the radius and the density now have to be one of their own names.

What changes for an app: nothing, it is an addition to the `./theme` entry point.
