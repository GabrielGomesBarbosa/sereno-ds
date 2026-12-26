'use client';

import * as React from 'react';
import { Pipette } from 'lucide-react';
import { IconButton } from '../../core/IconButton';
import { sx } from '../../_internal/style';
import { alphaOf, clamp, formatColor, fromHex, hsvToHex, normalizeHex, parseColor, type ColorFormat, type Hsva } from './color';
import { column, NumberBox, row, Segmented, useTypedValue, ValueBox, type ValueInput } from './ColorControls';
import type { ColorText } from './colorText';

export interface ColorPanelProps {
  /** Where the thumbs are. */
  color: Hsva;
  /** The colour as `#rrggbb` or `#rrggbbaa`, or `''` when there is none yet. */
  hex: string;
  onColor: (next: Hsva) => void;
  /** Offers the opacity slider and box. */
  alpha: boolean;
  format: ColorFormat;
  onFormat: (next: ColorFormat) => void;
  /** Inline, the value box is the control of the form field: its attributes, and whether what is in it is wrong. */
  control?: { input: ValueInput; invalid: boolean };
  disabled: boolean;
  text: ColorText;
}

interface EyeDropperWindow {
  EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> };
}

const noSubscription = () => () => {};

/** The editor of one colour: the saturation and brightness area, the sliders, the eye dropper and the value. It holds no colour. */
export function ColorPanel({ color, hex, onColor, alpha, format, onFormat, control, disabled, text }: ColorPanelProps) {
  const thumb = React.useRef<HTMLDivElement>(null);
  // Only Chromium has it, and a server has no window: false until the client says otherwise, so the markup of both agrees.
  const hasEyeDropper = React.useSyncExternalStore(noSubscription, () => 'EyeDropper' in window, () => false);
  const hue = hsvToHex({ h: color.h, s: 1, v: 1 });
  const solid = hsvToHex(color);
  const s = Math.round(color.s * 100);
  const v = Math.round(color.v * 100);
  const a = Math.round(color.a * 100);

  const own = useTypedValue(
    formatColor(hex, format),
    (typed, final) => parseColor(typed, format, { short: final, alpha }),
    // An opacity typed with the colour is taken; six digits leave it as it was.
    (next) => onColor({ ...fromHex(next, color), a: next.length === 9 ? alphaOf(next) : color.a }),
  );
  const change = (next: Hsva) => {
    own.reset();
    onColor(next);
  };

  const pickAt = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    change({ ...color, s: clamp((e.clientX - rect.left) / rect.width, 0, 1), v: 1 - clamp((e.clientY - rect.top) / rect.height, 0, 1) });
  };

  const onThumbKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    const step = e.shiftKey ? 0.1 : 0.01;
    const next = { ...color };
    if (e.key === 'ArrowLeft') next.s -= step;
    else if (e.key === 'ArrowRight') next.s += step;
    else if (e.key === 'ArrowUp') next.v += step;
    else if (e.key === 'ArrowDown') next.v -= step;
    else if (e.key === 'PageUp') next.v += 0.1;
    else if (e.key === 'PageDown') next.v -= 0.1;
    else if (e.key === 'Home') next.s = 0;
    else if (e.key === 'End') next.s = 1;
    else return;
    e.preventDefault(); // the page must not scroll under the thumb
    change({ ...next, s: clamp(next.s, 0, 1), v: clamp(next.v, 0, 1) });
  };

  const pickFromScreen = async () => {
    try {
      const { sRGBHex } = await new (window as unknown as EyeDropperWindow).EyeDropper().open();
      const picked = normalizeHex(sRGBHex);
      if (picked) change({ ...fromHex(picked, color), a: color.a });
    } catch {
      // Escape pressed on the eye dropper: nothing was picked.
    }
  };

  const ownInput: ValueInput = {
    'aria-label': text.value[format],
    'aria-invalid': own.invalid || undefined,
    disabled,
    value: own.text,
    onChange: (e) => own.change(e.target.value),
    onBlur: own.commit,
    onKeyDown: (e) => {
      if (e.key === 'Enter') own.commit();
    },
  };

  return (
    <div style={column}>
      {/* The press and the drag are on the whole area, the keyboard is on the thumb. */}
      <div
        className="sereno-color-area"
        onPointerDown={(e) => {
          if (disabled || e.button !== 0) return;
          e.preventDefault(); // no text selection while dragging
          e.currentTarget.setPointerCapture?.(e.pointerId);
          thumb.current?.focus({ preventScroll: true });
          pickAt(e);
        }}
        onPointerMove={(e) => {
          if (!disabled && e.currentTarget.hasPointerCapture?.(e.pointerId)) pickAt(e);
        }}
        style={{
          position: 'relative',
          height: 'calc(160px * var(--scaling))',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: hue,
          cursor: disabled ? 'not-allowed' : 'crosshair',
          touchAction: 'none',
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <div
          ref={thumb}
          data-autofocus
          role="slider"
          tabIndex={disabled ? -1 : 0}
          className="sereno-color-thumb"
          aria-label={text.area}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={s}
          aria-valuetext={text.areaValue(s, v)}
          aria-disabled={disabled || undefined}
          onKeyDown={onThumbKeyDown}
          style={{ left: `${color.s * 100}%`, top: `${(1 - color.v) * 100}%`, backgroundColor: solid }}
        />
      </div>

      <div style={{ ...row, gap: 'var(--space-3)' }}>
        {hasEyeDropper && (
          <IconButton variant="secondary" size="sm" label={text.eyeDropper} disabled={disabled} onClick={pickFromScreen}>
            <Pipette size={16} strokeWidth={1.75} aria-hidden />
          </IconButton>
        )}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <input
            type="range"
            className="sereno-color-range sereno-color-hue"
            min={0}
            max={360}
            step={1}
            value={Math.round(color.h)}
            disabled={disabled}
            aria-label={text.hue}
            aria-valuetext={`${Math.round(color.h)}°`}
            onChange={(e) => change({ ...color, h: Number(e.target.value) })}
            style={sx({ '--sd-thumb': hue })}
          />
          {alpha && (
            <input
              type="range"
              className="sereno-color-range sereno-color-alpha"
              min={0}
              max={100}
              step={1}
              value={a}
              disabled={disabled}
              aria-label={text.opacity}
              aria-valuetext={`${a}%`}
              onChange={(e) => change({ ...color, a: Number(e.target.value) / 100 })}
              style={sx({ '--sd-thumb': solid })}
            />
          )}
        </div>
      </div>

      <Segmented
        label={text.format}
        value={format}
        disabled={disabled}
        options={[
          { value: 'hex', label: 'HEX' },
          { value: 'rgb', label: 'RGB' },
          { value: 'hsl', label: 'HSL' },
        ]}
        onChange={(next) => {
          own.reset();
          onFormat(next);
        }}
      />
      <div style={row}>
        <ValueBox style={{ flex: 1 }} invalid={control ? control.invalid : own.invalid} input={control ? control.input : ownInput} />
        {alpha && (
          <NumberBox
            label={text.opacity}
            value={a}
            max={100}
            suffix="%"
            disabled={disabled}
            onValue={(next) => change({ ...color, a: next / 100 })}
            style={{ flex: '0 0 calc(68px * var(--scaling))' }}
          />
        )}
      </div>
    </div>
  );
}
