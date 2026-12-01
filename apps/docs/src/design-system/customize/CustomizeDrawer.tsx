'use client';

import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Button, Drawer, Switch, Typography, useToast } from '@sereno-ds/ui';
import { Copy, RotateCcw } from 'lucide-react';
import { useCustomize } from './customizeContext';
import { ThemeControls } from './ThemeControls';

/**
 * The panel of the gear (#217): the controls of a theme in a non-modal `Drawer`, so the page behind stays visible and usable while a person changes the
 * roundness, the density or the fonts, on whatever component page they are on. It is a full-height panel and covers the header, as a
 * drawer does: it closes with its own X, with Escape, or with the gear when it is not covered. On a phone it is the usual bottom sheet.
 */
export function CustomizeDrawer() {
  const { open, setOpen, options, change, setFont, reset, resets, isDefault, link } = useCustomize();
  const { toast } = useToast();
  const { resolvedTheme, setTheme } = useTheme();

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link());
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy the link', { description: 'Copy the address of the page instead: it has the theme in it.' });
    }
  };

  return (
    <Drawer modal={false} size="lg" open={open} onClose={() => setOpen(false)} dividers>
      <Drawer.Header title="Customize" description="Changes apply to the whole docs, and you can keep using the page.">
        <Drawer.Close />
      </Drawer.Header>
      <Drawer.Body>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <ThemeControls key={resets} layout="stack" brand={false} options={options} onChange={change} onFont={setFont} />
          {/* The drawer covers the header, and with it the light/dark toggle: it is here too. It is the docs' own theme (the one the toggle sets), not a part of the look being tried. */}
          <Switch label="Dark mode" checked={resolvedTheme === 'dark'} onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')} />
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
