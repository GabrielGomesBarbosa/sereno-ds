'use client';

import * as React from 'react';
import { RADII, SERENO_BACKGROUND, SERENO_GRAY, type DecodedTheme, type Density, type Radius } from '@sereno-ds/tokens/theme';
import { ColorPicker, Select } from '@sereno-ds/ui';
import { CURATED_FONTS } from '../fonts';

/**
 * The controls of a theme (#217): the brand colour, the gray and the background (`ColorPicker`), roundness, density and the two fonts. One component, used by the Customize drawer (a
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

/** Greys with a tint: the theme takes the hue and the strength, and keeps its own lightness. */
const GRAY_SWATCHES = [
  { value: SERENO_GRAY, label: 'Sereno slate' },
  { value: '#808080', label: 'Neutral' },
  { value: '#857a70', label: 'Warm' },
  { value: '#6b7f6b', label: 'Sage' },
  { value: '#7c6f8f', label: 'Mauve' },
];
const BACKGROUND_SWATCHES = {
  light: [
    { value: SERENO_BACKGROUND.light, label: 'Sereno mist' },
    { value: '#ffffff', label: 'White' },
    { value: '#fbf7f0', label: 'Cream' },
    { value: '#f1f5ee', label: 'Mint' },
  ],
  dark: [
    { value: SERENO_BACKGROUND.dark, label: 'Sereno night' },
    { value: '#000000', label: 'Black' },
    { value: '#17120f', label: 'Coffee' },
    { value: '#1e1e1e', label: 'Charcoal' },
  ],
};
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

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
  /** The theme the background field is for: the one on screen. */
  mode: 'light' | 'dark';
}

export function ThemeControls({ options, onChange, onFont, layout = 'grid', mode }: ThemeControlsProps) {
  /** The background of the other theme stays; the Sereno one of this theme is no choice at all. */
  const setBackground = (hex: string) => {
    const background = { ...options.background };
    if (same(hex, SERENO_BACKGROUND[mode])) delete background[mode];
    else background[mode] = hex;
    onChange({ background: Object.keys(background).length ? background : undefined });
  };

  return (
    <div style={layout === 'grid' ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)' } : { display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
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
      <ColorPicker
        label="Gray"
        value={options.gray ?? SERENO_GRAY}
        onChange={(hex) => {
          if (hex) onChange({ gray: same(hex, SERENO_GRAY) ? undefined : hex });
        }}
        hint="The tint of texts, borders and surfaces."
        swatches={GRAY_SWATCHES}
        locale="en"
      />
      <ColorPicker
        key={mode}
        label={`Background (${mode})`}
        value={options.background?.[mode] ?? SERENO_BACKGROUND[mode]}
        onChange={(hex) => {
          if (hex) setBackground(hex);
        }}
        hint={mode === 'light' ? 'The page behind the cards. A very light colour.' : 'The page behind the cards. A very dark colour.'}
        swatches={BACKGROUND_SWATCHES[mode]}
        locale="en"
      />
      <RoundnessSlider value={options.radius} onChange={(radius) => onChange({ radius })} />
      <Select label="Density" value={options.density} onValueChange={(v) => onChange({ density: v as Density })} options={(Object.keys(DENSITY_LABEL) as Density[]).map((v) => ({ value: v, label: DENSITY_LABEL[v] }))} />
      <Select label="Heading font" value={options.fonts?.display ?? ''} onValueChange={(v) => onFont('display', v)} options={fontOptions('display')} />
      <Select label="Body font" value={options.fonts?.body ?? ''} onValueChange={(v) => onFont('body', v)} options={fontOptions('body')} />
    </div>
  );
}
