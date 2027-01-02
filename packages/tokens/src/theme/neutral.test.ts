import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';
import { createTheme } from './create';
import { decodeTheme, encodeTheme } from './code';
import { NEUTRAL_LITERALS, NEUTRAL_OVERLAY, NEUTRAL_SCALE, SERENO_BACKGROUND, SERENO_GRAY, neutralTheme, tinter } from './neutral';
import { parseHex, rgbToOklch } from './oklch';

const css = readFileSync(new URL('../../colors.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const block = (theme: 'light' | 'dark') => {
  const start = css.indexOf('[data-theme="dark"]{');
  return theme === 'light' ? css.slice(0, start) : css.slice(start);
};
const declarations = (text: string) => [...text.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()] as const);
/** The literal colours of the semantic layer that are not greys: each is the label of a fill, or a status or action colour. */
const NOT_GREY = /^--(interactive-(primary-fg|accent-fg|success|warning|error)|status-(success|warning|error)-)/;
const lightness = (hex: string) => rgbToOklch(parseHex(hex)!).L;

describe('the tables of greys', () => {
  it('are what colors.css says, and list every grey it writes as a colour', () => {
    const light = declarations(block('light'));
    for (const [step, hex] of Object.entries(NEUTRAL_SCALE)) expect(new Map(light).get(`--neutral-${step}`)?.toUpperCase(), step).toBe(hex);
    for (const theme of ['light', 'dark'] as const) {
      const literals = declarations(block(theme)).filter(([name, value]) => /^#[0-9a-f]{6}$/i.test(value) && !/^--[a-z]+-\d+$/.test(name) && !NOT_GREY.test(name));
      expect(Object.fromEntries(literals.map(([n, v]) => [n, v.toUpperCase()]))).toEqual(NEUTRAL_LITERALS[theme]);
      const overlay = new Map(declarations(block(theme))).get('--bg-overlay')!;
      const [r, g, b] = parseHex(NEUTRAL_OVERLAY[theme].color)!.map((c) => Math.round(c * 255));
      expect(overlay).toBe(`rgba(${r},${g},${b},${NEUTRAL_OVERLAY[theme].alpha})`);
    }
  });
});

describe('gray and background', () => {
  it('change nothing when they are the Sereno ones', () => {
    const plain = createTheme();
    const same = createTheme({ gray: SERENO_GRAY, background: { ...SERENO_BACKGROUND } });
    expect(same.css).toBe(plain.css);
    expect(same.adjustments).toEqual([]);
    expect(same.results.every((r) => r.ok)).toBe(true);
  });

  it('a gray gives every grey its hue and keeps its lightness', () => {
    const tint = tinter('#78716C');
    for (const hex of Object.values(NEUTRAL_SCALE)) expect(Math.abs(lightness(tint(hex)) - lightness(hex)), hex).toBeLessThan(0.01);
    const theme = createTheme({ gray: '#78716C' });
    const warm = rgbToOklch(parseHex(theme.variables.root['--neutral-500'])!);
    expect(Math.abs(warm.H - rgbToOklch(parseHex('#78716C')!).H)).toBeLessThan(6);
    expect(theme.variables.light['--bg-canvas']).toBeDefined();
    expect(theme.variables.dark['--text-primary']).toBeDefined();
    expect(theme.css).toContain('--neutral-900:');
    expect(theme.css).toContain('--bg-overlay: rgba(');
  });

  it('a pure grey takes the tint away, and a vivid colour stays a grey', () => {
    expect(rgbToOklch(parseHex(tinter('#808080')(NEUTRAL_SCALE[500]))!).C).toBeLessThan(0.002);
    expect(rgbToOklch(parseHex(tinter('#FF0000')(NEUTRAL_SCALE[500]))!).C).toBeLessThan(0.052);
  });

  it('a background is the canvas of its theme, and a lighter dark one takes the surfaces up with it', () => {
    const theme = createTheme({ background: { light: '#FDFBF7', dark: '#221E1A' } });
    expect(theme.variables.light['--bg-canvas']).toBe('#FDFBF7');
    expect(theme.variables.dark['--neutral-950']).toBe('#221E1A');
    expect(lightness(theme.variables.dark['--neutral-900'])).toBeGreaterThan(lightness('#221E1A'));
    expect(theme.adjustments.filter((a) => a.token === '--bg-canvas')).toEqual([]);
    // only one theme given: the other is left alone
    expect(createTheme({ background: { light: '#FFFFFF' } }).variables.dark).toEqual({});
  });

  it('brings a background that no text could be read on into range, and says so', () => {
    const theme = createTheme({ background: { light: '#444444', dark: '#DDDDDD' } });
    expect(theme.adjustments.map((a) => `${a.theme} ${a.token}`)).toEqual(expect.arrayContaining(['light --bg-canvas', 'dark --bg-canvas']));
    expect(lightness(theme.variables.light['--bg-canvas'])).toBeGreaterThan(0.92);
    expect(lightness(theme.variables.dark['--neutral-950'])).toBeLessThan(0.28);
  });

  it('holds the contrast for every mix of brand, gray and background', () => {
    const brands = ['#4A55B4', '#FACC15', '#000000', '#FFFFFF', '#E11D48', '#22D3EE'];
    const grays = [SERENO_GRAY, '#808080', '#78716C', '#6B7F6B', '#FF00FF', '#FFFF00'];
    const backgrounds = [
      undefined,
      { light: '#FFFFFF', dark: '#000000' },
      { light: '#FFF3A0', dark: '#2A0A3A' },
      { light: '#E4E4FF', dark: '#262626' },
      { light: '#D0F0D0', dark: '#062B1A' },
    ];
    const failing: string[] = [];
    for (const brand of brands) {
      for (const gray of grays) {
        for (const background of backgrounds) {
          const theme = createTheme({ brand, accent: brand, gray, background });
          for (const r of theme.results) if (!r.ok) failing.push(`${brand} ${gray} ${background?.light} ${r.theme} ${r.token} on ${r.against}: ${r.ratio.toFixed(2)}`);
        }
      }
    }
    expect(failing).toEqual([]);
  });

  it('checks the text greys against the canvas that was chosen', () => {
    const { results } = neutralTheme('#FFFF00', { light: '#E0E000' });
    const muted = results.find((r) => r.theme === 'light' && r.token === '--text-muted' && r.against === '--bg-canvas')!;
    expect(muted.ratio).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#000000', '#FFFFFF')).toBe(21);
  });
});

describe('the code of a theme with greys', () => {
  it('is s2, and comes back as it was', () => {
    const code = encodeTheme({ gray: '#78716C', background: { dark: '#141210' } });
    expect(code).toBe('s2...md....78716c..141210');
    expect(decodeTheme(code)).toMatchObject({ gray: '#78716c', background: { dark: '#141210' } });
    expect(decodeTheme(code)!.background!.light).toBeUndefined();
  });

  it('stays s1 without them, or with the Sereno ones', () => {
    expect(encodeTheme({ gray: SERENO_GRAY, background: { ...SERENO_BACKGROUND } })).toBe('s1...md...');
    expect(decodeTheme('s1.0d9488..lc..DM_Sans.')).not.toHaveProperty('gray');
  });

  it('refuses a broken one', () => {
    for (const code of ['s2...md...', 's2...md....zzzzzz..', 's1...md....78716c..']) expect(decodeTheme(code), code).toBeNull();
  });
});
