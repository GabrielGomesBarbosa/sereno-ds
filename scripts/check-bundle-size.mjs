#!/usr/bin/env node
/**
 * A size budget for `@sereno-ds/ui`, and a check that tree-shaking still works (#185).
 *
 * `@sereno-ds/ui` is built with `bundle: false` so that a consumer tree-shakes per file, and `package.json` lists
 * `sideEffects: ["**\/*.css"]`. Both are claims about what an app pays, and a module that gets a side effect at import time, or a
 * barrel that stops tree-shaking, would make every app pay for every component without anyone noticing.
 *
 *   npm run check:size          bundle a few imports of the BUILT package and fail over the committed budget
 *   npm run size:update         rewrite the budget from what is measured now (a person runs it, when growth is on purpose)
 *
 * Each import (see SCENARIOS) is bundled alone with the esbuild that tsup brings: minified, ESM, for the browser, with react,
 * react-dom, lucide-react and next-themes left out (they are the consumer's). The size that counts is gzip. The budget is
 * `packages/ui/etc/size-budget.json`: a limit for each import, a little above what was measured, so its diff in a pull request IS
 * the size change in the review, the same idea as the API snapshots (docs/api-stability.md). It also fails when one component costs
 * more than a quarter of the whole package, whatever the budget says: that is tree-shaking broken.
 */
import { build } from 'esbuild';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { SCENARIOS, evaluate, formatTable, limitFor, scenarioSource } from './bundle-size-lib.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'packages/ui/dist');
const BUDGET = join(ROOT, 'packages/ui/etc/size-budget.json');
const update = process.argv.includes('--update');

for (const f of ['index.js', 'styles.css']) {
  if (!existsSync(join(DIST, f))) {
    console.error(`packages/ui/dist/${f} is missing: run "npm run build --workspace=@sereno-ds/ui" first.`);
    process.exit(2);
  }
}

const gzip = (buf) => gzipSync(buf, { level: 9 }).length;

/** gzip bytes of the bundle of one import of the built barrel. */
async function measure(scenario) {
  const result = await build({
    stdin: { contents: scenarioSource(scenario, join(DIST, 'index.js')), resolveDir: ROOT, sourcefile: 'entry.js' },
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    write: false,
    logLevel: 'silent',
    external: ['react', 'react-dom', 'react/jsx-runtime', 'lucide-react', 'next-themes'],
  });
  return gzip(Buffer.from(result.outputFiles[0].contents));
}

const measured = {};
for (const s of SCENARIOS) measured[s.name] = await measure(s);
measured['styles.css'] = gzip(readFileSync(join(DIST, 'styles.css')));

if (update) {
  const scenarios = Object.fromEntries(Object.entries(measured).map(([name, bytes]) => [name, { gzip: bytes, limit: limitFor(bytes) }]));
  const file = {
    note: 'gzip bytes of one import of the built @sereno-ds/ui, bundled alone (scripts/check-bundle-size.mjs, #185). `limit` is what CI holds the size to; `gzip` is what was measured when it was written. Rewrite with `npm run size:update`; the diff of this file is the size change.',
    scenarios,
  };
  writeFileSync(BUDGET, JSON.stringify(file, null, 2) + '\n');
  console.log(`wrote ${BUDGET.slice(ROOT.length + 1)}`);
  console.log(formatTable(Object.entries(scenarios).map(([name, v]) => ({ name, gzip: v.gzip, limit: v.limit, ok: true }))));
  process.exit(0);
}

if (!existsSync(BUDGET)) {
  console.error('packages/ui/etc/size-budget.json is missing: run "npm run size:update" and commit it.');
  process.exit(2);
}
const budget = JSON.parse(readFileSync(BUDGET, 'utf8')).scenarios;
const { rows, problems } = evaluate(measured, budget);
console.log(formatTable(rows));
if (problems.length) {
  console.error(`\n${problems.map((p) => `- ${p}`).join('\n')}`);
  process.exit(1);
}
console.log('\nsize budget: ok');
