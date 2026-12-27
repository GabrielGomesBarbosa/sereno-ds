'use client';

import * as React from 'react';
import { sx } from '../../_internal/style';
import { MenuOption, menuListStyle, menuRowPadY, menuSurfaceStyle } from '../../_internal/MenuOption';
import { popupPosition } from '../../_internal/popupPosition';
import type { useMenuPlacement } from '../../_internal/useMenuPlacement';
import type { AutocompleteOption } from '../Autocomplete';

/** The popup of the `Autocomplete`: the list of options and, under it, the spinner or the "nothing found" row. */
export function AutocompleteList({
  panelRef,
  listRef,
  size,
  coarse,
  place,
  rid,
  listboxId,
  label,
  loading,
  status,
  visible,
  selectedKey,
  activeIndex,
  onPoint,
  onChoose,
}: {
  panelRef: React.RefObject<HTMLDivElement | null>;
  listRef: React.RefObject<HTMLUListElement | null>;
  size: 'sm' | 'md' | 'lg';
  coarse: boolean;
  place: ReturnType<typeof useMenuPlacement>;
  rid: string;
  listboxId: string;
  label?: string;
  loading: boolean;
  /** The words of the row under the list, `null` when there is none. */
  status: string | null;
  visible: AutocompleteOption[];
  selectedKey?: string;
  activeIndex: number;
  onPoint: (value: string) => void;
  onChoose: (option: AutocompleteOption) => void;
}) {
  const rows = visible.length;
  return (
    <div
      ref={panelRef}
      // Keeps the focus in the text box: pressing the list (or its scrollbar) must not blur it.
      onMouseDown={(e) => e.preventDefault()}
      style={sx({
        ...menuSurfaceStyle(size, coarse),
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        maxHeight: place?.maxH,
        ...(place ? popupPosition(place) : null),
      })}
    >
      <ul
        ref={listRef}
        id={listboxId}
        role="listbox"
        aria-label={label}
        aria-busy={loading || undefined}
        tabIndex={-1}
        style={sx({
          ...menuListStyle,
          position: 'relative', // so an option's offsetTop is measured from the list
          flex: '1 1 auto',
          minHeight: 0,
          padding: rows ? 'var(--space-1)' : 0,
          overscrollBehavior: 'contain', // don't chain the list's scroll to the page
        })}
      >
        {visible.map((o, i) => (
          <MenuOption
            key={o.value}
            id={`${rid}-opt-${i}`}
            label={o.label}
            selected={o.value === selectedKey}
            active={i === activeIndex}
            disabled={o.disabled}
            coarse={coarse}
            padY={menuRowPadY(coarse, size)}
            // Pointer *move*, not enter: a list that scrolls under a still mouse (the keyboard
            // revealing a row) must not hand the highlight to whatever slid beneath it.
            onPointerMove={() => !o.disabled && onPoint(o.value)}
            onClick={() => onChoose(o)}
          />
        ))}
      </ul>
      {status && (
        // Loading is a lone spinner, no text and no rule above it: a screen reader gets the words from the
        // live region below, and this is for the eye. "No results" is the same row with words.
        <div
          aria-hidden="true"
          style={sx({
            flex: '0 0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: coarse ? 44 : undefined,
            padding: 'var(--space-3)',
            color: 'var(--text-muted)',
            fontSize: coarse ? 'var(--text-base)' : 'var(--text-sm)',
          })}
        >
          {loading ? (
            <span
              style={sx({
                flex: '0 0 auto',
                width: 18,
                height: 18,
                borderRadius: '999px',
                border: '2px solid var(--border-default)',
                borderTopColor: 'var(--text-brand)',
                animation: 'sereno-spin .7s linear infinite',
              })}
            />
          ) : (
            status
          )}
        </div>
      )}
    </div>
  );
}
