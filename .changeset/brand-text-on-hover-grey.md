---
'@sereno-ds/tokens': patch
---

`createTheme()` and `fitTheme()`: the brand text colour is now also held at 4.5:1 on the hover grey (`--interactive-ghost-hover`). With some brands the text of an open parent item of `SidebarNav`, the one holding the current page, fell just under that in the light theme; those themes now read one step darker. The Sereno look does not change.
