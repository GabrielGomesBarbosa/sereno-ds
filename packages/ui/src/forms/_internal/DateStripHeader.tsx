'use client';

import { CalendarDays, ChevronLeft, ChevronRight, Rows3 } from 'lucide-react';
import { sx } from '../../_internal/style';
import { IconButton } from '../../core/IconButton';
import type { DateStripText } from './dateStripText';

/** The month on screen, the button that swaps the strip for the whole month, and the arrows of the strip. */
export function DateStripHeader({
  t,
  view,
  title,
  canGoBack,
  canGoOn,
  onToggle,
  onTurn,
}: {
  t: DateStripText;
  view: 'strip' | 'month';
  title: string;
  canGoBack: boolean;
  canGoOn: boolean;
  onToggle: () => void;
  onTurn: (direction: -1 | 1) => void;
}) {
  const strip = view === 'strip';
  return (
    <div className="sereno-datestrip-header">
      <p className="sereno-datestrip-title" aria-live="polite">
        {title}
      </p>
      <div style={sx({ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' })}>
        <IconButton size="sm" label={strip ? t.month : t.days} onClick={onToggle}>
          {strip ? <CalendarDays size={18} strokeWidth={1.75} /> : <Rows3 size={18} strokeWidth={1.75} />}
        </IconButton>
        {strip ? (
          <>
            <IconButton size="sm" label={t.previous} disabled={!canGoBack} onClick={() => onTurn(-1)}>
              <ChevronLeft size={18} strokeWidth={1.75} />
            </IconButton>
            <IconButton size="sm" label={t.next} disabled={!canGoOn} onClick={() => onTurn(1)}>
              <ChevronRight size={18} strokeWidth={1.75} />
            </IconButton>
          </>
        ) : null}
      </div>
    </div>
  );
}
