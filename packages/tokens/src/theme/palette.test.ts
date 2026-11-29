import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { distance, inGamut, parseHex, rgbToOklch, toHex } from './oklch';
import { createPalette, generateScale, PALETTE_STEPS } from './palette';
import { BRAND } from './reference';

const colorsCss = readFileSync(new URL('../../colors.css', import.meta.url), 'utf8');
const sereno = (step: number) => new RegExp(`--brand-${step}:(#[0-9A-Fa-f]{6})`).exec(colorsCss)![1].toUpperCase();
const lch = (hex: string) => rgbToOklch(parseHex(hex)!);

describe('the reference', () => {
  it('is the profile of the Sereno brand scale in colors.css (change one and the other has to follow)', () => {
    const j = BRAND.steps.indexOf(BRAND.seedStep);
    const scale = BRAND.steps.map((s) => lch(sereno(s)));
    const wrap = (d: number) => ((d + 540) % 360) - 180;
    const derived = {
      L: scale.map((c) => Number(c.L.toFixed(6))),
      k: scale.map((c) => Number((c.C / scale[j].C).toFixed(6))),
      dH: scale.map((c) => Number(wrap(c.H - scale[j].H).toFixed(4))),
    };
    const close = (a: readonly number[], b: readonly number[], tol: number) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= tol);
    const ok = close(BRAND.L, derived.L, 1e-5) && close(BRAND.k, derived.k, 1e-5) && close(BRAND.dH, derived.dH, 1e-3);
    expect(ok, `the brand scale of colors.css changed: set L, k and dH of BRAND in src/theme/reference.ts to\nL: ${JSON.stringify(derived.L)}\nk: ${JSON.stringify(derived.k)}\ndH: ${JSON.stringify(derived.dH)}`).toBe(true);
  });
});

describe('createPalette from the Sereno colour', () => {
  const palette = createPalette(sereno(600));

  it('has the eleven steps', () => {
    expect(Object.keys(palette).map(Number)).toEqual([...PALETTE_STEPS]);
  });

  it('reproduces the Sereno brand scale, step by step, so the default does not move', () => {
    for (const step of PALETTE_STEPS) {
      const d = distance(lch(palette[step]), lch(sereno(step)));
      expect(d, `--brand-${step}: ${palette[step]} against ${sereno(step)}`).toBeLessThan(0.002); // 8-bit rounding is about 0.002; a person sees 0.02
    }
  });

  it('keeps the chosen colour as the solid, exactly', () => {
    expect(palette[600]).toBe(sereno(600));
  });
});

describe('createPalette from any colour', () => {
  const lightnesses = [0.3, 0.45, 0.6, 0.75, 0.88];
  const chromas = [0.03, 0.09, 0.16];
  const seeds: string[] = [];
  for (let h = 0; h < 360; h += 15) for (const L of lightnesses) for (const C of chromas) {
    // the gamut limits chroma at a given lightness and hue: the seed is the largest chroma that fits, up to C
    const rgb = oklchToHex(L, C, h);
    seeds.push(rgb);
  }

  function oklchToHex(L: number, C: number, H: number) {
    // fit by bisection through the engine's own helpers
    let c = C;
    while (!inGamut({ L, C: c, H }) && c > 0) c -= 0.002;
    const [r, g, b] = (() => {
      const a = c * Math.cos((H * Math.PI) / 180);
      const bb = c * Math.sin((H * Math.PI) / 180);
      const l = (L + 0.3963377774 * a + 0.2158037573 * bb) ** 3;
      const m = (L - 0.1055613458 * a - 0.0638541728 * bb) ** 3;
      const s = (L - 0.0894841775 * a - 1.291485548 * bb) ** 3;
      const lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
      return lin.map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(Math.max(v, 0), 1 / 2.4) - 0.055));
    })();
    return toHex([r, g, b]);
  }

  it(`makes a scale of the right shape for ${seeds.length} colours`, () => {
    for (const seed of seeds) {
      const p = createPalette(seed);
      const hexes = PALETTE_STEPS.map((s) => p[s]);
      for (const hex of hexes) expect(hex, seed).toMatch(/^#[0-9A-F]{6}$/);
      expect(p[600], seed).toBe(toHex(parseHex(seed)!)); // the solid is the colour
      const Ls = hexes.map((h) => lch(h).L);
      for (let i = 1; i < Ls.length; i++) expect(Ls[i], `${seed}: step ${PALETTE_STEPS[i]} is not darker than ${PALETTE_STEPS[i - 1]}`).toBeLessThan(Ls[i - 1]);
    }
  });

  it('keeps the hue of the colour (within the drift of the reference) wherever the chroma is enough to have one', () => {
    for (const seed of seeds) {
      const base = lch(seed);
      if (base.C < 0.04) continue;
      const p = createPalette(seed);
      for (const step of PALETTE_STEPS) {
        const c = lch(p[step]);
        if (c.C < 0.025) continue; // a very pale or very dark step: 8-bit rounding moves its hue
        const dh = Math.abs(((c.H - base.H + 540) % 360) - 180);
        expect(dh, `${seed} step ${step}`).toBeLessThan(12);
      }
    }
  });
});

describe('createPalette input', () => {
  it('takes a colour with or without the #, in short form, in any case', () => {
    expect(createPalette('4a55b4')).toEqual(createPalette('#4A55B4'));
    expect(createPalette('#abc')[600]).toBe('#AABBCC');
  });

  it('throws a TypeError that says what it wanted, for what is not a hex colour', () => {
    for (const bad of ['', 'blue', '#12', '#12345', 'rgb(1,2,3)', '#gggggg']) expect(() => createPalette(bad), bad).toThrow(TypeError);
    expect(() => createPalette('blue')).toThrow(/hex colour/);
  });

  it('makes a plain grey scale of a grey, a white and a black, without a NaN', () => {
    for (const seed of ['#808080', '#FFFFFF', '#000000']) {
      const p = createPalette(seed);
      for (const step of PALETTE_STEPS) expect(p[step], `${seed} ${step}`).toMatch(/^#[0-9A-F]{6}$/);
      const Ls = PALETTE_STEPS.map((s) => lch(p[s]).L);
      for (let i = 1; i < Ls.length; i++) expect(Ls[i]).toBeLessThanOrEqual(Ls[i - 1] + 1e-9);
    }
  });
});

describe('generateScale', () => {
  it('works for any reference, not only the brand one', () => {
    const accent = { steps: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900], seedStep: 500, L: [0.97, 0.93, 0.87, 0.8, 0.72, 0.65, 0.57, 0.47, 0.38, 0.3], k: [0.1, 0.2, 0.4, 0.65, 0.9, 1, 0.9, 0.7, 0.55, 0.4], dH: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
    const scale = generateScale('#0FA695', accent);
    expect(Object.keys(scale)).toHaveLength(10);
    expect(scale[500]).toBe('#0FA695');
  });
});
