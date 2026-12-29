---
'@sereno-ds/ui': minor
---

**`DateStrip`**: one row of days that shows which still have room, with the whole month one button away, for booking
flows and above all on a phone. As many days as the width holds (4 to 7), arrows, swipe and keyboard to move by page,
`min` / `max`, `unavailable` and `closed` days, and two availability marks told apart by shape (`many` a bar, `few` a
dot). `onRangeChange` reports the days on screen so their availability can be loaded.

`CalendarLegend` items take `availability: 'many' | 'few'` to describe those marks.
