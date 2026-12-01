'use client';

import * as React from 'react';
import type { DecodedTheme, Density, Radius } from '@sereno-ds/tokens/theme';
import { Input, Select } from '@sereno-ds/ui';
import { CURATED_FONTS } from '../fonts';

/**
 * The controls of a theme (#217): the brand colour (the native picker and a hex field), roundness, density and the two fonts. One component, used by the
 * Customize drawer (a column, on every page) and by the playground page (a grid): they were two copies of the same markup.
 *
 * It holds nothing but the text being typed in the hex field; the theme itself is the caller's (`options`, `onChange`, `onFont`).
 */

const HEX = /^#?([0-9a-f]{6})$/i;

const RADIUS_LABEL: Record<Radius, string> = { none: 'None', small: 'Small', medium: 'Medium (Sereno)', large: 'Large', full: 'Full' };
const DENSITY_LABEL: Record<Density, string> = { compact: 'Compact', default: 'Default (Sereno)', comfortable: 'Comfortable' };
const SERENO_FONT = { display: 'Manrope', body: 'Inter' } as const;

const fontOptions = (kind: 'display' | 'body') => [
  { value: '', label: `${SERENO_FONT[kind]} (Sereno)` },
  ...CURATED_FONTS.filter((f) => f.suits.includes(kind) && f.name !== SERENO_FONT[kind]).map((f) => ({ value: f.name, label: `${f.name}, ${f.style}` })),
];

export interface ThemeControlsProps {
  options: DecodedTheme;
  onChange: (patch: Partial<DecodedTheme>) => void;
  onFont: (kind: 'display' | 'body', name: string) => void;
  /** `stack`: one column (the drawer). `grid`: as many columns as fit (the playground page). */
  layout?: 'stack' | 'grid';
}

export function ThemeControls({ options, onChange, onFont, layout = 'grid' }: ThemeControlsProps) {
  const [typed, setTyped] = React.useState<string | null>(null);
  const brandShown = typed ?? options.brand;
  const brandValid = typed === null || HEX.test(typed.trim());
  const picked = HEX.exec(options.brand)?.[1] ?? '4a55b4';

  return (
    <div style={layout === 'grid' ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)' } : { display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <Input
        label="Brand colour"
        value={brandShown}
        spellCheck={false}
        autoComplete="off"
        hint="The solid of the primary fill. 6 hex digits."
        error={brandValid ? undefined : 'Use 6 hex digits, such as #0d9488'}
        onChange={(e) => {
          const text = e.target.value;
          setTyped(text);
          const hex = HEX.exec(text.trim())?.[1];
          if (hex) onChange({ brand: `#${hex.toLowerCase()}` });
        }}
        onBlur={() => setTyped(null)}
        suffix={
          <input
            type="color"
            aria-label="Pick the brand colour"
            value={`#${picked.toLowerCase()}`}
            onChange={(e) => {
              setTyped(null);
              onChange({ brand: e.target.value.toLowerCase() });
            }}
            style={{ width: 36, height: 36, margin: -4, padding: 0, border: 'none', background: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
          />
        }
      />
      <Select label="Roundness" value={options.radius} onValueChange={(v) => onChange({ radius: v as Radius })} options={(Object.keys(RADIUS_LABEL) as Radius[]).map((v) => ({ value: v, label: RADIUS_LABEL[v] }))} />
      <Select label="Density" value={options.density} onValueChange={(v) => onChange({ density: v as Density })} options={(Object.keys(DENSITY_LABEL) as Density[]).map((v) => ({ value: v, label: DENSITY_LABEL[v] }))} />
      <Select label="Heading font" value={options.fonts?.display ?? ''} onValueChange={(v) => onFont('display', v)} options={fontOptions('display')} />
      <Select label="Body font" value={options.fonts?.body ?? ''} onValueChange={(v) => onFont('body', v)} options={fontOptions('body')} />
    </div>
  );
}
