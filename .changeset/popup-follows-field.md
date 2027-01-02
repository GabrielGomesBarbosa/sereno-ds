---
'@sereno-ds/ui': patch
---

The list of `Select` and `Autocomplete` and the popover of the date fields and `ColorPicker` now end up on their field inside a `Dialog` or a `Drawer`, even when opened while it is still coming in. They are also measured again when the dialog changes size and as the person types.
