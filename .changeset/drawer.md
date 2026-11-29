---
"@sereno-ds/ui": minor
---

New component: `Drawer`, a panel that slides in from the side (#216). A compound like `Dialog`: `Drawer.Header`, `Drawer.Body`, `Drawer.Footer`, `Drawer.Close`.

```tsx
<Drawer open={open} onClose={close}>
  <Drawer.Header title="Customize"><Drawer.Close /></Drawer.Header>
  <Drawer.Body>…</Drawer.Body>
  <Drawer.Footer><Button onClick={close}>Done</Button></Drawer.Footer>
</Drawer>
```

`side` is `right` (default) or `left`; `size` is `sm`, `md` (default), `lg`, `xl` or `xxl` (320, 400, 480, 640, 800 px), or `width` for an explicit one. **On a phone (560px and under) it is a bottom sheet** with a grabber, whichever side was asked for, and the ✕ is the 44px tap target on a phone and on any touch screen. It is **modal by default** (a scrim, the page scroll locked, Tab kept inside, `aria-modal`), the contract of `Dialog`; **`modal={false}`** is for a panel you change a setting in while you look at the page behind it: no scrim, no scroll lock, no focus trap, the page stays clickable, and Escape closes it only while the focus is inside it. Escape, `dismissible`, focus in and back out, and a popup inside that uses Escape first all behave as in `Dialog`.

The host needs the `.sereno-drawer*` rules and the `sereno-drawer-in-*` keyframes of `@sereno-ds/ui/styles.css` (already there for anyone who imports it) and the `sereno-fade-in` keyframes it already had. New exports: `Drawer` and the types `DrawerProps`, `DrawerHeaderProps`, `DrawerBodyProps`, `DrawerFooterProps`.

Inside the package the focus trap, the Escape handling and the scroll lock that `Dialog` had inline now live in one place (`_internal/overlayLayer.ts`) that both use; `Dialog`'s behaviour and its tests are unchanged.

What changes for an app: nothing, it is an addition.
