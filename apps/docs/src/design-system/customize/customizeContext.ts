import * as React from 'react';
import type { DecodedTheme, Theme } from '@sereno-ds/tokens/theme';

/** What the Customize provider gives: the theme being tried, and what to do to it. (In its own file so the drawer can use it without importing the provider.) */
export interface CustomizeApi {
  options: DecodedTheme;
  /** The short code of the theme (`s1...md...` is the Sereno look). */
  code: string;
  theme: Theme;
  /** The theme is the Sereno look, so nothing is applied. Also `true` before the page is interactive, so what the server drew and the first render agree. */
  isDefault: boolean;
  /** How many times it was reset: a control that keeps text being typed uses it as its `key`. */
  resets: number;
  /** The link had a code this page could not read. */
  broken: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  change: (patch: Partial<DecodedTheme>) => void;
  /** Replaces the whole theme (a ready-made look), so nothing of the one before stays. */
  apply: (next: DecodedTheme) => void;
  setFont: (kind: 'display' | 'body', name: string) => void;
  reset: () => void;
  /** The link of this page with the theme in it. */
  link: () => string;
}

export const CustomizeContext = React.createContext<CustomizeApi | null>(null);

export function useCustomize(): CustomizeApi {
  const ctx = React.useContext(CustomizeContext);
  if (!ctx) throw new Error('useCustomize must be used inside <CustomizeProvider>.');
  return ctx;
}
