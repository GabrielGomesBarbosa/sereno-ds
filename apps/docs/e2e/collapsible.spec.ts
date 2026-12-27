import { expect, type Page, test } from '@playwright/test';

// What jsdom cannot see in `Collapsible` and `Accordion` (#242): the stylesheet hides closed content, animates it, and
// stops clipping once it is open.

async function open(page: Page, slug: 'collapsible' | 'accordion') {
  await page.goto(`/design-system/core/${slug}/`);
  await page.locator('[aria-label^="Mudar para tema"]').first().waitFor(); // hydrated
}

test('closed content is hidden and cannot take the focus; open, it can', async ({ page }) => {
  await open(page, 'collapsible');
  const trigger = page.getByRole('button', { name: /^Resend/ });
  const field = page.getByLabel('API key');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(field).toBeHidden();
  // Tab goes from the trigger to the button beside it, not into the closed content.
  await trigger.focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Activate' })).toBeFocused();
  await trigger.click();
  await expect(field).toBeVisible();
  await field.focus();
  await expect(field).toBeFocused();
  await trigger.click();
  await expect(field).toBeHidden();
});

test('a list opened inside the content is not clipped', async ({ page }) => {
  await open(page, 'collapsible');
  await page.getByRole('combobox', { name: 'Region' }).click();
  const last = page.getByRole('option', { name: 'European Union' });
  await expect(last).toBeVisible();
  // The list reaches past the bottom of the content: what is drawn on top at its last option is the list itself.
  const onTop = await last.evaluate((option) => {
    const box = option.getBoundingClientRect();
    return option.contains(document.elementFromPoint(box.left + 20, box.top + box.height / 2));
  });
  expect(onTop).toBe(true);
});

test('the clip cuts while closed and lets go once open', async ({ page }) => {
  await open(page, 'collapsible');
  const trigger = page.getByRole('button', { name: /^Resend/ });
  const clip = page.locator(`[id="${await trigger.getAttribute('aria-controls')}"] .sereno-collapse-clip`);
  await expect(clip).toHaveCSS('overflow', 'hidden');
  await trigger.click();
  await expect(clip).toHaveCSS('overflow', 'visible');
  await trigger.click();
  await expect(clip).toHaveCSS('overflow', 'hidden');
});

test('an open block inside a closed one stays hidden', async ({ page }) => {
  await open(page, 'collapsible');
  const visibility = await page.evaluate(() => {
    const host = document.createElement('div');
    host.innerHTML =
      '<div class="sereno-collapse" data-sereno-collapsed=""><div class="sereno-collapse-clip"><div>' +
      '<div class="sereno-collapse"><div class="sereno-collapse-clip"><div><button id="inner">x</button></div></div></div>' +
      '</div></div></div>';
    document.body.append(host);
    return getComputedStyle(document.getElementById('inner')!).visibility;
  });
  expect(visibility).toBe('hidden');
});

test('Accordion: one open at a time, and the arrows move between headers', async ({ page }) => {
  await open(page, 'accordion');
  const pay = page.getByRole('button', { name: 'How can I pay?' });
  const cancel = page.getByRole('button', { name: 'Can I cancel or reschedule?' });
  await expect(pay).toHaveAttribute('aria-expanded', 'true');
  await pay.focus();
  await page.keyboard.press('ArrowDown');
  await expect(cancel).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(cancel).toHaveAttribute('aria-expanded', 'true');
  await expect(pay).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByText('Pix, debit or credit card, or cash at the counter.')).toBeHidden();
});

test('divided: the open text keeps its distance from the line under it', async ({ page }) => {
  await open(page, 'accordion');
  const body = page.locator(".sereno-accordion[data-variant='divided'] .sereno-accordion-content").first();
  await expect(body).toBeVisible();
  // The sides are flush with the page; the bottom is not, or the text sits on the next section's line.
  await expect(body).toHaveCSS('padding-left', '0px');
  await expect(body).not.toHaveCSS('padding-bottom', '0px');
});

test('the open text does not touch the band of a hovered header', async ({ page }) => {
  await open(page, 'accordion');
  for (const variant of ['contained', 'separated']) {
    const body = page.locator(`.sereno-accordion[data-variant='${variant}'] .sereno-accordion-content`).first();
    await expect(body).not.toHaveCSS('padding-top', '0px');
  }
});

test('on a phone the field and its button stay inside the card', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await open(page, 'collapsible');
  const button = page.getByRole('button', { name: 'Pricing options' });
  const right = await button.evaluate((el) => [el.getBoundingClientRect().right, el.closest('.sereno-collapsible')!.getBoundingClientRect().right]);
  expect(right[0]).toBeLessThanOrEqual(right[1]);
});

test('on a phone the header keeps its parts inside the page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page, 'accordion');
  const header = page.getByRole('button', { name: /^Beard/ });
  await expect(header).toBeVisible();
  const outside = await header.evaluate((button) => {
    const box = button.getBoundingClientRect();
    return [...button.querySelectorAll('*')].filter((part) => {
      const r = part.getBoundingClientRect();
      return r.width > 0 && (r.left < box.left - 1 || r.right > box.right + 1);
    }).length;
  });
  expect(outside).toBe(0);
});
