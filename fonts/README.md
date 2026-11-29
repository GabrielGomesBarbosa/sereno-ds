# Fonts

The families the showcase (`apps/docs`) and the demo (`apps/demo`) use, as files, so their builds
never download a font (SS-570). Each app loads them with `next/font/local` in its `app/layout.tsx`. The
`--font-inter` / `--font-manrope` / `--font-jetbrains-mono` variables are the `@sereno-ds/ui` font contract.

## The Sereno look (both apps)

| File | Family | Weights | Subset | Size |
|---|---|---|---|---|
| `Inter-latin.woff2` | Inter | 400-700 (variable) | latin | 47.3 KB |
| `Manrope-latin.woff2` | Manrope | 500-800 (variable) | latin | 23.9 KB |
| `JetBrainsMono-latin.woff2` | JetBrains Mono | 400-500 (variable) | latin | 30.6 KB |

## For the theme playground (the docs only, #202)

The playground lets you try a theme in another font (`/theme-preview/?font=...`). Four more families, chosen to
cover what a product usually asks for: a geometric sans, a humanist sans, a grotesque and a serif for headings.
The docs declare them with `preload: false`: no page asks for them up front, the browser fetches a file only
when something on the page is set in that family, so the default look downloads nothing it did not before.

| File | Family | Kind | Weights in the file | Declared | Size |
|---|---|---|---|---|---|
| `DMSans-latin.woff2` | DM Sans | geometric sans | 100-1000 (variable) | 400-700 | 36.1 KB |
| `SourceSans3-latin.woff2` | Source Sans 3 | humanist sans | 200-900 (variable) | 400-700 | 28.2 KB |
| `SpaceGrotesk-latin.woff2` | Space Grotesk | grotesque sans | 300-700 (variable) | 400-700 | 21.8 KB |
| `Lora-latin.woff2` | Lora | serif | 400-700 (variable) | 400-700 | 36.9 KB |

**Added weight: 125,880 bytes (122.9 KB)** in `apps/docs/out`, on top of the 104,208 bytes (101.8 KB) the three
families above already weigh. It is not downloaded by a page that does not use it. The list the playground offers
is `apps/docs/src/design-system/fonts.ts`; `apps/docs/e2e/theme-preview.spec.ts` loads every family of it and
fails if one is not served from the site.

## Notes

Only the `latin` subset is here: it covers Portuguese and English text. (`next/font/google` also declared
the cyrillic, greek, vietnamese and latin-ext faces, which a browser only fetched if such a character
appeared; none of the apps shows one. If that changes, add that subset's file the same way.)

All of them are under the SIL Open Font License 1.1: the license of each is next to it (`OFL-*.txt`) and has
to stay with the font files.

The first three are the files Google Fonts serves for those families (the same ones `next/font/google` used to
download). The four of the playground are the `latin`, `wght`, `normal` files of the `@fontsource-variable/*`
packages (`dm-sans` 5.3.0, `source-sans-3` 5.3.1, `lora` 5.3.0, `space-grotesk` 5.3.0, all OFL-1.1 on npm),
which are the same files, unchanged. `OFL-SourceSans3.txt` is the licence of that package with its first line
replaced by Adobe's own copyright line (the package carries only `Google Inc.` there); the licence text below
that line is untouched.

To update one, take the `latin` block of `https://fonts.googleapis.com/css2?family=<Family>:wght@<range>`
(ask for it with a current browser user agent to get `woff2`), or the `latin-wght-normal.woff2` of its
`@fontsource-variable` package, and replace the file.
