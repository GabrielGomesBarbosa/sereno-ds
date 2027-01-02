import * as React from 'react';

/*
 * Drawings of the home page only, not components of the library. They take the colours of the theme from its variables.
 */

const stop = (color: string): React.CSSProperties => ({ stopColor: color });

/** Calm water under a low sun. */
export function CoverArt() {
  const id = React.useId();
  return (
    <svg viewBox="0 0 320 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="hm-art">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={stop('var(--brand-500)')} />
          <stop offset="1" style={stop('var(--accent-400)')} />
        </linearGradient>
      </defs>
      <rect width="320" height="128" fill={`url(#${id})`} />
      <circle cx="238" cy="52" r="26" fill="#fff" opacity="0.85" />
      <path d="M0 78 C 48 62, 96 94, 160 80 S 272 62, 320 76 V128 H0Z" fill="#fff" opacity="0.2" />
      <path d="M0 94 C 60 80, 112 108, 176 96 S 280 82, 320 94 V128 H0Z" fill="#fff" opacity="0.28" />
      <path d="M0 110 C 54 100, 128 122, 200 110 S 292 104, 320 112 V128 H0Z" fill="#fff" opacity="0.4" />
    </svg>
  );
}

const DAYS = [
  { day: 'M', name: 'Monday', value: 6 },
  { day: 'T', name: 'Tuesday', value: 9 },
  { day: 'W', name: 'Wednesday', value: 7 },
  { day: 'T', name: 'Thursday', value: 11 },
  { day: 'F', name: 'Friday', value: 14 },
  { day: 'S', name: 'Saturday', value: 8 },
  { day: 'S', name: 'Sunday', value: 3 },
];

/** Bookings per day: one hue, the busiest day full and labelled, the others a lighter step. */
export function WeekBars() {
  const top = Math.max(...DAYS.map((d) => d.value));
  return (
    <svg viewBox="0 0 280 96" role="img" aria-label={`Bookings this week, busiest on Friday with ${top}`} className="hm-bars">
      {DAYS.map((d, i) => {
        const h = Math.round((d.value / top) * 58);
        const x = i * 40 + 8;
        const y = 76 - h;
        return (
          <g key={d.name}>
            <title>{`${d.name}: ${d.value} bookings`}</title>
            <path d={`M${x} 76 V${y + 4} a4 4 0 0 1 4 -4 h16 a4 4 0 0 1 4 4 V76 Z`} className={d.value === top ? 'hm-bar hm-bar-top' : 'hm-bar'} />
            {d.value === top && (
              <text x={x + 12} y={y - 5} textAnchor="middle" className="hm-bar-value">
                {d.value}
              </text>
            )}
            <text x={x + 12} y="92" textAnchor="middle" className="hm-bar-day">
              {d.day}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** The water at the foot of the first screen. */
export function Waves() {
  return (
    <svg viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true" className="hm-waves">
      <path d="M0 150 C 220 90, 420 190, 700 140 S 1180 70, 1440 130 V260 H0Z" style={{ fill: 'var(--interactive-primary)', opacity: 0.1 }} />
      <path d="M0 196 C 260 146, 520 232, 820 188 S 1240 140, 1440 180 V260 H0Z" style={{ fill: 'var(--interactive-accent)', opacity: 0.14 }} />
      <path d="M0 232 C 300 196, 600 258, 900 228 S 1280 206, 1440 226 V260 H0Z" style={{ fill: 'var(--interactive-primary)', opacity: 0.12 }} />
    </svg>
  );
}
