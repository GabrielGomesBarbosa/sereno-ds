import { test, expect, type Page } from '@playwright/test';

/**
 * The theme playground (#203, `/design-system/theme/`): the controls, the preview in an iframe that follows them, the report, the copy buttons and the
 * share code in the link. Not a pixel test (it reads computed values): the `layout` project runs it. The accessibility of the page is `a11y.spec.ts`.
 */

const PAGE = '/design-system/theme/';
const STORAGE_KEY = 'sereno-ds:theme-playground';
const SERENO = { background: 'rgb(74, 85, 180)', height: '40px', radius: '10px' };
const TEAL = 'rgb(13, 148, 136)';

const NO_TRANSITIONS = '*,*::before,*::after { transition: none !important; }';

async function open(page: Page, search = '') {
  await page.goto(`${PAGE}${search}`);
  const frame = page.frameLocator('iframe');
  await expect(frame.locator('main button').first()).toBeVisible();
  await frame.locator('body').evaluate((body) => {
    const style = document.createElement('style');
    style.textContent = '*,*::before,*::after { transition: none !important; }';
    body.ownerDocument.head.appendChild(style);
  });
  return frame;
}

/** The first button of the preview: what the theme did to it. */
const look = (frame: ReturnType<Page['frameLocator']>) =>
  frame.locator('main button').first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { background: s.backgroundColor, height: s.height, radius: s.borderTopLeftRadius };
  });

const hexField = (page: Page) => page.getByRole('textbox', { name: 'Brand colour', exact: true });
/** The visible toast (the live region announces the same words a second time, so a plain getByText finds two). */
const toast = (page: Page, text: string) => page.getByRole('region', { name: 'Notifications' }).getByText(text);
const shareCode = (page: Page) => page.getByRole('textbox', { name: 'Share code' });

test('it opens as the Sereno look: nothing in the link, nothing to reset', async ({ page }) => {
  const frame = await open(page);
  expect(await look(frame)).toEqual(SERENO);
  await expect(hexField(page)).toHaveValue('#4A55B4');
  await expect(shareCode(page)).toHaveValue('s1...md...');
  await expect(page.getByRole('button', { name: 'Reset to Sereno' })).toBeDisabled();
  expect(new URL(page.url()).search).toBe('');
});

test('a colour typed in the field moves the preview, the link and the saved theme', async ({ page }) => {
  const frame = await open(page);
  await hexField(page).fill('#0d9488');
  await expect.poll(() => look(frame)).toEqual({ ...SERENO, background: TEAL });
  await expect(shareCode(page)).toHaveValue('s1.0d9488..md...');
  expect(new URL(page.url()).searchParams.get('t')).toBe('s1.0d9488..md...');
  expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_KEY)).toBe(JSON.stringify({ code: 's1.0d9488..md...' }));
  await expect(page.getByText(/colour pairs pass WCAG AA/)).toBeVisible();
  // teal is too light for brand text on white: the report says what moved, in words
  await expect(page.getByRole('list', { name: 'What the contrast fit changed' }).getByRole('listitem').first()).toContainText('becomes');
});

test('a half typed colour keeps the last good theme and says what is wrong, and the field comes back to it on leaving', async ({ page }) => {
  const frame = await open(page, '?t=s1.0d9488..md...');
  await hexField(page).fill('#0d94');
  await expect(page.getByText('Use 6 hex digits, such as #0d9488')).toBeVisible();
  expect(await look(frame)).toEqual({ ...SERENO, background: TEAL });
  await hexField(page).blur();
  await expect(hexField(page)).toHaveValue('#0d9488');
});

test('the controls: roundness, density and the two fonts', async ({ page }) => {
  const frame = await open(page);
  await page.getByRole('slider', { name: 'Roundness' }).fill('3'); // none, small, medium, large, full
  await page.getByRole('combobox', { name: 'Density' }).click();
  await page.getByRole('option', { name: 'Compact' }).click();
  await expect.poll(() => look(frame)).toEqual({ background: SERENO.background, height: '36px', radius: '15px' });
  await page.getByRole('combobox', { name: 'Heading font' }).click();
  await page.getByRole('option', { name: /^Lora/ }).click();
  await page.getByRole('combobox', { name: 'Body font' }).click();
  await page.getByRole('option', { name: /^DM Sans/ }).click();
  await expect(shareCode(page)).toHaveValue('s1...lc.Lora.DM_Sans.');
  // the preview reaches the families through the next/font variables, and they load from this site
  const families = () => frame.locator('h1').evaluate((h1) => ({ heading: getComputedStyle(h1).fontFamily, body: getComputedStyle(document.body).fontFamily }));
  await expect.poll(async () => (await families()).heading).toMatch(/lora/i);
  await expect.poll(async () => (await families()).body).toMatch(/dmSans/i);
});

test('the light or dark switch is the preview’s own and goes in the link', async ({ page }) => {
  const frame = await open(page);
  await page.getByRole('switch', { name: 'Preview in dark mode' }).check();
  await expect.poll(() => frame.locator('body').evaluate((body) => body.getAttribute('data-theme'))).toBe('dark');
  expect(new URL(page.url()).searchParams.get('mode')).toBe('dark');
  expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme')), 'the docs around it keep their own theme').toBe('light');
  await page.getByRole('switch', { name: 'Preview in dark mode' }).uncheck();
  await expect.poll(() => frame.locator('body').evaluate((body) => body.getAttribute('data-theme'))).toBe('light');
});

test('opening a link restores the theme, in the controls and in the preview', async ({ page }) => {
  const frame = await open(page, '?t=s1.0d9488..lc.Lora.DM_Sans.&mode=dark');
  expect(await look(frame)).toEqual({ background: expect.any(String), height: '36px', radius: '15px' });
  await expect(hexField(page)).toHaveValue('#0d9488');
  await expect(page.getByRole('slider', { name: 'Roundness' })).toHaveValue('3');
  await expect(page.getByRole('combobox', { name: 'Density' })).toContainText('Compact');
  await expect(page.getByRole('combobox', { name: 'Heading font' })).toContainText('Lora');
  await expect(page.getByRole('combobox', { name: 'Body font' })).toContainText('DM Sans');
  await expect(page.getByRole('switch', { name: 'Preview in dark mode' })).toBeChecked();
  expect(await frame.locator('body').evaluate((body) => body.getAttribute('data-theme'))).toBe('dark');
  await expect(shareCode(page)).toHaveValue('s1.0d9488..lc.Lora.DM_Sans.');
});

test('a broken code in the link starts from the Sereno look, says so, and does not fall back to what was saved', async ({ page }) => {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [STORAGE_KEY, JSON.stringify({ code: 's1.0d9488..md...' })]);
  const frame = await open(page, '?t=this-is-not-a-code');
  expect(await look(frame)).toEqual(SERENO);
  await expect(page.getByText('That share code could not be read')).toBeVisible();
  await expect(shareCode(page)).toHaveValue('s1...md...');
  await expect(hexField(page)).toHaveValue('#4A55B4');
});

test('without a code in the link it opens the theme this browser saved', async ({ page }) => {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [STORAGE_KEY, JSON.stringify({ code: 's1.0d9488..md...' })]);
  const frame = await open(page);
  await expect.poll(() => look(frame)).toEqual({ ...SERENO, background: TEAL });
  await expect(hexField(page)).toHaveValue('#0d9488');
  // a saved value that is not a code is the same as nothing
  await page.addInitScript(([k]) => localStorage.setItem(k, '{not json'), [STORAGE_KEY]);
  await page.goto(PAGE);
  await expect(hexField(page)).toHaveValue('#4A55B4');
});

test('reset goes back to the Sereno look, and clears the link and the saved theme', async ({ page }) => {
  const frame = await open(page, '?t=s1.0d9488..lc...&mode=dark');
  await page.getByRole('button', { name: 'Reset to Sereno' }).click();
  await expect.poll(() => look(frame)).toEqual(SERENO);
  await expect(hexField(page)).toHaveValue('#4A55B4');
  expect(new URL(page.url()).search).toBe('');
  expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_KEY)).toBeNull();
  await expect(page.getByRole('button', { name: 'Reset to Sereno' }), 'there is nothing left to reset').toBeDisabled();
});

test('Copy CSS gives the CSS of the theme, and pasting it in another page gives the same look', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const frame = await open(page, '?t=s1.0d9488..lc...');
  await page.getByRole('button', { name: 'Copy CSS' }).click();
  await expect(toast(page, 'CSS copied')).toBeVisible();
  const css = await page.evaluate(() => navigator.clipboard.readText());
  expect(css).toContain('--brand-600: #0D9488');
  expect(css).toContain('--radius-factor: 1.5');
  expect(await page.evaluate(() => document.querySelector('pre')?.textContent), 'what is shown is what is copied').toBe(css);
  const previewed = await look(frame);

  // the same CSS, in an app page that knows nothing about the playground (a docs component page): the same button
  await page.goto('/design-system/core/button/');
  await page.addStyleTag({ content: NO_TRANSITIONS });
  await page.addStyleTag({ content: css });
  const button = page.locator('[data-example-preview] button').first();
  const pasted = await button.evaluate((el) => {
    const s = getComputedStyle(el);
    return { background: s.backgroundColor, height: s.height, radius: s.borderTopLeftRadius };
  });
  expect(pasted).toEqual(previewed);
  expect(pasted.background).toBe(TEAL);
});

test('Copy JSON and Copy link', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, '?t=s1.0d9488..md...&mode=dark');
  await page.getByRole('button', { name: 'Copy JSON' }).click();
  await expect(toast(page, 'JSON copied')).toBeVisible();
  const json = JSON.parse(await page.evaluate(() => navigator.clipboard.readText()));
  expect(json.options).toMatchObject({ brand: '#0d9488', radius: 'medium', density: 'default' });
  expect(json.variables.root['--brand-600'].toLowerCase()).toBe('#0d9488');

  await page.getByRole('button', { name: 'Copy link' }).click();
  await expect(toast(page, 'Link copied')).toBeVisible();
  const link = new URL(await page.evaluate(() => navigator.clipboard.readText()));
  expect(link.pathname).toBe(PAGE);
  expect(link.searchParams.get('t')).toBe('s1.0d9488..md...');
  expect(link.searchParams.get('mode')).toBe('dark');
});

test('the Copy link button is level with the Share code field, and its hint is under both', async ({ page }) => {
  await open(page);
  const field = shareCode(page);
  const button = page.getByRole('button', { name: 'Copy link' });
  await field.scrollIntoViewIfNeeded();
  // The box the eye sees as the field (its border and padding), which is the parent of the <input>: the <input> itself is only the line of text inside it.
  const f = (await field.locator('..').boundingBox())!;
  const b = (await button.boundingBox())!;
  // The row is `align-items: flex-end`, so a hint inside the field (the row's last line) would pull the button a line below the input.
  expect(Math.abs(f.y - b.y), `the field starts at ${f.y} and the button at ${b.y}`).toBeLessThan(1);
  expect(Math.abs(f.y + f.height - (b.y + b.height)), 'and they end together').toBeLessThan(1);
  const hint = (await page.getByText('It is in the link too').boundingBox())!;
  expect(hint.y, 'the hint is under the row').toBeGreaterThanOrEqual(f.y + f.height);
  await expect(field).toHaveAccessibleDescription(/restores this theme/);
});

test('the docs sidebar has the page, and it is the current one', async ({ page }) => {
  await open(page);
  const entry = page.getByRole('link', { name: 'Theme playground' });
  await expect(entry.first()).toBeVisible();
  await expect(entry.first()).toHaveAttribute('aria-current', 'page');
});

test('on a phone the page fits: nothing is wider than the screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await open(page, '?t=s1.0d9488..ld.Lora.DM_Sans.');
  const wide = await page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll('.cv-article section, .cv-article iframe, .cv-article pre, .cv-article input, .cv-article [role="combobox"]')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > window.innerWidth + 0.5) out.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} ends at ${Math.round(r.right)}`);
    }
    return { out, scroll: document.documentElement.scrollWidth, width: window.innerWidth };
  });
  expect(wide.out).toEqual([]);
  expect(wide.scroll).toBeLessThanOrEqual(wide.width);
  // the controls are usable at that width: tap targets of at least 40px
  for (const name of ['Density', 'Heading font', 'Body font']) {
    const box = await page.getByRole('combobox', { name }).boundingBox();
    expect(box!.height, name).toBeGreaterThanOrEqual(40);
  }
});
