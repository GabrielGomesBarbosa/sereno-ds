import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, longDate, monthSpan, pageDays, pageStart, validDate } from './dateStripDays';

describe('the dates of the DateStrip', () => {
  it('adds days across a month, a year and a leap day', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(daysBetween('2026-10-17', '2026-10-19')).toBe(2);
  });

  it('counts pages from the first day, across a year', () => {
    const start = (day: string) => pageStart(day, '2026-12-27', 7, '2026-12-27');
    expect(start('2026-12-27')).toBe('2026-12-27');
    expect(start('2027-01-02')).toBe('2026-12-27');
    expect(start('2027-01-03')).toBe('2027-01-03');
    expect(start('2026-12-01')).toBe('2026-12-27');
  });

  it('counts pages both ways from the anchor when there is no first day', () => {
    expect(pageStart('2026-09-17', '2026-09-18', 7)).toBe('2026-09-11');
    expect(pageStart('2026-09-24', '2026-09-18', 7)).toBe('2026-09-18');
  });

  it('keeps to the first day when the limits cross', () => {
    expect(pageStart('2026-09-18', '2026-09-20', 7, '2026-09-20', '2026-09-01')).toBe('2026-09-20');
    expect(pageDays('2026-09-20', 7, '2026-09-01')).toEqual(['2026-09-20']);
  });

  it('lists the days of a page, none after the last day', () => {
    expect(pageDays('2026-12-30', 4)).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
    expect(pageDays('2026-12-30', 7, '2026-12-31')).toEqual(['2026-12-30', '2026-12-31']);
  });

  it('names the months on screen, and a day', () => {
    expect(monthSpan('2026-09-18', '2026-09-24', 'pt-BR')).toBe('Setembro 2026');
    expect(monthSpan('2026-09-25', '2026-10-01', 'en')).toBe('September and October 2026');
    expect(monthSpan('2026-12-28', '2027-01-02', 'pt-BR')).toBe('Dez 2026 e jan 2027');
    expect(longDate('2026-12-28', 'en')).toBe('Monday, 28 December');
    expect(longDate('2026-12-28', 'pt-BR')).toBe('Segunda-feira, 28 de dezembro');
  });

  it('takes only a date as a date', () => {
    expect(validDate('2026-09-18')).toBe('2026-09-18');
    expect(validDate('18/09/2026')).toBeUndefined();
    expect(validDate(null)).toBeUndefined();
  });
});
