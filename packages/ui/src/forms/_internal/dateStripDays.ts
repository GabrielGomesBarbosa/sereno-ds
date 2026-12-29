/**
 * The dates of the DateStrip, as pure functions on "YYYY-MM-DD" strings. The arithmetic is done in UTC, so a day is
 * never lost or doubled by a daylight saving change.
 */
import { daysIn, parseISODate, toISODate } from './calendarRange';
import { CALENDAR_TEXT } from './calendarText';
import { DATE_STRIP_TEXT } from './dateStripText';

const DAY_MS = 86_400_000;

/** Days since 1970 of a valid ISO date. */
function epochDay(iso: string): number {
  const { year, month, day } = parseISODate(iso)!;
  return Date.UTC(year, month, day) / DAY_MS;
}

export function addDays(iso: string, days: number): string {
  const date = new Date((epochDay(iso) + days) * DAY_MS);
  return toISODate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function daysBetween(from: string, to: string): number {
  return epochDay(to) - epochDay(from);
}

/** `undefined` for anything that is not a date: a bad bound or day is ignored, not guessed at. */
export function validDate(iso: string | null | undefined): string | undefined {
  return parseISODate(iso ?? undefined) ? (iso as string) : undefined;
}

export function localToday(): string {
  const now = new Date();
  return toISODate(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Where the page that holds `day` starts, counting pages of `size` days from `anchor` (which is `min` when there is one,
 * so no page starts before it). A day outside `min` .. `max` is on the nearest page; `min` wins if the two cross.
 */
export function pageStart(day: string, anchor: string, size: number, min?: string, max?: string): string {
  let target = max && day > max ? max : day;
  if (min && target < min) target = min;
  return addDays(anchor, Math.floor(daysBetween(anchor, target) / size) * size);
}

/** The days of the page that starts at `start`: `size` of them, none after `max` (but never an empty page). */
export function pageDays(start: string, size: number, max?: string): string[] {
  const count = max ? Math.max(1, Math.min(size, daysBetween(start, max) + 1)) : size;
  return Array.from({ length: count }, (_, i) => addDays(start, i));
}

export function monthOf(iso: string): { year: number; month: number } {
  const { year, month } = parseISODate(iso)!;
  return { year, month };
}

/** The first and last day of a month (`month` is 0-indexed). */
export function monthEnds(year: number, month: number): [string, string] {
  return [toISODate(year, month, 1), toISODate(year, month, daysIn(year, month))];
}

type Locale = keyof typeof DATE_STRIP_TEXT;

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** The month of the days on screen, or both months when they cross into another one. */
export function monthSpan(from: string, to: string, locale: Locale): string {
  const names = CALENDAR_TEXT[locale];
  const { and } = DATE_STRIP_TEXT[locale];
  const first = monthOf(from);
  const last = monthOf(to);
  if (first.year !== last.year) return `${capital(names.monthsShort[first.month])} ${first.year} ${and} ${names.monthsShort[last.month]} ${last.year}`;
  if (first.month === last.month) return `${capital(names.months[first.month])} ${first.year}`;
  return `${capital(names.months[first.month])} ${and} ${names.months[last.month]} ${first.year}`;
}

export function weekdayOf(iso: string): number {
  return new Date(epochDay(iso) * DAY_MS).getUTCDay();
}

/** Weekday, day and month: what a screen reader is told about a day. */
export function longDate(iso: string, locale: Locale): string {
  const t = DATE_STRIP_TEXT[locale];
  const { month, day } = parseISODate(iso)!;
  return t.date(t.weekdays[weekdayOf(iso)], day, CALENDAR_TEXT[locale].months[month]);
}
