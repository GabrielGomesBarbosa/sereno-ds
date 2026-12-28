'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import { sx } from '../_internal/style';
import { acquireScrollLock } from '../_internal/scrollLock';
import { useCoarsePointer } from '../_internal/useCoarsePointer';
import { useMenuPlacement } from '../_internal/useMenuPlacement';
import { useOutsidePress } from '../_internal/useOutsidePress';
import { useRevealActive } from '../_internal/useRevealActive';
import { popupPosition } from '../_internal/popupPosition';
import { MenuOption, menuListStyle, menuRowPadY, menuSurfaceStyle } from '../_internal/MenuOption';
import { Field } from '../_internal/Field';
import { fieldA11y } from '../_internal/fieldA11y';
import { fieldBoxStyle } from './_internal/fieldBoxStyle';
import { fieldBoxProps } from './_internal/fieldFrame';
import { SelectSheet } from './_internal/SelectSheet';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/**
 * Single-choice select - a hand-rolled listbox (token-styled, full keyboard
 * support) so it looks and behaves the same in every browser. On a mouse it's
 * an anchored dropdown; on touch it opens as a bottom sheet with finger-sized
 * rows.
 *
 * Value contract: `value` / `defaultValue` + `onValueChange(value)` - a plain
 * string, not a DOM event.
 */
export interface SelectProps {
  label?: string;
  hint?: string;
  /** Error message; also turns the control red. */
  error?: string;
  required?: boolean;
  options?: SelectOption[];
  /** Shown in muted text on the trigger when nothing is selected. */
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  /** Controlled value. */
  value?: string;
  /** Uncontrolled initial value. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Form field name - mirrored to a hidden input so the value can be submitted. */
  name?: string;
  id?: string;
  containerStyle?: React.CSSProperties;
  /**
   * Accessible name for the trigger. Only needed when there's no visible
   * `label` (e.g. a compact row where the context is already clear visually,
   * a day name next to a "start time" / "end time" pair): `Field` only
   * renders a `<label>` when `label` is set, so without either the trigger
   * has no accessible name at all. Takes precedence over `label` if both are
   * set - don't pass both.
   */
  'aria-label'?: string;
  /** Reserve the hint/error row's height even with neither set - stops the
   *  field from growing the moment a validation message appears. */
  preserveHelperSpace?: boolean;
}

// ── Custom listbox ──────────────────────────────────────────────────────────
function CustomSelect({
  rid,
  label,
  ariaLabel,
  options,
  value,
  placeholder,
  size,
  error,
  disabled,
  coarse,
  fieldAria,
  onCommit,
}: {
  rid: string;
  /** The field label - shown as the sheet header on touch so the picker has context. */
  label?: string;
  /** Falls back to `label` when there's no visible one at all. */
  ariaLabel?: string;
  options: SelectOption[];
  value: string;
  placeholder?: string;
  size: NonNullable<SelectProps['size']>;
  error: boolean;
  disabled?: boolean;
  /** Touch: open as a bottom sheet with finger-sized rows instead of a dropdown. */
  coarse: boolean;
  /** `aria-invalid` / `aria-describedby` tying the trigger to the field's hint / error line. */
  fieldAria: ReturnType<typeof fieldA11y>;
  onCommit: (v: string) => void;
}) {
  const listboxId = `${rid}-listbox`;
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLUListElement>(null);
  const typeahead = React.useRef<{ str: string; timer: number }>({ str: '', timer: 0 });
  // A <label htmlFor> forwards a fully-trusted click to this button (detail:1),
  // indistinguishable from a direct one - but its *pointerdown* landed on the
  // label, not here. So only toggle when the press actually started on the box.
  const pressedAt = React.useRef(0);

  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const [mounted, setMounted] = React.useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- portal target is client-only
  React.useEffect(() => setMounted(true), []);
  // Where the dropdown sits (inline under the field, or portalled to the body inside a Dialog): see
  // `useMenuPlacement`. The touch sheet needs no anchoring.
  const place = useMenuPlacement({
    open,
    disabled: coarse,
    anchorRef: triggerRef,
    panelRef,
    itemCount: options.length,
    onDismiss: () => setOpen(false),
  });

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const firstEnabled = () => options.findIndex((o) => !o.disabled);
  const lastEnabled = () => {
    for (let i = options.length - 1; i >= 0; i--) if (!options[i].disabled) return i;
    return -1;
  };
  const nextEnabled = (from: number, dir: 1 | -1) => {
    let i = from;
    for (let step = 0; step < options.length; step++) {
      i += dir;
      if (i < 0 || i >= options.length) return from;
      if (!options[i].disabled) return i;
    }
    return from;
  };

  // Close on outside pointerdown (the touch sheet uses its own scrim instead).
  useOutsidePress(open && !coarse, [triggerRef, panelRef], () => setOpen(false));

  // The touch sheet is a modal surface - lock the page scroll behind it. Through the shared lock,
  // so a Select inside a Dialog (two held at once) frees the page whichever lets go first.
  React.useEffect(() => {
    if (!open || !coarse) return;
    return acquireScrollLock();
  }, [open, coarse]);

  // Keep the active option in view, the first time the list opens too (SS-568): see `useRevealActive`.
  useRevealActive(open, activeIndex >= 0 ? `${rid}-opt-${activeIndex}` : null, place);

  const openMenu = () => {
    if (disabled) return;
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : firstEnabled());
    setOpen(true);
  };
  const closeMenu = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus({ preventScroll: true });
  };
  const choose = (i: number) => {
    const o = options[i];
    if (!o || o.disabled) return;
    onCommit(o.value);
    closeMenu();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!open) return openMenu();
        setActiveIndex((i) => nextEnabled(i < 0 ? -1 : i, 1));
        return;
      case 'ArrowUp':
        e.preventDefault();
        if (!open) return openMenu();
        setActiveIndex((i) => nextEnabled(i < 0 ? options.length : i, -1));
        return;
      case 'Home':
        if (open) {
          e.preventDefault();
          setActiveIndex(firstEnabled());
        }
        return;
      case 'End':
        if (open) {
          e.preventDefault();
          setActiveIndex(lastEnabled());
        }
        return;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (!open) return openMenu();
        choose(activeIndex);
        return;
      case 'Escape':
        if (open) {
          e.preventDefault();
          // Only the list closes: a Dialog around the field keeps its own Esc for the next press.
          // (`stopImmediate...` too: React may listen on `document`, where the Dialog listens as well.)
          e.stopPropagation();
          e.nativeEvent.stopImmediatePropagation();
          closeMenu();
        }
        return;
      case 'Tab':
        if (open) setOpen(false);
        return;
      default:
        if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const ta = typeahead.current;
          ta.str += e.key.toLowerCase();
          window.clearTimeout(ta.timer);
          ta.timer = window.setTimeout(() => (ta.str = ''), 500);
          const match = options.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(ta.str));
          if (match >= 0) {
            if (!open) openMenu();
            setActiveIndex(match);
          }
        }
    }
  };

  const hasValue = !!selected;
  const rowPadY = menuRowPadY(coarse, size);

  const listStyleBase: React.CSSProperties = { ...menuSurfaceStyle(size, coarse), ...menuListStyle };
  const optionRows = options.map((o, i) => (
    <MenuOption
      key={o.value}
      id={`${rid}-opt-${i}`}
      label={o.label}
      selected={o.value === value}
      active={i === activeIndex}
      disabled={o.disabled}
      coarse={coarse}
      padY={rowPadY}
      onPointerEnter={() => !o.disabled && setActiveIndex(i)}
      onClick={() => choose(i)}
    />
  ));

  // The mouse dropdown, under the field or, inside a Dialog, portalled: the same list either way.
  const dropdown = place && (
    <ul ref={panelRef} id={listboxId} role="listbox" tabIndex={-1} style={sx({ ...listStyleBase, ...popupPosition(place), maxHeight: place.maxH })}>
      {optionRows}
    </ul>
  );

  return (
    <div style={sx({ position: 'relative', width: '100%' })}>
      <button
        ref={triggerRef}
        type="button"
        id={rid}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={open && activeIndex >= 0 ? `${rid}-opt-${activeIndex}` : undefined}
        aria-label={ariaLabel}
        {...fieldAria}
        aria-disabled={disabled || undefined}
        disabled={disabled}
        onPointerDown={() => {
          pressedAt.current = Date.now();
        }}
        onMouseDown={(e) => {
          // Take focus without the browser scrolling us into view.
          e.preventDefault();
          triggerRef.current?.focus({ preventScroll: true });
        }}
        onClick={() => {
          // Only toggle when the press started on this button - a click forwarded
          // from the field <label>, or synthesised by the keyboard, never set
          // pressedAt (keyboard is handled in onKeyDown).
          if (Date.now() - pressedAt.current > 500) return;
          pressedAt.current = 0;
          if (open) closeMenu(false);
          else openMenu();
        }}
        onKeyDown={onKeyDown}
        {...fieldBoxProps(open)}
        style={fieldBoxStyle(size, error, !!disabled)}
      >
        <span
          style={sx({
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: hasValue ? 'inherit' : 'var(--text-muted)',
          })}
        >
          {hasValue ? selected!.label : placeholder ?? 'Select…'}
        </span>
        <span
          aria-hidden="true"
          style={sx({
            display: 'flex',
            flex: '0 0 auto',
            color: 'var(--text-muted)',
            transition: 'transform var(--duration-fast) var(--ease-standard)',
            transform: open ? 'rotate(180deg)' : 'none',
          })}
        >
          <ChevronDown size={16} strokeWidth={1.75} />
        </span>
      </button>

      {open && mounted && coarse &&
        createPortal(
          <SelectSheet label={label} listboxId={listboxId} panelRef={panelRef} listStyle={listStyleBase} onClose={() => closeMenu()}>
            {optionRows}
          </SelectSheet>,
          document.body,
        )}
      {open && !coarse && place?.strategy === 'inline' && dropdown}
      {open && !coarse && mounted && place?.strategy === 'fixed' && createPortal(dropdown, document.body)}
    </div>
  );
}

/**
 * `ref` reaches the hidden `<input type="hidden">` that mirrors the selected
 * value (rendered only when `name` is set - pass it, as `register()` does).
 * Enough for `getValues()` / `trigger()` / `setFocus()`, but a plain
 * `{...register(name)}` spread still won't validate on change: this hidden
 * input never dispatches a native `input`/`change` event, and `onValueChange`
 * hands back a plain string, not a `ChangeEvent` - wire it through
 * `Controller`, or call the registered `onChange` yourself from
 * `onValueChange`.
 */
export const Select = React.forwardRef<HTMLInputElement, SelectProps>(function Select({
  label,
  hint,
  error,
  required,
  options = [],
  placeholder,
  size = 'md',
  disabled,
  value: valueProp,
  defaultValue,
  onValueChange,
  name,
  id,
  containerStyle,
  'aria-label': ariaLabel,
  preserveHelperSpace,
}: SelectProps, ref) {
  const reactId = React.useId();
  const rid = id || reactId;
  const isControlled = valueProp !== undefined;
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? '');
  const value = isControlled ? valueProp! : internalValue;
  const coarse = useCoarsePointer();

  const commit = React.useCallback(
    (v: string) => {
      if (!isControlled) setInternalValue(v);
      onValueChange?.(v);
    },
    [isControlled, onValueChange],
  );

  return (
    <Field label={label} hint={hint} error={error} required={required} requiredExposed htmlFor={rid} style={containerStyle} preserveHelperSpace={preserveHelperSpace}>
      <CustomSelect
        rid={rid}
        label={label}
        ariaLabel={ariaLabel}
        options={options}
        value={value}
        placeholder={placeholder}
        size={size}
        error={!!error}
        disabled={disabled}
        coarse={coarse}
        fieldAria={fieldA11y(rid, { hint, error, required })}
        onCommit={commit}
      />
      {name && <input ref={ref} type="hidden" name={name} value={value} />}
    </Field>
  );
});

Select.displayName = 'Select';
