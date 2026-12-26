/**
 * What `ColorPicker` needs of colour: hex, RGB and HSL text, hue / saturation / brightness for the area and the sliders, and the CSS
 * gradients it writes and reads back.
 */

export interface Hsv {
  /** Hue, 0 to 360. */
  h: number;
  /** Saturation, 0 to 1. */
  s: number;
  /** Brightness, 0 to 1. */
  v: number;
}

export interface Hsva extends Hsv {
  /** Opacity, 0 to 1. */
  a: number;
}

export type ColorFormat = 'hex' | 'rgb' | 'hsl';
export type GradientType = 'linear' | 'radial' | 'conic';

export interface Stop {
  /** Stays with the stop while it is dragged past another one, so the focus stays with it. */
  id: number;
  color: Hsva;
  /** Position, 0 to 100. */
  at: number;
}

export interface Gradient {
  type: GradientType;
  /** Degrees, as CSS counts them. A radial one has none. */
  angle: number;
  stops: Stop[];
}

export type Paint = Hsva | Gradient;
export const isGradient = (paint: Paint): paint is Gradient => 'stops' in paint;

/** What the picker offers besides an opaque colour. */
export interface PaintFeatures {
  alpha: boolean;
  gradient: boolean;
}

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const byte = (n: number) => Math.round(n).toString(16).padStart(2, '0');

const HEX = /^#?([0-9a-f]+)$/i;

/**
 * `text` as `#rrggbb` (or, with `alpha`, `#rrggbbaa` when it is not opaque) in lower case, or `null` when it is not a hex colour. `short`
 * also takes `#rgb`: not while the text is being typed, where three digits are the start of six.
 */
export function normalizeHex(text: string, { short = false, alpha = false }: { short?: boolean; alpha?: boolean } = {}): string | null {
  let digits = HEX.exec(text.trim())?.[1].toLowerCase();
  if (!digits) return null;
  if (short && (digits.length === 3 || (alpha && digits.length === 4))) digits = Array.from(digits, (c) => c + c).join('');
  if (digits.length === 8 && alpha) return `#${digits.endsWith('ff') ? digits.slice(0, 6) : digits}`;
  return digits.length === 6 ? `#${digits}` : null;
}

function rgbOf(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const alphaOf = (hex: string) => (hex.length === 9 ? parseInt(hex.slice(7), 16) / 255 : 1);
/** `#rrggbb` with the opacity `a`: the two digits are left out when it is opaque. */
export const withAlpha = (hex: string, a: number) => hex.slice(0, 7) + (Math.round(a * 255) < 255 ? byte(a * 255) : '');

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (offset: number) => {
    const k = (offset + h / 60) % 6;
    return byte((v - v * s * clamp(Math.min(k, 4 - k), 0, 1)) * 255);
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`;
}

export const toHex = (color: Hsva) => withAlpha(hsvToHex(color), color.a);

/** The hue of `r`, `g`, `b` (0 to 1) in degrees, or `null` for a grey. */
function hueOf(r: number, g: number, b: number): number | null {
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  if (delta === 0) return null;
  const sector = max === r ? ((g - b) / delta + 6) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return sector * 60;
}

/**
 * A grey has no hue, and black has no saturation either: `keep` supplies them, so that the hue slider and the thumb of the area stay where
 * they were when the colour passes through one.
 */
export function fromHex(hex: string, keep: Hsv): Hsva {
  const [r, g, b] = rgbOf(hex).map((n) => n / 255);
  const max = Math.max(r, g, b);
  const hue = hueOf(r, g, b);
  const a = alphaOf(hex);
  if (max === 0) return { h: keep.h, s: keep.s, v: 0, a };
  if (hue === null) return { h: keep.h, s: 0, v: max, a };
  return { h: hue, s: (max - Math.min(r, g, b)) / max, v: max, a };
}

/** The colour of `hex` (opacity apart) written in `format`. */
export function formatColor(hex: string, format: ColorFormat): string {
  if (!hex) return '';
  if (format === 'hex') return hex.slice(0, 7);
  const [r, g, b] = rgbOf(hex);
  if (format === 'rgb') return `${r}, ${g}, ${b}`;
  const [nr, ng, nb] = [r / 255, g / 255, b / 255];
  const max = Math.max(nr, ng, nb);
  const min = Math.min(nr, ng, nb);
  const l = (max + min) / 2;
  const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
  return `${Math.round(hueOf(nr, ng, nb) ?? 0)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%`;
}

function hslToHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return byte(255 * (l - a * clamp(Math.min(k - 3, 9 - k), -1, 1)));
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

/**
 * Text typed in the value box of the panel, as hex. Besides the chosen `format`, a `#` colour and `rgb()` / `hsl()` written in full are read,
 * so that a colour can be pasted from anywhere.
 */
export function parseColor(text: string, format: ColorFormat, options: { short?: boolean; alpha?: boolean } = {}): string | null {
  const trimmed = text.trim().toLowerCase();
  const call = /^(rgb|hsl)\((.*)\)$/.exec(trimmed);
  if (trimmed.startsWith('#') || (!call && format === 'hex')) return normalizeHex(trimmed, options);
  const kind = call ? call[1] : format;
  const parts = (call ? call[2] : trimmed).split(/[\s,]+/).filter(Boolean);
  if (parts.length !== 3 || !parts.every((p) => /^\d+(\.\d+)?%?$/.test(p))) return null;
  const [x, y, z] = parts.map(parseFloat);
  if (kind === 'rgb') return x <= 255 && y <= 255 && z <= 255 ? `#${byte(x)}${byte(y)}${byte(z)}` : null;
  return x <= 360 && y <= 100 && z <= 100 ? hslToHex(x, y / 100, z / 100) : null;
}

const GRADIENT = /^(linear|radial|conic)-gradient\((.*)\)$/i;
const HEAD: Record<GradientType, RegExp> = {
  linear: /^(-?\d+(?:\.\d+)?)deg$/i,
  radial: /^circle()$/i,
  conic: /^from\s+(-?\d+(?:\.\d+)?)deg$/i,
};
const STOP = /^(#[0-9a-f]+)(?:\s+(\d+(?:\.\d+)?)%)?$/i;

/** The gradients of the form this file writes (hex stops, one angle), or `null`. `keep` supplies the hue of grey stops. */
export function parseGradient(text: string, alpha: boolean, keep?: Paint): Gradient | null {
  const match = GRADIENT.exec(text.trim().replace(/;$/, ''));
  if (!match) return null;
  const type = match[1].toLowerCase() as GradientType;
  const parts = match[2].split(',').map((p) => p.trim());
  const head = HEAD[type].exec(parts[0]);
  if (head) parts.shift();
  const angle = head?.[1] ? ((Math.round(Number(head[1])) % 360) + 360) % 360 : type === 'linear' ? 180 : 0;
  if (parts.length < 2) return null;
  const stops: Stop[] = [];
  for (const [i, part] of parts.entries()) {
    const stop = STOP.exec(part);
    const hex = stop && normalizeHex(stop[1], { short: true, alpha });
    if (!stop || !hex) return null;
    const kept = keep && isGradient(keep) ? keep.stops[i]?.color : keep;
    const at = stop[2] === undefined ? (i * 100) / (parts.length - 1) : Number(stop[2]);
    stops.push({ id: i, color: fromHex(hex, kept ?? { h: 0, s: 1, v: 1 }), at: clamp(Math.round(at), 0, 100) });
  }
  return { type, angle, stops };
}

export const sortedStops = (stops: Stop[]) => [...stops].sort((a, b) => a.at - b.at);
const stopList = (stops: Stop[]) => sortedStops(stops).map((s) => `${toHex(s.color)} ${s.at}%`).join(', ');

export function gradientCss({ type, angle, stops }: Gradient): string {
  if (type === 'radial') return `radial-gradient(circle, ${stopList(stops)})`;
  return `${type}-gradient(${type === 'conic' ? 'from ' : ''}${angle}deg, ${stopList(stops)})`;
}

/** The stops alone, from left to right: what the bar of the stops is painted with. */
export const barCss = (stops: Stop[]) => `linear-gradient(to right, ${stopList(stops)})`;

export const paintCss = (paint: Paint) => (isGradient(paint) ? gradientCss(paint) : toHex(paint));

/** `text` as the value the picker emits, or `null` when it is nothing it can hold. */
export function normalizePaint(text: string, { alpha, gradient }: PaintFeatures, short: boolean): string | null {
  const parsed = gradient ? parseGradient(text, alpha) : null;
  return parsed ? gradientCss(parsed) : normalizeHex(text, { short, alpha });
}

/** The paint of a value `normalizePaint` gave. `keep` is what the thumbs showed before. */
export function readPaint(css: string, { alpha, gradient }: PaintFeatures, keep: Paint): Paint {
  const parsed = gradient ? parseGradient(css, alpha, keep) : null;
  return parsed ?? fromHex(css, isGradient(keep) ? keep.stops[0].color : keep);
}

/** The colour the gradient has at `at`: what a stop added there starts with. */
export function colorAt(stops: Stop[], at: number): Hsva {
  const sorted = sortedStops(stops);
  const next = sorted.findIndex((s) => s.at >= at);
  if (next <= 0) return sorted[next === 0 ? 0 : sorted.length - 1].color;
  const from = sorted[next - 1];
  const to = sorted[next];
  const t = (at - from.at) / (to.at - from.at || 1);
  const a = rgbOf(hsvToHex(from.color));
  const b = rgbOf(hsvToHex(to.color));
  const hex = `#${a.map((n, i) => byte(n + (b[i] - n) * t)).join('')}`;
  return { ...fromHex(hex, from.color), a: from.color.a + (to.color.a - from.color.a) * t };
}

/** Where a gradient starts from a plain colour: the colour, fading to a darker one (a lighter one when it is already dark). */
export function startGradient(color: Hsva): Gradient {
  const other = { ...color, v: color.v > 0.4 ? color.v * 0.5 : 0.85 };
  return {
    type: 'linear',
    angle: 135,
    stops: [
      { id: 0, color, at: 0 },
      { id: 1, color: other, at: 100 },
    ],
  };
}
