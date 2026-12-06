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

// A switch, a radio and an avatar are round by what they are: the factor squares the corners of the boxes, not them.
for (const path of ['/design-system/core/avatar/', '/design-system/forms/switch/']) {
  test(`--radius-factor leaves what is round round: ${path}`, async ({ page }) => {
    await page.goto(path);
    const countRound = () => page.locator('[data-example-preview] *').evaluateAll((els) => els.filter((el) => getComputedStyle(el).borderTopLeftRadius === '999px').length);
    const before = await countRound();
    expect(before, 'the page has something drawn at 999px').toBeGreaterThan(0);
    await setOnRoot(page, '--radius-factor', '0');
    expect(await countRound(), 'none of them became square').toBe(before);
  });
}

// The Badge follows the factor: a pill from 1 up (the radius is over half of its height, which is what a pill is), squarer below 1, square at 0.
test('--radius-factor moves the Badge: a pill from 1 up, squarer below, square at 0', async ({ page }) => {
  await page.goto('/design-system/core/badge/');
  const badge = page.locator('[data-example-preview] span').first();
  const read = () =>
    badge.evaluate((el) => ({ radius: parseFloat(getComputedStyle(el).borderTopLeftRadius), height: el.getBoundingClientRect().height }));

  const atOne = await read();
  expect(atOne.radius, `at 1 the radius (${atOne.radius}px) is over half the height (${atOne.height}px): a pill`).toBeGreaterThanOrEqual(atOne.height / 2);
  await setOnRoot(page, '--radius-factor', '0');
  expect((await read()).radius, 'square at 0').toBe(0);
  await setOnRoot(page, '--radius-factor', '0.6');
  const small = await read();
  expect(small.radius, 'at 0.6 it has a corner, and it is not a pill any more').toBeGreaterThan(0);
  expect(small.radius).toBeLessThan(small.height / 2);
  await setOnRoot(page, '--radius-factor', '3');
  const full = await read();
  expect(full.radius, 'a pill at 3').toBeGreaterThanOrEqual(full.height / 2);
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
  const badge = page.locator('[data-roundness-slider] span').filter({ hasText: 'Confirmed' }).first();
  expect(await badge.evaluate((el) => getComputedStyle(el).borderTopLeftRadius), 'the badge is square at 0, it is not a fixed pill').toBe('0px');
  expect(await radius('.ds-aside button, .ds-aside a'), 'the docs sidebar around it follows too').toBe('0px');
  await expect(page.getByText('--radius-factor: 0', { exact: true })).toBeVisible();

  // a preset
  await page.getByRole('button', { name: /^Rounder/ }).click();
  expect(await rootFactor()).toBe('1.5');
  await expect(slider).toHaveValue('1.5');
  await expect(page.getByRole('button', { name: /^Rounder/ })).toHaveAttribute('aria-pressed', 'true');
  expect(await sample.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe('15px');

  // at the extreme the badge is still a pill (its radius is over half of its height), and the avatar stays round
  await slider.focus();
  await page.keyboard.press('End');
  expect(await rootFactor()).toBe('3');
  const full = await badge.evaluate((el) => ({ radius: parseFloat(getComputedStyle(el).borderTopLeftRadius), height: el.getBoundingClientRect().height }));
  expect(full.radius, 'a pill at 3').toBeGreaterThanOrEqual(full.height / 2);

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
