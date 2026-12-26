import { test, expect, type Page } from '@playwright/test';

/**
 * What only a browser can show of `ColorPicker` (#234): a gradient stop dragged past another one keeps being dragged, and the picker, taller
 * than a list, stays inside a phone screen and above the header of the page. Not a pixel test: the `layout` project runs it.
 */

async function openCover(page: Page) {
  await page.goto('/design-system/forms/color-picker/');
  await page.locator('[aria-label^="Mudar para tema"]').first().waitFor(); // hydrated
  await page.getByRole('button', { name: 'Pick a color: Cover' }).click();
  const dialog = page.getByRole('dialog', { name: 'Cover' });
  await expect(dialog).toBeVisible();
  return dialog;
}

test('a stop dragged past another one stays under the pointer', async ({ page }) => {
  const dialog = await openCover(page);
  await dialog.getByRole('button', { name: 'Add a stop' }).click(); // at 50%
  const thumb = await dialog.getByRole('slider', { name: 'Position of stop 1' }).elementHandle();
  const from = (await thumb!.boundingBox())!;
  const bar = (await dialog.locator('.sereno-color-stops').boundingBox())!;
  const y = from.y + from.height / 2;
  await page.mouse.move(from.x + from.width / 2, y);
  await page.mouse.down();
  for (const at of [0.3, 0.6, 0.8]) await page.mouse.move(bar.x + bar.width * at, y, { steps: 5 });
  await page.mouse.up();
  expect(Number(await thumb!.getAttribute('aria-valuenow'))).toBeGreaterThanOrEqual(79);
  expect(await thumb!.getAttribute('aria-label')).toBe('Position of stop 2');
});

test('on a phone the picker is inside the screen, with its tabs over the header of the page', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const dialog = await openCover(page);
  const box = (await dialog.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  expect(box.y + box.height).toBeLessThanOrEqual(812);
  await dialog.getByRole('tab', { name: 'Solid' }).click(); // a header on top of it would take this click
  await expect(dialog.getByRole('slider', { name: 'Saturation and brightness' })).toBeVisible();
});
