import { defineConfig } from '@playwright/test';

/**
 * Pixel-by-pixel regression tests of every component (SS-579).
 *
 * They run against the **static build** of the docs (`apps/docs/out`) and screenshot the live demo of
 * each example. Any pixel that differs fails the test (see `expect.toHaveScreenshot` below for the one
 * rounding tolerance there is).
 *
 * They only make sense in ONE environment: font smoothing differs between macOS and Linux, so a reference
 * image made on a Mac would fail in CI by a few pixels. Both the references and the comparison are made
 * in the pinned Playwright Docker image (`scripts/visual.sh`, and the `visual` job of `ci.yml`).
 * Run them with `npm run test:visual`; refresh the references (only after a human looked at the new
 * pixels and approved them) with `npm run test:visual:update`.
 */
export default defineConfig({
  testDir: './e2e',
  // One folder of references per project (light / dark / mobile): `<name>.png`.
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}{ext}',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: 0, // a retry would hide a flaky pixel instead of showing it
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'e2e-report' }]],
  outputDir: 'test-results',
  // One test per component page, and a page with many examples opens many things (each on a fresh page).
  timeout: 300_000,
  expect: {
    // `maxDiffPixels: 0`: not one pixel may be over the limit. `threshold: 0.01` is that limit: a rounding
    // difference of 1 or 2 (of 255) in a colour channel is ignored, a change a person could notice fails (about
    // 3 levels of green, 4 of red, 7 of blue). Why not 0: an element that sits on a half pixel can be drawn one
    // colour level apart between two runs of the same code (the edge of a rounded corner, 1/64 of a pixel of
    // layout); no person can see it, and it made the suite fail at random. See docs/testing.md.
    toHaveScreenshot: { maxDiffPixels: 0, threshold: 0.01, animations: 'disabled', caret: 'hide', scale: 'css' },
  },
  use: {
    baseURL: 'http://localhost:4173',
    actionTimeout: 10_000, // a stuck click must fail with its name, not eat the whole test timeout
    deviceScaleFactor: 1,
    locale: 'en-US',
    timezoneId: 'UTC',
  },
  webServer: [
    { command: 'npx serve -l 4173 out', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
    // The demo's static export, only for the 404 test (#240).
    { command: 'npx serve -l 4174 ../demo/out', url: 'http://localhost:4174', reuseExistingServer: !process.env.CI },
  ],
  projects: [
    // The pixel tests: three looks of the same pages.
    { name: 'light', testIgnore: /forced-colors|a11y|sidebar-pinned|token-multipliers|theme-engine|theme-preview|theme-playground|customize|shell-scroll|list-row-radius|overview-cards|base-layer|button-wrap|color-picker|otp-input|not-found|collapsible|sidebar-nav|ripple|popup-in-overlay|component-page|tabs-measure/, use: { viewport: { width: 1280, height: 900 }, colorScheme: 'light' } },
    { name: 'dark', testIgnore: /forced-colors|a11y|sidebar-pinned|token-multipliers|theme-engine|theme-preview|theme-playground|customize|shell-scroll|list-row-radius|overview-cards|base-layer|button-wrap|color-picker|otp-input|not-found|collapsible|sidebar-nav|ripple|popup-in-overlay|component-page|tabs-measure/, use: { viewport: { width: 1280, height: 900 }, colorScheme: 'dark' } },
    { name: 'mobile', testIgnore: /forced-colors|a11y|sidebar-pinned|token-multipliers|theme-engine|theme-preview|theme-playground|customize|shell-scroll|list-row-radius|overview-cards|base-layer|button-wrap|color-picker|otp-input|not-found|collapsible|sidebar-nav|ripple|popup-in-overlay|component-page|tabs-measure/, use: { viewport: { width: 375, height: 812 }, colorScheme: 'light' } },
    // Where things are, and what the tokens compute to, not how they look. #175 (e2e/sidebar-pinned.spec.ts): nothing may show above what
    // the docs sidebar pins at its top. #191 (e2e/token-multipliers.spec.ts): the radius and spacing multipliers move what the
    // components draw. #200 (e2e/theme-engine.spec.ts): the CSS of createTheme() moves the components, in both themes.
    // #201 (e2e/theme-preview.spec.ts): the preview page paints what its URL says. #203 (e2e/theme-playground.spec.ts): the playground page. #217 (e2e/customize.spec.ts): the gear and its drawer. #226 (e2e/shell-scroll.spec.ts): the document does not scroll, only the main column. #224 (e2e/list-row-radius.spec.ts): a row in a list has the radius of the list, as far as a pill, at any roundness. e2e/overview-cards.spec.ts: the cards of the overview lift on hover and on keyboard focus, and only their shadow and border answer under reduced motion. #230 (e2e/base-layer.spec.ts): a utility class wins over the element defaults of base.css, which live in `@layer base`. #231 (e2e/button-wrap.spec.ts): the label of a Button in a narrow place. #240 (e2e/not-found.spec.ts): the 404 of both sites. #256 (e2e/popup-in-overlay.spec.ts): a popup opened while its overlay comes in ends up on its field. e2e/component-page.spec.ts: Preview and Code, the copy buttons. Not pixel tests either.
    { name: 'layout', testMatch: /(sidebar-pinned|token-multipliers|theme-engine|theme-preview|theme-playground|customize|shell-scroll|list-row-radius|overview-cards|base-layer|button-wrap|color-picker|otp-input|not-found|collapsible|sidebar-nav|ripple|popup-in-overlay|component-page|tabs-measure)\.spec\.ts/, use: { viewport: { width: 1280, height: 900 }, colorScheme: 'light' } },
    // Windows High Contrast (#135): not a pixel test, it checks that every focusable element still shows a focus
    // indicator when the browser forces system colours and drops box-shadows (e2e/forced-colors.spec.ts).
    { name: 'forced', testMatch: /forced-colors\.spec\.ts/, use: { viewport: { width: 1280, height: 900 }, colorScheme: 'light', forcedColors: 'active' } },
    // axe on every docs page, in the two themes (#142, e2e/a11y.spec.ts): fails on a WCAG 2.x A or AA violation that is not in
    // e2e/a11y-baseline.json. Not a pixel test either: no reference images.
    { name: 'axe-light', testMatch: /a11y\.spec\.ts/, use: { viewport: { width: 1280, height: 900 }, colorScheme: 'light' } },
    { name: 'axe-dark', testMatch: /a11y\.spec\.ts/, use: { viewport: { width: 1280, height: 900 }, colorScheme: 'dark' } },
  ],
});
