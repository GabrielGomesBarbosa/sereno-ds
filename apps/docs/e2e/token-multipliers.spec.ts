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

// The colour swatch of the theme controls follows the roundness: a circle at Full, square at None. The native colour input draws a swatch
// of its own, with padding, a border and square corners, so the radius of the input never reached the colour (at Full the field was a pill
// and its colour a small rounded square). Its pixels are read, not its computed style: Chromium does not report the pseudo-elements of a
// colour input.
test('the colour swatch of the theme controls follows the roundness (a circle at 3, square at 0) and sits in its field with the same space all round', async ({ page }) => {
  await page.goto('/design-system/theme/');
  const swatch = page.locator('input[type="color"]').first();
  await swatch.scrollIntoViewIfNeeded();
  const hex = await swatch.evaluate((el) => (el as HTMLInputElement).value); // "#4a55b4"
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  /** True when the pixel `inset` px from the top-left corner of the swatch box has the colour of the swatch. */
  const cornerHasColour = async (inset: number) => {
    const box = (await swatch.boundingBox())!;
    const png = (await page.screenshot({ clip: box })).toString('base64');
    const [r, g, b] = await page.evaluate(
      async ([data, at, width]) => {
        const img = new Image();
        img.src = `data:image/png;base64,${data}`;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const scale = img.width / (width as number); // 2 on a retina screen
        const px = Math.round((at as number) * scale);
        return Array.from(ctx.getImageData(px, px, 1, 1).data);
      },
      [png, inset, box.width] as const,
    );
    return Math.abs(r - rgb[0]) + Math.abs(g - rgb[1]) + Math.abs(b - rgb[2]) < 12;
  };

  /** The space between the swatch and the border of its field, above, below and at the right: it has to be the same, or the circle does not fit the curve. */
  const spaceAround = () =>
    swatch.evaluate((el) => {
      const s = el.getBoundingClientRect();
      let field = el.parentElement;
      while (field && parseFloat(getComputedStyle(field).borderTopWidth) < 1) field = field.parentElement;
      const f = field!.getBoundingClientRect();
      return { top: s.top - f.top, bottom: f.bottom - s.bottom, right: f.right - s.right };
    });
  const sameSpaceAllRound = async (when: string) => {
    const { top, bottom, right } = await spaceAround();
    expect(Math.abs(top - bottom), `${when}: the same space above and below (${top}, ${bottom})`).toBeLessThan(0.6);
    expect(Math.abs(top - right), `${when}: the same space at the right as above (${top}, ${right})`).toBeLessThan(0.6);
  };

  await setOnRoot(page, '--radius-factor', '0');
  expect(await cornerHasColour(1), 'square at 0: the corner of the box has the colour').toBe(true);
  await sameSpaceAllRound('at 0');
  await setOnRoot(page, '--radius-factor', '3');
  expect(await cornerHasColour(1), 'a circle at 3: the corner of the box is the field, not the colour').toBe(false);
  expect(await cornerHasColour(18), 'and the middle has the colour').toBe(true);
  await sameSpaceAllRound('at 3');

  // The field is as tall as the density makes it (--scaling 0.9, 1, 1.1 is Compact, Default, Comfortable): the swatch is made from the
  // same tokens, so it has the same 2px all round in each of them. A fixed size fitted only the default and left the swatch over the
  // border of a compact field.
  for (const scaling of ['0.9', '1', '1.1']) {
    await setOnRoot(page, '--scaling', scaling);
    await sameSpaceAllRound(`at scaling ${scaling}`);
    const { top } = await spaceAround();
    expect(top, `at scaling ${scaling} the swatch is inside the border of the field`).toBeGreaterThanOrEqual(1.5);
  }
});
