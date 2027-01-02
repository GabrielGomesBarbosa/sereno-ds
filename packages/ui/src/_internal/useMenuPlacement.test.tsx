import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Autocomplete } from '../forms/Autocomplete';

/*
 * A popup portalled out of a fixed overlay follows its field (#256). jsdom has no layout and no animations, so
 * the field's rect is a variable the test moves; `apps/docs/e2e/popup-in-overlay.spec.ts` does it in a browser.
 */

const options = [
  { value: 'a', label: 'Ana Ramos' },
  { value: 'b', label: 'Bruno Lima' },
];

const SCALED = { top: 100, left: 58, width: 380 };
const SETTLED = { top: 100, left: 50, width: 396 };
let rect = SCALED;

beforeEach(() => {
  rect = SCALED;
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    () => ({ ...rect, bottom: rect.top + 40, right: rect.left + rect.width, height: 40, x: rect.left, y: rect.top }) as DOMRect,
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete (Element.prototype as { getAnimations?: unknown }).getAnimations;
});

const open = () => {
  const view = render(
    <div data-testid="overlay" style={{ position: 'fixed' }}>
      <Autocomplete label="Client" options={options} />
    </div>,
  );
  fireEvent.click(screen.getByRole('combobox'));
  return view;
};
const popup = () => screen.getByRole('listbox').parentElement!;
const box = () => ({ left: popup().style.left, width: popup().style.width, top: popup().style.top });

describe('a popup portalled out of a fixed overlay', () => {
  it('is measured again when the animation around the field ends', async () => {
    open();
    expect(box()).toEqual({ left: '58px', width: '380px', top: '146px' });
    rect = SETTLED;
    fireEvent.animationEnd(screen.getByTestId('overlay'));
    await waitFor(() => expect(box()).toEqual({ left: '50px', width: '396px', top: '146px' }));
  });

  it('follows the field every frame while something around it is animating', async () => {
    let running = true;
    Element.prototype.getAnimations = function (this: Element) {
      const moving = running && (this as HTMLElement).dataset.testid === 'overlay';
      return moving ? ([{ playState: 'running', effect: { getComputedTiming: () => ({ endTime: 220 }) } }] as unknown as Animation[]) : [];
    };
    open();
    // No event and no render: only the frames can see these moves.
    rect = { ...SETTLED, left: 54 };
    await waitFor(() => expect(popup().style.left).toBe('54px'));
    rect = SETTLED;
    await waitFor(() => expect(popup().style.left).toBe('50px'));
    running = false;
  });

  it('looks at the field again after each keystroke', () => {
    open();
    rect = SETTLED;
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'a' } });
    expect(box()).toEqual({ left: '50px', width: '396px', top: '146px' });
  });

  it('after following the field, a scroll that leaves it in place does not close the list, and one that moves it does', async () => {
    open();
    rect = { ...SETTLED, top: 120 };
    fireEvent.animationEnd(screen.getByTestId('overlay'));
    await waitFor(() => expect(popup().style.top).toBe('166px'));

    fireEvent.scroll(window);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    rect = { ...SETTLED, top: 60 };
    fireEvent.scroll(window);
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});
