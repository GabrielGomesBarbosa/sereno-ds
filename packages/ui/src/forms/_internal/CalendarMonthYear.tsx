'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { sx } from '../../_internal/style';
import { IconButton } from '../../core/IconButton';
import { clampIndex, yearWindowStart, type CalendarRange } from './calendarRange';
import type { CalendarText } from './calendarText';

/** The month / year jump popover under the calendar's title. */
export function CalendarMonthYear({
  t,
  popRef,
  picker,
  setPicker,
  yearBase,
  setYearBase,
  range,
  viewIndex,
  setViewIndex,
  closePopover,
}: {
  t: CalendarText;
  popRef: React.RefObject<HTMLDivElement | null>;
  picker: 'month' | 'year';
  setPicker: (picker: 'month' | 'year') => void;
  yearBase: number;
  setYearBase: React.Dispatch<React.SetStateAction<number>>;
  range: CalendarRange;
  viewIndex: number;
  setViewIndex: React.Dispatch<React.SetStateAction<number>>;
  closePopover: () => void;
}) {
  const viewYear = Math.floor(viewIndex / 12);
  const viewMonth = viewIndex % 12;
  const years = Array.from({ length: 12 }, (_, i) => yearBase + i);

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
  );
}
