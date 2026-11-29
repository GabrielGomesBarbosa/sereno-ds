#!/usr/bin/env node
/** Rewrites the generated contract of `docs/theming.md` (#197) from `packages/tokens/colors.css` and the components. `npm run gen:theming`. */
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { findDirectReads, injectContract, parseColors, renderContract } from './theming-contract-lib.mjs';

const ROOT = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');

/** The contract as it should be in the document: the same function the test uses. */
export function contractNow() {
  const files = execSync('find packages/ui/src -name "*.tsx" -not -name "*.test.tsx"', { cwd: ROOT, encoding: 'utf8' })
    .trim().split('\n').sort().map((path) => ({ path: path.replace('packages/ui/src/', ''), source: read(path) }));
  return renderContract(parseColors(read('packages/tokens/colors.css')), findDirectReads(files));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const doc = read('docs/theming.md');
  writeFileSync(new URL('docs/theming.md', ROOT), injectContract(doc, contractNow()));
  console.log('docs/theming.md: contract rewritten');
}
