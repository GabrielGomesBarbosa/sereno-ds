'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, X } from 'lucide-react';
import { IconButton } from '../core/IconButton';
import { Field } from '../_internal/Field';
import { fieldA11y } from '../_internal/fieldA11y';
import { sx } from '../_internal/style';
import { useIsoLayoutEffect } from '../_internal/useIsoLayoutEffect';
import { Tabs } from '../navigation/Tabs';
import {
  formatColor,
  isGradient,
  normalizeHex,
  normalizePaint,
  paintCss,
  parseColor,
  readPaint,
  sortedStops,
  startGradient,
  toHex,
  withAlpha,
  type ColorFormat,
  type Gradient,
  type Hsva,
  type Paint,
} from './_internal/color';
import { chipPaint, column, heading, inputStyle, row, Swatches, useTypedValue, ValueBox, type SwatchItem, type ValueInput } from './_internal/ColorControls';
import { ColorPanel } from './_internal/ColorPanel';
import { COLOR_TEXT } from './_internal/colorText';
import { fieldBoxStyle } from './_internal/fieldBoxStyle';
import { fieldBoxProps } from './_internal/fieldFrame';
import { GradientPanel } from './_internal/GradientPanel';
import { useFieldPopover } from './_internal/useFieldPopover';

/** A preset colour of `ColorPicker`, with the name a screen reader says for it. */
export interface ColorSwatch {
  /** `#rrggbb` (or `#rgb`); with `alpha` also `#rrggbbaa`, with `gradient` also a CSS gradient. */
  value: string;
  label: string;
}

export interface ColorPickerProps {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  /** Controlled value: `#rrggbb` (`#rgb` is read too), `#rrggbbaa` with `alpha`, a CSS gradient with `gradient`. `''` for none yet. */
  value?: string;
  /** Uncontrolled initial value. */
  defaultValue?: string;
  /** Fires with the value in lower case, as it is picked or typed, and with `''` when the text is emptied and left. */
  onChange?: (value: string) => void;
  /** Adds the opacity slider. A colour that is not opaque is `#rrggbbaa`. */
  alpha?: boolean;
  /** Adds the Gradient tab: linear, radial and angular gradients, emitted as CSS. */
  gradient?: boolean;
  /** Preset colours under the picker: values, or `{ value, label }` so that a screen reader says a name. */
  swatches?: ReadonlyArray<string | ColorSwatch>;
  /** Makes the swatches "Saved", with a button that hands the current value over. Keeping it is up to the app: add it to `swatches`. */
  onAddSwatch?: (value: string) => void;
  /** Draws the picker in the page, under the label, with no popover. */
  inline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  /** `name` of the value, for a plain form. */
  name?: string;
  id?: string;
  /** Of the text box, after the typed text is applied: react-hook-form's `field.onBlur`. */
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  /** The language of the built-in texts. Default `'pt-BR'`. */
  locale?: 'pt-BR' | 'en';
  /** Reserve the hint/error row's height even with neither set. */
  preserveHelperSpace?: boolean;
  containerStyle?: React.CSSProperties;
}

/** Where the thumbs start when there is no colour yet: the pure red corner. */
const EMPTY: Hsva = { h: 0, s: 1, v: 1, a: 1 };
const PANEL_WIDTH = 'calc(272px * var(--scaling))';
// A row of a gradient stop holds its position, colour and opacity side by side.
const GRADIENT_PANEL_WIDTH = 'calc(320px * var(--scaling))';

/** What `el` can be seen in: the window, less what the scrolling or clipping boxes around it cut off (an app's own scrolling content). */
function visibleBounds(el: HTMLElement) {
  const bounds = { top: 0, left: 0, bottom: window.innerHeight, right: document.documentElement.clientWidth || window.innerWidth };
  for (let node = el.parentElement; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(node);
    if (!/auto|scroll|hidden|clip/.test(`${overflowX} ${overflowY}`)) continue;
    const box = node.getBoundingClientRect();
    bounds.top = Math.max(bounds.top, box.top);
    bounds.left = Math.max(bounds.left, box.left);
    bounds.bottom = Math.min(bounds.bottom, box.bottom);
    bounds.right = Math.min(bounds.right, box.right);
  }
  return bounds;
}
const AS_WRITTEN = /^#([0-9a-f]{6}|[0-9a-f]{8})$/i;
/** The swatch button: the height of the field less its 1px border and 1px of air, above and below. */
const SWATCH_SIZE = {
  sm: 'calc(var(--control-height-sm) - 4px)',
  md: 'calc(var(--control-height-md) - 4px)',
  lg: 'calc(var(--control-height-lg) - 4px)',
} as const;

const surface: React.CSSProperties = {
  boxSizing: 'border-box',
  background: 'var(--bg-surface)',
  border: 'var(--border-width-hairline) solid var(--border-default)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--space-3)',
};

/**
 * A colour field: the value in a text box, and a swatch button that opens the picker (a saturation and brightness area, a hue slider, the
 * eye dropper where the browser has one, the value in HEX, RGB or HSL and preset swatches). `alpha` adds opacity and `gradient` a tab of
 * linear, radial and angular gradients. `inline` draws the picker in the page instead. The `ref` is the text box.
 */
export const ColorPicker = React.forwardRef<HTMLInputElement, ColorPickerProps>(function ColorPicker(
  { label, hint, error, required, value, defaultValue, onChange, alpha = false, gradient = false, swatches, onAddSwatch, inline = false, size = 'md', disabled = false, name, id, onBlur, locale = 'pt-BR', preserveHelperSpace, containerStyle },
  ref,
) {
  const copy = COLOR_TEXT[locale];
  const generatedId = React.useId();
  const rid = id || generatedId;
  const features = { alpha, gradient };

  const [inner, setInner] = React.useState(() => normalizePaint(defaultValue ?? '', features, true) ?? '');
  const css = value !== undefined ? normalizePaint(value, features, true) ?? '' : inner;

  // The thumbs are remembered apart from the value: a hex cannot say which hue a grey was dragged from, nor which stop is which. When the
  // value is not what they stand for (set by a parent, or a change that was refused), they are read from the value instead.
  const [memory, setMemory] = React.useState<Paint>(() => (css ? readPaint(css, features, EMPTY) : EMPTY));
  const paint = css && paintCss(memory) !== css ? readPaint(css, features, memory) : memory;

  const [format, setFormat] = React.useState<ColorFormat>('hex');
  const [lastGradient, setLastGradient] = React.useState<Gradient | null>(null);
  const [selected, setSelected] = React.useState(0);
  const [editing, setEditing] = React.useState<number | null>(null);
  const ordered = isGradient(paint) ? sortedStops(paint.stops) : [];
  const editingIndex = ordered.findIndex((s) => s.id === editing);
  const editingStop = editingIndex >= 0 ? ordered[editingIndex] : null;
  const editingId = editingStop?.id ?? null;

  const emit = (next: string) => {
    if (next === css) return;
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  // The control of the form field: the text box of the field, or, inline, the value box of the picker (written in the chosen format).
  const inFormat = inline && !isGradient(paint);
  const main = useTypedValue(
    inFormat ? formatColor(css, format) : value !== undefined && AS_WRITTEN.test(value) && css ? value : css,
    (text, final) => {
      if (!text.trim()) return final ? '' : null;
      const colour = inFormat ? parseColor(text, format, { short: final, alpha }) : null;
      // Six digits typed in the value box keep the opacity of the box next to it.
      if (colour) return colour.length === 7 && css && !isGradient(paint) ? withAlpha(colour, paint.a) : colour;
      return normalizePaint(text, features, final);
    },
    (next) => {
      if (next) setMemory(readPaint(next, features, paint));
      emit(next);
    },
  );
  const pick = (next: Paint) => {
    main.reset();
    setMemory(next);
    emit(paintCss(next));
  };
  const pickStop = (color: Hsva) => {
    if (isGradient(paint)) pick({ ...paint, stops: paint.stops.map((s) => (s.id === editingId ? { ...s, color } : s)) });
  };

  const setKind = (kind: string) => {
    setEditing(null);
    if (kind === 'gradient' && !isGradient(paint)) pick(lastGradient ?? startGradient(paint));
    if (kind === 'solid' && isGradient(paint)) {
      setLastGradient(paint);
      pick(sortedStops(paint.stops)[0].color);
    }
  };

  // What the swatches under the picker are: colours while a colour is being edited, gradients on the Gradient tab.
  const showsGradient = isGradient(paint) && !editingStop;
  const swatchItems: SwatchItem[] = (swatches ?? []).flatMap((item) => {
    const swatch = typeof item === 'string' ? { value: item, label: item } : item;
    const normal = showsGradient ? normalizePaint(swatch.value, features, true) : normalizeHex(swatch.value, { short: true, alpha });
    // On the Gradient tab a plain colour is left out: it normalises to a hex.
    return normal && normal.startsWith('#') !== showsGradient ? [{ css: normal, label: swatch.label }] : [];
  });
  const current = editingStop ? toHex(editingStop.color) : css;
  const pickSwatch = (next: string) => {
    const picked = readPaint(next, features, editingStop ? editingStop.color : paint);
    if (editingStop && !isGradient(picked)) pickStop(picked);
    else pick(picked);
  };

  const rootRef = React.useRef<HTMLDivElement>(null);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const popoverRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  // What changes the height of the picker: it is placed again when this does.
  const layoutKey = `${showsGradient ? ordered.length : 'colour'}-${editingId}-${swatchItems.length}`;
  const { open, setOpen, close, place, portalled, fitTop, onBoxKeyDown, onPopoverKeyDown } = useFieldPopover({
    rootRef,
    boxRef,
    popoverRef,
    returnFocusRef: triggerRef,
    layoutKey,
  });
  const shownPopover = !inline && open && place !== null;

  // The popover keeps its own width and is taller than a list, so it is placed by hand, from its measured size. Across: its right edge on
  // the field's (where the swatch button is), moved as far as it takes to stay in sight. Down: under the field, else above it, else as far
  // up as it needs (the portalled one does that with `fitTop`). "In sight" is inside the window and inside whatever scrolls around the
  // field, which would cut an inline popover off.
  const [spot, setSpot] = React.useState<{ left: number; top: number; maxHeight?: number }>({ left: 0, top: 0 });
  useIsoLayoutEffect(() => {
    const popover = popoverRef.current;
    const box = boxRef.current;
    if (!shownPopover || !popover || !box) return;
    const GAP = 6;
    const EDGE = 8;
    const fixed = place.strategy === 'fixed';
    const field = box.getBoundingClientRect();
    const width = popover.offsetWidth;
    // Its full height, also when a smaller room has cut it down.
    const full = popover.scrollHeight + popover.offsetHeight - popover.clientHeight;
    const bounds = visibleBounds(fixed ? document.body : popover);
    // Never a sliver: in a box smaller than this it is cut off either way.
    const room = Math.max(240, bounds.bottom - bounds.top - 2 * EDGE);
    const height = Math.min(full, room);
    const left = Math.max(bounds.left + EDGE, Math.min(field.right - width, bounds.right - width - EDGE));
    const below = field.bottom + GAP;
    const above = field.top - GAP - height;
    const top =
      below + height <= bounds.bottom - EDGE ? below : above >= bounds.top + EDGE ? above : Math.max(bounds.top + EDGE, bounds.bottom - EDGE - height);
    setSpot({ left: fixed ? left : left - field.left, top: top - field.top, maxHeight: !fixed && full > room ? room : undefined });
  }, [shownPopover, place, layoutKey]);

  React.useEffect(() => {
    if (shownPopover) popoverRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
  }, [shownPopover]);

  // Into the colour of a stop: the focus goes to its area. Back out: to the swatch of that stop.
  const returnToStop = React.useRef<number | null>(null);
  React.useEffect(() => {
    const content = contentRef.current;
    if (editingId !== null) content?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
    else if (returnToStop.current !== null) {
      content?.querySelector<HTMLElement>(`[data-edit="${returnToStop.current}"]`)?.focus({ preventScroll: true });
      returnToStop.current = null;
    }
  }, [editingId]);

  const message = error ?? (main.invalid ? (gradient ? copy.invalidGradient : alpha ? copy.invalidAlpha : copy.invalid) : undefined);
  const control: ValueInput = {
    ref,
    id: rid,
    value: main.text,
    disabled,
    ...fieldA11y(rid, { hint, error: message, required }),
    onChange: (e) => main.change(e.target.value),
    onKeyDown: (e) => {
      if (e.key === 'Enter') main.commit();
    },
    onBlur: (e) => {
      main.commit();
      onBlur?.(e);
    },
  };

  const closeButton = !inline && (
    <IconButton size="sm" label={copy.close} onClick={close}>
      <X size={16} strokeWidth={1.75} aria-hidden />
    </IconButton>
  );
  const picker = (
    <div ref={contentRef} style={column}>
      {editingStop ? (
        <div style={row}>
          <IconButton
            size="sm"
            label={copy.back}
            onClick={() => {
              returnToStop.current = editingStop.id;
              setEditing(null);
            }}
          >
            <ChevronLeft size={16} strokeWidth={1.75} aria-hidden />
          </IconButton>
          <span style={heading}>{copy.stop(editingIndex + 1)}</span>
          {closeButton}
        </div>
      ) : (
        gradient && (
          <div style={row}>
            <Tabs value={isGradient(paint) ? 'gradient' : 'solid'} onChange={setKind}>
              <Tabs.List aria-label={copy.fillType} style={{ flex: 1, minWidth: 0 }}>
                <Tabs.Tab value="solid" disabled={disabled}>
                  {copy.solid}
                </Tabs.Tab>
                <Tabs.Tab value="gradient" disabled={disabled}>
                  {copy.gradient}
                </Tabs.Tab>
              </Tabs.List>
            </Tabs>
            {closeButton}
          </div>
        )
      )}

      {isGradient(paint) && !editingStop ? (
        <>
          <GradientPanel
            gradient={paint}
            onGradient={pick}
            selected={selected}
            onSelect={setSelected}
            onEdit={(stop) => {
              setSelected(stop);
              setEditing(stop);
            }}
            alpha={alpha}
            disabled={disabled}
            text={copy}
          />
          {inline && <ValueBox invalid={!!message} input={{ ...control, 'aria-label': label ? undefined : copy.cssValue }} />}
        </>
      ) : (
        <ColorPanel
          color={editingStop ? editingStop.color : (paint as Hsva)}
          hex={current}
          onColor={editingStop ? pickStop : pick}
          alpha={alpha}
          format={format}
          onFormat={setFormat}
          control={inline && !editingStop ? { input: { ...control, 'aria-label': label ? undefined : copy.value[format] }, invalid: !!message } : undefined}
          disabled={disabled}
          text={copy}
        />
      )}

      <Swatches items={swatchItems} current={current} onPick={pickSwatch} onAdd={onAddSwatch} disabled={disabled} text={copy} />
    </div>
  );

  const panelWidth = gradient ? GRADIENT_PANEL_WIDTH : PANEL_WIDTH;
  const renderPopover = (position: React.CSSProperties) => (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={label || copy.panel}
      tabIndex={-1}
      onKeyDown={portalled ? onPopoverKeyDown : undefined}
      style={sx({
        ...surface,
        width: panelWidth,
        maxWidth: 'calc(100vw - var(--space-4))',
        maxHeight: 'calc(100vh - var(--space-4))',
        overflowY: 'auto',
        ...position,
        boxShadow: 'var(--shadow-lg)',
        outline: 'none',
        color: 'var(--text-primary)',
      })}
    >
      {picker}
    </div>
  );

  return (
    <Field label={label} hint={hint} error={message} required={required} requiredExposed htmlFor={rid} style={containerStyle} preserveHelperSpace={preserveHelperSpace}>
      {inline ? (
        <div style={sx({ ...surface, width: panelWidth, maxWidth: '100%' })}>
          {picker}
          {name && <input type="hidden" name={name} value={css} disabled={disabled} />}
        </div>
      ) : (
        <div ref={rootRef} style={{ position: 'relative', width: '100%' }}>
          {/* The pointer over the box is a text caret, and the box itself has the `text` cursor. */}
          <div
            ref={boxRef}
            onKeyDown={(e) => {
              if (!open) setEditing(null); // opened again, it starts on the gradient, not on a stop left behind
              onBoxKeyDown(e);
            }}
            {...fieldBoxProps(open)}
            style={{ ...fieldBoxStyle(size, !!message, disabled), cursor: disabled ? 'not-allowed' : 'text', paddingRight: 'var(--border-width-hairline)' }}
          >
            <input
              type="text"
              name={name}
              placeholder="#RRGGBB"
              spellCheck={false}
              autoComplete="off"
              aria-label={label ? undefined : copy.color}
              {...control}
              style={inputStyle}
            />
            <button
              ref={triggerRef}
              type="button"
              className="sereno-color-trigger sereno-color-chip"
              disabled={disabled}
              aria-label={label ? `${copy.pick}: ${label}` : copy.pick}
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => {
                setEditing(null);
                setOpen((was) => !was);
              }}
              // 1px of air inside the 1px border of the field, above, below and at the right, whatever --scaling makes it; the corner is
              // the field's minus those 2px.
              style={{
                ...chipPaint(css),
                flex: '0 0 auto',
                width: SWATCH_SIZE[size],
                height: SWATCH_SIZE[size],
                borderRadius: 'max(0px, calc(var(--radius-control) - 2px))',
              }}
            />
          </div>

          {/* Taller than a list, it may open over the top of the page: above a sticky header there, and still under a Dialog (1000). */}
          {open && place?.strategy === 'inline' && renderPopover({ position: 'absolute', top: spot.top, left: spot.left, zIndex: 100, ...(spot.maxHeight && { maxHeight: spot.maxHeight }) })}
          {open && place?.strategy === 'fixed' &&
            createPortal(
              // Above the Dialog (1000), level with the other portalled popups.
              renderPopover({ position: 'fixed', top: fitTop ?? place.top, left: spot.left, zIndex: 1100 }),
              document.body,
            )}
        </div>
      )}
    </Field>
  );
});

ColorPicker.displayName = 'ColorPicker';
