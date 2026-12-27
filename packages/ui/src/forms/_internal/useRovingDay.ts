'use client';

import * as React from 'react';
import { clampIndex, daysIn, type CalendarRange } from './calendarRange';

/**
 * The keyboard cursor of the day grid: one day in the Tab order at a time, moved by the arrows, Home / End and
 * PageUp / PageDown (across months), and focused once the month it moved to is on screen.
 */
export function useRovingDay({
  selectedDate,
  now,
  range,
  initialIndex,
  viewIndex,
  setViewIndex,
  viewYear,
  viewMonth,
}: {
  selectedDate?: number;
  now: Date;
  range: CalendarRange;
  initialIndex: number;
  viewIndex: number;
  setViewIndex: React.Dispatch<React.SetStateAction<number>>;
  viewYear: number;
  viewMonth: number;
}) {
  const gridRef = React.useRef<HTMLDivElement>(null);

  // Roving tabindex for the day grid: only one cell is ever in the Tab
  // order (below), so Tab enters/leaves the whole grid in one stop instead
  // of one per day. `activeDay` is the day-of-month that cell represents -
  // clamped to the visible month's length at render (below), since it
  // persists across a month change (‹ / › or an arrow-key crossing) where
  // the same day number may no longer exist (e.g. the 31st, into February).
  const [activeDay, setActiveDay] = React.useState(() => {
    if (selectedDate) return selectedDate;
    const todayIndex = now.getFullYear() * 12 + now.getMonth();
    let day = todayIndex === initialIndex ? now.getDate() : 1;
    // On the first / last month of the range, start on a day that can be picked, not a struck one.
    if (range.min && initialIndex === range.minIndex) day = Math.max(day, range.min.day);
    if (range.max && initialIndex === range.maxIndex) day = Math.min(day, range.max.day);
    return day;
  });
  // Set right before a keyboard move changes activeDay/viewIndex; consumed
  // by the layout effect below to focus the new cell once it's in the DOM -
  // never on an unrelated render (a prop change, a re-render from the
  // parent) or the initial mount.
  const shouldFocusDayRef = React.useRef(false);

  const first = new Date(viewYear, viewMonth, 1).getDay();
  const total = daysIn(viewYear, viewMonth);
  const rovingDay = Math.min(Math.max(1, activeDay), total);

  // Arrow keys move the roving cursor by real calendar days - crossing into
  // the adjacent month's grid when they overflow the visible one, rather
  // than stopping dead at the edge. Home/End stay within the current week
  // row; PageUp/PageDown step the month (reusing the same ‹ / › state
  // change, so onMonthChange fires identically either way).
  const onGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let delta = 0;
    switch (e.key) {
      case 'ArrowRight':
        delta = 1;
        break;
      case 'ArrowLeft':
        delta = -1;
        break;
      case 'ArrowDown':
        delta = 7;
        break;
      case 'ArrowUp':
        delta = -7;
        break;
      case 'Home': {
        e.preventDefault();
        const row = Math.floor((first + rovingDay - 1) / 7);
        shouldFocusDayRef.current = true;
        setActiveDay(Math.max(1, row * 7 - first + 1));
        return;
      }
      case 'End': {
        e.preventDefault();
        const row = Math.floor((first + rovingDay - 1) / 7);
        shouldFocusDayRef.current = true;
        setActiveDay(Math.min(total, row * 7 + 7 - first));
        return;
      }
      case 'PageUp':
        e.preventDefault();
        // At the first month nothing moves, and the focus flag stays down so it cannot go off later.
        if (viewIndex - 1 < range.minIndex) return;
        shouldFocusDayRef.current = true;
        setViewIndex((i) => clampIndex(i - 1, range));
        return;
      case 'PageDown':
        e.preventDefault();
        if (viewIndex + 1 > range.maxIndex) return;
        shouldFocusDayRef.current = true;
        setViewIndex((i) => clampIndex(i + 1, range));
        return;
      default:
        return;
    }
    e.preventDefault();
    const next = new Date(viewYear, viewMonth, rovingDay + delta);
    const nextViewIndex = next.getFullYear() * 12 + next.getMonth();
    // An arrow that would cross into a month outside `min` .. `max` is refused: the cursor stays put.
    if (nextViewIndex < range.minIndex || nextViewIndex > range.maxIndex) return;
    shouldFocusDayRef.current = true;
    if (nextViewIndex !== viewIndex) setViewIndex(nextViewIndex);
    setActiveDay(next.getDate());
  };

  // Runs after the grid above (keyed on viewIndex, so a month change remounts
  // it) has committed the DOM for the new activeDay/viewIndex - only then
  // does the target cell actually exist to focus.
  React.useLayoutEffect(() => {
    if (!shouldFocusDayRef.current) return;
    shouldFocusDayRef.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${rovingDay}"]`)?.focus();
  }, [viewIndex, rovingDay]);

  return { gridRef, first, total, rovingDay, setActiveDay, onGridKeyDown };
}
