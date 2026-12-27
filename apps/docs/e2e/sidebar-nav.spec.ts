import { expect, type Page, test } from '@playwright/test';

// What jsdom cannot see in the third level of `SidebarNav` (#243): the folding, where the flyout ends up when a group opens
// inside it, and whether the browser still follows a link whose flyout closes on the same click.

async function levels(page: Page) {
  await page.goto('/design-system/navigation/sidebar-nav/');
  await page.locator('[aria-label^="Mudar para tema"]').first().waitFor(); // hydrated
  return page.locator('section').filter({ has: page.getByRole('heading', { name: 'Three levels' }) });
}

/** The flyout of the collapsed rail, opened on `Settings`. */
async function flyout(page: Page) {
  const example = await levels(page);
  await example.getByRole('button', { name: 'Collapse' }).click();
  const icon = example.getByRole('button', { name: 'Settings' });
  await icon.evaluate((el) => el.scrollIntoView({ block: 'end' }));
  await icon.hover();
  return page.getByRole('menu', { name: 'Settings' });
}

test('a group folds with motion, and its rows leave the page once it is closed', async ({ page }) => {
  const example = await levels(page);
  const email = example.getByRole('button', { name: 'Email' });
  const sendgrid = example.getByRole('link', { name: 'SendGrid' });
  await expect(sendgrid).toBeVisible();
  await email.click();
  await expect(sendgrid).toHaveCount(0);

  const heights = await email.evaluate(async (button) => {
    (button as HTMLElement).click();
    const height = () => button.parentElement!.getBoundingClientRect().height;
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    await frame();
    await frame();
    const early = height();
    await new Promise((done) => setTimeout(done, 500));
    return { early, settled: height() };
  });
  expect(heights.settled, 'the two rows are showing').toBeGreaterThan(90);
  expect(heights.early, 'it got there over several frames').toBeLessThan(heights.settled - 5);
});

test('the third level opens inside the flyout, which stays in the window', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 560 });
  const menu = await flyout(page);
  const email = menu.getByRole('button', { name: 'Email' });
  await email.click(); // closed
  await expect(menu.getByRole('link', { name: 'SendGrid' })).toHaveCount(0);
  await email.click(); // open again
  await expect(menu.getByRole('link', { name: 'SendGrid' })).toBeVisible();
  await expect(page.getByRole('menu')).toHaveCount(1);
  await expect.poll(async () => menu.evaluate((el) => window.innerHeight - el.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(7);
});

test('a link in the flyout is followed, and the flyout closes', async ({ page }) => {
  const menu = await flyout(page);
  await menu.getByRole('link', { name: 'Resend' }).click();
  await expect(page).toHaveURL(/#email-resend$/);
  await expect(menu).toHaveCount(0);
});

test('in high contrast the current row is underlined, at the first level and at the third', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  const example = await levels(page);
  const line = (name: string) => example.getByRole('link', { name }).evaluate((el) => getComputedStyle(el).textDecorationLine);
  await expect.poll(() => line('SendGrid')).toBe('underline');
  expect(await line('Resend')).toBe('none');
  await example.getByRole('link', { name: 'Health' }).click();
  await expect.poll(() => line('Health')).toBe('underline');
  expect(await line('SendGrid')).toBe('none');
});
