import { test, expect, type Page } from '@playwright/test';

/**
 * The theme engine applied to a real page (#200): the CSS of `createTheme()` loaded after the tokens moves the components, in the light theme and in
 * the dark one, and the semantic overrides made for the light theme do not leak into the dark one. Not a pixel test (it reads computed values): the
 * `layout` project runs it.
 */

const PAGE = '/design-system/core/button/';
// The package is ESM only (`exports` has the `import` condition), and Playwright loads this file as CommonJS: a dynamic import() is what reaches it.
type Engine = typeof import('@sereno-ds/tokens/theme');
let engine: Engine;
let theme: ReturnType<Engine['createTheme']>;
const root = (name: string) => theme.variables.root[name].toLowerCase();

test.beforeAll(async () => {
  engine = await import('@sereno-ds/tokens/theme');
  theme = engine.createTheme({ brand: '#0D9488', radius: 'none', density: 'compact' });
});

const token = (page: Page, name: string) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim().toLowerCase(), name);

test('the CSS of createTheme moves the components: the brand, the roundness and the density', async ({ page }) => {
  await page.goto(PAGE);
  await page.addStyleTag({ content: '*,*::before,*::after { transition: none !important; }' }); // a colour is not read half way through its transition
  const button = page.locator('[data-example-preview] button').first();
  const look = () => button.evaluate((el) => {
    const s = getComputedStyle(el);
    return { background: s.backgroundColor, height: s.height, radius: s.borderTopLeftRadius };
  });
  expect(await look(), 'the Sereno look first').toEqual({ background: 'rgb(74, 85, 180)', height: '40px', radius: '10px' });

  await page.addStyleTag({ content: theme.css });
  expect(await look()).toEqual({ background: 'rgb(13, 148, 136)', height: '36px', radius: '0px' }); // #0D9488, 40 x 0.9, factor 0
});

test('a semantic override made for the light theme does not reach the dark theme', async ({ page }) => {
  await page.goto(PAGE);
  // next-themes puts the stored theme back on `data-theme` when the page hydrates, which `load` does not wait for: set before that, `dark` was
  // overwritten with `light`. The header's theme toggle takes its real label only once it is mounted, so it says the page has hydrated.
  await page.waitForSelector('[aria-label^="Mudar para tema"]', { state: 'attached' });
  await page.addStyleTag({ content: theme.css });
  // teal is too light for brand text on white and on the hover grey: in the light theme the text colour reads a darker step
  expect(theme.variables.light['--text-brand']).toBe('var(--brand-800)');
  expect(await token(page, '--text-brand'), 'light: the darker step').toBe(root('--brand-800'));

  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  expect(await token(page, '--text-brand'), 'dark: its own default step, not the light override').toBe(root('--brand-300'));

  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
  expect(await token(page, '--text-brand'), 'back to light').toBe(root('--brand-800'));
});

test('the Sereno look, as createTheme() makes it, changes nothing', async ({ page }) => {
  await page.goto(PAGE);
  const names = ['--brand-600', '--accent-500', '--radius-factor', '--scaling', '--text-brand', '--interactive-primary', '--interactive-accent-fg'];
  const before = await Promise.all(names.map((n) => token(page, n)));
  await page.addStyleTag({ content: engine.createTheme().css });
  expect(await Promise.all(names.map((n) => token(page, n)))).toEqual(before);
});
