import { test, expect, type Page } from '@playwright/test';

/**
 * What is above a child pinned at the top of a `SidebarNav` (#175). The docs sidebar pins its search field with
 * `position: sticky; top: 0` inside the nav's scroll area. That area used to have `padding-top`, and a sticky box sticks at the
 * *content* edge, so an 8px strip stayed above the field and the list scrolled through it. The top space is now a spacer that
 * scrolls away (`.sereno-sidenav::before`), so the pinned child sits flush with the top.
 *
 * Not a pixel test (it reads where things are, so it is the same in any browser): the `layout` project runs it, on the desktop
 * panel and on the mobile drawer, which holds the same `Sidebar`.
 */

const PAGE = '/design-system/core/icon-button/';

/** What is on screen in the top edge of the visible scroll area, at the given scroll offset. */
async function topEdge(page: Page, scrollTop: number) {
  return page.evaluate((y) => {
    const scroller = [...document.querySelectorAll<HTMLElement>('.sereno-sidenav')].find((e) => e.getClientRects().length > 0);
    if (!scroller) throw new Error('no visible SidebarNav scroll area');
    const pinned = scroller.firstElementChild as HTMLElement;
    scroller.scrollTop = y;
    const box = scroller.getBoundingClientRect();
    const hits = [0.5, 2, 4, 6, 7.5].map((dy) => {
      const el = document.elementFromPoint(box.left + 40, box.top + dy);
      return !el ? 'nothing' : el.closest('a[href]') ? 'a nav item: ' + (el.textContent ?? '').trim() : 'something else';
    });
    return {
      scrolled: scroller.scrollTop,
      /** How far below the top of the scroll area the pinned child is. */
      gap: Math.round((pinned.getBoundingClientRect().top - box.top) * 100) / 100,
      hits,
      maxScroll: scroller.scrollHeight - scroller.clientHeight,
    };
  }, scrollTop);
}

async function expectNothingAbovePinned(page: Page) {
  const { maxScroll } = await topEdge(page, 0);
  expect(maxScroll, 'the list must be long enough to scroll').toBeGreaterThan(200);
  // At rest the spacer is there and the pinned field sits under it; once it is scrolled past, the field is flush with the top.
  for (const offset of [0, 4, 8, 150, maxScroll]) {
    const edge = await topEdge(page, offset);
    const leaked = edge.hits.filter((h) => h.startsWith('a nav item'));
    expect(leaked, `scrolled to ${offset}: an item shows above the pinned field`).toEqual([]);
    if (offset >= 8) expect(edge.gap, `scrolled to ${offset}: the pinned field is not flush with the top`).toBe(0);
  }
}

test('the docs sidebar shows no item above its pinned search field, however far it is scrolled', async ({ page }) => {
  await page.goto(PAGE);
  await expectNothingAbovePinned(page);
});

test('the mobile drawer shows no item above its pinned search field, however far it is scrolled', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('dialog', { name: 'Design System navigation' })).toBeVisible();
  await expectNothingAbovePinned(page);
});

test('the list does not move at rest: the first item is where it always was', async ({ page }) => {
  await page.goto(PAGE);
  const rest = await page.evaluate(() => {
    const scroller = document.querySelector<HTMLElement>('.sereno-sidenav')!;
    const top = scroller.getBoundingClientRect().top;
    return {
      field: Math.round(scroller.querySelector('input')!.getBoundingClientRect().top - top),
      firstItem: Math.round(scroller.querySelector('a[href]')!.getBoundingClientRect().top - top),
    };
  });
  // Measured before #175 (the scroll area had `padding-top` then): the field 27px and the first item 89px below the top.
  expect(rest).toEqual({ field: 27, firstItem: 89 });
});
