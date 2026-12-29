/**
 * How full a day is, told by shape and not only by colour: a bar for many free times, a dot for few, nothing when there
 * are none or it is not known. The DateStrip, its month view and `CalendarLegend` draw the same one (`styles.css`).
 */
export function AvailabilityMark({ level }: { level?: 'none' | 'few' | 'many' }) {
  if (level !== 'many' && level !== 'few') return null;
  return <span aria-hidden className="sereno-day-mark" data-level={level} />;
}
