import { expect, test } from '@playwright/test';

/** The click ripple in a real browser (#249): jsdom has no Web Animations and no pseudo-elements to measure. */
test('a click draws the wave on the button, which is left as it was afterwards', async ({ page }) => {
  await page.goto('/design-system/core/button/');
  const save = page.getByRole('button', { name: 'Save', exact: true }).first();
  const state = () =>
    save.evaluate((el) => ({
      position: getComputedStyle(el).position,
      layer: getComputedStyle(el, '::after').content,
      waves: document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement === '::after').length,
      spills: el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight,
    }));

  expect(await state()).toEqual({ position: 'static', layer: 'none', waves: 0, spills: false });
  await save.click();
  expect(await state()).toEqual({ position: 'relative', layer: '""', waves: 1, spills: false });
  await expect.poll(state).toEqual({ position: 'static', layer: 'none', waves: 0, spills: false });
});
