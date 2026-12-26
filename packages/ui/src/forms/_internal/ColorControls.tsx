'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { sx } from '../../_internal/style';
import { clamp } from './color';
import type { ColorText } from './colorText';
import { fieldBoxStyle } from './fieldBoxStyle';
import { fieldBoxProps } from './fieldFrame';

/** The small pieces the panels of `ColorPicker` share: the text boxes, the segmented choice and the preset colours. */

/**
 * A text box that shows a value and takes typing: `parse` says what the text means (`final` when the box is left or Enter is pressed), and
 * text that means nothing is dropped on leaving.
 */
export function useTypedValue(shown: string, parse: (text: string, final: boolean) => string | null, onValue: (next: string) => void) {
  const [typed, setTyped] = React.useState<string | null>(null);
  return {
    text: typed ?? shown,
    invalid: typed !== null && typed.trim() !== '' && parse(typed, false) === null,
    reset: () => setTyped(null),
    change: (text: string) => {
      setTyped(text);
      const next = parse(text, false);
      if (next !== null) onValue(next);
    },
    commit: () => {
      if (typed === null) return;
      const next = parse(typed, true);
      if (next !== null) onValue(next);
      setTyped(null);
    },
  };
}

/** The background of a chip (a swatch, the trigger, a preview): the paint over the checkerboard of `.sereno-color-chip`. */
export function chipPaint(css: string): React.CSSProperties {
  const image = css.startsWith('#') ? `linear-gradient(${css}, ${css})` : css || 'linear-gradient(var(--bg-sunken), var(--bg-sunken))';
  return sx({ '--sd-paint': image });
}

export const column: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' };
export const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 'var(--space-2)' };
export const heading: React.CSSProperties = sx({
  flex: 1,
  fontFamily: 'var(--font-body)',
  fontSize: 'var(--text-xs)',
  fontWeight: 'var(--fw-semibold)',
  color: 'var(--text-secondary)',
});

export const inputStyle: React.CSSProperties = {
  flex: 1,
  width: '100%',
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 'none',
  outline: 'none',
  background: 'transparent',
  fontFamily: 'var(--font-body)',
  fontSize: 'inherit',
  lineHeight: 1.2,
  color: 'inherit',
  textOverflow: 'ellipsis',
};

export type ValueInput = React.InputHTMLAttributes<HTMLInputElement> & { ref?: React.Ref<HTMLInputElement> };

/** A small bordered text box of the panel. */
export function ValueBox({ input, invalid = false, style }: { input: ValueInput; invalid?: boolean; style?: React.CSSProperties }) {
  const disabled = !!input.disabled;
  return (
    <div
      {...fieldBoxProps(false)}
      style={{
        ...fieldBoxStyle('sm', invalid, disabled),
        cursor: disabled ? 'not-allowed' : 'text',
        minWidth: 0,
        paddingLeft: 'var(--space-2)',
        paddingRight: 'var(--space-2)',
        ...style,
      }}
    >
      <input type="text" spellCheck={false} autoComplete="off" {...input} style={inputStyle} />
    </div>
  );
}

/** A whole number from 0 to `max`, typed or stepped with the arrows (ten at a time with Shift). */
export function NumberBox({
  label,
  value,
  max,
  suffix,
  onValue,
  disabled,
  style,
  onFocus,
  onBlur,
}: {
  label: string;
  value: number;
  max: number;
  suffix: string;
  onValue: (next: number) => void;
  disabled: boolean;
  style?: React.CSSProperties;
  onFocus?: () => void;
  onBlur?: () => void;
}) {
  const typed = useTypedValue(
    `${value}${suffix}`,
    (text) => {
      const digits = /^\s*(\d+)\s*[%°]?\s*$/.exec(text)?.[1];
      return digits !== undefined && Number(digits) <= max ? digits : null;
    },
    (next) => onValue(Number(next)),
  );
  return (
    <ValueBox
      invalid={typed.invalid}
      style={style}
      input={{
        'aria-label': label,
        'aria-invalid': typed.invalid || undefined,
        inputMode: 'numeric',
        disabled,
        value: typed.text,
        onChange: (e) => typed.change(e.target.value),
        onFocus,
        onBlur: () => {
          typed.commit();
          onBlur?.();
        },
        onKeyDown: (e) => {
          if (e.key === 'Enter') typed.commit();
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
          e.preventDefault();
          typed.reset();
          onValue(clamp(value + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1), 0, max));
        },
      }}
    />
  );
}

/** One of a few choices, all on screen. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (next: T) => void;
  disabled: boolean;
}) {
  return (
    <div role="group" aria-label={label} className="sereno-color-segment">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className="sereno-color-segment-item"
          aria-pressed={o.value === value}
          disabled={disabled}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export interface SwatchItem {
  /** The value it picks, as the picker emits it. */
  css: string;
  label: string;
}

/** The preset colours. With `onAdd` they are the saved ones, under a heading with the button that saves the current one. */
export function Swatches({
  items,
  current,
  onPick,
  onAdd,
  disabled,
  text,
}: {
  items: SwatchItem[];
  current: string;
  onPick: (css: string) => void;
  onAdd?: (css: string) => void;
  disabled: boolean;
  text: ColorText;
}) {
  if (items.length === 0 && !onAdd) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      {onAdd && (
        <div style={row}>
          <span style={heading}>{text.saved}</span>
          <button
            type="button"
            className="sereno-color-add"
            aria-label={text.addSwatch}
            disabled={disabled || !current || items.some((i) => i.css === current)}
            onClick={() => onAdd(current)}
          >
            <Plus size={14} strokeWidth={2} aria-hidden />
            {text.add}
          </button>
        </div>
      )}
      {items.length > 0 && (
        <div role="group" aria-label={onAdd ? text.saved : text.swatches} className="sereno-color-swatches">
          {items.map((item, i) => (
            <button
              key={`${item.css}-${i}`}
              type="button"
              className="sereno-color-swatch sereno-color-chip"
              aria-label={item.label}
              title={item.label}
              aria-pressed={item.css === current}
              disabled={disabled}
              onClick={() => onPick(item.css)}
              style={chipPaint(item.css)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
