import { test, expect, type Page } from '@playwright/test';

/**
 * A row inside a rounded list has the radius of the list (and of the field the list opens from), so the highlighted row reads as the same shape as the
 * surfaces around it; but never more than half its own height, which is a pill: past that the browser clips the radius and the row stops following the
 * list. A fixed `--radius-sm` for the row drifted as `--radius-factor` moved (#224), and the concentric corner (the list's radius minus the inset) left the
 * row almost square next to a small list (1.4px in a 6px list). At Full the list stops at what its rows can follow (half a row plus the inset), so the
 * rows are pills concentric with it.
 *
 * Not a pixel test (it reads computed styles and positions): the `layout` project runs it. It opens the Select, the Autocomplete and the Menu at
 * `--radius-factor` 0, 0.6, 1, 1.5 and 3 and checks the first and last row against the list they are in.
 */

const CASES: Array<{ page: string; open: (page: Page) => Promise<void>; list: string; row: string }> = [
  { page: '/design-system/forms/select/', open: (p) => p.locator('[data-example-preview]').first().getByRole('combobox').first().click(), list: '[role=listbox]', row: '[role=option]' },
  { page: '/design-system/forms/autocomplete/', open: (p) => p.locator('[data-example-preview]').first().getByRole('combobox').first().click(), list: '[role=listbox]', row: '[role=option]' },
  { page: '/design-system/core/menu/', open: (p) => p.locator('[data-example-preview]').first().locator('[aria-haspopup="menu"]').first().click(), list: '[role=menu]', row: '[role=menuitem]' },
];

for (const c of CASES) {
  for (const factor of [0, 0.6, 1, 1.5, 3]) {
    test(`${c.page} at --radius-factor ${factor}: the rows take the radius of the list, as far as a pill`, async ({ page }) => {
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
          return { inset, rowHeight: rr.height, rowRadius: num(getComputedStyle(row).borderTopLeftRadius), expected: Math.min(radius, rr.height / 2) };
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
        expect(Math.abs(m!.rowRadius - m!.expected), `${name} row: radius ${m!.rowRadius}px on a row ${m!.rowHeight.toFixed(1)}px tall in a list ${measured.radius}px round, so ${m!.expected.toFixed(1)}px`).toBeLessThan(0.75);
        // Where a row is a pill (the list is rounder than half a row), the list must be concentric with it: its radius is the row's plus the inset. Past that
        // the browser clips the row (at Full the list was 30px round and the row, 25px on paper, 19px on screen) and the ends stop following the corners.
        if (measured.radius > m!.rowHeight / 2) {
          expect(Math.abs(measured.radius - m!.inset - m!.rowHeight / 2), `${name} row is a pill ${m!.rowHeight.toFixed(1)}px tall, inset ${m!.inset.toFixed(1)}px: the ${measured.radius}px list is not concentric with it`).toBeLessThan(0.75);
        }
      }
    });
  }
}
