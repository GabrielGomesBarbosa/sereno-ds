'use client';

import { Button } from '@sereno-ds/ui';
import { RotateCcw } from 'lucide-react';
import { useCustomize } from './customizeContext';

/**
 * The "Theme" button in the header (#217), and, while the theme is not the Sereno look, a "Custom theme · Reset" chip beside it: so nobody takes the docs for
 * broken when the brand, the density or the fonts of the whole page changed. On a phone the chip is the reset icon and "Reset".
 */
export function CustomizeButton() {
  const { open, setOpen, isDefault, reset, options } = useCustomize();
  return (
    <>
      {!isDefault && (
        <Button variant="secondary" size="sm" iconLeft={<RotateCcw size={14} strokeWidth={2} />} onClick={reset} title="Back to the Sereno look">
          <span className="ds-custom-chip-text">Custom theme · </span>Reset
        </Button>
      )}
      <Button
        variant="secondary"
        size="sm"
        aria-label="Theme: customize the design system"
        aria-expanded={open}
        aria-haspopup="dialog"
        iconLeft={<span aria-hidden className="ds-theme-dot" style={isDefault ? undefined : { background: options.brand }} />}
        onClick={() => setOpen(!open)}
      >
        <span className="ds-theme-label">Theme</span>
      </Button>
    </>
  );
}
