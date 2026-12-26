---
"@sereno-ds/tokens": minor
---

The element defaults of `base.css` (body, headings, links, box sizing, selection) are in the CSS cascade layer `base` (#230). A utility class now wins over them: in a Tailwind v4 app, `text-white`, `underline` or `mb-4` on a link or a heading used to do nothing. Headings and links keep the Sereno look next to Tailwind's preflight in either import order, and nothing has to be declared by the app.

One behaviour changes: CSS of the app that is in no layer now wins over these defaults too, for example a global `a { color: inherit }`, even when it is loaded before `tokens.css`.
