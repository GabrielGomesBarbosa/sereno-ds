'use client';

import * as React from 'react';
import { createTheme, decodeTheme, encodeTheme, type DecodedTheme } from '@sereno-ds/tokens/theme';
import { ToastProvider } from '@sereno-ds/ui';
import { localFontCss } from '../fonts';
import { CustomizeDrawer } from './CustomizeDrawer';
import { CustomizeContext, type CustomizeApi } from './customizeContext';
export { useCustomize } from './customizeContext';

/**
 * The theme of the docs, global (#217): a gear in the header opens a drawer with the controls of a theme, and what is chosen is applied to the docs
 * page itself, so a person on the Card page, or with a Select open, sees the component change. By default nothing is injected: no stylesheet, no
 * change, so the pixel references do not move.
 *
 * It applies the CSS of `createTheme()` in a `<style>` at the end of `<head>` (the variables are on `:root`, so the popups, which live under
 * `<body>`, follow too). Where the theme comes from, in this order: the code in the link (`?t=`; a code that cannot be read starts from the Sereno look
 * and says so, it does not fall back to what was saved), what this browser saved, the Sereno look. Every change writes the link (`replaceState`) and
 * saves. It lives in the layout, so it survives going from one page to another.
 */

const STORAGE_KEY = 'sereno-ds:theme-playground';
const STYLE_ID = 'sereno-customize';
const DEFAULT: DecodedTheme = decodeTheme(encodeTheme())!;
const DEFAULT_CODE = encodeTheme();

function openingState(search: string, saved: string | null): { options: DecodedTheme; broken: boolean } {
  const params = new URLSearchParams(search);
  if (params.has('t')) {
    const options = decodeTheme(params.get('t'));
    return options ? { options, broken: false } : { options: DEFAULT, broken: true };
  }
  if (saved) {
    try {
      const { code } = (JSON.parse(saved) ?? {}) as { code?: unknown };
      const options = decodeTheme(code);
      if (options) return { options, broken: false };
    } catch {
      /* a saved value that is not JSON is the same as none */
    }
  }
  return { options: DEFAULT, broken: false };
}

const readSaved = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage can be blocked (a private window): it works without it
  }
};
const subscribeSaved = (onChange: () => void) => {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
};
const noSubscribe = () => () => {};

export function CustomizeProvider({ children }: { children: React.ReactNode }) {
  // What the link said when the page opened is read once: the link is rewritten on every change, and that must not feed back.
  const [opened] = React.useState(() => (typeof window === 'undefined' ? '' : window.location.search));
  const saved = React.useSyncExternalStore(subscribeSaved, readSaved, () => null);
  const interactive = React.useSyncExternalStore(noSubscribe, () => true, () => false);
  const start = React.useMemo(() => openingState(opened, saved), [opened, saved]);
  const [edited, setEdited] = React.useState<DecodedTheme | null>(null);
  const [open, setOpen] = React.useState(false);
  const [resets, setResets] = React.useState(0);

  const options = edited ?? start.options;
  const code = encodeTheme(options);
  const theme = React.useMemo(() => createTheme(options), [options]);
  const customized = interactive && code !== DEFAULT_CODE;
  const css = customized ? theme.css + localFontCss(theme.variables.root) : '';

  // The stylesheet of the theme: there while the theme is not the Sereno look, gone (and the docs exactly as they were) when it is.
  React.useEffect(() => {
    let el = document.getElementById(STYLE_ID);
    if (!css) {
      el?.remove();
      return;
    }
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      document.head.appendChild(el);
    }
    el.textContent = css;
  }, [css]);
  React.useEffect(() => () => document.getElementById(STYLE_ID)?.remove(), []);

  const commit = React.useCallback((next: DecodedTheme) => {
    setEdited(next);
    const nextCode = encodeTheme(next);
    try {
      if (nextCode === DEFAULT_CODE) window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ code: nextCode }));
    } catch {
      /* not saved: still works */
    }
    const url = new URL(window.location.href);
    if (nextCode === DEFAULT_CODE) url.searchParams.delete('t');
    else url.searchParams.set('t', nextCode);
    window.history.replaceState(null, '', url);
  }, []);

  const api = React.useMemo<CustomizeApi>(
    () => ({
      options,
      code,
      theme,
      isDefault: !customized,
      resets,
      broken: start.broken && edited === null,
      open,
      setOpen,
      change: (patch) => commit({ ...options, ...patch }),
      apply: (next) => {
        commit(next);
        setResets((n) => n + 1);
      },
      setFont: (kind, name) => {
        const fonts = { ...options.fonts };
        if (name) fonts[kind] = name;
        else delete fonts[kind];
        const next: DecodedTheme = { ...options };
        if (Object.keys(fonts).length) next.fonts = fonts;
        else delete next.fonts;
        commit(next);
      },
      reset: () => {
        commit(DEFAULT);
        setResets((n) => n + 1);
      },
      link: () => {
        const url = new URL(window.location.href);
        url.searchParams.set('t', code);
        return url.toString();
      },
    }),
    [options, code, theme, customized, start.broken, edited, open, resets, commit],
  );

  return (
    <CustomizeContext.Provider value={api}>
      <ToastProvider>
        {children}
        <CustomizeDrawer />
      </ToastProvider>
    </CustomizeContext.Provider>
  );
}
