import { test, expect } from '@playwright/test';
import { COMPONENTS } from '../src/design-system/catalog';

/**
 * The docs shell scrolls ONE thing: its main column. On a screen wide enough for the fixed shell, the document itself must not scroll at all, or the
 * browser draws a second scrollbar beside the column's own, on every page (#226).
 *
 * What caused it: the docs are wrapped in a `ToastProvider` (for the gear's "Copy link"), which puts two visually hidden `aria-live` regions at the end of
 * `<body>`. They were `position: absolute` with no `top` or `left`, so they stood where the flow left them, right below a shell that is exactly the height of
 * the window, and an absolutely positioned box adds to the scrollable area of the document: one pixel of it was enough for a scrollbar.
 *
 * Not a pixel test: the `layout` project runs it (a computed height, the same in any browser).
 */

/**
 * EVERY page of the docs, not a sample: the three that are not components, one with a theme applied (the gear injects a stylesheet), and each page of
 * the catalog (read from it, like `a11y.spec.ts`, so a component added later is covered with no edit here). A page whose demo mounts its own
 * `ToastProvider`, or anything else that ends `<body>` with a box that has no place of its own, is where this fails.
 */
const PAGES = [
  '/design-system/',
  '/design-system/tokens/',
  '/design-system/theme/',
  '/design-system/core/card/?t=s1.0d9488..lc.Lora.DM_Sans.',
  ...COMPONENTS.map((m) => `/design-system/${m.category}/${m.slug}/`),
];

for (const path of PAGES) {
  test(`${path}: the document does not scroll, only the main column does`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const m = await page.evaluate(() => {
      const de = document.documentElement;
      // What reaches below the window outside a scroller: a box in here is what would grow the document.
      const H = window.innerHeight;
      const below = Array.from(document.body.querySelectorAll<HTMLElement>('*'))
        .filter((el) => {
          const r = el.getBoundingClientRect();
          if (r.height === 0 || r.bottom <= H + 0.5 || getComputedStyle(el).position === 'fixed') return false;
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowY)) return false;
          return true;
        })
        .map((el) => `${el.tagName.toLowerCase()}${el.getAttribute('aria-live') ? `[aria-live=${el.getAttribute('aria-live')}]` : ''} bottom ${el.getBoundingClientRect().bottom}`);
      return { scrollHeight: de.scrollHeight, clientHeight: de.clientHeight, below };
    });
    expect(m.below, 'nothing outside a scroller reaches below the window').toEqual([]);
    expect(m.scrollHeight, `the document is ${m.scrollHeight - m.clientHeight}px taller than the window: a second scrollbar`).toBeLessThanOrEqual(m.clientHeight);
  });
}
