---
"@sereno-ds/ui": patch
---

`Select`, `Autocomplete` and `Menu`: the highlighted row now has the radius of the list it is in, which is also the radius of the field the list opens from (#224). It used to be a fixed `--radius-sm`, which did not follow `--radius-factor`: at `--radius-factor: 3` the list was 30px round and the row 18px, so the highlight no longer matched the corners around it. The row's radius is now derived from `--radius-md`, so field, list and row are one shape at every roundness (at the default look the row's corner goes from 8px to 10px).

A row cannot be rounder than half its own height (a pill): past that the browser clips the radius and the ends of the highlight stop following the list. So at full roundness the list is never rounder than half a row plus its inset (about 24px for a `Select` row, against 30px for the token) and the rows are pills with the same gap to the list all round. At every roundness below Full the list keeps its `--radius-md`. A `Menu` with custom `children` (no rows) keeps `--radius-md` too. The rows of the sidebar's collapsed-rail flyout stay concentric with it (the list's radius minus the inset).
