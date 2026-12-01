import { test, expect, type Page } from '@playwright/test';
import { COMPONENTS } from '../src/design-system/catalog';

/**
 * Rounded corners inside a bordered box (#221). Not a pixel test: it reads computed styles and positions, so it is the same in any browser.
 *
 * A box with a border and a radius R has an INNER edge, the padding box, whose corner is rounded by R minus the border width. Whatever fills the
 * box up to that corner and has a background must be shaped by that inner radius: rounder, and a sliver of whatever is behind the box shows between
 * it and the border (a thin white edge on the curve, which is what the docs' example cards had); squarer, and its corner pokes out over the border.
 * A box that clips its children (`overflow` other than `visible`) gets this right by itself, so it is not scanned; a child that is itself clipped by
 * a rounded ancestor between it and the box is shaped by that ancestor, and that is the radius compared.
 *
 * It scans every component page at rest, and what each trigger on it opens (a list, a menu, a dialog, a drawer): a popup is a bordered, rounded
 * box with rows inside it, which is where this mistake would be made again. Runs in the `light` project only (the geometry is the same in all).
 */

type Finding = { kind: 'gap' | 'leak'; corner: string; box: string; child: string; boxRadius: number; border: number; innerRadius: number; childRadius: number };

const SCAN = (): Finding[] => {
  const num = (v: string) => parseFloat(v) || 0;
  const clear = (c: string) => c === 'rgba(0, 0, 0, 0)' || c === 'transparent';
  const describe = (e: Element) => {
    const el = e as HTMLElement;
    const cls = typeof el.className === 'string' ? el.className.split(' ').filter(Boolean).slice(0, 2).join('.') : '';
    const text = (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 28);
    return `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}${el.getAttribute('role') ? '[' + el.getAttribute('role') + ']' : ''} "${text}"`;
  };
  const CORNERS = [
    { name: 'top-left', radius: 'borderTopLeftRadius', bh: 'borderLeftWidth', bv: 'borderTopWidth', dx: -1, dy: -1 },
    { name: 'top-right', radius: 'borderTopRightRadius', bh: 'borderRightWidth', bv: 'borderTopWidth', dx: 1, dy: -1 },
    { name: 'bottom-right', radius: 'borderBottomRightRadius', bh: 'borderRightWidth', bv: 'borderBottomWidth', dx: 1, dy: 1 },
    { name: 'bottom-left', radius: 'borderBottomLeftRadius', bh: 'borderLeftWidth', bv: 'borderBottomWidth', dx: -1, dy: 1 },
  ] as const;
  const found: Finding[] = [];
  const clips = (cs: CSSStyleDeclaration) => cs.overflowX !== 'visible' || cs.overflowY !== 'visible';
  for (const box of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
    const bs = getComputedStyle(box);
    if (bs.display === 'contents' || bs.visibility === 'hidden' || clips(bs)) continue;
    const br = box.getBoundingClientRect();
    if (br.width < 4 || br.height < 4) continue;
    for (const c of CORNERS) {
      const r = num(bs[c.radius]);
      const bh = num(bs[c.bh]);
      const bv = num(bs[c.bv]);
      if (r <= 0 || (bh <= 0 && bv <= 0)) continue;
      const border = Math.max(bh, bv);
      const inner = Math.max(0, r - border);
      const px = c.dx < 0 ? br.left + bh : br.right - bh;
      const py = c.dy < 0 ? br.top + bv : br.bottom - bv;
      for (const child of Array.from(box.querySelectorAll<HTMLElement>('*'))) {
        const cs = getComputedStyle(child);
        if (clear(cs.backgroundColor) && cs.backgroundImage === 'none') continue;
        if (cs.visibility === 'hidden' || cs.display === 'none') continue;
        const cr = child.getBoundingClientRect();
        if (cr.width < 2 || cr.height < 2) continue;
        const cx = c.dx < 0 ? cr.left : cr.right;
        const cy = c.dy < 0 ? cr.top : cr.bottom;
        if (Math.abs(cx - px) > 0.6 || Math.abs(cy - py) > 0.6) continue;
        // its shape at this corner: its own radius, or the curve of a clipping ancestor (between it and the box) that sits on the same corner
        let shape = num(cs[c.radius]);
        for (let a = child.parentElement; a && a !== box; a = a.parentElement) {
          const as = getComputedStyle(a);
          if (!clips(as)) continue;
          const ar = a.getBoundingClientRect();
          const ax = c.dx < 0 ? ar.left : ar.right;
          const ay = c.dy < 0 ? ar.top : ar.bottom;
          if (Math.abs(ax - px) <= 0.6 && Math.abs(ay - py) <= 0.6) shape = Math.max(shape, num(as[c.radius]) - Math.max(num(as[c.bh]), num(as[c.bv])));
        }
        if (Math.abs(shape - inner) > 0.5) found.push({ kind: shape > inner ? 'gap' : 'leak', corner: c.name, box: describe(box), child: describe(child), boxRadius: r, border, innerRadius: inner, childRadius: shape });
        break; // the outermost child that fills this corner
      }
    }
  }
  return found;
};

const OPENS_ON_ANY_BUTTON = new Set(['dialog', 'drawer', 'toast']);
const MAX_OPEN = 3;

const show = (found: Finding[]) =>
  found.map((f) => `${f.kind} at the ${f.corner} of ${f.box}: ${f.child} is rounded ${f.childRadius}px, the inner curve of the border is ${f.innerRadius}px (radius ${f.boxRadius}px, border ${f.border}px)`);

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await page.locator('[data-example-preview]').first().waitFor();
  await page.waitForTimeout(300);
}

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'light', 'the geometry is the same in every project: one is enough');
});

for (const meta of COMPONENTS) {
  const path = `/design-system/${meta.category}/${meta.slug}/`;

  test(`${meta.category}/${meta.slug}: no nested corner is wrong at rest`, async ({ page }) => {
    await open(page, path);
    expect(show(await page.evaluate(SCAN))).toEqual([]);
  });

  test(`${meta.category}/${meta.slug}: nor in what its triggers open`, async ({ page }) => {
    test.setTimeout(240_000);
    await open(page, path);
    const selector = OPENS_ON_ANY_BUTTON.has(meta.slug) ? 'button:not([disabled])' : '[aria-haspopup]:not([disabled]), [aria-expanded]:not([disabled])';
    const examples = await page.locator('[data-example-preview]').count();
    const problems: string[] = [];
    for (let i = 0; i < examples; i++) {
      const triggers = await page.locator('[data-example-preview]').nth(i).locator(selector).count();
      for (let j = 0; j < Math.min(triggers, MAX_OPEN); j++) {
        const trigger = page.locator('[data-example-preview]').nth(i).locator(selector).nth(j);
        if (!(await trigger.isVisible())) continue;
        await trigger.click();
        await page.waitForTimeout(450);
        problems.push(...show(await page.evaluate(SCAN)).map((p) => `example ${i}, trigger ${j}: ${p}`));
        await open(page, path); // a clean page for the next one
      }
    }
    expect(problems).toEqual([]);
  });
}

// The radius scales with `--radius-factor` (#194): the inner radius is the radius minus the border at any value, so the rule holds at all of them.
for (const factor of [0, 0.5, 3]) {
  for (const path of ['/design-system/core/button/', '/design-system/forms/input/', '/design-system/feedback/alert/']) {
    test(`${path} at --radius-factor ${factor}: no nested corner is wrong`, async ({ page }) => {
      await open(page, path);
      await page.evaluate((f) => document.documentElement.style.setProperty('--radius-factor', String(f)), factor);
      await page.waitForTimeout(150);
      expect(show(await page.evaluate(SCAN))).toEqual([]);
    });
  }
}

for (const path of ['/design-system/', '/design-system/tokens/']) {
  test(`${path}: no nested corner is wrong`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(300);
    expect(show(await page.evaluate(SCAN))).toEqual([]);
  });
}
