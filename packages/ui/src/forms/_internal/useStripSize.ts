'use client';

import * as React from 'react';
import { useIsoLayoutEffect } from '../../_internal/useIsoLayoutEffect';

/** A day is this wide at least, gap included: a comfortable target for a finger. */
const DAY_WIDTH = 52;
const FEWEST = 4;
const MOST = 7;

/**
 * How many days fit in the box. `ready` turns true once it has been looked at, before the first paint, so nothing is
 * reported for a number of days that was never on screen.
 */
export function useStripSize(box: React.RefObject<HTMLElement | null>): { size: number; ready: boolean } {
  const [state, setState] = React.useState({ size: MOST, ready: false });
  useIsoLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    // A width of 0 (hidden, or no layout at all) says nothing: keep what was there.
    const fit = (width: number) =>
      setState((current) => {
        const size = width > 0 ? Math.max(FEWEST, Math.min(MOST, Math.floor(width / DAY_WIDTH))) : current.size;
        return current.ready && current.size === size ? current : { size, ready: true };
      });
    fit(element.clientWidth);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => fit(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [box]);
  return state;
}
