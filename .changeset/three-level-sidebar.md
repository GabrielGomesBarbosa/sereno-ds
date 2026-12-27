---
'@sereno-ds/ui': minor
---

`SidebarNav` takes a third level: a `SubItem` with `SubItem` children opens and closes them, as an `Item` does. It starts open on the branch with the current page, the built-in search reaches it, and on the collapsed rail it opens inside the same flyout. `SidebarNav.SubItem` also takes `href`, to be a real link through `linkComponent`. Branches now fold with the same motion as `Accordion`; a closed one is still not in the page once it has folded. Also fixes the current top-level row having no underline in forced colours (high contrast), where the underline is the only mark left.
