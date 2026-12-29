'use client';

import { sx } from '../../_internal/style';
import { AvailabilityMark } from './AvailabilityMark';
import { CalendarGrid } from './CalendarGrid';
import { toISODate } from './calendarRange';
import { monthEnds } from './dateStripDays';
import type { StripDayState } from './DateStripRow';
import type { DateStripText } from './dateStripText';

/** The whole month in place of the strip, with the same limits, days off, names and marks. */
export function DateStripMonth({
  t,
  year,
  month,
  value,
  today,
  min,
  max,
  locale,
  dayState,
  onShowMonth,
  onPick,
}: {
  t: DateStripText;
  year: number;
  /** 0-indexed. */
  month: number;
  value: string | null;
  today: string;
  min?: string;
  max?: string;
  locale: 'pt-BR' | 'en';
  dayState: (date: string) => StripDayState;
  onShowMonth: (year: number, month: number) => void;
  onPick: (date: string) => void;
}) {
  const iso = (day: number) => toISODate(year, month, day);
  const [first, last] = monthEnds(year, month);
  const off = Array.from({ length: Number(last.slice(8, 10)) }, (_, i) => i + 1).filter((day) => dayState(iso(day)).off);

  return (
    <CalendarGrid
      year={year}
      month={month}
      today={today}
      selectedDate={value && value >= first && value <= last ? Number(value.slice(8, 10)) : undefined}
      unavailable={off}
      min={min}
      max={max}
      locale={locale}
      onMonthChange={onShowMonth}
      onSelectDate={(day) => onPick(iso(day))}
      dayLabel={(day) => dayState(iso(day)).label}
      renderDay={(day) => {
        const state = dayState(iso(day));
        // The wrapper keeps the line that strikes through a day off away from the word.
        if (state.closed) {
          return (
            <span style={sx({ display: 'block' })}>
              <span className="sereno-datestrip-closed">{t.closed}</span>
            </span>
          );
        }
        return state.off ? null : <AvailabilityMark level={state.level} />;
      }}
    />
  );
}
