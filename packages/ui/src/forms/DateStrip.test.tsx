import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { CalendarLegend } from './CalendarLegend';
import { DateStrip, type DateStripProps } from './DateStrip';

afterEach(cleanup);

// Friday 2026-09-18 to Monday 2026-10-05
const renderStrip = (props: Partial<DateStripProps> = {}) => {
  const onChange = vi.fn();
  const onRangeChange = vi.fn();
  const view = render(<DateStrip value="2026-09-18" onChange={onChange} min="2026-09-18" max="2026-10-05" today="2026-09-18" onRangeChange={onRangeChange} {...props} />);
  return { ...view, onChange, onRangeChange };
};
const day = (dayAndMonth: string) => screen.getByRole('button', { name: new RegExp(`, ${dayAndMonth}`) });
const queryDay = (dayAndMonth: string) => screen.queryByRole('button', { name: new RegExp(`, ${dayAndMonth}`) });
const button = (name: string) => screen.getByRole('button', { name });
const next = () => button('Próximos dias');
const previous = () => button('Dias anteriores');
const tabStops = (container: HTMLElement) => [...container.querySelectorAll('[data-date][tabindex="0"]')];

/** jsdom lays nothing out: the width a strip measures is what this says. */
const withWidth = (width: number) => vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width);

describe('DateStrip: the days', () => {
  it('takes the width of its container, so a centred or row parent does not shrink it to fewer days', () => {
    renderStrip();

    expect(screen.getByRole('group', { name: 'Escolha o dia' })).toHaveStyle({ width: '100%' });
  });

  it('shows seven days from the first one, says which days are on screen and how full each is', () => {
    const { onRangeChange } = renderStrip({ availability: { '2026-09-18': 'few', '2026-09-19': 'none', '2026-09-20': 'many' } });

    expect(onRangeChange).toHaveBeenCalledExactlyOnceWith('2026-09-18', '2026-09-24');
    expect(screen.getByText('Setembro 2026')).toBeInTheDocument();
    expect(day('18 de setembro')).toHaveAccessibleName('Sexta-feira, 18 de setembro, Poucos horários');
    expect(day('18 de setembro')).toHaveAttribute('aria-pressed', 'true');
    expect(day('18 de setembro')).toHaveAttribute('aria-current', 'date');
    expect(day('18 de setembro')).toHaveTextContent('Hoje');
    expect(day('20 de setembro')).toHaveAccessibleName('Domingo, 20 de setembro, Vários horários');
    expect(day('19 de setembro')).toHaveAccessibleName('Sábado, 19 de setembro, sem horários');
    expect(day('19 de setembro')).toHaveAttribute('aria-disabled', 'true');
    expect(queryDay('25 de setembro')).not.toBeInTheDocument();
  });

  it('draws a bar for many, a dot for few, and nothing for a day off or not known', () => {
    renderStrip({ availability: { '2026-09-19': 'many', '2026-09-20': 'few', '2026-09-21': 'many' }, unavailable: ['2026-09-21'] });
    const mark = (d: string) => day(d).querySelector('.sereno-day-mark')?.getAttribute('data-level');

    expect(mark('19 de setembro')).toBe('many');
    expect(mark('20 de setembro')).toBe('few');
    expect(mark('21 de setembro')).toBeUndefined();
    expect(mark('22 de setembro')).toBeUndefined();
    expect(day('21 de setembro')).toHaveAccessibleName('Segunda-feira, 21 de setembro, sem horários');
  });

  it('picks a day, one not listed too, and not one that is closed, unavailable or full', () => {
    const { onChange } = renderStrip({ availability: { '2026-09-19': 'none' }, closed: ['2026-09-21'], unavailable: ['2026-09-20'] });

    fireEvent.click(day('19 de setembro'));
    fireEvent.click(day('20 de setembro'));
    fireEvent.click(day('21 de setembro'));
    expect(onChange).not.toHaveBeenCalled();
    expect(day('21 de setembro')).toHaveAccessibleName('Segunda-feira, 21 de setembro, Fechado');
    expect(day('21 de setembro')).toHaveTextContent('Fechado');

    fireEvent.click(day('22 de setembro'));
    expect(onChange).toHaveBeenCalledExactlyOnceWith('2026-09-22');
  });

  it('keeps its own selection when not controlled', () => {
    renderStrip({ value: undefined, defaultValue: '2026-09-20' });
    expect(day('20 de setembro')).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(day('22 de setembro'));

    expect(day('22 de setembro')).toHaveAttribute('aria-pressed', 'true');
    expect(day('20 de setembro')).toHaveAttribute('aria-pressed', 'false');
  });

  it('opens on the page that holds the chosen day, and follows one chosen from outside', () => {
    function ChosenOutside() {
      const [value, setValue] = React.useState('2026-09-18');
      return (
        <>
          <button type="button" onClick={() => setValue('2026-10-04')}>
            fora
          </button>
          <DateStrip value={value} min="2026-09-18" today="2026-09-18" />
        </>
      );
    }
    render(<ChosenOutside />);

    fireEvent.click(button('fora'));

    expect(day('4 de outubro')).toHaveAttribute('aria-pressed', 'true');
    expect(day('2 de outubro')).toBeInTheDocument();
  });

  it('speaks English when asked, and takes the names of the levels', () => {
    render(
      <DateStrip
        locale="en"
        min="2026-12-28"
        today="2026-12-28"
        availability={{ '2026-12-28': 'many', '2026-12-29': 'few', '2026-12-30': 'none' }}
        availabilityLabels={{ many: 'Plenty of seats', none: 'Sold out' }}
      />,
    );

    expect(screen.getByRole('group', { name: 'Pick a day' })).toBeInTheDocument();
    expect(button('Monday, 28 December, Plenty of seats')).toHaveTextContent('Today');
    expect(button('Tuesday, 29 December, Few times free')).toBeInTheDocument();
    expect(button('Wednesday, 30 December, Sold out')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Dec 2026 and Jan 2027')).toBeInTheDocument();
  });

  it('has no axe violations, in the strip or in the month', async () => {
    const { container } = renderStrip({ availability: { '2026-09-19': 'many', '2026-09-20': 'none' }, closed: ['2026-09-21'] });
    expect(await axe(container)).toHaveNoViolations();

    fireEvent.click(button('Ver o mês'));
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('DateStrip: pages and limits', () => {
  it('turns pages up to the first and the last day, naming both months when a page crosses them', () => {
    const { onRangeChange } = renderStrip();
    expect(previous()).toBeDisabled();

    fireEvent.click(next());
    expect(onRangeChange).toHaveBeenLastCalledWith('2026-09-25', '2026-10-01');
    expect(screen.getByText('Setembro e outubro 2026')).toBeInTheDocument();

    fireEvent.click(next());
    expect(onRangeChange).toHaveBeenLastCalledWith('2026-10-02', '2026-10-05');
    expect(next()).toBeDisabled();

    fireEvent.click(previous());
    expect(day('25 de setembro')).toBeInTheDocument();
  });

  it('with no first day, starts today and can go back', () => {
    const { onRangeChange } = renderStrip({ value: null, min: undefined, max: undefined });
    expect(onRangeChange).toHaveBeenLastCalledWith('2026-09-18', '2026-09-24');
    expect(previous()).toBeEnabled();

    fireEvent.click(previous());

    expect(onRangeChange).toHaveBeenLastCalledWith('2026-09-11', '2026-09-17');
  });

  it('shows the nearest page for a chosen day outside the limits, and ignores a bound that is not a date', () => {
    renderStrip({ value: '2027-01-01', min: '2026-09-18' });
    expect(day('5 de outubro')).toBeInTheDocument();
    cleanup();

    renderStrip({ min: 'yesterday', max: '2026-13-45x' });
    expect(previous()).toBeEnabled();
    expect(next()).toBeEnabled();
  });

  it.each([
    [200, 4],
    [288, 5],
    [330, 6],
    [900, 7],
  ])('in %ipx shows %i days, and reports only those', (width, days) => {
    const spy = withWidth(width);
    const { container, onRangeChange } = renderStrip();

    expect(container.querySelectorAll('[data-date]')).toHaveLength(days);
    expect(onRangeChange).toHaveBeenCalledTimes(1);
    expect(onRangeChange).toHaveBeenLastCalledWith('2026-09-18', `2026-09-${17 + days}`);
    spy.mockRestore();
  });

  it('keeps the columns on a shorter last page', () => {
    const { container } = renderStrip({ max: '2026-09-20' });

    expect(container.querySelectorAll('[data-date]')).toHaveLength(3);
    expect(container.querySelector<HTMLElement>('.sereno-datestrip-days')!.style.gridTemplateColumns).toBe('repeat(7, minmax(0, 1fr))');
  });

  it('does not report again when the callback is written inline and sets state', () => {
    const calls = vi.fn();
    function Loads() {
      const [loaded, setLoaded] = React.useState(0);
      return (
        <>
          <span>{loaded} loads</span>
          <DateStrip
            min="2026-09-18"
            today="2026-09-18"
            onRangeChange={(from, to) => {
              calls(from, to);
              setLoaded((n) => n + 1);
            }}
          />
        </>
      );
    }
    render(<Loads />);

    expect(calls).toHaveBeenCalledTimes(1);
    expect(screen.getByText('1 loads')).toBeInTheDocument();
  });
});

describe('DateStrip: keyboard and touch', () => {
  it('has one tab stop: the chosen day, else the first that can be picked', () => {
    const { container } = renderStrip();
    expect(tabStops(container)).toEqual([day('18 de setembro')]);
    cleanup();

    const other = renderStrip({ value: null, closed: ['2026-09-18'] });
    expect(tabStops(other.container)).toEqual([day('19 de setembro')]);
  });

  it('moves day by day with the arrows, turning the page at its edge', () => {
    renderStrip();

    fireEvent.keyDown(day('18 de setembro'), { key: 'ArrowRight' });
    expect(day('19 de setembro')).toHaveFocus();
    fireEvent.keyDown(day('19 de setembro'), { key: 'End' });
    expect(day('24 de setembro')).toHaveFocus();
    fireEvent.keyDown(day('24 de setembro'), { key: 'ArrowRight' });
    expect(day('25 de setembro')).toHaveFocus();
    fireEvent.keyDown(day('25 de setembro'), { key: 'PageUp' });
    expect(day('18 de setembro')).toHaveFocus();
    fireEvent.keyDown(day('18 de setembro'), { key: 'ArrowLeft' });
    expect(day('18 de setembro')).toHaveFocus();
    fireEvent.keyDown(day('18 de setembro'), { key: 'PageDown' });
    expect(day('25 de setembro')).toHaveFocus();
    fireEvent.keyDown(day('25 de setembro'), { key: 'Home' });
    expect(day('25 de setembro')).toHaveFocus();
  });

  it('lets the arrows reach a day off, without picking it', () => {
    const { onChange } = renderStrip({ closed: ['2026-09-19'] });

    fireEvent.keyDown(day('18 de setembro'), { key: 'ArrowRight' });

    expect(day('19 de setembro')).toHaveFocus();
    fireEvent.click(day('19 de setembro'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('turns the page with a swipe, and not with a tap or a scroll', () => {
    const { container } = renderStrip();
    const row = () => container.querySelector('.sereno-datestrip-days')!;
    const swipe = (from: [number, number], to: [number, number]) => {
      fireEvent.touchStart(row(), { touches: [{ clientX: from[0], clientY: from[1] }] });
      fireEvent.touchEnd(row(), { changedTouches: [{ clientX: to[0], clientY: to[1] }] });
    };

    swipe([200, 0], [180, 0]);
    swipe([200, 0], [120, 200]);
    swipe([80, 0], [200, 0]); // there is nothing before the first day
    expect(day('18 de setembro')).toBeInTheDocument();

    swipe([200, 0], [80, 10]);
    expect(day('25 de setembro')).toBeInTheDocument();
    swipe([80, 0], [200, 0]);
    expect(day('18 de setembro')).toBeInTheDocument();
  });
});

describe('DateStrip: the month', () => {
  it('opens with the same limits, names and marks, and goes back on the day picked there', () => {
    const onChange = vi.fn();
    const onRangeChange = vi.fn();
    function Controlled() {
      const [value, setValue] = React.useState('2026-09-18');
      return (
        <DateStrip
          value={value}
          onChange={(date) => {
            onChange(date);
            setValue(date);
          }}
          min="2026-09-18"
          max="2026-10-05"
          today="2026-09-18"
          availability={{ '2026-09-28': 'many', '2026-09-23': 'none' }}
          closed={['2026-09-21']}
          onRangeChange={onRangeChange}
        />
      );
    }
    render(<Controlled />);

    fireEvent.click(button('Ver o mês'));

    expect(screen.getByText('Mês inteiro')).toBeInTheDocument();
    expect(onRangeChange).toHaveBeenLastCalledWith('2026-09-18', '2026-09-30');
    expect(queryDay('17 de setembro')).toHaveAttribute('aria-disabled', 'true');
    expect(day('23 de setembro')).toHaveAccessibleName('Quarta-feira, 23 de setembro, sem horários');
    expect(day('23 de setembro')).toHaveAttribute('aria-disabled', 'true');
    expect(day('21 de setembro')).toHaveTextContent('Fechado');
    expect(day('28 de setembro').querySelector('.sereno-day-mark')).toHaveAttribute('data-level', 'many');
    expect(day('18 de setembro')).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(day('28 de setembro'));

    expect(onChange).toHaveBeenCalledExactlyOnceWith('2026-09-28');
    expect(button('Ver o mês')).toBeInTheDocument();
    expect(day('28 de setembro')).toHaveFocus();
    expect(day('28 de setembro')).toHaveAttribute('aria-pressed', 'true');
    expect(day('28 de setembro')).toHaveAttribute('tabindex', '0');
    expect(onRangeChange).toHaveBeenLastCalledWith('2026-09-25', '2026-10-01');
  });

  it('reports the month turned to, and comes back to the same days when nothing is picked', () => {
    const { onRangeChange } = renderStrip();
    fireEvent.click(next());
    fireEvent.click(button('Ver o mês'));
    fireEvent.click(button('Próximo mês'));

    expect(onRangeChange).toHaveBeenLastCalledWith('2026-10-01', '2026-10-05');

    fireEvent.click(button('Voltar para os dias'));

    expect(day('25 de setembro')).toBeInTheDocument();
    expect(onRangeChange).toHaveBeenLastCalledWith('2026-09-25', '2026-10-01');
  });

  it('can start on the month, and be controlled', () => {
    const onViewChange = vi.fn();
    renderStrip({ defaultView: 'month', onViewChange });
    expect(screen.getByText('Mês inteiro')).toBeInTheDocument();
    fireEvent.click(button('Voltar para os dias'));
    expect(onViewChange).toHaveBeenLastCalledWith('strip');
    cleanup();

    renderStrip({ view: 'month', onViewChange });
    fireEvent.click(button('Voltar para os dias'));
    expect(screen.getByText('Mês inteiro')).toBeInTheDocument();
  });

  it('marks the day given as today, not the browser’s', () => {
    renderStrip({ defaultView: 'month', today: '2026-09-24' });

    expect(day('24 de setembro')).toHaveAttribute('aria-current', 'date');
  });
});

describe('CalendarLegend: the marks of a DateStrip', () => {
  it('draws the bar and the dot the strip draws', () => {
    const { container } = render(
      <CalendarLegend
        items={[
          { label: 'Many times free', availability: 'many' },
          { label: 'Few times free', availability: 'few' },
        ]}
      />,
    );

    expect([...container.querySelectorAll('.sereno-day-mark')].map((mark) => mark.getAttribute('data-level'))).toEqual(['many', 'few']);
    expect(screen.getByText('Many times free')).toBeInTheDocument();
  });
});
