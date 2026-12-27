'use client';

import * as React from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { sx } from '../../_internal/style';
import { useOutsidePress } from '../../_internal/useOutsidePress';
import { IconButton } from '../../core/IconButton';
import { CalendarMonthYear } from './CalendarMonthYear';
import { clampIndex, yearWindowStart, type CalendarRange } from './calendarRange';
import type { CalendarText } from './calendarText';

/** The calendar's top row: previous and next month, and the title that opens the month / year popover. */
export function CalendarHeader({
  t,
  rootRef,
  range,
  initialYear,
  viewIndex,
  setViewIndex,
}: {
  t: CalendarText;
  /** The whole calendar: a press outside it closes the popover. */
  rootRef: React.RefObject<HTMLDivElement | null>;
  range: CalendarRange;
  /** The year the block of twelve years starts from. */
  initialYear: number;
  viewIndex: number;
  setViewIndex: React.Dispatch<React.SetStateAction<number>>;
}) {
  const viewYear = Math.floor(viewIndex / 12);
  const viewMonth = viewIndex % 12;
  const [open, setOpen] = React.useState(false);
  const [picker, setPicker] = React.useState<'month' | 'year'>('month');
  const [yearBase, setYearBase] = React.useState(() => yearWindowStart(initialYear, range));
  const titleRef = React.useRef<HTMLButtonElement>(null);
  const popRef = React.useRef<HTMLDivElement>(null);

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

  return (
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
        <CalendarMonthYear
          t={t}
          popRef={popRef}
          picker={picker}
          setPicker={setPicker}
          yearBase={yearBase}
          setYearBase={setYearBase}
          range={range}
          viewIndex={viewIndex}
          setViewIndex={setViewIndex}
          closePopover={closePopover}
        />
      )}
    </div>
  );
}
