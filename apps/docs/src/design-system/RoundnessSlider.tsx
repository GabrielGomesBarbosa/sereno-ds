'use client';

import * as React from 'react';
import { Alert, Avatar, Badge, Button, Card, Input } from '@sereno-ds/ui';
import { Info } from 'lucide-react';

/**
 * A slider for `--radius-factor` (#194), to see what the number does without opening a console.
 *
 * It sets the factor on `:root`, which is where it has to be set (a custom property that uses `var()` is resolved where it is declared, so a wrapper
 * would not reach the radius tokens: that is the gotcha the text next to it explains). So it moves **the whole page**, the docs' own sidebar and
 * header included, and that is the point: every corner you can see is made from the same tokens. It puts the page back when the section goes away
 * (a client-side navigation to another page, or a reload).
 */

const PRESETS = [
  { value: 0, label: 'Square' },
  { value: 1, label: 'Sereno' },
  { value: 1.5, label: 'Rounder' },
  { value: 3, label: 'Round' },
] as const;

const MIN = 0;
const MAX = 3;
const STEP = 0.1;
const LIKE_SERENO = 1;

const panel: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-4)',
  padding: 'var(--space-4)',
  maxWidth: 560,
  border: '1px solid var(--border-default)',
  borderRadius: 'var(--radius-lg)',
  background: 'var(--bg-surface)',
};

export function RoundnessSlider() {
  const [factor, setFactor] = React.useState<number>(LIKE_SERENO);

  React.useEffect(() => {
    const root = document.documentElement;
    if (factor === LIKE_SERENO) root.style.removeProperty('--radius-factor');
    else root.style.setProperty('--radius-factor', String(factor));
    return () => {
      root.style.removeProperty('--radius-factor');
    };
  }, [factor]);

  const shown = Number.isInteger(factor) ? String(factor) : factor.toFixed(1);
  const name = PRESETS.find((p) => p.value === factor)?.label;

  return (
    <div style={panel} data-roundness-slider>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
        <label htmlFor="radius-factor-slider" style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--text-primary)' }}>
          Roundness
        </label>
        <output htmlFor="radius-factor-slider" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          --radius-factor: {shown}
        </output>
      </div>

      <input
        id="radius-factor-slider"
        type="range"
        min={MIN}
        max={MAX}
        step={STEP}
        value={factor}
        aria-valuetext={name ? `${shown}, ${name}` : shown}
        onChange={(e) => setFactor(Math.round(Number(e.target.value) * 10) / 10)}
        style={{ width: '100%', margin: 0, height: 32, accentColor: 'var(--interactive-primary)', cursor: 'pointer' }}
      />

      <div role="group" aria-label="Roundness presets" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
        {PRESETS.map((p) => (
          <Button key={p.value} size="sm" variant={factor === p.value ? 'primary' : 'secondary'} aria-pressed={factor === p.value} onClick={() => setFactor(p.value)}>
            {p.label} · {p.value}
          </Button>
        ))}
      </div>

      <div aria-label="Components drawn with this roundness" role="group" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-3)' }}>
          <Button>Confirm booking</Button>
          <Button variant="secondary">Cancel</Button>
          <Badge tone="success">Confirmed</Badge>
          <Avatar name="Ana Beatriz Ramos" size="md" />
        </div>
        <Input label="Full name" placeholder="Marina Alves" hint="The badge follows too, a pill from 1 up and square at 0. The avatar stays round." />
        <Card padding="md" elevation="sm">
          <div style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--text-primary)' }}>Weekly summary</div>
          <div style={{ marginTop: 6, fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', lineHeight: 1.55, color: 'var(--text-secondary)' }}>You saw 18 clients this week: 3 more than last week.</div>
        </Card>
        <Alert tone="info" icon={<Info size={18} strokeWidth={1.75} />} title="Everything moves together">
          This slider sets the factor on <code style={{ fontFamily: 'var(--font-mono)' }}>:root</code>, so the whole page changes, this sidebar included. It is put back when you leave the page.
        </Alert>
      </div>
    </div>
  );
}
