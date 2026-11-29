import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs, rewriteSmokeImport, diffKeys, withReact18 } from './consumer-lib.mjs';

test('parseArgs: both majors and the unit suite by default', () => {
  assert.deepEqual(parseArgs([]), { majors: ['18', '19'], unit: true, keep: false });
});

test('parseArgs: one major, no unit suite, keep the folder', () => {
  assert.deepEqual(parseArgs(['--react', '18', '--skip-unit', '--keep']), { majors: ['18'], unit: false, keep: true });
  assert.deepEqual(parseArgs(['--react', 'none']).majors, []);
});

test('parseArgs: refuses what it does not know', () => {
  assert.throws(() => parseArgs(['--react', '17']), /18, 19 or none/);
  assert.throws(() => parseArgs(['--nope']), /unknown argument/);
});

test('rewriteSmokeImport: points the suite at the installed package', () => {
  const out = rewriteSmokeImport("import * as UI from '../index';\nimport x from 'y';");
  assert.equal(out, "import * as UI from '@sereno-ds/ui';\nimport x from 'y';");
});

test('rewriteSmokeImport: fails loudly when the line is gone, instead of testing the source', () => {
  assert.throws(() => rewriteSmokeImport("import * as UI from './elsewhere';"), /no longer contains/);
});

test('diffKeys: reports what is missing and what is new, both ways', () => {
  assert.deepEqual(diffKeys(['A', 'B', 'C'], ['B', 'C', 'D']), { missing: ['A'], unexpected: ['D'] });
  assert.deepEqual(diffKeys(['A'], ['A']), { missing: [], unexpected: [] });
});

test('withReact18: other React, same package, no prepack, input untouched', () => {
  const pkg = { name: 'x', scripts: { prepack: 'npm run build', test: 'vitest run' }, devDependencies: { react: '19.2.8', vitest: '^2' } };
  const out = withReact18(pkg);
  assert.equal(out.devDependencies.react, '^18');
  assert.equal(out.devDependencies['@types/react'], '^18');
  assert.equal(out.devDependencies.vitest, '^2');
  assert.equal(out.scripts.prepack, undefined);
  assert.equal(out.scripts.test, 'vitest run');
  assert.equal(pkg.devDependencies.react, '19.2.8');
  assert.equal(pkg.scripts.prepack, 'npm run build');
});
