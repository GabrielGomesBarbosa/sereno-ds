'use client';

import * as React from 'react';
import { mergeRefs } from '../_internal/mergeRefs';
import { sx } from '../_internal/style';
import { useLatest } from '../_internal/useLatest';
import { DateStripHeader } from './_internal/DateStripHeader';
import { DateStripMonth } from './_internal/DateStripMonth';
import { DateStripRow, type StripDayState } from './_internal/DateStripRow';
import { addDays, localToday, longDate, monthEnds, monthOf, monthSpan, pageDays, pageStart, validDate } from './_internal/dateStripDays';
import { DATE_STRIP_TEXT } from './_internal/dateStripText';
import { useStripSize } from './_internal/useStripSize';

/** How full a day is. `none` is known to have nothing free, so the day is off; a day that is not listed is not known. */
export type DateAvailability = 'none' | 'few' | 'many';

/**
 * One row of days, with the month view one button away: a date picker for booking, where the person has to see at a
 * glance which days still have room. Dates are ISO "YYYY-MM-DD" strings, since the row crosses months.
 *
 * As many days as the width holds (4 to 7). The arrows, a swipe on touch, and PageUp / PageDown move by that many; the
 * arrow keys move day by day and turn the page at its edges. The days have no frame of their own.
 *
 * It draws the marks but not what they mean: put a `CalendarLegend` under it with `availability` items.
 */
export interface DateStripProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Controlled selected day. `null` for none. */
  value?: string | null;
  /** Uncontrolled initial selected day. */
  defaultValue?: string;
  onChange?: (date: string) => void;
  /** First day that can be picked: the strip starts there, and neither view goes before it. */
  min?: string;
  /** Last day that can be picked. */
  max?: string;
  /** The day marked as today. Defaults to the browser's; an app in another time zone passes its own. */
  today?: string;
  /** How full each day is, by date. A day not listed can still be picked, and has no mark. */
  availability?: Readonly<Record<string, DateAvailability>>;
  /** What each level is called, for a screen reader. Defaults to the `locale`'s text. */
  availabilityLabels?: Partial<Record<DateAvailability, string>>;
  /** Days shown but off. */
  unavailable?: readonly string[];
  /** Days the place is closed: off like `unavailable`, and the word "Closed" sits under the number. */
  closed?: readonly string[];
  /** The days on screen, also when it first shows, so their availability can be loaded. */
  onRangeChange?: (from: string, to: string) => void;
  view?: 'strip' | 'month';
  /** Default `'strip'`. */
  defaultView?: 'strip' | 'month';
  onViewChange?: (view: 'strip' | 'month') => void;
  /** Defaults to `'pt-BR'`, as in the calendar. */
  locale?: 'pt-BR' | 'en';
}

type Month = { year: number; month: number };

export const DateStrip = React.forwardRef<HTMLDivElement, DateStripProps>(function DateStrip(
  {
    value: valueProp,
    defaultValue,
    onChange,
    min: minProp,
    max: maxProp,
    today: todayProp,
    availability,
    availabilityLabels,
    unavailable,
    closed,
    onRangeChange,
    view: viewProp,
    defaultView = 'strip',
    onViewChange,
    locale = 'pt-BR',
    className,
    style,
    ...rest
  },
  ref,
) {
  const t = DATE_STRIP_TEXT[locale];
  const box = React.useRef<HTMLDivElement>(null);
  const { size, ready } = useStripSize(box);

  const [innerValue, setInnerValue] = React.useState<string | null>(defaultValue ?? null);
  const value = validDate(valueProp !== undefined ? valueProp : innerValue) ?? null;
  const [innerView, setInnerView] = React.useState(defaultView);
  const view = viewProp ?? innerView;
  const localDay = React.useMemo(() => localToday(), []);
  const today = validDate(todayProp) ?? localDay;
  const min = validDate(minProp);
  const max = validDate(maxProp);
  // Pages are counted from the first day that can be picked; with no such day, from today.
  const anchor = min ?? today;

  // The page or month turned to by hand holds until another day is chosen, here or outside.
  const [turned, setTurned] = React.useState<{ value: string | null; start: string | null; month: Month | null }>({ value, start: null, month: null });
  if (turned.value !== value) setTurned({ value, start: null, month: null });
  else if (view !== 'month' && turned.month) setTurned({ ...turned, month: null });
  const held = turned.value === value ? turned : null;

  const pageOf = (date: string) => pageStart(date, anchor, size, min, max);
  const start = pageOf(held?.start ?? value ?? anchor);
  const days = pageDays(start, size, max);
  const first = days[0];
  const last = days[days.length - 1];

  const unavailableDays = new Set(unavailable);
  const closedDays = new Set(closed);
  const dayState = (date: string): StripDayState => {
    const level = availability?.[date];
    const isClosed = closedDays.has(date);
    const off = isClosed || unavailableDays.has(date) || level === 'none' || (!!min && date < min) || (!!max && date > max);
    const state = isClosed ? t.closed : off ? (availabilityLabels?.none ?? t.none) : level ? (availabilityLabels?.[level] ?? t[level]) : null;
    return { off, closed: isClosed, level, label: [longDate(date, locale), state].filter(Boolean).join(', ') };
  };

  const shownMonth = held?.month ?? monthOf(value ?? first);
  const [monthFirst, monthLast] = monthEnds(shownMonth.year, shownMonth.month);
  const from = view === 'month' ? (min && min > monthFirst ? min : monthFirst) : first;
  const to = view === 'month' ? (max && max < monthLast ? max : monthLast) : last;
  // Read through a ref: a callback written inline must not report again on every render.
  const report = useLatest(onRangeChange);
  React.useEffect(() => {
    if (ready && from <= to) report.current?.(from, to);
  }, [ready, from, to, report]);

  const focusPickedRef = React.useRef(false);
  const setView = (next: 'strip' | 'month') => {
    if (viewProp === undefined) setInnerView(next);
    onViewChange?.(next);
  };
  const show = (date: string) => setTurned({ value, start: pageOf(date), month: null });
  const canGoBack = !min || first > min;
  const canGoOn = !max || last < max;
  // Also for a swipe, which can ask for a page that the arrows would not offer.
  const turn = (direction: -1 | 1) => {
    if (direction < 0 ? canGoBack : canGoOn) show(addDays(start, direction * size));
  };
  const pick = (date: string) => {
    if (valueProp === undefined) setInnerValue(date);
    onChange?.(date);
  };

  return (
    <div
      ref={mergeRefs(box, ref)}
      role="group"
      aria-label={t.label}
      {...rest}
      className={['sereno-datestrip', className].filter(Boolean).join(' ')}
      // The width decides how many days show, so it must come from the container and never from the days themselves.
      style={sx({ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', width: '100%', minWidth: 0, ...style })}
    >
      <DateStripHeader
        t={t}
        view={view}
        title={view === 'month' ? t.wholeMonth : monthSpan(first, last, locale)}
        canGoBack={canGoBack}
        canGoOn={canGoOn}
        onToggle={() => {
          focusPickedRef.current = false;
          setView(view === 'month' ? 'strip' : 'month');
        }}
        onTurn={turn}
      />
      {view === 'month' ? (
        <DateStripMonth
          // Opens again on the month of a day chosen from outside.
          key={value ?? ''}
          t={t}
          year={shownMonth.year}
          month={shownMonth.month}
          value={value}
          today={today}
          min={min}
          max={max}
          locale={locale}
          dayState={dayState}
          onShowMonth={(year, month) => setTurned({ value, start: held?.start ?? null, month: { year, month } })}
          onPick={(date) => {
            focusPickedRef.current = true;
            show(date);
            pick(date);
            setView('strip');
          }}
        />
      ) : (
        <DateStripRow
          t={t}
          days={days}
          size={size}
          value={value}
          today={today}
          min={min}
          max={max}
          dayState={dayState}
          focusOnMountRef={focusPickedRef}
          onPick={pick}
          onShow={show}
          onTurn={turn}
        />
      )}
    </div>
  );
});

DateStrip.displayName = 'DateStrip';
