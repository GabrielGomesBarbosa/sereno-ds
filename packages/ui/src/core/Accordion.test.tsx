import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Accordion, type AccordionProps } from './Accordion';

afterEach(cleanup);

const header = (name: string) => screen.getByRole('button', { name });
const isOpen = (name: string) => header(name).getAttribute('aria-expanded') === 'true';

function Faq(props: Partial<AccordionProps>) {
  return (
    <Accordion {...(props as AccordionProps)}>
      <Accordion.Item value="a" title="Payment">
        pay
      </Accordion.Item>
      <Accordion.Item value="b" title="Cancel">
        cancel
      </Accordion.Item>
      <Accordion.Item value="c" title="Hours">
        hours
      </Accordion.Item>
    </Accordion>
  );
}

describe('Accordion', () => {
  it('opens one section at a time, and closes the open one on a second press', () => {
    const onChange = vi.fn();
    render(<Faq onChange={onChange} />);
    fireEvent.click(header('Payment'));
    fireEvent.click(header('Cancel'));
    expect([isOpen('Payment'), isOpen('Cancel')]).toEqual([false, true]);
    fireEvent.click(header('Cancel'));
    expect(isOpen('Cancel')).toBe(false);
    expect(onChange.mock.calls).toEqual([['a'], ['b'], [null]]);
  });

  it('multiple keeps the others open and speaks in lists', () => {
    const onChange = vi.fn();
    render(<Faq multiple defaultValue={['a']} onChange={onChange} />);
    fireEvent.click(header('Cancel'));
    expect([isOpen('Payment'), isOpen('Cancel')]).toEqual([true, true]);
    fireEvent.click(header('Payment'));
    expect(onChange.mock.calls).toEqual([[['a', 'b']], [['b']]]);
  });

  it('controlled: only the value changes it, and null closes all', () => {
    const onChange = vi.fn();
    const { rerender } = render(<Faq value="a" onChange={onChange} />);
    fireEvent.click(header('Cancel'));
    expect(onChange).toHaveBeenCalledWith('b');
    expect([isOpen('Payment'), isOpen('Cancel')]).toEqual([true, false]);
    rerender(<Faq value={null} onChange={onChange} />);
    expect(isOpen('Payment')).toBe(false);
  });

  it('types onChange by the mode', () => {
    // A type check more than a test: `tsc` fails if the callback loses its type.
    const single: (string | null)[] = [];
    const many: string[][] = [];
    render(
      <>
        <Accordion onChange={(v) => single.push(v)}>{null}</Accordion>
        <Accordion multiple onChange={(v) => many.push(v)}>
          {null}
        </Accordion>
      </>,
    );
    expect([single, many]).toEqual([[], []]);
  });

  it('puts each header in a heading and ties it to a labelled region', () => {
    render(<Faq defaultValue="a" headingLevel={4} />);
    expect(screen.getByRole('heading', { level: 4, name: 'Payment' })).toContainElement(header('Payment'));
    const region = screen.getAllByRole('region')[0];
    expect(region).toHaveAccessibleName('Payment');
    expect(document.getElementById(header('Payment').getAttribute('aria-controls')!)).toContainElement(region);
  });

  it('names the header by title and meta, and describes it by the description', () => {
    render(
      <Accordion>
        <Accordion.Item value="a" title="Haircut" description="45 minutes" meta="R$ 60" icon={<svg />}>
          x
        </Accordion.Item>
      </Accordion>,
    );
    expect(header('Haircut R$ 60')).toHaveAccessibleDescription('45 minutes');
  });

  it('arrows, Home and End move between headers, skipping a disabled one', () => {
    render(
      <Accordion>
        <Accordion.Item value="a" title="One">
          1
        </Accordion.Item>
        <Accordion.Item value="b" title="Two" disabled>
          2
        </Accordion.Item>
        <Accordion.Item value="c" title="Three">
          3
        </Accordion.Item>
      </Accordion>,
    );
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
    header('One').focus();
    press('ArrowDown');
    expect(document.activeElement).toBe(header('Three'));
    press('ArrowDown');
    expect(document.activeElement).toBe(header('One'));
    press('ArrowUp');
    expect(document.activeElement).toBe(header('Three'));
    press('Home');
    expect(document.activeElement).toBe(header('One'));
    press('End');
    expect(document.activeElement).toBe(header('Three'));
  });

  it('a nested accordion keeps its arrows to itself, and leaves other keys and fields alone', () => {
    render(
      <Accordion defaultValue="a">
        <Accordion.Item value="a" title="Outer one">
          <input aria-label="Field" />
          <Accordion>
            <Accordion.Item value="x" title="Inner one">
              1
            </Accordion.Item>
            <Accordion.Item value="y" title="Inner two">
              2
            </Accordion.Item>
          </Accordion>
        </Accordion.Item>
        <Accordion.Item value="b" title="Outer two">
          2
        </Accordion.Item>
      </Accordion>,
    );
    header('Inner two').focus();
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(header('Inner one'));
    screen.getByLabelText('Field').focus();
    expect(fireEvent.keyDown(screen.getByLabelText('Field'), { key: 'ArrowDown' })).toBe(true);
    expect(document.activeElement).toBe(screen.getByLabelText('Field'));
  });

  it('calls the caller’s onKeyDown, which can take the key with preventDefault', () => {
    const onKeyDown = vi.fn((e: React.KeyboardEvent) => e.preventDefault());
    render(<Faq onKeyDown={onKeyDown} />);
    header('Payment').focus();
    fireEvent.keyDown(header('Payment'), { key: 'ArrowDown' });
    expect(onKeyDown).toHaveBeenCalled();
    expect(document.activeElement).toBe(header('Payment'));
  });

  it('an item outside the root says which root it needs', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() =>
      render(
        <Accordion.Item value="a" title="x">
          y
        </Accordion.Item>,
      ),
    ).toThrow('<Accordion.Item> must be rendered inside <Accordion>.');
    error.mockRestore();
  });
});
