'use client';

import { Button, IconButton } from '@sereno-ds/ui';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useCustomize } from './customizeContext';

/**
 * The gear in the header (#217), and, while the theme is not the Sereno look, a "Custom theme · Reset" chip beside it: so nobody takes the docs for
 * broken when the brand, the density or the fonts of the whole page changed. On a phone the chip is the reset icon and "Reset".
 */
export function CustomizeButton() {
  const { open, setOpen, isDefault, reset } = useCustomize();
  return (
    <>
      {!isDefault && (
        <Button variant="secondary" size="sm" iconLeft={<RotateCcw size={14} strokeWidth={2} />} onClick={reset} title="Back to the Sereno look">
          <span className="ds-custom-chip-text">Custom theme · </span>Reset
        </Button>
      )}
      <IconButton variant="ghost" label="Customize the design system" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(!open)}>
        <SlidersHorizontal size={20} strokeWidth={1.75} />
      </IconButton>
    </>
  );
}
