import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Dialog } from '../feedback/Dialog';
import { OtpInput, type OtpInputProps } from './OtpInput';

afterEach(cleanup);

const digitLabel = (index: number, total: number) => `Dígito ${index} de ${total}`;
type Props = Partial<OtpInputProps>;

/** The field holding its value the way a form does. */
function Harness({ initial = '', onChange, ...props }: Props & { initial?: string }) {
  const [value, setValue] = React.useState(initial);
  return (
    <OtpInput
      label="Código"
      digitLabel={digitLabel}
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}
const fixed = (props: Props = {}) => <OtpInput label="Código" digitLabel={digitLabel} {...props} />;

const boxes = () => screen.getAllByRole('textbox') as HTMLInputElement[];
const values = () => boxes().map((box) => box.value).join('|');

describe('OtpInput', () => {
  it('is six boxes in a group named by the label, each named by its position', () => {
    render(<Harness />);
    expect(screen.getByRole('group', { name: 'Código' })).toBeInTheDocument();
    expect(boxes().map((box) => box.getAttribute('aria-label'))).toEqual([1, 2, 3, 4, 5, 6].map((n) => `Dígito ${n} de 6`));
  });

  it('asks for the numeric keyboard, and only the first box takes the code from the autofill', () => {
    render(<Harness />);
    for (const box of boxes()) expect(box).toHaveAttribute('inputmode', 'numeric');
    expect(boxes()[0]).toHaveAttribute('autocomplete', 'one-time-code');
    expect(boxes()[1]).toHaveAttribute('autocomplete', 'off');
  });

  it('keeps naming the group when the label is hidden', () => {
    render(fixed({ hideLabel: true }));
    expect(screen.queryByText('Código')).toBeNull();
    expect(screen.getByRole('group', { name: 'Código' })).toBeInTheDocument();
  });

  it.each([
    [0, 0],
    [3, 1],
    [2, 2],
    [6, 0],
  ])('with groupSize %i draws %i dashes, hidden from screen readers', (groupSize, dashes) => {
    render(fixed({ groupSize }));
    expect(screen.getByRole('group').querySelectorAll(':scope > span[aria-hidden="true"]')).toHaveLength(dashes);
    expect(boxes()).toHaveLength(6);
  });

  it('takes another length', () => {
    render(fixed({ length: 4, defaultValue: '123456' }));
    expect(values()).toBe('1|2|3|4');
  });

  it('typing fills a box and moves to the next, up to the last', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.click(boxes()[0]);
    await user.keyboard('123456');
    expect(values()).toBe('1|2|3|4|5|6');
    expect(onChange).toHaveBeenLastCalledWith('123456');
    expect(boxes()[5]).toHaveFocus();
  });

  it('works uncontrolled, and submits the code under `name`', async () => {
    const user = userEvent.setup();
    const { container } = render(fixed({ name: 'code' }));
    await user.click(boxes()[0]);
    await user.keyboard('42');
    expect(values()).toBe('4|2||||');
    expect(container.querySelector('input[type="hidden"][name="code"]')).toHaveValue('42');
  });

  it('ignores anything that is not a digit, over a filled box too', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(boxes()[0]);
    await user.keyboard('a1-b2 c');
    expect(values()).toBe('1|2||||');
    await user.click(boxes()[0]);
    await user.keyboard('x');
    expect(values()).toBe('1|2||||');
  });

  it('spreads a pasted code, without its spaces, and never goes past the length', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.click(boxes()[0]);
    await user.paste('123 456-78');
    expect(values()).toBe('1|2|3|4|5|6');
    expect(onChange).toHaveBeenLastCalledWith('123456');
  });

  it('a whole code pasted into a later box replaces from the first one', async () => {
    const user = userEvent.setup();
    render(<Harness initial="999999" />);
    await user.click(boxes()[3]);
    await user.paste('123456');
    expect(values()).toBe('1|2|3|4|5|6');
  });

  it('a part of a code is pasted from the box it lands in', async () => {
    const user = userEvent.setup();
    render(<Harness initial="123456" />);
    await user.click(boxes()[2]);
    await user.paste('78');
    expect(values()).toBe('1|2|7|8|5|6');
    expect(boxes()[4]).toHaveFocus();
  });

  it("spreads a phone's autofill, which puts the whole code in the first box", () => {
    render(<Harness />);
    fireEvent.change(boxes()[0], { target: { value: '654321' } });
    expect(values()).toBe('6|5|4|3|2|1');
  });

  it('Backspace on an empty box goes back and clears the digit there', async () => {
    const user = userEvent.setup();
    render(<Harness initial="12" />);
    await user.click(boxes()[2]);
    await user.keyboard('{Backspace}');
    expect(values()).toBe('1|||||');
    expect(boxes()[1]).toHaveFocus();
  });

  it('Backspace on a filled box clears it and the later digits close the gap', async () => {
    const user = userEvent.setup();
    render(<Harness initial="1234" />);
    await user.click(boxes()[1]);
    await user.keyboard('{Backspace}');
    expect(values()).toBe('1|3|4|||');
  });

  it('typing over a filled box replaces its digit', async () => {
    const user = userEvent.setup();
    render(<Harness initial="123456" />);
    await user.click(boxes()[2]);
    await user.keyboard('9');
    expect(values()).toBe('1|2|9|4|5|6');
  });

  it('takes the new digit when it was typed beside the old one', () => {
    render(<Harness initial="12" />);
    fireEvent.change(boxes()[1], { target: { value: '27' } });
    expect(values()).toBe('1|7||||');
  });

  it('typing past the end of the code writes at the end, never leaving a gap', async () => {
    const user = userEvent.setup();
    render(<Harness initial="12" />);
    await user.click(boxes()[5]);
    await user.keyboard('7');
    expect(values()).toBe('1|2|7|||');
    expect(boxes()[3]).toHaveFocus();
  });

  it('moves with the arrows', async () => {
    const user = userEvent.setup();
    render(<Harness initial="123" />);
    await user.click(boxes()[1]);
    await user.keyboard('{ArrowRight}');
    expect(boxes()[2]).toHaveFocus();
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(boxes()[0]).toHaveFocus();
  });

  it('marks every box invalid and described by the error, or by the hint', () => {
    const { rerender } = render(fixed({ hint: 'Enviado por e-mail' }));
    for (const box of boxes()) expect(box).toHaveAccessibleDescription('Enviado por e-mail');
    rerender(fixed({ hint: 'Enviado por e-mail', error: 'Código errado' }));
    for (const box of boxes()) {
      expect(box).toHaveAttribute('aria-invalid', 'true');
      expect(box).toHaveAccessibleDescription('Código errado');
    }
  });

  it('says it is required on the boxes, with the asterisk kept from screen readers', () => {
    render(fixed({ required: true }));
    for (const box of boxes()) expect(box).toHaveAttribute('aria-required', 'true');
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
  });

  it('forwards the ref to the first box, and blurs only when the focus leaves the field', async () => {
    const user = userEvent.setup();
    const ref = React.createRef<HTMLInputElement>();
    const onBlur = vi.fn();
    render(
      <>
        <OtpInput ref={ref} label="Código" digitLabel={digitLabel} onBlur={onBlur} />
        <button type="button">Fora</button>
      </>,
    );
    expect(ref.current).toBe(boxes()[0]);
    await user.click(boxes()[0]);
    await user.keyboard('1');
    expect(onBlur).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Fora' }));
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('goes back to the first box when a code that had digits is emptied from outside', async () => {
    const user = userEvent.setup();
    const { rerender } = render(fixed({ value: '123456' }));
    await user.click(boxes()[4]);
    rerender(fixed({ value: '' }));
    expect(values()).toBe('|||||');
    expect(boxes()[0]).toHaveFocus();
  });

  it('waits until it is enabled again to take the focus back', () => {
    const { rerender } = render(fixed({ value: '123456' }));
    rerender(fixed({ value: '123456', disabled: true }));
    rerender(fixed({ value: '', disabled: true }));
    expect(boxes()[0]).not.toHaveFocus();
    rerender(fixed({ value: '' }));
    expect(boxes()[0]).toHaveFocus();
  });

  it('does not take the focus just by appearing empty', async () => {
    render(fixed());
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(document.body).toHaveFocus();
  });

  it('with autoFocus starts on the first empty box', async () => {
    render(fixed({ value: '12', autoFocus: true }));
    await vi.waitFor(() => expect(boxes()[2]).toHaveFocus());
  });

  it('with autoFocus keeps the focus inside a Dialog that opens with it', async () => {
    function Opens() {
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Entrar
          </button>
          <Dialog open={open} onClose={() => setOpen(false)}>
            <Dialog.Body>
              <OtpInput label="Código" digitLabel={digitLabel} autoFocus />
            </Dialog.Body>
          </Dialog>
        </>
      );
    }
    const user = userEvent.setup();
    render(<Opens />);
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await vi.waitFor(() => expect(boxes()[0]).toHaveFocus());
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Entrar' }), 'closing gives the focus back').toHaveFocus();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(fixed({ groupSize: 3, required: true, hint: 'Enviado por e-mail' }));
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('OtpInput: onComplete', () => {
  it('fires once, with the whole code, when the last digit is typed', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<Harness onComplete={onComplete} />);
    await user.click(boxes()[0]);
    await user.keyboard('12345');
    expect(onComplete).not.toHaveBeenCalled();
    await user.keyboard('6');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('123456');
  });

  it('fires for a pasted and for an autofilled code', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<Harness onComplete={onComplete} />);
    await user.click(boxes()[0]);
    await user.paste('654321');
    expect(onComplete).toHaveBeenLastCalledWith('654321');
    fireEvent.change(boxes()[0], { target: { value: '111222' } });
    expect(onComplete).toHaveBeenLastCalledWith('111222');
  });

  it('does not fire for a partial code', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<Harness onComplete={onComplete} />);
    await user.click(boxes()[0]);
    await user.paste('123');
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('does not fire for a value set from outside, nor for a keystroke that changes nothing', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const { rerender } = render(fixed({ value: '', onComplete }));
    rerender(fixed({ value: '123456', onComplete }));
    await user.click(boxes()[5]);
    await user.keyboard('6');
    expect(onComplete).not.toHaveBeenCalled();
  });
});

describe('OtpInput sizes', () => {
  it('draws boxes of the control height of its size, xl by default', () => {
    const box = (size?: 'sm' | 'md' | 'lg' | 'xl') => {
      const view = render(<OtpInput label="Código" digitLabel={(i) => `Dígito ${i}`} size={size} />);
      const frame = view.container.querySelector('input')!.parentElement!;
      const read = [frame.style.width, frame.style.height];
      view.unmount();
      return read;
    };
    for (const [size, token] of [[undefined, 'xl'], ['sm', 'sm'], ['md', 'md'], ['lg', 'lg']] as const) {
      expect(box(size)).toEqual([`var(--control-height-${token})`, `var(--control-height-${token})`]);
    }
  });
});

