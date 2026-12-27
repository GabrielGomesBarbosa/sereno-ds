'use client';

import * as React from 'react';
import { sx } from '../../_internal/style';

/** The `Select` on a touch screen: a sheet from the bottom, with a scrim, instead of a dropdown. */
export function SelectSheet({
  label,
  listboxId,
  panelRef,
  listStyle,
  onClose,
  children,
}: {
  /** The field label, shown as the header of the sheet so the picker has context. */
  label?: string;
  listboxId: string;
  panelRef: React.RefObject<HTMLUListElement | null>;
  listStyle: React.CSSProperties;
  onClose: () => void;
  /** The options. */
  children: React.ReactNode;
}) {
  return (
    <div
      role="presentation"
      onClick={onClose}
      style={sx({
        position: 'fixed',
        inset: 0,
        zIndex: 1100,
        display: 'flex',
        alignItems: 'flex-end',
        background: 'var(--bg-overlay)',
        backdropFilter: 'blur(2px)',
        animation: 'sereno-fade-in var(--duration-fast) var(--ease-standard)',
      })}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={sx({
          width: '100%',
          maxHeight: '70dvh',
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--bg-surface)',
          borderRadius: 'var(--radius-sheet) var(--radius-sheet) 0 0',
          boxShadow: 'var(--shadow-sheet)',
          paddingBottom: 'env(safe-area-inset-bottom)',
          animation: 'sereno-slide-up var(--duration-sheet) var(--ease-gentle)',
        })}
      >
        {label && (
          <div
            style={sx({
              flex: '0 0 auto',
              padding: 'var(--space-3) var(--space-4)',
              borderBottom: 'var(--border-width-hairline) solid var(--border-subtle)',
              fontFamily: 'var(--font-body)',
              fontSize: 'var(--text-base)',
              fontWeight: 'var(--weight-semibold)',
              letterSpacing: 'var(--tracking-snug)',
              color: 'var(--text-primary)',
            })}
          >
            {label}
          </div>
        )}
        <ul
          ref={panelRef}
          id={listboxId}
          role="listbox"
          aria-label={label}
          tabIndex={-1}
          style={sx({
            ...listStyle,
            flex: '1 1 auto',
            minHeight: 0,
            border: 'none',
            borderRadius: 0,
            boxShadow: 'none',
            background: 'transparent',
            padding: 'var(--space-2)',
            overscrollBehavior: 'contain', // don't chain the list's scroll to the page
          })}
        >
          {children}
        </ul>
      </div>
    </div>
  );
}
