import * as React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Drawer } from './Drawer';

afterEach(() => {
  cleanup();
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
});

const html = () => document.documentElement.style.overflow;
const body = () => document.body.style.overflow;

describe('Drawer', () => {
  it('renders nothing while closed, and portals to <body> when open', () => {
    const { container, rerender } = render(
      <Drawer open={false}>
        <Drawer.Header title="Customize" />
      </Drawer>,
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    rerender(
      <Drawer open>
        <Drawer.Header title="Customize" />
      </Drawer>,
    );
    const panel = screen.getByRole('dialog');
    expect(container).not.toContainElement(panel);
    expect(document.body).toContainElement(panel);
  });

  it('is named by its header, and has no name it was not given', () => {
    const { rerender } = render(
      <Drawer open>
        <Drawer.Header title="Customize" />
      </Drawer>,
    );
    expect(screen.getByRole('dialog', { name: 'Customize' })).toBeInTheDocument();
    rerender(
      <Drawer open aria-label="Settings">
        <Drawer.Body>x</Drawer.Body>
      </Drawer>,
    );
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument();
  });

  it('adds a caller’s class to its own instead of replacing it (the layout is in .sereno-drawer)', () => {
    render(<Drawer open className="mine"><Drawer.Body>x</Drawer.Body></Drawer>);
    expect(screen.getByRole('dialog')).toHaveClass('sereno-drawer', 'mine');
  });

  it('takes the side and the size, on the element the stylesheet reads', () => {
    const { rerender } = render(<Drawer open><Drawer.Body>x</Drawer.Body></Drawer>);
    let panel = screen.getByRole('dialog');
    expect(panel).toHaveAttribute('data-side', 'right');
    expect(panel.style.getPropertyValue('--sd-w')).toBe('400px');
    rerender(<Drawer open side="left" size="sm"><Drawer.Body>x</Drawer.Body></Drawer>);
    panel = screen.getByRole('dialog');
    expect(panel).toHaveAttribute('data-side', 'left');
    expect(panel.style.getPropertyValue('--sd-w')).toBe('320px');
    for (const [size, px] of [['lg', '480px'], ['xl', '640px'], ['xxl', '800px']] as const) {
      rerender(<Drawer open size={size}><Drawer.Body>x</Drawer.Body></Drawer>);
      expect(screen.getByRole('dialog').style.getPropertyValue('--sd-w'), size).toBe(px);
    }
    rerender(<Drawer open size="lg" width={520}><Drawer.Body>x</Drawer.Body></Drawer>);
    expect(screen.getByRole('dialog').style.getPropertyValue('--sd-w'), 'an explicit width overrides the size').toBe('520px');
  });

  it('Drawer.Close calls onClose, and is absent unless you render it', () => {
    const onClose = vi.fn();
    const { rerender } = render(<Drawer open onClose={onClose}><Drawer.Header title="Hi" /></Drawer>);
    expect(screen.queryByRole('button', { name: 'Fechar' })).toBeNull();
    rerender(<Drawer open onClose={onClose}><Drawer.Header title="Hi"><Drawer.Close /></Drawer.Header></Drawer>);
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('puts the ✕ in the row beside the title, not under it', () => {
    render(<Drawer open><Drawer.Header title="Customize" description="Changes apply to the page."><Drawer.Close /></Drawer.Header></Drawer>);
    const close = screen.getByRole('button', { name: 'Fechar' });
    const title = screen.getByText('Customize').closest('[id$="-title"]') as HTMLElement;
    expect(title, 'the title block').not.toBeNull();
    expect(title.contains(close), 'the ✕ is not inside the block with the title and the description').toBe(false);
    expect(close.parentElement, 'it shares the header row with the title block').toBe(title.parentElement);
  });

  it('the body takes the height that is left, so the footer stays at the bottom', () => {
    render(
      <Drawer open>
        <Drawer.Header title="Hi" />
        <Drawer.Body>content</Drawer.Body>
        <Drawer.Footer><button>Done</button></Drawer.Footer>
      </Drawer>,
    );
    expect(screen.getByText('content').style.flex).toBe('1 1 auto');
  });

  it('throws, in its own words, when a part is rendered outside <Drawer>', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const name of ['Header', 'Body', 'Footer', 'Close'] as const) {
      const Part = Drawer[name] as React.ComponentType<Record<string, unknown>>;
      expect(() => render(<Part />), name).toThrow(new RegExp(`<Drawer\\.${name}> must be rendered inside <Drawer>`));
    }
    spy.mockRestore();
  });

  it('moves the focus into the panel when it opens, and gives it back to the trigger when it closes', () => {
    function Harness({ modal }: { modal: boolean }) {
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open</button>
          <Drawer open={open} onClose={() => setOpen(false)} modal={modal}>
            <Drawer.Header title="Hi"><Drawer.Close /></Drawer.Header>
          </Drawer>
        </>
      );
    }
    for (const modal of [true, false]) {
      const { unmount } = render(<Harness modal={modal} />);
      const trigger = screen.getByRole('button', { name: 'Open' });
      trigger.focus();
      fireEvent.click(trigger);
      expect(document.activeElement, `modal=${modal}: the panel has the focus`).toBe(screen.getByRole('dialog'));
      fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(document.activeElement, `modal=${modal}: back on the trigger`).toBe(trigger);
      unmount();
    }
  });

  it('knows nothing it was not told: the stylesheet has the panel, the scrim, the three slides and the phone sheet', () => {
    const css = readFileSync(resolve(__dirname, '../styles.css'), 'utf8');
    for (const needle of ['.sereno-drawer-scrim', ".sereno-drawer[data-side='right']", ".sereno-drawer[data-side='left']", '@keyframes sereno-drawer-in-right', '@keyframes sereno-drawer-in-left', '@keyframes sereno-drawer-in-up']) {
      expect(css, needle).toContain(needle);
    }
    // a touch screen: the ✕ is the tap target, not the 34px of a mouse
    expect(css).toMatch(/\.sereno-drawer-close \{ width: 34px; height: 34px;/);
    expect(css).toMatch(/@media \(max-width: 560px\), \(pointer: coarse\) \{\s*\.sereno-drawer-close \{ width: var\(--tap-target-min\); height: var\(--tap-target-min\);/);
    // the phone: a bottom sheet, whichever side it was asked for
    const phone = /@media \(max-width: 560px\) \{\s*\.sereno-drawer\[data-side\] \{([^}]*)\}/.exec(css);
    expect(phone, 'the media query of the phone sheet').not.toBeNull();
    expect(phone![1]).toMatch(/bottom:\s*0/);
    expect(phone![1]).toMatch(/width:\s*100%/);
  });
});

describe('Drawer: modal (the default)', () => {
  it('is a modal dialog with a scrim, and closes on a scrim click but not on a click in the panel', () => {
    const onClose = vi.fn();
    render(<Drawer open onClose={onClose}><Drawer.Header title="Hi" /></Drawer>);
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    const scrim = document.querySelector('.sereno-drawer-scrim') as HTMLElement;
    expect(scrim).not.toBeNull();
    fireEvent.click(screen.getByRole('dialog'));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(scrim);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape, but not when a popup inside already used that Escape', () => {
    const onClose = vi.fn();
    render(<Drawer open onClose={onClose}><Drawer.Header title="Hi" /></Drawer>);
    const used = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    used.preventDefault();
    document.dispatchEvent(used);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('dismissible={false} blocks the scrim and Escape, but not Drawer.Close', () => {
    const onClose = vi.fn();
    render(<Drawer open dismissible={false} onClose={onClose}><Drawer.Header title="Hi"><Drawer.Close /></Drawer.Header></Drawer>);
    fireEvent.click(document.querySelector('.sereno-drawer-scrim') as HTMLElement);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('locks the page scroll while open and gives it back on close', () => {
    const { rerender } = render(<Drawer open={false}><Drawer.Body>x</Drawer.Body></Drawer>);
    expect([html(), body()]).toEqual(['', '']);
    rerender(<Drawer open><Drawer.Body>x</Drawer.Body></Drawer>);
    expect([html(), body()]).toEqual(['hidden', 'hidden']);
    rerender(<Drawer open={false}><Drawer.Body>x</Drawer.Body></Drawer>);
    expect([html(), body()]).toEqual(['', '']);
  });

  it('traps Tab inside the panel: last wraps to first, first to last', () => {
    render(
      <Drawer open>
        <Drawer.Header title="Hi"><Drawer.Close /></Drawer.Header>
        <Drawer.Footer><button>OK</button></Drawer.Footer>
      </Drawer>,
    );
    const closeBtn = screen.getByRole('button', { name: 'Fechar' });
    const ok = screen.getByRole('button', { name: 'OK' });
    ok.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(closeBtn);
    closeBtn.focus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(ok);
  });

  it('shares the one page scroll lock with a Dialog: closing one does not free the page behind the other', async () => {
    const { Dialog } = await import('./Dialog');
    const two = (drawer: boolean, dialog: boolean) => (
      <>
        <Drawer open={drawer}><Drawer.Body>d</Drawer.Body></Drawer>
        <Dialog open={dialog}><Dialog.Body>x</Dialog.Body></Dialog>
      </>
    );
    const { rerender } = render(two(true, true));
    expect(html()).toBe('hidden');
    rerender(two(false, true));
    expect(html(), 'the dialog is still open').toBe('hidden');
    rerender(two(false, false));
    expect(html()).toBe('');
  });
});

describe('Drawer: modal={false}, the page stays usable beside it', () => {
  it('has no scrim, says it is not modal, and does not lock the page scroll', () => {
    render(<Drawer open modal={false}><Drawer.Header title="Hi" /></Drawer>);
    expect(document.querySelector('.sereno-drawer-scrim')).toBeNull();
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'false');
    expect([html(), body()]).toEqual(['', '']);
  });

  it('keeps Shift+Tab inside when the focus is on the panel itself (just opened, or after a click on its text)', () => {
    render(
      <Drawer open>
        <Drawer.Body>
          <button>One</button>
          <button>Two</button>
        </Drawer.Body>
      </Drawer>,
    );
    expect(document.activeElement).toBe(screen.getByRole('dialog'));
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Two' }));
  });

  it('does not trap Tab: the key is left to the browser, so the focus can leave for the page', () => {
    render(
      <>
        <button>Page</button>
        <Drawer open modal={false}>
          <Drawer.Footer><button>OK</button></Drawer.Footer>
        </Drawer>
      </>,
    );
    screen.getByRole('button', { name: 'OK' }).focus();
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    document.dispatchEvent(tab);
    expect(tab.defaultPrevented, 'a trap would have prevented the default and wrapped the focus').toBe(false);
  });

  it('a click on the page behind reaches the page, and does not close it', () => {
    const onClose = vi.fn();
    const onPage = vi.fn();
    render(
      <>
        <button onClick={onPage}>Page</button>
        <Drawer open modal={false} onClose={onClose}><Drawer.Header title="Hi" /></Drawer>
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Page' }));
    expect(onPage).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes on Escape only while the focus is inside it: Escape on the page is the page’s', () => {
    const onClose = vi.fn();
    render(
      <>
        <button>Page</button>
        <Drawer open modal={false} onClose={onClose}><Drawer.Footer><button>OK</button></Drawer.Footer></Drawer>
      </>,
    );
    screen.getByRole('button', { name: 'Page' }).focus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose, 'the focus is on the page').not.toHaveBeenCalled();
    screen.getByRole('button', { name: 'OK' }).focus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose, 'the focus is in the drawer').toHaveBeenCalledTimes(1);
  });

  it('does not close on Escape when a popup inside already used it, and dismissible={false} ignores it', () => {
    const onClose = vi.fn();
    const { rerender } = render(<Drawer open modal={false} onClose={onClose}><Drawer.Footer><button>OK</button></Drawer.Footer></Drawer>);
    screen.getByRole('button', { name: 'OK' }).focus();
    const used = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    used.preventDefault();
    document.dispatchEvent(used);
    expect(onClose).not.toHaveBeenCalled();
    rerender(<Drawer open modal={false} dismissible={false} onClose={onClose}><Drawer.Footer><button>OK</button></Drawer.Footer></Drawer>);
    screen.getByRole('button', { name: 'OK' }).focus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });
});
