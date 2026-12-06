import * as React from 'react';
import { Check } from 'lucide-react';
import { listRadius, rowHalfHeight, rowRadius } from './concentric';
import { sx } from './style';

type Size = 'sm' | 'md' | 'lg';

const OPTION_PAD_Y = { sm: 6, md: 8, lg: 10 } as const;

/** The vertical padding of an option row: finger-sized on touch, by field size on a mouse. */
export function menuRowPadY(coarse: boolean, size: Size): number {
  return coarse ? 12 : OPTION_PAD_Y[size];
}

/** Half the height of a row, as the list and the row itself both need it: the touch row sets its own font size and has a minimum height of 44px. */
const rowHalf = (padY: number, coarse: boolean): string =>
  rowHalfHeight(`${padY}px`, coarse ? 'var(--text-base)' : '1em', 'var(--leading-normal)', coarse ? '22px' : undefined);

/**
 * The look of the floating list shared by `Select` and `Autocomplete`: the surface (border, fill,
 * shadow, radius, type) and the scrolling `<ul>` inside it. One place, so the two cannot drift apart.
 */
export function menuSurfaceStyle(size: Size, coarse: boolean): React.CSSProperties {
  return {
    minWidth: 160,
    background: 'var(--bg-surface)',
    border: 'var(--border-width-hairline) solid var(--border-default)',
    // As round as the rows can follow (#224): at Full the radius token is more than half a row plus the inset.
    borderRadius: listRadius(rowHalf(menuRowPadY(coarse, size), coarse)),
    boxShadow: 'var(--shadow-lg)',
    fontFamily: 'var(--font-body)',
    fontSize: size === 'sm' ? 'var(--text-sm)' : 'var(--text-base)',
  };
}

export const menuListStyle: React.CSSProperties = {
  overflowY: 'auto',
  margin: 0,
  padding: 'var(--space-1)',
  listStyle: 'none',
};

export interface MenuOptionProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, 'children'> {
  label: string;
  selected: boolean;
  active: boolean;
  disabled?: boolean;
  coarse: boolean;
  padY: number;
}

/** One row of the list: the label, a check on the selected one, the hover/active fill. */
export function MenuOption({ label, selected, active, disabled, coarse, padY, style, ...rest }: MenuOptionProps) {
  return (
    <li
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      // The row the cursor is on. The fill below is dropped in forced colors, so the stylesheet draws an outline from this.
      data-active={(active && !disabled) || undefined}
      {...rest}
      style={sx({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 'var(--space-2)',
        minHeight: coarse ? 44 : undefined,
        padding: `${padY}px var(--space-3)`,
        // The radius of the list around it and of the field it opens from (a pill at Full, where the list stops at what its rows can follow), not a token of its own.
        borderRadius: rowRadius(rowHalf(padY, coarse)),
        cursor: disabled ? 'not-allowed' : 'pointer',
        color: disabled ? 'var(--text-disabled)' : 'var(--text-primary)',
        background: active && !disabled ? 'var(--bg-subtle)' : 'transparent',
        fontWeight: selected ? 'var(--weight-semibold)' : 'var(--weight-regular)',
        fontSize: coarse ? 'var(--text-base)' : undefined,
        ...style,
      })}
    >
      <span style={sx({ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' })}>{label}</span>
      {selected && (
        <span style={sx({ display: 'flex', flex: '0 0 auto', color: 'var(--text-brand)' })}>
          <Check size={coarse ? 18 : 16} strokeWidth={2} />
        </span>
      )}
    </li>
  );
}
