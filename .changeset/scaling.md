---
"@sereno-ds/tokens": minor
---

New token `--scaling`: one number that multiplies the spacing and the control heights (#195, part of the theming work of #191).

`spacing.css` declares `--scaling: 1` and builds from it `--space-1` to `--space-12`, `--gutter-mobile` and `--gutter-desktop`, `--stack-tight`, `--stack-default`, `--stack-loose` and `--stack-section`, `--control-height-sm`, `-md`, `-lg` and `-xl`, `--topbar-height` and `--bottom-nav-height`, as `calc(Npx * var(--scaling))`. Below `1` the interface is denser, above `1` it is roomier; the documented range is `0.9` to `1.1`.

```css
:root { --scaling: 0.9; } /* denser */
```

Not scaled, on purpose: `--space-0`, the text sizes (`--text-*`), the icon sizes (`--icon-*`), `--tap-target-min` (a floor for touch, it must not shrink), the container widths, `--sidebar-width` and the breakpoints. Set `--scaling` on `:root`: a custom property that uses `var()` is resolved where it is declared, so a wrapper does not reach the tokens.

What changes for an app: nothing at the default (`calc(8px * 1)` is `8px`), and the visual reference images of the package did not change. Components that still have a fixed pixel size in their own styles do not follow the scaling yet; that is the next step of #191 (#196).
