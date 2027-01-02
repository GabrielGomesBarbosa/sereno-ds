import { test, expect, type Page } from '@playwright/test';

/**
 * What is at the top of the docs sidebar, above the list: the search field (#175, #218).
 *
 * The search used to be a child of the nav's scroll area pinned with `position: sticky; top: 0`, over a list that scrolls under it. That gave
 * two problems. First (#175) an 8px `padding-top` of the scroll area stayed above the pinned box and the list scrolled through it. Then (#218),
 * once that was fixed, a sticky box in a scroller can still let a hairline of what scrolls under it show above, below and beside it, at
 * fractional pixel positions (a retina screen, a smooth scroll, a browser zoom): the sticky box and the content are positioned on different
 * pixel grids. So the search is not in the scroll area any more: `SidebarNav` has a `searchable` prop that puts the field in its own row between the header and the
 * list, and the list scrolls in the box that starts where the row ends. Nothing overlaps, so nothing can show through.
 *
 * Not a pixel test (it reads where things are, so it is the same in any browser): the `layout` project runs it, on the desktop panel and on the
 * mobile drawer, which holds the same `Sidebar`, and at browser zooms that put the boxes on fractional pixels.
 */

// A page of the longest category: the sidebar opens only the category of the current page, and the list has to be long enough to scroll.
const PAGE = '/design-system/forms/input/';
/** Fractions of a pixel are what these tests are about: a box may be off by this much (float noise), not by a pixel. */
const EPS = 0.01;
/** Browser zooms (the `zoom` of the page lays everything out on fractional pixels, as a zoomed or retina browser does). */
const ZOOMS = [0.8, 0.9, 1, 1.1, 1.25, 1.5];

interface Geometry {
  nav: { left: number; right: number; borderRight: number };
  toolbar: { left: number; right: number; top: number; bottom: number };
  field: { left: number; right: number };
  scroller: { top: number; left: number; right: number };
  maxScroll: number;
}

/** Where the boxes are, in the visible `SidebarNav` (the desktop panel, or the open mobile drawer). */
async function geometry(page: Page): Promise<Geometry> {
  return page.evaluate(() => {
    const scroller = [...document.querySelectorAll<HTMLElement>('.sereno-sidenav')].find((e) => e.getClientRects().length > 0);
    if (!scroller) throw new Error('no visible SidebarNav scroll area');
    const nav = scroller.closest('nav') as HTMLElement;
    const toolbar = nav.querySelector('[data-sidenav-search]') as HTMLElement | null;
    if (!toolbar) throw new Error('the SidebarNav has no search row');
    const field = toolbar.querySelector('input') as HTMLElement;
    const n = nav.getBoundingClientRect();
    const t = toolbar.getBoundingClientRect();
    const f = (field.parentElement as HTMLElement).getBoundingClientRect(); // the field's frame, the bordered box
    const s = scroller.getBoundingClientRect();
    return {
      nav: { left: n.left, right: n.right, borderRight: parseFloat(getComputedStyle(nav).borderRightWidth) },
      toolbar: { left: t.left, right: t.right, top: t.top, bottom: t.bottom },
      field: { left: f.left, right: f.right },
      scroller: { top: s.top, left: s.left, right: s.right },
      maxScroll: scroller.scrollHeight - scroller.clientHeight,
    };
  });
}

async function setZoom(page: Page, zoom: number) {
  await page.evaluate((z) => {
    document.documentElement.style.zoom = String(z);
  }, zoom);
  await page.waitForTimeout(100);
}

/** What is painted on top, at points all over the toolbar row, while the list is scrolled to `offset`. Anything of the list is a failure. */
async function listOverToolbar(page: Page, offset: number): Promise<string[]> {
  return page.evaluate((y) => {
    const scroller = [...document.querySelectorAll<HTMLElement>('.sereno-sidenav')].find((e) => e.getClientRects().length > 0)!;
    const toolbar = scroller.closest('nav')!.querySelector('[data-sidenav-search]') as HTMLElement;
    scroller.scrollTop = y;
    const t = toolbar.getBoundingClientRect();
    const found = new Set<string>();
    // a grid over the whole row, a pixel in from its edges: hit-testing rounds a point to a device pixel, so one a fraction inside an edge may
    // answer with the box on the other side of it
    for (let i = 0; i <= 20; i++) {
      for (let j = 0; j <= 6; j++) {
        const x = t.left + 1 + ((t.width - 2) * i) / 20;
        const yy = t.top + 1 + ((t.height - 2) * j) / 6;
        const el = document.elementFromPoint(x, yy);
        if (el && !toolbar.contains(el)) found.add(`${el.tagName.toLowerCase()} ${(el.textContent ?? '').trim().slice(0, 20)}`.trim());
      }
    }
    return [...found];
  }, offset);
}

async function expectToolbarIsExact(page: Page, label: string) {
  for (const zoom of ZOOMS) {
    await setZoom(page, zoom);
    const g = await geometry(page);
    const where = `${label}, zoom ${zoom}`;
    // as wide as the inside of the nav: from its left edge to its right border, no more, no less
    expect(Math.abs(g.toolbar.left - g.nav.left), `${where}: the toolbar starts at the nav's left edge`).toBeLessThan(EPS);
    expect(Math.abs(g.toolbar.right - (g.nav.right - g.nav.borderRight * zoom)), `${where}: the toolbar ends at the nav's right border, not over it`).toBeLessThan(EPS);
    // the field is centred in it: the same gap on both sides
    expect(Math.abs(g.field.left - g.toolbar.left - (g.toolbar.right - g.field.right)), `${where}: the field has the same gap on both sides`).toBeLessThan(EPS);
    // the list scrolls in the box that starts exactly where the toolbar ends: no overlap, no gap a hairline could fill
    expect(Math.abs(g.scroller.top - g.toolbar.bottom), `${where}: the scroll area starts where the toolbar ends`).toBeLessThan(EPS);
    // and the list is as wide as the toolbar, so nothing sticks out beside it
    expect(Math.abs(g.scroller.left - g.toolbar.left), `${where}: the list starts at the same edge`).toBeLessThan(EPS);
  }
  await setZoom(page, 1);
}

async function expectNothingOverToolbar(page: Page, label: string) {
  const { maxScroll } = await geometry(page);
  expect(maxScroll, 'the list must be long enough to scroll').toBeGreaterThan(200);
  // Probed at the real scale: with the page `zoom`ed, `elementFromPoint` and `getBoundingClientRect` are not in the same coordinates in Chromium,
  // so the zoomed layouts are covered by the geometry above (the boxes do not overlap, so nothing can be painted over the row).
  for (const offset of [0, 3.5, 8, 33.25, 150, maxScroll]) {
    expect(await listOverToolbar(page, offset), `${label}, scrolled to ${offset}: something of the list shows over the search row`).toEqual([]);
  }
}

test('the docs sidebar: the search row is as wide as the nav inside, at any zoom, and the list starts where it ends', async ({ page }) => {
  await page.goto(PAGE);
  await expectToolbarIsExact(page, 'desktop');
});

test('the docs sidebar: nothing of the list shows over the search row, however far or by how little it is scrolled', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 700 }); // low enough for the list, one category open, to have plenty to scroll
  await page.goto(PAGE);
  await expectNothingOverToolbar(page, 'desktop');
});

async function openDrawer(page: Page) {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('dialog', { name: 'Design System navigation' })).toBeVisible();
}

test('the mobile drawer: the search row is as wide as the nav inside, at any zoom, and the list starts where it ends', async ({ page }) => {
  await openDrawer(page);
  await expectToolbarIsExact(page, 'drawer');
});

test('the mobile drawer: nothing of the list shows over the search row', async ({ page }) => {
  await openDrawer(page);
  await expectNothingOverToolbar(page, 'drawer');
});

test('the list does not move: the search field and the first item are where they always were', async ({ page }) => {
  await page.goto(PAGE);
  const rest = await page.evaluate(() => {
    const scroller = [...document.querySelectorAll<HTMLElement>('.sereno-sidenav')].find((e) => e.getClientRects().length > 0)!;
    const nav = scroller.closest('nav')!;
    scroller.scrollTop = 0;
    const top = nav.getBoundingClientRect().top;
    return {
      field: Math.round(nav.querySelector('[data-sidenav-search] input')!.getBoundingClientRect().top - top),
      firstItem: Math.round(scroller.querySelector('a[href]')!.getBoundingClientRect().top - top),
    };
  });
  // From the top of the nav: the field 83px down, as it was. The first item is at 120px; it was at 145 while the field was a child of the list,
  // because the first section was then the field's next sibling and got the section break (a gap and a divider line) right under the search.
  expect(rest).toEqual({ field: 83, firstItem: 120 });
});

test('there is no item above the list in the nav’s own scroll area: the search is not inside it', async ({ page }) => {
  await page.goto(PAGE);
  const inside = await page.evaluate(() => {
    const scroller = [...document.querySelectorAll<HTMLElement>('.sereno-sidenav')].find((e) => e.getClientRects().length > 0)!;
    return { hasInput: !!scroller.querySelector('input'), sticky: [...scroller.querySelectorAll<HTMLElement>('*')].some((e) => getComputedStyle(e).position === 'sticky') };
  });
  expect(inside, 'a field pinned inside the scroll area is the pattern that let a hairline through').toEqual({ hasInput: false, sticky: false });
});
