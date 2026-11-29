import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS, evaluate, formatTable, limitFor, scenarioSource } from './bundle-size-lib.mjs';

test('scenarioSource: a named import is used, so it is not dropped as unused', () => {
  assert.equal(scenarioSource({ imports: ['Button', 'Input'] }, '/x/index.js'), 'import { Button, Input } from "/x/index.js";\nconsole.log(Button, Input);\n');
});

test('scenarioSource: the whole package is a namespace import', () => {
  assert.equal(scenarioSource({ star: true }, '/x/index.js'), 'import * as UI from "/x/index.js";\nconsole.log(UI);\n');
});

test('SCENARIOS: has the small component and the whole package the tree-shaking rule needs', () => {
  const names = SCENARIOS.map((s) => s.name);
  assert.ok(names.includes('Button') && names.includes('everything'));
});

test('limitFor: a little above the measurement, in steps of 50 bytes', () => {
  assert.equal(limitFor(1000), 1100);
  assert.equal(limitFor(1130), 1250);
  assert.equal(limitFor(39200), 42350);
  assert.ok(limitFor(1) >= 50);
});

test('evaluate: everything inside its budget is fine', () => {
  const { problems, rows } = evaluate({ Button: 1100, everything: 39000 }, { Button: { limit: 1250 }, everything: { limit: 42350 } });
  assert.deepEqual(problems, []);
  assert.deepEqual(rows.map((r) => r.ok), [true, true]);
});

test('evaluate: over the budget fails and says how to accept it', () => {
  const { problems } = evaluate({ Button: 1300, everything: 39000 }, { Button: { limit: 1250 }, everything: { limit: 42350 } });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /Button: 1300 bytes gzip is over its budget of 1250 \(50 over\)/);
  assert.match(problems[0], /size:update/);
});

test('evaluate: a thing with no budget, and a budget for nothing, both fail', () => {
  const { problems } = evaluate({ Button: 1100, New: 500 }, { Button: { limit: 1250 }, Gone: { limit: 99 } });
  assert.equal(problems.length, 2);
  assert.match(problems.join('\n'), /New: no budget/);
  assert.match(problems.join('\n'), /Gone: in the budget but not measured/);
});

test('evaluate: one component costing a large share of the package means tree-shaking broke, even within its own budget', () => {
  const { problems } = evaluate({ Button: 20000, everything: 39000 }, { Button: { limit: 30000 }, everything: { limit: 42350 } });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /tree-shaking is broken: importing only Button costs 20000 bytes gzip, 51%/);
});

test('formatTable: one line per row and a header, OVER marked', () => {
  const t = formatTable([{ name: 'Button', gzip: 1100, limit: 1250, ok: true }, { name: 'DatePicker', gzip: 9000, limit: 8500, ok: false }]);
  const lines = t.split('\n');
  assert.equal(lines.length, 3);
  assert.match(lines[1], /Button\s+1100\s+1250\s+150 left/);
  assert.match(lines[2], /DatePicker\s+9000\s+8500\s+OVER/);
});
