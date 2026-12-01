import { test, expect, type Page } from '@playwright/test';

/**
 * The token multipliers (#191): `--radius-factor` (#194) and `--scaling` (#195). Not a pixel test (it reads computed values, so it is
 * the same in any browser): the `layout` project runs it. What it pins:
 *   - the multiplier set on `:root` moves what the components draw;
 *   - set on a wrapper it does NOT: a custom property that uses `var()` is resolved where it is declared (on `:root`), which is why the
 *     docs say to set the multipliers on `:root`. If this ever changes, the docs have to change with it.
 */

const BUTTON_PAGE = '/design-system/core/button/';

const setOnRoot = (page: Page, name: string, value: string) => page.evaluate(([n, v]) => document.documentElement.style.setProperty(n, v), [name, value]);

test('--radius-factor on :root squares and rounds the components', async ({ page }) => {
  await page.goto(BUTTON_PAGE);
  const button = page.locator('[data-example-preview] button').first();
  const radius = () => button.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);

  expect(await radius(), 'the default is --radius-control, 10px').toBe('10px');
  await setOnRoot(page, '--radius-factor', '0');
  expect(await radius()).toBe('0px');
  await setOnRoot(page, '--radius-factor', '1.5');
  expect(await radius()).toBe('15px');
});

test('--radius-factor leaves a pill a pill', async ({ page }) => {
  await page.goto('/design-system/core/badge/');
  const badge = page.locator('[data-example-preview] span').first();
  const before = await badge.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  await setOnRoot(page, '--radius-factor', '0');
  expect(await badge.evaluate((el) => getComputedStyle(el).borderTopLeftRadius), 'a badge is a pill or not: the factor must not change it').toBe(before);
});

test('the roundness slider of the Tokens page moves every corner of the page, and puts it back when you leave', async ({ page }) => {
  await page.goto('/design-system/tokens/');
  const slider = page.getByRole('slider', { name: 'Roundness' });
  const sample = page.locator('[data-roundness-slider] button').first();
  const radius = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  const rootFactor = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--radius-factor'));

  expect(await rootFactor(), 'at the Sereno look the page is left alone').toBe('');
  // the keyboard: Home is 0, End is 3
  await slider.focus();
  await page.keyboard.press('Home');
  expect(await rootFactor(), 'set on :root, where the tokens are declared').toBe('0');
  expect(await sample.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe('0px');
  expect(await radius('.ds-aside button, .ds-aside a'), 'the docs sidebar around it follows too').toBe('0px');
  await expect(page.getByText('--radius-factor: 0', { exact: true })).toBeVisible();

  // a preset
  await page.getByRole('button', { name: /^Rounder/ }).click();
  expect(await rootFactor()).toBe('1.5');
  await expect(slider).toHaveValue('1.5');
  await expect(page.getByRole('button', { name: /^Rounder/ })).toHaveAttribute('aria-pressed', 'true');
  expect(await sample.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe('15px');

  // a pill stays a pill at the extreme
  await slider.focus();
  await page.keyboard.press('End');
  expect(await rootFactor()).toBe('3');
  const badge = page.locator('[data-roundness-slider] span').filter({ hasText: 'Confirmed' }).first();
  expect(await badge.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toMatch(/^(999px|\d{3,}px)$/);

  // Sereno puts the page back
  await page.getByRole('button', { name: /^Sereno/ }).click();
  expect(await rootFactor()).toBe('');

  // leaving the page (a client-side navigation) leaves nothing behind
  await slider.focus();
  await page.keyboard.press('Home');
  expect(await rootFactor()).toBe('0');
  await page.getByRole('link', { name: 'Button', exact: true }).first().click();
  await expect(page).toHaveURL(/\/design-system\/core\/button\/$/);
  expect(await rootFactor(), 'the factor is not carried to the next page').toBe('');
  expect(await page.locator('[data-example-preview] button').first().evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe('10px');
});

test('--radius-factor set on a wrapper does not reach the tokens: it has to be set on :root', async ({ page }) => {
  await page.goto(BUTTON_PAGE);
  const button = page.locator('[data-example-preview] button').first();
  await page.locator('[data-example-preview]').first().evaluate((el) => (el as HTMLElement).style.setProperty('--radius-factor', '0'));
  expect(await button.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe('10px');
});
