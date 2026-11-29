---
"@sereno-ds/ui": minor
---

`SidebarNav`: nothing scrolls through the strip above a child pinned at the top of the list (#175).

The scroll area of `SidebarNav` had `padding-top: var(--space-2)`. A child pinned with `position: sticky; top: 0` (a search field above the list, as the docs showcase does) sticks at the **content** edge of its scroll container, 8px below the top, so an 8px strip stayed above it and the items scrolled through that strip. The component says any children can be placed in the scroll area, so this was a gap in the component, not in how an app used it.

The 8px above the first item is now a spacer inside the scroll area (`.sereno-sidenav::before` in `styles.css`) instead of padding, so it scrolls away and a `top: 0` sticky child sits flush with the top of the scroll area. Nothing moves at rest: the first item and a pinned field are at the same pixels as before (the reference images of the visual tests did not change).

What changes for an app:

- A child pinned with `position: sticky; top: 0` is now flush with the top while the list is scrolled, with nothing above it. If the app worked around the old strip with a negative top margin (`margin-top: calc(-1 * var(--space-2))`), remove that margin: it now pulls the field 8px too high at rest.
- Nothing else: no prop, class or token is added or removed.
