'use client';

import * as React from 'react';
import { useIsoLayoutEffect } from '../../_internal/useIsoLayoutEffect';
import { useLatest } from '../../_internal/useLatest';
import type { AutocompleteOption } from '../Autocomplete';

/** How close to the end of the list, in rows, `onReachEnd` fires. */
const REACH_ROWS = 5;

/** A long list: asks for more once it is near its end, and goes back to the top on a new search. */
export function useListPaging({
  open,
  loading,
  rows,
  options,
  draft,
  place,
  listRef,
  onReachEnd,
}: {
  open: boolean;
  loading: boolean;
  rows: number;
  options: AutocompleteOption[];
  /** What the user typed, `null` while the box shows the chosen label. */
  draft: string | null;
  /** Where the list is drawn: it is measured again when that changes. */
  place: unknown;
  listRef: React.RefObject<HTMLUListElement | null>;
  onReachEnd?: () => void;
}) {
  const onReachEndRef = useLatest(onReachEnd);
  const askedFor = React.useRef<string | null>(null);
  // What the list is, for "once per size": a new search that happens to return as many rows is a new list.
  const shape = options.length + '|' + (options[0]?.value ?? '') + '|' + (options[options.length - 1]?.value ?? '');
  useIsoLayoutEffect(() => {
    if (!open) {
      askedFor.current = null;
      return;
    }
    const list = listRef.current;
    if (!list || rows === 0) return;
    const check = () => {
      if (loading || !onReachEndRef.current || askedFor.current === shape) return;
      const remaining = list.scrollHeight - list.scrollTop - list.clientHeight;
      if (remaining > (list.scrollHeight / rows) * REACH_ROWS) return;
      askedFor.current = shape;
      onReachEndRef.current();
    };
    check();
    list.addEventListener('scroll', check, { passive: true });
    return () => list.removeEventListener('scroll', check);
  }, [open, loading, shape, place, rows, onReachEndRef]);

  // A new search starts at the top.
  const firstValue = options[0]?.value;
  useIsoLayoutEffect(() => {
    if (draft !== null && listRef.current) listRef.current.scrollTop = 0;
  }, [draft, firstValue]);
}
