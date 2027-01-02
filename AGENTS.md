<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes - APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` - verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Sereno DS - project instructions

For any coding agent working in this repo (Claude, Gemini, Codex, Cursor, …) -
`CLAUDE.md` at the repo root is just `@AGENTS.md`, so this file is the single
source of truth regardless of which agent reads it.

Sereno DS is a token-driven React component library (`@sereno-ds/ui` +
`@sereno-ds/tokens`) for the Sereno scheduling/booking platform - 30
primitives as inline styles reading CSS custom properties, no UI base
library, native light/dark theming. This file is the short orientation:
layout, unbreakable rules, versioning, board flow. For the full per-component
reference - every prop, every example, every do/don't - see
[`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) (SS-102), generated from
`apps/docs/src/design-system/catalog.ts` via `npm run gen:component-docs` -
edit the catalog, not the generated file, and re-run after.

**Where a component's documentation lives (SS-574): one file per component.** Its
props, guidelines and example snippets are `apps/docs/src/design-system/catalog/<slug>.ts`
(an object of type `ComponentMeta`), and its live demos are
`apps/docs/src/design-system/demos/<slug>.tsx` (the functions plus a `Record` keyed by
the example `id`). `catalog.ts` and `demos.tsx` are only the indexes: a new component
adds its two files and one line in each index (the order of `COMPONENTS` is the order
of the sidebar). A demo helper used by more than one component goes in
`demos/_shared.tsx`; the `R` row helper and `SEMANTIC_TONES` for the catalogue are in
`catalog/_shared.ts`.

**The prop tables cannot drift from the types (#137).** `npm run check:props-docs` (CI, in
the first job) reads the exported `*Props` types of `@sereno-ds/ui` with the TypeScript
compiler API and fails when a prop a component declares has no row in its catalogue file, or
a row documents a prop the component no longer has (a rename is both). A row may name several
props (`label / hint / error / required`) or a sub-component's (`SidebarNav.Item · value`), which
are documented under the parent. A prop that should not have a row (a `children`, a prop only
the parent sets) goes in `scripts/props-docs-allowlist.json` **with its reason**, and an entry
that excuses nothing any more fails too. It checks that each prop is *there*: the type, default
and description columns are still written, and reviewed, by hand.

**Where the work is tracked.** On GitHub: issues in this repository plus the
[Sereno DS project](https://github.com/users/GabrielGomesBarbosa/projects/5) (see
[Board flow](#board-flow-required)). Everything before that lived in Jira (project
SS) and stays there as the archive: **`SS-<n>` in a comment, a doc or an old commit is
a Jira card, `#<n>` is a GitHub issue or PR.** The early scope is in the cards **SS-39**
(the DS and the demo) and Epic **SS-153** (the publishable package); read the relevant
issue, or the old card, before any large change. Nothing was migrated, and nothing new
is created in Jira for the DS.

## Monorepo layout

npm workspaces + Turborepo. Four workspaces:

| Path | Name | What |
|---|---|---|
| `packages/tokens` | `@sereno-ds/tokens` | the token CSS (`*.css` + a `tokens.css` barrel) |
| `packages/ui` | `@sereno-ds/ui` | the 44 primitives + `src/styles.css` + `_internal/` + `theme/` (`ThemeProvider` / `ThemeToggle`) |
| `apps/docs` | `docs` | the `/design-system` showcase (Next 16, `output: 'export'`) |
| `apps/demo` | `demo` | landing at `/` + `/agendar/[slug]` + `/dashboard/[[...slug]]` + `/onboarding` + `src/screens/` + `src/domain/` (product cards on `@sereno-ds/ui`) + `src/lib/mock.ts` |

- Apps import from `@sereno-ds/ui` / `@sereno-ds/tokens` (workspace symlink +
  `transpilePackages: ['@sereno-ds/ui']` - the package is TS source until it's built
  in SS-156). **There is no `@/components` alias** - each app keeps only its own
  (`@/design-system/*` in docs; `@/screens/*` / `@/lib/*` in demo).
- Each app's `app/globals.css` `@import`s `@sereno-ds/tokens/tokens.css` then
  `@sereno-ds/ui/styles.css`, then only its own shell rules (`.ds-*` / `.cv-*` in
  docs; `.dash-*` / `.onb-*` / `.booking-*` in demo).
- `turbo run build | lint | typecheck | dev` from the root. Dev ports are pinned:
  docs `:3001`, demo `:3002` (`-p` in each `package.json`, `.claude/launch.json`
  `autoPort: false`) - `:3000` is left free for the real product app
  (`schedule-system`). The docs landing links to the demo via `NEXT_PUBLIC_DEMO_URL`
  (fallback `http://localhost:3002`).
- Brand raster assets are committed PNGs. `apps/demo/app/opengraph-image.png` and the
  `app/apple-icon.png` of both apps are regenerated by `npm run gen:brand-images`
  (`scripts/generate-brand-images.mjs`). Favicon is `app/icon.svg`. The drop mark
  itself lives in `@sereno-ds/ui`'s `Brand`.
- **The Design System banner is generated, never drawn by hand** (SS: it said "30" for months
  after the library had 37). `apps/docs/app/opengraph-image.png` is the README banner and
  the link-share card of the docs site; `npm run gen:banner` (Docker, the same Playwright
  image as the pixel tests) makes it from the catalogue and the real components
  (`scripts/banner/build-banner.tsx` writes the page: real cards on the real tokens and fonts,
  in the look of the docs home, the number is `COMPONENTS.length`; `render.mjs` photographs it) and writes the alt
  text next to it. `npm run check:banner` runs in CI and fails when the number in that alt
  text differs from the catalogue: **adding a component means running `gen:banner` and
  committing the two files.** Change the look in `build-banner.tsx`, not in an image editor.
- `apps/demo`'s `/dashboard` is an optional catch-all route
  (`app/dashboard/[[...slug]]/page.tsx`) - the active view comes from
  `usePathname()`, not `useState`, so deep-links and F5 land on the right screen.
  `SIDEBAR_SECTIONS` + the `value` ⇄ path helpers live in
  `apps/demo/src/lib/dashboardNav.tsx` (a plain module, no `'use client'`, so the
  server-side `page.tsx` can read them for `generateStaticParams` without
  importing the client component that renders them). `Dashboard.tsx` itself is a
  folder (`apps/demo/src/screens/Dashboard/`) - one file per view/concern, same
  shape as `domain/`.

## Board flow (required)

Work lives in GitHub **issues** of this repository, shown on the **Sereno DS** project
board (https://github.com/users/GabrielGomesBarbosa/projects/5; every new issue of the
repo is added to it automatically, in `To Do`). The issue is the work; the board is the
view of it. Sub-issues are GitHub's own (an issue's *Sub-issues* section); a parent and
its sub-issues are each a card.

**One thing at a time (for the AI agent).** Work on one issue, finish your part of it (it
reaches `To Test`), and only then start the next. Do not juggle several: interleaved work
is how two changes end up tangled in the same files, the same branch and the same review,
and how the human loses track of what is going on. So **the `In Progress` column holds
exactly one parent issue at a time**, and you do not start a second line of work in your
head while the first is open. Waiting for the human on `To Test` does not count: that
issue has left `In Progress`, so you may pick the next one.

The single exception is two things that are **totally distinct**: a different area, no
shared files, no dependency between them, nothing that would confuse a review. Then you
may start the second one, but say so to the human first, and move it with `--force`
(below). When in doubt, they are not distinct: finish one, then the other. The rule is per
person or agent, so if more developers join, each one has their own.

The board's `Status` field has seven values, in this order: `Backlog` → `To Do` →
`In Progress` → `In Review` → `To Test` → `Testing` → `Done`. `Backlog` holds planned work
that is not for now (the mobile library, for example): the AI does not pick from it, and
the human moves a card to `To Do` when its time comes.

**Who moves what** - the human touches exactly one transition, `To Test →
Testing`. Every other move on the board is the AI's:

| Transition | Owner |
| --- | --- |
| `To Do → In Progress` | AI |
| `In Progress → In Review` | AI |
| `In Review` - review the PR(s), post the self-review, decide pass/fail | **AI** |
| `In Review → In Progress` (found something) / `In Review → To Test` (clean) | AI |
| `To Test → Testing` | **human** (the only one) |
| `Testing → Done` (after the human says it passed) / `Testing → In Progress` (failed) | AI |

`In Review` is **not** a hand-off - the human does nothing there. The AI owns
the code review of its own PR: read the whole diff, run the checks, post real
findings as PR comments, fix or clear each one. The issue only leaves `In
Review` when the AI is satisfied. The human's turn starts at `To Test`.

1. **AI picks an issue from `To Do`.** First check it is fully clear
   (scope, acceptance criteria, decisions). If anything is ambiguous, ask the
   human before moving it. Then move it to **`In Progress`** (only if that
   column is empty; `npm run board` refuses otherwise).
2. **AI does the work** - one branch off `main`
   (`feat|fix|chore|docs|refactor/<issue>-<slug>`, where `<issue>` is the GitHub issue
   number: `feat/135-forced-colors-focus`), one or more PRs. Only the
   **parent** competes for the single `In Progress` slot; its **sub-issues are
   the checklist**. As the AI starts a sub-issue's chunk it moves **that
   sub-issue** to `In Progress` (several sub-issues of the one active parent may
   sit in `In Progress` together - that's fine), and to **`Done`** when the
   chunk lands. So at any moment the board shows which sub-issues are finished,
   which is being worked, and which remain. `npm run lint && npm run test &&
   npm run build` (all proxy `turbo run …`) green first. Never push or merge
   straight to `main`.
3. **AI moves the parent to `In Review` - and `In Review` is the AI's job, not
   a hand-off.** The human does nothing here. The AI does a real self
   code-review of every open PR for it: read the entire diff, confirm the
   checks are green, post findings as PR comments, don't rubber-stamp.
   - Found something worth fixing → move the parent back to **`In Progress`**
     (and re-open whatever sub-issue the fix belongs to), fix, repeat.
   - Clean → move the parent to **`To Test`** - **only once every sub-issue is
     already `Done`.** The human must never be handed a parent whose sub-work
     isn't finished, or whose PR hasn't been self-reviewed.
4. **The human drags `To Test` → `Testing`** (their only move on the board) and
   tests locally.
   - Pass → the human tells the AI, naming the parent (e.g. "#135 está
     certo"). The AI **squash-merges** the PR(s) and moves the **parent** to
     **`Done`** (the sub-issues are already there).
   - Fail → the AI moves the parent back to **`In Progress`** (re-opening the
     affected sub-issue); same loop.
5. **A parent reaches `Done` only when every sub-issue is `Done`** - which, by
   step 3, is already true before it ever enters `To Test`. The AI never drags
   a parent to `Done` on its own initiative - only after the human's pass on
   `Testing`.

Also: every change starts from a GitHub issue - no issue, no work. An ad-hoc tweak
asked for in chat → ask whether to create an issue before touching code. Issues are
written in English (the repository is public).

**PRs.** The title is a conventional commit with its scope and **no issue id**
(`refactor(ui): …`): GitHub appends the PR number when it squash-merges. The body says
what it contains and how to test, notes which workspace(s) it touches, and links the
work with **`Refs #<issue>`** - never `Closes`, because a merge is not the human's pass
and the issue must not close on its own. The same goes for a commit body, and a
changeset names the issue as `(#<issue>)`.

**The project's own workflows** (the board's *Workflows* menu): `Auto-add to project`
and `Item added to project` (sets `To Do`) stay on, and so does `Auto-close issue` (an
issue that reaches `Done` is closed). **`Pull request merged` stays off**, so that a
merge does not move a card to `Done` by itself. The GitHub API cannot change these, only
the web UI can.

**Moving a card from the terminal** (`gh` logged in, with the `project` scope). The script
`scripts/board.mjs` keeps the one-at-a-time rule, with its own tests (`npm run test:scripts`,
also run in CI):

```bash
npm run board -- status                            # the board, by Status
npm run board -- move 135 "In Progress"            # refuses a second parent issue there
npm run board -- move 135 "To Test"                # any other column moves freely
npm run board -- move 136 "In Progress" --force    # only for totally distinct work, after telling the human
npm run board -- move 135 "To Test" --dry-run      # says what it would do, changes nothing
```

A sub-issue may enter `In Progress` only while its parent is there; the parent itself
follows the rule above.

## Versioning & releases

**One version.** It lives in `packages/ui/package.json` + `packages/tokens/package.json`
(lockstep - always equal, `fixed` in `.changeset/config.json`). That number is
what publishes to npm **and** what the `/design-system` header shows
(`apps/docs/src/design-system/version.ts` just re-reads `@sereno-ds/ui/package.json`
 - never hand-edit a version anywhere). Like MUI: the version in the docs *is* the
package version.

- **Bump only via Changesets, only for a `packages/**` change.** A PR that
  touches a component / token / the barrel runs `npm run changeset`: pick
  `@sereno-ds/ui` (tokens rides along), `patch` = fix/tweak, `minor` = feature /
  structure / breaking (pre-1.0), one line for the consumer changelog. Commit
  the generated `.changeset/*.md` with the PR. **What each level means, what is public and what
  is not, and how a deprecation works are in [`docs/api-stability.md`](docs/api-stability.md)**;
  a visible change (a colour, a size) is `minor` too, not `patch`.
- **The public surface is committed and checked (#170).** A PR that changes an export, a prop,
  a token name or a `sereno-*` class / `data-*` hook runs `npm run api:update` and commits the
  five snapshots in `packages/*/etc/`: their diff is the API change, in the review. CI (the
  `public API surface` job) fails when a snapshot is not the one the code produces, and, on a
  PR, when the surface changed and the PR has no changeset of the level it needs (a line removed
  or changed is a break, a line only added an addition; both are `minor` while we are 0.x,
  a break is `major` after 1.0). The tooling lives in `scripts/api-surface*.mjs`.
- **`apps/docs` (the showcase) and `apps/demo` never bump anything.** They are
  `private` and in the Changesets `ignore` list - they can't be versioned or
  published. A showcase-only or demo-only PR (or a pure repo-meta PR -
  `AGENTS.md` / `CLAUDE.md`, `.github/`, `turbo.json`, …) carries **no
  changeset, no bump, no release**.
- **Cutting a release is automated, direct-publish (no "Version Packages" PR)** -
  `.github/workflows/release.yml` (SS-159), separate from the showcase/demo
  deploy (that's Railway, § Deploy). On every push to `main`, one job:
  1. Builds + lints + tests `@sereno-ds/ui` and `@sereno-ds/tokens`.
  2. `changeset version` - bumps both `package.json`s, rewrites
     `packages/*/CHANGELOG.md`, deletes the consumed `.changeset/*.md`. **No
     pending changesets → the job no-ops** (config-only PRs, the bump commit
     itself).
  3. Commits the bump straight to `main` (`chore: release [skip ci]`, pushed
     with `GITHUB_TOKEN` so it doesn't re-trigger), then `changeset publish` →
     `npm publish` for each package whose version isn't on the registry, then
     pushes the `@sereno-ds/ui@X.Y.Z` / `@sereno-ds/tokens@X.Y.Z` tags. Also
     tags that commit `vX.Y.Z` and cuts a GitHub Release from it - **title is
     always just `vX.Y.Z`**, no description in the title. Notes body comes
     from `.github/scripts/build-release-notes.mjs`: the
     `apps/docs/src/design-system/CHANGELOG.md` narrative section for that
     version (falls back to the machine `packages/*/CHANGELOG.md`s if that
     entry is missing).
  The version review happens on the **feature PR** - `ci.yml` runs
  `changeset status` + `npm publish --dry-run` there - not in a dedicated PR.
- **npm auth is OIDC trusted publishing - there is no `NPM_TOKEN`.** `release.yml`
  runs with `permissions: id-token: write`; it installs on Node 20 (matches
  `ci.yml`'s lockfile) then `npm i -g npm@11` for the publish step (OIDC needs
  npm ≥ 11.5.1; `npm@latest` is 12.x / Node 22+). npm has a **Trusted Publisher**
  configured for this repo + `release.yml` on each package. `publishConfig` in
  both `package.json`s carries `access: "public"` + `provenance: true`.
- **Manual publish** (only the very first time - OIDC can't create a package
  that doesn't exist yet, only publish new versions of one that does - or to
  recover): `npm publish --workspace=@sereno-ds/tokens --no-provenance` then
  `--workspace=@sereno-ds/ui`. `--no-provenance` because provenance signing
  only works from CI; needs your npm login + an OTP (2FA is required to
  publish - pass `--otp=<code>` if the CLI doesn't prompt). Never commit a
  token. This is how `0.24.0` shipped (2026-09-12).
- **`ci.yml` runs `npm publish --dry-run`** for both packages on every PR
  touching `packages/**` - the job log is the tarball contents; a stray file
  shows up there before it can ship.
- **`npm run check:packages` runs in that same job** (#169): `publint --strict` on both packages
  and `attw --pack --profile esm-only` on the two JS entry points (`@sereno-ds/ui` and
  `@sereno-ds/tokens/breakpoints`; the `.css` entries are excluded, `attw` only understands JS
  and types). It fails when an `exports` entry names a file that is not packed or a `types` path
  that does not resolve under `node16` / `bundler`. Both tools are pinned (no caret): a newer
  release can add a rule, and a rule that starts failing should be a decision, not a surprise.
- **The changelog is `packages/ui/CHANGELOG.md`, built by Changesets from the changeset
  files, so write each changeset as prose** (what changed, why, what an app has to do):
  that text is the changelog and the GitHub Release notes. `apps/docs/src/design-system/CHANGELOG.md`
  is the older hand-written narrative, kept as history up to 0.25.0; an entry there is
  optional and, when it exists for a version, `build-release-notes.mjs` prefers it.

**Tags:** one stream - `@sereno-ds/ui@X.Y.Z` (`@sereno-ds/tokens@X.Y.Z` in lockstep),
created by Changesets, plus a `vX.Y.Z` tag on the same commit for the GitHub
Release (see above). The old `vX.Y.Z` showcase-tag stream from before the
direct-publish flow (v0.19–v0.23) is retired history; the showcase has no
version of its own now.

## Deploy

**Railway**, static (SS-158) - full setup in [`docs/deploy.md`](docs/deploy.md).
Both apps are `output: 'export'`. Railway serves the built `out/` with `serve`
(a root `dependency`). Two services (`docs`, `demo`) in one project, monorepo
Root Directory `/`, differing only in command: `npm run build:docs` / `serve:docs`
and the `demo` pair. Each service's own origin comes from build-time
`NEXT_PUBLIC_DS_URL` / `NEXT_PUBLIC_DEMO_URL` - used for metadata, sitemap/robots,
and the cross-app links. One domain per service, deployed from `main`; no per-PR
previews (test locally + on the branch).

## Repo rules

- **Two Next.js 16 App Router apps** under `apps/`, both `output: 'export'`
  (static). No SSR / Node server.
- **No em dash (U+2014), anywhere (SS-330).** Not in the showcase or the demo, not in
  README / docs / changesets / commit messages / PR text, not in code or comments. In text
  people read, rewrite with a period, comma or colon (never a plain swap of the character:
  "A - B" is not a fix for a sentence that needed a full stop); in comments and developer
  docs a spaced hyphen ` - ` is fine; a "no value" placeholder is `-`. The narrative
  `CHANGELOG.md` titles its sections `## X.Y.Z - Title (SS-xxx)`, and
  `.github/scripts/build-release-notes.mjs` strips that `X.Y.Z - ` prefix, so the two
  move together. `npm run check:dashes` (`scripts/check-no-em-dash.mjs`, a CI step) fails on
  any git-tracked text file that has one. The en dash (U+2013) is a different character and
  is not covered.
- **Locking the page scroll goes through `_internal/scrollLock.ts` (SS-402).** Call
  `acquireScrollLock()` in an effect and return what it gives you (it returns the function
  that lets go). Never write `overflow` on `<html>` / `<body>` yourself, and never "remember
  the previous value and put it back": with two things open at once, whichever lets go in the
  wrong order leaves the page stuck on `hidden` for good (and a client-side navigation does not
  reload it). The lock counts holders, records the page's own value on the first one and gives
  it back when the last lets go. A component drawn inside a `Dialog` needs no lock of its own.
- **No UI base library.** The 44 primitives in `packages/ui/src/` are token-driven
  inline styles reading CSS custom properties. When editing them, preserve
  behaviour; do not introduce Radix / MUI / Tailwind.
- **Field adornments must share the control's text metrics.** An `Input` /
  `Select` `prefix` / `suffix` (and any inline text next to an `<input>`) uses the
  same `size`-driven `font-size` **and** `line-height: 1.2` as the control, and
  the `<input>` itself resets `padding` / `margin` to `0`. The field row is
  `align-items: center`, which centres *boxes*, not baselines - unequal line
  boxes make the affix drift off the value's baseline (this bit us in SS-215:
  `prefix` was hard-coded to `--text-sm` and inherited the body's `line-height`).
- **Compound components - two reference patterns, pick by whether sub-parts
  share *runtime* state.** Both export only the root, via
  `Object.assign(Root, { … })` - sub-components are plain, unexported
  `function`s in the same file.
  - **`data-*` + CSS - reference `Table` (SS-216).** Use this when the
    sub-parts are mostly structural and their config barely changes across a
    render (density, sticky, sortable, selected row). The root puts config on
    the semantic element as `data-*` (`data-density`, `data-sticky`,
    `data-sortable`, `data-interactive`); **all the structural CSS -
    dividers, density, hover / focus-visible / sticky / zebra - lives in
    `packages/ui/src/styles.css`**, keyed off those `data-*`. No React
    context. Controlled state (sort, selection) is passed to the sub-part
    that needs it, explicitly, as a prop.
  - **React Context - reference `Tabs` (SS-213, go from the SS-220 spike).**
    Use this when sub-parts genuinely coordinate at every interaction - an
    active `value`, a shared `onChange`, the visual `variant` - the way
    `Tabs.Tab` and `Tabs.Panel` both need to know which value is active right
    now. One `createContext` per component (not shared across components); a
    `useXContext(componentName)` hook that throws
    `` `<X.Sub> must be rendered inside <X>.` `` when a sub-part renders
    outside the root - this is the real safety net, not TypeScript, since
    nothing stops a consumer from importing `Tabs.Tab` alone. The root's
    context value is `React.useMemo`'d off its props so identity is stable
    across renders that don't change them. Inline styles (not `data-*` + CSS)
    are fine here - the compound split is about API ergonomics
    (`<Tabs.Tab>` reads better than a config array), not about moving styling
    into the stylesheet.
    - A root that needs a child's data *before* render (a segment track's
      total count, an active label) can read it straight off
      `React.Children.toArray(children)` - see `SidebarNav.Item`'s own
      `SubItem` children, or `Stepper`'s `Step`s. That only works with the
      sub-parts as **direct** children of the root or that sub-part - a
      wrapper component returning them breaks the lookup (the introspection
      is static, over the JSX tree, not over what a custom component
      eventually renders). Real usage in this repo is always a plain
      `.map()` inline, which is fine; don't wrap compound children in a
      helper component that only returns them.
  - Either way: `'use client'` at the top (compound components read
    `React.useContext` or hold interactive state, so they never survive the
    RSC boundary - see the props-table lesson below), and the root is the
    **only** named export; `Table.Head` etc. resolve to `undefined` if
    imported from a Server Component.
  - The full compound migration (`Tabs`, `SidebarNav`, `BottomNav`, `Stepper`,
    `Dialog`, `TopBar`) is SS-213.
  - **`Select` / `DateTimePicker` stay config-API, not compound (SS-225
    decision).** The compound split earns its complexity when sub-parts need
    consumer-authored JSX (`Dialog.Header`'s children, `Tabs.Tab`'s content)
    or must read a sibling's data before render. Neither component has that:
    a `Select` option is a `{value, label, disabled}` row the root renders
    itself - there's no per-option custom content to hand back to the
    consumer, so `options` stays a plain array (like a native `<select>`).
    `DateTimePicker` is one tightly-coupled view - `viewIndex` (month nav),
    `selectionIndex` (which month a `selectedDate` highlight belongs to), the
    inline/fixed popover placement and the touch-vs-mouse day grid all read
    off each other inside a single component; splitting the calendar and the
    time-slot list into sub-parts would just relay that shared state through
    context for no ergonomic gain - nothing a consumer would want to author
    per-cell today. Revisit only if a real use case needs custom per-option
    or per-day JSX.
- **Accessibility testing (SS-227/232).** Every case in `packages/ui/src/test/components.smoke.test.tsx`'s
  `CASES` map is also run through `jest-axe` (`describe('component accessibility
 - axe (SS-232)')`) - add a component there and it gets an axe pass for free.
  It's a floor, not the whole audit: only the default render is checked (not
  interactive/open state - a `Select` listbox, a `Menu` panel), and colour
  contrast doesn't work under jsdom (`region` is disabled too - a landmark
  check that only makes sense scanning a whole page, not one isolated
  component). `jest-axe` ships no types and its Jest-matcher typing doesn't
  apply to Vitest's `Assertion` interface, so both are hand-rolled in
  `packages/ui/src/test/jest-axe-shim.d.ts` (the untyped-module shim - no
  top-level import/export, or it stops being a fresh ambient declaration) and
  `vitest-axe-matchers.d.ts` (the `Assertion` augmentation - same `T = any`
  default as `@testing-library/jest-dom`'s own, or the two merges conflict
  and silently drop each other's matchers).
- **Tokens** live in `packages/tokens/*.css`. Adjustments are made and documented
  in the file itself:
  - `typography.css` points the font families at the `--font-*` variables the
    consumer defines (via `next/font` in each app's `layout.tsx`).
  - `colors.css`: `:root` is widened to `:root, [data-theme="light"]` (theme
    islands on the tokens page).
  - `colors.css`: **the light-theme background scale was revised** (PO decision,
    2026-08-29) - `--bg-canvas:#E8ECF3`, `--bg-subtle:#DFE4EC`,
    `--bg-sunken:#D9DFE9`, plus a step on the low-emphasis fills. Text / brand /
    status hues + dark mode untouched.
- **Icons:** always `lucide-react` passed as a prop. `@sereno-ds/ui` lists it as a
  `peerDependency` (only `ThemeToggle` imports it directly). Never a CDN.
- **Fonts:** `next/font/local` only, per app, reading the files in `fonts/` (SIL OFL,
  `fonts/README.md`): the build must never download a font, a failed download once
  failed a Railway deploy (SS-570). Never `next/font/google`, never a CDN. The
  `--font-inter` / `--font-manrope` / `--font-jetbrains-mono` vars are the
  `@sereno-ds/ui` contract. The docs also load four families for the theme
  playground (`apps/docs/src/design-system/fonts.ts` lists them; a new one needs
  its file, its OFL licence and an entry there, and `preload: false`).
- **Theming:** always through `next-themes`, via `@sereno-ds/ui`'s own
  `ThemeProvider` (`packages/ui/src/theme/ThemeProvider.tsx`) - it writes
  `data-theme="light|dark"` on `<html>`, the exact hook every token file
  switches on. Never a custom theme context, a `dark` prop, or a second
  theme mechanism living in an app's own code.
- **Hover, press and keyboard focus are CSS, not React state (SS-577).** `Button`, `IconButton`, `Card`, `ActionCard`,
  the `SidebarNav` rows, `Checkbox`, `Radio` and the `AvatarUpload` actions declare what each state looks like as
  `--sd-*` custom properties on the element and `styles.css` (`.sereno-btn`, `.sereno-card`, `.sereno-action`,
  `.sereno-sidenav-row`, `.sereno-choice`, `.sereno-menuitem`) switches between them on `:hover` / `:active` /
  `:focus-visible`: no `useState`, no handlers, no re-render when the pointer crosses them, and an app can restyle a
  state with plain CSS (see `packages/ui/README.md`). The state rules use `:where(:not(:disabled))` to keep a low
  specificity, and the base rule stays `(0,1,0)` so it still beats a global `button {}` reset. The colour of a
  state is **never** inline (an inline value beats every stylesheet rule): only the `--sd-*` value is. **A new
  control does the same; do not bring back a hover `useState`.** What stays JS is state that is *behaviour*, not
  looks: the active option of `Menu` and `Select` (the pointer moves the option the keyboard continues from, and
  Enter acts on it) and the pause of a `ToastProvider` toast's timer on hover and focus. CSS cannot carry those,
  so they are not migrated. Every change here is proven by the pixel tests: the pictures (default, hover, pressed,
  focus, open) must come out unchanged.
  **The same goes for the focus of a text field (SS-582).** `Input` (its row), `Textarea` and the boxes of `Select`,
  `DatePicker` and `Autocomplete` carry the class `sereno-field` and three values (`--sd-bd`, `--sd-bd-active`,
  `--sd-ring-active`, from `forms/_internal/fieldFrame.ts`); `styles.css` lights the frame while a text box inside it
  has the focus (`:has(> input:focus)`, the direct child, so the password eye does not count), while a `Textarea` has it,
  or while `data-active` is set (the popup of `Select`, `DatePicker` and `Autocomplete` is open, which *is* state). A field
  holds no `focus` state and wraps no `onFocus` / `onBlur`, so a caller's (or react-hook-form's `register()`) is never
  replaced. The border *colour* is never inline here either: `borderWidth` and `borderStyle` are, the colour is `--sd-bd`.
- **A new component must be accessible the day it's created - not fixed in a
  later audit.** Keyboard-operable (logical tab order, a visible focus
  indicator, Enter/Space/Escape/arrows per the WAI-ARIA APG pattern for that
  widget) that **also shows in forced colors / Windows High Contrast** (a ring that is
  only a `box-shadow` vanishes there: give it an outline rule in the
  `@media (forced-colors: active)` block of `styles.css`; `bash scripts/visual.sh
  --project=forced` fails when you forget; the same goes for a current, selected or
  checked state told only by a fill or a shadow, and never put a `Highlight` fill
  behind text there: the browser draws a box behind the letters), correct ARIA roles/labels, WCAG AA
  contrast. SS-227 exists only
  because earlier components shipped without this and had to be retrofitted
  one by one - don't add to that backlog. It also needs a Vitest +
  `@testing-library/react` smoke test: add its case to
  `packages/ui/src/test/components.smoke.test.tsx`'s `CASES` map (see the
  next bullet) - everything there renders, gets a basic interaction check,
  and an automatic `jest-axe` pass, so one line of setup buys three checks.
- **Esc and nested popups (SS-571, SS-573).** A popup that closes on `Escape` (a list, a
  calendar, a menu, a field that clears) must call `preventDefault()` on that key, and it
  uses the press: inside a `Dialog` the first Esc closes only the popup and the next one
  closes the Dialog. The `Dialog` already ignores an Esc that is `defaultPrevented`, so
  nothing else is needed. `Dialog.escape.test.tsx` has one case per component that handles
  Esc: a new one adds its case there.
- **A row inside a rounded list has the radius of the list (#224).** A highlighted row (an option, a menu
  item) takes the radius of the surface it is in, which is the radius of the field it opens from, so the
  three read as one shape at every `--radius-factor`: use `rowRadius()` for the row and `listRadius()` for
  the surface, both from `_internal/concentric.ts` (not `--radius-sm`, which stops following the corner
  as the factor grows, and not the concentric corner, which left the row almost square in a small list).
  A row cannot be rounder than half its height (a pill: past it the browser clips the radius), so
  `listRadius()` stops at half a row plus the inset (`LIST_INSET`, the 1px border plus the `--space-1`
  padding of `menuSurfaceStyle`); below that it is the `--radius-md` token, so only Full changes. The
  half row comes from `rowHalfHeight()`: pass the font size and line height the row really has (a
  `<button>` has `line-height: normal`, an `<li>` inherits `--leading-normal`). The collapsed rail's
  flyout still uses `concentric()` (the popover's radius minus its padding).
  `list-row-radius.spec.ts` measures the first and last row of the Select, the Autocomplete and the
  Menu at factors 0, 0.6, 1, 1.5 and 3: a new list-like component adds its case there.
- **A popup that can open inside a `Dialog` must not be clipped by it.** The `Dialog` body
  scrolls and clips an absolute child, so inside a `position: fixed` container the popup is
  portalled to `<body>` (`_internal/useMenuPlacement` answers `'fixed'` there; `Select`,
  `Autocomplete` and `DatePicker` use it). A popup with nothing to focus (a list) needs no
  more. One with focusable content (the `DatePicker` calendar) is no longer next to its field
  in the DOM, so it must hand the `Tab` over by hand (field -> popup -> what follows the
  field), keep the outside-press check aware of the portalled node, and measure itself to
  stay inside the window. `DatePicker.placement.test.tsx` is the reference.
- **A handler the component wires itself must not replace the caller's.** An element that
  gets `{...rest}` and then its own `onKeyDown` / `onFocus` / `onBlur` / `onChange` silently
  drops the one the caller passed. Destructure the caller's handler and call it from yours
  (`Input`, `Textarea` and `SearchInput` do). For a key, call the caller's first and honour
  `event.defaultPrevented` as "handled", the same rule as a popup's Esc. Each of them has a
  regression test: a new component that wires a handler adds one.
- **A form control that shows an `error` / `hint` must tie it to the field (SS-328).**
  Render it through `_internal/Field` and spread `fieldA11y(id, { hint, error, describedBy,
  invalid })` (`_internal/fieldA11y.ts`) on the element that takes focus: `Field` gives the
  message line an `id` and `fieldA11y` returns the `aria-invalid` + `aria-describedby` that
  point at it, merged with any `aria-describedby` the consumer passed. Without it a
  screen reader sees a red line, not an invalid field. When the real `<input>` is hidden
  (`FileUpload`, `AvatarUpload`) put them on the control that takes focus instead. A control
  whose message sits inside its own `<label>` takes `aria-invalid` only (`Checkbox`):
  `aria-describedby` would read the message twice. `Radio` takes neither, ARIA having no
  invalid state for a single radio (that is `radiogroup`'s). Add the control to the table in
  `forms/fieldErrorA11y.test.tsx`. **`required` too (SS-329):** a control whose role supports
  it (a text box, a combobox) passes `required` to `fieldA11y` for `aria-required` and sets
  `requiredExposed` on `Field`, which hides the asterisk from assistive technology; a button
  cannot carry `aria-required` (axe flags it) and keeps the asterisk as its only cue. Never the
  native `required` attribute: it switches on the browser's own validation. A control whose
  `<label for>` reaches only a hidden input is named through `aria-labelledby` and
  `fieldLabelId` (`FileUpload`'s drop zone), mind that it changes the accessible name consumers
  may query by. Test it in `forms/fieldRequiredA11y.test.tsx`.
- **Component keyframes / pseudo-class rules** (`sereno-spin`, `-pop`, `-slide-up`,
  `-pulse`, `-flyout-in`, `-fade-in`; `.sereno-check` / `.sereno-radio` /
  `.sereno-switch` states; `.sereno-tab-scroll` and `.sereno-sidenav*` scrollbar
  rules; the in-field `.ds-affix-btn`; the whole `.sereno-table*` block -
  dividers, density, sticky, zebra, hover / focus) live in **`packages/ui/src/styles.css`** -
  they ship with the components. Each app's `globals.css` only `@import`s it. Edit
  the rule where it lives.
  App-shell drawer keyframes (`sereno-drawer-in/out`, `sereno-fade-out`) and the
  `WeeklyScheduleEditor` 560px reflow (a product card, now in `apps/demo/src/domain/`)
  live in the app `globals.css` files - no `@sereno-ds/ui` component uses them.
- **Host-app (shell) concerns - not the library.** These live in the app
  `globals.css` files, not `packages/ui`:
  - `@media (pointer: coarse)` - forces text controls to 16px so iOS / WebKit
    don't zoom on focus.
  - **Mobile shells scroll the document, not a nested `overflow:auto` panel.**
    `/design-system` uses a fixed app-shell (nested scroller) only at ≥900px; on
    mobile `.ds-root` / `.ds-main` go back to normal flow and `.ds-header` is
    `position: sticky`. Don't reintroduce a nested mobile scroller. `/agendar`
    still has one - same fix pending.
- Dynamic routes need `generateStaticParams`. `robots.ts` / `sitemap.ts` need
  `export const dynamic = 'force-static'`.
- The **docs app is `noindex` in full** (`apps/docs/app/robots.ts` disallows `/`).
- Showcase pages are in English; the product screens (`/agendar`, `/dashboard`,
  `/onboarding`) keep their pt-BR copy.

## Testing (SS-579)

Two layers, in full in [`docs/testing.md`](docs/testing.md): **behavior tests** (Vitest, Testing Library,
jest-axe, jsdom: `npm test`) and **pixel tests** (Playwright in a pinned Docker image: `npm run test:visual`).

- **A new component** adds its case to `packages/ui/src/test/components.smoke.test.tsx` (`CASES`), a dedicated
  `<Component>.test.tsx` for its behavior, and its examples to the docs catalog and demos: the pixel tests read the
  catalog, so every example gets its reference images with no test code.
- **axe runs on every docs page in CI** (`apps/docs/e2e/a11y.spec.ts`, the `axe-light` and `axe-dark` Playwright projects, #142), in the real
  browser, on the demos and on what they open. A new WCAG 2.x A or AA violation fails the job: fix it. Only when it cannot be fixed in the same
  PR, add it to `apps/docs/e2e/a11y-baseline.json` with a `reason` (what is wrong, what the fix is) or an `issue`; and when you fix an
  entry of that file, delete it (a stale entry fails too). Never add one just to get a green run. axe does not measure icons: the
  3:1 of the dismiss "x" of `Alert` and `Toast` is its own test in the same file (#176), and a glyph drawn with `opacity` must stay at or above it.
- **The `layout` Playwright project** (`apps/docs/e2e/sidebar-pinned.spec.ts`, #175, #218) checks where things sit on the docs shell, with no
  reference images: the sidebar's search is its own row above the list (`SidebarNav` `searchable`), as wide as the nav inside at any browser zoom,
  and the list starts exactly where it ends. **Never pin something inside a scroll area with `position: sticky` over the content that scrolls under
  it**: at fractional pixel positions (retina, smooth scroll, zoom) a hairline of the content shows at its edges and it trembles while scrolling.
  Give it its own row outside the scroller.
- **A colour in a component comes from a token** (#197, `docs/theming.md`). A theme replaces the brand and accent scales and the semantic layer
  follows, so a literal colour (`#fff`, `rgba(...)`) in a component or in `styles.css` does not follow a theme: `scripts/literal-colors.test.mjs`
  fails on one that nobody decided (three are, with their reasons). The contract of which step each semantic token reads is generated into
  `docs/theming.md` (`npm run gen:theming`), and `scripts/theming-contract.test.mjs` fails when it is out of date, so changing `colors.css`
  means running it.
- **A literal pixel size in a component's inline style is a decision** (#196, `docs/theming-audit.md`). The multipliers of the tokens
  (`--scaling` for density, `--radius-factor` for roundness) only reach what is built from them, so a size is written as a token
  (`var(--space-N)`, `var(--control-height-N)`) or `calc(Npx * var(--scaling))`, unless it is a graphic, an icon slot or a content width, which
  goes into `scripts/fixed-sizes-allowlist.json` with its reason. `npm run test:scripts` fails on a size that nobody decided.
- **A box inside a bordered, rounded box is shaped by the radius minus the border** (#221). The inner edge of a 1px border with a radius R curves at
  R - 1px; whatever fills that corner (a bar, a row, a header) with its own radius R leaves a sliver of the outer box showing between them, a thin
  white edge on the curve. A box that clips its children (`overflow` other than `visible`) gets it right by itself, so prefer that; when it cannot
  clip (a popup must escape it), write `calc(var(--radius-N) - 1px)`. `apps/docs/e2e/nested-radius.spec.ts` scans every component page, at rest and
  in what its triggers open, at three `--radius-factor`s, and fails on a corner that is rounder or squarer than the inner curve it sits in.
- **The position of a demo in the pixel suite is not free.** `pin()` in `apps/docs/e2e/visual.spec.ts` puts every demo on a whole pixel
  and at a top that is a multiple of the raster tile period (254 px), because the picture of a thin icon depends on where the demo falls
  in its tile (#177), and the pages in `ALONE` (a demo with a sticky bar, a `backdrop-filter` or a scrolling region) are photographed with
  the rest of the page taken out (#180). Do not remove either, and do not change the way a demo is placed without checking that an edit of
  the text above a demo (a spacer of a few pixels above every demo) still leaves every picture identical. See `docs/testing.md`, "How the
  pixels are kept stable".
- **Pixel tests have no visible tolerance** (`maxDiffPixels: 0`; only a rounding difference of 1 to 2 levels of
  255 in a colour channel is ignored, see `docs/testing.md`). If one fails, it is a regression until proven
  otherwise: fix the code.
  **Never refresh the reference images to turn a build green.** When the change is on purpose, a person looks at it
  on screen and approves it first; only then `npm run test:visual:update`, and the changed images are committed in
  the same PR as the change. In chat: show what changed (the CI `visual-differences` artifact or
  `apps/docs/e2e-report`), wait for the OK, then update.
- **The environment is part of the test.** References are made in `mcr.microsoft.com/playwright:v1.65.1-noble` on
  **linux/arm64** (`scripts/visual.sh`, and the `visual` job of `ci.yml`, which runs on an arm64 runner). The image
  tag, `@playwright/test` (`apps/docs/package.json`) and the CI image move together; a Playwright upgrade means
  regenerating and reviewing every reference in that PR.
- **Pages must stay deterministic**: nothing in a demo may depend on the current date, a random value or a timer
  (the clock is frozen, animations are off, but an unseeded random number is not fixed). Never make a test pass
  with a retry or a tolerance.

## Check before commit

```bash
npm run lint && npm run typecheck && npm test && npm run build   # turbo, all workspaces
npm run check:dashes            # no em dash in any tracked file (SS-330)
npm run check:size              # one import of the built package, bundled alone, under its gzip budget; tree-shaking still works (#185; build the ui first)
npm run check:props-docs        # every prop of a component has a row in its catalogue file, and no row is stale (#137)
npm run check:consumer          # the packed packages installed in a fresh app on React 18 and 19: types, smoke suite, vite build (#183; needs the network)
npm run test:visual             # pixel tests, when the change touches how something looks (needs Docker)
```

`turbo run build` must be green: **docs = 53 routes** (44 component pages + tokens
+ overview + robots + a few static assets) and **demo = 49 routes** (hub + 3
`/agendar` slugs + all 36 `/dashboard` nav destinations, generated from
`SIDEBAR_SECTIONS` + `/dashboard` itself + onboarding + robots + sitemap + a few
static assets) - both counts move as components / nav items are added; treat
them as a sanity check, not a hardcoded target.
