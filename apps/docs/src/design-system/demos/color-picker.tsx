'use client';

import * as React from 'react';
import { ColorPicker } from '@sereno-ds/ui';

const SWATCHES = [
  { value: '#4a55b4', label: 'Indigo' },
  { value: '#0d9488', label: 'Teal' },
  { value: '#059669', label: 'Emerald' },
  { value: '#d97706', label: 'Amber' },
  { value: '#e11d48', label: 'Rose' },
  { value: '#7c3aed', label: 'Violet' },
];

const GRADIENTS = [
  { value: 'linear-gradient(135deg, #7f56d9 0%, #432e73 100%)', label: 'Plum' },
  { value: 'linear-gradient(135deg, #0ea5e9 0%, #0d9488 100%)', label: 'Lagoon' },
  { value: 'linear-gradient(135deg, #f59e0b 0%, #e11d48 100%)', label: 'Sunset' },
  { value: 'radial-gradient(circle, #a5b4fc 0%, #4a55b4 100%)', label: 'Halo' },
];

function ColorPickerCompleto() {
  const [value, setValue] = React.useState(GRADIENTS[0].value);
  const [saved, setSaved] = React.useState([...SWATCHES, ...GRADIENTS]);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'stretch' }}>
      <div style={{ flex: '1 1 240px', minWidth: 0 }}>
        <ColorPicker
          label="Cover"
          value={value}
          onChange={setValue}
          alpha
          gradient
          swatches={saved}
          onAddSwatch={(added) => setSaved((list) => [...list, { value: added, label: added }])}
          locale="en"
        />
      </div>
      <div
        aria-hidden
        style={{ flex: '1 1 200px', minHeight: 96, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: value || 'transparent' }}
      />
    </div>
  );
}

function ColorPickerBasico() {
  const [colour, setColour] = React.useState('#4a55b4');
  return (
    <div style={{ maxWidth: 260 }}>
      <ColorPicker label="Brand colour" value={colour} onChange={setColour} locale="en" />
    </div>
  );
}

function ColorPickerSwatches() {
  const [colour, setColour] = React.useState('#0d9488');
  return (
    <div style={{ maxWidth: 260 }}>
      <ColorPicker label="Calendar colour" value={colour} onChange={setColour} swatches={SWATCHES} locale="en" />
    </div>
  );
}

function ColorPickerInline() {
  const [colour, setColour] = React.useState('#e11d48');
  return <ColorPicker inline alpha gradient label="Accent" value={colour} onChange={setColour} swatches={SWATCHES} locale="en" />;
}

function ColorPickerEstados() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)', alignItems: 'start' }}>
      <ColorPicker size="sm" label="Small" defaultValue="#0d9488" locale="en" />
      <ColorPicker size="lg" label="Large" defaultValue="#7c3aed" locale="en" />
      <ColorPicker label="Required" required error="Choose a colour." locale="en" />
      <ColorPicker label="Disabled" disabled defaultValue="#475569" locale="en" />
    </div>
  );
}

export const colorPickerDemos = {
  complete: ColorPickerCompleto,
  basic: ColorPickerBasico,
  swatches: ColorPickerSwatches,
  inline: ColorPickerInline,
  states: ColorPickerEstados,
};
