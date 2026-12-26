import { test, expect } from '@playwright/test';

/**
 * An unknown address shows our 404 in both static exports (#240), not Next's: `serve` answers it with `out/404.html`. The demo is the second
 * web server of playwright.config.ts. Not a pixel test: the `layout` project runs it.
 */
const SITES = [
  { site: 'docs', url: '/design-system/forms/no-such-component/', back: 'Go to the overview', href: '/design-system/' },
  { site: 'demo', url: 'http://localhost:4174/no-such-screen/', back: 'Back to the demo', href: '/' },
];

for (const { site, url, back, href } of SITES) {
  // The case that was unreadable: the system in one theme and the site in the other.
  for (const [system, chosen] of [['dark', 'light'], ['light', 'dark']] as const) {
    test(`${site}: the 404 follows the ${chosen} theme of the site on a ${system} system`, async ({ page }) => {
      await page.addInitScript((theme) => localStorage.setItem('theme', theme), chosen);
      await page.emulateMedia({ colorScheme: system });
      const response = await page.goto(url);
      expect(response!.status()).toBe(404);
      await expect(page.locator('html')).toHaveAttribute('data-theme', chosen);
      const heading = page.getByRole('heading', { level: 1, name: 'This page does not exist' });
      await expect(heading).toBeVisible();
      // Dark text on a light page and the other way round, as the theme says and not as the system does.
      const [text, ground] = await heading.evaluate((h) => {
        let el: Element | null = h;
        while (el && getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)') el = el.parentElement;
        const light = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).reduce((sum, c) => sum + Number(c), 0) / 3;
        return [light(getComputedStyle(h).color), light(getComputedStyle(el ?? document.body).backgroundColor)];
      });
      expect(chosen === 'light' ? ground - text : text - ground).toBeGreaterThan(128);
    });
  }

  test(`${site}: the 404 leads back, and fits a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    const link = page.getByRole('link', { name: back });
    await expect(link).toHaveAttribute('href', href);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`:417\\d${href}$`));
  });
}
