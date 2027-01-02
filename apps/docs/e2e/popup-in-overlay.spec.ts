import { expect, test, type Locator, type Page } from '@playwright/test';

/*
 * A popup opened while its Dialog or Drawer is still coming in has to end up on its field (#256). The
 * entrance is made slow so that the popup is always opened in the middle of it; the slide is the Drawer's
 * animation, put on the same dialog. jsdom has neither layout nor animations.
 */

const ENTRANCES = {
  'a Dialog popping in': '',
  'a Drawer sliding in': '[role=dialog] { animation: sereno-drawer-in-right 1200ms linear !important; }',
};

const FIELDS = [
  { name: 'Select', index: 0, sameWidth: true },
  { name: 'Autocomplete', index: 1, sameWidth: true },
  { name: 'DatePicker', index: 2, sameWidth: false }, // a calendar has a width of its own
];

/** How far what was portalled to <body> is from the field it hangs from. */
const offset = (field: Locator) =>
  field.evaluate((el) => {
    const popup = [...document.body.children].filter((c) => !c.contains(el) && getComputedStyle(c).position === 'fixed').at(-1);
    if (!popup) return null;
    const at = el.getBoundingClientRect();
    const box = popup.getBoundingClientRect();
    return { left: Math.round(Math.abs(box.left - at.left)), width: Math.round(Math.abs(box.width - at.width)) };
  });

const openWhileEntering = async (page: Page, css: string, index: number) => {
  await page.goto('/design-system/feedback/dialog/');
  await page.addStyleTag({ content: `:root { --duration-normal: 1200ms !important; } ${css}` });
  await page.getByRole('button', { name: 'Open dialog' }).last().click();
  const field = page.getByRole('dialog').locator('.sereno-field').nth(index);
  // Events from the page: Playwright's own click would wait for the entrance to be over. `Select` opens on a
  // click only after a pointer went down on it.
  await field.evaluate((el) => {
    const control = (el.matches('button') ? (el as HTMLElement) : el.querySelector<HTMLElement>('input, button'))!;
    control.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    control.click();
  });
  return field;
};

for (const [entrance, css] of Object.entries(ENTRANCES)) {
  for (const { name, index, sameWidth } of FIELDS) {
    test(`${name}, opened during ${entrance}, ends up on its field`, async ({ page }) => {
      const field = await openWhileEntering(page, css, index);
      expect(await page.getByRole('dialog').first().evaluate((el) => el.getAnimations().length), 'still coming in').toBeGreaterThan(0);
      await page.waitForFunction(() => document.getAnimations().length === 0);
      await expect.poll(() => offset(field)).toMatchObject(sameWidth ? { left: 0, width: 0 } : { left: 0 });
    });
  }
}
