'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { useTheme } from 'next-themes';
import { createTheme, decodeTheme, encodeTheme, type DecodedTheme, type Density, type Radius } from '@sereno-ds/tokens/theme';
import { Alert, Badge, Button, Card, Input, Select, Switch, ToastProvider, Typography, useToast } from '@sereno-ds/ui';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { CURATED_FONTS } from './fonts';
import { type PreviewMode, toPreviewSearch } from './previewParams';
import { READY_MESSAGE, THEME_MESSAGE } from './ThemePreview';

/**
 * The theme playground (#203): the controls of a theme, the preview of #201 in an iframe that follows them, what the contrast fit changed in words,
 * the CSS and the JSON to copy, and a short code that goes in the link.
 *
 * Where the theme comes from, in this order: the code in the link (`?t=`; a code that cannot be read starts from the Sereno look, and says so, it does
 * not fall back to what was saved), what this browser saved the last time, the Sereno look. Every change writes the link (`history.replaceState`, so
 * the Back button does not step through every colour) and saves. `?mode=` is the preview's light or dark; without it the preview follows the docs.
 *
 * The preview is told by message, not reloaded (`ThemePreview.tsx`): it says when it is listening and is answered with the theme.
 */

const STORAGE_KEY = 'sereno-ds:theme-playground';

interface State {
  options: DecodedTheme;
  /** `null`: the preview follows the docs' own light or dark. */
  mode: PreviewMode | null;
}

const DEFAULT: State = { options: decodeTheme(encodeTheme())!, mode: null };
const DEFAULT_CODE = encodeTheme();

const HEX = /^#?([0-9a-f]{6})$/i;
const asMode = (value: string | null | undefined): PreviewMode | null => (value === 'light' || value === 'dark' ? value : null);

const RADIUS_LABEL: Record<Radius, string> = { none: 'None', small: 'Small', medium: 'Medium (Sereno)', large: 'Large', full: 'Full' };
const DENSITY_LABEL: Record<Density, string> = { compact: 'Compact', default: 'Default (Sereno)', comfortable: 'Comfortable' };
const SERENO_FONT = { display: 'Manrope', body: 'Inter' } as const;

/** Where the page opened: the code in the link, or what was saved. `broken` is a code that was in the link and could not be read. */
function openingState(search: string, saved: string | null): { state: State; broken: boolean } {
  const params = new URLSearchParams(search);
  const mode = asMode(params.get('mode'));
  if (params.has('t')) {
    const options = decodeTheme(params.get('t'));
    return options ? { state: { options, mode }, broken: false } : { state: { ...DEFAULT, mode }, broken: true };
  }
  if (saved) {
    try {
      const parsed: unknown = JSON.parse(saved);
      const { code, mode: savedMode } = (parsed ?? {}) as { code?: unknown; mode?: unknown };
      const options = decodeTheme(code);
      if (options) return { state: { options, mode: mode ?? asMode(typeof savedMode === 'string' ? savedMode : null) }, broken: false };
    } catch {
      /* a saved value that is not JSON is the same as none */
    }
  }
  return { state: { ...DEFAULT, mode }, broken: false };
}

const readSaved = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage can be blocked (a private window): the playground works without it
  }
};
const subscribeSaved = (onChange: () => void) => {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
};

const sectionLabel: React.CSSProperties = { fontWeight: 'var(--weight-bold)' };
const section: React.CSSProperties = { scrollMarginTop: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' };
const mono: React.CSSProperties = { fontFamily: 'var(--font-mono)', fontSize: '0.92em' };

const fontOptions = (kind: 'display' | 'body') => [
  { value: '', label: `${SERENO_FONT[kind]} (Sereno)` },
  ...CURATED_FONTS.filter((f) => f.suits.includes(kind) && f.name !== SERENO_FONT[kind]).map((f) => ({ value: f.name, label: `${f.name}, ${f.style}` })),
];

function PlaygroundInner() {
  const { toast } = useToast();
  const { resolvedTheme } = useTheme();
  const search = useSearchParams().toString();

  // What the link said when the page opened is read once: the link is rewritten on every change, and that must not feed back.
  const [opened] = React.useState(search);
  const saved = React.useSyncExternalStore(subscribeSaved, readSaved, () => null);
  const start = React.useMemo(() => openingState(opened, saved), [opened, saved]);
  const [edited, setEdited] = React.useState<State | null>(null);
  const state = edited ?? start.state;
  const { options, mode } = state;

  const [typed, setTyped] = React.useState<string | null>(null);

  const effectiveMode: PreviewMode = mode ?? (resolvedTheme === 'dark' ? 'dark' : 'light');
  const code = encodeTheme(options);
  const theme = React.useMemo(() => createTheme(options), [options]);
  const css = theme.css;
  const json = React.useMemo(() => JSON.stringify({ options, variables: theme.variables }, null, 2), [options, theme]);
  const previewSearch = toPreviewSearch(options, effectiveMode);

  const commit = (next: State) => {
    setEdited(next);
    const nextCode = encodeTheme(next.options);
    try {
      if (nextCode === DEFAULT_CODE && !next.mode) window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ code: nextCode, mode: next.mode }));
    } catch {
      /* not saved: still works */
    }
    const url = new URL(window.location.href);
    if (nextCode === DEFAULT_CODE) url.searchParams.delete('t');
    else url.searchParams.set('t', nextCode);
    if (next.mode) url.searchParams.set('mode', next.mode);
    else url.searchParams.delete('mode');
    window.history.replaceState(null, '', url);
  };
  const change = (patch: Partial<DecodedTheme>) => commit({ ...state, options: { ...options, ...patch } });
  const setFont = (kind: 'display' | 'body', name: string) => {
    const fonts = { ...options.fonts };
    if (name) fonts[kind] = name;
    else delete fonts[kind];
    const next: DecodedTheme = { ...options };
    if (Object.keys(fonts).length) next.fonts = fonts;
    else delete next.fonts;
    commit({ ...state, options: next });
  };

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

  const brandShown = typed ?? options.brand;
  const brandValid = typed === null || HEX.test(typed.trim());
  const failed = theme.results.filter((r) => !r.ok);
  const picked = HEX.exec(options.brand)?.[1] ?? '4a55b4';
  const hasFonts = !!options.fonts && Object.keys(options.fonts).length > 0;
  const isDefault = code === DEFAULT_CODE && mode === null;

  return (
    <>
      <section id="theme" style={section}>
        <Typography as="h2" variant="eyebrow" style={sectionLabel}>
          Theme
        </Typography>
        {start.broken && !edited && (
          <Alert tone="warning" title="That share code could not be read">
            The link has a code this page does not understand, so it starts from the Sereno look.
          </Alert>
        )}
        <Card padding="lg" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)' }}>
            <Input
              label="Brand colour"
              value={brandShown}
              spellCheck={false}
              autoComplete="off"
              hint="The solid of the primary fill. 6 hex digits."
              error={brandValid ? undefined : 'Use 6 hex digits, such as #0d9488'}
              onChange={(e) => {
                const text = e.target.value;
                setTyped(text);
                const hex = HEX.exec(text.trim())?.[1];
                if (hex) change({ brand: `#${hex.toLowerCase()}` });
              }}
              onBlur={() => setTyped(null)}
              suffix={
                <input
                  type="color"
                  aria-label="Pick the brand colour"
                  value={`#${picked.toLowerCase()}`}
                  onChange={(e) => {
                    setTyped(null);
                    change({ brand: e.target.value.toLowerCase() });
                  }}
                  style={{ width: 36, height: 36, margin: -4, padding: 0, border: 'none', background: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
                />
              }
            />
            <Select label="Roundness" value={options.radius} onValueChange={(v) => change({ radius: v as Radius })} options={(Object.keys(RADIUS_LABEL) as Radius[]).map((v) => ({ value: v, label: RADIUS_LABEL[v] }))} />
            <Select label="Density" value={options.density} onValueChange={(v) => change({ density: v as Density })} options={(Object.keys(DENSITY_LABEL) as Density[]).map((v) => ({ value: v, label: DENSITY_LABEL[v] }))} />
            <Select label="Heading font" value={options.fonts?.display ?? ''} onValueChange={(v) => setFont('display', v)} options={fontOptions('display')} />
            <Select label="Body font" value={options.fonts?.body ?? ''} onValueChange={(v) => setFont('body', v)} options={fontOptions('body')} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
            <Switch label="Preview in dark mode" checked={effectiveMode === 'dark'} onChange={(e) => commit({ ...state, mode: e.target.checked ? 'dark' : 'light' })} />
            <Button
              variant="secondary"
              size="sm"
              iconLeft={<RotateCcw size={16} strokeWidth={1.75} />}
              disabled={isDefault && !edited}
              onClick={() => {
                setTyped(null);
                commit(DEFAULT);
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
              The brand colour is kept exactly as the solid of the primary fill. To keep the text readable, the tokens below point at another step of the same scale (the hue never changes):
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
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 'var(--space-3)' }}>
          <div style={{ flex: '1 1 260px', minWidth: 0 }}>
            <Input label="Share code" readOnly value={code} hint="It is in the link too: opening the link restores this theme." containerStyle={{ width: '100%' }} onFocus={(e) => e.currentTarget.select()} />
          </div>
          <Button
            variant="secondary"
            iconLeft={<Check size={16} strokeWidth={1.75} />}
            onClick={() => {
              const url = new URL(window.location.href);
              url.searchParams.set('t', code);
              if (mode) url.searchParams.set('mode', mode);
              void copy('Link', url.toString());
            }}
          >
            Copy link
          </Button>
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
