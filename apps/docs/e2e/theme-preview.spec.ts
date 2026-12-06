import { test, expect, type Page } from '@playwright/test';
import { CURATED_FONTS } from '../src/design-system/fonts';

/**
 * The theme preview page (#201, `/theme-preview/`): one screen of real components painted with the theme its URL describes, the target of the
 * iframe of the playground (#203). Not a pixel test (it reads computed values): the `layout` project runs it.
 */

const PREVIEW = '/theme-preview/';
const SERENO = { background: 'rgb(74, 85, 180)', height: '40px', radius: '10px' };

/**
 * The theme of the URL is applied by an effect after hydration (it injects the `<style>` the engine wrote), a moment after the page's `load`: a value read
 * straight after `page.goto` can still be the Sereno one (it was, once, in CI: `?font=Poppins` read as Manrope). So every read waits for that `<style>` first.
 */
const themed = (page: Page) => page.waitForSelector('#sereno-theme-preview', { state: 'attached' });

/** The first button of the screen (the primary "New appointment"), read once its colour is not half way through a transition. */
async function look(page: Page) {
  await themed(page);
  await page.addStyleTag({ content: '*,*::before,*::after { transition: none !important; }' });
  return page.locator('main button').first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { background: s.backgroundColor, height: s.height, radius: s.borderTopLeftRadius };
  });
}

const token = async (page: Page, name: string, on: 'html' | 'body' = 'html') => {
  await themed(page);
  return page.evaluate(([n, el]) => getComputedStyle(el === 'html' ? document.documentElement : document.body).getPropertyValue(n).trim().toLowerCase(), [name, on] as const);
};

test('the URL moves the components: the brand, the roundness and the density', async ({ page }) => {
  await page.goto(`${PREVIEW}?brand=0d9488&radius=none&density=compact`);
  expect(await look(page)).toEqual({ background: 'rgb(13, 148, 136)', height: '36px', radius: '0px' });
});

test('without parameters it is the Sereno look', async ({ page }) => {
  await page.goto(PREVIEW);
  expect(await look(page)).toEqual(SERENO);
  expect(await page.evaluate(() => document.body.hasAttribute('data-theme')), 'no mode in the URL: the body keeps the visitor’s theme').toBe(false);
});

test('a value that is not understood is ignored, and nothing in it reaches the stylesheet', async ({ page }) => {
  // a half typed colour, names that are not a radius or a density, a family name that tries to break out of its declaration, a mode that does not exist
  const hostile = encodeURIComponent('Poppins;}body{display:none}');
  await page.goto(`${PREVIEW}?brand=zzz&accent=12&radius=huge&density=x&font=${hostile}&mono=${hostile}&mode=sepia`);
  expect(await look(page)).toEqual(SERENO);
  expect(await token(page, '--font-body')).not.toContain('poppins');
  expect(await page.evaluate(() => document.getElementById('sereno-theme-preview')?.textContent ?? '')).not.toContain('display:none');
  expect(await page.locator('main').isVisible(), 'the page still shows').toBe(true);
  expect(await page.evaluate(() => document.body.hasAttribute('data-theme'))).toBe(false);
});

test('a value that is not understood does not take its valid neighbours with it', async ({ page }) => {
  // a half typed colour next to a good radius and density: the radius and the density still apply, the colour stays the Sereno one
  await page.goto(`${PREVIEW}?brand=0d94&radius=none&density=compact`);
  expect(await look(page)).toEqual({ ...SERENO, height: '36px', radius: '0px' });
});

test('a font family is applied to the display and the body variables', async ({ page }) => {
  // names the docs do not ship are left as the theme wrote them (loading such a font is the page's job)
  await page.goto(`${PREVIEW}?font=Poppins&mono=Fira%20Code`);
  expect(await token(page, '--font-display')).toContain('"poppins"');
  expect(await token(page, '--font-body')).toContain('"poppins"');
  expect(await token(page, '--font-mono')).toContain('"fira code"');
  // `display` and `body` win over `font`
  await page.goto(`${PREVIEW}?font=Poppins&display=Merriweather`);
  expect(await token(page, '--font-display')).toContain('"merriweather"');
  expect(await token(page, '--font-body')).toContain('"poppins"');
});

test('a family the docs ship is reached through its next/font variable, not by name', async ({ page }) => {
  await page.goto(`${PREVIEW}?display=Source%20Sans%203&body=DM%20Sans`);
  const family = (v: string) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).split(',')[0].trim(), v);
  // `"DM Sans"` is not a name the browser knows on this site (next/font generates `dmSans` for the file), so the variable has to hold the generated one
  expect(await token(page, '--font-display')).not.toContain('"source sans 3"');
  expect(await token(page, '--font-body')).not.toContain('"dm sans"');
  expect(await family('--font-display')).toBe(await family('--font-source-sans-3'));
  expect(await family('--font-body')).toBe(await family('--font-dm-sans'));
  // and the generic stack the engine wrote stays behind it
  expect(await token(page, '--font-display')).toContain('system-ui');
});

// Every family of the list the playground offers (#202): served from this site, loaded, and with the weights the components use.
for (const font of CURATED_FONTS) {
  test(`${font.name} is served from this site and loads`, async ({ page, baseURL }) => {
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    const kind = font.suits.includes('body') ? 'body' : 'mono';
    await page.goto(`${PREVIEW}?${kind}=${encodeURIComponent(font.name)}`);
    const unquote = (s: string) => s.trim().replace(/^["']|["']$/g, '');
    // the first family a `next/font` variable holds is the one it generated for the file
    const family = unquote(await page.evaluate((v) => getComputedStyle(document.documentElement).getPropertyValue(v).split(',')[0], font.cssVar));
    expect(family, `${font.cssVar} is set on <html>`).not.toBe('');
    const face = () =>
      page.evaluate((f) => {
        const hit = [...document.fonts].find((x) => x.family.replace(/^["']|["']$/g, '') === f && x.status === 'loaded');
        return hit ? { weight: hit.weight } : null;
      }, family);
    await expect.poll(face, { message: `${font.name} (${family}) loaded` }).not.toBeNull();
    if (!['Inter', 'Manrope', 'JetBrains Mono'].includes(font.name)) expect((await face())?.weight, 'the weights the components use').toBe('400 700');
    // nothing left the site (a CDN, Google Fonts), and the file came from the build's own media folder
    const origin = new URL(baseURL!).origin;
    expect(requests.filter((u) => !u.startsWith('data:') && new URL(u).origin !== origin), 'requests to another origin').toEqual([]);
    expect(requests.some((u) => /\/_next\/static\/media\/.+\.woff2$/.test(u)), 'the woff2 request').toBe(true);
  });
}

test('the mode is the page’s own: the docs’ choice in localStorage is not touched', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'));
  await page.goto(`${PREVIEW}?mode=dark`);
  await themed(page);
  await page.addStyleTag({ content: '*,*::before,*::after { transition: none !important; }' });
  expect(await page.evaluate(() => document.body.getAttribute('data-theme'))).toBe('dark');
  expect(await page.evaluate(() => localStorage.getItem('theme')), 'the docs shell around an iframe would flip if this changed').toBe('light');
  expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme'))).toBe('light');
  expect(await token(page, '--bg-canvas', 'body'), 'dark canvas').not.toBe(await token(page, '--bg-canvas', 'html'));
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('main')!.parentElement!).backgroundColor), 'the page paints the dark canvas').not.toBe('rgb(255, 255, 255)');
});

test('the popups, which live under <body>, follow the theme', async ({ page }) => {
  await page.goto(`${PREVIEW}?radius=none&mode=dark`);
  await themed(page);
  await page.addStyleTag({ content: '*,*::before,*::after { transition: none !important; }' });
  await page.getByRole('button', { name: 'Open a dialog' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => getComputedStyle(el).borderTopLeftRadius), 'radius none reaches the dialog').toBe('0px');
  expect(await dialog.evaluate((el) => el.closest('main')), 'the dialog is portalled out of the screen').toBeNull();
});

test('the playground changes the theme by message, without reloading', async ({ page }) => {
  // The real setup of #203: the docs page is the host and the preview is its iframe (same origin).
  await page.goto('/design-system/');
  await page.evaluate((src) => {
    const frame = document.createElement('iframe');
    frame.id = 'preview';
    frame.src = src;
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999;background:#fff';
    document.body.appendChild(frame);
  }, `${PREVIEW}?density=default`);
  const frame = page.frameLocator('#preview');
  const read = () => frame.locator('main button').first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { background: s.backgroundColor, height: s.height, radius: s.borderTopLeftRadius };
  });
  await expect(frame.locator('main')).toBeVisible();
  await frame.locator('body').evaluate(() => {
    const style = document.createElement('style');
    style.textContent = '*,*::before,*::after { transition: none !important; }';
    document.head.appendChild(style);
    (window as unknown as { marker: string }).marker = 'same document';
  });
  expect(await read()).toEqual(SERENO);

  const send = (search: string) => page.evaluate((s) => (document.getElementById('preview') as HTMLIFrameElement).contentWindow!.postMessage({ type: 'sereno-theme', search: s }, window.location.origin), search);
  await send('brand=0d9488&radius=large&density=comfortable');
  await expect.poll(read).toEqual({ background: 'rgb(13, 148, 136)', height: '44px', radius: '15px' });
  expect(await frame.locator('body').evaluate(() => (window as unknown as { marker?: string }).marker), 'the iframe was not reloaded').toBe('same document');

  // a message that is not ours, or has the wrong shape, changes nothing
  await page.evaluate(() => (document.getElementById('preview') as HTMLIFrameElement).contentWindow!.postMessage({ type: 'other', search: 'brand=ff0000' }, window.location.origin));
  await page.evaluate(() => (document.getElementById('preview') as HTMLIFrameElement).contentWindow!.postMessage({ type: 'sereno-theme', search: 42 }, window.location.origin));
  await page.waitForTimeout(200);
  expect((await read()).background).toBe('rgb(13, 148, 136)');

  await send('');
  await expect.poll(read).toEqual(SERENO);
});
