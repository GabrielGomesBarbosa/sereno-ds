---
'@sereno-ds/ui': minor
---

`Button` and `IconButton` accept `asChild`: the single child (an `<a>`, a router's link) is drawn as the button and stays
a link, with the same states and click ripple (#249). A disabled or loading one is rendered as a real `<button>`.

```tsx
<Button asChild size="lg">
  <Link href="/schedule">Open the schedule</Link>
</Button>
```
