import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The element defaults of `@sereno-ds/tokens/base.css` live in `@layer base` (#230): a utility class of the app wins over them, and headings and links
 * keep the Sereno look next to Tailwind's preflight, whichever stylesheet comes first. Only the cascade is under test, so the page is built here from the
 * real token files and a copy of the few preflight and utility rules that matter (no Tailwind dependency). Not a pixel test: the `layout` project runs it.
 */

const TOKENS = join(__dirname, '../../../packages/tokens');
const css = (name: string) => readFileSync(join(TOKENS, name), 'utf8');
const variables = css('tokens.css').replace(/@import url\("\.\/([a-z]+)\.css"\);/g, (_, name: string) => (name === 'base' ? '' : css(`${name}.css`)));
const base = css('base.css');

/** The shape of what Tailwind v4 sends: the layer order, its preflight in `base`, its utilities in `utilities`. */
const tailwind = `
@layer theme, base, components, utilities;
@layer base {
  *, ::before, ::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
  h1, h2, h3, h4, h5, h6 { font-size: inherit; font-weight: inherit; }
  a { color: inherit; -webkit-text-decoration: inherit; text-decoration: inherit; }
}
@layer utilities {
  .u-white { color: rgb(255, 255, 255); }
  .u-underline { text-decoration-line: underline; }
  .u-red { color: rgb(255, 0, 0); }
  .u-gap { margin-bottom: 16px; }
  .u-normal { font-weight: 400; }
}`;

const body = `
<a id="link" href="#">Plain link</a>
<a id="utility-link" class="u-white u-underline" href="#">Link with utilities</a>
<h2 id="heading">Plain heading</h2>
<h2 id="utility-heading" class="u-red u-gap u-normal">Heading with utilities</h2>`;

const show = (page: Page, ...sheets: string[]) => page.setContent(`<!doctype html>${[variables, ...sheets].map((s) => `<style>${s}</style>`).join('')}<body>${body}</body>`);

const style = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((el) => {
    const s = getComputedStyle(el);
    return { color: s.color, underline: s.textDecorationLine, weight: s.fontWeight, margin: s.marginBottom };
  });

/** A token as the computed colour it resolves to. */
const token = (page: Page, name: string) =>
  page.evaluate((n) => {
    const probe = document.body.appendChild(document.createElement('span'));
    probe.style.color = `var(${n})`;
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, name);

async function expectSerenoDefaults(page: Page) {
  expect(await style(page, 'link')).toMatchObject({ color: await token(page, '--text-link'), underline: 'none' });
  expect(await style(page, 'heading')).toMatchObject({ color: await token(page, '--text-primary'), weight: '700', margin: '0px' });
}

for (const [order, sheets] of [
  ['the design system before Tailwind', [base, tailwind]],
  ['Tailwind before the design system', [tailwind, base]],
] as const) {
  test(`with ${order}: the Sereno look holds and a utility class wins over it`, async ({ page }) => {
    await show(page, ...sheets);
    await expectSerenoDefaults(page);
    expect(await style(page, 'utility-link')).toMatchObject({ color: 'rgb(255, 255, 255)', underline: 'underline' });
    expect(await style(page, 'utility-heading')).toMatchObject({ color: 'rgb(255, 0, 0)', weight: '400', margin: '16px' });
    await page.locator('#utility-link').hover();
    expect((await style(page, 'utility-link')).color, 'the utility also wins on hover').toBe('rgb(255, 255, 255)');
  });
}

test('without Tailwind the look is the same, and a link still underlines on hover', async ({ page }) => {
  await show(page, base);
  await expectSerenoDefaults(page);
  await page.locator('#link').hover();
  expect(await style(page, 'link')).toMatchObject({ color: await token(page, '--text-link-hover'), underline: 'underline' });
});

test('CSS an app writes outside any layer beats the defaults, even when it was loaded first', async ({ page }) => {
  await show(page, 'a { color: rgb(0, 128, 0); }', base);
  expect((await style(page, 'link')).color).toBe('rgb(0, 128, 0)');
});
