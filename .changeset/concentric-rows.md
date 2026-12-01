---
"@sereno-ds/ui"
---

`Select`, `Autocomplete`, `Menu` and the sidebar's flyout: the highlighted row now follows the curve of the list it is in (#224). A row sits inset in a rounded list, so its corner has to be the list's corner minus that inset (the border and the padding) for the gap between the two curves to be the same all round; it used to have a fixed radius, which was a pixel off at the Sereno look and drifted as the roundness grew (at `--radius-factor: 3` the list is 30px round and the row was 18px, so the row no longer followed the corner). The radius is now derived from `--radius-md`, so it follows the roundness setting. At the default roundness the row's corner is 1px tighter.
