---
'@sereno-ds/ui': patch
---

`autoFocus` on a field inside a `Dialog` or a `Drawer` now works: the field keeps the focus instead of losing it to the panel, and closing the layer gives the focus back to the button that opened it. An app that already had `autoFocus` there will see the field focused (on a phone, with the keyboard up).

Shift+Tab no longer leaves a modal `Dialog` or `Drawer` when the focus is on the panel itself (just opened, or after a click on its text): it goes to the last control.
