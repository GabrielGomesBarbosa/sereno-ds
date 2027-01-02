'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Alert, Badge, Button, Card, Input, Switch, ToastProvider, Typography, useToast } from '@sereno-ds/ui';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { useCustomize } from './customize/customizeContext';
import { ThemeControls } from './customize/ThemeControls';
import { type PreviewMode, toPreviewSearch } from './previewParams';
import { READY_MESSAGE, THEME_MESSAGE } from './ThemePreview';

/**
 * The theme playground (#203): the controls of a theme, the preview of #201 in an iframe that follows them, what the contrast fit changed in words,
 * the CSS and the JSON to copy, and a short code that goes in the link.
 *
 * The theme itself is the global one of the gear in the header (#217): where it comes from (the link, what the browser saved, the Sereno look), how
 * it is saved and applied to the docs is `customize/CustomizeProvider.tsx`'s; the controls are the same component as the drawer's. What this page keeps
 * of its own is the preview's light or dark (`?mode=`; without it the preview follows the docs), which is the preview's and not the theme's.
 *
 * The preview is told by message, not reloaded (`ThemePreview.tsx`): it says when it is listening and is answered with the theme.
 */

const noSubscribe = () => () => {};
const asMode = (value: string | null | undefined): PreviewMode | null => (value === 'light' || value === 'dark' ? value : null);

const sectionLabel: React.CSSProperties = { fontWeight: 'var(--weight-bold)' };
const section: React.CSSProperties = { scrollMarginTop: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' };
const mono: React.CSSProperties = { fontFamily: 'var(--font-mono)', fontSize: '0.92em' };

function PlaygroundInner() {
  const shareHintId = React.useId();
  const { toast } = useToast();
  const { resolvedTheme } = useTheme();
  const { options, code, theme, isDefault, broken, change, setFont, reset, resets, link } = useCustomize();

  // The preview's own light or dark: from the link when the page opens, and written to it when it changes.
  const opened = useSearchParams().get('mode');
  const [mode, setModeState] = React.useState<PreviewMode | null>(() => asMode(opened));
  const setMode = (next: PreviewMode | null) => {
    setModeState(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set('mode', next);
    else url.searchParams.delete('mode');
    window.history.replaceState(null, '', url);
  };

  const effectiveMode: PreviewMode = mode ?? (resolvedTheme === 'dark' ? 'dark' : 'light');
  // The server does not know the visitor's theme: the background field says "light" until the page is hydrated.
  const mounted = React.useSyncExternalStore(noSubscribe, () => true, () => false);
  const css = theme.css;
  const json = React.useMemo(() => JSON.stringify({ options, variables: theme.variables }, null, 2), [options, theme]);
  const previewSearch = toPreviewSearch(options, effectiveMode);

  // The preview: its address is the theme it opened with and never changes (a new address would reload the frame); from then on it is told by message.
  const frame = React.useRef<HTMLIFrameElement>(null);
  const [src] = React.useState(() => `/theme-preview/?${toPreviewSearch(options, effectiveMode)}`);
  const latest = React.useRef(previewSearch);
  React.useEffect(() => {
    latest.current = previewSearch;
    frame.current?.contentWindow?.postMessage({ type: THEME_MESSAGE, search: previewSearch }, window.location.origin);
  }, [previewSearch]);
  React.useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data: unknown = event.data;
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (typeof data === 'object' && data !== null && (data as { type?: unknown }).type === READY_MESSAGE) {
        frame.current?.contentWindow?.postMessage({ type: THEME_MESSAGE, search: latest.current }, window.location.origin);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const copy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied`);
    } catch {
      toast.error(`Could not copy the ${label.toLowerCase()}`, { description: 'Select the text and copy it by hand.' });
    }
  };

  const failed = theme.results.filter((r) => !r.ok);
  const hasFonts = !!options.fonts && Object.keys(options.fonts).length > 0;

  return (
    <>
      <section id="theme" style={section}>
        <Typography as="h2" variant="eyebrow" style={sectionLabel}>
          Theme
        </Typography>
        {broken && (
          <Alert tone="warning" title="That share code could not be read">
            The link has a code this page does not understand, so it starts from the Sereno look.
          </Alert>
        )}
        <Card padding="lg" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <ThemeControls key={resets} mode={mounted ? effectiveMode : 'light'} options={options} onChange={change} onFont={setFont} />
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
            <Switch label="Preview in dark mode" checked={effectiveMode === 'dark'} onChange={(e) => setMode(e.target.checked ? 'dark' : 'light')} />
            <Button
              variant="secondary"
              size="sm"
              iconLeft={<RotateCcw size={16} strokeWidth={1.75} />}
              disabled={isDefault && mode === null}
              onClick={() => {
                reset();
                setMode(null);
              }}
            >
              Reset to Sereno
            </Button>
          </div>
        </Card>
      </section>

      <section id="preview" style={section}>
        <Typography as="h2" variant="eyebrow" style={sectionLabel}>
          Preview
        </Typography>
        <iframe
          ref={frame}
          src={src}
          title="Theme preview: a screen of Sereno components painted with this theme"
          style={{ width: '100%', height: 760, border: '1px solid var(--border-default)', borderRadius: 'var(--radius-lg)', background: 'var(--bg-canvas)' }}
        />
      </section>

      <section id="contrast" style={section}>
        <Typography as="h2" variant="eyebrow" style={sectionLabel}>
          Contrast report
        </Typography>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-3)' }}>
          {failed.length === 0 ? (
            <Badge tone="success">All {theme.results.length} colour pairs pass WCAG AA</Badge>
          ) : (
            <Badge tone="error">{failed.length} of {theme.results.length} colour pairs fail WCAG AA</Badge>
          )}
          <Typography as="span" variant="bodySm" color="muted">
            text 4.5:1, links and focus rings 3:1, in the light and the dark theme
          </Typography>
        </div>
        {theme.adjustments.length === 0 ? (
          <Typography as="p" variant="body" color="secondary" style={{ margin: 0 }}>
            Nothing had to change: this colour already passes everywhere, and the tokens point at their usual steps of the scale.
          </Typography>
        ) : (
          <>
            <Typography as="p" variant="body" color="secondary" style={{ margin: 0, maxWidth: 680 }}>
              The brand colour is kept exactly as the solid of the primary fill. To keep the text readable, these tokens changed (the hue never does):
            </Typography>
            <ul aria-label="What the contrast fit changed" style={{ margin: 0, paddingLeft: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {theme.adjustments.map((a, i) => (
                <li key={`${a.theme}-${a.token}-${i}`} style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', lineHeight: 1.55, color: 'var(--text-secondary)' }}>
                  <code style={{ ...mono, color: 'var(--text-brand)' }}>{a.token}</code> in the {a.theme} theme: <span style={mono}>{a.from}</span> becomes <span style={mono}>{a.to}</span>. {a.reason}.
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section id="export" style={section}>
        <Typography as="h2" variant="eyebrow" style={sectionLabel}>
          Export and share
        </Typography>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <Button iconLeft={<Copy size={16} strokeWidth={1.75} />} onClick={() => copy('CSS', css)}>
            Copy CSS
          </Button>
          <Button variant="secondary" iconLeft={<Copy size={16} strokeWidth={1.75} />} onClick={() => copy('JSON', json)}>
            Copy JSON
          </Button>
        </div>
        <Typography as="p" variant="bodySm" color="muted" style={{ margin: 0, maxWidth: 680 }}>
          Paste the CSS in a stylesheet that loads after <code style={mono}>tokens.css</code>: it sets the variables on <code style={mono}>:root</code>, so the whole page takes the look.
          {hasFonts && ' It names the font families only: load the font files in your app (they are open fonts, the files are in the repository).'}
        </Typography>
        <pre
          tabIndex={0}
          aria-label="The CSS of this theme"
          style={{ margin: 0, maxHeight: 280, overflow: 'auto', padding: 'var(--space-4)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', lineHeight: 1.6 }}
        >
          {css}
        </pre>
        {/* The hint is under the whole row, not inside the field: inside it the row's bottom is the hint's, and the button, aligned to that bottom, sat a line below the input. */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 'var(--space-3)' }}>
            <div style={{ flex: '1 1 260px', minWidth: 0 }}>
              <Input label="Share code" readOnly value={code} aria-describedby={shareHintId} containerStyle={{ width: '100%' }} onFocus={(e) => e.currentTarget.select()} />
            </div>
            <Button
              variant="secondary"
              iconLeft={<Check size={16} strokeWidth={1.75} />}
              onClick={() => {
                const url = new URL(link());
                if (mode) url.searchParams.set('mode', mode);
                void copy('Link', url.toString());
              }}
            >
              Copy link
            </Button>
          </div>
          <span id={shareHintId} style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-xs)', lineHeight: 1.45, color: 'var(--text-muted)' }}>
            It is in the link too: opening the link restores this theme.
          </span>
        </div>
      </section>
    </>
  );
}

export function ThemePlayground() {
  return (
    <ToastProvider>
      <PlaygroundInner />
    </ToastProvider>
  );
}
