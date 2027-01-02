---
'@sereno-ds/ui': patch
---

`Tabs`: the underline and the scroll arrows now follow the tabs when only their text changes width, for example when a web font loads late or the theme changes the font. Before, they stayed where the first measure had put them until the strip itself was resized.
