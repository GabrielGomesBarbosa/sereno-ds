'use client';

import type { Ref } from 'react';
import { AvailabilityMark } from './AvailabilityMark';
import { weekdayOf } from './dateStripDays';
import type { DateStripText } from './dateStripText';

/** One day of the strip. It only draws: what a press does is the strip's. */
export function DateStripDay({
  date,
  t,
  label,
  selected,
  today,
  off,
  closed,
  level,
  tabStop,
  buttonRef,
  onPress,
}: {
  date: string;
  t: DateStripText;
  /** The whole accessible name: weekday, date and state. */
  label: string;
  selected: boolean;
  today: boolean;
  /** Cannot be picked. Still focusable (`aria-disabled`), so the arrow keys can pass over it. */
  off: boolean;
  closed: boolean;
  level?: 'none' | 'few' | 'many';
  tabStop: boolean;
  buttonRef: Ref<HTMLButtonElement>;
  onPress: () => void;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      className="sereno-datestrip-day"
      data-date={date}
      tabIndex={tabStop ? 0 : -1}
      aria-pressed={selected}
      aria-current={today ? 'date' : undefined}
      aria-disabled={off || undefined}
      aria-label={label}
      onClick={onPress}
    >
      <span className="sereno-datestrip-weekday">{today ? t.today : t.weekdaysShort[weekdayOf(date)]}</span>
      <span className="sereno-datestrip-number">{Number(date.slice(8, 10))}</span>
      <span className="sereno-datestrip-under">
        {closed ? <span className="sereno-datestrip-closed">{t.closed}</span> : <AvailabilityMark level={off ? undefined : level} />}
      </span>
    </button>
  );
}
