'use client';

import * as React from 'react';
import { sx } from '../../_internal/style';
import { CalendarDayCell } from './CalendarDayCell';
import { isDayOutside, toISODate, type CalendarRange } from './calendarRange';
import { dayInSpan, daySpan, type CalendarRangeValue } from './calendarSpan';
import { dotFor, type CalendarDayContext, type CalendarDayDots } from './calendarDots';
import type { CalendarText } from './calendarText';

/** The weekday initials and the grid of days, with what a range says about each one. */
export function CalendarDays({
  t,
  now,
  range,
  initialIndex,
  viewIndex,
  viewYear,
  viewMonth,
  gridRef,
  first,
  total,
  rovingDay,
  setActiveDay,
  onGridKeyDown,
  selectedDate,
  rangeValue,
  unavailable,
  onSelectDate,
  renderDay,
  dayDots,
  dayDotLabel,
  dayLabel,
  squareCells,
  trimEmptyRows,
}: {
  t: CalendarText;
  now: Date;
  range: CalendarRange;
  initialIndex: number;
  viewIndex: number;
  viewYear: number;
  viewMonth: number;
  gridRef: React.RefObject<HTMLDivElement | null>;
  /** Weekday (0 = Sunday) of the 1st. */
  first: number;
  total: number;
  rovingDay: number;
  setActiveDay: (day: number) => void;
  onGridKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  selectedDate?: number;
  rangeValue?: CalendarRangeValue;
  unavailable: number[];
  onSelectDate?: (day: number) => void;
  renderDay?: (day: number, context: CalendarDayContext) => React.ReactNode;
  dayDots?: CalendarDayDots;
  dayDotLabel?: string;
  dayLabel?: (day: number) => string;
  squareCells: boolean;
  trimEmptyRows: boolean;
}) {
  // `selectedDate` is only a day number, so remember which month that pick was
  // made in - the highlight shows only there, never on the same day of another
  // month you navigate to.
  const [selectionIndex, setSelectionIndex] = React.useState(initialIndex);
  // A range in progress grows to the day under the pointer, or, with no pointer on the grid, to the keyboard cursor
  // while the grid has the focus: so the arrow keys show the interval growing too. The pointer is remembered with the
  // month it was in: the grid remounts on a month change, and a day number of the old month means nothing in the new one.
  const [hover, setHover] = React.useState<{ index: number; day: number } | null>(null);
  const [gridFocused, setGridFocused] = React.useState(false);

  // Always 6 rows (42 cells) so the calendar's height never shifts between
  // months - trailing blanks pad it out and carry the cell height too.
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (cells.length < 42) cells.push(null);
  if (trimEmptyRows) {
    while (cells.length > 7 && cells.slice(-7).every((c) => c === null)) cells.length -= 7;
  }
  // A plain day cell is a perfect square via aspect-ratio when `squareCells`
  // is set - its height then tracks the grid's actual column width (SS-243:
  // DatePicker's popover can be narrower than DateTimePicker's own card)
  // instead of a fixed guess that only looks square at one particular width.
  // `renderDay` needs literal extra height for its own content underneath
  // the day number regardless, so that case always keeps a fixed height.
  const hasSlot = !!renderDay || dayDots !== undefined;
  const cellSizing: React.CSSProperties = hasSlot ? { height: 'calc(48px * var(--scaling))' } : squareCells ? { aspectRatio: '1' } : { height: 'calc(38px * var(--scaling))' };
  const todayIndex = now.getFullYear() * 12 + now.getMonth();

  // What the range, if there is one, says about each day (see `calendarSpan`).
  const rangeMode = rangeValue !== undefined;
  const pending = rangeMode && !!rangeValue.start && !rangeValue.end;
  const hoverDay = hover && hover.index === viewIndex ? hover.day : null;
  const cursorDay = pending ? (hoverDay ?? (gridFocused ? rovingDay : null)) : null;
  const span = rangeMode ? daySpan(rangeValue, cursorDay ? toISODate(viewYear, viewMonth, cursorDay) : null) : null;

  return (
    <>
      <div style={sx({ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 'var(--space-1)', marginBottom: 'var(--space-1)' })}>
        {t.dow.map((d, i) => (
          <span
            key={i}
            style={sx({
              textAlign: 'center',
              fontFamily: 'var(--font-body)',
              fontSize: 'var(--text-2xs)',
              fontWeight: 'var(--weight-semibold)',
              color: 'var(--text-muted)',
              letterSpacing: 'var(--tracking-caps)',
            })}
          >
            {d}
          </span>
        ))}
      </div>
      {/* keyed on the month so cells remount cleanly - no bg transition when a
          slot morphs from one day to another on navigation. */}
      <div
        key={viewIndex}
        ref={gridRef}
        onKeyDown={onGridKeyDown}
        onMouseLeave={rangeMode ? () => setHover(null) : undefined}
        onFocus={rangeMode ? () => setGridFocused(true) : undefined}
        onBlur={rangeMode ? (e) => !e.currentTarget.contains(e.relatedTarget) && setGridFocused(false) : undefined}
        className="sereno-dtp-days"
        style={sx({ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 'var(--space-1)' })}
      >
        {cells.map((d, i) => {
          // Blank cells still take the row height so the 6-row grid can't collapse.
          if (d === null) return <span key={i} aria-hidden style={cellSizing} />;
          const off = unavailable.includes(d) || isDayOutside(range, viewIndex, d);
          const inSpan = rangeMode ? dayInSpan(toISODate(viewYear, viewMonth, d), span) : null;
          const sel = inSpan ? inSpan.picked : selectedDate === d && viewIndex === selectionIndex;
          // The far end of a pick in progress is drawn like an end but is not picked yet (no aria-pressed).
          const filled = sel || !!inSpan?.previewEnd;
          const today = viewIndex === todayIndex && d === now.getDate();
          // `selected` is what is painted with the primary colour (the content under the number must follow it): in a range, both ends and the far end of a pick in progress.
          const extra = renderDay?.(d, { selected: filled, today, unavailable: off });
          const dot = dotFor(dayDots, d);
          return (
            <CalendarDayCell
              key={i}
              d={d}
              t={t}
              off={off}
              inSpan={inSpan}
              sel={sel}
              filled={filled}
              today={today}
              extra={extra}
              dot={dot}
              dayDotLabel={dayDotLabel}
              label={dayLabel?.(d)}
              hasSlot={hasSlot}
              cellSizing={cellSizing}
              rovingDay={rovingDay}
              onHover={pending ? () => setHover({ index: viewIndex, day: d }) : undefined}
              onPick={() => {
                if (off) return;
                setSelectionIndex(viewIndex);
                // Keep the roving cursor in sync with a mouse pick too - a
                // click already moves real DOM focus onto this button
                // natively, so without this the *next* arrow press would
                // jump from wherever the keyboard cursor was left instead
                // of from the day the user can see is focused/selected.
                setActiveDay(d);
                onSelectDate?.(d);
              }}
            />
          );
        })}
      </div>
    </>
  );
}
