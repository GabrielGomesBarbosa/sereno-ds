'use client';

import * as React from 'react';
import { sx } from '../../_internal/style';
import { DateStripDay } from './DateStripDay';
import { addDays } from './dateStripDays';
import type { DateStripText } from './dateStripText';

/** A finger has to travel this far sideways for it to be a swipe and not a tap. */
const SWIPE = 48;

export interface StripDayState {
  off: boolean;
  closed: boolean;
  level?: 'none' | 'few' | 'many';
  label: string;
}

/**
 * One page of days, with one tab stop. The arrows move day by day (turning the page at its edges), Home and End go to
 * its ends, PageUp and PageDown turn it, and on touch a swipe turns it too.
 */
export function DateStripRow({
  t,
  days,
  size,
  value,
  today,
  min,
  max,
  dayState,
  focusOnMountRef,
  onPick,
  onShow,
  onTurn,
}: {
  t: DateStripText;
  days: string[];
  /** Columns of the row, also when the last page is shorter: the days keep their width. */
  size: number;
  value: string | null;
  today: string;
  min?: string;
  max?: string;
  dayState: (date: string) => StripDayState;
  /** Set when a day was picked in the month view: the focus was there, and goes to that day here. */
  focusOnMountRef: React.RefObject<boolean>;
  onPick: (date: string) => void;
  /** Shows the page that holds this day. */
  onShow: (date: string) => void;
  onTurn: (direction: -1 | 1) => void;
}) {
  // The day the keyboard is on. A day chosen since (here or outside) takes its place.
  const [cursor, setCursor] = React.useState<{ value: string | null; date: string | null }>({ value, date: null });
  if (cursor.value !== value) setCursor({ value, date: null });
  const buttons = React.useRef(new Map<string, HTMLButtonElement>());
  const moveFocus = React.useRef(false);
  const touch = React.useRef<{ x: number; y: number } | null>(null);
  const tabStop = [cursor.date, value].find((date) => date && days.includes(date)) ?? days.find((date) => !dayState(date).off) ?? days[0];

  React.useEffect(() => {
    if (!moveFocus.current && !focusOnMountRef.current) return;
    moveFocus.current = false;
    focusOnMountRef.current = false;
    buttons.current.get(tabStop)?.focus();
  });

  const onKeyDown = (event: React.KeyboardEvent) => {
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(tabStop, -1),
      ArrowRight: () => addDays(tabStop, 1),
      Home: () => days[0],
      End: () => days[days.length - 1],
      PageUp: () => addDays(tabStop, -size),
      PageDown: () => addDays(tabStop, size),
    };
    const move = moves[event.key];
    if (!move || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    let target = move();
    if (max && target > max) target = max;
    if (min && target < min) target = min;
    moveFocus.current = true;
    setCursor({ value, date: target });
    if (!days.includes(target)) onShow(target);
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    const from = touch.current;
    touch.current = null;
    if (!from) return;
    const dx = event.changedTouches[0].clientX - from.x;
    const dy = (event.changedTouches[0].clientY ?? from.y) - from.y;
    // Mostly sideways: a finger scrolling the page drifts too.
    if (Math.abs(dx) < SWIPE || Math.abs(dx) <= Math.abs(dy)) return;
    onTurn(dx < 0 ? 1 : -1);
  };

  return (
    <div
      className="sereno-datestrip-days"
      style={sx({ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` })}
      onKeyDown={onKeyDown}
      onTouchStart={(event) => (touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY ?? 0 })}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => (touch.current = null)}
    >
      {days.map((date) => {
        const state = dayState(date);
        return (
          <DateStripDay
            key={date}
            date={date}
            t={t}
            {...state}
            selected={date === value}
            today={date === today}
            tabStop={date === tabStop}
            buttonRef={(element) => {
              if (element) buttons.current.set(date, element);
              else buttons.current.delete(date);
            }}
            onPress={() => {
              if (state.off) return;
              setCursor({ value, date });
              onPick(date);
            }}
          />
        );
      })}
    </div>
  );
}
