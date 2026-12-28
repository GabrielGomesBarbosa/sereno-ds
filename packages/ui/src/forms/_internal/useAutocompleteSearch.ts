'use client';

import * as React from 'react';
import { useLatest } from '../../_internal/useLatest';

/** Tells the app the query: once per change, debounced while the user types. */
export function useAutocompleteSearch(onSearch: ((query: string) => void) | undefined, debounce: number) {
  const onSearchRef = useLatest(onSearch);
  const searchTimer = React.useRef<number | undefined>(undefined);
  const toldQuery = React.useRef('');
  React.useEffect(() => () => window.clearTimeout(searchTimer.current), []);
  const search = (q: string, immediate: boolean) => {
    window.clearTimeout(searchTimer.current);
    const run = () => {
      if (q === toldQuery.current) return;
      toldQuery.current = q;
      onSearchRef.current?.(q);
    };
    if (immediate) run();
    else searchTimer.current = window.setTimeout(run, debounce);
  };
  return search;
}
