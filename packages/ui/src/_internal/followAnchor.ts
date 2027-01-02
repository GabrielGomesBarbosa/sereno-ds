/*
 * A popup portalled to <body> is placed at its field's viewport rect, and that rect moves without a scroll
 * or a window resize to say so: a Dialog pops in scaled down, a Drawer slides in from off screen, content
 * arriving around the field re-centres the Dialog (#256).
 */

const MOTION_EVENTS = ['animationstart', 'animationend', 'animationcancel', 'transitionrun', 'transitionend', 'transitioncancel'];

/** True while something around `anchor` is in the middle of a CSS animation or transition that ends. */
function isMoving(anchor: Element): boolean {
  for (let el: Element | null = anchor; el; el = el.parentElement) {
    const moving = el.getAnimations?.().some((a) => a.playState === 'running' && a.effect?.getComputedTiming().endTime !== Infinity);
    if (moving) return true;
  }
  return false;
}

/**
 * Calls `onMove` when `anchor` may have moved or changed size: every frame while something around it is
 * animating, once when an animation ends, and when it or a box between it and `container` is resized
 * (`ResizeObserver` says nothing about transforms, hence the first two). Returns the cleanup.
 */
export function followAnchor(anchor: HTMLElement, container: HTMLElement, onMove: () => void): () => void {
  let frame = 0;
  const step = () => {
    frame = 0;
    onMove();
    if (isMoving(anchor)) frame = requestAnimationFrame(step);
  };
  const onMotion = (e: Event) => {
    if (!frame && e.target instanceof Node && e.target.contains(anchor)) frame = requestAnimationFrame(step);
  };
  MOTION_EVENTS.forEach((name) => document.addEventListener(name, onMotion, true));

  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => onMove());
  for (let el: HTMLElement | null = anchor; el; el = el === container ? null : el.parentElement) observer?.observe(el);

  // Opened in the middle of an entrance: its `animationstart` is already gone.
  if (isMoving(anchor)) frame = requestAnimationFrame(step);

  return () => {
    cancelAnimationFrame(frame);
    observer?.disconnect();
    MOTION_EVENTS.forEach((name) => document.removeEventListener(name, onMotion, true));
  };
}
