'use client';

import * as React from 'react';
import Link from 'next/link';
import { Check, Copy, SlidersHorizontal } from 'lucide-react';
import { Button, Card, IconButton, Typography } from '@sereno-ds/ui';
import { highlight } from '@/design-system/highlight';
import { useCustomize } from '@/design-system/customize/customizeContext';
import { SERENO_ACCENT, SERENO_BRAND } from '@sereno-ds/tokens/theme';
import type { DecodedTheme } from '@sereno-ds/tokens/theme';

const quote = (v: string) => `'${v}'`;

/** The call that makes the theme on screen, with only what differs from Sereno. */
function themeCall(o: DecodedTheme): string {
  const lines: string[] = [];
  if (o.brand && o.brand.toLowerCase() !== SERENO_BRAND.toLowerCase()) lines.push(`brand: ${quote(o.brand)},`);
  if (o.accent && o.accent.toLowerCase() !== SERENO_ACCENT.toLowerCase()) lines.push(`accent: ${quote(o.accent)},`);
  if (o.gray) lines.push(`gray: ${quote(o.gray)},`);
  if (o.background?.light || o.background?.dark) {
    const parts = (['light', 'dark'] as const).filter((m) => o.background?.[m]).map((m) => `${m}: ${quote(o.background![m]!)}`);
    lines.push(`background: { ${parts.join(', ')} },`);
  }
  if (o.radius && o.radius !== 'medium') lines.push(`radius: ${quote(o.radius)},`);
  if (o.density && o.density !== 'default') lines.push(`density: ${quote(o.density)},`);
  const fonts = Object.entries(o.fonts ?? {}).map(([k, v]) => `${k}: ${quote(v as string)}`);
  if (fonts.length) lines.push(`fonts: { ${fonts.join(', ')} },`);
  const body = lines.length ? `{\n${lines.map((l) => `  ${l}`).join('\n')}\n}` : '';
  return `import { createTheme } from '@sereno-ds/tokens/theme';\n\nconst theme = createTheme(${body});${lines.length ? '' : ' // the Sereno look'}`;
}

/** The theme you are looking at, as the code an app would write. */
export function ThemeCode() {
  const { options, setOpen } = useCustomize();
  const [copied, setCopied] = React.useState(false);
  const code = themeCall(options);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="hm-theme">
      <div className="hm-theme-copy">
        <h2 className="hm-h2">Your brand, one call.</h2>
        <Typography variant="body" color="secondary">
          Give a colour and the design system builds the scale, keeps the contrast readable and applies it to every component. What you see on this
          page is the code beside.
        </Typography>
        <div className="hm-row" style={{ justifyContent: 'flex-start' }}>
          <Button iconLeft={<SlidersHorizontal size={16} />} onClick={() => setOpen(true)}>
            Adjust the theme
          </Button>
          <Button asChild variant="secondary">
            <Link href="/design-system/theme">Theme playground</Link>
          </Button>
        </div>
      </div>
      <Card padding="none" className="hm-showcase-code">
        <IconButton size="sm" variant="ghost" label={copied ? 'Copied' : 'Copy the theme code'} onClick={copy} className="hm-copy">
          {copied ? <Check size={15} /> : <Copy size={15} />}
        </IconButton>
        <pre className="hm-pre" tabIndex={0} aria-label="Theme code">
          <code>{highlight(code)}</code>
        </pre>
      </Card>
    </div>
  );
}
