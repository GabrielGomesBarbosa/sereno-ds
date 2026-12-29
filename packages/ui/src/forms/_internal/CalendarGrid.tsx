'use client';

import * as React from 'react';
import { CalendarDays } from './CalendarDays';
import { CalendarHeader } from './CalendarHeader';
import { CALENDAR_TEXT } from './calendarText';
import type { CalendarRangeValue } from './calendarSpan';
import type { CalendarDayContext, CalendarDayDots } from './calendarDots';
import { useCalendarView } from './useCalendarView';
import { useRovingDay } from './useRovingDay';

/**
 * The month calendar body - header (‹ / › month nav + a month/year jump
 * popover) and the day grid with roving-tabindex keyboard navigation
 * (SS-228). Shared by `DateTimePicker` (rendered inline, with an optional
 * time-slot list under it) and `DatePicker` (rendered inside its own
 * trigger+popover shell) - extracted so neither has to duplicate the
 * keyboard-grid math (SS-243). See `DateTimePicker`'s own doc comment for
 * the full behavior description; this component owns exactly the same
 * state and logic it always has, just without the outer card chrome or
 * the time-slot section, neither of which any of this depends on.
 */
export interface CalendarGridProps {
  year?: number;
  month?: number;
  /** The day taken as today, ISO "YYYY-MM-DD". Defaults to the browser's. */
  today?: string;
  /** The whole accessible name of a day, in place of its number and what is under it (`DateStrip`). */
  dayLabel?: (day: number) => string;
  selectedDate?: number;
  /**
   * Draw a range instead of one picked day (`DateRangePicker`): the two ends like a picked day, the days between as a
   * band, and, while only `start` is given (a pick in progress), the stretch from it to the day under the pointer or the
   * keyboard cursor. ISO dates, so the range may span months. When set, `selectedDate` is ignored. The calendar only
   * draws: what a click means (the first end, the second) is the caller's, through `onSelectDate`.
   */
  range?: CalendarRangeValue;
  unavailable?: number[];
  /**
   * Earliest date, ISO "YYYY-MM-DD". The calendar cannot be navigated to an earlier month or
   * year (the previous-month arrow disables, PageUp and the arrow keys stop at the edge, and
   * the month / year popover disables what is out of range), and every earlier day is struck
   * through, with no need to list it in `unavailable`. A value that is not a valid date is ignored.
   */
  min?: string;
  /** Latest date, ISO "YYYY-MM-DD". The mirror image of `min`. */
  max?: string;
  onSelectDate?: (day: number) => void;
  onMonthChange?: (year: number, month: number) => void;
  /**
   * Content under each day number. The second argument says what the calendar knows about the
   * day (selected, today, unavailable), so the content can follow it without redoing the logic.
   */
  renderDay?: (day: number, context: CalendarDayContext) => React.ReactNode;
  /** The days that get a dot under their number (see `CalendarDayDots`). Shares the slot under the number with `renderDay`. */
  dayDots?: CalendarDayDots;
  /** What a screen reader says for a dot that has no `label` of its own. Defaults to the `locale`-appropriate text. */
  dayDotLabel?: string;
  /**
   * Day cells are perfect squares (`aspect-ratio`) instead of a fixed pixel
   * height - `DatePicker` (SS-243) opts into this since its popover can be
   * narrower than `DateTimePicker`'s own card, where a fixed height was
   * already tuned and shipped. Ignored when `renderDay` or `dayDots` is set -
   * that case always needs the extra fixed height for its own content.
   */
  squareCells?: boolean;
  /**
   * Drop wholly-blank trailing rows instead of always padding to 6 (SS-243)
   * `DateTimePicker` needs the fixed 6 rows so its *always-visible* card
   * never jumps height as you navigate months; `DatePicker`'s popover opens
   * and closes anyway, so a variable height per month reads better than a
   * dead empty row (e.g. a 30-day month starting on Sunday only needs 5).
   */
  trimEmptyRows?: boolean;
  /**
   * The product itself (Sereno's real booking app) always renders pt-BR -
   * this only exists so the docs showcase can demo an English-speaking
   * consumer without forking the component. Default stays `'pt-BR'`.
   */
  locale?: 'pt-BR' | 'en';
}

export function CalendarGrid({
  year,
  month,
  today,
  dayLabel,
  selectedDate,
  range: rangeValue,
  unavailable = [],
  min,
  max,
  onSelectDate,
  onMonthChange,
  renderDay,
  dayDots,
  dayDotLabel,
  squareCells = false,
  trimEmptyRows = false,
  locale = 'pt-BR',
}: CalendarGridProps) {
  const t = CALENDAR_TEXT[locale];
  const { now, range, initialIndex, viewIndex, setViewIndex, viewYear, viewMonth } = useCalendarView({ year, month, today, min, max, onMonthChange });
  const { gridRef, first, total, rovingDay, setActiveDay, onGridKeyDown } = useRovingDay({
    selectedDate,
    now,
    range,
    initialIndex,
    viewIndex,
    setViewIndex,
    viewYear,
    viewMonth,
  });
  const rootRef = React.useRef<HTMLDivElement>(null);
  // Unbounded, the block of years is `year - 5` exactly as it always was; with a range it is based on the month
  // actually shown (the one the range moved it to).
  const bounded = Number.isFinite(range.minIndex) || Number.isFinite(range.maxIndex);
  const initialYear = bounded ? Math.floor(initialIndex / 12) : (year ?? now.getFullYear());

  return (
    <div ref={rootRef}>
      <CalendarHeader t={t} rootRef={rootRef} range={range} initialYear={initialYear} viewIndex={viewIndex} setViewIndex={setViewIndex} />
      <CalendarDays
        t={t}
        now={now}
        range={range}
        initialIndex={initialIndex}
        viewIndex={viewIndex}
        viewYear={viewYear}
        viewMonth={viewMonth}
        gridRef={gridRef}
        first={first}
        total={total}
        rovingDay={rovingDay}
        setActiveDay={setActiveDay}
        onGridKeyDown={onGridKeyDown}
        selectedDate={selectedDate}
        rangeValue={rangeValue}
        unavailable={unavailable}
        onSelectDate={onSelectDate}
        renderDay={renderDay}
        dayDots={dayDots}
        dayDotLabel={dayDotLabel}
        dayLabel={dayLabel}
        squareCells={squareCells}
        trimEmptyRows={trimEmptyRows}
      />
    </div>
  );
}
