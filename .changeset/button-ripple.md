---
'@sereno-ds/ui': minor
---

`Button` and `IconButton` show a short wave from the point of a click or tap (from the centre with the keyboard), so a
press is something you can see (#249). It is off on the `link` variant, on a disabled or loading button, with "reduce
motion" and in forced colors. To turn it off in an app: `.sereno-ripple::after { display: none; }`.
