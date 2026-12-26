import * as React from 'react';
import { useIsoLayoutEffect } from '../../_internal/useIsoLayoutEffect';
import { useMenuPlacement } from '../../_internal/useMenuPlacement';
import { useOutsidePress } from '../../_internal/useOutsidePress';

/** What a keyboard can reach inside `root`, in tab order (the calendar's roving day has `tabindex="0"`, the others `-1`). */
function tabbables(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), [tabindex]')).filter((el) => el.tabIndex >= 0);
}

/**
 * The popover of a field that holds controls of its own (the calendar of `DatePicker` and `DateRangePicker`, the panel of `ColorPicker`):
 * whether it is open, where it sits (inline under the field, or portalled out of a Dialog), the outside press, Escape, and the Tab order
 * between the field and a portalled popover. What is in it is the caller's.
 */
export function useFieldPopover({
  rootRef,
  boxRef,
  popoverRef,
  returnFocusRef,
  layoutKey,
}: {
  /** Wraps the field and, inline, the popover: a press inside it does not close. */
  rootRef: React.RefObject<HTMLElement | null>;
  /** The bordered box of the field: what the popover hangs from. */
  boxRef: React.RefObject<HTMLElement | null>;
  popoverRef: React.RefObject<HTMLDivElement | null>;
  /** Takes the focus back on Escape and on `close()`: the control that opens the popover. */
  returnFocusRef: React.RefObject<HTMLElement | null>;
  /** Anything that changes the height of the content: a portalled popover is measured again, to stay inside the window. */
  layoutKey?: React.Key;
}) {
  const [open, setOpen] = React.useState(false);

  // Normally a plain `position: absolute` child of the root (itself `position: relative`): the browser glues it to the field through any
  // scroll for free. The one place that fails is inside a `position: fixed` container (a Dialog), whose body scrolls and clips an inline
  // child. There `useMenuPlacement` answers 'fixed' (as for Select and Autocomplete) and the popover is portalled to <body> at the field's
  // viewport rect, closing if the field moves. `itemCount` is just the hook's height estimate; a popover is not a list.
  const place = useMenuPlacement({ open, anchorRef: boxRef, panelRef: popoverRef, itemCount: 8, onDismiss: () => setOpen(false) });
  const portalled = open && place?.strategy === 'fixed';

  // The hook picks "below" or "above" from a rough guess at the height, which suits a list capped at 288px but not a calendar (about as
  // tall as it is wide). So once a portalled popover is on screen it is measured and kept inside the window: under the field if it fits,
  // else above it, else as far up as it needs (over the field rather than cut off). Runs before paint: no visible jump.
  const [fitTop, setFitTop] = React.useState<number | null>(null);
  useIsoLayoutEffect(() => {
    const popover = popoverRef.current;
    const box = boxRef.current;
    if (!portalled || !popover || !box) return;
    const GAP = 6;
    const EDGE = 8;
    const field = box.getBoundingClientRect();
    const height = popover.offsetHeight;
    const viewport = window.innerHeight || document.documentElement.clientHeight || 900;
    const below = field.bottom + GAP;
    const above = field.top - GAP - height;
    setFitTop(below + height <= viewport - EDGE ? below : above >= EDGE ? above : Math.max(EDGE, viewport - EDGE - height));
  }, [portalled, place, layoutKey]);

  // A press outside the field closes the popover. A portalled one is outside the root in the DOM but still part of the field, so both count
  // as inside.
  useOutsidePress(open, [rootRef, popoverRef], () => setOpen(false));

  const close = React.useCallback(() => {
    setOpen(false);
    returnFocusRef.current?.focus();
  }, [returnFocusRef]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault(); // handled: a Dialog around the field keeps its own Esc for the next press
        close();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, close]);

  // Inline, the popover follows the field in the DOM, so Tab walks field -> popover -> next field on its own. Portalled to the end of
  // <body> it does not, so the focus is handed over by hand to keep that order.
  const onBoxKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Tab' || e.shiftKey || !portalled) return;
    const controls = tabbables(e.currentTarget);
    if (e.target !== controls[controls.length - 1]) return; // not the control the popover follows
    const first = tabbables(popoverRef.current)[0];
    if (!first) return;
    e.preventDefault();
    first.focus();
  };

  const onPopoverKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Tab') return;
    const controls = tabbables(boxRef.current);
    const field = controls[controls.length - 1]; // the control the popover follows in the DOM
    const inside = tabbables(e.currentTarget);
    if (e.shiftKey && e.target === inside[0]) {
      e.preventDefault();
      field?.focus();
    } else if (!e.shiftKey && e.target === inside[inside.length - 1]) {
      // Not prevented on purpose: with the focus back on the field the Tab goes on to whatever follows it.
      setOpen(false);
      field?.focus();
    }
  };

  return { open, setOpen, close, place, portalled, fitTop, onBoxKeyDown, onPopoverKeyDown };
}
