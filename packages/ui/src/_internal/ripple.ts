import type * as React from 'react';

/** The wave of a click on `Button` and `IconButton` (#249): how long, how it eases and how strong it starts. */
const DURATION = 550;
const EASING = 'cubic-bezier(.2,0,0,1)';
const OPACITY = 0.4;

/** Numbers the waves, so that only the newest one of a button takes its layer away. */
let waves = 0;

type Handlers = Pick<React.DOMAttributes<HTMLButtonElement>, 'onPointerDown' | 'onPointerUp' | 'onKeyDown'>;

/**
 * Grows the button's `::after` (painted by `.sereno-ripple`, styles.css) as a circle from `point`, or from the
 * centre without one, while it fades. The Web Animations API does it, so nothing is added to the DOM, nothing is
 * held in state and nothing re-renders.
 */
function wave(button: HTMLElement, point?: { clientX: number; clientY: number }) {
  // No `animate` (jsdom, a very old browser) means no wave: the button works the same.
  if (button.matches(':disabled') || typeof button.animate !== 'function') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const box = button.getBoundingClientRect();
  const at = point ? `${point.clientX - box.left}px ${point.clientY - box.top}px` : '50% 50%';
  // The layer is there only while a wave runs (styles.css).
  const id = String(++waves);
  button.setAttribute('data-ripple', id);
  const animation = button.animate(
    [
      { clipPath: `circle(0% at ${at})`, opacity: OPACITY },
      { clipPath: `circle(150% at ${at})`, opacity: 0 },
    ],
    { duration: DURATION, easing: EASING, pseudoElement: '::after' },
  );
  animation.onfinish = animation.oncancel = () => {
    if (button.getAttribute('data-ripple') === id) button.removeAttribute('data-ripple');
  };
}

/** The handlers that start the wave. The caller's own handlers are called first, never replaced. */
export function rippleHandlers({ onPointerDown, onPointerUp, onKeyDown }: Handlers): Handlers {
  return {
    onPointerDown: (e) => {
      onPointerDown?.(e);
      if (e.pointerType !== 'touch' && e.button === 0) wave(e.currentTarget, e);
    },
    onPointerUp: (e) => {
      onPointerUp?.(e);
      // A finger that goes on to scroll ends in `pointercancel`, so only a real tap gets here.
      if (e.pointerType === 'touch') wave(e.currentTarget, e);
    },
    onKeyDown: (e) => {
      onKeyDown?.(e);
      // Space presses a button, and scrolls the page on a link (`asChild`).
      if (!e.repeat && (e.key === 'Enter' || (e.key === ' ' && e.currentTarget.tagName !== 'A'))) wave(e.currentTarget);
    },
  };
}
