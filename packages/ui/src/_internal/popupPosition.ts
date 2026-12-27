import type * as React from 'react';
import type { useMenuPlacement } from './useMenuPlacement';

/**
 * Where a field's popup goes, from what `useMenuPlacement` answered: under (or over) the field, or, inside a
 * `Dialog`, portalled to the body and fixed to the window.
 */
export function popupPosition(place: NonNullable<ReturnType<typeof useMenuPlacement>>): React.CSSProperties {
  if (place.strategy === 'fixed') {
    return {
      position: 'fixed',
      top: place.top,
      left: place.left,
      width: place.width,
      ...(place.above ? { transform: 'translateY(-100%)' } : null),
      zIndex: 1100,
    };
  }
  return {
    position: 'absolute',
    left: 0,
    right: 0,
    ...(place.above ? { bottom: 'calc(100% + 6px * var(--scaling))' } : { top: 'calc(100% + 6px * var(--scaling))' }),
    zIndex: 100,
  };
}
