import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createTheme, DENSITIES, RADII, SERENO_ACCENT, SERENO_BRAND } from './create';

const read = (f: string) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const declared = (css: string, name: string) => new RegExp(`${name.replace(/-/g, '\\-')}\\s*:\\s*([^;]+);`).exec(css)?.[1].trim();

describe('createTheme with nothing', () => {
  const theme = createTheme();

  it('is the Sereno look: every value it sets is the one the token files already have, so applying it changes nothing', () => {
    expect(theme.adjustments).toEqual([]);
    expect(theme.variables.light).toEqual({});
    expect(theme.variables.dark).toEqual({});
    expect(theme.results.every((r) => r.ok)).toBe(true);
    const colors = read('colors.css');
    expect(theme.variables.root['--radius-factor']).toBe(declared(read('radii.css'), '--radius-factor'));
    expect(theme.variables.root['--scaling']).toBe(declared(read('spacing.css'), '--scaling'));
    const scales = Object.entries(theme.variables.root).filter(([k]) => /^--(brand|accent)-\d+$/.test(k));
    expect(scales).toHaveLength(21);
    for (const [name, value] of scales) expect(value, name).toBe(declared(colors, name)!.toUpperCase());
  });

  it('does not touch the fonts unless it is asked to', () => {
    expect(Object.keys(theme.variables.root).filter((k) => k.startsWith('--font'))).toEqual([]);
  });

  it('knows the Sereno colours it starts from', () => {
    expect(SERENO_BRAND).toBe(declared(read('colors.css'), '--brand-600')!.toUpperCase());
    expect(SERENO_ACCENT).toBe(declared(read('colors.css'), '--accent-500')!.toUpperCase());
  });
});

describe('createTheme options', () => {
  it('maps the radius and the density to the two multipliers', () => {
    for (const [name, factor] of Object.entries(RADII)) expect(createTheme({ radius: name as keyof typeof RADII }).variables.root['--radius-factor']).toBe(String(factor));
    for (const [name, scaling] of Object.entries(DENSITIES)) expect(createTheme({ density: name as keyof typeof DENSITIES }).variables.root['--scaling']).toBe(String(scaling));
    expect(RADII.none).toBe(0);
    expect(RADII.medium).toBe(1);
    expect(DENSITIES.default).toBe(1);
  });

  it('puts the font names in front of the generic stacks of the Sereno variables', () => {
    const t = createTheme({ fonts: { display: 'Poppins', body: 'Source Serif 4', mono: 'Fira-Code' } });
    expect(t.variables.root['--font-display']).toBe('"Poppins","Segoe UI",system-ui,sans-serif');
    expect(t.variables.root['--font-body']).toBe('"Source Serif 4","Segoe UI",system-ui,sans-serif');
    expect(t.variables.root['--font-mono']).toBe('"Fira-Code",ui-monospace,SFMono-Regular,monospace');
  });

  it('says which option it did not understand', () => {
    expect(() => createTheme({ brand: 'blue' })).toThrow(/brand needs a hex colour/);
    expect(() => createTheme({ accent: '#12' })).toThrow(/accent needs a hex colour/);
    expect(() => createTheme({ radius: 'round' as never })).toThrow(/radius is "round": expected none, small, medium, large, full/);
    expect(() => createTheme({ density: 'tight' as never })).toThrow(/density is "tight": expected compact, default, comfortable/);
  });

  it('does not take the name of something every object has for a radius or a density', () => {
    // `'constructor' in RADII` is true, and RADII['constructor'] is a function: it used to end up in the stylesheet as --radius-factor
    for (const name of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      expect(() => createTheme({ radius: name as never }), name).toThrow(/radius is/);
      expect(() => createTheme({ density: name as never }), name).toThrow(/density is/);
    }
  });

  it('refuses a font name that could break out of the stylesheet (it can come from a URL)', () => {
    for (const bad of ['Evil"; } body { display: none', 'a;b', 'x{y}', 'quote"', 'back\\slash', 'new\nline', '', ' leading', 'a'.repeat(70), 'url(x)']) {
      expect(() => createTheme({ fonts: { body: bad } }), JSON.stringify(bad)).toThrow(TypeError);
    }
  });
});

describe('createTheme from a colour', () => {
  const yellow = createTheme({ brand: '#EAB308' });

  it('has the eleven brand steps with the colour as the solid, and makes it accessible', () => {
    expect(yellow.variables.root['--brand-600']).toBe('#EAB308');
    expect(Object.keys(yellow.variables.root).filter((k) => k.startsWith('--brand-'))).toHaveLength(11);
    expect(yellow.variables.light['--text-brand']).toBe('var(--brand-800)');
    expect(yellow.variables.light['--interactive-primary-fg']).toBe('#0F1220');
    expect(yellow.adjustments.length).toBeGreaterThan(5);
    expect(yellow.results.every((r) => r.ok)).toBe(true);
  });

  it('leaves the accent as the Sereno accent when none is given', () => {
    expect(yellow.variables.root['--accent-500']).toBe(SERENO_ACCENT);
  });

  it('is the same CSS for the same choices', () => {
    expect(createTheme({ brand: '#EAB308', radius: 'large' }).css).toBe(createTheme({ radius: 'large', brand: '#EAB308' }).css);
  });
});

describe('the CSS', () => {
  const css = createTheme({ brand: '#EAB308', accent: '#FDE68A', radius: 'none', density: 'compact', fonts: { body: 'Poppins' } }).css;

  it('is balanced and made of declarations only, with nothing undefined in it', () => {
    expect(css.match(/\{/g)!.length).toBe(css.match(/\}/g)!.length);
    expect(css).not.toMatch(/undefined|NaN|\[object/);
    for (const line of css.split('\n')) {
      if (!line.startsWith('  ')) continue;
      expect(line, line).toMatch(/^ {2}--[a-z0-9-]+: [^;{}]+;$/);
    }
  });

  it('puts the multipliers and fonts on :root, the scales where colors.css declares them, and the semantic overrides where they cannot leak to the other theme', () => {
    expect(css).toMatch(/:root \{\n {2}--radius-factor: 0;\n {2}--scaling: 0\.9;\n {2}--font-body: "Poppins",/);
    expect(css).toMatch(/:root, \[data-theme="light"\] \{\n {2}--brand-50: #/);
    // not `:root` alone, which would also match a dark page and win over the dark values
    expect(css).toMatch(/:root:not\(\[data-theme="dark"\]\), \[data-theme="light"\] \{\n {2}--text-brand: var\(--brand-800\);/);
  });

  it('has a dark block only when the dark theme had to change', () => {
    expect(createTheme({ brand: '#4A55B4' }).css).not.toMatch(/data-theme="dark"/);
    expect(createTheme({ brand: '#000000' }).css).toMatch(/\[data-theme="dark"\] \{/);
  });
});
