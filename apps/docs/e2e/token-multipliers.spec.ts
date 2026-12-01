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

// ── --scaling (#195) ──────────────────────────────────────────────────────────────────────────────────────────────────────────

test('--scaling on :root grows and shrinks what the tokens size, and leaves the floors and the text alone', async ({ page }) => {
  await page.goto(BUTTON_PAGE);
  const button = page.locator('[data-example-preview] button').first();
  const height = () => button.evaluate((el) => getComputedStyle(el).height);
  const token = (name: string) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);

  expect(await height(), 'the default is --control-height-md, 40px').toBe('40px');
  await setOnRoot(page, '--scaling', '1.1');
  expect(await height()).toBe('44px');
  await setOnRoot(page, '--scaling', '0.9');
  expect(await height()).toBe('36px');

  // What density must not touch: the floor of a touch target, the text sizes and the icons.
  expect(await token('--tap-target-min')).toBe('44px');
  expect(await token('--text-sm')).toBe('13px');
  expect(await token('--icon-md')).toBe('18px');
});

test('--scaling reaches the space scale and the two bars, and a wrapper does not reach the tokens', async ({ page }) => {
  await page.goto(BUTTON_PAGE);
  const probe = (name: string) => page.evaluate((n) => {
    const el = document.createElement('div');
    el.style.width = `var(${n})`;
    document.body.appendChild(el);
    const w = getComputedStyle(el).width;
    el.remove();
    return w;
  }, name);

  expect(await probe('--space-4')).toBe('16px');
  expect(await probe('--topbar-height')).toBe('60px');
  await setOnRoot(page, '--scaling', '0.5');
  expect(await probe('--space-4')).toBe('8px');
  expect(await probe('--space-0')).toBe('0px');
  expect(await probe('--topbar-height')).toBe('30px');
  expect(await probe('--bottom-nav-height')).toBe('32px');

  await setOnRoot(page, '--scaling', '1');
  await page.locator('[data-example-preview]').first().evaluate((el) => (el as HTMLElement).style.setProperty('--scaling', '2'));
  expect(await probe('--space-4'), 'a wrapper does not change tokens already computed on :root').toBe('16px');
});
