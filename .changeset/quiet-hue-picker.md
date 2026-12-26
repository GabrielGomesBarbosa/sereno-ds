---
"@sereno-ds/ui": minor
---

`ColorPicker`, a colour field with its own picker (#234): a text box and a swatch button that opens a saturation and brightness area, a hue slider, the value in HEX, RGB or HSL, preset `swatches` (saved ones with `onAddSwatch`) and the eye dropper where the browser has one. `alpha` adds opacity (`#rrggbbaa`) and `gradient` adds linear, radial and angular gradients, emitted as CSS. `inline` draws the picker in the page instead. The two points of a linear gradient go anywhere on its preview, so the percentages in the CSS can be fractions, below 0 or above 100. Keyboard and touch work, and it behaves inside a `Dialog`. No new dependency.
