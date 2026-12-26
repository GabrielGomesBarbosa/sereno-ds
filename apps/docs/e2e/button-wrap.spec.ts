import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

/**
 * The label of a `Button` in a narrow place (#231): a flex row that squeezes it does not break the label inside a control of fixed height, and a
 * `fullWidth` button lets a long label wrap and grows with it. jsdom has no layout, so the built component is rendered into a page here, with the real
 * stylesheets. Not a pixel test: the `layout` project runs it.
 */

const ROOT = join(__dirname, '../../..');
const css = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const styles =
  css('packages/tokens/tokens.css').replace(/@import url\("\.\/([a-z]+)\.css"\);/g, (_, name: string) => css(`packages/tokens/${name}.css`)) +
  css('packages/ui/dist/styles.css');

// The package is ESM only and Playwright loads this file as CommonJS: a dynamic import() is what reaches it.
let Button: (typeof import('@sereno-ds/ui'))['Button'];
test.beforeAll(async () => {
  ({ Button } = await import('@sereno-ds/ui'));
});

const SIZES = [
  ['sm', 32],
  ['md', 40],
  ['lg', 48],
  ['xl', 56],
] as const;

const show = (page: Page, element: ReactElement) => page.setContent(`<!doctype html><style>${styles}</style><body>${renderToStaticMarkup(element)}</body>`);

/** The height of the button, the lines its label takes and whether something of it is outside its box. */
const measure = (page: Page) =>
  page.locator('button').evaluate((button) => {
    const label = [...button.childNodes].find((node) => node.nodeType === Node.TEXT_NODE)!;
    const range = document.createRange();
    range.selectNodeContents(label);
    return {
      height: Math.round(button.getBoundingClientRect().height),
      lines: new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size,
      spills: button.scrollWidth > button.clientWidth || button.scrollHeight > button.clientHeight,
    };
  });

for (const [size, height] of SIZES) {
  test(`${size}: a flex row that squeezes the button keeps its label on one line`, async ({ page }) => {
    await show(
      page,
      h(
        'div',
        { style: { display: 'flex', gap: 8, width: 343, alignItems: 'center' } },
        h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 } }, 'https://example.com/booking/clinica-aurora/very-long'),
        h(Button, { size, variant: 'ghost' }, 'Copy link'),
      ),
    );
    expect(await measure(page)).toEqual({ height, lines: 1, spills: false });
  });

  test(`${size}: a fullWidth button wraps a long label and grows with it, and a short one keeps the height of its size`, async ({ page }) => {
    const narrow = (label: string) => h('div', { style: { width: 200 } }, h(Button, { size, fullWidth: true }, label));
    await show(page, narrow('Confirm'));
    expect(await measure(page)).toEqual({ height, lines: 1, spills: false });
    await show(page, narrow('Confirm the booking and send the reminder by message'));
    const long = await measure(page);
    expect(long.lines).toBeGreaterThan(1);
    expect(long.height).toBeGreaterThan(height);
    expect(long.spills).toBe(false);
  });
}

test('a fullWidth button is not stretched by a taller neighbour', async ({ page }) => {
  await show(page, h('div', { style: { display: 'flex', width: 343 } }, h('div', { style: { height: 120, width: 40 } }), h(Button, { fullWidth: true }, 'Confirm')));
  expect((await measure(page)).height).toBe(40);
});
