import * as React from 'react';
import { acquireScrollLock } from './scrollLock';

/**
 * What every layer that opens over the page does, shared by `Dialog` and `Drawer` (it was inline in `Dialog`, and a second component needed
 * the same thing, #216): remember what had the focus and give it back on close, answer Escape, and, for a modal layer, lock the page scroll and
 * keep Tab inside the panel. And, once open, pull the focus into the panel.
 *
 * A non-modal layer (`modal: false`, a `Drawer` the page stays usable beside) does not lock, does not trap, and answers Escape only while
 * the focus is inside it: Escape pressed elsewhere on the page is the page's.
 */

// Cheap, dependency-free focusable check - matches what most hand-rolled
// focus traps use. No visibility filtering: nothing inside a layer is ever
// conditionally hidden today, and jsdom doesn't compute layout (offsetParent
// is always null there), so a visibility check would be untestable dead
// weight rather than a real safeguard.
const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
export function focusableIn(el: HTMLElement): HTMLElement[] {
  return Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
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
  React.useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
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
      if (e.shiftKey && document.activeElement === first) {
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

  // Pull focus into the panel when it opens.
  React.useEffect(() => {
    if (open && mounted) panelRef.current?.focus();
  }, [open, mounted, panelRef]);
}
