# Which sizes follow the density (`--scaling`) and the roundness (`--radius-factor`)

The two multipliers of the tokens (#191) only reach what is **built from them**: the space scale, the control heights, the bars and the
radii. A component that writes `padding: '5px 9px'` or `width: 28` in its inline style does not follow them. This is the audit of those
literal sizes (#196), what was decided for each, and the check that keeps it true.

## How it was done

A scanner (`scripts/fixed-sizes-lib.mjs`) reads the inline styles of every component in `packages/ui/src` and finds each literal pixel
size: `width`, `height`, `padding`, `margin`, `gap`, `top`, `left`, `fontSize`, `borderRadius`, ... with a number or a `Npx` in the
value. It found **212**. Then:

- **122 are benign by rule** (`isBenign`): a zero (`minWidth: 0`, `inset: 0`), a pill (`999px`), a hairline or an optical offset of up to
  3 pixels (`marginTop: 1`, `top: -3`), the 1 pixel box of a visually hidden element, the parking of a popup off screen to measure it.
- **62 followed the density and were converted** (below). Each is the same number of pixels at the default, so no reference image changed.
- **28 are decided to stay**, each with its reason, in `scripts/fixed-sizes-allowlist.json` (the source of truth; the groups are below).

## What follows the density (converted)

| What | Built as | Where |
|---|---|---|
| A control, tile or handle box | `calc(Npx * var(--scaling))` | the 40 px icon tile of `ActionCard`, the 28 px dismiss of `Alert` and `Toast`, the 52 px tile of `EmptyState`, the thumbs and the preview of `FileUpload` (36 and 96), the 26 px toggle of `SidebarNav` and the 26 px arrows of `Tabs`, the 38 and 48 px day cells and the 248 px grid of the calendar, the 272 px minimum of its popover |
| A row that is a control height | `var(--control-height-md)` | the row of `SidebarNav` items, the minimum of the `AvatarUpload` menu |
| A gap or a padding that is a step of the space scale | `var(--space-N)` | `Button` 8 px, `Table`, `BottomNav`, `FileUpload`, the calendar and its popover (4, 8, 12 px) |
| A gap or a padding that is not a step | `calc(Npx * var(--scaling))` | `Button` 6 and 10 px, the chips of `Tabs` and `SidebarNav` (6 px), the tooltip and the flyout of `SidebarNav` (5 and 9 px), the legend (6 px) |
| The distance between a field and its popup | `calc(100% + 6px * var(--scaling))` | `Select`, `Autocomplete`, the calendar, the date field |
| An optical offset tied to a scaled size | `calc(-Npx * var(--scaling))` | the dismiss of `Alert` and `Toast` (`-3px -5px`), the toggle of `SidebarNav` (`-13px`), the clear button of the date field |
| The header of the sidebar | `var(--sidenav-header-h, calc(56px * var(--scaling)))` | `SidebarNav` |

A vertical 1 or 2 pixel padding (the chips of `Tabs` and of `SidebarNav`) stays: it is a hairline, and a fraction of a pixel would blur it.

## What stays, and why

| Kind | Examples |
|---|---|
| A **graphic**, which is drawn at a size and not laid out | the dots (the badge of `BottomNav`, the active item of `SidebarNav`, the steps of `Stepper`, the days of the calendar), the bar of `StatCard`, the handle of the sheet, the arrow of a flyout, the loading spinner of `Autocomplete` |
| An **icon slot**, because icons do not scale (`--icon-*`) | the 20 px slot of a `SidebarNav` item, the 16 px of the flyout |
| A **content width**, because the text does not scale | the minimum of a menu row (160), the menu (240), the flyout (196 to 264), the toast (420), the text block of `EmptyState` (340) |

## What this does not reach

- **JavaScript positioning constants.** `Menu`, `Select` and `Autocomplete` compute where the popup goes with numbers in code (`GAP`,
  `GUTTER`, `PHONE_W`), not in a style. They do not follow `--scaling`; the visible gap between a field and its popup does (it is
  CSS), so this only matters for the room kept at the edge of the window. A follow-up if it is ever seen.
- **Text.** Text sizes are not scaled (#195), so a very small `--scaling` makes a control tight around its label.
- **Pixel sizes in `styles.css`.** The stylesheet has its own literals (the rings, the day band, the dots); they are graphics and hairlines
  of the kind above. The check below reads the components, not the stylesheet.

## The ratchet

`scripts/fixed-sizes.test.mjs` (in `npm run test:scripts`) runs the scanner over the components and fails on a literal size that is not
benign, not built from a token or from `var(--scaling)`, and not in the allow-list. So a new `width: 30` has to be written as
`calc(30px * var(--scaling))` or `var(--control-height-md)`, or, if it is a graphic, an icon slot or a content width, added to
`scripts/fixed-sizes-allowlist.json` with the reason. An entry that no longer matches anything fails too, so the list cannot rot.

## Looking at the extremes

At the default nothing moves (the whole browser suite passes against the same references). At the extremes a person looked at the
pages of the components that changed at `--scaling` of `0.9` and `1.1`, and at `--radius-factor` of `0` and `1.5` (screenshots in the pull
request of #196).
