import { test, expect, type Locator } from '@playwright/test';

/**
 * The cards of the overview (`/design-system/`) lead to a component page, so they say so before the click: on hover and on keyboard focus a card
 * rises 2px, its shadow grows from `--shadow-sm` to `--shadow-md` and its border takes a touch of the brand colour (`.ds-overview-card` in globals.css).
 * The link is the name of the component, stretched over the whole card; the picture above it is `inert`, because it has buttons and fields of its own.
 * Under `prefers-reduced-motion: reduce` it does not move, but the shadow and the border still answer, so the state change is not lost.
 *
 * Not a pixel test (it reads computed styles): the `layout` project runs it.
 */

const LIFTED = 'matrix(1, 0, 0, 1, 0, -2)';

const read = (card: Locator) =>
  card.evaluate((el) => {
    const s = getComputedStyle(el);
    return { transform: s.transform, shadow: s.boxShadow, border: s.borderTopColor };
  });

test('a card lifts on hover, grows its shadow and warms its border, and comes back', async ({ page }) => {
  await page.goto('/design-system/');
  const card = page.locator('.ds-overview-card').first();
  await card.scrollIntoViewIfNeeded();
  const rest = await read(card);
  expect(rest.transform, 'at rest it does not move').toBe('none');

  await card.hover();
  await expect.poll(async () => (await read(card)).transform, 'it rises 2px').toBe(LIFTED);
  const hovered = await read(card);
  expect(hovered.shadow, 'the shadow grows').not.toBe(rest.shadow);
  expect(hovered.border, 'the border takes the brand colour').not.toBe(rest.border);

  await page.mouse.move(0, 0);
  await expect.poll(async () => (await read(card)).transform, 'it settles back').toBe('none');
  expect((await read(card)).shadow).toBe(rest.shadow);
});

test('keyboard focus does what the mouse does', async ({ page }) => {
  await page.goto('/design-system/');
  const card = page.locator('.ds-overview-card').first();
  await card.scrollIntoViewIfNeeded();
  const rest = await read(card);
  await page.keyboard.press('Tab'); // marks the input as a keyboard, so the focus counts as :focus-visible
  await card.locator('.ds-overview-link').focus();
  await expect.poll(async () => (await read(card)).transform).toBe(LIFTED);
  expect((await read(card)).shadow).not.toBe(rest.shadow);
});

test('under reduced motion the card does not move, but its shadow and border still answer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/design-system/');
  const card = page.locator('.ds-overview-card').first();
  await card.scrollIntoViewIfNeeded();
  const rest = await read(card);
  await card.hover();
  await expect.poll(async () => (await read(card)).shadow, 'the shadow answers').not.toBe(rest.shadow);
  const hovered = await read(card);
  expect(hovered.transform, 'no movement').toBe('none');
  expect(hovered.border, 'the border answers').not.toBe(rest.border);
});

test('every card keeps its border and shadow at rest (they moved from the inline style to the class)', async ({ page }) => {
  await page.goto('/design-system/');
  const all = await page.locator('.ds-overview-card').evaluateAll((els) =>
    els.map((el) => {
      const s = getComputedStyle(el);
      return { width: s.borderTopWidth, style: s.borderTopStyle, shadow: s.boxShadow };
    }),
  );
  expect(all.length, 'the overview lists the components').toBeGreaterThan(20);
  for (const c of all) {
    expect(c.width).toBe('1px');
    expect(c.style).toBe('solid');
    expect(c.shadow).not.toBe('none');
  }
});

test('the whole card is the link: a click on its picture opens the component', async ({ page }) => {
  await page.goto('/design-system/');
  const card = page.locator('.ds-overview-card').first();
  const href = await card.locator('.ds-overview-link').getAttribute('href');
  await card.locator('.ds-preview').click({ force: true }); // the link lies over the picture and takes the click
  await expect(page).toHaveURL(new RegExp(`${href}/?$`));
});

test('the pictures are out of the way of the keyboard and of screen readers', async ({ page }) => {
  await page.goto('/design-system/');
  const cards = await page.locator('.ds-overview-card').count();
  await expect(page.locator('.ds-overview-card .ds-preview[inert][aria-hidden="true"]')).toHaveCount(cards);
  await expect(page.locator('.ds-preview-content > *').first()).toBeAttached(); // drawn after hydration
});
