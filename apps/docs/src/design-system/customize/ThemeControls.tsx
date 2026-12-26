'use client';

import * as React from 'react';
import { RADII, type DecodedTheme, type Density, type Radius } from '@sereno-ds/tokens/theme';
import { ColorPicker, Select } from '@sereno-ds/ui';
import { CURATED_FONTS } from '../fonts';

/**
 * The controls of a theme (#217): the brand colour (`ColorPicker`), roundness, density and the two fonts. One component, used by the Customize drawer (a
 * column, on every page) and by the playground page (a grid): they were two copies of the same markup.
 *
 * It holds nothing: the theme is the caller's (`options`, `onChange`, `onFont`).
 */

/** Starting points for the brand colour; any other one can be picked or typed. */
const BRAND_SWATCHES = [
  { value: '#4a55b4', label: 'Sereno indigo' },
  { value: '#0d9488', label: 'Teal' },
  { value: '#059669', label: 'Emerald' },
  { value: '#0284c7', label: 'Sky' },
  { value: '#7c3aed', label: 'Violet' },
  { value: '#e11d48', label: 'Rose' },
  { value: '#d97706', label: 'Amber' },
  { value: '#475569', label: 'Slate' },
];

const RADIUS_LABEL: Record<Radius, string> = { none: 'None', small: 'Small', medium: 'Medium (Sereno)', large: 'Large', full: 'Full' };
const DENSITY_LABEL: Record<Density, string> = { compact: 'Compact', default: 'Default (Sereno)', comfortable: 'Comfortable' };
const RADII_ORDER = Object.keys(RADII) as Radius[];
const SERENO_FONT = { display: 'Manrope', body: 'Inter' } as const;

const fontOptions = (kind: 'display' | 'body') => [
  { value: '', label: `${SERENO_FONT[kind]} (Sereno)` },
  ...CURATED_FONTS.filter((f) => f.suits.includes(kind) && f.name !== SERENO_FONT[kind]).map((f) => ({ value: f.name, label: `${f.name}, ${f.style}` })),
];

/** The roundness as a slider with a stop for each radius the theme engine has (none, small, medium, large, full), the way shadcn's customiser steps it. */
function RoundnessSlider({ value, onChange }: { value: Radius; onChange: (radius: Radius) => void }) {
  const id = React.useId();
  const index = RADII_ORDER.indexOf(value);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
        <label htmlFor={id} style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--text-primary)' }}>
          Roundness
        </label>
        <output htmlFor={id} style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          {RADIUS_LABEL[value]}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={RADII_ORDER.length - 1}
        step={1}
        value={index}
        aria-valuetext={RADIUS_LABEL[value]}
        onChange={(e) => onChange(RADII_ORDER[Number(e.target.value)])}
        style={{ width: '100%', margin: 0, height: 32, accentColor: 'var(--interactive-primary)', cursor: 'pointer' }}
      />
      <div aria-hidden style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-body)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>
        {RADII_ORDER.map((r) => (
          <span key={r}>{r[0].toUpperCase() + r.slice(1)}</span>
        ))}
      </div>
    </div>
  );
}

export interface ThemeControlsProps {
  options: DecodedTheme;
  onChange: (patch: Partial<DecodedTheme>) => void;
  onFont: (kind: 'display' | 'body', name: string) => void;
  /** `stack`: one column (the drawer). `grid`: as many columns as fit (the playground page). */
  layout?: 'stack' | 'grid';
  /** The brand colour field. The drawer leaves it out for now (the palette is for a second version); the playground page has it. */
  brand?: boolean;
}

export function ThemeControls({ options, onChange, onFont, layout = 'grid', brand = true }: ThemeControlsProps) {
  return (
    <div style={layout === 'grid' ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)' } : { display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {brand && (
        <ColorPicker
          label="Brand colour"
          value={options.brand}
          onChange={(hex) => {
            if (hex) onChange({ brand: hex }); // an emptied field keeps the colour: a theme always has one
          }}
          hint="The solid of the primary fill. 6 hex digits."
          swatches={BRAND_SWATCHES}
          locale="en"
        />
      )}
      <RoundnessSlider value={options.radius} onChange={(radius) => onChange({ radius })} />
      <Select label="Density" value={options.density} onValueChange={(v) => onChange({ density: v as Density })} options={(Object.keys(DENSITY_LABEL) as Density[]).map((v) => ({ value: v, label: DENSITY_LABEL[v] }))} />
      <Select label="Heading font" value={options.fonts?.display ?? ''} onValueChange={(v) => onFont('display', v)} options={fontOptions('display')} />
      <Select label="Body font" value={options.fonts?.body ?? ''} onValueChange={(v) => onFont('body', v)} options={fontOptions('body')} />
    </div>
  );
}
