import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { COMPONENTS, examplesFor } from '../src/design-system/catalog';

/**
 * axe on every docs page (#142, part of #135). The `axe-light` and `axe-dark` projects run this file in the real browser
 * (colour contrast needs real colours and layout, which the `jest-axe` unit tests cannot have) and fail on any violation of
 * WCAG 2.x A and AA that is not in `a11y-baseline.json`.
 *
 * What is scanned: the demos (`[data-example-preview]`) and what each demo's triggers open (a list, a menu, a calendar, a dialog),
 * moved with the arrow key like the forced-colors test does, and the rest of the page, the docs shell (the header, the version chip,
 * the sidebar), since #189 (it was left out before, and had two contrast failures). One test per page and per theme, and one for the
 * home page, the overview and the Tokens page, which have no demos.
 *
 * The baseline is the list of violations that already exist, so the job is green on day one. It works in both directions:
 *   - a violation that is not in the file fails the test (fix it, or add it with a `reason` or an `issue`);
 *   - an entry that is no longer found fails it too (it was fixed: delete the entry).
 * Each entry says why it is there, and the last test of this file checks that none is left without a reason.
 */

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
/** What a trigger opens. */
const POPUPS = '[role=listbox], [role=menu], [role=dialog], .sereno-dtp-pop';
const ENABLED = ':not([disabled]):not([aria-disabled=true])';
/** At most this many triggers per example, like the pixel suite: the first ones are the variants. */
const MAX_OPEN_PER_EXAMPLE = 3;

type Scheme = 'light' | 'dark';
interface Entry {
  /** `<category>/<slug>` of the docs page. */
  page: string;
  schemes: Scheme[];
  /** The axe rule id, e.g. `color-contrast`. */
  rule: string;
  /** The CSS selector axe reports for the element. */
  target: string;
  /** Why it is not fixed yet: what is wrong and what the fix is. */
  reason?: string;
  /** Or the GitHub issue that tracks it. */
  issue?: number;
}
interface Found {
  rule: string;
  impact: string;
  help: string;
  helpUrl: string;
  target: string;
  html: string;
}

const BASELINE_FILE = resolve(__dirname, 'a11y-baseline.json');
const baseline: Entry[] = (JSON.parse(readFileSync(BASELINE_FILE, 'utf8')) as { entries: Entry[] }).entries;
const keyOf = (rule: string, target: string) => `${rule} :: ${target}`;

function toFound(results: Awaited<ReturnType<AxeBuilder['analyze']>>): Found[] {
  return results.violations.flatMap((v) =>
    v.nodes.map((n) => ({
      rule: v.id,
      impact: v.impact ?? 'unknown',
      help: v.help,
      helpUrl: v.helpUrl,
      target: n.target.join(' >>> '),
      html: n.html.replace(/\s+/g, ' ').slice(0, 140),
    })),
  );
}

async function scan(page: Page, include: string): Promise<Found[]> {
  return toFound(await new AxeBuilder({ page }).include(include).withTags(TAGS).analyze());
}

/** The docs shell: the page with its demos taken out (the header, the version chip, the sidebar, the home hero). The demos have their own scan. */
async function scanShell(page: Page): Promise<Found[]> {
  return toFound(await new AxeBuilder({ page }).exclude('[data-example-preview]').withTags(TAGS).analyze());
}

async function openPage(page: Page, path: string) {
  await page.goto(path);
  await page.locator('[data-example-preview]').first().waitFor();
  await page.waitForTimeout(300); // hydration of the client demos
}

for (const meta of COMPONENTS) {
  test(`${meta.category}/${meta.slug}`, async ({ page }, testInfo) => {
    const scheme = testInfo.project.name.replace('axe-', '') as Scheme;
    const name = `${meta.category}/${meta.slug}`;
    const path = `/design-system/${meta.category}/${meta.slug}/`;
    const found = new Map<string, Found>();
    const add = (list: Found[]) => list.forEach((f) => found.set(keyOf(f.rule, f.target), f));

    await openPage(page, path);
    add(await scan(page, '[data-example-preview]'));
    add(await scanShell(page)); // and the rest of the page: header, version chip, sidebar (#189)

    // what the demos open: each trigger on a freshly loaded page, with the cursor moved by the arrow key
    for (const ex of examplesFor(meta)) {
      const triggerSel = `section#${ex.id} [data-example-preview] :is([aria-haspopup], [aria-expanded])${ENABLED}`;
      const count = Math.min(await page.locator(triggerSel).count(), MAX_OPEN_PER_EXAMPLE);
      for (let j = 0; j < count; j++) {
        await openPage(page, path);
        const trigger = page.locator(triggerSel).nth(j);
        if (!(await trigger.isVisible())) continue;
        await trigger.click();
        await page.waitForTimeout(300);
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(150);
        if ((await page.locator(POPUPS).count()) === 0) continue; // it opened nothing we know how to scan
        add(await scan(page, POPUPS));
      }
    }

    const expected = baseline.filter((e) => e.page === name && e.schemes.includes(scheme));
    const known = new Set(expected.map((e) => keyOf(e.rule, e.target)));
    const fresh = [...found.values()].filter((f) => !known.has(keyOf(f.rule, f.target)));
    const fixed = expected.filter((e) => !found.has(keyOf(e.rule, e.target)));

    const describeNew = (f: Found) =>
      [
        `${f.rule} (${f.impact}): ${f.help}`,
        `    element: ${f.target}`,
        `    html: ${f.html}`,
        `    ${f.helpUrl}`,
        `    to accept it for now, add to e2e/a11y-baseline.json: ${JSON.stringify({ page: name, schemes: [scheme], rule: f.rule, target: f.target, reason: '<what is wrong and what the fix is>' })}`,
      ].join('\n');
    expect(fresh.map(describeNew), `new accessibility violations on ${name} (${scheme}): fix them, or add them to the baseline with a reason`).toEqual([]);
    expect(
      fixed.map((e) => `${e.rule} :: ${e.target}`),
      `entries of a11y-baseline.json that axe no longer finds on ${name} (${scheme}): it was fixed, delete the entry (or, if it is still there in the other theme, remove "${scheme}" from its schemes)`,
    ).toEqual([]);
  });
}

/**
 * The pages that are not a component page (the home page, the overview and the Tokens page), whole: nothing of the docs may fail WCAG
 * 2.x A or AA (#189). They have no baseline entries, so any violation fails. (The shell of the component pages is scanned in their own
 * test above.) Before this, axe never looked at the DS's own showcase, and it had a version chip at 4.26:1 and a code pill at 1.64:1.
 */
const SHELL_PAGES: Array<[name: string, path: string]> = [
  ['home', '/'],
  ['overview', '/design-system/'],
  ['tokens', '/design-system/tokens/'],
  // The theme preview (#201), in the Sereno look and in a made theme, light and dark: the contrast fit of the engine is only as good as what axe
  // finds on a whole screen painted with it. `mode` is explicit, so each page is scanned in the theme it names whatever project runs it.
  ['theme preview', '/theme-preview/'],
  ['theme preview, teal, light', '/theme-preview/?brand=0d9488&mode=light'],
  ['theme preview, teal, dark', '/theme-preview/?brand=0d9488&mode=dark'],
  // The playground (#203): the Sereno look, and a made theme with the preview in dark (the iframe is scanned with the page).
  ['theme playground', '/design-system/theme/'],
  // The docs themselves in a made theme (#217): the gear applies the theme to the shell and the sidebar too, so axe sees the engine's contrast on all of it.
  ['customized docs, teal', '/design-system/core/card/?t=s1.0d9488..lc.Lora.DM_Sans.'],
  ['theme playground, teal, dark preview', '/design-system/theme/?t=s1.0d9488..lc.Lora.DM_Sans.&mode=dark'],
];

for (const [name, path] of SHELL_PAGES) {
  test(`shell: ${name}`, async ({ page }, testInfo) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400); // hydration of the client parts
    const found = await toFound(await new AxeBuilder({ page }).withTags(TAGS).analyze());
    const scheme = testInfo.project.name.replace('axe-', '');
    expect(
      found.map((f) => `${f.rule} (${f.impact}): ${f.help}\n    element: ${f.target}\n    html: ${f.html}\n    ${f.helpUrl}`),
      `accessibility violations on ${path} (${scheme}): fix them, these pages have no baseline`,
    ).toEqual([]);
  });
}

/**
 * The dismiss "x" of `Alert` and `Toast` (#176). axe does not measure icons, so nothing above sees it, but the glyph is the whole
 * control and WCAG 2.2 SC 1.4.11 (non-text contrast) asks 3:1 for it. It was drawn at `opacity: 0.6` and measured 2.4 to 2.6:1 on the
 * coloured tones of the light theme.
 *
 * A docs page shows one dismiss button each, in one tone only, so the button is copied into a box painted with each tone's own
 * colours: what is measured is the real element with the real stylesheet (the computed opacity, the computed colours), once per
 * tone, in the theme of the project (`axe-light`, `axe-dark`). The glyph's colour is the text colour at that opacity over the box.
 */
const DISMISS_MIN_CONTRAST = 3;
const DISMISS_TONES: Record<string, Array<[tone: string, bg: string, fg: string]>> = {
  'feedback/alert': [
    ['info', '--status-info-bg', '--status-info-fg'],
    ['success', '--status-success-bg', '--status-success-fg'],
    ['warning', '--status-warning-bg', '--status-warning-fg'],
    ['error', '--status-error-bg', '--status-error-fg'],
  ],
  'feedback/toast': [
    ['neutral', '--bg-inverse', '--text-inverse'],
    ['info', '--status-info-bg', '--status-info-fg'],
    ['success', '--status-success-bg', '--status-success-fg'],
    ['warning', '--status-warning-bg', '--status-warning-fg'],
    ['error', '--status-error-bg', '--status-error-fg'],
  ],
};

for (const [pagePath, tones] of Object.entries(DISMISS_TONES)) {
  test(`${pagePath}: the dismiss x is at least ${DISMISS_MIN_CONTRAST}:1 on every tone (WCAG 1.4.11, axe does not measure icons)`, async ({ page }, testInfo) => {
    await openPage(page, `/design-system/${pagePath}/`);
    const measured = await page.evaluate((list) => {
      const source = document.querySelector('.sereno-dismiss');
      if (!source) throw new Error('this docs page shows no dismiss button to measure');
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      // Any CSS colour (rgb, hex, color-mix) as sRGB 0..255.
      const rgb = (css: string): number[] => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = '#000';
        ctx.fillStyle = css;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2]];
      };
      const linear = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
      const luminance = ([r, g, b]: number[]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
      return list.map(([tone, bgVar, fgVar]) => {
        const box = document.createElement('div');
        box.style.cssText = `position:absolute;left:0;top:0;background:var(${bgVar});color:var(${fgVar})`;
        const button = source.cloneNode(true) as HTMLElement;
        box.appendChild(button);
        document.body.appendChild(box);
        const bg = rgb(getComputedStyle(box).backgroundColor);
        const fg = rgb(getComputedStyle(button).color);
        const opacity = parseFloat(getComputedStyle(button).opacity);
        box.remove();
        const glyph = fg.map((c, i) => opacity * c + (1 - opacity) * bg[i]);
        const [hi, lo] = [luminance(glyph), luminance(bg)].sort((a, b) => b - a);
        return { tone, opacity, ratio: (hi + 0.05) / (lo + 0.05) };
      });
    }, tones);

    const scheme = testInfo.project.name.replace('axe-', '');
    const failing = measured.filter((m) => m.ratio < DISMISS_MIN_CONTRAST);
    expect(
      failing.map((m) => `${m.tone}: ${m.ratio.toFixed(2)}:1 at opacity ${m.opacity}`),
      `the dismiss x of ${pagePath} in the ${scheme} theme is under ${DISMISS_MIN_CONTRAST}:1 (WCAG 1.4.11): raise the opacity of .sereno-dismiss or drop it`,
    ).toEqual([]);
  });
}

test('the baseline: every entry says why it is there, names a real page and is listed once', () => {
  const pages = new Set(COMPONENTS.map((m) => `${m.category}/${m.slug}`));
  const seen = new Set<string>();
  const problems: string[] = [];
  for (const e of baseline) {
    const id = `${e.page} ${e.rule} ${e.target}`;
    if (!pages.has(e.page)) problems.push(`${id}: no such docs page`);
    if (!e.schemes?.length || e.schemes.some((s) => s !== 'light' && s !== 'dark')) problems.push(`${id}: schemes must be "light" and/or "dark"`);
    if (!(typeof e.reason === 'string' && e.reason.trim().length >= 20) && !Number.isInteger(e.issue)) problems.push(`${id}: needs a reason (what is wrong, what the fix is) or an issue number`);
    const key = `${e.page} ${keyOf(e.rule, e.target)}`;
    if (seen.has(key)) problems.push(`${id}: listed twice`);
    seen.add(key);
  }
  expect(problems).toEqual([]);
});
