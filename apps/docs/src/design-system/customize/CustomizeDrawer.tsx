'use client';

import Link from 'next/link';
import { Button, Drawer, Typography, useToast } from '@sereno-ds/ui';
import { Copy, RotateCcw } from 'lucide-react';
import { useCustomize } from './customizeContext';
import { ThemeControls } from './ThemeControls';

/**
 * The panel of the gear (#217): the controls of a theme in a non-modal `Drawer`, so the page behind stays visible and usable while a person changes the
 * brand colour, the roundness, the density or the fonts, on whatever component page they are on. On a phone it is the usual bottom sheet.
 */
export function CustomizeDrawer() {
  const { open, setOpen, options, change, setFont, reset, resets, isDefault, link } = useCustomize();
  const { toast } = useToast();

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link());
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy the link', { description: 'Copy the address of the page instead: it has the theme in it.' });
    }
  };

  return (
    <Drawer modal={false} size="sm" open={open} onClose={() => setOpen(false)} dividers className="ds-customize-drawer">
      <Drawer.Header title="Customize" description="Changes apply to the whole docs, and you can keep using the page.">
        <Drawer.Close />
      </Drawer.Header>
      <Drawer.Body>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <ThemeControls key={resets} layout="stack" options={options} onChange={change} onFont={setFont} />
          <Typography as="p" variant="bodySm" color="muted" style={{ margin: 0 }}>
            The contrast report, the CSS to copy and a live preview are on the{' '}
            <Link href="/design-system/theme" style={{ color: 'var(--text-brand)' }} onClick={() => setOpen(false)}>
              theme playground
            </Link>
            .
          </Typography>
        </div>
      </Drawer.Body>
      <Drawer.Footer>
        <Button variant="secondary" iconLeft={<RotateCcw size={16} strokeWidth={1.75} />} disabled={isDefault} onClick={reset}>
          Reset
        </Button>
        <Button variant="secondary" iconLeft={<Copy size={16} strokeWidth={1.75} />} onClick={copyLink}>
          Copy link
        </Button>
      </Drawer.Footer>
    </Drawer>
  );
}
