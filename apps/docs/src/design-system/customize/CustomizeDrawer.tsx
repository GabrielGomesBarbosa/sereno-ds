'use client';

import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Button, Drawer, Switch, Typography, useToast } from '@sereno-ds/ui';
import { Copy, Link2, RotateCcw } from 'lucide-react';
import { LOOKS } from '../looks';
import { useCustomize } from './customizeContext';
import { ThemeControls } from './ThemeControls';

/**
 * The panel of the gear (#217): the controls of a theme in a non-modal `Drawer`, so the page behind stays visible and usable while a person changes the
 * roundness, the density or the fonts, on whatever component page they are on. It is a full-height panel and covers the header, as a
 * drawer does: it closes with its own X, with Escape, or with the gear when it is not covered. On a phone it is the usual bottom sheet.
 */
export function CustomizeDrawer() {
  const { open, setOpen, options, code, theme, change, apply, setFont, reset, resets, isDefault, link } = useCustomize();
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

  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(theme.css);
      toast.success('Theme CSS copied', { description: 'Paste it after the design system stylesheet.' });
    } catch {
      toast.error('Could not copy the CSS', { description: 'It is also on the theme playground page.' });
    }
  };

  return (
    <Drawer modal={false} size="lg" open={open} onClose={() => setOpen(false)} dividers>
      <Drawer.Header title="Customize" description="Pick a look or adjust it. The whole site changes, the components stay the same.">
        <Drawer.Close />
      </Drawer.Header>
      <Drawer.Body>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <div role="group" aria-label="Looks" className="ds-looks">
            {LOOKS.map((look) => (
              <Button key={look.id} variant="secondary" size="sm" aria-pressed={code === look.code} className="ds-look" onClick={() => apply(look.options)}>
                <span aria-hidden className="ds-theme-dot" style={{ background: `linear-gradient(135deg, ${look.swatch[0]} 50%, ${look.swatch[1]} 50%)` }} />
                {look.label}
              </Button>
            ))}
          </div>
          <ThemeControls key={resets} layout="stack" mode={resolvedTheme === 'dark' ? 'dark' : 'light'} options={options} onChange={change} onFont={setFont} />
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
        <Button variant="secondary" iconLeft={<Link2 size={16} strokeWidth={1.75} />} onClick={copyLink}>
          Copy link
        </Button>
        <Button iconLeft={<Copy size={16} strokeWidth={1.75} />} onClick={copyCss}>
          Copy CSS
        </Button>
      </Drawer.Footer>
    </Drawer>
  );
}
