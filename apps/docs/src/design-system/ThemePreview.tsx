'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { createTheme, type Theme } from '@sereno-ds/tokens/theme';
import { Alert, Badge, Button, Card, DatePicker, Dialog, Input, Select, StatCard, Switch, Table, Tabs, ToastProvider, useToast } from '@sereno-ds/ui';
import { CalendarCheck, Info } from 'lucide-react';
import { localFontCss } from './fonts';
import { parsePreviewParams } from './previewParams';

/**
 * The page a theme is shown on (#201): one realistic screen of real components, painted with the theme the URL describes
 * (see `previewParams.ts` for the parameters). It is the target of the iframe of the playground (#203), and it is also a page of its own.
 *
 * How a theme reaches the page: the CSS of `createTheme()` goes in a `<style>` at the end of `<head>`, so it comes after `tokens.css` and wins.
 * It sets the variables on `:root`, which is what makes the popups (Select, DatePicker, Dialog, Toast, all portalled to `<body>`) follow the theme
 * too. When the playground changes a choice it sends a message (`{ type: 'sereno-theme', search }`, the same query string) instead of reloading
 * the iframe, so nothing flickers and the open popups stay open.
 *
 * The light/dark choice is made on `<body>`, not on `<html>`: this page is same origin with the docs, `next-themes` keeps the docs' own choice in
 * `localStorage` and a preview that changed it would flip the docs shell around the iframe.
 */

const STYLE_ID = 'sereno-theme-preview';
/** The messages between the playground and this page: the playground sends `{ type: THEME_MESSAGE, search }`, this page says `{ type: READY_MESSAGE }` once it listens. */
export const THEME_MESSAGE = 'sereno-theme';
export const READY_MESSAGE = 'sereno-theme-ready';

const col: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' };
const row: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-3)' };
const heading: React.CSSProperties = { margin: 0, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' };
const muted: React.CSSProperties = { margin: 0, fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' };

const CLIENTS = [
  { id: 'c1', name: 'Marina Alves', sessions: 12, status: 'success', label: 'Active' },
  { id: 'c2', name: 'Carlos Dias', sessions: 1, status: 'warning', label: 'New' },
  { id: 'c3', name: 'Helena Costa', sessions: 3, status: 'error', label: 'At risk' },
] as const;

const SERVICES = [
  { value: 'first', label: 'First session (50 min)' },
  { value: 'follow', label: 'Follow-up (30 min)' },
  { value: 'group', label: 'Group session (90 min)' },
];

function Screen() {
  const { toast } = useToast();
  const [service, setService] = React.useState('first');
  const [date, setDate] = React.useState('');
  const [reminder, setReminder] = React.useState(true);
  const [tab, setTab] = React.useState('clients');
  const [dialog, setDialog] = React.useState(false);

  return (
    <main style={{ ...col, gap: 'var(--space-6)', maxWidth: 960, margin: '0 auto', padding: 'var(--space-5) var(--gutter-mobile)' }}>
      <header style={{ ...row, justifyContent: 'space-between' }}>
        <div style={{ ...col, gap: 'var(--space-1)' }}>
          <h1 style={{ ...heading, fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-bold)' }}>This week</h1>
          <p style={muted}>Your agenda at a glance.</p>
        </div>
        <Button iconLeft={<CalendarCheck size={16} strokeWidth={1.75} />} onClick={() => setDialog(true)}>
          New appointment
        </Button>
      </header>

      <section aria-label="Summary" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 'var(--space-3)' }}>
        <StatCard label="Appointments" value={48} hint="6 more than last week" />
        <StatCard tone="success" label="Confirmed" value={39} hint="All set" />
        <StatCard tone="warning" label="Pending" value={7} hint="Waiting for a reply" />
        <StatCard label="Occupancy" value="75%" hint="6 of 8 slots taken" progress={{ percent: 75, label: 'Occupied slots' }} />
      </section>

      <Alert tone="info" title="Reminders are on" icon={<Info size={18} strokeWidth={1.75} />} action={<Button size="sm" variant="secondary">Review</Button>}>
        Clients get a message 24 hours before each session, from the template <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.92em' }}>reminder_24h</code>.
      </Alert>

      <Card padding="lg" style={col}>
        <h2 style={{ ...heading, fontSize: 'var(--text-lg)', fontWeight: 'var(--weight-semibold)' }}>Book a session</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)' }}>
          <Input label="Full name" placeholder="Marina Alves" />
          <Select label="Service" value={service} onValueChange={setService} options={SERVICES} />
          <DatePicker label="Date" value={date} onChange={setDate} locale="en" />
        </div>
        <Switch label="Send a reminder" description="24 hours before the session." checked={reminder} onChange={(e) => setReminder(e.target.checked)} />
        <div style={row}>
          <Button onClick={() => toast.success('Booking saved', { description: 'The client was notified.' })}>Save</Button>
          <Button variant="secondary">Cancel</Button>
          <Button variant="accent">Share link</Button>
          <Button variant="ghost">Skip</Button>
          <Button variant="error">Delete</Button>
          <Button variant="link">Learn more</Button>
        </div>
      </Card>

      <Card padding="lg" style={col}>
        <Tabs value={tab} onChange={setTab}>
          <Tabs.List>
            <Tabs.Tab value="clients">Clients</Tabs.Tab>
            <Tabs.Tab value="services">Services</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="clients" style={{ marginTop: 'var(--space-4)' }}>
            <Table caption="Clients">
              <Table.Head>
                <Table.Row>
                  <Table.HeaderCell>Client</Table.HeaderCell>
                  <Table.HeaderCell align="right">Sessions</Table.HeaderCell>
                  <Table.HeaderCell>Status</Table.HeaderCell>
                </Table.Row>
              </Table.Head>
              <Table.Body>
                {CLIENTS.map((c) => (
                  <Table.Row key={c.id}>
                    <Table.Cell>{c.name}</Table.Cell>
                    <Table.Cell align="right">{c.sessions}</Table.Cell>
                    <Table.Cell>
                      <Badge tone={c.status}>{c.label}</Badge>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </Tabs.Panel>
          <Tabs.Panel value="services" style={{ marginTop: 'var(--space-4)' }}>
            <p style={muted}>First session, follow-up and group session.</p>
          </Tabs.Panel>
        </Tabs>
      </Card>

      <div style={row}>
        <Button variant="secondary" size="sm" onClick={() => toast.info('Sync in progress')}>
          Show a toast
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setDialog(true)}>
          Open a dialog
        </Button>
      </div>

      <Dialog open={dialog} onClose={() => setDialog(false)}>
        <Dialog.Header title="Cancel booking?" description="The client will be notified and the slot frees up." />
        <Dialog.Footer>
          <Button variant="ghost" onClick={() => setDialog(false)}>
            Back
          </Button>
          <Button variant="error" onClick={() => setDialog(false)}>
            Cancel booking
          </Button>
        </Dialog.Footer>
      </Dialog>
    </main>
  );
}

export function ThemePreview() {
  const fromUrl = useSearchParams().toString();
  // The playground sends the new choices as a message; until it does, the URL says what the theme is.
  const [sent, setSent] = React.useState<string | null>(null);
  const search = sent ?? fromUrl;

  React.useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      const data: unknown = event.data;
      if (typeof data === 'object' && data !== null && (data as { type?: unknown }).type === THEME_MESSAGE && typeof (data as { search?: unknown }).search === 'string') {
        setSent((data as { search: string }).search);
      }
    };
    window.addEventListener('message', onMessage);
    // The host cannot know when this page is listening (the frame's `load` can come before the page is interactive): it is told, and answers with the theme.
    if (window.parent !== window) window.parent.postMessage({ type: READY_MESSAGE }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const { options, mode } = React.useMemo(() => parsePreviewParams(search), [search]);
  const css = React.useMemo(() => {
    let theme: Theme;
    try {
      theme = createTheme(options);
    } catch {
      theme = createTheme(); // not reachable with what parsePreviewParams lets through: a theme the engine refuses must not blank the page
    }
    // A family the docs ship (src/design-system/fonts.ts) is reached through the variable next/font/local made for it; any other name is left as written.
    return theme.css + localFontCss(theme.variables.root);
  }, [options]);

  React.useEffect(() => {
    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      document.head.appendChild(style);
    }
    style.textContent = css;
  }, [css]);
  React.useEffect(() => () => document.getElementById(STYLE_ID)?.remove(), []);

  React.useEffect(() => {
    const { body } = document;
    if (mode) body.setAttribute('data-theme', mode);
    else body.removeAttribute('data-theme');
    return () => body.removeAttribute('data-theme');
  }, [mode]);

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--bg-canvas)', color: 'var(--text-primary)', fontFamily: 'var(--font-body)' }}>
      <ToastProvider>
        <Screen />
      </ToastProvider>
    </div>
  );
}
