---
"@sereno-ds/ui": patch
---

`ToastProvider`: the two visually hidden `aria-live` regions no longer add a scrollbar to the page (#226). They are portalled to the end of `<body>` and were `position: absolute` with no `top` or `left`, so they stood right below the content, and in an app whose shell is exactly the height of the window that one pixel was enough for a second, page-level scrollbar. They are now pinned to the top-left corner of the page, where they add nothing to the scrollable area. Nothing changes for a screen reader.
