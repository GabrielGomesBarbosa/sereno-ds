---
"@sereno-ds/ui": minor
---

The dismiss "×" of `Alert` and `Toast` meets the 3:1 contrast of WCAG 1.4.11, and its hover, press and focus states now show (#176).

The "×" was drawn with an inline `opacity: 0.6` over the tone's own text colour. On the coloured tones of the light theme that left the glyph at **2.43 to 2.58:1** against the tinted background (the dark theme passed), under the 3:1 that a control's graphic needs. axe does not measure icons, so it had never been flagged.

The same inline style hid a second defect: an inline `opacity` and an inline `background: transparent` beat the stylesheet's `.sereno-dismiss:hover` and `:focus-visible` rules, so the full opacity and the hover tint they were written to give never showed, and the keyboard focus ring was drawn at the same 0.6 as the glyph. Both values now live in `styles.css` (`.sereno-dismiss`: `opacity: 0.8`, `background: transparent`), so the rules that were already there win:

- at rest the glyph is at `0.8`: **3.43:1** on the worst tone (success, light theme), at least 4.83:1 in the dark theme;
- on hover and press the glyph is at full opacity with a 14% tint of the text colour behind it (4.07:1 or more on every tone);
- the focus ring is drawn at full opacity instead of 0.6.

What changes for an app:

- The "×" of `Alert` and `Toast` is a little darker at rest, and shows a tint when hovered or pressed. Screenshot tests of a page that shows a dismissible `Alert` or a `Toast` with `onClose` change: refresh them.
- If an app overrode the button's `opacity` or `background` with a rule on `.sereno-dismiss`, it still wins when it comes later in the cascade. An app that set them inline on the button had no way to (the component owns that element), so nothing to do there.
- No prop, class or token is added or removed.
