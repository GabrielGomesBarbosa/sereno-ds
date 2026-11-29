---
"@sereno-ds/ui": minor
---

`SidebarNav` has a built-in search: `searchable` (#218).

```tsx
<SidebarNav value={view} onChange={setView} searchable labels={{ search: 'Search' }}>
  <SidebarNav.Section label="Forms">
    <SidebarNav.Item value="date" label="DatePicker" keywords={['calendar']} />
  </SidebarNav.Section>
</SidebarNav>
```

It puts a `SearchInput` in **its own row between the header and the list** and filters the list by each item's `label` and its new `keywords`: ignoring case, spaces and punctuation (`date time` finds `DateTimePicker`). A `Section` whose label matches shows all its items, and a branch whose `SubItem`s match opens, showing only those. `/` and Ctrl or Cmd+K focus the field, Esc clears it, **Enter opens the best match** (an exact or prefix hit beats a plain contains, and between equals the shorter label, so `date` opens `DatePicker`, not `DateTimePicker`), picking anything clears it, a screen reader hears the count and "no results" says so. It is hidden while collapsed, and the list shows in full then. `labels` gains `search`, `clearSearch`, `noResults` (`{query}`) and `results` (`{count}`); `Item` and `SubItem` gain `keywords`. Off by default: nothing changes for a nav that does not set it.

Why a row and not a child you pin yourself: composing the search inside the scroll area with `position: sticky` (what the docs did) lets a hairline of the list show above, below and beside it at fractional pixel positions (a retina screen, a smooth scroll, a browser zoom), and it trembles while the list scrolls. The list now scrolls in a box that starts exactly where the search row ends, so nothing is painted over it. The scroll area of every `SidebarNav` also has `overscroll-behavior: contain`, so reaching the end of the list does not scroll what is behind it.

What changes for an app: nothing unless it sets `searchable`; the overscroll containment is the only visible difference.
