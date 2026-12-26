import * as React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Dialog } from './Dialog';
import { Drawer } from './Drawer';

afterEach(() => {
  cleanup();
  // The scroll-lock effect writes these; make sure nothing leaks between tests.
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
});

const layers = [
  ['Dialog', Dialog],
  ['Drawer', Drawer],
] as const;

/**
 * The two ways an app opens a layer. `toggled`: it stays mounted and `open` flips. `conditional`: it is only rendered while open. They reach the
 * overlay hook in a different order, so each case runs both.
 */
const patterns = ['toggled', 'conditional'] as const;

function Harness({ Layer, pattern, autoFocus }: { Layer: typeof Dialog | typeof Drawer; pattern: (typeof patterns)[number]; autoFocus: boolean }) {
  const [open, setOpen] = React.useState(false);
  const layer = (
    <Layer open={open} onClose={() => setOpen(false)}>
      <Layer.Body>
        <input aria-label="Name" autoFocus={autoFocus} />
        <button onClick={() => setOpen(false)}>Done</button>
      </Layer.Body>
    </Layer>
  );
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      {pattern === 'toggled' || open ? layer : null}
    </>
  );
}

function openFromTrigger() {
  const trigger = screen.getByRole('button', { name: 'Open' });
  trigger.focus();
  fireEvent.click(trigger);
  return trigger;
}

describe.each(layers)('%s and the focus', (_name, Layer) => {
  describe.each(patterns)('%s', (pattern) => {
    it('leaves an autoFocus field with the focus', () => {
      render(<Harness Layer={Layer} pattern={pattern} autoFocus />);
      openFromTrigger();
      expect(document.activeElement).toBe(screen.getByLabelText('Name'));
    });

    it('takes the focus itself when nothing inside asked for it', () => {
      render(<Harness Layer={Layer} pattern={pattern} autoFocus={false} />);
      openFromTrigger();
      expect(document.activeElement).toBe(screen.getByRole('dialog'));
    });

    it.each([true, false])('gives the focus back to the trigger on close (autoFocus: %s), twice in a row', (autoFocus) => {
      render(<Harness Layer={Layer} pattern={pattern} autoFocus={autoFocus} />);
      for (let round = 0; round < 2; round += 1) {
        const trigger = openFromTrigger();
        fireEvent.click(screen.getByRole('button', { name: 'Done' }));
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(document.activeElement, `round ${round + 1}`).toBe(trigger);
      }
    });

    it('does the same under StrictMode', () => {
      render(
        <React.StrictMode>
          <Harness Layer={Layer} pattern={pattern} autoFocus />
        </React.StrictMode>,
      );
      const trigger = openFromTrigger();
      expect(document.activeElement).toBe(screen.getByLabelText('Name'));
      fireEvent.click(screen.getByRole('button', { name: 'Done' }));
      expect(document.activeElement).toBe(trigger);
    });

    it.each([true, false])('keeps the way back when one layer replaces another in the same click (autoFocus: %s)', (autoFocus) => {
      function Swap() {
        const [step, setStep] = React.useState<'none' | 'first' | 'second'>('none');
        const layer = (id: 'first' | 'second', body: React.ReactNode) => {
          const node = (
            <Layer key={id} open={step === id} onClose={() => setStep('none')}>
              <Layer.Body>{body}</Layer.Body>
            </Layer>
          );
          return pattern === 'toggled' || step === id ? node : null;
        };
        return (
          <>
            <button onClick={() => setStep('first')}>Open</button>
            {layer('first', <button onClick={() => setStep('second')}>Next</button>)}
            {layer(
              'second',
              <>
                <input aria-label="Name" autoFocus={autoFocus} />
                <button onClick={() => setStep('none')}>Done</button>
              </>,
            )}
          </>
        );
      }
      render(<Swap />);
      const trigger = openFromTrigger();
      const next = screen.getByRole('button', { name: 'Next' });
      next.focus();
      fireEvent.click(next);
      expect(document.activeElement).toBe(autoFocus ? screen.getByLabelText('Name') : screen.getByRole('dialog'));
      fireEvent.click(screen.getByRole('button', { name: 'Done' }));
      expect(document.activeElement).toBe(trigger);
    });
  });
});
