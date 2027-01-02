import { decodeTheme, encodeTheme, type DecodedTheme, type ThemeOptions } from '@sereno-ds/tokens/theme';

/**
 * Ready-made themes for the "Theme" panel: one click shows the whole docs with other colours, roundness and fonts, so a developer can see how far
 * the same components go. Each one is only options of `createTheme()`: no component changes, and `Sereno` applies nothing at all.
 */
export interface Look {
  id: string;
  label: string;
  /** The two dots of its button. */
  swatch: [string, string];
  options: DecodedTheme;
  code: string;
}

const look = (id: string, label: string, swatch: [string, string], options: ThemeOptions): Look => {
  const code = encodeTheme(options);
  return { id, label, swatch, code, options: decodeTheme(code)! };
};

export const LOOKS: readonly Look[] = [
  look('sereno', 'Sereno', ['#4a55b4', '#0fa695'], {}),
  look('ocean', 'Ocean', ['#0369a1', '#0d9488'], { brand: '#0369a1', accent: '#0d9488', radius: 'large' }),
  look('forest', 'Forest', ['#2f6b4f', '#a16207'], { brand: '#2f6b4f', accent: '#a16207', gray: '#6b7f6b', background: { light: '#f1f5ee', dark: '#0e140f' }, radius: 'small', fonts: { display: 'Lora' } }),
  look('sunset', 'Sunset', ['#c2410c', '#be185d'], { brand: '#c2410c', accent: '#be185d', gray: '#857a70', background: { light: '#fbf7f0', dark: '#17120f' }, radius: 'full', fonts: { display: 'DM Sans', body: 'DM Sans' } }),
  look('violet', 'Violet', ['#7c3aed', '#db2777'], { brand: '#7c3aed', accent: '#db2777', radius: 'large', fonts: { display: 'Space Grotesk' } }),
  look('graphite', 'Graphite', ['#334155', '#64748b'], { brand: '#334155', accent: '#475569', gray: '#808080', background: { light: '#f4f4f4', dark: '#121212' }, radius: 'none', density: 'compact' }),
];
