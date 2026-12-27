---
'@sereno-ds/ui': patch
---

`Badge`: the dot no longer drops below its label. The line box was a fraction of a pixel, so in some positions on the page the text rounded one pixel up. The badge is now 26px tall at `md` (was 26.8) and 21px at `sm` (was 21.4).
