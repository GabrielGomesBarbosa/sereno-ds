import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../core/Button';
import { IconButton } from '../core/IconButton';

// jsdom has no Web Animations: the stub records what the wave would draw and hands back what was started.
const started: { onfinish?: () => void }[] = [];
const animate = vi.fn(() => {
  const animation: { onfinish?: () => void } = {};
  started.push(animation);
  return animation;
});
beforeEach(() => {
  animate.mockClear();
  started.length = 0;
  HTMLElement.prototype.animate = animate as unknown as HTMLElement['animate'];
});
afterEach(() => {
  delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
  vi.unstubAllGlobals();
});

const button = () => screen.getByRole('button');
/** jsdom has no `PointerEvent`, so the pointer's kind and position are set on a plain event. */
function pointer(type: 'pointerdown' | 'pointerup', init: { pointerType: string; button?: number; clientX?: number; clientY?: number }) {
  const event = new MouseEvent(type, { bubbles: true, button: init.button ?? 0, clientX: init.clientX ?? 0, clientY: init.clientY ?? 0 });
  Object.defineProperty(event, 'pointerType', { value: init.pointerType });
  fireEvent(button(), event);
}
const clipFrom = () => (animate.mock.calls[0] as unknown as [{ clipPath: string }[]])[0][0].clipPath;

describe('click ripple (#249)', () => {
  it('grows from the point of a mouse press, on the ::after', () => {
    render(<Button>Save</Button>);
    pointer('pointerdown', { pointerType: 'mouse', clientX: 12, clientY: 8 });
    expect(animate).toHaveBeenCalledTimes(1);
    expect(clipFrom()).toBe('circle(0% at 12px 8px)');
    expect((animate.mock.calls[0] as unknown[])[1]).toMatchObject({ pseudoElement: '::after' });
    pointer('pointerup', { pointerType: 'mouse' });
    expect(animate).toHaveBeenCalledTimes(1);
  });

  it('has its layer only while a wave runs, the newest one deciding', () => {
    render(<Button>Save</Button>);
    expect(button().hasAttribute('data-ripple')).toBe(false);
    pointer('pointerdown', { pointerType: 'mouse' });
    pointer('pointerdown', { pointerType: 'mouse' });
    started[0].onfinish?.();
    expect(button().hasAttribute('data-ripple')).toBe(true);
    started[1].onfinish?.();
    expect(button().hasAttribute('data-ripple')).toBe(false);
  });

  it('waits for the release on touch, so a scroll does not flash it', () => {
    render(<Button>Save</Button>);
    pointer('pointerdown', { pointerType: 'touch' });
    expect(animate).not.toHaveBeenCalled();
    pointer('pointerup', { pointerType: 'touch' });
    expect(animate).toHaveBeenCalledTimes(1);
  });

  it('starts from the centre with Enter or Space, once per press', () => {
    render(<IconButton label="Delete">x</IconButton>);
    fireEvent.keyDown(button(), { key: 'Enter' });
    fireEvent.keyDown(button(), { key: 'Enter', repeat: true });
    fireEvent.keyDown(button(), { key: ' ' });
    fireEvent.keyDown(button(), { key: 'a' });
    expect(animate).toHaveBeenCalledTimes(2);
    expect(clipFrom()).toBe('circle(0% at 50% 50%)');
  });

  it('ignores the other mouse buttons', () => {
    render(<Button>Save</Button>);
    pointer('pointerdown', { pointerType: 'mouse', button: 2 });
    expect(animate).not.toHaveBeenCalled();
  });

  it('is off on a link, on a disabled or loading button and with reduced motion', () => {
    const view = render(<Button variant="link">Help</Button>);
    pointer('pointerdown', { pointerType: 'mouse' });
    expect(button().classList.contains('sereno-ripple')).toBe(false);
    view.rerender(<Button disabled>Save</Button>);
    fireEvent.keyDown(button(), { key: 'Enter' });
    view.rerender(<Button loading>Save</Button>);
    fireEvent.keyDown(button(), { key: 'Enter' });
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    view.rerender(<Button>Save</Button>);
    fireEvent.keyDown(button(), { key: 'Enter' });
    expect(animate).not.toHaveBeenCalled();
  });

  it("keeps the caller's own handlers", () => {
    const calls: string[] = [];
    render(
      <Button onPointerDown={() => calls.push('down')} onPointerUp={() => calls.push('up')} onKeyDown={() => calls.push('key')}>
        Save
      </Button>,
    );
    pointer('pointerdown', { pointerType: 'mouse' });
    pointer('pointerup', { pointerType: 'mouse' });
    fireEvent.keyDown(button(), { key: 'Enter' });
    expect(calls).toEqual(['down', 'up', 'key']);
  });
});
