'use client';

import * as React from 'react';
import { sx } from '../../_internal/style';
import { srOnlyStyle } from '../../_internal/srOnly';
import { dotProps, TODAY_RING, type dotFor } from './calendarDots';
import type { dayInSpan } from './calendarSpan';
import type { CalendarText } from './calendarText';

/** One day of the grid. It only draws: what a press or a hover does is the grid's. */
export function CalendarDayCell({
  d,
  t,
  off,
  inSpan,
  sel,
  filled,
  today,
  extra,
  dot,
  dayDotLabel,
  label,
  hasSlot,
  cellSizing,
  rovingDay,
  onHover,
  onPick,
}: {
  d: number;
  t: CalendarText;
  off: boolean;
  inSpan: ReturnType<typeof dayInSpan> | null;
  /** Picked: the selected day, or an end of the range. */
  sel: boolean;
  /** Painted with the primary colour (picked, or the far end of a pick in progress). */
  filled: boolean;
  today: boolean;
  extra?: React.ReactNode;
  dot: ReturnType<typeof dotFor>;
  dayDotLabel?: string;
  /** The whole accessible name, when the number and what is under it are not enough. */
  label?: string;
  hasSlot: boolean;
  cellSizing: React.CSSProperties;
  rovingDay: number;
  onHover?: () => void;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      data-day={d}
      aria-label={label}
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
      onMouseEnter={onHover}
      onClick={onPick}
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
}
