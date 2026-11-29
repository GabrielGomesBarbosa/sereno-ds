import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from './theme/contrast';

/**
 * The label of every solid fill (`Button`) holds WCAG AA (4.5:1) in every state it has, in both themes (#214). axe checks the resting state of a page and
 * never the hover or the pressed one, so the accent button sat at 3.95:1 on hover and 2.74:1 pressed for as long as nobody measured it. This reads
 * `colors.css` itself, so a future change to any fill, label or state token that drops below AA fails here, with the number.
 *
 * It resolves `var(--x)` chains to a hex colour and throws on anything else (a `color-mix`, say), so a token written some new way is a reason to
 * extend this test, never one to skip it silently.
 */
const css = readFileSync(new URL('../colors.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const blocks = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)];
const parse = (body: string) => Object.fromEntries([...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()] as const));
const light = parse(blocks.find((b) => b[1].includes(':root'))![2]);
const dark = parse(blocks.find((b) => b[1].includes('[data-theme="dark"]'))![2]);

function resolve(theme: Record<string, string>, token: string, depth = 0): string {
  const value = theme[token] ?? light[token];
  if (value === undefined || depth > 8) throw new Error(`${token} is not defined in colors.css (or loops)`);
  const ref = /^var\((--[\w-]+)\)$/.exec(value);
  if (ref) return resolve(theme, ref[1], depth + 1);
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toUpperCase();
  throw new Error(`${token} is ${value}: this test reads a hex colour or a var() of one; extend it for the new form`);
}

const FAMILIES = ['primary', 'secondary', 'accent', 'success', 'warning', 'error'] as const;
const STATES = ['', '-hover', '-active'] as const;

describe('the label of every solid fill holds AA in every state, in both themes', () => {
  for (const [name, theme] of [['light', light], ['dark', dark]] as const) {
    for (const family of FAMILIES) {
      it(`${name}: ${family}`, () => {
        const fg = resolve(theme, `--interactive-${family}-fg`);
        const seen: string[] = [];
        for (const state of STATES) {
          const token = `--interactive-${family}${state}`;
          // a state the family does not have (success has no `-active`) is not measured; the others always are
          if (theme[token] === undefined && light[token] === undefined) continue;
          seen.push(state || 'rest');
          const ratio = contrastRatio(fg, resolve(theme, token));
          expect(ratio, `${name} ${token}: ${fg} on ${resolve(theme, token)} is ${ratio.toFixed(2)}:1, 4.5:1 is needed`).toBeGreaterThanOrEqual(4.5);
        }
        expect(seen, `${family} has no fill at all: the token names changed`).toContain('rest');
      });
    }
  }

  it('is not vacuous: it reads what the files say (the accent fill went lighter on hover so its dark label holds)', () => {
    expect(resolve(light, '--interactive-accent-hover')).toBe(resolve(light, '--accent-400'));
    expect(contrastRatio(resolve(light, '--interactive-accent-fg'), resolve(light, '--accent-600'))).toBeLessThan(4.5);
  });
});
