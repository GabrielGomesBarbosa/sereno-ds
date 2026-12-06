import { describe, expect, it } from 'vitest';
import { decodeTheme, encodeTheme } from './code';
import { createTheme, DENSITIES, RADII, SERENO_ACCENT, SERENO_BRAND, type ThemeOptions } from './create';

const SERENO = { brand: SERENO_BRAND, accent: SERENO_ACCENT, radius: 'medium', density: 'default' } as const;

describe('encodeTheme', () => {
  it('writes the Sereno look as the shortest code, with nothing in it', () => {
    expect(encodeTheme()).toBe('s1...md...');
    expect(encodeTheme({})).toBe('s1...md...');
    expect(encodeTheme({ brand: SERENO_BRAND, accent: SERENO_ACCENT.toLowerCase(), radius: 'medium', density: 'default' }), 'the Sereno values in any case are still the Sereno look').toBe('s1...md...');
  });

  it('writes a theme in one short line with nothing a URL has to escape', () => {
    const code = encodeTheme({ brand: '#0D9488', accent: '#E11D48', radius: 'large', density: 'compact', fonts: { display: 'Lora', body: 'DM Sans', mono: 'Fira Code' } });
    expect(code).toBe('s1.0d9488.e11d48.lc.Lora.DM_Sans.Fira_Code');
    expect(encodeURIComponent(code)).toBe(code);
    expect(code.length).toBeLessThan(60);
  });

  it('is what the docs and the changeset show', () => {
    const options: ThemeOptions = { brand: '#0D9488', radius: 'large', density: 'compact', fonts: { body: 'DM Sans' } };
    expect(encodeTheme(options)).toBe('s1.0d9488..lc..DM_Sans.');
    expect(decodeTheme('s1.0d9488..lc..DM_Sans.')).toEqual({ brand: '#0d9488', accent: '#0FA695', radius: 'large', density: 'compact', fonts: { body: 'DM Sans' } });
  });

  it('says what it did not understand, as createTheme does', () => {
    expect(() => encodeTheme({ brand: 'blue' })).toThrow(/brand needs a colour of 6 hex digits/);
    expect(() => encodeTheme({ brand: '#abc' })).toThrow(/brand needs a colour of 6 hex digits/);
    expect(() => encodeTheme({ accent: '12' })).toThrow(/accent needs a colour/);
    expect(() => encodeTheme({ radius: 'round' as never })).toThrow(/radius is "round"/);
    expect(() => encodeTheme({ radius: 'constructor' as never })).toThrow(/radius is/);
    expect(() => encodeTheme({ density: 'tight' as never })).toThrow(/density is "tight"/);
    expect(() => encodeTheme({ fonts: { body: 'a;b' } })).toThrow(/fonts.body is/);
  });
});

describe('decodeTheme', () => {
  it('turns the shortest code back into the Sereno look, filled in', () => {
    expect(decodeTheme('s1...md...')).toEqual(SERENO);
  });

  it('round trips every radius, every density and the fonts', () => {
    for (const radius of Object.keys(RADII) as Array<keyof typeof RADII>) {
      for (const density of Object.keys(DENSITIES) as Array<keyof typeof DENSITIES>) {
        const options: ThemeOptions = { brand: '#0d9488', accent: '#e11d48', radius, density, fonts: { display: 'Lora', body: 'Source Sans 3', mono: 'JetBrains Mono' } };
        expect(decodeTheme(encodeTheme(options)), `${radius} ${density}`).toEqual(options);
      }
    }
  });

  it('round trips colours in any case to lower case, and a partial theme to a filled in one', () => {
    expect(decodeTheme(encodeTheme({ brand: '#0D9488' }))).toEqual({ ...SERENO, brand: '#0d9488' });
    expect(decodeTheme(encodeTheme({ fonts: { body: 'Poppins' } }))).toEqual({ ...SERENO, fonts: { body: 'Poppins' } });
    expect(decodeTheme(encodeTheme({ radius: 'none' }))).toEqual({ ...SERENO, radius: 'none' });
  });

  it('gives back something createTheme takes, and the same theme', () => {
    const options: ThemeOptions = { brand: '#7c3aed', accent: '#f59e0b', radius: 'full', density: 'comfortable', fonts: { display: 'Lora' } };
    const decoded = decodeTheme(encodeTheme(options))!;
    expect(createTheme(decoded).css).toBe(createTheme(options).css);
  });

  it('is the same for any input a person could put in a link: a broken code is null, never a throw', () => {
    const c = (brand = '', accent = '', look = 'md', display = '', body = '', mono = '') => ['s1', brand, accent, look, display, body, mono].join('.');
    const broken: unknown[] = [
      '', ' ', 's1', 's1.', 's1.....', 's1...md..', 's1...md....', 's2...md...', 'S1...md...', '...md...', 'x'.repeat(5000), '%s%s%s',
      c('zzzzzz'), c('0d948'), c('0d94888'), c('#0d9488'), c('', 'zzzzzz'), c('', '12'), c('constructor'),
      c('', '', ''), c('', '', 'm'), c('', '', 'mdd'), c('', '', 'xd'), c('', '', 'mq'), c('', '', 'MD'), c('', '', '__'), c('', '', 'dm'),
      c('', '', 'md', 'a;b'), c('', '', 'md', '_Lora'), c('', '', 'md', 'Lora%20x'), c('', '', 'md', 'a'.repeat(70)), c('', '', 'md', 'Lora\n'), c('', '', 'md', 'url(x)'),
      c('', '', 'md', 'Evil"}'), c('', '', 'md', '', '{', ''), c('', '', 'md', '', '', '<b>'),
      null, undefined, 42, {}, [], ['s1...md...'], true, () => 's1...md...',
    ];
    for (const code of broken) expect(() => decodeTheme(code), String(code)).not.toThrow();
    for (const code of broken) expect(decodeTheme(code), JSON.stringify(code)).toBeNull();
  });

  it('forgives the spaces around a code (a copy often brings them)', () => {
    expect(decodeTheme('  s1...md...\n')).toEqual(SERENO);
  });

  it('is exactly what the engine takes: a decoded theme never makes createTheme throw', () => {
    // every code that decodes is something createTheme accepts, so a link can never break the page that opens it
    const codes = ['s1...md...', 's1.0d9488.e11d48.lc.Lora.DM_Sans.', 's1.ffffff.000000.fx...', 's1.EAB308..nc.Source_Sans_3.Source_Sans_3.JetBrains_Mono', 's1...md.A-B.x-1.'];
    for (const code of codes) {
      const decoded = decodeTheme(code);
      expect(decoded, code).not.toBeNull();
      expect(() => createTheme(decoded!), code).not.toThrow();
    }
  });
});
