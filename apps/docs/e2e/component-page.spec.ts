import { test, expect, type Page } from '@playwright/test';

/** What a component page has around its examples: the Preview and Code tabs, and the lines to copy. Not a pixel test: the `layout` project runs it. */

const copied = (page: Page) => page.evaluate(() => navigator.clipboard.readText());

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('Code shows the source in place of the demo, and what was typed is still there on the way back', async ({ page }) => {
  await page.goto('/design-system/forms/input/');
  const example = page.locator('section:has([data-example-preview])').first();
  const field = example.locator('[data-example-preview] input').first();
  await field.fill('kept');

  await example.getByRole('tab', { name: 'Code' }).click();
  await expect(field).toBeHidden();
  await expect(example.locator('pre')).toContainText('<Input');

  await example.getByRole('tab', { name: 'Preview' }).click();
  await expect(example.locator('pre')).toHaveCount(0);
  await expect(field).toHaveValue('kept');
});

test('the code and the import line are copied as plain text', async ({ page }) => {
  await page.goto('/design-system/core/button/');
  await page.getByRole('button', { name: 'Copy the import line' }).click();
  expect(await copied(page)).toBe("import { Button } from '@sereno-ds/ui';");

  const example = page.locator('section#basic');
  await example.getByRole('tab', { name: 'Code' }).click();
  const shown = await example.locator('pre code').textContent();
  await example.getByRole('button', { name: 'Copy code' }).click();
  expect(await copied(page), 'the colours change nothing of the text').toBe(shown);
});
