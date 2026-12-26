# Testing

Two layers, for two different kinds of mistake:

| Layer | Catches | Tool | Runs where |
|---|---|---|---|
| **Behavior tests** | a component that does the wrong thing: a click that does nothing, a key that does not move the focus, a state that does not change, a missing label | Vitest, Testing Library, user-event, jest-axe (in jsdom) | `npm test`, in CI |
| **Visual regression tests** | a component that **looks** different: one pixel of colour, spacing, border, font, shadow, in any theme, at phone width, on hover, pressed, on focus, when it opens | Playwright, in a pinned Docker image | `npm run test:visual`, in CI |

Three more checks run in the same Playwright command and keep **no reference images**: the `forced` project (Windows High Contrast,
#135), the `axe-light` / `axe-dark` projects (accessibility in the real browser, #142) and the `layout` project (where things are
on the docs shell, #175), described below.

They do not replace each other. jsdom has no layout, no `:hover`, no `:focus-visible` and no real theme, so a
behavior test passes while a padding changes by 2 px; and a screenshot cannot tell that a click handler is wired
to the wrong thing.

## Behavior tests

```bash
npm test                              # every workspace (turbo run test)
npm run test -w @sereno-ds/ui         # only the components
npm run test:watch -w @sereno-ds/ui   # re-runs on save
```

- **Where:** next to each component, `packages/ui/src/<category>/<Component>.test.tsx` (the component's own
  behavior), plus `packages/ui/src/_internal/*.test.ts(x)` for the shared hooks and helpers. The demo app has its
  own in `apps/demo`.
- **Setup:** `packages/ui/vitest.config.ts` (jsdom, globals), `packages/ui/src/test/setup.ts`.
- **The smoke test** (`packages/ui/src/test/components.smoke.test.tsx`) renders **every** exported component once
  from the `CASES` map, checks it is exported, runs an interaction, and runs **jest-axe** (accessibility) on it.
  **A new component adds its case there**: one line buys three checks.
- **How to write one:** query like a person does (`getByRole`, `getByLabelText`), drive it with `user-event` (or
  `fireEvent` for an event `user-event` does not model), assert what a person would see or hear
  (text, `aria-*`, focus), not how it is built.
- **What jsdom cannot test** goes to the visual layer below: anything about layout, `:hover`, `:focus-visible`,
  the theme, a media query, or how something is drawn.

## Visual regression tests (pixel by pixel)

**No pixel may differ in a way a person could see**: the test allows `maxDiffPixels: 0` (not a single pixel over
the limit) and the per-pixel limit is the rounding noise described in [The one tolerance](#the-one-tolerance).
When the change is on purpose (a new feature, a design decision), a person looks at the new pixels on screen,
approves them, and the reference images are updated and committed with the change that caused them.

### What it checks

It opens the **static build of the docs** (`apps/docs/out`) and screenshots the live demo of **every example of
every component** (the list comes from the catalog, `apps/docs/src/design-system/catalog`, so a new component or
example is picked up with no test code):

| Project | Viewport | What |
|---|---|---|
| `light` | 1280 px wide, light theme | the default state of every example, **plus** a hover image and a keyboard-focus image of each interactive element (up to 6 per example), a **pressed** image of the first 3 buttons (mouse button held down), **plus** what each trigger opens (a list, a menu, a calendar, a dialog, a toast; up to 3 per example) |
| `dark` | 1280 px wide, dark theme | the default state of every example |
| `mobile` | 375 px wide, light theme | the default state of every example |

The images are in `apps/docs/e2e/__screenshots__/<project>/<component>--<example>[--hover-N|--focus-N|--open-N].png`.
Open any of them to see exactly what is guarded.

**The `forced` project is not a pixel test** (#135, `e2e/forced-colors.spec.ts`). It runs the same component pages with
`forcedColors: 'active'`, which is what Windows High Contrast does: the browser swaps every authored colour for a system
one and drops every `box-shadow`. For each example it focuses the first interactive elements from the keyboard and
fails if one has no visible focus indicator (an `outline` on the element, or on the field frame around a text box). It
keeps no reference images, so there is nothing to update; a new component whose focus ring is only a shadow fails it at
once, and the fix is a rule in the `@media (forced-colors: active)` block of `packages/ui/src/styles.css`. A second test
per page (#141) checks the states: every element that says it is current, selected, checked or pressed must look
different from an unmarked sibling of the same kind (fill, edges, underline, a mark after it; the text colour and the
weight do not count; a fill the same colour as the page counts as no fill; a check mark inside does count), so a state told only by a
fill or a shadow fails. The same test checks the marks of a calendar (#157): the dot under a day and the swatches of `CalendarLegend` are plain fills or a
shadow, so each must still be drawn (a fill that is not the page colour, or a border), and two tones in one example must not look alike
(the colour is gone, so each tone is a shape). A third test per page does the same inside what a trigger opens (a list, a menu, a calendar): it
clicks each trigger, moves the cursor with the arrow key, and checks the active option or menu item (named by
`aria-activedescendant`, or `data-active`), the selected one and the picked or current day. Run it with
`bash scripts/visual.sh --project=forced`.

**The `axe-light` and `axe-dark` projects are accessibility tests in the real browser** (#142, `e2e/a11y.spec.ts`). `jest-axe` runs
in jsdom, which has no colours and no layout, so it cannot see a contrast problem; these projects run
[axe](https://github.com/dequelabs/axe-core) on every docs page in the light and the dark theme and fail on any violation of
WCAG 2.x A and AA (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`). They scan the demos (`[data-example-preview]`) and what each
demo's triggers open (a list, a menu, a calendar, a dialog), **and the docs shell** around them (the header, the version chip, the
sidebar; the home page, the overview and the Tokens page are scanned whole, with no baseline: #189), about two minutes for the whole site. They
keep no reference images; what they keep is a **baseline**, `apps/docs/e2e/a11y-baseline.json`, the violations that already
exist, so the job was green on day one:

- a violation that is **not** in the baseline fails the test. The message names the rule, the element and the link to the
  rule, and prints the entry to paste if you decide to accept it for now (fixing it is the better answer);
- an entry that axe **no longer finds** fails it too: it was fixed, so delete the entry (or take the theme out of its `schemes`);
- every entry has a `reason` (what is wrong and what the fix is) or an `issue` number, and the last test of the file checks it.

An entry is a page (`<category>/<slug>`), the themes, the rule id and the CSS selector axe reports. The selectors of the docs
examples are positional (`:nth-child`), so adding an example above an entry can rename it: update the baseline in the same PR.
The baseline is empty since #156 fixed the last of the violations it started with, so axe now fails on any violation at all:
fix it, and only if that cannot be done in the same PR open an issue and baseline the entry with its `issue` number.
The same file has one test that axe cannot be: the **dismiss "x" of `Alert` and `Toast`** must be at least 3:1 on every tone (WCAG 1.4.11,
non-text contrast), because axe does not measure icons (#176). It copies the real button into a box painted with each tone's colours and
reads the computed opacity and colours, so it fails if the opacity of `.sereno-dismiss` is lowered again; it runs in both themes.
Run it with `bash scripts/visual.sh --project=axe-light --project=axe-dark` (add `-g core/button` for one page).

**The `layout` project checks where things are, not how they look** (#175, #218, `e2e/sidebar-pinned.spec.ts`). It reads positions in the
real browser, so it has no reference images. The docs sidebar (and the mobile drawer) has its search in its own row above the list: the row is as
wide as the nav's inside and the list's scroll area starts exactly where it ends, at browser zooms from 80 to 150 per cent (which put every box on
fractional pixels, as a retina screen does); nothing of the list is painted over the row while the list is scrolled to several offsets, whole and
fractional; the search is not inside the scroll area and nothing there is `position: sticky`; and at rest the field and the first item are where they
should be. The old sticky field passed the first checks of #175 and still let a hairline of the list through and trembled on a real screen: that
is why the structure is tested, not only what is on screen. Run it with `bash scripts/visual.sh --project=layout`.

The same project runs `e2e/token-multipliers.spec.ts` (#191): the radius and spacing multipliers of the tokens, set on `:root`, move what the
components draw, and set on a wrapper they do not (the documented gotcha). The CSS side is `scripts/token-multipliers.test.mjs`
(`npm run test:scripts`), which reads the token files, so a token added later cannot forget its multiplier.

And `e2e/shell-scroll.spec.ts` (#226): on the fixed shell the document must not scroll, only the main column does, or the browser draws a second scrollbar on
every page. It reads `scrollHeight` against `clientHeight` of the document on **every page of the docs** (the catalog's pages are read from the catalog, like
`a11y.spec.ts`, so a component added later is covered with no edit), and lists any box outside a scroller that reaches below the window (what grows
the document), so a failure names the culprit. The one it found was the two hidden `aria-live` regions of the `ToastProvider`.

And `e2e/list-row-radius.spec.ts` (#224): a row inside a rounded list (the Select's and the Autocomplete's options, the Menu's items) has the radius of the
list, which is the field's, as far as half its own height (a pill, past which the browser clips the radius); where the row is a pill the list must be
concentric with it (its radius is the row's plus the inset). It opens each list at `--radius-factor` 0, 0.6, 1, 1.5 and 3 and reads the first and the last
row (the list scrolled to each end) against the corners of the surface. A fixed radius for the row fails at 1 and 3 (and the concentric corner left it
almost square at 0.6); a list that stays 30px round at Full fails the second check.

And `e2e/overview-cards.spec.ts`: the cards of the overview (`/design-system/`) are links, so on hover and on keyboard focus a card rises 2px, its shadow grows
and its border takes a touch of the brand colour (`.ds-overview-card` in `globals.css`); under `prefers-reduced-motion: reduce` it does not move but the shadow and
the border still answer. It reads computed styles, and also that every card keeps its border and shadow at rest (they live in the class, not in the inline style).

**Nested rounded corners are checked, not photographed** (#221, `e2e/nested-radius.spec.ts`, runs in the `light` project only, it reads computed styles and
positions). Whatever fills the corner of a bordered, rounded box without clipping must have the box's inner radius, the radius minus the border width:
rounder, and a sliver of the box shows between it and the border (a thin white edge); squarer, and it pokes out over the border. The test scans every
component page at rest, and what each trigger on it opens (a list, a menu, a dialog, a drawer), and the overview and tokens pages, plus three pages at
`--radius-factor` 0, 0.5 and 3. It found one case, in the docs' own example card, on all 39 pages, and none in a component. What it does not see: a
state a trigger does not open (a hover, a focus, a validation message), and corners drawn by a shadow or an `outline` instead of a border.

The tests live in `apps/docs/e2e/visual.spec.ts` and the settings in `apps/docs/playwright.config.ts`. The demos
are marked with `data-example-preview` (`apps/docs/src/design-system/ExampleSection.tsx`), which is what the tests
photograph.

### Why Docker, and why arm64

Pixel-exact only works if the references and the comparison are made in **the same environment**: the font
smoothing, the Chromium build and even the CPU architecture change the anti-aliasing by a colour level. So both
happen in the **pinned Playwright image** (`mcr.microsoft.com/playwright:v1.65.1-noble`):

- locally, `scripts/visual.sh` runs it with `docker run`, in a container named `sereno-ds-visual-tests` (so you find it in
  Docker Desktop; it is removed when the run ends, and a second run at the same time is refused);
- in CI, the `visual` job of `.github/workflows/ci.yml` runs the same image as a job container, on an **arm64**
  runner (`ubuntu-24.04-arm`) so the architecture is the same as the Docker of an Apple Silicon Mac.

Consequences you should know about:

- **Docker has to be running** to run these tests on your machine (everything else in the repo works without it).
  The image is about 3.6 GB and is pulled on the first run.
- The script forces `--platform linux/arm64`. On an Apple Silicon Mac that is native; on an Intel machine it runs
  emulated (slow, but the same pixels). A reference made with an x86 image would **not** match the arm64 CI.
- **The image tag, `@playwright/test` in `apps/docs/package.json` and the CI image must move together.** Upgrading
  Playwright changes the Chromium, so every reference is regenerated and reviewed in that PR.

### Commands

```bash
npm run test:visual            # build the docs and the demo, compare with the references (what CI does)
npm run test:visual:update     # build both, REWRITE the references (only after a person approved the pixels)
```

Both run `npm run build:docs` and `npm run build:demo` first: the tests read `apps/docs/out`, and the test of the 404 page also serves
`apps/demo/out`. To run a part of it while working,
use the script directly (arguments go to Playwright) after a build:

```bash
npm run build:docs && npm run build:demo
bash scripts/visual.sh --project=light -g "forms/select"            # one component page
bash scripts/visual.sh --project=light --update-snapshots -g "core/button"
```

### When a test fails

1. **See what changed.** Locally: `apps/docs/e2e-report/index.html` (open it in a browser) and
   `apps/docs/test-results/<test>/<image>-{expected,actual,diff}.png`. In CI: the **`visual-differences`**
   artifact of the failed run holds the same folders.
2. **Decide.** Is the difference what the change was supposed to do?
   - **No:** it is a regression. Fix the code. Do not touch the references.
   - **Yes (a feature, a design decision):** look at it **on screen** (`npm run dev`, the component's docs
     page) and have it approved by the person who owns the design. Only then:
3. **Update the references:** `npm run test:visual:update`, review the changed images in the PR (they are collapsed
   by default in GitHub's diff, `.gitattributes` marks them as generated; open the files you care about), and
   commit them **in the same PR** as the change.

Never update the references just to make a red build green.

A consequence worth knowing: **adding an example to a page adds its own pictures and changes none of the
others.** If a PR that only adds an example makes older pictures fail, something is leaking between examples and
that is a bug in the test, not a reason to refresh them.

### Adding a component or an example

Add it to the docs catalog and write its demo as you always do (see `AGENTS.md`). The tests find it, and `npm run test:visual:update` creates its images. Review them: a demo that
looks wrong should be fixed before its picture becomes the reference.

### The packages as a consumer uses them (React 18 and 19)

`@sereno-ds/ui` declares `react >=18` and `react-dom >=18` as peers. The suites above run on React 19, so on their own they say
nothing about 18 (#183). `npm run check:consumer` (needs `npm run build` first and the network) is the check: it packs the two
packages, installs the tarballs in a fresh folder with React 18 and again with React 19, and for each:

1. the installed package exports exactly the names the build does (no file of the tarball lost) and the entry points resolve;
2. `tsc --noEmit` on a file that uses the components, with `skipLibCheck: false` and the `@types/react` of that major, so a
   declaration that only compiles on one of them fails;
3. the smoke suite of the package (every component rendered, plus axe) runs against the **installed** package;
4. `vite build` of a tiny app that imports the package, the two stylesheets and the tokens.

Then, once, the whole unit suite of `packages/ui` runs on React 18 in an isolated copy with a real install (an alias to a second
copy of React does not work: the two are mixed and React fails with "an element from an older version"). Shown to fail, each with a
throwaway change: a tarball that loses files (4 checks fail), a React 19 only hook in a component (the 18 smoke suite and the unit
suite fail, the 19 passes) and a React 19 only type in a prop (the 18 type-check fails). `--react 18` limits it to one major,
`--skip-unit` leaves the unit suite out, `--keep` leaves the folder to look at; about 35 seconds. It is the `consumer` job of
`ci.yml`. Its pure parts have tests in `scripts/consumer-lib.test.mjs` (`npm run test:scripts`).

### How the pixels are kept stable

A visual test that fails at random is worse than none, so the suite is built to be deterministic, and each of these
rules was needed:

- **Nothing scrolls.** The docs scroll inside a panel, and a scroll offset with a fractional part moves every
  element by a fraction of a pixel, which changed the anti-aliasing of rounded corners by one colour level between
  two runs of the same code. The window is made as tall as the page (plus the room `pin()` needs, see below), so every
  element keeps the position the layout gave it.
- **What opens is photographed at a fixed place of a fixed window.** A popup (a list, a menu, a calendar, a dialog) is
  drawn by the browser in its own layer, and the pixels of a thin icon in it (the check of a list, the arrow of a
  calendar, the X of a dialog) depend, by a colour level or two, on the absolute position where it is drawn. In a
  window as tall as the page that position is "everything above the demo", so adding an example anywhere above
  changed pictures of other examples by a few pixels. Measured on the menu, select, date-picker and autocomplete
  pages by pushing the demo down by 1 to 777 px: up to a thousand pixels over the limit; found first by running the
  suite on a PR that adds an example to the Dialog page (the X of two older dialogs). So for these pictures the window
  is always 1000 px tall (`OPEN_WINDOW_HEIGHT`) and the demo is scrolled to 100 px from its top (`placeInWindow()`), and
  the pictures became identical to the bit whatever the page has above or below. A side effect: a dialog taller than the
  window is photographed as a person would see it, limited to the window, with its body scrolling inside.
- **Only that example is in the picture.** A popup covers what is next to its demo: the docs' sidebar (it lists every
  component), the header (it says the version) and the examples before and after (they change when one is added or
  edited). `placeInWindow()` hides all of the docs but the example's own section, so a picture changes when the
  component or its demo changes, and not when something else of the docs does.
- **Each example is pinned to a whole pixel, and to a place in the tiles.** An example sits at a fractional position that is
  the sum of the heights of everything above it on the page, so adding an example above it (or changing one by half a pixel)
  would move every picture below by half a pixel and fail them, though their components did not change. Before each picture
  the section is nudged by that fraction (`pin()` in the spec). (Found by running the suite on a PR that adds an example to
  the Dialog page.) A whole pixel is not enough (#177): the browser paints the page in tiles, and in the pinned image the
  pixels of a thin icon or of the edge of a rounded corner depend, by one to a few colour levels, on where the demo falls in
  its tile. The same demo at two whole-pixel tops gives two pictures, and the pictures repeat every 254 px (the tile is 256 px
  with a pixel of border on each side; measured on the SidebarNav demos: a top of 489 and a top of 743 give the same image to
  the bit, 490 and 744 too). So an edit of the text above a demo, a line more or a row more, moved it by a whole number of
  pixels that is not a multiple of 254 and a thin icon came out a few levels different: one pixel over the limit on the
  SidebarNav page, a flake on CI. `pin()` therefore also moves the demo down, by at most 253 px (a margin on its section), to
  where its top is a multiple of 254 (`TILE_PERIOD`), and the window is made `TILE_PERIOD` taller per example to leave room
  for it. A picture now depends on its example and on nothing else, however much is above it. Checked by putting a 37.4 px spacer
  (a fraction of a pixel, and not a multiple of 254) above every demo of every page: all 114 pixel tests pass against the same
  references. To repeat the check, put `<div aria-hidden style={{ height: 37.4 }} />` after the `<header>` of
  `ComponentView.tsx`, rebuild the docs, run the three pixel projects, and take the line out again.
  (Tried and rejected: photographing the demo as `position: fixed` at a fixed place of the window. It would be the same
  picture wherever the page is, but a fixed layer is painted with grey-scale text anti-aliasing instead of the sub-pixel one
  of the page, which changes the text of every picture of the suite.)
- **A demo with a layer of its own is photographed alone** (#180). The BottomNav and the TopBar (a `backdrop-filter`, and the TopBar is
  `position: sticky`) and the Table (a region that scrolls, with a sticky header) are painted by the browser in layers of their own,
  and the text inside such a layer came out one pixel up or down depending on what was above the demo and on the other demos of the
  page, though every box was at the same place (found with the spacer above: 9 of 114 pixel tests failed, and they already failed
  before the tile alignment). For the pages in `ALONE` (`bottom-nav`, `top-bar`, `table`) each example is photographed with the
  title, the other examples and the rest of the page taken out of the layout (`isolate()`), the list of examples on a whole pixel too
  (its fraction is what flips the text), and the window cut down to the page that is left (a window as tall as the whole page made the
  phone Table pictures differ from one run to the next). It is one pixel of text in 32 reference images, and nothing above or below
  the demo can change it. A new page with a sticky or backdrop-filter demo should be added to `ALONE`.
- **A dialog is photographed on a plain background.** It opens over whatever the page has at that spot, which changes
  with every edit of the page; the rest of the page is hidden (`hidePageBehind()`) so the dialog is the only thing in
  the picture. (A full-screen dialog is the whole window.) The toast of the docs lives inside its demo, so it is
  photographed with it.
- **Hover, pressed and focus pictures wait 250 ms**, for what is driven by a timer and not by a transition: a
  tooltip that appears after a delay (the sidebar's labels) or a flyout that closes after one.
- **The clock is frozen** (`2026-06-15`), because the calendars mark "today".
- **Transitions and animations are off in the page** (an injected stylesheet, `SETTLED` in the spec), not only at
  the moment of the picture. Playwright's `animations: 'disabled'` finishes animations when the picture is taken,
  but a CSS transition still running at that moment (the longest in the system is 340 to 420 ms, and every hover
  starts one) was caught part of the way on some runs: a thin icon one or two colour levels off, never the same
  one twice. With no transitions there is no "part of the way". Text selection and the caret are off too (pressing
  a card and letting go elsewhere would otherwise select its text).
- **The fonts are loaded** before the first picture (`document.fonts.ready`; the fonts are local files, see
  `fonts/README.md`) and the page is hydrated.
- **One image, one fresh page** for what opens something: after each opening the page is reloaded, so nothing is
  left open or scrolled for the next picture.
- **The input mode is reset.** After a keyboard-focus picture the browser is left thinking the last input was the
  keyboard, and then the next thing a click focuses may or may not show its focus ring. This was a real flaky
  image (found by opening the same menu with and without a keyboard focus before it: two different pictures, one
  of them chosen at random). Now a click on the demo's inert padding gives the mouse mode back, and the pointer is
  taken away from what a click just opened before it is photographed.
- **Every opening starts on a freshly loaded page**, with nothing focused, hovered or scrolled by what came before.
- **No retries** (`retries: 0`): a retry would hide a flaky pixel instead of showing it.
- A disabled trigger opens nothing, so it gets no hover, focus or open image (its default image already shows it).

#### The one tolerance

`threshold: 0.01` is the only thing that is not bit-exact, and it is there on purpose. Even with everything above,
about 0.3% of the images (the edge of a rounded corner, the last column of a crop) came out **one colour level**
apart between two runs of the same code, in the same image, on the same machine: an element that sits on a half
pixel can be drawn with a coverage that differs by 1/64 of a pixel of layout. Nobody can see that, and it made the
suite fail at random, which teaches people to ignore a red build.

`0.01` is Playwright's per-pixel colour-distance limit (the YIQ formula of `pixelmatch`). In practice a pixel passes
if it moved by up to about **2 or 3 levels (of 255) in green, 4 in red and 7 in blue**, which are the rounding
differences, and fails from there on, whichever way the colour moved. A different colour token, a 1 px shift of an
edge, a changed border, shadow, font or radius all move pixels by far more than that and fail. `maxDiffPixels: 0`
stays: not one pixel may be over the limit.

The suite was checked for stability by running the comparison several times in a row on unchanged code (see the
PR), and for sensitivity by breaking a colour, a spacing, a border and a hover colour on purpose and watching the
right images fail.

### What it does not cover

- **How a page behaves in a short window.** Pages are shot in a window as tall as the page (that is what makes them
  stable), so a list that has to scroll because there is no room, or a popup that flips upward near the bottom edge,
  are checked by hand or by behavior tests, not by these pictures. (What opens is shot in a 1000 px window, which
  does cover a dialog that is taller than the window.)
- **Animations in motion.** Hover, pressed, focus and open are covered, each as a settled state; the frames of
  an animation or a transition are not (they are turned off on purpose).
- **Browsers other than Chromium.** Safari and Firefox rendering is checked by hand (the iPhone, on the docs).
- **Real content of an app.** These are the DS demos; a product screen built on the DS is the app's to test.

### Size and time

**1289 reference images, 9.0 MB** in the repository (light 971, dark 159, mobile 159), all PNGs; `.gitattributes` marks
them as generated so GitHub collapses them in a PR's diff. A full run is about 5 minutes with 4 browsers in
parallel (111 tests: one per component page, in each of the 3 projects); a single component page takes a few
seconds. Each reference is small (a demo, or a button with a margin around it), so a change to one component
rewrites only its own pictures.
