# @sereno-ds/ui

## 0.64.1

### Patch Changes

- 991ef5f: The README shows how to apply your own brand in an app: where the CSS of `createTheme` goes, colours from a database, and your own fonts with `next/font`.

## 0.64.0

## 0.63.2

### Patch Changes

- f46f629: The list of `Select` and `Autocomplete` and the popover of the date fields and `ColorPicker` now end up on their field inside a `Dialog` or a `Drawer`, even when opened while it is still coming in. They are also measured again when the dialog changes size and as the person types.

## 0.63.1

### Patch Changes

- af22eca: Tabs: the sliding indicator now transitions on the `--duration-normal` token instead of a literal 200ms, so it moves at once under `prefers-reduced-motion: reduce`.

## 0.63.0

### Minor Changes

- a696f81: **`DateStrip`**: one row of days that shows which still have room, with the whole month one button away, for booking
  flows and above all on a phone. As many days as the width holds (4 to 7), arrows, swipe and keyboard to move by page,
  `min` / `max`, `unavailable` and `closed` days, and two availability marks told apart by shape (`many` a bar, `few` a
  dot). `onRangeChange` reports the days on screen so their availability can be loaded.

  `CalendarLegend` items take `availability: 'many' | 'few'` to describe those marks.

## 0.62.1

### Patch Changes

- a57e342: Internal cleanup: the calendar, `Autocomplete`, `Select`, `Checkbox` and `Radio` are split into smaller files. No change in behaviour, looks or API.

## 0.62.0

### Minor Changes

- fb810a5: `Button` and `IconButton` accept `asChild`: the single child (an `<a>`, a router's link) is drawn as the button and stays
  a link, with the same states and click ripple (#249). A disabled or loading one is rendered as a real `<button>`.

  ```tsx
  <Button asChild size="lg">
    <Link href="/schedule">Open the schedule</Link>
  </Button>
  ```

- fb810a5: `Button` and `IconButton` show a short wave from the point of a click or tap (from the centre with the keyboard), so a
  press is something you can see (#249). It is off on the `link` variant, on a disabled or loading button, with "reduce
  motion" and in forced colors. To turn it off in an app: `.sereno-ripple::after { display: none; }`.

## 0.61.0

### Minor Changes

- 5860c1b: `SidebarNav` takes a third level: a `SubItem` with `SubItem` children opens and closes them, as an `Item` does. It starts open on the branch with the current page, the built-in search reaches it, and on the collapsed rail it opens inside the same flyout. `SidebarNav.SubItem` also takes `href`, to be a real link through `linkComponent`. Branches now fold with the same motion as `Accordion`; a closed one is still not in the page once it has folded. Also fixes the current top-level row having no underline in forced colours (high contrast), where the underline is the only mark left.

## 0.60.1

### Patch Changes

- cd81ca0: `Badge`: the dot no longer drops below its label. The line box was a fraction of a pixel, so in some positions on the page the text rounded one pixel up. The badge is now 26px tall at `md` (was 26.8) and 21px at `sm` (was 21.4).

## 0.60.0

### Minor Changes

- ca5dace: `Collapsible` and `Accordion`, two new components. `Collapsible` opens and closes one block around what you already have (a `Card`, a form section), with `Collapsible.Trigger` and `Collapsible.Content`. `Accordion` is a list of sections built on it: one open at a time or `multiple`, three variants, three sizes, arrow keys between headers. Closed content stays mounted and hidden, and the focus trap of `Dialog` and `Drawer` leaves it out.

## 0.59.1

### Patch Changes

- 038da6a: `autoFocus` on a field inside a `Dialog` or a `Drawer` now works: the field keeps the focus instead of losing it to the panel, and closing the layer gives the focus back to the button that opened it. An app that already had `autoFocus` there will see the field focused (on a phone, with the keyboard up).

  Shift+Tab no longer leaves a modal `Dialog` or `Drawer` when the focus is on the panel itself (just opened, or after a click on its text): it goes to the last control.

## 0.59.0

### Minor Changes

- 7113124: `OtpInput`, a one-time code field with one box per digit (#235): typing moves on, Backspace on an empty box goes back, the arrows move, and a pasted code or a phone's autofill is spread across the boxes. `size` is `sm`, `md`, `lg` (the heights of the other fields) or `xl` (default), `onComplete` fires when the person enters the last digit, `groupSize` groups the boxes, and `label`, `hint`, `error` and `required` work as in the other fields.

## 0.58.0

### Minor Changes

- 8c3f5f4: `ColorPicker`, a colour field with its own picker (#234): a text box and a swatch button that opens a saturation and brightness area, a hue slider, the value in HEX, RGB or HSL, preset `swatches` (saved ones with `onAddSwatch`) and the eye dropper where the browser has one. `alpha` adds opacity (`#rrggbbaa`) and `gradient` adds linear, radial and angular gradients, emitted as CSS. `inline` draws the picker in the page instead. The two points of a linear gradient go anywhere on its preview, so the percentages in the CSS can be fractions, below 0 or above 100. Keyboard and touch work, and it behaves inside a `Dialog`. No new dependency.

## 0.57.0

### Patch Changes

- 059b88b: `Button` no longer breaks its label into two lines inside a control of fixed height (#231). The label of a button stays on one line, so a flex row cannot squeeze it below its text. A `fullWidth` button lets a long label wrap and grows from the height of its `size`. The `link` variant is unchanged.

  One behaviour changes: a button that is not `fullWidth` and has a label longer than the room it is given now runs past it instead of wrapping. Use `fullWidth` for long labels in narrow places.

## 0.56.0

### Minor Changes

- b3f6491: The components follow `--scaling`: the fixed pixel sizes in their styles are built from the tokens (#196, part of the theming work of #191).

  Until now only what was built from the space scale and the control heights followed `--scaling` (#195). The components still had 62 literal pixel sizes in their own styles (the 28 px dismiss of `Alert` and `Toast`, the 40 px icon tile of `ActionCard`, the 26 px toggle of `SidebarNav`, the day cells of the calendar, the gaps of `Button`, the tooltip padding, the distance between a field and its popup, ...). They are now `var(--space-N)`, `var(--control-height-N)` or `calc(Npx * var(--scaling))`, so the density reaches them.

  What changes for an app: nothing at the default. At `--scaling: 1` every size is the same number of pixels as before, and the visual reference images of the package did not change. An app that sets `--scaling` on `:root` now gets denser or roomier components as a whole. What stays fixed, on purpose: graphics (dots, bars, handles), icon slots and content widths; they are listed with their reasons in `docs/theming-audit.md`.

### Patch Changes

- 9b712bf: The accent `Button` (`variant="accent"`) now holds WCAG AA on hover and when pressed in the light theme (#214). Its label is dark (`#04231F`), and the fill used to go **darker** under it: `--interactive-accent-hover` was `accent-600` (3.95:1) and `--interactive-accent-active` was `accent-700` (2.74:1); 4.5:1 is needed. In the light theme they are now `accent-400` (6.99:1) and `accent-300` (8.74:1): the fill goes lighter, as it already did in the dark theme. The resting state (5.46:1) and the dark theme (8.74:1 and 10.96:1) are unchanged.

  What changes for an app: the accent button looks lighter, not darker, while hovered and pressed in the light theme. An app that overrode `--interactive-accent-hover` or `--interactive-accent-active` itself is not affected. The theme engine (`@sereno-ds/tokens/theme`) now guarantees the label of the accent fill in all three states for any accent colour, as it does for the brand (see the changeset of `createTheme`).

- 1a540aa: `Select`, `Autocomplete` and `Menu`: the highlighted row now has the radius of the list it is in, which is also the radius of the field the list opens from (#224). It used to be a fixed `--radius-sm`, which did not follow `--radius-factor`: at `--radius-factor: 3` the list was 30px round and the row 18px, so the highlight no longer matched the corners around it. The row's radius is now derived from `--radius-md`, so field, list and row are one shape at every roundness (at the default look the row's corner goes from 8px to 10px).

  A row cannot be rounder than half its own height (a pill): past that the browser clips the radius and the ends of the highlight stop following the list. So at full roundness the list is never rounder than half a row plus its inset (about 24px for a `Select` row, against 30px for the token) and the rows are pills with the same gap to the list all round. At every roundness below Full the list keeps its `--radius-md`. A `Menu` with custom `children` (no rows) keeps `--radius-md` too. The rows of the sidebar's collapsed-rail flyout stay concentric with it (the list's radius minus the inset).

- 7db2de8: `Drawer`: a `className` passed to it is now added to the panel's own class, not in its place (#217). The layout of the panel is in `.sereno-drawer`, so a caller's class used to replace it and the panel lost its position, its width and its animation. Nothing changes for a `Drawer` without a `className`.
- 97796aa: `ToastProvider`: the two visually hidden `aria-live` regions no longer add a scrollbar to the page (#226). They are portalled to the end of `<body>` and were `position: absolute` with no `top` or `left`, so they stood right below the content, and in an app whose shell is exactly the height of the window that one pixel was enough for a second, page-level scrollbar. They are now pinned to the top-left corner of the page, where they add nothing to the scrollable area. Nothing changes for a screen reader.

## 0.55.0

### Minor Changes

- fe7da2d: New component: `Drawer`, a panel that slides in from the side (#216). A compound like `Dialog`: `Drawer.Header`, `Drawer.Body`, `Drawer.Footer`, `Drawer.Close`.

  ```tsx
  <Drawer open={open} onClose={close}>
    <Drawer.Header title="Customize">
      <Drawer.Close />
    </Drawer.Header>
    <Drawer.Body>…</Drawer.Body>
    <Drawer.Footer>
      <Button onClick={close}>Done</Button>
    </Drawer.Footer>
  </Drawer>
  ```

  `side` is `right` (default) or `left`; `size` is `sm`, `md` (default), `lg`, `xl` or `xxl` (320, 400, 480, 640, 800 px), or `width` for an explicit one. **On a phone (560px and under) it is a bottom sheet** with a grabber, whichever side was asked for, and the ✕ is the 44px tap target on a phone and on any touch screen. It is **modal by default** (a scrim, the page scroll locked, Tab kept inside, `aria-modal`), the contract of `Dialog`; **`modal={false}`** is for a panel you change a setting in while you look at the page behind it: no scrim, no scroll lock, no focus trap, the page stays clickable, and Escape closes it only while the focus is inside it. Escape, `dismissible`, focus in and back out, and a popup inside that uses Escape first all behave as in `Dialog`.

  The host needs the `.sereno-drawer*` rules and the `sereno-drawer-in-*` keyframes of `@sereno-ds/ui/styles.css` (already there for anyone who imports it) and the `sereno-fade-in` keyframes it already had. New exports: `Drawer` and the types `DrawerProps`, `DrawerHeaderProps`, `DrawerBodyProps`, `DrawerFooterProps`.

  Inside the package the focus trap, the Escape handling and the scroll lock that `Dialog` had inline now live in one place (`_internal/overlayLayer.ts`) that both use; `Dialog`'s behaviour and its tests are unchanged.

  What changes for an app: nothing, it is an addition.

## 0.54.0

### Minor Changes

- d8331cb: `SidebarNav` has a built-in search: `searchable` (#218).

  ```tsx
  <SidebarNav
    value={view}
    onChange={setView}
    searchable
    labels={{ search: "Search" }}
  >
    <SidebarNav.Section label="Forms">
      <SidebarNav.Item
        value="date"
        label="DatePicker"
        keywords={["calendar"]}
      />
    </SidebarNav.Section>
  </SidebarNav>
  ```

  It puts a `SearchInput` in **its own row between the header and the list** and filters the list by each item's `label` and its new `keywords`: ignoring case, spaces and punctuation (`date time` finds `DateTimePicker`). A `Section` whose label matches shows all its items, and a branch whose `SubItem`s match opens, showing only those. `/` and Ctrl or Cmd+K focus the field, Esc clears it, **Enter opens the best match** (an exact or prefix hit beats a plain contains, and between equals the shorter label, so `date` opens `DatePicker`, not `DateTimePicker`), picking anything clears it, a screen reader hears the count and "no results" says so. It is hidden while collapsed, and the list shows in full then. `labels` gains `search`, `clearSearch`, `noResults` (`{query}`) and `results` (`{count}`); `Item` and `SubItem` gain `keywords`. Off by default: nothing changes for a nav that does not set it.

  Why a row and not a child you pin yourself: composing the search inside the scroll area with `position: sticky` (what the docs did) lets a hairline of the list show above, below and beside it at fractional pixel positions (a retina screen, a smooth scroll, a browser zoom), and it trembles while the list scrolls. The list now scrolls in a box that starts exactly where the search row ends, so nothing is painted over it. The scroll area of every `SidebarNav` also has `overscroll-behavior: contain`, so reaching the end of the list does not scroll what is behind it.

  What changes for an app: nothing unless it sets `searchable`; the overscroll containment is the only visible difference.

## 0.53.0

### Minor Changes

- 3a07f6e: The dismiss "×" of `Alert` and `Toast` meets the 3:1 contrast of WCAG 1.4.11, and its hover, press and focus states now show (#176).

  The "×" was drawn with an inline `opacity: 0.6` over the tone's own text colour. On the coloured tones of the light theme that left the glyph at **2.43 to 2.58:1** against the tinted background (the dark theme passed), under the 3:1 that a control's graphic needs. axe does not measure icons, so it had never been flagged.

  The same inline style hid a second defect: an inline `opacity` and an inline `background: transparent` beat the stylesheet's `.sereno-dismiss:hover` and `:focus-visible` rules, so the full opacity and the hover tint they were written to give never showed, and the keyboard focus ring was drawn at the same 0.6 as the glyph. Both values now live in `styles.css` (`.sereno-dismiss`: `opacity: 0.8`, `background: transparent`), so the rules that were already there win:

  - at rest the glyph is at `0.8`: **3.43:1** on the worst tone (success, light theme), at least 4.83:1 in the dark theme;
  - on hover and press the glyph is at full opacity with a 14% tint of the text colour behind it (4.07:1 or more on every tone);
  - the focus ring is drawn at full opacity instead of 0.6.

  What changes for an app:

  - The "×" of `Alert` and `Toast` is a little darker at rest, and shows a tint when hovered or pressed. Screenshot tests of a page that shows a dismissible `Alert` or a `Toast` with `onClose` change: refresh them.
  - If an app overrode the button's `opacity` or `background` with a rule on `.sereno-dismiss`, it still wins when it comes later in the cascade. An app that set them inline on the button had no way to (the component owns that element), so nothing to do there.
  - No prop, class or token is added or removed.

## 0.52.0

### Minor Changes

- 0e4c0b4: `SidebarNav`: nothing scrolls through the strip above a child pinned at the top of the list (#175).

  The scroll area of `SidebarNav` had `padding-top: var(--space-2)`. A child pinned with `position: sticky; top: 0` (a search field above the list, as the docs showcase does) sticks at the **content** edge of its scroll container, 8px below the top, so an 8px strip stayed above it and the items scrolled through that strip. The component says any children can be placed in the scroll area, so this was a gap in the component, not in how an app used it.

  The 8px above the first item is now a spacer inside the scroll area (`.sereno-sidenav::before` in `styles.css`) instead of padding, so it scrolls away and a `top: 0` sticky child sits flush with the top of the scroll area. Nothing moves at rest: the first item and a pinned field are at the same pixels as before (the reference images of the visual tests did not change).

  What changes for an app:

  - A child pinned with `position: sticky; top: 0` is now flush with the top while the list is scrolled, with nothing above it. If the app worked around the old strip with a negative top margin (`margin-top: calc(-1 * var(--space-2))`), remove that margin: it now pulls the field 8px too high at rest.
  - Nothing else: no prop, class or token is added or removed.

## 0.51.0

### Minor Changes

- f6d62e0: New `DateRangePicker`: pick a period, a start and an end date (#162).

  A text-field-styled trigger shows the range and opens the same calendar `DatePicker` and `DateTimePicker` use, with the range drawn on it: the two ends picked, the days between as a continuous band, and, once the first end is picked, the stretch to the day under the pointer **or the keyboard cursor**, so the interval is seen growing before the second click.

  ```tsx
  <DateRangePicker label="Report period" value={range} onChange={setRange} />
  // value: { start: '2026-06-10', end: '2026-06-18' }   no value: { start: '', end: '' }
  ```

  - **Value:** `{ start, end }`, two ISO `YYYY-MM-DD` dates (`DateRange` is exported), `{ start: '', end: '' }` for none. `value` / `defaultValue` / `onChange` like the other fields. `onChange` fires with a **complete** range (`start` already the earlier of the two) or with the empty one on clear, never with half of a range.
  - **Selection:** the first click sets the start and the calendar stays open; the second sets the end and closes it. The two swap when the second is earlier, and a second click on the same day is a period of one day. Escape closes without committing; the next open starts a new pick. The pick survives a month change, so a range may span months or years.
  - **Same as `DatePicker`:** `min` / `max`, `onMonthChange`, `dayDots`, `renderDay`, `locale` (`pt-BR` default), `ref.focus()`, and the same placement (inline, or portalled out of a Dialog). In `renderDay`, `selected` is true on both ends.
  - **Text:** the field shows each end like `DatePicker` does, joined with the separator the locale itself uses for a range. A line inside the calendar says what to pick next ("Select the start date" / "Select the end date") as a polite live region. The start, the end and the days between also say so to a screen reader, since the band is only a picture.
  - **Windows High Contrast:** the two ends are picked days with the heavy border; the days between are told by a line above and a line below (dashed for the stretch of a pick in progress), never by a fill, because the browser draws a box behind the letters in that mode.

  `@sereno-ds/ui/styles.css` has the new rules (the band is a `::before` on the day button, with `data-in-range`, `data-range-edge="start" | "end"`, `data-preview` and `data-preview-end` for the stylesheet to read), so it is required for the band, as the rest of the calendar already was. Nothing changes for `DatePicker` or `DateTimePicker`: the calendar only draws a range when it is given one.

## 0.50.0

### Minor Changes

- 671d07e: The dots under a calendar day and the swatches of `CalendarLegend` are drawn in Windows High Contrast (forced colors), each tone as its own shape (#157, part of the forced-colors work of #135).

  In forced colors the browser turns a plain background colour into the colour of the page and drops every `box-shadow`. The tone dots of `dayDots` (`DateTimePicker`, `DatePicker`) and the dots and the ring for today in a `CalendarLegend` were only a plain fill and a shadow, so none of them was drawn: a person using the mode saw the days and a legend with words only, and lost which days have bookings. On the picked day it was worse, because its dot is white on a primary fill that the mode also removes. Measured with the browser's emulation on the docs pages, before: the 11 dots of the "day dots" example (9 under the days and 2 in its legend) and its swatch for today had no fill and no border, and so did the dots and swatches of the `CalendarLegend` page (24 dots and 3 swatches over the two pages); now all are drawn.

  `styles.css` has new rules in its `@media (forced-colors: active)` block: the dot is drawn in the text colour (on the picked day too), and, since the tone colours are not available, each tone is its own shape, the same one in the calendar and in the legend: `brand` a filled circle, `success` a ring, `warning` a filled square, `error` a filled diamond, `info` a hollow square. The swatch for today gets the same thin border the day for today has. Nothing applies outside forced colors, and the pictures of the normal mode are identical to before (all the reference images of the visual tests).

  What changes for an app:

  - **`@sereno-ds/ui/styles.css` is now required for the dots** (the calendar already needed it): a dot's fill and corners moved from inline styles to the `.sereno-dtp-dot` class, because an inline `background` or `border-radius` would beat the forced-colors rule that redraws it. The class is on every dot (`data-tone` says which tone it is), and the legend's swatch for today has `.sereno-dtp-ring`. Without the import a dot is not drawn.
  - The docs' `forced` Playwright project checks the dots and the swatches (its second test per page) and fails when a dot has no fill and no border, a today swatch has no border, or two tones in one example look alike. While writing it I found that its "no fill" test read `rgb(0, 0, 0)` as transparent, because it matched any colour ending in `, 0)`; it now matches only `rgba(` with an alpha of 0.

## 0.49.0

### Minor Changes

- da52e6c: The description of an `Alert` and of a `Toast` passes the WCAG AA text contrast of 4.5:1 in every tone (#156).

  The body of an `Alert` was drawn with `opacity: 0.9` and the description of a `Toast` with `opacity: 0.85`, over the tone's own tinted background. The opacity lightened text that was already close to the limit: in the light theme it measured 4.13:1 (success), 4.44:1 (warning) and 4.22:1 (error) in an `Alert`, and 3.79:1 (success) in a `Toast`; the `info` tone of a `Toast` was at 4.22:1 too, though no docs example shows it. The opacity is gone, so the text now has the full contrast of the tone: at least 4.97:1 in light and 6.61:1 in dark, for all five tones of both components. The title above it is larger and bolder, so the hierarchy holds without it.

  What changes for an app: the description text is a little stronger than before, in every tone and both themes, so a screenshot or visual test of a screen with an `Alert` or a `Toast` that has a body changes by those pixels. Found by the axe run in the docs (#142); its baseline for this is now empty. Not changed here: the dismiss "x" of both components is still drawn at `opacity: 0.6`.

## 0.48.0

### Minor Changes

- 9c19f9f: The group labels of a `SidebarNav` pass the WCAG AA text contrast of 4.5:1 (#155).

  A `SidebarNav.Section` label (11 px, bold, uppercase) was drawn with `--text-disabled`, the colour of an inactive control. WCAG exempts inactive controls from the contrast rule, but a group label is read text, so it measured 2.53:1 in the light theme (`#9ba3b3` on white) and 2.66:1 in the dark one. It now uses `--text-muted` (5.45:1 in light, 5.76:1 in dark), the same colour as the items under it.

  What changes for an app: the labels are a little darker in light and a little lighter in dark, so a screenshot or visual test of a screen with a `SidebarNav` that has section labels changes by those pixels. The disabled items of the nav keep `--text-disabled`, on purpose. Found by the axe run in the docs (#142); the two entries it had in its baseline for this are gone.

## 0.47.0

### Minor Changes

- 0bf7288: The option a list's cursor is on, and the picked day, time and month of a calendar, are visible in Windows High Contrast (forced colors): the active option of a `Select` and an `Autocomplete`, the active item of a `Menu`, the picked day and today in a `DatePicker` and a `DateTimePicker`, the picked time slot, and the current month or year in the month picker (#141, part of #135).

  In forced colors the browser swaps every authored colour for a system one, so the fill that marked a list's cursor (`--bg-subtle`), the picked day (the primary fill) and the picked time became the same white as everything around them. The cursor of a list is not the DOM focus, so there was no focus ring to fall back on either: a keyboard user could not tell which option an arrow key was on. Measured with the browser's emulation on the docs pages, before: 7 of the 37 pages (9 of the 111 forced-colors tests) had a marked element that looked like its neighbours, inside what a trigger opens or in the inline calendars; now none does. `styles.css` has the new rules in its `@media (forced-colors: active)` block: an outline in the selection colour on the active option or menu item, a heavy border on the picked day, time and month, and a thin one on today. Borders and not fills, because a fill behind text makes the browser draw a box behind the letters. A selected option keeps its check mark. Nothing applies outside forced colors, and the pictures of the normal mode are identical to before.

  What changes for an app:

  - **`@sereno-ds/ui/styles.css` is now required for the calendar's day grid and time slots** (the picker already needed it for the focus ring): the border of a day is `border: none` in `.sereno-dtp-days button`, and the border of a time slot is `.sereno-dtp-time { border: ... var(--sd-border) }` with only the colour set inline. Without the import a day and a slot show the browser's default button border.
  - A time slot now says whether it is picked with `aria-pressed` (it was only a colour before, so a screen reader did not announce it). A list option and a menu item that the cursor is on carry `data-active`.
  - The docs' `forced` Playwright project has a third test per page that opens every popup, moves the cursor with the arrow key and fails when an active, selected or current element looks like its unmarked siblings. Its second test now compares an element with its siblings first, and treats a fill the same colour as the page as no fill.
  - Not here: the tone dots of a calendar day (`dayDots`) and the swatches of `CalendarLegend` are plain fills, which forced colors turns into the page colour, so they are not drawn in that mode (they keep their screen-reader text). It needs its own rule: on the picked day the dot is white on a primary fill that forced colors also removes.

## 0.46.0

### Minor Changes

- 11bd753: Current, selected and checked states are visible in Windows High Contrast (forced colors): the current page of a `Pagination`, the current item of a `SidebarNav` and a `BottomNav`, a selected `Tab`, a selected `Table` row, a selected `Card` and `ActionCard`, the `Stepper`, and a checked `Checkbox` or `Radio` (#141, part of #135).

  In forced colors the browser swaps every authored colour for a system one and drops every shadow, so a state told only by a fill or a shadow looked exactly like its unmarked neighbour. Measured with the browser's emulation, before: 8 of the 37 component pages had a marked element that looked like its siblings (every checked `Checkbox` and `Radio`, the selected `Tab`, the `Stepper`, the current `BottomNav` item...); now none does. `styles.css` has the new rules in its `@media (forced-colors: active)` block: an underline or a heavier border in the selection colour where there is text (a fill behind text makes the browser draw a box behind the letters), system fills where there is none, and a drawn check, dash or dot for the `Checkbox` and `Radio`. `Card` and `ActionCard` also get a border there, since their edge is a shadow in the normal mode. Nothing applies outside forced colors, and the pictures of the normal mode are identical to before.

  What changes for an app:

  - **`@sereno-ds/ui/styles.css` is now required for `Stepper`** (the other controls already needed it): each segment's fill is `background: var(--sd-bg)` in the stylesheet, with the class `sereno-step` and a `data-state` of `done`, `active` or `todo`. Without the import the segments have no fill.
  - `ActionCard` no longer sets `border: none` inline; it is in its rule in `styles.css`. `Card` gets a `data-selected` attribute when `selected`.
  - The docs' `forced` Playwright project has a second test per page that fails when a current, selected or checked element looks like its unmarked siblings.
  - Not here yet: the active option of a `Select`, `Menu` or `Autocomplete` list and the selected day of a calendar (next).

## 0.45.0

### Minor Changes

- 762e47c: Keyboard focus is visible in Windows High Contrast (forced colors), and the `Switch` is drawn there (#140, part of #135).

  In forced colors the browser swaps every authored colour for a system one and drops every `box-shadow`, so the focus ring of `Button`, `IconButton`, a clickable `Card`, `ActionCard`, `Switch`, `Input`, `Textarea` and `Autocomplete` (all drawn as a shadow) vanished, and the `Switch`, which is a coloured track and thumb, was not drawn at all. Measured with the browser's forced-colors emulation: before, 23 of the 37 component pages had a focusable element with no visible indicator; now none does.

  `styles.css` has a new `@media (forced-colors: active)` block: a `Highlight` outline where the ring is a shadow, and a framed track with system fills for the `Switch`. Nothing in it applies outside forced colors, and the pictures of the normal mode are identical to before (all the reference images of the visual tests).

  What changes for an app:

  - **`@sereno-ds/ui/styles.css` is now required for `Switch`** (the other controls already needed it): the track fill is `background: var(--sd-bg)` in the stylesheet and the thumb has the class `sereno-switch-thumb`, instead of both being inline. Without the import the track has no fill.
  - `Button`, `IconButton`, a clickable `Card`, `ActionCard` and `Textarea` no longer set `outline: none` inline; the same `outline: none` is now in their rule in `styles.css`. The look is the same, and an `outline` rule of yours now wins by coming later (before, it lost to the inline value).
  - A new `forced` project in the docs' Playwright suite fails when a focusable element has no visible indicator in forced colors.

## 0.44.0

### Minor Changes

- eede8cd: The border colour and the focus ring of `Input`, `Textarea`, `Select`, `DatePicker` and `Autocomplete` are CSS now, and so is the hover of the `SidebarNav` collapse control (SS-582, after SS-577 and SS-581).

  `Input` and `Textarea` kept the focus in `useState` with an `onFocus` / `onBlur` pair and re-rendered on every focus and blur, and `Autocomplete` did the same. They now declare the colours as custom properties (`--sd-bd`, `--sd-bd-active`, `--sd-ring-active`) and `styles.css` lights the frame on `:focus`. The pictures are **identical** to before (the visual tests of every state, in light, dark and at phone width, show no pixel over the tests' rounding tolerance), except the one fix below.

  What changes for an app:

  - **`@sereno-ds/ui/styles.css` is now required for the text fields.** The border colour and the ring used to be inline, so a missing import left them working; now a missing import leaves the border in the browser's default colour and no ring. Every other control of the package already needed the stylesheet.
  - **You can restyle a text field's frame with plain CSS**, with no `!important`: the class is `sereno-field` (on the `Input` row, the `Textarea`, and the boxes of `Select`, `DatePicker` and `Autocomplete`), `data-active` is set while a popup is open, and a `Textarea` or a text box inside the frame is matched by `:focus`. Documented in the package README.
  - **`Input` and `Textarea` no longer wrap `onFocus` and `onBlur`.** Yours (or the one `register()` of react-hook-form injects) goes straight to the element. Nothing to change in your code.
  - `Textarea` now merges a `className` you pass with its own `sereno-field`, as before it left yours alone.
  - **Fix:** the hover of the `SidebarNav` collapse control (the round button on the edge of the rail) never showed, because its fill, ink and border were also set inline and an inline value beats the stylesheet. It now has the hover that was always written for it: the secondary hover fill, the primary text colour and the strong border.

## 0.43.0

### Minor Changes

- 8e20b17: `ActionCard`, the `SidebarNav` rows, `Checkbox`, `Radio` and the actions of the `AvatarUpload` menu: hover, press and keyboard focus are CSS now, not React state (SS-577, after the `Button`, `IconButton` and `Card` pilot).

  Each one used to keep hover (and, for `ActionCard`, press and focus) in `useState` and re-rendered when the pointer crossed it. It now declares what each state looks like as custom properties on the element, and `styles.css` switches between them with `:hover`, `:active` and `:focus-visible`. The pictures are **identical** to before (all the reference images of the visual tests, default, hover, pressed, focus and open, in light, dark and at phone width, show no pixel over the tests' rounding tolerance, see `docs/testing.md`).

  What changes for an app:

  - **You can restyle these states with plain CSS**, with no `!important`, the same way as the buttons: the hooks are the classes `sereno-action` (`ActionCard`), `sereno-sidenav-row` (`SidebarNav` items and sub items), `sereno-choice` on the row and `sereno-check` / `sereno-radio` on the box (`Checkbox`, `Radio`) and `sereno-menuitem` (the `AvatarUpload` actions). Documented in the package README.
  - **`@sereno-ds/ui/styles.css` is now required for `ActionCard`** (the other four already needed it). A missing import used to leave its colours working, because they were inline, and now leaves it without fill and ring.
  - The `<label>` of a `Checkbox` or `Radio` now has the class `sereno-choice`, and the border colour of the box comes from `.sereno-check` / `.sereno-radio`, not from an inline `border`. The idle, hover and error colours are the same as before.
  - `ActionCard`'s focus ring is the browser's own `:focus-visible`, which also covers a press by keyboard.
  - The internal `useInteract` hook is gone (it was never exported from the package).
  - `Menu`, `Select` and `ToastProvider` are not touched on purpose: what they do on hover is behaviour (the active option the keyboard continues from, the pause of the dismiss timer), not looks, and CSS cannot carry it.

## 0.42.1

### Patch Changes

- 4a8d9d8: `SearchInput`: the `onKeyDown` you pass is no longer silently dropped.

  The component spread your props and then set its own `onKeyDown` (for `Enter` and `Esc`), which replaced yours: a handler passed to `SearchInput` never ran. It now runs first, on every key, and calling `preventDefault()` there says the key was handled, so the built-in `Enter` (search now) and `Esc` (clear) are skipped. Without a handler nothing changes. `Input` and `Textarea` already composed their handlers this way; this was the one left. Anyone who had worked around it with a wrapper element keeps working.

## 0.42.0

### Minor Changes

- 8daab3b: `Button`, `IconButton` and `Card`: hover, press and keyboard focus are CSS now, not React state (SS-577).

  Each component used to keep three `useState` and five mouse and focus handlers, and re-rendered on every hover. It now declares what each state looks like as custom properties on the element, and `styles.css` switches between them with `:hover`, `:active` and `:focus-visible`. The pictures are **identical** to before (all 1282 reference images of the visual tests, default, hover, pressed, focus and open, in light, dark and at phone width, show no pixel over the tests' rounding tolerance, see `docs/testing.md`).

  What changes for an app:

  - **You can restyle a state with plain CSS**, with no `!important`: the state rules have the specificity of `.sereno-btn:hover`, so a rule of yours with the same specificity that comes later wins. The hooks are the class `sereno-btn` (`Button`, `IconButton`) and `sereno-card` with `data-interactive` / `data-clickable` (`Card`). Documented in the package README. Overriding the token on the element (`.x { --interactive-ghost-hover: ... }`) keeps working.
  - **`@sereno-ds/ui/styles.css` is now required for these three.** It always had to be imported, but a missing import used to leave their colours working (they were inline) and now leaves them unstyled. If an app imports it (as the README says), nothing to do.
  - The focus ring is the browser's own `:focus-visible`, which also covers a press by keyboard (Space on a button), where the JS version only saw the mouse.
  - `ActionCard`, the `SidebarNav` items and the hover handlers of `Menu`, `Select`, `Checkbox`, `Radio`, `AvatarUpload` and `ToastProvider` are not touched: they move over one at a time, each proven by the pixel tests.

## 0.41.4

### Patch Changes

- b7dbc1f: `AvatarUpload` and `SidebarNav` are split into smaller files (SS-576). No visible change and no change to the API.

  They were the two largest components of the package (849 and 806 lines), hard to review and to touch without breaking another part. The code was moved, not rewritten (every line is still there, checked by comparing the lines before and after):

  - `AvatarUpload`: the camera (`useCamera`), the crop math (`useCropper`) and the capture dialog (`AvatarCaptureDialog`, with the crop stage) are now files of their own in `forms/_internal/`.
  - `SidebarNav`: the context (`sidebarNavContext`), the section, item and sub-item (`SidebarNavItems`, with their prop types) and the submenu popover (`SidebarSubmenuPopover`) are now files of their own in `navigation/_internal/`. `SidebarNav.tsx` keeps the root and re-exports the prop types, so every import keeps working.

## 0.41.3

### Patch Changes

- b9cd5df: One shared way to close a popup on a press outside it (SS-575). No visible change.

  `Select`, `Menu`, `Autocomplete`, `DatePicker` and the month / year popover of the calendar each had their own copy of the same listener ("close when the pointer goes down outside these elements"). They now share `_internal/useOutsidePress`, which listens on `document` in the capture phase and reads its refs and callback when the event arrives. The placement of the `Menu` is not touched: it is not a copy of the one `Select` and `Autocomplete` share (it always sits fixed, aligns to either side of its button, spans the width on a phone), so it stays its own.

## 0.41.2

### Patch Changes

- 2eea068: `DatePicker`: inside a `Dialog` the calendar is no longer cut off by the dialog's scrolling body.

  The calendar was a plain absolute child of the field, so the dialog's `overflow` clipped it (only the first rows were visible, and the body grew a scrollbar). Inside a `position: fixed` container it is now drawn over the dialog like the lists of `Select` and `Autocomplete`: portalled to `<body>` through the same `useMenuPlacement`, kept inside the window (under the field if it fits, else above it, else as far up as it needs) and at most 320px wide, because its cells are square and a wide dialog field would otherwise make a slab that covers the field. Closing on scroll, `Esc` and the outside press behave as before. Since the calendar leaves the field's place in the DOM, `Tab` is handed over by hand: from the field into the calendar, and from the last element back out to whatever follows the field.

  Nothing changes outside a dialog: the calendar is still an absolute child below the field, at the field's width, and no prop or export changed.

- 2eea068: Inside a `Dialog`, `Esc` with a popup open now closes only the popup (SS-573).

  SS-571 fixed this for `Select` (and `Autocomplete` was born right), but `DatePicker`, `Menu` and the clear-on-Esc of `SearchInput` still closed the whole Dialog on the first press, taking what the user had filled in with it. The root was in the `Dialog`, which closed on any `Esc` without looking at whether something had already used it. It now ignores an `Esc` that is `defaultPrevented`, so the first press closes the popup and the next one closes the Dialog. `DatePicker` now says it handled the key (the others already did). New components follow the same rule, written in `AGENTS.md`.

## 0.41.1

### Patch Changes

- 6bb6151: `Select` inside a `Dialog`: `Esc` with the list open now closes only the list (SS-571).

  The `Dialog` listens for `Esc` on `document` and does not look at whether something else already handled it, and the `Select` only called `preventDefault`, so one press closed the list and the whole Dialog, taking whatever the user had filled in with it. With the list open the `Select` now keeps the `Esc` for itself; the next press, with nothing open, reaches the Dialog as before. `Autocomplete` already behaved this way.

## 0.41.0

### Minor Changes

- a795353: New `Autocomplete`: a single choice from a list you search by typing (SS-569).

  `Select` stops being the right control past ~12 options, and it cannot serve a list the server searches and pages: its trigger takes its label from `options`, so a value on a page that is not loaded shows the placeholder, and it never tells the app the scroll reached the end. `Autocomplete` is the same field with a text box.

  - **The value is the chosen row, `{ value, label }`, and it carries its own label.** The box shows `value.label` whether or not that row is in `options` right now, so a paged list shows the right name from the first render. `onValueChange` gives that row (or `null` when cleared), not a string.
  - **Two kinds of search.** By default typing narrows `options` (case and accents ignored) and the first match is ready for `Enter`. With `filter={false}` the list is left to the server and `onSearch(query)` hands over what was typed, debounced (`debounce`, 250 ms). `onSearch` is never called with the chosen label, and it goes back to `''` when the box goes back to the label (pick, clear, leave, `Esc`), so the app can reload the unfiltered list and never has to guess.
  - **Paging.** `onReachEnd` fires when the scroll is within about five rows of the end (or the list is too short to scroll), once per list size and never while `loading`. `loading` shows a lone spinner under the rows (or by itself) and sets `aria-busy`. Loading, no-result and the result count are announced to a screen reader.
  - **Opens on the chosen row** (the same rule as `Select`, SS-568), also when the list loads after it opened and the user has not scrolled yet. A page that arrives while the list is open never moves it under a user who is scrolling.
  - **Not free text.** What is typed never becomes the value; leaving the box puts the label back. A × and an emptied box clear the value (`clearable`).
  - Full keyboard (`↑ ↓`, `Home` / `End`, `Enter`, `Esc`; `Esc` closes only the list when it sits in a `Dialog`), the WAI-ARIA combobox pattern, the usual field contract (`label`, `hint`, `error`, `required`, `size`, `disabled`, `name`, `aria-label`, `preserveHelperSpace`), `locale` (`pt-BR` / `en`) and `labels` for the built-in texts. Asks the browser autofill and the password managers to leave the box alone (`autoComplete="off"`, `data-1p-ignore`, `data-lpignore`, `data-bwignore`), best effort.

  `Select` is unchanged: its list placement, its scroll to the active option and the look of its list and rows moved into shared internals that `Autocomplete` uses too (the rendered result was compared before and after, in the browser, for every `Select` example).

## 0.40.1

### Patch Changes

- 06cb63b: `Select` opens on the selected option the first time too (SS-568).

  With a value already chosen in a long list (a time like `09:00`, a city like `Lisbon`), the panel opened at the top of the list the first time and only the second time was scrolled to the selected option. On a mouse the list is rendered one render after the panel opens (its placement has to be measured first), and the effect that scrolls the active option into view ran before it existed, so it found nothing and did nothing. The second time the placement was still remembered and the list was there at once. The touch sheet was never affected.

  It now scrolls to the active option as soon as the list exists, before the first paint (no frame at the top), and again only when the active option itself changes (the keyboard, the pointer). It does not scroll again when the placement or the options change: a list the app pages from a server grows while the panel is open, and a user who scrolled down to ask for the next page is not pulled back to the selected option.

  Nothing else changes. The scroll is still `scrollIntoView({ block: 'nearest' })`, so the selected option lands where it already did on the second open. A selected value that is not among the loaded options still shows the placeholder (the trigger takes its label from `options`): when a server pages the list, keep the selected option in it.

## 0.40.0

### Minor Changes

- 1091ec4: New component: `ActionCard`, a whole card you press (SS-515).

  Decision modals and settings flows show their options as cards. The DS had `Card interactive`, the bare surface, and every screen put the icon, the title, the line of explanation and the arrow together by hand. `ActionCard` is the finished control, in a real `<button>`.

  - **`title`**, **`description`**, **`icon`** (any node, a `lucide-react` element in a tile on the left, hidden from a screen reader) and **`trailing`** (an arrow by default; any node, or `null` for nothing).
  - **`variant`**: `default`, `primary` (the tile takes the primary color) and `error` (an error tile, title and ring; the same word `Button`, `Badge` and `Alert` use).
  - **`disabled`**: the native attribute, so it cannot be clicked or focused; the text and the tile go to the disabled colors.
  - **`selected`**: passing it (true or false) makes the card a toggle: it reports `aria-pressed` and, when true, wears the brand ring. Leave it out for a plain action. It is a toggle, not a radio: the arrow keys do not move between cards. "Choose exactly one" has a radio group's semantics, and is not part of this.
  - Hover rings it in the variant's color (brand, or error) and tints it with 6% of that color over the surface, so the icon tile keeps showing (a grey fill the same as the tile's would swallow it); the keyboard focus ring is the DS `--focus-ring`; Enter and Space press it. `type` defaults to `button`.
  - Everything a `button` takes (`onClick`, `className`, `style`, `aria-*`) goes to it, and your `style` comes last.

  Only added to: `Card` is untouched.

- 1091ec4: New component: `Divider`, a horizontal line with two strengths (SS-517).

  The DS had no divider: apps drew their own with `border-(--border-subtle)`. `Divider` is a real `<hr>`.

  - **`variant`**: `default` is `--border-subtle`, the hairline of a list or a card; `strong` is `--border-strong`, firmer, for the page background where the subtle one nearly disappears.
  - **`decorative`**: hides the line from a screen reader (`role="none"`), for the lines between rows that repeat. Without it the line is a separator.
  - No margin of its own (the space around it is the caller's), and `className`, `style` and the rest go to the `hr`.

  Contrast, so nobody expects more than it gives: `strong` is firmer, not high contrast. It is 1.63:1 against a card and 1.38:1 against the page background in the light theme (1.83:1 and 2.03:1 in the dark one), against 1.15:1 and 1.03:1 for the subtle one in the light theme. That is right for a separator and short of the 3:1 the edge of a control would need. On the page background in the light theme the subtle one is a shade lighter than the page itself and does not show at all; `strong` shows, as a quiet line.

- 1091ec4: New component `StatusDot`, and `Badge` gets `pulse` (SS-516).

  A live state ("Open now", "Online") is usually a colored dot with a soft ring that pulses out of it. `Badge` already had the dot; there was no pulse, and no dot without the pill.

  - **`StatusDot`**: `tone` (`success`, `warning`, `error`, `info`, `neutral`: the same words `Badge`, `Alert` and `Toast` use), `size` (`sm` 5px and `md` 6px, the two dot sizes of `Badge`), `pulse` and `label`. Without a `label` the dot is decorative and the text next to it says the status; with one it is an image with that name.
  - **`pulse`**: a translucent ring in the tone's color grows and fades behind the dot. It is off by default, an opt-in for a state that is live, and not for a list. The ring is invisible at rest and is hidden outright when the user asks for reduced motion (`prefers-reduced-motion`). It adds a `sereno-ping` animation to `styles.css`.
  - **`Badge pulse`**: the dot of a `Badge` pulses (only with `dot`). Exported types: `StatusDotProps`, `StatusDotTone`, `StatusDotSize`.

  Only added to: a `Badge` without `pulse` renders exactly what it did, down to the markup of its dot (a test per tone and size says so). `Badge` now takes the color of its dot from `StatusDot`, which has the same tokens.

## 0.39.0

### Minor Changes

- 639b50f: The month calendar tells `renderDay` about the day, can draw its own dots, marks today, and comes with a legend (SS-474).

  An app that drew a dot under the days with bookings had to work out which day was selected by itself, to turn the dot to `--interactive-primary-fg` (on the selected day the cell is filled with the primary color, so a primary dot vanished), and to build the legend by hand. All of that now lives in the calendar.

  - **`renderDay(day, context)`**: the second argument is `{ selected, today, unavailable }` (type `CalendarDayContext`). `unavailable` is true for a day listed in `unavailable` and for one outside `min` / `max`. A `(day) =>` that ignores it keeps working.
  - **`dayDots`** on `DateTimePicker` and `DatePicker`: day numbers (`[3, 17]`) or an object keyed by day (`{ 3: { tone: 'warning', label: 'Pending' } }`), with `tone` one of `brand`, `success`, `warning`, `error`, `info` (status tokens, never a loose color). The calendar places the 6px dot under the number, turns it to `--interactive-primary-fg` on the selected day and fades it on a day that cannot be picked. Each dot is named for a screen reader (`label`, else `dayDotLabel`, else "com marcador" / "marked"). Day numbers of the month on screen, like `unavailable`: refresh them in `onMonthChange`. It shares the slot under the number with `renderDay`.
  - **Today is marked**: a thin inset ring in `--border-brand` on today's cell (3.17:1 against the card in the light theme and 3.47:1 in the dark one, where `--border-strong` would be 1.63:1), and `aria-current="date"`. No ring when today is the selected day (the fill says it). This is the one visual change to a calendar that uses none of the new props; it applies to `DateTimePicker` and `DatePicker` alike.
  - **`DatePicker`** gains `renderDay`, `dayDots`, `dayDotLabel` and `onMonthChange` (`(year, month) => void`, fired on each step, not when the popover opens), so a consumer can tell which month is on screen.
  - **`CalendarLegend`**: `items={[{ label, dot?, outline? }]}`. Draws the same dot (`dot: true` or a tone) and the same ring (`outline`) as the calendar, from the same functions, as a centered list that wraps on a narrow screen.
  - Types exported: `CalendarDayContext`, `CalendarDayDot`, `CalendarDayDots`, `CalendarDotTone`, `CalendarLegendProps`, `CalendarLegendItem`.

  Only added to: with no `dayDots` and no `renderDay`, a day is its number and nothing else, at the same height as before. With either set, the cells grow to 48px, as `renderDay` always did.

- 639b50f: New component: `StatCard`, a figure on a dashboard (SS-475).

  Apps that show indicators at the top of a screen ("Appointments today", "Pending this week") put one together from `Card`, `Typography` and `Skeleton` each time. It is now one component, with the lines, the sizes and the loading state decided once.

  - **`label`** (the eyebrow), **`value`** (any node, large, in tabular figures) and **`hint`** (one line of context under it).
  - **`tone`**: `default`, `neutral` (a quieter, tinted card with no shadow) and the status tones `success`, `warning`, `error`, `info` (the names `Badge`, `Alert` and `Toast` use). A status tone draws a ring in the tone's `--status-*-dot` and colors the label and the number with its `--status-*-fg`; the hint stays secondary.
  - **`progress`**: `{ percent, label? }`, a thin bar with `role="progressbar"`. `percent` is held to 0 to 100; without a `label` the bar takes the card's. The fill is the primary color, or the tone's text color.
  - **`loading`**: the label, the number and the hint become placeholders (`Skeleton`) that hold the same height as the real lines, so nothing jumps when the data arrives. It mirrors the props you pass. The card is `aria-busy`.
  - Built on `Card`: `className`, `style` and the rest go to it, and your `style` comes last.

  Contrast (WCAG AA is 4.5:1 for small text, 3:1 for large text and for graphics): the status text colors are 5.91:1 or more on the card in both themes (light: success 5.91, warning 6.26, error 6.20, info 6.46; dark: 9.66, 9.69, 7.99, 10.16). The bar fill uses the text color of the tone, not its dot, because the dot is a hair under 3:1 against the track in the light theme. `neutral` uses a secondary label, since the muted one is 4.27:1 on its fill in the light theme.

  The primitive count goes from 31 to 33 (this and `CalendarLegend`).

## 0.38.0

### Minor Changes

- 2ac9645: `Typography` gets two new values for `color`: `success` and `inherit` (SS-452).

  `Typography` paints its color inline, so a color class passed to it never wins, and an app that wanted green text (a satisfied rule) or text that follows its parent (a colored strip) had to put `style={{ color: 'inherit' }}` on the `Typography` and the real color on a parent. Both are now a value of `color`.

  - **`color="success"`** is `var(--status-success-fg)`, the text green of the success tone (`#7FD9AC` in the dark theme, `--green-700` in the light one). For a rule that is met or a state that is confirmed, next to a green icon.
  - **`color="inherit"`** is `color: inherit`, with no token behind it: the text takes the color of its parent. For text on a colored strip (the strip sets its own foreground and the text follows it), or whose color is the parent's to set. The contrast is then the parent's to keep.
  - **`TypographyColor`** (exported from the package) includes both.

  Contrast of `success` (WCAG AA for small text is 4.5:1): light theme 5.91:1 on `--bg-surface`, 4.99:1 on `--bg-canvas`, 4.63:1 on `--bg-subtle`, 5.01:1 on the success tone background; dark theme 9.66:1, 10.72:1, 7.83:1 and 7.31:1. One pairing falls short: the light theme on `--bg-sunken` is 4.41:1, so do not put `success` text there.

  Only added to: every existing color and every variant's default still paints exactly what it did (a test per color and per variant says so), and the `style` you pass still has the last word.

## 0.37.1

### Patch Changes

- a184399: The page scroll no longer stays locked after a window closes (SS-402).

  `Dialog`, the crop / camera step of `AvatarUpload` and the touch sheet of `Select` each locked the page scroll on their own: they remembered the `overflow` they found on `<html>` and `<body>`, set `hidden`, and put the remembered value back on close. `AvatarUpload` draws its step inside a `Dialog`, so it locked twice. The `Dialog` locked first (it found an empty value), then `AvatarUpload` locked (it found `hidden` and took it for the page's own value). On close the `Dialog` put the empty value back and `AvatarUpload` then put `hidden` back: the page could not scroll again, and because a client-side navigation does not reload it, neither could the next screen, until F5. Any two locks released in the wrong order did the same, and the one that closed first could also unlock the page behind a window that was still open.

  - **One shared lock** (internal): the first holder records what the page had and sets `hidden`, every other holder just counts, and the last one to let go puts the recorded value back. The order does not matter, letting go twice is harmless, and what the page had (`auto`, `scroll`, ...) is what comes back.
  - **Used by `Dialog` and by the touch sheet of `Select`**, in place of the duplicated code.
  - **`AvatarUpload` no longer has a lock of its own.** Its step is drawn by the `Dialog`, which already locks the page and already closes on Escape, so the second lock and the second Escape handler are gone. Behaviour for a user is the same, except that the page is free again after Cancel, Save and Escape.
  - No change to the public API.

  If your app works around this (a guard that clears `overflow` on `<html>` and `<body>` after a window closes), it can go once you are on this version.

## 0.37.0

### Minor Changes

- 2cf827b: `DateTimePicker` takes `min` and `max`, and `min` / `max` now limit the calendar navigation in both `DateTimePicker` and `DatePicker` (SS-331).

  Until now the calendar went to any month and year: the previous-month arrow, PageUp, the arrow keys and the month / year popover all led there, and a consumer could only strike the days of the visible month through `unavailable`. `DatePicker` already had `min` / `max`, but they only struck days.

  - **`DateTimePicker` gets `min?: string` and `max?: string`** ("YYYY-MM-DD", the same names `DatePicker` has).
  - **The navigation stops at the range.** In the first month the previous-month arrow is disabled (it keeps its accessible name), PageUp does nothing and the arrow keys do not cross into an earlier month. `max` is the mirror image for the next-month arrow and PageDown. In the month / year popover the months and years out of range are disabled, "Previous year" / "Previous years" disable when no valid year is left behind (and the same ahead), and the 12-year block opens inside the range. Pressing the arrow that lands on the first or last month hands focus to the title instead of dropping it to the page.
  - **The days outside the range are struck through on their own**, merged with `unavailable`, so a booking page can pass today as `min` and drop its own "past days" calculation.
  - **A `year` / `month` that starts outside the range moves to the nearest month inside it**, and `onMonthChange` reports that month once, at mount (it is the only time it fires at mount, so a consumer that tracks the month is not left on the one it asked for). In `DatePicker` this also means a value or an empty field outside the range opens on the nearest month inside it, and the day picked is in the month that was shown.
  - **`min` / `max` that change after mount** bring the visible month back inside the range. A bound that is not a valid date is ignored; if `min` is after `max`, nothing can be navigated.

  Compatible with what you have: with no `min` and no `max`, `DateTimePicker` and `DatePicker` render exactly what they did (checked byte for byte on 108 states: the arrows, the keyboard, the month / year popover and picking a day). The one change is for a `DatePicker` that already passes `min` or `max`: besides striking the days it now also stops the navigation, which is the point of the bound.

## 0.36.4

### Patch Changes

- 7421dca: The em dash (U+2014) is gone from the whole repository (SS-330): the showcase and demo texts, the component docs and comments, the READMEs, the package descriptions, the CHANGELOGs and the generated `DESIGN_SYSTEM.md`. Text people read was rewritten with a period, comma or colon (not a plain swap of the character), comments and developer docs use a spaced hyphen, and a "no value" placeholder is `-`.

  Where it shows in what ships:

  - **`DateTimePicker`'s time-slot accessible name** (set when a slot has a `capacity`) now separates the time from the count with a comma (`09:00, 3 vagas`) where it used an em dash. If your tests find a slot by that exact name, update the separator.
  - The npm package descriptions of `@sereno-ds/ui` and `@sereno-ds/tokens` read `Sereno Design System: ...`.
  - The narrative `CHANGELOG.md` titles each version `## X.Y.Z - Title`, and the release-notes script strips that prefix.

  `npm run check:dashes` (a CI step) now fails if one comes back.

## 0.36.3

### Patch Changes

- a7d3334: `required` now reaches assistive technology, and a `FileUpload` drop zone is named by its label (SS-329).

  - **`required` is announced.** It used to draw an asterisk in the label and nothing else, so a screen reader read a stray "\*" and never said the field was required. `Input`, `Textarea` and `Select` now set `aria-required="true"` and hide the asterisk from assistive technology (it stays on screen). It is `aria-required`, not the native `required`, so the browser's own form validation is not switched on, as before. A consumer `aria-required` stands when the field is not `required`.
  - **`DatePicker`, `FileUpload` and `AvatarUpload` are unchanged** for `required`: their focusable control is a button, which cannot carry `aria-required` (axe flags it), so the asterisk stays as their only cue and is still read.
  - **`FileUpload`'s drop zone is named by the field label.** The label pointed at the hidden file input, which is out of the accessibility tree, so the zone was only its own prompt ("Drag a file here, or click to choose"), whatever the upload was for. With a `label` the accessible name is now the label followed by the prompt ("Document Drag a file here, or click to choose"). With no `label` it is the prompt, as before. If your tests find the zone by its exact accessible name and you pass a `label`, match the prompt as a regular expression or by role and the label.
  - `AvatarUpload`'s pencil keeps its name: its own label already says what it does.

  Not changed: announcing an error the moment it appears. The field still does not announce it; focusing the first invalid field on submit reads it, and a form that validates on blur can announce with one `aria-live="polite"` region of its own (now in the `Input` guidelines).

## 0.36.2

### Patch Changes

- 5c43361: Form fields now tell assistive technology when they are invalid, and read their error or hint with the field (SS-328).

  Until now a field with an `error` showed the message in red, but a screen reader got nothing: no "invalid" and no message, because the message line had no `id` and no control pointed at it. The hint was not read either.

  - **`aria-invalid` and `aria-describedby` on the control that takes focus.** With an `error` the control gets `aria-invalid="true"` and `aria-describedby` pointing at the message line, so a screen reader reads "invalid" and the error when the field is focused (what a form library does on a failed submit, focusing the first invalid field). With only a `hint`, `aria-describedby` points at the hint and there is no `aria-invalid`. With neither, no attribute is added. The error still replaces the hint.
  - **Covers every control built on `Field`:** `Input`, `Textarea`, `Select` (the combobox trigger), `DatePicker` (the trigger), `FileUpload` (the drop zone, and Replace once a file is chosen) and `AvatarUpload` (the pencil button), since the file input itself is hidden. A single file rejected for its type or size counts as an error; the "skipped N" note of a `multiple` upload does not.
  - **Your own `aria-describedby` is kept**, next to the message and never replaced, on `Input` and `Textarea` (the controls that take one). A consumer `aria-invalid` stands when there is no `error`; an `error` always wins.
  - **`Checkbox` gets `aria-invalid`** with an `error`. Its message sits inside its own label, so it is already part of the name and no `aria-describedby` is added (it would be read twice). `Radio` is unchanged: ARIA has no invalid state for a single radio, only for a `radiogroup`.
  - Nothing visual changes: the reserved helper height, the colours and the "error replaces hint" rule are as they were.

  Not included: announcing an error the moment it appears (`aria-live`), which needs a care of its own when many fields invalidate at once.

## 0.36.1

### Patch Changes

- fa46db1: `AvatarUpload`: the crop dialog's footer no longer wraps with a lone, small "Salvar" pushed to the right (SS-326).

  With three actions (Retake, Cancel, Save) and pt-BR labels ("Tirar outra", "Cancelar", "Gravar"), the row needs about 384px and the crop dialog gave it 358px, so the last button, the primary one, dropped to a second line by itself.

  - **Wider dialogs**: the crop dialog goes from 400px to 440px, so the three pt-BR buttons share one line with room to spare, and the camera dialog (352px) matches it, since a shot goes straight from one to the other and the dialog should not change size between the steps. Every other `Dialog` is untouched.
  - **One dialog for the whole photo flow**: the camera, the crop and Retake are now steps of a single `Dialog` whose title, image area and buttons swap, instead of one dialog closing and another opening. The panel no longer replays its pop-in between steps, keeps its size and position, and focus stays inside it (it used to be handed back to the page and pulled in again). The camera is switched off as soon as the dialog leaves that step. Behaviour and props of `AvatarUpload` are unchanged.
  - **New `Dialog.Footer` prop `fill`** (off by default, so no existing dialog changes): the buttons share the row and grow to fill it, and each line if they wrap, instead of hugging the right edge. A wrap on a phone now reads as intended: at 375px it is two buttons on the first line and a full-width primary below, at 320px a full-width first button and the other two below, never a small primary alone at the right. Buttons keep their 40px height and are still the real `Button`, no `size="sm"`.
  - The crop footer turns `fill` on only when there are three actions (after a camera shot). A library pick has two and stays right-aligned as before.
  - Use `fill` on any footer with long or translated labels, or three or more actions.

## 0.36.0

### Minor Changes

- 50bcef8: New **`Pagination`** component (SS-325): page navigation for a long list or a `Table`.
  The `Table` never paginates for you, so there was nothing to put under it.

  - **Controlled**: `page` (1-based), `pageCount`, `onPageChange`. You slice the rows and
    compute the count; the DS only renders the control.
  - **Stable width**: the run of page numbers keeps the same number of slots wherever the
    current page is (an ellipsis takes the room of a page button), so it does not jump as
    you page. An ellipsis only ever hides two or more pages. `siblingCount` and
    `boundaryCount` tune the window; `showEdges` adds first / last buttons.
  - **Built from the DS's own control**: every button is an `IconButton`, page numbers
    included, so they are fixed squares (`size` `sm` / `md` / `lg` = 32 / 40 / 48px) and
    "9" and "10" take the same room. Also `disabled`.
  - **Accessible from the start**: a named `<nav>`, `aria-current="page"` on the current
    page, accessible names ("Page 3"), previous / next disabled at the ends, and a polite
    "Page X of Y" announcement after a change.
  - **Phone-friendly**: under 560px (`--bp-sm`) the numbers fold away and it becomes
    previous / "Page X of Y" / next. This is the one bit of new CSS, in `styles.css`.
  - **Localisable**: English by default, every string overridable through `labels`.

## 0.35.0

### Minor Changes

- e8993ae: `AvatarUpload`: add `allowCamera?: boolean` prop (defaults to `true`).

  - When `allowCamera={false}`:
    - Omits the camera ("Take a photo") option from the action menu.
    - If no photo/logo is currently selected, clicking the trigger button opens the native file selector directly rather than showing a 1-item menu dropdown.
    - If a photo/logo is already set, clicking the trigger button opens the menu showing only the upload and remove options.
    - Useful for company/organization/brand logos where capturing a live webcam/camera photo makes no sense.

## 0.34.0

### Minor Changes

- 7d4f89f: `AvatarUpload`'s crop modal (SS-322, reported testing the schedule-system app, across
  several rounds of live testing):

  - **Fixed, the crop square not lining up with the dialog**: it used to be a fixed
    280×280 box, `alignSelf: 'center'` (doing nothing: its parent, `Dialog.Body`, is a
    plain block container, not flex or grid) inside a `margin: '0 auto'` fix that
    centered it but left it narrower than, and misaligned with, the title and the
    footer buttons either side of it. It's `width: 100%` now, exactly as wide as
    everything else in the dialog and square via `aspectRatio`, so it needs no
    separate mobile handling either.
  - **Fixed, the displayed photo not filling that square on the very first open**: the
    square's own live size drives the crop math (pan, zoom, the exported region) via a
    `ResizeObserver`, since it no longer has a fixed pixel size to key off. A plain
    `useRef` read once, in a mount effect, could still see `null` right then (`Dialog`
    renders its children only from the render _after_ its own internal `mounted` state
    flips) and never retry, leaving the crop math stuck at a smaller guess than the
    real, larger box that had already rendered onscreen: a gray gap on two edges. A
    callback ref (kept as state) is what actually fixed it; a live resize (a phone
    rotated) rescales the pan so the framed crop doesn't jump.
  - **New**: a shot taken with the camera now gets a **Retake** button on the crop
    step, back to the live camera without going through the menu again. A file picked
    from the library doesn't get it: cancelling and picking another one is already one
    click away. New `labels.retake` string (English default: "Retake").
  - The crop and camera dialogs now build their Cancel / Save / Capture / Retake
    buttons from `Button` itself, not a bespoke inline style. That style was missing
    horizontal padding entirely (invisible while `flex: 1` always stretched the button
    past its own content; real once three buttons needed to share the row, each
    sized to its own content, exposing the missing padding). The crop dialog is also a
    little wider (400 vs. camera's 352) so three real buttons have the room.
  - The math of the crop itself (zoom, pan, the export in `save()`) was checked
    separately against a test image and is correct; unrelated to this change.

## 0.33.2

### Patch Changes

- 25c18ed: The `n / max` character counter of `Input` and `Textarea` (from `maxLength` or
  `showCount`) now follows the field's real value, so it no longer shows 0 on a
  field that was filled from outside (SS-313). It only counted what went through
  `onChange`, so a value written by code never showed up until the user typed.
  That is exactly what react-hook-form does: `register()` with `defaultValues` on
  mount, `reset({ ... })` after a fetch, `setValue()`. All of them showed
  "0 / 120" on a field that already held text.

  - **Covers**: react-hook-form (`defaultValues`, `reset()`, `setValue()`), a plain
    `el.value = ...`, a native `form.reset()`, autofill and typing.
  - **How**: the count is read from the element. It is re-read after every render,
    on `input` / `change` and on the form's `reset`, and a thin wrapper on the
    element's own `value` setter catches a write that fires no event and causes no
    render. No polling. The wrapper is only put on an uncontrolled field that has a
    counter, and is taken off when it unmounts or stops counting.
  - **Unchanged**: a controlled field (`value`) still counts `value`; with a `mask`
    the counter counts the value as displayed; `maxLength` still stops typing at
    the limit; refs and caller handlers behave as before.
  - `Textarea` now keeps its merged ref stable across renders, so a form library's
    ref callback is not detached and re-attached on every render.

## 0.33.1

### Patch Changes

- 501e72d: `Menu` no longer opens with the first row highlighted when it is opened with
  the mouse (SS-306). The first enabled row was always treated as active, which
  has the same look as hover, so a click on the trigger produced a "hovered" row
  under a cursor that never touched the panel.

  - **Opened by a click or tap**: no row is highlighted until the pointer enters
    one or the user presses an arrow key. ArrowDown from there goes to the first
    row and ArrowUp to the last.
  - **Hover no longer sticks**: the highlight used to stay on the last row the
    pointer crossed, even after the mouse left the menu. It now goes away with the
    pointer. A row the keyboard moved to is left alone.
  - **Opened from the keyboard** (Enter or Space on the trigger, a screen reader,
    or a parent forcing `open`): unchanged, the first enabled row is active so
    Enter acts straight away. The active row now also gets a focus ring, since
    the fill alone can no longer tell keyboard navigation from hover. Hovering a
    row takes over and drops the ring.
  - **New on the trigger**: ArrowDown opens the menu on the first row and ArrowUp
    on the last (the menu button pattern). A trigger's own `onKeyDown` still runs
    first and can `preventDefault` to opt out.
  - **Fix, first open**: the panel now receives focus on the very first open of a
    `Menu` instance too. It used to stay on the trigger until the second open, so
    the arrow keys and Enter did nothing. An `autoFocus` field inside a rich panel
    keeps its focus.
  - A fresh open never inherits the previous open's active row, whichever way the
    menu was closed.
  - Each row exposes `data-active` while it is the active one.

## 0.33.0

### Minor Changes

- 51a8ac3: `SidebarNav` shows the full label in a tooltip when the row is too narrow to
  fit it (SS-289). A long label is cut with an ellipsis ("Programa de
  indica…") and there was no way to read the rest; hovering or tabbing onto it
  now shows the text in the same tooltip the icon-only rail already used.

  - **Only when it is actually cut** - measured (`scrollWidth > clientWidth`) at
    the moment of hover/focus, so a label that fits gets no redundant tooltip.
    Applies to `Item` and `SubItem`, disabled ones included.
  - **Keyboard parity**: `:focus-visible` shows it too, and on the icon-only rail
    keyboard focus now shows the label as well (that tooltip was hover-only, so
    a Tab stop there was an unlabelled icon). A mouse click focuses the row too
    but doesn't re-show it. `Esc` dismisses it without moving focus or the
    pointer (WCAG 1.4.13); a click or blur hides it.
  - No API change.

## 0.32.0

### Minor Changes

- 4188c42: `SidebarNav` can now disable destinations (SS-286) - `disabled` on
  `SidebarNav.Item`, on `SidebarNav.SubItem`, and on the `SidebarNav` root to
  lock the whole menu at once. Purely additive.

  - **Root vs item**: an `Item` inherits the root's `disabled` when it doesn't
    set its own, and an explicit `disabled={false}` opts back in - a "Help"
    link can stay reachable while everything else is locked. A `SubItem`
    inherits from its parent `Item`, so an enabled parent isn't re-locked
    underneath. The collapse toggle, `header` and `footer` are not destinations
    and stay live under a disabled root.
  - **Accessibility**: `aria-disabled` (not the native attribute), so a disabled
    row is still in the accessibility tree - but it leaves the Tab order, since
    a locked menu shouldn't cost one dead tab stop per item (a whole disabled
    menu would be ~30). A click never fires `onChange`, `href` never navigates
    (a disabled item renders as a `<button>`, never through `linkComponent`), a
    disabled parent neither toggles its accordion nor opens its rail flyout
    (the plain label tooltip still shows).
  - **Current page**: a disabled item can still be the current page - `value`
    pointing at it keeps `aria-current` and the active look, just muted, and the
    branch holding a disabled current `SubItem` stays open so you can still see
    where you are.
  - **Look**: `--text-disabled`, `cursor: not-allowed`, no hover - the same
    tokens as `Menu` items.

## 0.31.0

## 0.30.1

### Patch Changes

- 9a18077: Fixes `Input` and `Textarea` never resetting their focus ring when a
  caller passes its own `onBlur` - a plain `{...rest}` spread after the
  internal `onBlur={() => setFocus(false)}` let the caller's handler
  silently replace it instead of composing with it, the same class of bug
  `onChange` was already protected against. This blocked every
  `react-hook-form` `register()` integration (`register()` always injects
  its own `onBlur`), since the border would get stuck on
  `var(--border-focus)` after the first blur. `onFocus` had the identical
  gap and is fixed the same way. Pre-existing - not introduced by SS-268's
  `forwardRef` change, just found while adopting it.

## 0.30.0

### Minor Changes

- f9bcb9f: Every form component now forwards `ref` to its underlying element (SS-268)
- purely additive, no prop changes, nothing breaks for existing consumers.
  Enables `react-hook-form`'s uncontrolled `register()` (no `Controller`
  needed) for `Input`, `Textarea`, `Checkbox`, `Radio`, `SearchInput`,
  `FileUpload` and `AvatarUpload`: each wraps a single native element whose
  `onChange` already matches the `(event: ChangeEvent) => void` shape
  `register()` expects.

The remaining four don't get the same win, regardless of `ref` - their
`onChange`/`onValueChange` hands back a plain value (a string or boolean),
not a `ChangeEvent`, which is what actually blocks a raw `register()`
spread, not a missing ref:

- `Select` - `ref` reaches the hidden mirror `<input type="hidden">`
  (rendered when `name` is set), good for `getValues()` / `trigger()` /
  `setFocus()`, but still needs `Controller` for change-driven validation.
- `DatePicker` - no native element at all; `ref` exposes
  `DatePickerHandle` (`{ focus() }`) via `useImperativeHandle` instead of a
  raw DOM node.
- `DateTimePicker` - not a single-value field to begin with (`selectedDate`
  / `selectedTime` are separate, parent-owned props with their own
  callbacks); `ref` reaches the root `<div>` for plain DOM access.
- `Switch` - no native form element (`role="switch"` on a `<span>`); `ref`
  only gives `.focus()`. Already documented as never belonging in a form
  with a Save action.

New shared internal `_internal/mergeRefs.ts` combines a forwarded `ref`
with a component's own internal one (the password-reveal focus in `Input`,
the `indeterminate` DOM property in `Checkbox`) without either clobbering
the other.

## 0.29.1

### Patch Changes

- 4fd30c2: `EmptyState` and `Dialog.Header` now render their title/description through
  `Typography` (SS-265) instead of hand-rolled inline styles - no visible or
  API change, just one fewer place reconstructing the same font combos by
  hand. Left untouched: `Alert`/`Toast`, whose title/description
  deliberately inherit `currentColor` from a tone-colored container, and
  every interactive control (`Button`, `IconButton`, `Badge`), whose color
  is computed per-state from tokens outside `Typography`'s fixed set.

## 0.29.0

### Minor Changes

- 645f9e7: Adds `Typography` (SS-261) - the `fontFamily`/`fontSize`/`fontWeight`/
  `letterSpacing`/`lineHeight` combos every screen otherwise reconstructs by
  hand, as one component instead of a new inline style object each time.

  `variant` (`'display' | 'h1' | 'h2' | 'h3' | 'body' | 'bodySm' | 'label' |
'caption' | 'eyebrow'`) picks the look and the default semantic tag;
  `color` overrides the variant's own sensible default (every value a text
  color token, never a raw color); `as` swaps the rendered tag without
  touching the variant's styling (a heading-styled label that shouldn't enter
  the document outline); `truncate` clips to one line with an ellipsis;
  `numeric` sets tabular figures for a value that updates in place or stacks
  with others at the same position - countdowns, queue/ticket numbers,
  clocks, prices in a column.

  The variant set isn't an invented scale - it's extracted from the font
  combos already repeated across the real product app (`schedule-system`):
  page titles, card titles, secondary paragraphs, muted captions, uppercase
  eyebrow labels.

## 0.28.0

### Minor Changes

- f2dcc54: Adds `error?: string` (SS-259) to `Checkbox` and `Radio` - replaces
  `description` and tints the box/circle border red, same contract as
  `Input`'s `error`. Neither control had any validation state before; only a
  static `description` line.

  `Switch` intentionally does not get this - it's documented as an
  instant-apply settings toggle, never inside a form that needs validation, so
  there's no "invalid" state for it to have.

  Also adds `preserveHelperSpace?: boolean` to both (default `false`), the
  same layout-shift-prevention mechanism `Input`/`Textarea`/`Select`/
  `DatePicker`/`FileUpload`/`AvatarUpload` got in SS-258.

- 35f5f98: Adds `preserveHelperSpace?: boolean` (SS-258) to `Input`, `Textarea`, `Select`,
  `DatePicker`, `FileUpload` and `AvatarUpload` - reserves the hint/error row's
  height even when neither is set, instead of the row only existing once there's
  something to show.

  Without it, a form where several fields invalidate at once (e.g. submitted
  empty) grows every field's height in the same instant, jumping the whole
  layout under the user. With `preserveHelperSpace` on, the space is already
  there - the error just fills a slot that was reserved from the start.

  Off by default: existing usage is unaffected, and most fields don't need the
  extra reserved gap when there's nothing under them.

## 0.27.1

### Patch Changes

- 2b01d9d: Fix `dist/**/*.js` relative imports missing `.js` extensions (SS-252). tsup's `bundle: false` mode never rewrote them, which is valid per bundler resolution (Next/webpack/Vite) but violates the Node ESM spec - breaking plain Node, ts-node, and Vitest consumers with `Cannot find module` errors. A postbuild step now adds the missing extensions.

## 0.27.0

### Minor Changes

- 3b0b950: `DateTimePicker`'s `times` slots now support `capacity`/`booked` (SS-64), for
  group sessions and classes that hold more than one person. A slot with
  `capacity` set shows "booked de capacity vagas"; once `booked` reaches
  `capacity` it switches to a warning look and reads "Lotado" via the same
  warning tone used by `Badge`/`Alert`.

  A full slot is **not** the same as a disabled one - it stays clickable by
  default, since reaching capacity is a state the caller may still choose to
  allow (a deliberate overbook). Set `disabled: true` on top for the actual
  hard block. Slots with no `capacity` render exactly as before, unless mixed
  into a list where a sibling slot does track capacity - then they grow the
  same two-line layout with a generic "Disponível"/"Available" filler instead
  of looking short next to their neighbors. Fully backward compatible for a
  `times` list with no capacity anywhere.

  Also adds a `locale?: 'pt-BR' | 'en'` prop to `DateTimePicker`, `DatePicker`,
  and the shared internal `CalendarGrid`, defaulting to `'pt-BR'` - the real
  Sereno product always renders in Portuguese; `'en'` exists only so the docs
  showcase can demo an English-speaking consumer without forking the
  component.

  `DatePicker` also gets a clear (×) button once a value is set - there was
  previously no way to empty the field back to its placeholder short of an
  external "reset" control. Clicking it resets to `''` (calling `onChange('')`
  when controlled) and refocuses the trigger; it's hidden while `disabled`.

## 0.26.0

### Minor Changes

- 45cd576: Adds `DatePicker` (SS-243) - a single-date field (no time, no slots; that's
  `DateTimePicker`'s job). A text-field-styled trigger opens the same calendar
  grid `DateTimePicker` uses in a popover, with `value`/`defaultValue` +
  `onChange` as a plain ISO `"YYYY-MM-DD"` string - drops in wherever
  `<input type="date">` would go, themed and in pt-BR instead of the
  browser's own. Supports `min`/`max` date bounds.

  Internally, the calendar body (header, month/year jump, the roving-tabindex
  day grid) is extracted into a shared `CalendarGrid`, used by both
  `DateTimePicker` (unchanged behavior - verified against its existing test
  suite) and the new `DatePicker`. Also extracts `Select`'s field-box trigger
  styling into a shared helper, reused by `DatePicker`'s own trigger.

## 0.25.7

### Patch Changes

- f736499: `Card` gains real keyboard semantics (SS-228) when used as its own control -
  `interactive` + `onClick` together now render `role="button"`, `tabIndex={0}`
  and a focus ring, with Enter/Space activating it, matching native button
  behavior. Found live: a clickable `Card` (e.g. `ServiceCard` in the booking
  flow) rendered as a plain, unfocusable `<div>` - reachable by mouse only.
  An `interactive` `Card` with no `onClick` (styling borrowed from an outer
  `<Link>`/`<button>`) is unaffected, on purpose - giving it its own tabIndex
  would nest one focusable control inside another.
- f736499: Fixes two remaining spots (SS-228) where an inline `outline: 'none'` had no
  visible substitute - the same bug already fixed on the DateTimePicker day
  grid and Tabs, found by auditing every other inline `outline: 'none'` left
  in the package: `DateTimePicker`'s time-slot buttons, and `BottomNav.Item`.
  Both now suppress the outline via a CSS class instead, with a
  `:focus-visible` rule at the same specificity re-enabling it.

## 0.25.6

### Patch Changes

- 8b313e0: `Tabs.Tab`'s `count` badge now uses `--text-secondary` instead of
  `--text-muted` for its inactive-tab color - on `--bg-subtle` (the
  `underline` variant's inactive badge background) `--text-muted` lands at
  ~4.27:1, under the 4.5:1 body-text minimum (WCAG AA), a violation of the
  Tokens page's own documented rule for that pair ("`--text-muted` on
  `--bg-subtle`/`--bg-sunken` - large text only; use `--text-secondary` for
  body copy"). Also now matches the inactive tab label's own color, which was
  already `--text-secondary`. Part of the SS-227 accessibility audit (SS-230).
- 1c4ea39: `Tabs` gains proper keyboard navigation (SS-228) - until now `Tabs.Tab` had
  `role="tab"`/`role="tablist"` but no keyboard support behind it: every tab
  was its own Tab stop, no arrow-key movement, and (independently) its focus
  ring was suppressed with nothing replacing it. Now: only the active tab is
  ever `tabIndex={0}` (Tab enters/leaves the whole strip in one stop), Left/Right
  move focus between tabs and select them (matching the existing "click selects
  immediately" contract), wrapping at the ends; Home/End jump to the first/last
  tab. Matches the WAI-ARIA Tabs (automatic activation) pattern.

## 0.25.5

### Patch Changes

- 8cfbf98: `Select` gains an `aria-label` prop - its trigger is a real `<button>` (a
  labelable element, so an associated `label` already worked correctly), but
  without a visible `label` at all it had no accessible name. Caught in
  `WeeklyScheduleEditor` (`apps/demo`): the per-day start/end time `Select`s
  had neither `label` nor `aria-label`, so a screen reader announced a bare,
  unnamed combobox. Part of the SS-227 accessibility audit (SS-229).

## 0.25.4

### Patch Changes

- 0293985: `DateTimePicker`'s day grid now uses roving tabindex instead of every day
  being its own Tab stop - Tab enters/leaves the whole grid in one stop, and
  arrow keys move the cursor by day (←/→) or week (↑/↓), crossing month
  boundaries on overflow. Home/End move within the current week row;
  PageUp/PageDown step the month. An `unavailable` day stays focusable
  (`aria-disabled`, not the native `disabled`, which can't receive focus at
  all) so the cursor can land on it without being able to select it. Part of
  the SS-227 accessibility audit (SS-228) - calendars were flagged as the
  hardest keyboard-navigation case in the whole component set.

## 0.25.3

### Patch Changes

- 81dc8dc: `ToastProvider` now announces through two persistent, visually-hidden
  `aria-live` regions (`polite` for success/warning/info/neutral, `assertive`
  for the `error` tone) instead of relying only on `role="status"`/`role="alert"`
  on the freshly-mounted toast card. A live region only reliably announces a
  _change_ to already-present content - a node that mounts fresh with its text
  already inside it (what every toast card does) isn't consistently announced
  across browsers/screen readers. Part of the SS-227 accessibility audit
  (SS-229). `Alert` needed no change - it already uses the correct
  `role="status"`/`"alert"` pattern, and (unlike `ToastProvider`) has no owned
  mount lifecycle to attach a persistent announcer to.

## 0.25.2

### Patch Changes

- 360b9a0: `Dialog` now traps `Tab`/`Shift+Tab` inside the panel while open (it
  previously let keyboard focus escape into the page behind it) and restores
  focus to whatever triggered it once closed. Every consumer gets this for
  free - `AvatarUpload`'s crop/camera dialogs included. Part of the SS-227
  accessibility audit (SS-231).

## 0.25.1

### Patch Changes

- 88d896b: `Switch` now applies `aria-label` to its `role="switch"` element - wrapping
  it in a `<label>` only associates text for _native_ labelable form controls,
  so a `Switch` with a `label` (or without one at all) previously announced
  with no accessible name to screen readers. Caught by the new axe-powered
  test suite (SS-232). New optional `aria-label` prop for label-less usage;
  existing `label` usage now gets the fix for free, no API change needed.

## 0.25.0

### Minor Changes

- 42d1d84: `SidebarNav`, `BottomNav`, `Stepper`, `Dialog` and `TopBar` are now compound
  components (SS-213), matching `Table` / `Tabs`. **Breaking** (pre-1.0, no
  external consumer yet - PO decision 2026-09-12): the old config-array /
  config-prop APIs are gone.

  - `SidebarNav` - sections/items are no longer a data prop; compose
    `SidebarNav.Section` / `SidebarNav.Item` / `SidebarNav.SubItem` as children.
  - `BottomNav` - an `items` array is now `BottomNav.Item` children.
  - `Stepper` - a `steps: string[]` prop is now `Stepper.Step` children (each
    taking its own `label`).
  - `Dialog` - `title` / `description` / `footer` / `showClose` props are gone.
    Compose `Dialog.Header` (`title` / `description` still live here, plus
    `children` for extra content or `Dialog.Close`), `Dialog.Body` and
    `Dialog.Footer`. Nothing renders a close button unless you place
    `<Dialog.Close />` yourself.
  - `TopBar` - `leading` / `actions` config props are now `TopBar.Leading` /
    `TopBar.Title` / `TopBar.Actions` children, each an independent optional
    slot.

  `Select` and `DateTimePicker` were evaluated for the same treatment (SS-225)
  and intentionally kept on their config-prop API (`options`, `times`) - see
  `AGENTS.md` for the reasoning.

  See each component's own JSDoc (or the showcase) for the full new shape.

## 0.24.0

### Minor Changes

- 93e57f0: New `ToastProvider` + `useToast()` - the toast _system_ on top of the
  presentational `Toast`. Wrap the app once in `<ToastProvider position=… max=…
duration=…>`; call `const { toast, dismiss } = useToast()` anywhere below it.

  - `toast('Link copied')` / `toast.success('Saved', { description })` /
    `toast.error(…)` / `toast.warning` / `toast.info` - each returns an id.
  - Portalled fixed viewport, all six `position`s (`top`/`bottom` × `left`/`center`/`right`),
    newest nearest the edge.
  - A countdown bar on each timed toast; it and the auto-dismiss timer pause
    together while the toast is hovered or focused. `duration` defaults to
    4000 ms; `duration: 0` keeps it until `dismiss(id)`.
  - Stack caps at `max` (default 3) - the oldest drops.
  - `dismiss()` with no id clears all. Error toasts announce as `role="alert"`.

  `Toast` gains an opt-in `progress={{ ms, paused }}` prop for that bar (the
  provider wires it). Adds the `sereno-toast-*` keyframes to
  `@sereno-ds/ui/styles.css`.

- e1f3d2f: New `Menu` - action menu / dropdown (SS-178). A `trigger` you supply plus a
  portalled panel, same mechanics as `Select`: `position: fixed` panel anchored to
  the trigger, flips up when there's no room, closes on outside pointerdown /
  `Escape` / selection, and returns focus to the trigger.

  - `items` - `{ label, icon?, onClick, disabled?, tone?: 'default' | 'danger', keepOpen? }`,
    `{ separator: true }`, `{ heading }`. `role="menu"` / `menuitem`, arrow-key
    roving (Home/End, disabled rows skipped), `Enter` / `Space` to activate.
  - `children` render function - a rich panel (notifications list, a form) instead
    of `items`; it receives `close` and the panel is a `role="dialog"`.
  - `header` - a block above the items (a name + email, a title).
  - `adornment` - overlaid on the trigger (a notification count, a status dot) in a
    `pointer-events: none` layer.
  - `align` (`start` / `end`), `width`, `disabled`, and a controlled
    `open` / `onOpenChange` pair.

- 40c9daf: `Stepper` no longer embeds pt-BR copy. The counter (was a hardcoded
  `Passo N de M`) now comes from `stepLabel?: (current, total) => ReactNode` -
  default `Step N of M` (English; the DS ships no localised text). Return `null`
  to drop the counter and show only the step label. Consumers in another language
  pass their own: `stepLabel={(c, t) => \`Passo \${c} de \${t}\`}`.
- aeacb5f: **`Dialog`** now portals to `<body>` and is fixed to the viewport, so it always
  covers the whole screen instead of being trapped inside the nearest scrolling or
  positioned ancestor. While open it locks page scroll, closes on `Escape`, and
  moves focus into the panel.

  New props: `size` (`sm` / `md` / `lg` / `xl` max-width), `dividers` (hairline
  rules with an independently scrolling body), `showClose` (header ✕),
  `dismissible` (set `false` to drop the scrim-click and Escape shortcuts for a
  choice the user must make explicitly), and `variant="fullscreen"`. `width` still
  works as an explicit override. No breaking changes.

  **`Select`** - the hand-rolled listbox is now used on every device (the native
  `<select>` fallback is gone). On a mouse it's an anchored dropdown - an in-place
  child glued to the field through scroll with no jitter, or portalled + fixed when
  inside a `Dialog` so the modal can't clip it. On touch it opens as a **bottom
  sheet** with finger-sized rows. Clicking the field `<label>` no longer opens the
  menu (only clicking the box, or the keyboard); the label still focuses the
  control.

### Patch Changes

- 93e57f0: `Alert` and `Toast` - the dismiss control is now a proper 28px icon button (a
  Lucide `X`, hover/focus states) instead of a bare `×` glyph with no hit area.

  Also adds dedicated behavioural tests for `Alert`, `Toast` and `Skeleton`
  (SS-61 / SS-62) - test files, not shipped.

- 15abfb6: `TopBar`: the subtitle now truncates with an ellipsis like the title instead of
  wrapping to multiple lines and blowing out the bar height on narrow screens.
  `subtitle` also accepts `React.ReactNode` now (not just `string`), so consumers
  can pass a `<time>` element or CSS-swapped responsive text.
- 72fd370: `Select` - the touch bottom sheet now locks page scroll while it's open (the
  page was still scrollable behind it), and the list uses `overscroll-behavior:
contain` so reaching its end doesn't scroll the page.

  `Dialog` - the header ✕ is larger and higher-contrast, and grows further on
  `variant="fullscreen"` (40px, on a faint chip) where it's the only way out.
