---
"@sereno-ds/ui": minor
---

`OtpInput`, a one-time code field with one box per digit (#235): typing moves on, Backspace on an empty box goes back, the arrows move, and a pasted code or a phone's autofill is spread across the boxes. `size` is `sm`, `md`, `lg` (the heights of the other fields) or `xl` (default), `onComplete` fires when the person enters the last digit, `groupSize` groups the boxes, and `label`, `hint`, `error` and `required` work as in the other fields.
