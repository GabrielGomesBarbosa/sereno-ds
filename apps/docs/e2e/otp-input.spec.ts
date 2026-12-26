import { test, expect, type Page } from '@playwright/test';

/**
 * What only a browser can show of `OtpInput` (#235): the boxes keep their size when the row is centred, and shrink to fit a narrow phone
 * without spilling out of the field. jsdom has no layout. Not a pixel test: the `layout` project runs it.
 */

async function boxes(page: Page, example: number) {
  await page.goto('/design-system/forms/otp-input/');
  await page.locator('[aria-label^="Mudar para tema"]').first().waitFor(); // hydrated
  const preview = page.locator('[data-example-preview]').nth(example);
  const group = preview.getByRole('group').first();
  await group.scrollIntoViewIfNeeded();
  return { preview, sizes: () => group.locator('input').evaluateAll((all) => all.map((i) => i.parentElement!.getBoundingClientRect())) };
}

for (const [name, example] of [['left aligned', 0], ['centred', 1]] as const) {
  test(`${name}: each box is as wide as it is tall where there is room`, async ({ page }) => {
    const { sizes } = await boxes(page, example);
    for (const box of await sizes()) expect(Math.abs(box.width - box.height), `${box.width} x ${box.height}`).toBeLessThan(1);
  });

  test(`${name}: on a narrow phone the boxes shrink and stay inside`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    const { preview, sizes } = await boxes(page, example);
    const card = (await preview.boundingBox())!;
    const all = await sizes();
    expect(all).toHaveLength(6);
    expect(all[0].x).toBeGreaterThanOrEqual(card.x);
    expect(all[5].x + all[5].width).toBeLessThanOrEqual(card.x + card.width);
    for (const box of all) expect(box.width, 'still a comfortable target').toBeGreaterThanOrEqual(24);
  });
}

test('each size is as tall as its control height', async ({ page }) => {
  await page.goto('/design-system/forms/otp-input/');
  await page.locator('[aria-label^="Mudar para tema"]').first().waitFor(); // hydrated
  const groups = page.locator('[data-example-preview]').nth(2).getByRole('group');
  for (const [i, px] of [32, 40, 48, 56].entries()) {
    const box = (await groups.nth(i).locator('input').first().evaluate((input) => input.parentElement!.getBoundingClientRect().toJSON())) as DOMRect;
    expect([box.width, box.height]).toEqual([px, px]);
  }
});
