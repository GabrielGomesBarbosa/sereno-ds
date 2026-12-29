'use client';

import * as React from 'react';
import { calendarRange, clampIndex, parseISODate } from './calendarRange';

/** The month on screen: kept inside `min` .. `max`, and told to the caller when it changes. */
export function useCalendarView({
  year,
  month,
  today,
  min,
  max,
  onMonthChange,
}: {
  year?: number;
  month?: number;
  today?: string;
  min?: string;
  max?: string;
  onMonthChange?: (year: number, month: number) => void;
}) {
  const now = React.useMemo(() => {
    const given = parseISODate(today);
    return given ? new Date(given.year, given.month, given.day) : new Date();
  }, [today]);
  // One integer for the visible month - `year*12 + month`. Keeps ‹ / › arithmetic
  // (and rapid clicks) correct across year boundaries with no Date() juggling.
  // `year` / `month` are the *initial* view; the component then owns it. A
  // consumer that needs to reset the view (DatePicker, on reopen) remounts
  // the calendar instead - see its own comment.
  const range = React.useMemo(() => calendarRange(min, max), [min, max]);
  // `year` / `month` outside `min` .. `max` start on the nearest month inside it.
  const requestedIndex = (year ?? now.getFullYear()) * 12 + (month ?? now.getMonth());
  const initialIndex = clampIndex(requestedIndex, range);
  const [viewIndex, setViewIndex] = React.useState(initialIndex);
  // `min` / `max` can change after mount (a "today" that moves on, a bound that depends on a
  // choice made elsewhere): keep the visible month inside them. Adjusted while rendering, not in
  // an effect, so a month outside the range is never painted, not even for a frame.
  if (viewIndex !== clampIndex(viewIndex, range)) setViewIndex(clampIndex(viewIndex, range));
  const viewYear = Math.floor(viewIndex / 12);
  const viewMonth = viewIndex % 12;

  // Notify on navigation - never on mount, always with the settled value.
  const onMonthChangeRef = React.useRef(onMonthChange);
  React.useEffect(() => {
    onMonthChangeRef.current = onMonthChange;
  });
  // The one time it does fire on mount: the month asked for was outside `min` .. `max` and was
  // moved inside it. A consumer that tracks the month (`DatePicker` does, to build the picked
  // date) must not be left believing in the one it asked for.
  const adjustedAtMount = React.useRef(requestedIndex !== initialIndex);
  const didMount = React.useRef(false);
  React.useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      if (adjustedAtMount.current) onMonthChangeRef.current?.(Math.floor(viewIndex / 12), viewIndex % 12);
      return;
    }
    onMonthChangeRef.current?.(Math.floor(viewIndex / 12), viewIndex % 12);
  }, [viewIndex]);

  return { now, range, initialIndex, viewIndex, setViewIndex, viewYear, viewMonth };
}
