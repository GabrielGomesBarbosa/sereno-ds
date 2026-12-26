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

test('on a desktop, a field in the middle of the page opens the picker whole, not cut off by the scrolling content', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 860 });
  await page.goto('/design-system/forms/color-picker/');
  await page.locator('[aria-label^="Mudar para tema"]').first().waitFor(); // hydrated
  const trigger = page.getByRole('button', { name: 'Pick a color: Cover' });
  // Room for the picker neither under the field nor above it.
  await trigger.evaluate((el) => {
    const main = el.closest('main')!;
    main.scrollTop += el.getBoundingClientRect().top - 480;
  });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Cover' });
  await expect(dialog).toBeVisible();
  const area = (await page.locator('main').boundingBox())!;
  for (const tab of ['Gradient', 'Solid']) {
    await dialog.getByRole('tab', { name: tab }).click(); // the tabs are the top of the picker: cut off, they could not be pressed
    const box = (await dialog.boundingBox())!;
    expect(box.y, `${tab}: under the header`).toBeGreaterThanOrEqual(area.y);
    expect(box.y + box.height, `${tab}: inside the window`).toBeLessThanOrEqual(860);
  }
});

test('each point of a linear gradient goes anywhere on the preview, up to its corners, and the other one stays', async ({ page }) => {
  const dialog = await openCover(page);
  const preview = (await dialog.locator('.sereno-color-preview').boundingBox())!;
  expect(Math.abs(preview.width - preview.height), 'a square').toBeLessThanOrEqual(1);
  const centre = async (end: 'first' | 'last') => {
    const box = (await dialog.locator(`[data-end="${end}"]`).boundingBox())!;
    return { x: box.x + box.width / 2 - preview.x, y: box.y + box.height / 2 - preview.y };
  };
  const dragTo = async (end: 'first' | 'last', x: number, y: number) => {
    const from = await centre(end);
    await page.mouse.move(preview.x + from.x, preview.y + from.y);
    await page.mouse.down();
    await page.mouse.move(preview.x + x, preview.y + y, { steps: 8 });
    await page.mouse.up();
  };
  const near = (got: { x: number; y: number }, x: number, y: number) => {
    expect(Math.abs(got.x - x)).toBeLessThanOrEqual(2);
    expect(Math.abs(got.y - y)).toBeLessThanOrEqual(2);
  };
  const { width: w, height: h } = preview;

  await dragTo('last', w * 0.6, h * 0.3);
  near(await centre('last'), w * 0.6, h * 0.3); // under the pointer
  near(await centre('first'), 0, 0); // did not move
  await dragTo('first', -40, h + 40);
  near(await centre('first'), 0, h); // the bottom left corner
  near(await centre('last'), w * 0.6, h * 0.3);
});
