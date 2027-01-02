import { test, expect, type Page } from '@playwright/test';

/**
 * The gear in the header and its drawer (#217): the theme of the docs themselves, global. Not a pixel test (it reads computed values): the `layout`
 * project runs it. By default nothing is injected; a choice is applied to the page, saved, and put in the link; it survives going to another page.
 */

const STORAGE_KEY = 'sereno-ds:theme-playground';
const BUTTON = '/design-system/core/button/';
const NO_TRANSITIONS = '*,*::before,*::after { transition: none !important; }';

const gear = (page: Page) => page.getByRole('button', { name: 'Theme: customize the design system' });
const chip = (page: Page) => page.locator('header').getByRole('button', { name: /Reset/ });
const drawer = (page: Page) => page.getByRole('dialog', { name: 'Customize' });
const buttonRadius = (page: Page) => page.locator('[data-example-preview] button').first().evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
const injected = (page: Page) => page.evaluate(() => !!document.getElementById('sereno-customize'));

async function open(page: Page, path = BUTTON) {
  await page.goto(path);
  await page.addStyleTag({ content: NO_TRANSITIONS });
  await expect(page.locator('[data-example-preview] button').first()).toBeVisible();
}

async function choose(page: Page, label: string, option: string | RegExp) {
  await drawer(page).getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: option }).click();
}

/** Roundness is a slider with a stop for each radius: none, small, medium, large, full. */
const STOP = { None: 0, Small: 1, Medium: 2, Large: 3, Full: 4 } as const;
async function roundness(page: Page, stop: keyof typeof STOP) {
  await drawer(page).getByRole('slider', { name: 'Roundness' }).fill(String(STOP[stop]));
}

test('by default nothing is applied: no stylesheet, no chip, the drawer is closed', async ({ page }) => {
  await open(page);
  await expect(gear(page)).toBeVisible();
  expect(await injected(page)).toBe(false);
  await expect(chip(page)).toHaveCount(0);
  await expect(drawer(page)).toHaveCount(0);
  expect(await buttonRadius(page)).toBe('10px');
  expect(new URL(page.url()).search).toBe('');
});

test('the gear opens a drawer beside the page, not over it: the page stays usable', async ({ page }) => {
  await open(page);
  await gear(page).click();
  await expect(drawer(page)).toBeVisible();
  await expect(drawer(page)).toHaveAttribute('aria-modal', 'false');
  for (const name of ['Roundness', 'Density', 'Heading font', 'Body font']) {
    await expect(drawer(page).getByLabel(name, { exact: true }).first()).toBeVisible();
  }
  await expect(drawer(page).getByRole('slider', { name: 'Roundness' }), 'roundness is a slider, not a select').toBeVisible();
  await expect(drawer(page).getByRole('textbox', { name: 'Brand colour' })).toBeVisible();
  // a click on the page behind reaches it: the sidebar link navigates, the drawer stays
  await page.getByRole('link', { name: 'IconButton', exact: true }).first().click();
  await expect(page).toHaveURL(/icon-button/);
  await expect(drawer(page)).toBeVisible();
  // it is a full-height panel and covers the header, gear included: it closes with its own X
  await drawer(page).getByRole('button', { name: 'Fechar' }).click();
  await expect(drawer(page)).toHaveCount(0);
  await gear(page).click();
  await expect(drawer(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer(page)).toHaveCount(0);
});

test('roundness changes every corner of the page you are on, and the chip, the link and the browser know', async ({ page }) => {
  await open(page);
  await gear(page).click();
  await roundness(page, 'Large');
  await expect.poll(() => buttonRadius(page)).toBe('15px');
  expect(await injected(page)).toBe(true);
  await expect(chip(page)).toBeVisible();
  expect(new URL(page.url()).searchParams.get('t')).toBe('s1...ld...');
  expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_KEY)).toBe(JSON.stringify({ code: 's1...ld...' }));
  await expect(drawer(page).getByRole('button', { name: 'Reset' })).toBeEnabled();
});

test('density reaches the components too', async ({ page }) => {
  await open(page);
  await gear(page).click();
  await choose(page, 'Density', 'Compact');
  await expect.poll(() => page.locator('[data-example-preview] button').first().evaluate((el) => getComputedStyle(el).height)).toBe('36px');
});

test('it survives going to another page, and a reload', async ({ page }) => {
  await open(page);
  await gear(page).click();
  await roundness(page, 'Large');
  await page.getByRole('link', { name: 'Badge', exact: true }).first().click();
  await expect(page).toHaveURL(/badge/);
  expect(await injected(page), 'a client-side navigation keeps the theme').toBe(true);
  await expect(chip(page)).toBeVisible();
  await page.goto('/design-system/core/button/');
  await expect.poll(() => buttonRadius(page), 'a reload takes it from what the browser saved').toBe('15px');
});

test('reset puts the docs back exactly: the stylesheet, the chip, the link and what was saved', async ({ page }) => {
  await open(page);
  await gear(page).click();
  await roundness(page, 'Large');
  await choose(page, 'Density', 'Compact');
  await drawer(page).getByRole('button', { name: 'Fechar' }).click(); // the chip is under the drawer while it is open
  await chip(page).click();
  await expect.poll(() => buttonRadius(page)).toBe('10px');
  expect(await page.locator('[data-example-preview] button').first().evaluate((el) => getComputedStyle(el).height)).toBe('40px');
  expect(await injected(page)).toBe(false);
  await expect(chip(page)).toHaveCount(0);
  expect(new URL(page.url()).search).toBe('');
  expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_KEY)).toBeNull();
});

test('a link with a theme opens it, and a code that cannot be read starts from the Sereno look', async ({ page }) => {
  await open(page, `${BUTTON}?t=s1...fc...`);
  await expect.poll(() => buttonRadius(page)).not.toBe('10px');
  await expect(chip(page)).toBeVisible();
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [STORAGE_KEY, JSON.stringify({ code: 's1...ld...' })]);
  await open(page, `${BUTTON}?t=not-a-code`);
  expect(await buttonRadius(page), 'a broken link does not fall back to what was saved').toBe('10px');
  await expect(chip(page)).toHaveCount(0);
});

test('Copy link copies the address with the theme in it', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page);
  await gear(page).click();
  await roundness(page, 'Large');
  await drawer(page).getByRole('button', { name: 'Copy link' }).click();
  await expect(page.getByRole('region', { name: 'Notifications' }).getByText('Link copied')).toBeVisible();
  const link = new URL(await page.evaluate(() => navigator.clipboard.readText()));
  expect(link.pathname).toBe(BUTTON);
  expect(link.searchParams.get('t')).toBe('s1...ld...');
});

test('the drawer covers the header, and has the light and dark switch the header toggle is under', async ({ page }) => {
  await open(page);
  await gear(page).click();
  const panel = await drawer(page).boundingBox();
  expect(panel!.y, 'it starts at the top of the window').toBeLessThanOrEqual(1);
  expect(panel!.y + panel!.height, 'and ends at the bottom').toBeGreaterThanOrEqual(page.viewportSize()!.height - 1);
  const html = () => page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  const before = await html();
  await drawer(page).getByRole('switch', { name: 'Dark mode' }).click();
  await expect.poll(html).not.toBe(before);
});

test('the Tokens page points at the gear, and no longer has a slider of its own', async ({ page }) => {
  await page.goto('/design-system/tokens/');
  await expect(page.getByRole('slider')).toHaveCount(0);
  await expect(page.getByText('the gear in the header opens a panel')).toBeVisible();
});

test('on a phone the drawer is a bottom sheet, and the chip is only "Reset"', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await open(page);
  await gear(page).click();
  const box = await drawer(page).boundingBox();
  expect(box!.y + box!.height, 'it sits at the bottom').toBeGreaterThan(805);
  expect(box!.width, 'it is as wide as the screen').toBeGreaterThan(370);
  await roundness(page, 'Large');
  await expect(chip(page)).toBeVisible();
  await expect(chip(page).locator('.ds-custom-chip-text')).toBeHidden();
});

test('a ready-made look changes the whole theme at once, and Sereno takes it all back', async ({ page }) => {
  await open(page);
  await gear(page).click();
  const looks = drawer(page).getByRole('group', { name: 'Looks' });
  await expect(looks.getByRole('button', { name: 'Sereno' })).toHaveAttribute('aria-pressed', 'true');

  await looks.getByRole('button', { name: 'Sunset' }).click();
  await expect(looks.getByRole('button', { name: 'Sunset' })).toHaveAttribute('aria-pressed', 'true');
  await expect(drawer(page).getByRole('textbox', { name: 'Brand colour' })).toHaveValue(/c2410c/i);
  expect(await injected(page)).toBe(true);
  expect(new URL(page.url()).searchParams.get('t')).toContain('c2410c');

  // from one look to another nothing of the first stays: Ocean has no fonts of its own
  await looks.getByRole('button', { name: 'Ocean' }).click();
  await expect(drawer(page).getByRole('combobox', { name: 'Body font' })).toContainText('Inter (Sereno)');

  await looks.getByRole('button', { name: 'Sereno' }).click();
  expect(await injected(page)).toBe(false);
  expect(new URL(page.url()).search).toBe('');
});
