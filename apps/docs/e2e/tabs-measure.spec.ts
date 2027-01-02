import { test, expect, type Locator } from '@playwright/test';

/**
 * What `Tabs` measures (the underline and the scroll arrows) has to follow its text when only the text changes width, as when a web
 * font loads late or a theme swaps the font: the strip keeps its size, so nothing else says so. jsdom has no layout.
 * Not a pixel test: the `layout` project runs it.
 */

/** Wider letters, same height: the text changes width and the strip does not change size. */
const spread = (list: Locator, spacing: string) =>
  list.evaluate((el, value) => el.querySelectorAll<HTMLElement>('[role=tab]').forEach((tab) => (tab.style.letterSpacing = value)), spacing);

/** How far the underline is from the chosen tab, in px. */
const underlineOff = (list: Locator) =>
  list.evaluate((el) => {
    const tab = el.querySelector<HTMLElement>('[aria-selected=true]')!;
    const bar = el.querySelector<HTMLElement>(':scope > :not([role=tab])')!;
    return Math.max(Math.abs(bar.offsetLeft - tab.offsetLeft), Math.abs(bar.offsetWidth - tab.offsetWidth));
  });

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`the underline and the arrows follow the text, motion ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto('/design-system/navigation/tabs/');
    await page.locator('[aria-label^="Mudar para tema"]').first().waitFor(); // hydrated
    const list = page.locator('[data-example-preview]').first().getByRole('tablist');
    const arrows = list.locator('xpath=..').locator(':scope > span button');
    await list.getByRole('tab').last().click();
    await expect.poll(() => underlineOff(list)).toBeLessThanOrEqual(1);
    await expect(arrows).toHaveCount(0);

    await spread(list, '60px');
    await expect(arrows).toHaveCount(1); // there is more to the right
    await expect.poll(() => underlineOff(list)).toBeLessThanOrEqual(1);

    await spread(list, '');
    await expect(arrows).toHaveCount(0); // and now there is not
    await expect.poll(() => underlineOff(list)).toBeLessThanOrEqual(1);
  });
}
