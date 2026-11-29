'use client';

import * as React from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { sx } from '../../_internal/style';
import { srOnlyStyle } from '../../_internal/srOnly';
import { useOutsidePress } from '../../_internal/useOutsidePress';
import { IconButton } from '../../core/IconButton';
import { calendarRange, clampIndex, isDayOutside, toISODate, yearWindowStart } from './calendarRange';
import { dayInSpan, daySpan, type CalendarRangeValue } from './calendarSpan';
import { dotFor, dotProps, TODAY_RING, type CalendarDayContext, type CalendarDayDots } from './calendarDots';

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

const I18N = {
  'pt-BR': {
    dow: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
    months: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
    monthsShort: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
    prevMonth: 'Mês anterior',
    nextMonth: 'Próximo mês',
    prevYear: 'Ano anterior',
    prevYears: 'Anos anteriores',
    nextYear: 'Próximo ano',
    nextYears: 'Próximos anos',
    pickerLabel: 'Escolher mês e ano',
    marked: 'com marcador',
    rangeStart: 'início do período',
    rangeEnd: 'fim do período',
    inRange: 'no período',
  },
  en: {
    dow: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    prevYear: 'Previous year',
    prevYears: 'Previous years',
    nextYear: 'Next year',
    nextYears: 'Next years',
    pickerLabel: 'Choose month and year',
    marked: 'marked',
    rangeStart: 'start of the range',
    rangeEnd: 'end of the range',
    inRange: 'in the range',
  },
} as const;

function daysIn(y: number, m: number): number {
  return new Date(y, m + 1, 0).getDate();
}

export function CalendarGrid({
  year,
  month,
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
  const t = I18N[locale];
  const now = React.useMemo(() => new Date(), []);
  // One integer for the visible month - `year*12 + month`. Keeps ‹ / › arithmetic
  // (and rapid clicks) correct across year boundaries with no Date() juggling.
  // `year` / `month` are the *initial* view; the component then owns it. A
  // consumer that needs to reset the view (DatePicker, on reopen) remounts
  // this component instead - see its own comment.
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
  // `selectedDate` is only a day number, so remember which month that pick was
  // made in - the highlight shows only there, never on the same day of another
  // month you navigate to.
  const [selectionIndex, setSelectionIndex] = React.useState(initialIndex);
  const [open, setOpen] = React.useState(false);
  const [picker, setPicker] = React.useState<'month' | 'year'>('month');
  // Unbounded, the block is `year - 5` exactly as it always was; with a range it is based on the month
  // actually shown (the one the range moved it to).
  const bounded = Number.isFinite(range.minIndex) || Number.isFinite(range.maxIndex);
  const [yearBase, setYearBase] = React.useState(() => yearWindowStart(bounded ? Math.floor(initialIndex / 12) : (year ?? now.getFullYear()), range));

  const rootRef = React.useRef<HTMLDivElement>(null);
  const titleRef = React.useRef<HTMLButtonElement>(null);
  const popRef = React.useRef<HTMLDivElement>(null);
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
  // A range in progress grows to the day under the pointer, or, with no pointer on the grid, to the keyboard cursor
  // while the grid has the focus: so the arrow keys show the interval growing too. The pointer is remembered with the
  // month it was in: the grid remounts on a month change, and a day number of the old month means nothing in the new one.
  const [hover, setHover] = React.useState<{ index: number; day: number } | null>(null);
  const [gridFocused, setGridFocused] = React.useState(false);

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

  // close on outside pointer; move focus into the popover on open
  useOutsidePress(open, [rootRef], () => {
    setOpen(false);
    setPicker('month');
  });
  React.useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => popRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  const closePopover = React.useCallback(() => {
    setOpen(false);
    setPicker('month');
    titleRef.current?.focus();
  }, []);
  const toggleOpen = React.useCallback(() => {
    setOpen((v) => {
      if (v) setPicker('month');
      return !v;
    });
  }, []);

  const first = new Date(viewYear, viewMonth, 1).getDay();
  const total = daysIn(viewYear, viewMonth);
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
  const years = Array.from({ length: 12 }, (_, i) => yearBase + i);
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

  // What the range, if there is one, says about each day (see `calendarSpan`).
  const rangeMode = rangeValue !== undefined;
  const pending = rangeMode && !!rangeValue.start && !rangeValue.end;
  const hoverDay = hover && hover.index === viewIndex ? hover.day : null;
  const cursorDay = pending ? (hoverDay ?? (gridFocused ? rovingDay : null)) : null;
  const span = rangeMode ? daySpan(rangeValue, cursorDay ? toISODate(viewYear, viewMonth, cursorDay) : null) : null;

  const canPrevMonth = viewIndex > range.minIndex;
  const canNextMonth = viewIndex < range.maxIndex;
  // One month with the header arrows, never outside the range. A press that lands on the first /
  // last month is about to disable the very button that has focus, and a disabled button drops
  // focus to the page: so the title button takes it first.
  const goMonth = (dir: 1 | -1) => {
    const next = clampIndex(viewIndex + dir, range);
    if (next === viewIndex) return;
    setViewIndex((i) => clampIndex(i + dir, range));
    if (clampIndex(next + dir, range) === next) titleRef.current?.focus();
  };
  // The popover's year arrows. In the month view they move the visible month by a year (clamped);
  // in the year view they page a block of 12 years. Same focus hand-off, to the popover itself.
  const canPrevYear = picker === 'month' ? viewYear > range.minYear : yearBase > range.minYear;
  const canNextYear = picker === 'month' ? viewYear < range.maxYear : yearBase + 12 <= range.maxYear;
  const goYear = (dir: 1 | -1) => {
    if (picker === 'month') {
      const next = clampIndex(viewIndex + dir * 12, range);
      if (next === viewIndex) return;
      setViewIndex((i) => clampIndex(i + dir * 12, range));
      const nextYear = Math.floor(next / 12);
      if (dir < 0 ? nextYear <= range.minYear : nextYear >= range.maxYear) popRef.current?.focus();
    } else {
      const next = yearBase + dir * 12;
      setYearBase((b) => b + dir * 12);
      if (dir < 0 ? next <= range.minYear : next + 12 > range.maxYear) popRef.current?.focus();
    }
  };

  return (
    <div ref={rootRef}>
      <div
        style={sx({
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'auto 1fr auto',
          alignItems: 'center',
          gap: 'var(--space-1)',
          marginBottom: 'var(--space-3)',
        })}
      >
        <IconButton label={t.prevMonth} size="sm" disabled={!canPrevMonth} onClick={() => goMonth(-1)}>
          <ChevronLeft size={18} strokeWidth={1.75} />
        </IconButton>

        <button
          ref={titleRef}
          type="button"
          className="sereno-dtp-title"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={toggleOpen}
          style={sx({
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'var(--space-1)',
            margin: '0 auto',
            padding: 'var(--space-1) var(--space-2)',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            background: 'transparent',
            cursor: 'pointer',
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-base)',
            fontWeight: 'var(--weight-bold)',
            color: 'var(--text-primary)',
            textTransform: 'capitalize',
          })}
        >
          {t.months[viewMonth]} {viewYear}
          <ChevronDown size={15} strokeWidth={2} style={{ opacity: 0.6 }} />
        </button>

        <IconButton label={t.nextMonth} size="sm" disabled={!canNextMonth} onClick={() => goMonth(1)}>
          <ChevronRight size={18} strokeWidth={1.75} />
        </IconButton>

        {open && (
          <div
            ref={popRef}
            role="dialog"
            aria-label={t.pickerLabel}
            tabIndex={-1}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                closePopover();
              }
            }}
            className="sereno-dtp-pop"
            style={sx({
              position: 'absolute',
              top: 'calc(100% + 6px * var(--scaling))',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 20,
              width: 'calc(248px * var(--scaling))',
              maxWidth: 'calc(100vw - var(--space-6))',
              background: 'var(--bg-surface)',
              border: 'var(--border-width-hairline) solid var(--border-default)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              padding: 'var(--space-3)',
              outline: 'none',
            })}
          >
            <div
              style={sx({
                display: 'grid',
                gridTemplateColumns: 'auto 1fr auto',
                alignItems: 'center',
                marginBottom: 'var(--space-2)',
              })}
            >
              <IconButton label={picker === 'month' ? t.prevYear : t.prevYears} size="sm" disabled={!canPrevYear} onClick={() => goYear(-1)}>
                <ChevronLeft size={18} strokeWidth={1.75} />
              </IconButton>

              {picker === 'month' ? (
                <button
                  type="button"
                  className="sereno-dtp-title"
                  onClick={() => {
                    setYearBase(yearWindowStart(viewYear, range));
                    setPicker('year');
                  }}
                  style={sx({
                    margin: '0 auto',
                    padding: 'var(--space-1) var(--space-2)',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    background: 'transparent',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 'var(--weight-bold)',
                    color: 'var(--text-primary)',
                  })}
                >
                  {viewYear}
                </button>
              ) : (
                <span
                  style={sx({
                    textAlign: 'center',
                    fontFamily: 'var(--font-body)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 'var(--weight-semibold)',
                    color: 'var(--text-secondary)',
                  })}
                >
                  {years[0]}–{years[11]}
                </span>
              )}

              <IconButton label={picker === 'month' ? t.nextYear : t.nextYears} size="sm" disabled={!canNextYear} onClick={() => goYear(1)}>
                <ChevronRight size={18} strokeWidth={1.75} />
              </IconButton>
            </div>

            <div className="sereno-dtp-grid" style={sx({ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-1)' })}>
              {picker === 'month'
                ? t.monthsShort.map((mo, i) => (
                    <button
                      key={mo}
                      type="button"
                      data-current={i === viewMonth || undefined}
                      aria-current={i === viewMonth ? 'true' : undefined}
                      disabled={viewYear * 12 + i < range.minIndex || viewYear * 12 + i > range.maxIndex}
                      onClick={() => {
                        setViewIndex(clampIndex(viewYear * 12 + i, range));
                        closePopover();
                      }}
                    >
                      {mo}
                    </button>
                  ))
                : years.map((y) => (
                    <button
                      key={y}
                      type="button"
                      data-current={y === viewYear || undefined}
                      aria-current={y === viewYear ? 'true' : undefined}
                      disabled={y < range.minYear || y > range.maxYear}
                      onClick={() => {
                        // Picking the first / last year with a month earlier / later than the range
                        // allows lands on the nearest month inside it.
                        setViewIndex(clampIndex(y * 12 + viewMonth, range));
                        setPicker('month');
                      }}
                    >
                      {y}
                    </button>
                  ))}
            </div>
          </div>
        )}
      </div>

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
            <button
              key={i}
              type="button"
              data-day={d}
              // Not the native `disabled` - an unavailable day stays a real,
              // focusable stop on the roving cursor (aria-disabled only) so
              // arrow-key navigation can still land on it and the user can
              // tell it exists, matching the WAI-ARIA date-grid pattern. A
              // truly `disabled` button can't receive focus at all, which
              // would make the roving tabindex below silently break.
              aria-disabled={off || undefined}
              aria-current={today ? 'date' : undefined}
              tabIndex={d === rovingDay ? 0 : -1}
              aria-pressed={sel}
              // What the range says about the day, for the stylesheet: the band and its edges, the provisional stretch.
              data-in-range={inSpan?.inside && !inSpan.preview ? true : undefined}
              data-range-edge={inSpan?.edge}
              data-preview={inSpan?.preview && (inSpan.inside || inSpan.edge) ? true : undefined}
              data-preview-end={inSpan?.previewEnd ? true : undefined}
              onMouseEnter={pending ? () => setHover({ index: viewIndex, day: d }) : undefined}
              onClick={() => {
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
              style={sx({
                ...cellSizing,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                borderRadius: 'var(--radius-sm)',
                // No inline `border`: `.sereno-dtp-days button` sets `border: none` in styles.css, so the forced-colors
                // frame of the picked day and of today can win it back (an inline value always beats a rule).
                padding: 0,
                cursor: off ? 'not-allowed' : 'pointer',
                background: filled ? 'var(--interactive-primary)' : 'transparent',
                color: filled ? 'var(--interactive-primary-fg)' : off ? 'var(--text-disabled)' : 'var(--text-primary)',
                fontFamily: 'var(--font-body)',
                fontSize: 'var(--text-sm)',
                fontWeight: filled ? 'var(--weight-bold)' : 'var(--weight-medium)',
                textDecoration: off ? 'line-through' : 'none',
                // Today is told apart by a thin inset ring (also `aria-current` above). Not when it
                // is the selected day: the primary fill already says which day it is.
                boxShadow: today && !filled ? TODAY_RING : undefined,
                transition: 'var(--transition-control)',
                // Not inline outline:none - that would always beat the
                // .sereno-dtp-days:focus-visible rule below no matter what
                // it says (inline style always outranks a class selector).
                // Suppressed as a class rule instead, same specificity as
                // the :focus-visible override that re-enables it.
              })}
            >
              <span>{d}</span>
              {hasSlot ? (
                <span style={sx({ display: 'flex', gap: 4, minHeight: 12, lineHeight: 1 })}>
                  {extra}
                  {dot ? <span aria-hidden {...dotProps(dot.tone, { selected: filled, unavailable: off }, { alignSelf: 'center' })} /> : null}
                </span>
              ) : null}
              {dot ? <span style={srOnlyStyle}>{dot.label ?? dayDotLabel ?? t.marked}</span> : null}
              {/* A range that is settled says where it starts, where it ends and what is in between: the band is only a picture. */}
              {inSpan && !inSpan.preview && (inSpan.edge || inSpan.inside) ? (
                <span style={srOnlyStyle}>{inSpan.edge === 'start' ? t.rangeStart : inSpan.edge === 'end' ? t.rangeEnd : t.inRange}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
