---
"@sereno-ds/ui": patch
---

`Drawer`: a `className` passed to it is now added to the panel's own class, not in its place (#217). The layout of the panel is in `.sereno-drawer`, so a caller's class used to replace it and the panel lost its position, its width and its animation. Nothing changes for a `Drawer` without a `className`.
