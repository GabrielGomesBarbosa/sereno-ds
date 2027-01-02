import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio, mixSrgb } from './contrast';
import { checkTheme, fitTheme, type ThemeFit, type ThemeName } from './fit';
import { fitChroma, oklchToRgb, toHex } from './oklch';
import { createPalette, type Palette } from './palette';

/**
 * An independent check of the fit: it reads what each semantic token points to from `colors.css` itself (not from the tables of fit.ts), applies
 * the overrides, and measures the contrast of every pair a theme has to keep. If the tables of fit.ts were out of step with the CSS, this would
 * fail for some colours.
 */
const css = readFileSync(new URL('../../colors.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const [lightBlock, darkBlock] = css.split('[data-theme="dark"]{');
const declared = (block: string, name: string) => new RegExp(`${name.replace(/-/g, '\\-')}\\s*:\\s*([^;]+);`).exec(block)?.[1].trim();
const neutral = (n: string) => declared(lightBlock, `--neutral-${n}`)!.toUpperCase();

/** The colour a token has in a theme, following the CSS (a step of the brand scale, a neutral, a mix, a literal) and the overrides. */
function colorOf(theme: ThemeName, token: string, palette: Palette, overrides: ThemeFit): string {
  const own = overrides[theme][token];
  const value = own ?? declared(theme === 'dark' ? darkBlock : lightBlock, token) ?? declared(lightBlock, token);
  if (!value) throw new Error(`${token} is not in colors.css`);
  return evaluate(theme, value, palette, overrides);
}

function evaluate(theme: ThemeName, value: string, palette: Palette, overrides: ThemeFit): string {
  let m: RegExpExecArray | null;
  if ((m = /^var\(--brand-(\d+)\)$/.exec(value))) return palette[Number(m[1]) as keyof Palette];
  if ((m = /^var\(--neutral-(\d+)\)$/.exec(value))) return neutral(m[1]);
  if ((m = /^var\((--[a-z-]+)\)$/.exec(value))) return colorOf(theme, m[1], palette, overrides);
  if ((m = /^color-mix\(in srgb,\s*(var\([^)]*\))\s*(\d+)%,\s*(var\([^)]*\))\)$/.exec(value))) {
    return mixSrgb(evaluate(theme, m[1], palette, overrides), evaluate(theme, m[3], palette, overrides), Number(m[2]) / 100);
  }
  if (/^#[0-9a-fA-F]{6}$/.test(value)) return value.toUpperCase();
  throw new Error(`the test cannot read ${value}`);
}

/** Every pair a theme of the brand has to keep: the token, what it is read on, and the least contrast (4.5 for text, 3 for a border). */
const PAIRS: Array<[token: string, on: string, min: number]> = [
  ['--text-brand', '--bg-surface', 4.5],
  ['--text-brand', '--bg-canvas', 4.5],
  ['--text-brand', '--bg-brand-soft', 4.5],
  ['--text-brand', '--interactive-ghost-hover', 4.5],
  ['--text-link', '--bg-surface', 4.5],
  ['--text-link', '--bg-canvas', 4.5],
  ['--text-link-hover', '--bg-surface', 4.5],
  ['--interactive-primary-fg', '--interactive-primary', 4.5],
  ['--interactive-primary-fg', '--interactive-primary-hover', 4.5],
  ['--interactive-primary-fg', '--interactive-primary-active', 4.5],
  ['--border-focus', '--bg-surface', 3],
  ['--border-focus', '--bg-canvas', 3],
  ['--status-info-fg', '--status-info-bg', 4.5],
];

function failures(palette: Palette, overrides: ThemeFit): string[] {
  const out: string[] = [];
  for (const theme of ['light', 'dark'] as const) {
    for (const [token, on, min] of PAIRS) {
      const ratio = contrastRatio(colorOf(theme, token, palette, overrides), colorOf(theme, on, palette, overrides));
      if (ratio < min) out.push(`${theme} ${token} on ${on}: ${ratio.toFixed(2)}:1 is under ${min}:1`);
    }
  }
  return out;
}

const NONE: ThemeFit = { light: {}, dark: {} };
const sereno = createPalette(declared(lightBlock, '--brand-600')!);

describe('contrastRatio and mixSrgb', () => {
  it('knows the extremes and a known value', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#123456', '#123456')).toBe(1);
    expect(contrastRatio('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2); // the well known grey that just fails 4.5
  });
  it('mixes the way CSS color-mix in srgb does', () => {
    expect(mixSrgb('#FFFFFF', '#000000', 0.5)).toBe('#808080');
    expect(mixSrgb('#FF0000', '#0000FF', 0.25)).toBe('#4000BF');
  });
  it('throws on what is not a colour', () => {
    expect(() => contrastRatio('red', '#FFF')).toThrow(TypeError);
  });
});

describe('the Sereno default', () => {
  it('needs no adjustment at all, so the default does not move', () => {
    const fit = fitTheme(sereno);
    expect(fit.overrides).toEqual(NONE);
    expect(fit.adjustments).toEqual([]);
    expect(failures(sereno, NONE)).toEqual([]);
    expect(checkTheme(sereno).every((r) => r.ok)).toBe(true);
  });
});

describe('fitTheme', () => {
  /** A colour of a given OKLCH lightness, chroma and hue, as a hex, with the chroma brought inside the gamut. */
  const seed = (L: number, C: number, H: number) => toHex(oklchToRgb({ L, C: fitChroma(L, C, H), H }));
  const seeds: string[] = [];
  for (let h = 0; h < 360; h += 15) for (const L of [0.3, 0.45, 0.6, 0.75, 0.9]) for (const C of [0.03, 0.09, 0.16]) seeds.push(seed(L, C, h));
  const extremes = ['#FFFFFF', '#000000', '#808080', '#FFFF00', '#EAB308', '#FDE68A', '#1E1B4B', '#0D9488', '#F0FDF4', '#050505'];

  it(`makes every pair hold, in both themes, for ${seeds.length + extremes.length} colours (checked against colors.css, not against its own tables)`, () => {
    for (const s of [...seeds, ...extremes]) {
      const palette = createPalette(s);
      const fit = fitTheme(palette);
      expect(failures(palette, fit.overrides), `${s} after the fit`).toEqual([]);
      expect(fit.results.every((r) => r.ok), `${s}: the results of the fit`).toBe(true);
    }
  });

  it('says what it changed: an adjustment for every override, each with the old and the new value and a reason', () => {
    for (const s of [...seeds.filter((_, i) => i % 7 === 0), ...extremes]) {
      const fit = fitTheme(createPalette(s));
      const overridden = (['light', 'dark'] as const).flatMap((t) => Object.keys(fit.overrides[t]).map((k) => `${t} ${k}`)).sort();
      expect(fit.adjustments.map((a) => `${a.theme} ${a.token}`).sort(), s).toEqual(overridden);
      for (const a of fit.adjustments) {
        expect(a.from.length, s).toBeGreaterThan(3);
        expect(a.to.length, s).toBeGreaterThan(3);
        expect(a.reason.length, s).toBeGreaterThan(15);
      }
    }
  });

  it('keeps the scale and the colour: it only changes which step a token reads, or the foreground of the fill', () => {
    for (const s of extremes) {
      const fit = fitTheme(createPalette(s));
      for (const theme of ['light', 'dark'] as const) {
        for (const [token, value] of Object.entries(fit.overrides[theme])) {
          expect(value, `${s} ${theme} ${token}`).toMatch(/^(var\(--brand-\d+\)|#[0-9A-F]{6})$/);
        }
      }
    }
  });

  it('is not vacuous: without the fit, a yellow fails, and the check says where', () => {
    const yellow = createPalette('#EAB308');
    const raw = failures(yellow, NONE);
    expect(raw.length).toBeGreaterThan(6);
    expect(raw.join('\n')).toMatch(/light --text-brand on --bg-surface/);
    expect(raw.join('\n')).toMatch(/light --interactive-primary-fg on --interactive-primary:/);
    expect(checkTheme(yellow).some((r) => !r.ok)).toBe(true);
    expect(fitTheme(yellow).overrides.light['--interactive-primary-fg']).toBe('#0F1220'); // dark text on a yellow button
  });

  it('puts the hover and the active step the way that keeps the foreground readable', () => {
    const yellow = fitTheme(createPalette('#EAB308')).overrides.light; // a dark foreground: lighter
    expect(Number(/brand-(\d+)/.exec(yellow['--interactive-primary-hover'])![1])).toBeLessThan(600);
    const black = fitTheme(createPalette('#000000')).overrides.dark; // a light foreground on the dark theme's solid: darker
    expect(Number(/brand-(\d+)/.exec(black['--interactive-primary-hover'])![1])).toBeGreaterThan(400);
  });
});
