import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { axe } from 'jest-axe';
import { ColorPicker } from './ColorPicker';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete (window as unknown as { EyeDropper?: unknown }).EyeDropper;
});

const box = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Brand' });
const trigger = () => screen.getByRole('button', { name: 'Pick a color: Brand' });
const open = () => {
  fireEvent.click(trigger());
  return screen.getByRole('dialog', { name: 'Brand' });
};
const area = () => screen.getByRole('slider', { name: 'Saturation and brightness' });
const hue = () => screen.getByRole<HTMLInputElement>('slider', { name: 'Hue' });

const picker = (props: React.ComponentProps<typeof ColorPicker> = {}) => <ColorPicker label="Brand" locale="en" {...props} />;

describe('ColorPicker: the text box', () => {
  it('shows the value as it was written, and emits what is typed as #rrggbb in lower case', () => {
    const onChange = vi.fn();
    render(picker({ defaultValue: '#4a55b4', onChange }));
    expect(box().value).toBe('#4a55b4');
    fireEvent.change(box(), { target: { value: '0D9488' } });
    expect(onChange).toHaveBeenLastCalledWith('#0d9488');
    fireEvent.blur(box());
    expect(box().value).toBe('#0d9488');
  });

  it('keeps the written case of a controlled value', () => {
    render(picker({ value: '#4A55B4' }));
    expect(box().value).toBe('#4A55B4');
  });

  it('says a half typed colour is wrong, emits nothing, and goes back to the value on leaving', () => {
    const onChange = vi.fn();
    render(picker({ defaultValue: '#4a55b4', onChange }));
    fireEvent.change(box(), { target: { value: '#0d94' } });
    expect(box()).toHaveAttribute('aria-invalid', 'true');
    expect(box()).toHaveAccessibleDescription('Use 6 hex digits, such as #0d9488');
    fireEvent.blur(box());
    expect(box().value).toBe('#4a55b4');
    expect(box()).not.toHaveAttribute('aria-invalid');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('reads three digits only on Enter or on leaving, not while they may become six', () => {
    const onChange = vi.fn();
    render(picker({ defaultValue: '#4a55b4', onChange }));
    fireEvent.change(box(), { target: { value: '#0d9' } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(box(), { key: 'Enter' });
    expect(onChange).toHaveBeenLastCalledWith('#00dd99');
  });

  it('an emptied box is no colour, once it is left', () => {
    const onChange = vi.fn();
    render(picker({ defaultValue: '#4a55b4', onChange }));
    fireEvent.change(box(), { target: { value: '' } });
    expect(box()).not.toHaveAttribute('aria-invalid');
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.blur(box());
    expect(onChange).toHaveBeenLastCalledWith('');
    expect(box().value).toBe('');
  });

  it('calls the caller onBlur, hands the ref to the text box and gives it the name', () => {
    const onBlur = vi.fn();
    const ref = React.createRef<HTMLInputElement>();
    render(<ColorPicker ref={ref} label="Brand" locale="en" name="brand" onBlur={onBlur} />);
    expect(ref.current).toBe(box());
    expect(box()).toHaveAttribute('name', 'brand');
    fireEvent.blur(box());
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('a refused change leaves the value on screen', () => {
    const onChange = vi.fn();
    render(picker({ value: '#4a55b4', onChange }));
    open();
    fireEvent.keyDown(area(), { key: 'ArrowDown', shiftKey: true });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(box().value).toBe('#4a55b4');
  });
});

describe('ColorPicker: the popover', () => {
  it('opens from the swatch button with the focus on the area, and Escape gives it back', () => {
    render(picker({ defaultValue: '#4a55b4' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    open();
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(area()).toHaveFocus();
    fireEvent.keyDown(area(), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it('closes on a press outside, not on one inside', () => {
    render(picker());
    const popover = open();
    fireEvent.pointerDown(popover);
    expect(screen.queryByRole('dialog')).not.toBeNull();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('inside a position: fixed container it is portalled to <body>, and Tab walks field, popover and on', () => {
    const { container } = render(<div style={{ position: 'fixed' }}>{picker({ defaultValue: '#4a55b4' })}</div>);
    const popover = open();
    expect(container.contains(popover)).toBe(false);
    trigger().focus();
    expect(fireEvent.keyDown(trigger(), { key: 'Tab' }), 'taken over').toBe(false);
    expect(area()).toHaveFocus();
    expect(fireEvent.keyDown(area(), { key: 'Tab', shiftKey: true })).toBe(false);
    expect(trigger()).toHaveFocus();
    const last = within(popover).getByRole('textbox', { name: 'Hex value' }); // no eye dropper, no swatches: the value box ends it
    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it.each([
    ['under the field when there is room', 100, '46px'],
    ['above it when it only fits there', 500, '-346px'],
    ['over it, inside the window, when it fits neither way', 300, '-48px'],
  ] as const)('opens %s', (_, fieldTop, top) => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(340);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top: fieldTop, bottom: fieldTop + 40, left: 0, right: 260 } as DOMRect);
    render(picker());
    expect(open().style.top, 'from the top of the field').toBe(top);
  });

  it('has no accessibility violations open, with swatches', async () => {
    const { container } = render(picker({ defaultValue: '#4a55b4', swatches: [{ value: '#0d9488', label: 'Teal' }] }));
    open();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('ColorPicker: the area and the hue', () => {
  it('the arrows move saturation and brightness, ten times as far with Shift', () => {
    const onChange = vi.fn();
    render(picker({ defaultValue: '#ff0000', onChange }));
    open();
    expect(area()).toHaveAttribute('aria-valuetext', 'Saturation 100%, brightness 100%');
    fireEvent.keyDown(area(), { key: 'ArrowLeft' });
    expect(area()).toHaveAttribute('aria-valuetext', 'Saturation 99%, brightness 100%');
    fireEvent.keyDown(area(), { key: 'ArrowDown', shiftKey: true });
    expect(area()).toHaveAttribute('aria-valuetext', 'Saturation 99%, brightness 90%');
    expect(box().value).toBe(onChange.mock.lastCall![0]);
    fireEvent.keyDown(area(), { key: 'Home' });
    expect(box().value).toBe('#e6e6e6');
    expect(fireEvent.keyDown(area(), { key: 'End' }), 'the page does not scroll').toBe(false);
  });

  it('a press on the area picks the point under it', () => {
    const onChange = vi.fn();
    render(picker({ defaultValue: '#ff0000', onChange }));
    open();
    const surface = area().parentElement!;
    vi.spyOn(surface, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 200, height: 100 } as DOMRect);
    // jsdom has no PointerEvent, so `fireEvent.pointerDown` would carry no button and no coordinates: a mouse event of that type does.
    const press = (clientX: number, clientY: number) => fireEvent(surface, new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX, clientY }));
    press(100, 50);
    expect(onChange).toHaveBeenLastCalledWith('#804040');
    press(-50, 500); // out of the box: clamped
    expect(onChange).toHaveBeenLastCalledWith('#000000');
    expect(hue().value, 'black keeps the hue').toBe('0');
  });

  it('the hue slider turns the colour', () => {
    const onChange = vi.fn();
    render(picker({ defaultValue: '#ff0000', onChange }));
    open();
    fireEvent.change(hue(), { target: { value: '240' } });
    expect(onChange).toHaveBeenLastCalledWith('#0000ff');
    expect(hue()).toHaveAttribute('aria-valuetext', '240°');
  });

  it('keeps the hue through a grey, so the area and the slider do not jump', () => {
    render(picker({ defaultValue: '#0000ff' }));
    open();
    fireEvent.keyDown(area(), { key: 'Home' }); // saturation 0: white
    expect(box().value).toBe('#ffffff');
    expect(hue().value).toBe('240');
    fireEvent.keyDown(area(), { key: 'End' });
    expect(box().value).toBe('#0000ff');
  });

  it('follows a value set from outside', () => {
    const { rerender } = render(picker({ value: '#ff0000' }));
    open();
    rerender(picker({ value: '#00ff00' }));
    expect(hue().value).toBe('120');
    expect(box().value).toBe('#00ff00');
  });
});

describe('ColorPicker: swatches and eye dropper', () => {
  it('a swatch picks its colour and says it is the one', () => {
    const onChange = vi.fn();
    render(picker({ defaultValue: '#4a55b4', onChange, swatches: [{ value: '#0D9488', label: 'Teal' }, '#f00', 'not a colour'] }));
    const group = within(open()).getByRole('group', { name: 'Swatches' });
    expect(within(group).getAllByRole('button')).toHaveLength(2);
    fireEvent.click(within(group).getByRole('button', { name: 'Teal' }));
    expect(onChange).toHaveBeenLastCalledWith('#0d9488');
    expect(within(group).getByRole('button', { name: 'Teal' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(within(group).getByRole('button', { name: '#f00' }));
    expect(box().value).toBe('#ff0000');
  });

  it('has no eye dropper where the browser has none', () => {
    render(picker());
    open();
    expect(screen.queryByRole('button', { name: 'Pick a color from the screen' })).toBeNull();
  });

  it('takes the colour of the eye dropper, and nothing when it is given up', async () => {
    const open_ = vi.fn<() => Promise<{ sRGBHex: string }>>().mockResolvedValueOnce({ sRGBHex: '#ABCDEF' }).mockRejectedValueOnce(new Error('AbortError'));
    (window as unknown as { EyeDropper: unknown }).EyeDropper = class {
      open = open_;
    };
    const onChange = vi.fn();
    render(picker({ defaultValue: '#4a55b4', onChange }));
    open();
    const dropper = screen.getByRole('button', { name: 'Pick a color from the screen' });
    fireEvent.click(dropper);
    await vi.waitFor(() => expect(box().value).toBe('#abcdef'));
    fireEvent.click(dropper);
    await vi.waitFor(() => expect(open_).toHaveBeenCalledTimes(2));
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe('ColorPicker: inline, disabled and the texts', () => {
  it('inline draws the picker under the label, with the text box and no popover', async () => {
    const { container } = render(picker({ inline: true, defaultValue: '#4a55b4' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('button', { name: /Pick a color/ })).toBeNull();
    expect(area()).not.toHaveFocus();
    fireEvent.keyDown(area(), { key: 'End' });
    expect(box().value).not.toBe('#4a55b4');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('disabled: nothing opens, moves or takes the focus', () => {
    const onChange = vi.fn();
    const { rerender } = render(picker({ disabled: true, onChange }));
    expect(box()).toBeDisabled();
    expect(trigger()).toBeDisabled();
    rerender(picker({ disabled: true, inline: true, onChange }));
    expect(area()).toHaveAttribute('tabindex', '-1');
    expect(hue()).toBeDisabled();
    fireEvent.keyDown(area(), { key: 'End' });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('speaks Portuguese unless told otherwise', () => {
    render(<ColorPicker label="Cor" />);
    fireEvent.click(screen.getByRole('button', { name: 'Escolher cor: Cor' }));
    expect(screen.getByRole('slider', { name: 'Saturação e brilho' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Matiz' })).toBeInTheDocument();
  });

  it('without a label the text box still has a name', () => {
    render(<ColorPicker locale="en" />);
    expect(screen.getByRole('textbox', { name: 'Color' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pick a color' })).toBeInTheDocument();
  });
});

/** The boxes of the panel, apart from the text box of the field. */
const inPanel = (name: string) => within(screen.getByRole('dialog', { name: 'Brand' })).getByRole<HTMLInputElement>('textbox', { name });
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const type = (el: HTMLElement, value: string) => fireEvent.change(el, { target: { value } });

describe('ColorPicker: formats', () => {
  it('writes the value in HEX, RGB or HSL, and always emits hex', () => {
    const onChange = vi.fn();
    render(picker({ defaultValue: '#4a55b4', onChange }));
    open();
    expect(inPanel('Hex value').value).toBe('#4a55b4');
    press('RGB');
    expect(inPanel('RGB value').value).toBe('74, 85, 180');
    type(inPanel('RGB value'), '13, 148, 136');
    expect(onChange).toHaveBeenLastCalledWith('#0d9488');
    press('HSL');
    expect(inPanel('HSL value').value).toBe('175, 84%, 32%');
    type(inPanel('HSL value'), '0, 100%, 50%');
    expect(onChange).toHaveBeenLastCalledWith('#ff0000');
    expect(box().value).toBe('#ff0000');
  });

  it('reads a pasted rgb() or #hex whatever the format, and drops nonsense on leaving', () => {
    const onChange = vi.fn();
    render(picker({ defaultValue: '#4a55b4', onChange }));
    open();
    type(inPanel('Hex value'), 'rgb(255, 255, 0)');
    expect(onChange).toHaveBeenLastCalledWith('#ffff00');
    fireEvent.blur(inPanel('Hex value'));
    type(inPanel('Hex value'), '300, 0, 0');
    expect(inPanel('Hex value')).toHaveAttribute('aria-invalid', 'true');
    fireEvent.blur(inPanel('Hex value'));
    expect(inPanel('Hex value').value).toBe('#ffff00');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('inline, the value box is the form control in the chosen format, and `name` submits the hex', () => {
    const { container } = render(picker({ inline: true, defaultValue: '#4a55b4', name: 'brand', hint: 'Pick one' }));
    press('RGB');
    expect(box().value).toBe('74, 85, 180');
    expect(box()).toHaveAccessibleDescription('Pick one');
    type(box(), '1, 2, 3');
    expect(container.querySelector('input[type="hidden"][name="brand"]')).toHaveValue('#010203');
  });
});

describe('ColorPicker: opacity', () => {
  it('is off unless asked for: no slider, and eight digits are wrong', () => {
    render(picker({ defaultValue: '#4a55b4' }));
    open();
    expect(screen.queryByRole('slider', { name: 'Opacity' })).toBeNull();
    type(box(), '#4a55b480');
    expect(box()).toHaveAttribute('aria-invalid', 'true');
  });

  it('emits eight digits for a colour that is not opaque, and six once it is again', () => {
    const onChange = vi.fn();
    render(picker({ alpha: true, defaultValue: '#4a55b4', onChange }));
    open();
    fireEvent.change(screen.getByRole('slider', { name: 'Opacity' }), { target: { value: '50' } });
    expect(onChange).toHaveBeenLastCalledWith('#4a55b480');
    expect(inPanel('Opacity').value).toBe('50%');
    expect(inPanel('Hex value').value, 'the opacity is in its own box').toBe('#4a55b4');
    type(inPanel('Hex value'), '#ff0000');
    expect(onChange, 'the opacity stays').toHaveBeenLastCalledWith('#ff000080');
    type(inPanel('Opacity'), '100');
    expect(onChange).toHaveBeenLastCalledWith('#ff0000');
    fireEvent.keyDown(inPanel('Opacity'), { key: 'ArrowDown', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith('#ff0000e6');
  });

  it('reads eight digits from outside and from the field', () => {
    const onChange = vi.fn();
    render(picker({ alpha: true, defaultValue: '#4a55b480', onChange }));
    expect(box().value).toBe('#4a55b480');
    type(box(), '#00000040');
    expect(onChange).toHaveBeenLastCalledWith('#00000040');
    open();
    expect(inPanel('Opacity').value).toBe('25%');
  });
});

const LINE = 'linear-gradient(135deg, #ff0000 0%, #0000ff 100%)';
const toGradient = () => fireEvent.click(screen.getByRole('tab', { name: 'Gradient' }));
const angle = () => screen.getByRole('slider', { name: 'Angle' });
const stopThumb = (n: number) => screen.getByRole('slider', { name: `Position of stop ${n}` });

describe('ColorPicker: gradients', () => {
  it('has no tabs unless asked for, and a gradient is then not a value it holds', () => {
    render(picker({ value: LINE }));
    open();
    expect(screen.queryByRole('tab')).toBeNull();
    expect(box().value).toBe('');
  });

  it('starts from the colour there is, and gives it back on the Solid tab', () => {
    const onChange = vi.fn();
    render(picker({ gradient: true, defaultValue: '#ff0000', onChange }));
    open();
    toGradient();
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(135deg, #ff0000 0%, #800000 100%)');
    press('Reverse the stops');
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(135deg, #800000 0%, #ff0000 100%)');
    fireEvent.click(screen.getByRole('tab', { name: 'Solid' }));
    expect(onChange, 'the first stop').toHaveBeenLastCalledWith('#800000');
    toGradient();
    expect(onChange, 'the gradient that was there').toHaveBeenLastCalledWith('linear-gradient(135deg, #800000 0%, #ff0000 100%)');
  });

  it('turns with the arrows or a typed angle, and changes type', () => {
    const onChange = vi.fn();
    render(picker({ gradient: true, defaultValue: LINE, onChange }));
    open();
    fireEvent.keyDown(angle(), { key: 'ArrowRight', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(150deg, #ff0000 0%, #0000ff 100%)');
    type(inPanel('Angle'), '360');
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(0deg, #ff0000 0%, #0000ff 100%)');
    press('Angular');
    expect(onChange).toHaveBeenLastCalledWith('conic-gradient(from 0deg, #ff0000 0%, #0000ff 100%)');
    press('Radial');
    expect(onChange).toHaveBeenLastCalledWith('radial-gradient(circle, #ff0000 0%, #0000ff 100%)');
    expect(screen.queryByRole('slider', { name: 'Angle' })).toBeNull();
  });

  it('turns a conic one towards a press on the preview', () => {
    const onChange = vi.fn();
    render(picker({ gradient: true, defaultValue: 'conic-gradient(from 0deg, #ff0000 0%, #0000ff 100%)', onChange }));
    open();
    const preview = angle().parentElement!;
    vi.spyOn(preview, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 200, height: 200 } as DOMRect);
    fireEvent(preview, new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 200, clientY: 100 }));
    expect(onChange).toHaveBeenLastCalledWith('conic-gradient(from 90deg, #ff0000 0%, #0000ff 100%)');
  });

  /** A preview of 200 × 200 with one of its two points held and taken to (x, y). jsdom has no layout nor pointer capture. */
  function dragTo(point: 'first' | 'last', x: number, y: number) {
    const preview = angle().parentElement!;
    vi.spyOn(preview, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 200, height: 200 } as DOMRect);
    const thumb = preview.querySelector<HTMLElement>(`[data-end="${point}"]`)!;
    Object.assign(thumb, { setPointerCapture: () => {}, hasPointerCapture: () => true });
    fireEvent(thumb, new MouseEvent('pointerdown', { bubbles: true, button: 0 }));
    fireEvent(thumb, new MouseEvent('pointermove', { bubbles: true, clientX: x, clientY: y }));
  }
  const at = (point: 'first' | 'last') => {
    const { left, top } = angle().parentElement!.querySelector<HTMLElement>(`[data-end="${point}"]`)!.style;
    return [parseFloat(left), parseFloat(top)];
  };
  const positions = () => [stopThumb(1), stopThumb(2)].map((thumb) => thumb.getAttribute('aria-valuenow'));

  it('drags one point of the preview while the other stays, and reads the angle and the CSS from the two', () => {
    const onChange = vi.fn();
    render(picker({ gradient: true, defaultValue: LINE, onChange }));
    open();
    expect([at('first'), at('last')], 'two corners').toEqual([[0, 0], [100, 100]]);
    dragTo('last', 200, 100);
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(117deg, #ff0000 0%, #0000ff 83.12%)');
    expect([at('first'), at('last')]).toEqual([[0, 0], [100, 50]]);
    dragTo('first', 100, 100);
    expect([at('first'), at('last')]).toEqual([[50, 50], [100, 50]]);
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(90deg, #ff0000 50%, #0000ff 100%)');
    expect(positions(), 'the bar counts along the line between the points').toEqual(['0', '100']);
  });

  it('reaches the corners and the edges, and keeps the two points apart', () => {
    const onChange = vi.fn();
    render(picker({ gradient: true, defaultValue: LINE, onChange }));
    open();
    dragTo('last', 500, -40);
    expect(at('last'), 'the top right corner, from outside it').toEqual([100, 0]);
    dragTo('last', 196, 120);
    expect(at('last'), 'almost on the edge is on it').toEqual([100, 60]);
    onChange.mockClear();
    dragTo('last', 2, 2);
    expect(onChange, 'on top of the other').not.toHaveBeenCalled();
  });

  it('moves the point of a stop that is not at an end of the line, and goes back to the CSS line for a typed angle', () => {
    const onChange = vi.fn();
    render(picker({ gradient: true, defaultValue: LINE, onChange }));
    open();
    fireEvent.keyDown(stopThumb(1), { key: 'ArrowRight', shiftKey: true });
    fireEvent.keyDown(stopThumb(1), { key: 'ArrowRight', shiftKey: true });
    expect(at('first')).toEqual([20, 20]);
    dragTo('first', 0, 200);
    expect(at('first')).toEqual([0, 100]);
    expect(at('last')).toEqual([100, 100]);
    expect(positions()).toEqual(['20', '100']);
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(90deg, #ff0000 0%, #0000ff 100%)');
    type(inPanel('Angle'), '180');
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(180deg, #ff0000 20%, #0000ff 100%)');
  });

  it('shows the position of each stop, which follows the thumbs and can be typed', () => {
    const onChange = vi.fn();
    render(picker({ gradient: true, defaultValue: LINE, onChange }));
    open();
    const values = () => [1, 2].map((n) => inPanel(`Position of stop ${n}`).value);
    expect(values()).toEqual(['0%', '100%']);
    fireEvent.keyDown(stopThumb(1), { key: 'ArrowRight', shiftKey: true });
    expect(values()).toEqual(['10%', '100%']);
    type(inPanel('Position of stop 2'), '80');
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(135deg, #ff0000 10%, #0000ff 80%)');
    expect(values(), 'the box keeps what was typed').toEqual(['10%', '80']);
    expect(stopThumb(2)).toHaveAttribute('aria-valuenow', '80');
  });

  it('keeps the rows where they are while a position is typed, and sorts them when it is left', () => {
    render(picker({ gradient: true, defaultValue: 'linear-gradient(135deg, #ff0000 0%, #0000ff 50%)' }));
    open();
    const colours = () => screen.getAllByRole<HTMLInputElement>('textbox', { name: /^Color of stop/ }).map((el) => el.value);
    const red = inPanel('Position of stop 1');
    act(() => red.focus());
    type(red, '80');
    expect(colours(), 'the red one passed the blue one, and its row is still on top').toEqual(['#ff0000', '#0000ff']);
    expect(document.activeElement).toBe(red);
    expect(red, 'numbered by position, as the thumbs are').toHaveAccessibleName('Position of stop 2');
    act(() => red.blur());
    expect(colours()).toEqual(['#0000ff', '#ff0000']);
  });

  it('holds a value that starts before the box and ends after it, as dragged points write', () => {
    const onChange = vi.fn();
    const value = 'linear-gradient(117deg, #ff0000 -9.92%, #0000ff 89.69%)';
    render(picker({ gradient: true, value, onChange }));
    open();
    expect(box().value).toBe(value);
    expect(positions()).toEqual(['0', '100']);
    fireEvent.click(screen.getByRole('button', { name: 'Reverse the stops' }));
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(117deg, #0000ff -9.92%, #ff0000 89.69%)');
  });

  it('adds stops with the button or a press on the bar, moves them and removes them, never below two', () => {
    const onChange = vi.fn();
    render(picker({ gradient: true, defaultValue: LINE, onChange }));
    open();
    expect(screen.getByRole('button', { name: 'Remove stop 1' })).toBeDisabled();
    press('Add a stop');
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(135deg, #ff0000 0%, #800080 50%, #0000ff 100%)');
    fireEvent.keyDown(stopThumb(2), { key: 'ArrowRight', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(135deg, #ff0000 0%, #800080 60%, #0000ff 100%)');
    fireEvent.keyDown(stopThumb(2), { key: 'Delete' });
    expect(onChange).toHaveBeenLastCalledWith(LINE);
    const bar = stopThumb(1).parentElement!;
    vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 200, height: 14 } as DOMRect);
    fireEvent(bar, new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 50 }));
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(135deg, #ff0000 0%, #bf0040 25%, #0000ff 100%)');
    press('Remove stop 2');
    expect(onChange).toHaveBeenLastCalledWith(LINE);
  });

  it('a stop moved past another one takes its number, and its thumb stays where it is in the DOM', () => {
    render(picker({ gradient: true, defaultValue: 'linear-gradient(135deg, #ff0000 0%, #0000ff 50%)' }));
    open();
    const thumb = stopThumb(1);
    const bar = thumb.parentElement!;
    thumb.focus();
    fireEvent.keyDown(thumb, { key: 'End' });
    expect(thumb).toHaveAccessibleName('Position of stop 2');
    expect(bar.firstElementChild, 'not reordered: a drag would be lost').toBe(thumb);
    expect(document.activeElement).toBe(thumb);
    expect(box().value).toBe('linear-gradient(135deg, #0000ff 50%, #ff0000 100%)');
  });

  it('edits the colour of a stop in its own view and comes back to its swatch', () => {
    const onChange = vi.fn();
    render(picker({ gradient: true, defaultValue: LINE, onChange }));
    open();
    press('Edit the color of stop 2');
    expect(area()).toHaveFocus();
    expect(screen.queryByRole('tab')).toBeNull();
    fireEvent.keyDown(area(), { key: 'ArrowDown', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(135deg, #ff0000 0%, #0000e6 100%)');
    press('Back to the gradient');
    expect(screen.getByRole('button', { name: 'Edit the color of stop 2' })).toHaveFocus();
  });

  it('takes a hex and an opacity typed in the row of a stop', () => {
    const onChange = vi.fn();
    render(picker({ gradient: true, alpha: true, defaultValue: LINE, onChange }));
    open();
    type(inPanel('Color of stop 1'), '#00ff00');
    type(inPanel('Opacity of stop 2'), '40');
    expect(onChange).toHaveBeenLastCalledWith('linear-gradient(135deg, #00ff00 0%, #0000ff66 100%)');
  });

  it('reads a CSS gradient pasted in the field, and says when it is not one', () => {
    const onChange = vi.fn();
    render(picker({ gradient: true, defaultValue: '#4a55b4', onChange }));
    type(box(), 'conic-gradient(from 90deg, #F00, #0000ff)');
    expect(onChange).toHaveBeenLastCalledWith('conic-gradient(from 90deg, #ff0000 0%, #0000ff 100%)');
    fireEvent.blur(box());
    type(box(), 'linear-gradient(red, blue)');
    expect(box()).toHaveAccessibleDescription('Use a hex color or a CSS gradient');
  });

  it('shows gradient swatches on the Gradient tab and colours on the Solid one', () => {
    const onChange = vi.fn();
    render(picker({ gradient: true, defaultValue: '#4a55b4', onChange, swatches: ['#0d9488', { value: LINE, label: 'Sunset' }] }));
    open();
    expect(screen.queryByRole('button', { name: 'Sunset' })).toBeNull();
    toGradient();
    expect(screen.queryByRole('button', { name: '#0d9488' })).toBeNull();
    press('Sunset');
    expect(onChange).toHaveBeenLastCalledWith(LINE);
  });

  it('inline, the CSS of the gradient is the form control', () => {
    render(picker({ gradient: true, inline: true, defaultValue: LINE }));
    expect(box().value).toBe(LINE);
  });

  it('has no accessibility violations on the gradient tab', async () => {
    const { container } = render(picker({ gradient: true, alpha: true, defaultValue: LINE, onAddSwatch: () => {} }));
    open();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('ColorPicker: saved colours', () => {
  it('hands the current value to the app, once: a saved one cannot be added again', () => {
    function Saved() {
      const [saved, setSaved] = React.useState<string[]>([]);
      return picker({ defaultValue: '#4a55b4', swatches: saved, onAddSwatch: (v) => setSaved((list) => [...list, v]) });
    }
    render(<Saved />);
    open();
    const add = screen.getByRole('button', { name: 'Add the current color' });
    fireEvent.click(add);
    expect(within(screen.getByRole('group', { name: 'Saved' })).getAllByRole('button')).toHaveLength(1);
    expect(add).toBeDisabled();
  });
});
