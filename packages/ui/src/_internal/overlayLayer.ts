import * as React from 'react';
import { acquireScrollLock } from './scrollLock';
import { useIsoLayoutEffect } from './useIsoLayoutEffect';

/**
 * What every layer that opens over the page does, shared by `Dialog` and `Drawer` (it was inline in `Dialog`, and a second component needed
 * the same thing, #216): remember what had the focus and give it back on close, answer Escape, and, for a modal layer, lock the page scroll and
 * keep Tab inside the panel. And, once open, pull the focus into the panel, unless something inside already asked for it (`autoFocus`).
 *
 * A non-modal layer (`modal: false`, a `Drawer` the page stays usable beside) does not lock, does not trap, and answers Escape only while
 * the focus is inside it: Escape pressed elsewhere on the page is the page's.
 */

// Cheap, dependency-free focusable check - matches what most hand-rolled
// focus traps use. No computed-style check (jsdom doesn't compute layout): the
// one thing hidden while mounted is closed `Collapsible` content (#242), which
// the browser's Tab skips, so the trap skips it too, by its attribute.
const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
export function focusableIn(el: HTMLElement): HTMLElement[] {
  return Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((node) => !node.closest('[data-sereno-collapsed]'));
}

export interface OverlayLayerOptions {
  open: boolean;
  /** Whether the portal target exists (client only); the focus moves in once it does. */
  mounted: boolean;
  panelRef: React.RefObject<HTMLElement | null>;
  onClose?: () => void;
  /** `false`: Escape does not close it. */
  dismissible?: boolean;
  /** Lock the scroll and trap Tab (default `true`). `false`: neither, and Escape only counts while the focus is inside the panel. */
  modal?: boolean;
}

export function useOverlayLayer({ open, mounted, panelRef, onClose, dismissible = true, modal = true }: OverlayLayerOptions): void {
  // While open: lock page scroll, bind Escape to close, trap Tab inside the
  // panel, and restore focus to whatever had it before opening once closed.
  // `onClose` / `dismissible` / `modal` are read through refs so the effect only
  // re-runs when `open` flips.
  const onCloseRef = React.useRef(onClose);
  const dismissibleRef = React.useRef(dismissible);
  const modalRef = React.useRef(modal);
  React.useEffect(() => {
    onCloseRef.current = onClose;
    dismissibleRef.current = dismissible;
    modalRef.current = modal;
  });

  // `autoFocus` takes the focus while the content is being committed, before any effect below. So "what had the focus" is also read before
  // the content reaches the page, and the field that asked for it is noted before another layer, closing in the same commit, gives the
  // focus back to its own opener.
  const openerRef = React.useRef<HTMLElement | null>(null);
  const claimedRef = React.useRef<HTMLElement | null>(null);
  React.useInsertionEffect(() => {
    if (open) openerRef.current = document.activeElement as HTMLElement | null;
  }, [open]);
  useIsoLayoutEffect(() => {
    if (!open || !mounted) return;
    const active = document.activeElement as HTMLElement | null;
    claimedRef.current = panelRef.current?.contains(active) ? active : null;
  }, [open, mounted, panelRef]);

  React.useEffect(() => {
    if (!open) return;
    // Outside the panel: the element to go back to (after a layer that just closed, it is that layer's opener). Inside it: `autoFocus` got
    // here first, so the earlier reading is the one.
    const active = document.activeElement as HTMLElement | null;
    const previouslyFocused = panelRef.current?.contains(active) ? openerRef.current : active;
    const unlock = modalRef.current ? acquireScrollLock() : () => {};
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // A popup inside the layer (a list, a calendar, a menu) that already used this Esc to close itself
        // said so with `preventDefault()`: the layer stays, and the next Esc closes it. A component that
        // handles Esc must call `preventDefault()` (AGENTS.md, "Esc and nested popups").
        if (e.defaultPrevented) return;
        // A layer the page stays usable beside only hears Esc while the focus is in it.
        if (!modalRef.current && !panelRef.current?.contains(document.activeElement)) return;
        if (dismissibleRef.current) onCloseRef.current?.();
        return;
      }
      if (e.key !== 'Tab' || !modalRef.current) return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = focusableIn(panel);
      // No focusable content (a bare body with plain text): keep
      // focus pinned on the panel itself rather than leaking to the page.
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      // On the panel itself (just opened, or after a click on its text) the browser's step backwards leaves the layer. Forwards it goes to
      // the first control by itself.
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      unlock();
      document.removeEventListener('keydown', onKey);
      // The trigger may itself have unmounted (e.g. a row it lived in was
      // removed) - focus() on a detached element is a silent no-op, not a
      // throw, so no need to guard beyond the null check.
      previouslyFocused?.focus();
    };
  }, [open, panelRef]);

  // Pull focus into the panel when it opens. A field inside that already has it keeps it.
  React.useEffect(() => {
    const panel = panelRef.current;
    if (!open || !mounted || !panel || panel.contains(document.activeElement)) return;
    const claimed = claimedRef.current;
    (claimed?.isConnected ? claimed : panel).focus();
  }, [open, mounted, panelRef]);
}
