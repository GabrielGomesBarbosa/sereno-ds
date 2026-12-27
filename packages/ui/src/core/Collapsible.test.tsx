import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Collapsible } from './Collapsible';
import { Dialog } from '../feedback/Dialog';

afterEach(cleanup);

const trigger = () => screen.getByRole('button', { name: 'SendGrid' });
/** Closed content stays in the document, marked: the stylesheet hides it by this mark. */
const collapsed = (text: string) => screen.getByText(text).closest('[data-sereno-collapsed]') !== null;

function Basic(props: Omit<React.ComponentProps<typeof Collapsible>, 'children'>) {
  return (
    <Collapsible {...props}>
      <Collapsible.Trigger>SendGrid</Collapsible.Trigger>
      <Collapsible.Content>the form</Collapsible.Content>
    </Collapsible>
  );
}

describe('Collapsible', () => {
  it('starts closed, with the trigger tied to the content', () => {
    render(<Basic />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).toHaveAttribute('type', 'button');
    const region = document.getElementById(trigger().getAttribute('aria-controls')!);
    expect(region).toContainElement(screen.getByText('the form'));
    expect(collapsed('the form')).toBe(true);
  });

  it('opens and closes on its own when uncontrolled, and says so', () => {
    const onOpenChange = vi.fn();
    render(<Basic onOpenChange={onOpenChange} />);
    fireEvent.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(collapsed('the form')).toBe(false);
    fireEvent.click(trigger());
    expect(collapsed('the form')).toBe(true);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('defaultOpen starts open', () => {
    render(<Basic defaultOpen />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
  });

  it('controlled: only the prop changes it', () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<Basic open={false} onOpenChange={onOpenChange} />);
    fireEvent.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    rerender(<Basic open onOpenChange={onOpenChange} />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
  });

  it('keeps what was typed while closed', () => {
    render(
      <Collapsible defaultOpen>
        <Collapsible.Trigger>SendGrid</Collapsible.Trigger>
        <Collapsible.Content>
          <input aria-label="Sender" />
        </Collapsible.Content>
      </Collapsible>,
    );
    fireEvent.change(screen.getByLabelText('Sender'), { target: { value: 'me@example.com' } });
    fireEvent.click(trigger());
    fireEvent.click(trigger());
    expect(screen.getByLabelText('Sender')).toHaveValue('me@example.com');
  });

  it('a disabled one cannot be pressed', () => {
    const onOpenChange = vi.fn();
    render(<Basic disabled onOpenChange={onOpenChange} />);
    expect(trigger()).toBeDisabled();
    fireEvent.click(trigger());
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('calls the caller’s onClick, which can stop the toggle with preventDefault', () => {
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    render(
      <Collapsible>
        <Collapsible.Trigger onClick={onClick}>SendGrid</Collapsible.Trigger>
      </Collapsible>,
    );
    fireEvent.click(trigger());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('headingLevel wraps the button in that heading', () => {
    render(
      <Collapsible>
        <Collapsible.Trigger headingLevel={2}>SendGrid</Collapsible.Trigger>
      </Collapsible>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'SendGrid' })).toContainElement(trigger());
  });

  it('asChild turns the child into the trigger, keeping what it already does', () => {
    const own = vi.fn();
    render(
      <Collapsible>
        <Collapsible.Trigger asChild>
          <button type="button" className="mine" onClick={own}>
            SendGrid
          </button>
        </Collapsible.Trigger>
        <Collapsible.Content>the form</Collapsible.Content>
      </Collapsible>,
    );
    expect(trigger()).toHaveClass('mine');
    expect(trigger()).not.toHaveClass('sereno-collapsible-trigger');
    expect(trigger()).toHaveAttribute('aria-controls');
    fireEvent.click(trigger());
    expect(own).toHaveBeenCalledTimes(1);
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
  });

  it('asChild: a plain button does not submit the form around it', () => {
    const submit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <form onSubmit={submit}>
        <Collapsible>
          <Collapsible.Trigger asChild>
            <button>SendGrid</button>
          </Collapsible.Trigger>
        </Collapsible>
      </form>,
    );
    fireEvent.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(submit).not.toHaveBeenCalled();
  });

  it('asChild: a disabled root disables the child', () => {
    render(
      <Collapsible disabled>
        <Collapsible.Trigger asChild>
          <button type="button">SendGrid</button>
        </Collapsible.Trigger>
      </Collapsible>,
    );
    expect(trigger()).toBeDisabled();
  });

  it('a part outside the root says which root it needs', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Collapsible.Trigger>x</Collapsible.Trigger>)).toThrow('<Collapsible.Trigger> must be rendered inside <Collapsible>.');
    error.mockRestore();
  });

  it('the focus trap of a Dialog leaves closed content out', () => {
    render(
      <Dialog open onClose={() => {}}>
        <Dialog.Body>
          <button type="button">first</button>
          <Collapsible>
            <Collapsible.Trigger>SendGrid</Collapsible.Trigger>
            <Collapsible.Content>
              <input aria-label="Hidden field" />
            </Collapsible.Content>
          </Collapsible>
        </Dialog.Body>
      </Dialog>,
    );
    // Tab from the last thing that can be reached, the trigger, goes back to the start: the hidden field is not after it.
    trigger().focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'first' }));
    // Shift+Tab from the start goes to the trigger, not to the hidden field.
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(trigger());
  });
});
