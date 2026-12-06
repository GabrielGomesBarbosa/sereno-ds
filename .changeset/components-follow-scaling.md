---
"@sereno-ds/ui": minor
---

The components follow `--scaling`: the fixed pixel sizes in their styles are built from the tokens (#196, part of the theming work of #191).

Until now only what was built from the space scale and the control heights followed `--scaling` (#195). The components still had 62 literal pixel sizes in their own styles (the 28 px dismiss of `Alert` and `Toast`, the 40 px icon tile of `ActionCard`, the 26 px toggle of `SidebarNav`, the day cells of the calendar, the gaps of `Button`, the tooltip padding, the distance between a field and its popup, ...). They are now `var(--space-N)`, `var(--control-height-N)` or `calc(Npx * var(--scaling))`, so the density reaches them.

What changes for an app: nothing at the default. At `--scaling: 1` every size is the same number of pixels as before, and the visual reference images of the package did not change. An app that sets `--scaling` on `:root` now gets denser or roomier components as a whole. What stays fixed, on purpose: graphics (dots, bars, handles), icon slots and content widths; they are listed with their reasons in `docs/theming-audit.md`.
