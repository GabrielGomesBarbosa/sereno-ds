---
"@sereno-ds/tokens": patch
"@sereno-ds/ui": patch
---

The accent `Button` (`variant="accent"`) now holds WCAG AA on hover and when pressed in the light theme (#214). Its label is dark (`#04231F`), and the fill used to go **darker** under it: `--interactive-accent-hover` was `accent-600` (3.95:1) and `--interactive-accent-active` was `accent-700` (2.74:1); 4.5:1 is needed. In the light theme they are now `accent-400` (6.99:1) and `accent-300` (8.74:1): the fill goes lighter, as it already did in the dark theme. The resting state (5.46:1) and the dark theme (8.74:1 and 10.96:1) are unchanged.

What changes for an app: the accent button looks lighter, not darker, while hovered and pressed in the light theme. An app that overrode `--interactive-accent-hover` or `--interactive-accent-active` itself is not affected. The theme engine (`@sereno-ds/tokens/theme`) now guarantees the label of the accent fill in all three states for any accent colour, as it does for the brand (see the changeset of `createTheme`).
