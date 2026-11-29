/**
 * The pure parts of `scripts/consumer-smoke.mjs` (#183), kept apart so they have tests (`consumer-lib.test.mjs`).
 */

/** What the script was asked to do. `--react 18` limits the consumer check to one major; `--skip-unit` leaves out the unit suite on React 18. */
export function parseArgs(argv) {
  const out = { majors: ['18', '19'], unit: true, keep: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--react') {
      const v = argv[++i];
      if (!['18', '19', 'none'].includes(v)) throw new Error(`--react takes 18, 19 or none, got ${v}`);
      out.majors = v === 'none' ? [] : [v];
    } else if (a === '--skip-unit') out.unit = false;
    else if (a === '--keep') out.keep = true;
    else throw new Error(`unknown argument ${a}`);
  }
  return out;
}

/**
 * The smoke suite of the package imports the barrel by a relative path; in the consumer it has to import the installed package.
 * Throws when the line it expects is not there: a silent no-op would run the suite against the source instead of the tarball.
 */
export function rewriteSmokeImport(source) {
  const from = "from '../index'";
  if (!source.includes(from)) throw new Error(`the smoke suite no longer contains ${from}: update scripts/consumer-lib.mjs`);
  return source.split(from).join("from '@sereno-ds/ui'");
}

/** The names in one list and not in the other, both ways: what a tarball lost, and what it gained. */
export function diffKeys(expected, actual) {
  const e = new Set(expected);
  const a = new Set(actual);
  return {
    missing: [...e].filter((k) => !a.has(k)).sort(),
    unexpected: [...a].filter((k) => !e.has(k)).sort(),
  };
}

/** The package.json of the copy of `packages/ui` that runs its own tests on React 18: same package, other React. */
export function withReact18(pkg) {
  const copy = JSON.parse(JSON.stringify(pkg));
  copy.devDependencies = { ...copy.devDependencies, react: '^18', 'react-dom': '^18', '@types/react': '^18', '@types/react-dom': '^18' };
  delete copy.scripts?.prepack; // `npm install` would run it and try to build the copy
  return copy;
}
