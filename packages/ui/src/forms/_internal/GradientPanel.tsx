'use client';

import * as React from 'react';
import { ArrowLeftRight, Minus, Plus } from 'lucide-react';
import { IconButton } from '../../core/IconButton';
import { alphaOf, barCss, clamp, colorAt, fromHex, gradientCss, normalizeHex, sortedStops, toHex, type Gradient, type Stop } from './color';
import { chipPaint, column, heading, NumberBox, row, Segmented, useTypedValue, ValueBox } from './ColorControls';
import type { ColorText } from './colorText';

export interface GradientPanelProps {
  gradient: Gradient;
  onGradient: (next: Gradient) => void;
  /** The stop last touched: its thumb is drawn bigger. */
  selected: number;
  onSelect: (id: number) => void;
  /** Opens the colour editor of a stop. */
  onEdit: (id: number) => void;
  alpha: boolean;
  disabled: boolean;
  text: ColorText;
}

/** How far the two ends of the angle are from the middle of the preview, in px at scaling 1. */
const ARM = 52;

/** The text box of one stop's colour. */
function StopColor({ stop, label, alpha, disabled, onStop }: { stop: Stop; label: string; alpha: boolean; disabled: boolean; onStop: (next: Stop) => void }) {
  const typed = useTypedValue(
    toHex(stop.color).slice(0, 7),
    (value, final) => normalizeHex(value, { short: final, alpha }),
    (next) => onStop({ ...stop, color: { ...fromHex(next, stop.color), a: next.length === 9 ? alphaOf(next) : stop.color.a } }),
  );
  return (
    <ValueBox
      style={{ flex: 1 }}
      invalid={typed.invalid}
      input={{
        'aria-label': label,
        'aria-invalid': typed.invalid || undefined,
        disabled,
        value: typed.text,
        onChange: (e) => typed.change(e.target.value),
        onBlur: typed.commit,
        onKeyDown: (e) => {
          if (e.key === 'Enter') typed.commit();
        },
      }}
    />
  );
}

/** The editor of a gradient: preview and angle, type, the bar of the stops and their list. */
export function GradientPanel({ gradient, onGradient, selected, onSelect, onEdit, alpha, disabled, text }: GradientPanelProps) {
  const bar = React.useRef<HTMLDivElement>(null);
  const { type, angle, stops } = gradient;
  const ordered = sortedStops(stops);
  const turns = type !== 'radial';
  const x = Math.sin((angle * Math.PI) / 180) * ARM;
  const y = -Math.cos((angle * Math.PI) / 180) * ARM;
  const end = (dx: number, dy: number): React.CSSProperties => ({
    left: `calc(50% + ${dx.toFixed(2)}px * var(--scaling))`,
    top: `calc(50% + ${dy.toFixed(2)}px * var(--scaling))`,
  });

  const setStop = (next: Stop) => onGradient({ ...gradient, stops: stops.map((s) => (s.id === next.id ? next : s)) });
  const addStop = (at: number) => {
    const id = Math.max(...stops.map((s) => s.id)) + 1;
    onSelect(id);
    onGradient({ ...gradient, stops: [...stops, { id, at, color: colorAt(stops, at) }] });
  };
  /** In the middle of the widest gap. */
  const addInGap = () => {
    let from = ordered[0];
    let to = ordered[1];
    for (let i = 1; i < ordered.length; i++) {
      if (ordered[i].at - ordered[i - 1].at > to.at - from.at) [from, to] = [ordered[i - 1], ordered[i]];
    }
    addStop(Math.round((from.at + to.at) / 2));
  };
  const removeStop = (id: number) => {
    if (stops.length > 2) onGradient({ ...gradient, stops: stops.filter((s) => s.id !== id) });
  };

  const turnTo = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const degrees = (Math.atan2(e.clientX - rect.left - rect.width / 2, rect.top + rect.height / 2 - e.clientY) * 180) / Math.PI;
    onGradient({ ...gradient, angle: (Math.round(degrees) + 360) % 360 });
  };
  const along = (clientX: number) => {
    const rect = bar.current?.getBoundingClientRect();
    return rect?.width ? Math.round(clamp((clientX - rect.left) / rect.width, 0, 1) * 100) : null;
  };

  const onStopKeyDown = (stop: Stop) => (e: React.KeyboardEvent) => {
    if (disabled) return;
    const step = e.shiftKey ? 10 : 1;
    let at: number;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') at = stop.at - step;
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') at = stop.at + step;
    else if (e.key === 'Home') at = 0;
    else if (e.key === 'End') at = 100;
    else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      removeStop(stop.id);
      return;
    } else if (e.key === 'Enter') {
      e.preventDefault();
      onEdit(stop.id);
      return;
    } else return;
    e.preventDefault();
    setStop({ ...stop, at: clamp(at, 0, 100) });
  };

  return (
    <div style={column}>
      <div
        className="sereno-color-chip sereno-color-preview"
        onPointerDown={(e) => {
          if (disabled || !turns || e.button !== 0) return;
          e.preventDefault();
          e.currentTarget.setPointerCapture?.(e.pointerId);
          turnTo(e);
        }}
        onPointerMove={(e) => {
          if (!disabled && turns && e.currentTarget.hasPointerCapture?.(e.pointerId)) turnTo(e);
        }}
        style={{ ...chipPaint(gradientCss(gradient)), cursor: turns && !disabled ? 'grab' : 'default', touchAction: turns ? 'none' : 'auto' }}
      >
        {turns && (
          <>
            <span aria-hidden className="sereno-color-axis" style={{ transform: `translate(-50%, -50%) rotate(${angle - 90}deg)` }} />
            <span aria-hidden className="sereno-color-thumb" style={end(-x, -y)} />
            <span
              role="slider"
              tabIndex={disabled ? -1 : 0}
              className="sereno-color-thumb"
              aria-label={text.angle}
              aria-valuemin={0}
              aria-valuemax={359}
              aria-valuenow={angle}
              aria-valuetext={`${angle}°`}
              aria-disabled={disabled || undefined}
              onKeyDown={(e) => {
                const step = e.shiftKey ? 15 : 1;
                const by = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? step : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -step : 0;
                if (!by || disabled) return;
                e.preventDefault();
                onGradient({ ...gradient, angle: (angle + by + 360) % 360 });
              }}
              style={end(x, y)}
            />
          </>
        )}
      </div>

      <Segmented
        label={text.gradientType}
        value={type}
        disabled={disabled}
        options={[
          { value: 'linear', label: text.linear },
          { value: 'radial', label: text.radial },
          { value: 'conic', label: text.conic },
        ]}
        onChange={(next) => onGradient({ ...gradient, type: next })}
      />

      <div style={row}>
        {turns && (
          <NumberBox
            label={text.angle}
            value={angle}
            max={360}
            suffix="°"
            disabled={disabled}
            onValue={(next) => onGradient({ ...gradient, angle: next % 360 })}
            style={{ flex: '0 0 calc(76px * var(--scaling))' }}
          />
        )}
        <span style={{ flex: 1 }} />
        <IconButton
          variant="secondary"
          size="sm"
          label={text.reverse}
          disabled={disabled}
          onClick={() => onGradient({ ...gradient, stops: stops.map((s) => ({ ...s, at: 100 - s.at })) })}
        >
          <ArrowLeftRight size={16} strokeWidth={1.75} aria-hidden />
        </IconButton>
      </div>

      {/* A press on the bar adds a stop there; the thumbs are dragged, or moved with the arrows. */}
      <div
        ref={bar}
        className="sereno-color-chip sereno-color-stops"
        onPointerDown={(e) => {
          if (disabled || e.button !== 0 || e.target !== e.currentTarget) return;
          const at = along(e.clientX);
          if (at !== null) addStop(at);
        }}
        style={chipPaint(barCss(stops))}
      >
        {/* In the order the stops were made, not of their positions: a thumb that moved in the DOM would lose the focus and the drag. Its
            number is still the one of its position. */}
        {stops.map((stop) => {
          const i = ordered.indexOf(stop);
          return (
            <span
              key={stop.id}
              role="slider"
              data-autofocus={i === 0 || undefined}
              tabIndex={disabled ? -1 : 0}
              className="sereno-color-thumb sereno-color-stop"
              data-selected={stop.id === selected || undefined}
              aria-label={text.stopPosition(i + 1)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={stop.at}
              aria-valuetext={`${stop.at}%`}
              aria-disabled={disabled || undefined}
              onFocus={() => onSelect(stop.id)}
              onKeyDown={onStopKeyDown(stop)}
              onPointerDown={(e) => {
                if (disabled || e.button !== 0) return;
                e.preventDefault();
                e.currentTarget.setPointerCapture?.(e.pointerId);
                e.currentTarget.focus({ preventScroll: true });
                onSelect(stop.id);
              }}
              onPointerMove={(e) => {
                if (disabled || !e.currentTarget.hasPointerCapture?.(e.pointerId)) return;
                const at = along(e.clientX);
                if (at !== null) setStop({ ...stop, at });
              }}
              style={{ left: `${stop.at}%`, backgroundColor: toHex(stop.color) }}
            />
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        <div style={row}>
          <span style={heading}>{text.stops}</span>
          <button type="button" className="sereno-color-add" aria-label={text.addStop} disabled={disabled} onClick={addInGap}>
            <Plus size={14} strokeWidth={2} aria-hidden />
            {text.addStop}
          </button>
        </div>
        {ordered.map((stop, i) => (
          <div key={stop.id} role="group" aria-label={text.stop(i + 1)} style={row}>
            <button
              type="button"
              data-edit={stop.id}
              className="sereno-color-swatch sereno-color-chip"
              aria-label={text.editStop(i + 1)}
              title={text.editStop(i + 1)}
              disabled={disabled}
              onClick={() => onEdit(stop.id)}
              style={{ ...chipPaint(toHex(stop.color)), flex: '0 0 auto' }}
            />
            <StopColor stop={stop} label={text.stopColor(i + 1)} alpha={alpha} disabled={disabled} onStop={setStop} />
            {alpha && (
              <NumberBox
                label={text.stopOpacity(i + 1)}
                value={Math.round(stop.color.a * 100)}
                max={100}
                suffix="%"
                disabled={disabled}
                onValue={(next) => setStop({ ...stop, color: { ...stop.color, a: next / 100 } })}
                style={{ flex: '0 0 calc(62px * var(--scaling))' }}
              />
            )}
            <IconButton size="sm" label={text.removeStop(i + 1)} disabled={disabled || stops.length <= 2} onClick={() => removeStop(stop.id)}>
              <Minus size={16} strokeWidth={1.75} aria-hidden />
            </IconButton>
          </div>
        ))}
      </div>
    </div>
  );
}
