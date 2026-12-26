'use client';

import * as React from 'react';
import { Field } from '../_internal/Field';
import { fieldA11y, fieldLabelId } from '../_internal/fieldA11y';
import { mergeRefs } from '../_internal/mergeRefs';
import { sx } from '../_internal/style';
import { CONTROL_HEIGHT } from './_internal/fieldBoxStyle';
import { fieldFrameVars } from './_internal/fieldFrame';

export interface OtpInputProps {
  /** Visible name of the whole field, and the accessible name of the group ("Código"). */
  label: string;
  /** The name of one box for a screen reader, such as `Dígito 3 de 6`. */
  digitLabel: (index: number, total: number) => string;
  /** Controlled value: the digits typed so far, left to right with no gaps. */
  value?: string;
  /** Uncontrolled initial value. */
  defaultValue?: string;
  /** Fires with the digits on every change. */
  onChange?: (value: string) => void;
  /**
   * Called with the code when the person enters the last digit (typed, pasted or autofilled), so a form can confirm by itself. Not for a value
   * set from outside, nor for a keystroke that leaves the code as it was.
   */
  onComplete?: (code: string) => void;
  /** How many digits. Default 6. */
  length?: number;
  /** The height and width of each box. `sm`, `md` and `lg` are the control heights of the other fields. Default `xl`, a code is the one thing on its screen. */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Draws the boxes in groups of this many, with a dash between them. `0` (default), or the length or more: one group. */
  groupSize?: number;
  /** The label is not drawn; it still names the group. For a screen whose title already says what to type. */
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  /** Focuses the first empty box when the field appears, also inside a `Dialog`. */
  autoFocus?: boolean;
  /** `name` of the code, for a plain form. */
  name?: string;
  /** Of the first box. */
  id?: string;
  /** When the focus leaves the field, not when it moves between its boxes: react-hook-form's `field.onBlur`. */
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  /** Reserve the hint/error row's height even with neither set. */
  preserveHelperSpace?: boolean;
  containerStyle?: React.CSSProperties;
}

const digitsOf = (text: string) => text.replace(/\D/g, '');

/** The box of each size and its digit. */
const BOX = { ...CONTROL_HEIGHT, xl: 'var(--control-height-xl)' };
const DIGIT_SIZE = { sm: 'var(--text-base)', md: 'var(--text-lg)', lg: 'var(--text-xl)', xl: 'var(--text-2xl)' };

/**
 * A one-time code, one box per digit: for a code sent by e-mail or SMS, or shown by an authenticator app. Typing moves on, Backspace on an
 * empty box goes back, the arrows move, and a pasted code or a phone's autofill is spread across the boxes. The value is a string of digits.
 * The `ref` is the first box.
 */
export const OtpInput = React.forwardRef<HTMLInputElement, OtpInputProps>(function OtpInput(
  { label, digitLabel, value, defaultValue = '', onChange, onComplete, length = 6, size = 'xl', groupSize = 0, hideLabel = false, hint, error, required, disabled = false, autoFocus = false, name, id, onBlur, preserveHelperSpace, containerStyle },
  ref,
) {
  const generatedId = React.useId();
  const rid = id || generatedId;
  const [inner, setInner] = React.useState(defaultValue);
  const code = digitsOf(value ?? inner).slice(0, length);

  const groupRef = React.useRef<HTMLDivElement>(null);
  const focusBox = React.useCallback((index: number) => {
    const boxes = groupRef.current?.querySelectorAll('input');
    const box = boxes?.[Math.min(Math.max(index, 0), boxes.length - 1)];
    box?.focus();
    box?.select();
  }, []);

  // A turn later than the mount: a `Dialog` that is opening pulls the focus into its panel after the fields in it have mounted.
  const appeared = React.useRef({ autoFocus, typed: code.length });
  React.useEffect(() => {
    if (!appeared.current.autoFocus) return;
    const timer = setTimeout(() => focusBox(appeared.current.typed), 0);
    return () => clearTimeout(timer);
  }, [focusBox]);

  // A code that had digits and was emptied (a wrong one): start again from the first box, as soon as it can take the focus.
  const previous = React.useRef(code);
  const restart = React.useRef(false);
  React.useEffect(() => {
    if (code) restart.current = false;
    else if (previous.current) restart.current = true;
    previous.current = code;
    if (restart.current && !disabled) {
      restart.current = false;
      focusBox(0);
    }
  }, [code, disabled, focusBox]);

  const emit = (next: string) => {
    if (next === code) return;
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  const remove = (at: number) => emit(code.slice(0, at) + code.slice(at + 1));

  /** Writes `digits` from box `at` on, never leaving a gap, and moves past what was written. A whole code starts at the first box. */
  const write = (at: number, digits: string) => {
    const start = digits.length >= length ? 0 : Math.min(at, code.length);
    const next = (code.slice(0, start) + digits + code.slice(start + digits.length)).slice(0, length);
    emit(next);
    focusBox(start + digits.length);
    if (next.length === length && next !== code) onComplete?.(next);
  };

  const onBoxChange = (at: number, raw: string) => {
    if (raw === '') {
      remove(at); // the digit was deleted: the ones after it close the gap
      return;
    }
    // Typed beside the digit that was there and not over it (it was not selected): the new one counts.
    const there = code[at];
    const typed = there && raw.length === 2 && raw.includes(there) ? raw.replace(there, '') : raw;
    const digits = digitsOf(typed);
    if (digits) write(at, digits); // anything else is ignored
  };

  const onBoxKeyDown = (at: number, e: React.KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Backspace' && !code[at] && at > 0) {
      e.preventDefault();
      remove(at - 1);
      focusBox(at - 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      focusBox(at + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  };

  const a11y = fieldA11y(rid, { hint, error, required });

  return (
    <Field
      label={hideLabel ? undefined : label}
      hint={hint}
      error={error}
      required={required}
      requiredExposed
      htmlFor={rid}
      style={containerStyle}
      preserveHelperSpace={preserveHelperSpace}
    >
      <div
        ref={groupRef}
        role="group"
        aria-labelledby={hideLabel ? undefined : fieldLabelId(rid)}
        aria-label={hideLabel ? label : undefined}
        // Never wider than the field, also when `containerStyle` centres it and it is sized by its boxes.
        style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', maxWidth: '100%', minWidth: 0 }}
      >
        {Array.from({ length }, (_, at) => {
          const filled = !!code[at] && !error;
          return (
            <React.Fragment key={at}>
              {groupSize > 0 && at > 0 && at % groupSize === 0 && (
                <span
                  aria-hidden
                  style={{
                    flex: '0 0 auto',
                    width: 'calc(12px * var(--scaling))',
                    height: 'calc(2px * var(--scaling))',
                    borderRadius: 'var(--radius-pill)',
                    background: 'var(--border-strong)',
                  }}
                />
              )}
              {/* The frame is the one of every text field (`.sereno-field`); a box that has its digit takes the brand colour. */}
              <div
                className="sereno-field"
                style={sx({
                  ...fieldFrameVars(!!error),
                  ...(filled ? { '--sd-bd': 'var(--border-brand)' } : {}),
                  display: 'flex',
                  // As wide as tall, and narrower where the row does not fit. A `width`, not a flex basis: a centred row takes its size from it.
                  flex: '0 1 auto',
                  width: BOX[size],
                  minWidth: 0,
                  height: BOX[size],
                  borderRadius: 'var(--radius-control)',
                  borderWidth: 'var(--border-width-hairline)',
                  borderStyle: 'solid',
                  background: disabled ? 'var(--interactive-disabled-bg)' : filled ? 'var(--bg-brand-soft)' : 'var(--bg-surface)',
                  transition: 'var(--transition-control)',
                })}
              >
                <input
                  ref={at === 0 ? mergeRefs(ref) : undefined}
                  id={at === 0 ? rid : `${rid}-${at}`}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  size={1}
                  // Only the first box takes the whole code from a phone's autofill.
                  autoComplete={at === 0 ? 'one-time-code' : 'off'}
                  aria-label={digitLabel(at + 1, length)}
                  {...a11y}
                  disabled={disabled}
                  value={code[at] ?? ''}
                  onChange={(e) => onBoxChange(at, e.target.value)}
                  onKeyDown={(e) => onBoxKeyDown(at, e)}
                  onPaste={(e) => {
                    e.preventDefault();
                    const digits = digitsOf(e.clipboardData.getData('text'));
                    if (digits) write(at, digits);
                  }}
                  onFocus={(e) => e.target.select()}
                  onBlur={(e) => {
                    if (!groupRef.current?.contains(e.relatedTarget)) onBlur?.(e);
                  }}
                  style={{
                    width: '100%',
                    minWidth: 0,
                    margin: 0,
                    padding: 0,
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    borderRadius: 'inherit',
                    textAlign: 'center',
                    fontFamily: 'var(--font-body)',
                    fontSize: DIGIT_SIZE[size],
                    fontWeight: 'var(--weight-semibold)',
                    fontVariantNumeric: 'tabular-nums',
                    color: disabled ? 'var(--text-disabled)' : 'var(--text-primary)',
                    caretColor: 'var(--text-brand)',
                    cursor: disabled ? 'not-allowed' : 'text',
                  }}
                />
              </div>
            </React.Fragment>
          );
        })}
      </div>
      {name && <input type="hidden" name={name} value={code} disabled={disabled} />}
    </Field>
  );
});

OtpInput.displayName = 'OtpInput';
