import { test, expect, type Page } from '@playwright/test';

/**
 * A row inset inside a rounded list is concentric with it (#224): its radius is the list's radius minus the inset (the border plus the padding), so the
 * gap between the two curves is the same all round. A fixed radius for the row looks right only while the two differ by that much (a pixel off at the
 * Sereno look) and drifts as `--radius-factor` grows: at Full the list is 30px round, the row was 18px, and the highlighted row no longer followed the curve.
 *
 * Not a pixel test (it reads computed styles and positions): the `layout` project runs it. It opens the Select, the Autocomplete and the Menu at
 * `--radius-factor` 0, 1 and 3 and checks the first and last row against the corners of the list they are in.
 */

const CASES: Array<{ page: string; open: (page: Page) => Promise<void>; list: string; row: string }> = [
  { page: '/design-system/forms/select/', open: (p) => p.locator('[data-example-preview]').first().getByRole('combobox').first().click(), list: '[role=listbox]', row: '[role=option]' },
  { page: '/design-system/forms/autocomplete/', open: (p) => p.locator('[data-example-preview]').first().getByRole('combobox').first().click(), list: '[role=listbox]', row: '[role=option]' },
  { page: '/design-system/core/menu/', open: (p) => p.locator('[data-example-preview]').first().locator('[aria-haspopup="menu"]').first().click(), list: '[role=menu]', row: '[role=menuitem]' },
];

for (const c of CASES) {
  for (const factor of [0, 1, 3]) {
    test(`${c.page} at --radius-factor ${factor}: the rows are concentric with the list`, async ({ page }) => {
      await page.goto(c.page);
      await page.waitForLoadState('networkidle');
      await page.locator('[data-example-preview]').first().waitFor();
      await page.evaluate((f) => document.documentElement.style.setProperty('--radius-factor', String(f)), factor);
      await page.addStyleTag({ content: '*,*::before,*::after { transition: none !important; animation: none !important; }' });
      await c.open(page);
      const list = page.locator(c.list).first();
      await expect(list).toBeVisible();
      const measured = await list.evaluate((node, rowSel) => {
        const num = (v: string) => parseFloat(v) || 0;
        // The surface is the element that carries the border and the radius: the list itself in the Select and the Menu, the box around it in the Autocomplete.
        let el: HTMLElement = node as HTMLElement;
        while (num(getComputedStyle(el).borderTopWidth) === 0 && el.parentElement) el = el.parentElement;
        const rows = Array.from(el.querySelectorAll<HTMLElement>(rowSel));
        const lr = el.getBoundingClientRect();
        const radius = num(getComputedStyle(el).borderTopLeftRadius);
        const at = (row: HTMLElement, side: 'top' | 'bottom') => {
          const rr = row.getBoundingClientRect();
          const inset = Math.min(rr.left - lr.left, side === 'top' ? rr.top - lr.top : lr.bottom - rr.bottom);
          return { inset, rowRadius: num(getComputedStyle(row).borderTopLeftRadius), expected: Math.max(0, radius - inset) };
        };
        // The list can scroll (the Autocomplete's has many rows): each end is measured with that end scrolled into view.
        (node as HTMLElement).scrollTop = 0;
        const first = rows.length ? at(rows[0], 'top') : null;
        (node as HTMLElement).scrollTop = (node as HTMLElement).scrollHeight;
        const last = rows.length ? at(rows[rows.length - 1], 'bottom') : null;
        return { radius, rows: rows.length, first, last };
      }, c.row);
      expect(measured.rows, 'the list has rows').toBeGreaterThan(0);
      for (const [name, m] of [['first', measured.first], ['last', measured.last]] as const) {
        expect(Math.abs(m!.rowRadius - m!.expected), `${name} row: radius ${m!.rowRadius}px, the list is ${measured.radius}px round and the row is inset ${m!.inset.toFixed(1)}px, so ${m!.expected.toFixed(1)}px is concentric`).toBeLessThan(0.75);
      }
    });
  }
}
