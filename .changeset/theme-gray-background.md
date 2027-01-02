---
'@sereno-ds/tokens': minor
---

`createTheme()` takes two new options. `gray` tints every grey of the system (texts, borders, surfaces) with the hue of a colour, keeping the lightness, and `background: { light, dark }` sets the page canvas of each theme. The brand, the accent and the text greys are checked against them. Left out, nothing changes. A theme code that uses them is `s2`; `s1` links keep working.
