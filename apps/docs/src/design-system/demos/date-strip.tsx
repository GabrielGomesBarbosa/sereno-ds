'use client';

import * as React from 'react';
import { Button, CalendarLegend, type DateAvailability, DateStrip, Dialog, Skeleton } from '@sereno-ds/ui';
import { useClientNow } from './_shared';

const box: React.CSSProperties = { maxWidth: 420, display: 'flex', flexDirection: 'column', gap: 12 };
const note: React.CSSProperties = { margin: 0, fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' };

const LEGEND = [
  { label: 'Many times free', availability: 'many' as const },
  { label: 'Few times free', availability: 'few' as const },
];

/** `n` days from `from`, as "YYYY-MM-DD". */
function iso(from: Date, n = 0): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Sample data for 90 days, the same on every run: a pattern of many, few and nothing free.
const LEVELS: DateAvailability[] = ['many', 'many', 'few', 'many', 'none', 'few', 'many', 'few'];
const levelsFrom = (now: Date) => Object.fromEntries(Array.from({ length: 90 }, (_, i) => [iso(now, i), LEVELS[i % LEVELS.length]]));
const sundaysFrom = (now: Date) => Array.from({ length: 90 }, (_, i) => i).filter((i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i).getDay() === 0).map((i) => iso(now, i));

// The days depend on today, which only the browser knows: the server would render the day of the build.
function Client({ children }: { children: (now: Date) => React.ReactNode }) {
  const now = useClientNow();
  return now ? children(now) : <Skeleton variant="block" height={140} style={{ maxWidth: 420 }} />;
}

function Basic({ now }: { now: Date }) {
  const [day, setDay] = React.useState(iso(now));
  return (
    <div style={box}>
      <DateStrip value={day} onChange={setDay} min={iso(now)} availability={levelsFrom(now)} locale="en" />
      <CalendarLegend items={LEGEND} />
    </div>
  );
}

function Limits({ now }: { now: Date }) {
  return (
    <div style={box}>
      <DateStrip min={iso(now, 2)} max={iso(now, 20)} locale="en" />
      <p style={note}>Bookings open in two days and close twenty days from today.</p>
    </div>
  );
}

function ClosedAndUnavailable({ now }: { now: Date }) {
  return (
    <div style={box}>
      <DateStrip min={iso(now)} closed={sundaysFrom(now)} unavailable={[iso(now, 2), iso(now, 3)]} availability={levelsFrom(now)} locale="en" />
      <CalendarLegend items={LEGEND} />
    </div>
  );
}

function Month({ now }: { now: Date }) {
  const [day, setDay] = React.useState(iso(now, 1));
  return (
    <div style={box}>
      <DateStrip defaultView="month" value={day} onChange={setDay} min={iso(now)} closed={sundaysFrom(now)} availability={levelsFrom(now)} locale="en" />
      <CalendarLegend items={LEGEND} />
    </div>
  );
}

function OnScreen({ now }: { now: Date }) {
  const [range, setRange] = React.useState('');
  return (
    <div style={box}>
      <DateStrip min={iso(now)} onRangeChange={(from, to) => setRange(`${from} to ${to}`)} locale="en" />
      <p style={note}>Load: {range}</p>
    </div>
  );
}

function InDialog({ now }: { now: Date }) {
  const [open, setOpen] = React.useState(false);
  const [day, setDay] = React.useState(iso(now));
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Pick a day</Button>
      <Dialog open={open} onClose={() => setOpen(false)}>
        <Dialog.Header title="New booking" description="The days with a mark still have room." />
        <Dialog.Body>
          <DateStrip value={day} onChange={setDay} min={iso(now)} availability={levelsFrom(now)} locale="en" />
        </Dialog.Body>
        <Dialog.Footer>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Back
          </Button>
          <Button onClick={() => setOpen(false)}>Continue</Button>
        </Dialog.Footer>
      </Dialog>
    </div>
  );
}

const demo = (Demo: React.FC<{ now: Date }>) => {
  function DateStripDemo() {
    return <Client>{(now) => <Demo now={now} />}</Client>;
  }
  return DateStripDemo;
};

export const dateStripDemos: Record<string, React.FC> = {
  basic: demo(Basic),
  limits: demo(Limits),
  closed: demo(ClosedAndUnavailable),
  month: demo(Month),
  range: demo(OnScreen),
  dialog: demo(InDialog),
};
