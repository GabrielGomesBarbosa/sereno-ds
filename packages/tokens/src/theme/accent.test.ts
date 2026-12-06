import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACCENT, createAccentPalette, ACCENT_STEPS, checkAccent, fitAccent } from './accent';
import { contrastRatio, mixSrgb } from './contrast';
import { distance, fitChroma, oklchToRgb, parseHex, rgbToOklch, toHex } from './oklch';

const css = readFileSync(new URL('../../colors.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const [lightBlock, darkBlock] = css.split('[data-theme="dark"]{');
const declared = (block: string, name: string) => new RegExp(`${name.replace(/-/g, '\\-')}\\s*:\\s*([^;]+);`).exec(block)?.[1].trim();
const sereno = (step: number) => /#[0-9A-Fa-f]{6}/.exec(declared(lightBlock, `--accent-${step}`)!)![0].toUpperCase();
const lch = (hex: string) => rgbToOklch(parseHex(hex)!);

describe('the accent reference', () => {
  it('is the profile of the Sereno accent scale in colors.css (change one and the other has to follow)', () => {
    const j = ACCENT.steps.indexOf(ACCENT.seedStep);
    const scale = ACCENT.steps.map((s) => lch(sereno(s)));
    const wrap = (d: number) => ((d + 540) % 360) - 180;
    const derived = { L: scale.map((c) => Number(c.L.toFixed(6))), k: scale.map((c) => Number((c.C / scale[j].C).toFixed(6))), dH: scale.map((c) => Number(wrap(c.H - scale[j].H).toFixed(4))) };
    const close = (a: readonly number[], b: readonly number[], tol: number) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= tol);
    const ok = close(ACCENT.L, derived.L, 1e-5) && close(ACCENT.k, derived.k, 1e-5) && close(ACCENT.dH, derived.dH, 1e-3);
    expect(ok, `the accent scale of colors.css changed: set L, k and dH of ACCENT in src/theme/accent.ts to\nL: ${JSON.stringify(derived.L)}\nk: ${JSON.stringify(derived.k)}\ndH: ${JSON.stringify(derived.dH)}`).toBe(true);
  });
});

describe('createAccentPalette', () => {
  it('reproduces the Sereno accent scale from the Sereno accent colour, step by step', () => {
    const p = createAccentPalette(sereno(500));
    expect(Object.keys(p).map(Number)).toEqual([...ACCENT_STEPS]);
    for (const step of ACCENT_STEPS) expect(distance(lch(p[step]), lch(sereno(step))), `--accent-${step}`).toBeLessThan(0.002);
    expect(p[500]).toBe(sereno(500));
  });
  it('throws a TypeError for what is not a hex colour', () => {
    expect(() => createAccentPalette('teal')).toThrow(TypeError);
  });
});

describe('fitAccent', () => {
  /** An independent check: what each accent token points to is read from colors.css, with the overrides applied. */
  function failures(palette: Record<number, string>, ov: { light: Record<string, string>; dark: Record<string, string> }) {
    const out: string[] = [];
    const neutral = (n: string) => declared(lightBlock, `--neutral-${n}`)!.toUpperCase();
    for (const theme of ['light', 'dark'] as const) {
      const block = theme === 'dark' ? darkBlock : lightBlock;
      const value = (token: string): string => {
        const v = ov[theme][token] ?? declared(block, token) ?? declared(lightBlock, token)!;
        let m: RegExpExecArray | null;
        if ((m = /^var\(--accent-(\d+)\)$/.exec(v))) return palette[Number(m[1])];
        if ((m = /^var\(--neutral-(\d+)\)$/.exec(v))) return neutral(m[1]);
        if ((m = /^var\((--[a-z-]+)\)$/.exec(v))) return value(m[1]);
        if ((m = /^color-mix\(in srgb,\s*var\(--accent-(\d+)\)\s*(\d+)%,\s*var\(--neutral-(\d+)\)\)$/.exec(v))) return mixSrgb(palette[Number(m[1])], neutral(m[3]), Number(m[2]) / 100);
        return v.toUpperCase();
      };
      for (const [fg, bg, min] of [['--text-accent', '--bg-surface', 4.5], ['--text-accent', '--bg-canvas', 4.5], ['--text-accent', '--bg-accent-soft', 4.5], ['--interactive-accent-fg', '--interactive-accent', 4.5], ['--interactive-accent-fg', '--interactive-accent-hover', 4.5], ['--interactive-accent-fg', '--interactive-accent-active', 4.5]] as const) {
        const ratio = contrastRatio(value(fg), value(bg));
        if (ratio < min) out.push(`${theme} ${fg} on ${bg}: ${ratio.toFixed(2)}:1`);
      }
    }
    return out;
  }
  const seed = (L: number, C: number, H: number) => toHex(oklchToRgb({ L, C: fitChroma(L, C, H), H }));
  const seeds: string[] = [];
  for (let h = 0; h < 360; h += 15) for (const L of [0.3, 0.5, 0.65, 0.8, 0.92]) for (const C of [0.03, 0.1, 0.16]) seeds.push(seed(L, C, h));
  const extremes = ['#FFFFFF', '#000000', '#808080', '#FFFF00', '#FDE68A', '#1E1B4B', '#0FA695'];

  it('needs no adjustment for the Sereno accent, so the default does not move', () => {
    const p = createAccentPalette(sereno(500));
    const fit = fitAccent(p);
    expect(fit.overrides).toEqual({ light: {}, dark: {} });
    expect(fit.adjustments).toEqual([]);
    expect(failures(p, fit.overrides)).toEqual([]);
  });

  it(`makes the accent pairs hold in both themes for ${seeds.length + extremes.length} colours (checked against colors.css)`, () => {
    for (const s of [...seeds, ...extremes]) {
      const p = createAccentPalette(s);
      const fit = fitAccent(p);
      expect(failures(p, fit.overrides), `${s} after the fit`).toEqual([]);
      expect(fit.results.every((r) => r.ok), s).toBe(true);
      expect(fit.adjustments.length, s).toBe(Object.keys(fit.overrides.light).length + Object.keys(fit.overrides.dark).length);
    }
  });

  it('keeps the label readable on hover and press, which is what the fit of the accent used to leave out (#214)', () => {
    const light = readFileSync(new URL('../../colors.css', import.meta.url), 'utf8');
    // the Sereno accent has a dark label, so on the light theme its fill has to go lighter, not darker, when it is hovered and pressed
    expect(declared(lightBlock, '--interactive-accent-hover')).toBe('var(--accent-400)');
    expect(declared(lightBlock, '--interactive-accent-active')).toBe('var(--accent-300)');
    expect(contrastRatio('#04231F', sereno(600)), 'the old hover step, with the dark label').toBeLessThan(4.5);
    expect(contrastRatio('#04231F', sereno(700)), 'the old active step, with the dark label').toBeLessThan(4.5);
    expect(light).toContain('--interactive-accent-fg:#04231F');
    // a dark accent gets a white label, and then hover and press go darker: the other direction, from the same function
    const fit = fitAccent(createAccentPalette('#0A5F57'));
    expect(fit.overrides.light['--interactive-accent-fg']).toBe('#FFFFFF');
    expect(fit.overrides.light['--interactive-accent-hover']).toMatch(/^var\(--accent-[6-9]00\)$/);
    expect(fit.results.every((r) => r.ok)).toBe(true);
  });

  it('is not vacuous: a pale accent fails without the fit', () => {
    const p = createAccentPalette('#FDE68A');
    expect(checkAccent(p).some((r) => !r.ok)).toBe(true);
    expect(fitAccent(p).overrides.light['--text-accent']).toMatch(/^var\(--accent-\d+\)$/);
  });
});
