'use client';

import { IconButton, Typography } from '@sereno-ds/ui';
import { LOOKS } from '@/design-system/looks';
import { useCustomize } from '@/design-system/customize/customizeContext';

/** The ready-made themes, right on the home page: one click and the whole page wears it. One row, so it stays a pill in any roundness. */
export function ThemeDots() {
  const { code, apply } = useCustomize();
  const current = LOOKS.find((look) => look.code === code)?.label ?? 'Custom';
  return (
    <div className="hm-themes">
      <div role="group" aria-label="Try a theme" className="hm-dots">
        {LOOKS.map((look) => (
          <IconButton key={look.id} size="sm" variant={code === look.code ? 'secondary' : 'ghost'} label={look.label} aria-pressed={code === look.code} onClick={() => apply(look.options)}>
            <span aria-hidden className="hm-dot" style={{ background: `linear-gradient(135deg, ${look.swatch[0]} 50%, ${look.swatch[1]} 50%)` }} />
          </IconButton>
        ))}
      </div>
      <Typography as="span" variant="bodySm" color="secondary" aria-live="polite">
        {current} theme
      </Typography>
    </div>
  );
}
