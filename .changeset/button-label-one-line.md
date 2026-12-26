---
"@sereno-ds/ui": patch
---

`Button` no longer breaks its label into two lines inside a control of fixed height (#231). The label of a button stays on one line, so a flex row cannot squeeze it below its text. A `fullWidth` button lets a long label wrap and grows from the height of its `size`. The `link` variant is unchanged.

One behaviour changes: a button that is not `fullWidth` and has a label longer than the room it is given now runs past it instead of wrapping. Use `fullWidth` for long labels in narrow places.
