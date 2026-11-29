/**
 * The pure parts of `scripts/check-bundle-size.mjs` (#185), kept apart so they have tests (`bundle-size-lib.test.mjs`).
 */

/** What a consumer imports. Each one is bundled alone and its gzip size is held to a budget. `everything` is the whole barrel. */
export const SCENARIOS = [
  { name: 'Button', imports: ['Button'] },
  { name: 'Button + Input', imports: ['Button', 'Input'] },
  { name: 'DatePicker', imports: ['DatePicker'] },
  { name: 'everything', star: true },
];

/** A single component may cost at most this share of the whole package. Above it, tree-shaking is not working. */
export const TREE_SHAKING_MAX_SHARE = 0.25;
/** The scenario that stands for "one small component", and the one that stands for "the whole package". */
export const SMALL = 'Button';
export const WHOLE = 'everything';

/** The source of a tiny entry that imports `scenario` from the built barrel and uses it, so nothing is dropped as unused. */
export function scenarioSource(scenario, entryPath) {
  const from = JSON.stringify(entryPath);
  if (scenario.star) return `import * as UI from ${from};\nconsole.log(UI);\n`;
  return `import { ${scenario.imports.join(', ')} } from ${from};\nconsole.log(${scenario.imports.join(', ')});\n`;
}

/** The limit written by `size:update`: a little above what is measured, in steps of 50 bytes, so a small change does not trip it. */
export function limitFor(gzip) {
  return Math.ceil((gzip * 1.08) / 50) * 50;
}

/**
 * Compares what was measured with the committed budget. Returns one row per measured thing (for the table) and the problems.
 * `measured` and `budget` are `{ name: gzipBytes }` and `{ name: { limit } }`.
 */
export function evaluate(measured, budget) {
  const rows = [];
  const problems = [];
  for (const [name, gzip] of Object.entries(measured)) {
    const entry = budget[name];
    if (!entry) {
      problems.push(`${name}: no budget for it (${gzip} bytes gzip): run "npm run size:update" and commit the file`);
      rows.push({ name, gzip, limit: null, ok: false });
      continue;
    }
    const ok = gzip <= entry.limit;
    if (!ok) problems.push(`${name}: ${gzip} bytes gzip is over its budget of ${entry.limit} (${gzip - entry.limit} over). If the growth is on purpose, run "npm run size:update" and commit the file: its diff is the size change.`);
    rows.push({ name, gzip, limit: entry.limit, ok });
  }
  for (const name of Object.keys(budget)) {
    if (!(name in measured)) problems.push(`${name}: in the budget but not measured any more: run "npm run size:update"`);
  }
  if (measured[SMALL] && measured[WHOLE] && measured[SMALL] > measured[WHOLE] * TREE_SHAKING_MAX_SHARE) {
    const pct = Math.round((measured[SMALL] / measured[WHOLE]) * 100);
    problems.push(`tree-shaking is broken: importing only ${SMALL} costs ${measured[SMALL]} bytes gzip, ${pct}% of the whole package (${measured[WHOLE]}). A module has a side effect at import time, or something re-exports everything.`);
  }
  return { rows, problems };
}

/** A fixed-width table of the rows, for the log. */
export function formatTable(rows) {
  const w = Math.max(...rows.map((r) => r.name.length), 4);
  const line = (a, b, c, d) => `${a.padEnd(w)}  ${String(b).padStart(9)}  ${String(c).padStart(9)}  ${d}`;
  return [line('', 'gzip', 'limit', ''), ...rows.map((r) => line(r.name, r.gzip, r.limit ?? '-', r.ok ? `${r.limit - r.gzip} left` : 'OVER'))].join('\n');
}
