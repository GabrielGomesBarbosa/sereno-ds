'use client';

import * as React from 'react';
import {
  Accordion,
  ActionCard,
  Alert,
  Autocomplete,
  Avatar,
  AvatarUpload,
  Badge,
  BottomNav,
  Brand,
  Button,
  CalendarLegend,
  Card,
  Checkbox,
  Collapsible,
  ColorPicker,
  DatePicker,
  DateRangePicker,
  DateStrip,
  DateTimePicker,
  Divider,
  EmptyState,
  FileUpload,
  IconButton,
  Input,
  Menu,
  OtpInput,
  Pagination,
  Radio,
  SearchInput,
  Select,
  SidebarNav,
  Skeleton,
  StatCard,
  StatusDot,
  Stepper,
  Switch,
  Table,
  Tabs,
  Textarea,
  Toast,
  TopBar,
  Typography,
} from '@sereno-ds/ui';
import { Bell, CalendarCheck, CalendarClock, ChevronLeft, Clock, Ellipsis, Pencil, Phone, Users } from 'lucide-react';

/**
 * The small picture on each card of the overview: the component itself, made with the library, so a theme chosen in the header shows
 * here too. Nothing in it can be used: the frame is `inert` and hidden from screen readers, and the card is a link.
 *
 * Fixed values everywhere (no "today"), so the picture is the same every day.
 */
interface Preview {
  node: React.ReactNode;
  /** The width the content is laid out at, in px. Leave it out for content that takes the size it needs. */
  width?: number;
  /** Scale, for a component too large for a card. */
  zoom?: number;
  /** A tall component: show its top and fade out the rest. */
  crop?: boolean;
}

const noop = () => {};
const row: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' };
const column: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', width: '100%' };

const PREVIEWS: Record<string, Preview> = {
  typography: {
    node: (
      <div style={{ ...column, gap: 4, textAlign: 'center' }}>
        <Typography variant="h1">Aa</Typography>
        <Typography variant="h3">Section title</Typography>
        <Typography variant="bodySm" color="muted">
          Supporting text
        </Typography>
      </div>
    ),
  },
  button: {
    node: (
      <div style={row}>
        <Button>Save</Button>
        <Button variant="accent">Book</Button>
        <Button variant="secondary">Back</Button>
      </div>
    ),
    width: 250,
  },
  'icon-button': {
    node: (
      <div style={row}>
        <IconButton label="Notifications" variant="primary">
          <Bell size={18} />
        </IconButton>
        <IconButton label="Edit" variant="secondary">
          <Pencil size={18} />
        </IconButton>
        <IconButton label="More" variant="ghost">
          <Ellipsis size={18} />
        </IconButton>
      </div>
    ),
  },
  badge: {
    node: (
      <div style={row}>
        <Badge tone="success">Confirmed</Badge>
        <Badge tone="warning">Pending</Badge>
        <Badge tone="error">Cancelled</Badge>
        <Badge tone="info">New</Badge>
      </div>
    ),
    width: 220,
  },
  'status-dot': {
    node: (
      <div style={{ ...column, width: 'auto' }}>
        {(
          [
            ['success', 'Open now'],
            ['warning', 'Closing soon'],
            ['error', 'Closed'],
          ] as const
        ).map(([tone, text]) => (
          <span key={tone} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <StatusDot tone={tone} />
            <Typography as="span" variant="bodySm">
              {text}
            </Typography>
          </span>
        ))}
      </div>
    ),
  },
  card: {
    node: (
      <Card style={{ width: '100%' }}>
        <Typography variant="h3">Therapy session</Typography>
        <Typography variant="bodySm" color="muted">
          50 min · Online
        </Typography>
      </Card>
    ),
    width: 220,
  },
  collapsible: {
    node: (
      <Card style={{ width: '100%' }}>
        <Collapsible defaultOpen>
          <Collapsible.Trigger>Payment</Collapsible.Trigger>
          <Collapsible.Content>
            <Typography variant="bodySm" color="muted">
              Pix, card or cash.
            </Typography>
          </Collapsible.Content>
        </Collapsible>
      </Card>
    ),
    width: 230,
  },
  accordion: {
    node: (
      <Accordion defaultValue="pay" style={{ width: '100%' }}>
        <Accordion.Item value="pay" title="How can I pay?">
          Pix, card or cash.
        </Accordion.Item>
        <Accordion.Item value="cancel" title="Can I cancel?">
          Yes.
        </Accordion.Item>
      </Accordion>
    ),
    width: 260,
    zoom: 0.85,
    crop: true,
  },
  'action-card': {
    node: <ActionCard icon={<CalendarClock size={20} />} title="Reschedule" description="Pick another day" onClick={noop} />,
    width: 230,
  },
  'stat-card': {
    node: <StatCard label="Appointments today" value={12} hint="3 confirmed" />,
    width: 200,
  },
  divider: {
    node: (
      <div style={column}>
        <Typography variant="bodySm">Morning</Typography>
        <Divider />
        <Typography variant="bodySm">Afternoon</Typography>
        <Divider variant="strong" />
        <Typography variant="bodySm">Evening</Typography>
      </div>
    ),
    width: 180,
  },
  avatar: {
    node: (
      <div style={row}>
        <Avatar name="Ana Beatriz" size="xl" />
        <Avatar name="Carlos Dias" size="lg" />
        <Avatar name="Marina Alves" size="md" />
      </div>
    ),
  },
  brand: { node: <Brand variant="lockup" size={36} /> },
  menu: {
    node: (
      <Menu
        trigger={<Button variant="secondary" iconRight={<Ellipsis size={16} />}>Actions</Button>}
        items={[{ label: 'Edit', onClick: noop }]}
      />
    ),
  },
  table: {
    node: (
      <Table caption="Clients" density="compact">
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell>Client</Table.HeaderCell>
            <Table.HeaderCell align="right">Sessions</Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {(
            [
              ['Marina Alves', 12],
              ['Carlos Dias', 1],
              ['Helena Costa', 3],
            ] as const
          ).map(([name, sessions]) => (
            <Table.Row key={name}>
              <Table.Cell>{name}</Table.Cell>
              <Table.Cell align="right">{sessions}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    ),
    width: 260,
    zoom: 0.85,
    crop: true,
  },
  input: {
    node: <Input label="WhatsApp" defaultValue="(11) 98888-0000" iconLeft={<Phone size={16} />} preserveHelperSpace={false} />,
    width: 230,
  },
  textarea: { node: <Textarea label="Any notes?" rows={2} placeholder="Optional" preserveHelperSpace={false} />, width: 230 },
  select: {
    node: (
      <Select
        label="Duration"
        defaultValue="50"
        options={[{ value: '50', label: '50 min' }]}
        preserveHelperSpace={false}
      />
    ),
    width: 220,
  },
  autocomplete: {
    node: <Autocomplete locale="en" label="City" options={[{ value: 'sp', label: 'São Paulo' }]} value={{ value: 'sp', label: 'São Paulo' }} onValueChange={noop} preserveHelperSpace={false} />,
    width: 220,
  },
  checkbox: {
    node: (
      <div style={{ ...column, width: 'auto' }}>
        <Checkbox label="WhatsApp reminders" defaultChecked />
        <Checkbox label="E-mail reminders" />
      </div>
    ),
  },
  radio: {
    node: (
      <div style={{ ...column, width: 'auto' }}>
        <Radio name="preview-format" label="Online" defaultChecked />
        <Radio name="preview-format" label="In person" />
      </div>
    ),
  },
  switch: {
    node: (
      <div style={{ ...column, width: 'auto' }}>
        <Switch label="Online booking" checked onChange={noop} />
        <Switch label="Waiting list" checked={false} onChange={noop} />
      </div>
    ),
  },
  'date-time-picker': {
    node: <DateTimePicker locale="en" year={2026} month={7} selectedDate={12} unavailable={[1, 2, 8, 9]} />,
    width: 300,
    zoom: 0.75,
    crop: true,
  },
  'date-picker': { node: <DatePicker locale="en" label="Date of birth" value="1990-08-12" onChange={noop} preserveHelperSpace={false} />, width: 220 },
  'date-range-picker': {
    node: <DateRangePicker locale="en" label="Report period" value={{ start: '2026-08-03', end: '2026-08-21' }} onChange={noop} preserveHelperSpace={false} />,
    width: 290,
    zoom: 0.82,
  },
  'calendar-legend': {
    node: (
      <CalendarLegend
        items={[
          { label: 'Has bookings', dot: true },
          { label: 'Today', outline: true },
        ]}
      />
    ),
    width: 230,
  },
  'date-strip': {
    node: <DateStrip locale="en" defaultValue="2026-08-12" min="2026-08-10" today="2026-08-10" availability={{ '2026-08-11': 'many', '2026-08-13': 'few' }} />,
    width: 320,
    zoom: 0.75,
  },
  'color-picker': { node: <ColorPicker locale="en" label="Brand colour" value="#4a55b4" onChange={noop} />, width: 220 },
  'file-upload': { node: <FileUpload label="Document" hint="PDF, up to 5 MB." />, width: 260, zoom: 0.8, crop: true },
  'avatar-upload': { node: <AvatarUpload label="Profile photo" name="Ana Beatriz" />, zoom: 0.85, crop: true },
  'search-input': { node: <SearchInput placeholder="Search clients" />, width: 230 },
  'otp-input': {
    node: <OtpInput label="Verification code" digitLabel={(i, n) => `Digit ${i} of ${n}`} defaultValue="482" size="md" />,
    width: 320,
    zoom: 0.75,
  },
  'top-bar': {
    node: (
      <TopBar>
        <TopBar.Leading>
          <IconButton label="Back" variant="ghost">
            <ChevronLeft size={18} />
          </IconButton>
        </TopBar.Leading>
        <TopBar.Title subtitle="Therapy session">Pick a time</TopBar.Title>
      </TopBar>
    ),
    width: 250,
  },
  tabs: {
    node: (
      <Tabs variant="pill" value="today" onChange={noop}>
        <Tabs.List>
          <Tabs.Tab value="today" count={5}>
            Today
          </Tabs.Tab>
          <Tabs.Tab value="week">Week</Tabs.Tab>
          <Tabs.Tab value="month">Month</Tabs.Tab>
        </Tabs.List>
      </Tabs>
    ),
    width: 310,
    zoom: 0.78,
  },
  'bottom-nav': {
    node: (
      <BottomNav value="agenda" onChange={noop}>
        <BottomNav.Item value="agenda" label="Calendar" icon={<CalendarCheck size={22} />} />
        <BottomNav.Item value="clients" label="Clients" icon={<Users size={22} />} />
        <BottomNav.Item value="hours" label="Hours" icon={<Clock size={22} />} />
      </BottomNav>
    ),
    width: 250,
  },
  'sidebar-nav': {
    node: (
      <SidebarNav value="agenda" collapsible={false} style={{ width: '100%', height: 'auto' }}>
        <SidebarNav.Section label="Workspace">
          <SidebarNav.Item value="agenda" label="Calendar" icon={<CalendarCheck size={18} />} />
          <SidebarNav.Item value="clients" label="Clients" icon={<Users size={18} />} count={12} />
          <SidebarNav.Item value="hours" label="Hours" icon={<Clock size={18} />} />
        </SidebarNav.Section>
      </SidebarNav>
    ),
    width: 220,
    zoom: 0.85,
    crop: true,
  },
  stepper: {
    node: (
      <Stepper current={1}>
        <Stepper.Step value="profile" label="Profile" />
        <Stepper.Step value="service" label="Service" />
        <Stepper.Step value="schedule" label="Schedule" />
      </Stepper>
    ),
    width: 240,
  },
  pagination: { node: <Pagination page={2} pageCount={5} onPageChange={noop} />, width: 320, zoom: 0.75 },
  alert: {
    node: (
      <Alert tone="warning" title="Schedule not set">
        No times on your link.
      </Alert>
    ),
    width: 240,
  },
  toast: { node: <Toast tone="success" title="Booking confirmed" description="Client notified." />, width: 260, zoom: 0.9 },
  // A dialog and a drawer open over the whole page, so these two are drawn with a Card and the buttons they would have.
  dialog: {
    node: (
      <Card style={{ width: '100%', boxShadow: 'var(--shadow-lg)' }}>
        <Typography variant="h3">Cancel booking?</Typography>
        <Typography variant="bodySm" color="muted">
          The client will be told.
        </Typography>
        <div style={{ ...row, justifyContent: 'flex-end', marginTop: 'var(--space-3)' }}>
          <Button size="sm" variant="ghost">
            Back
          </Button>
          <Button size="sm" variant="error">
            Cancel
          </Button>
        </div>
      </Card>
    ),
    width: 220,
  },
  drawer: {
    node: (
      <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%', height: 132, background: 'var(--bg-sunken)', borderRadius: 'var(--radius-md)' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: '62%',
            padding: 'var(--space-3)',
            background: 'var(--bg-surface)',
            borderLeft: '1px solid var(--border-default)',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          <Typography variant="h3">Customize</Typography>
          <Switch label="Compact" checked onChange={noop} />
          <Button size="sm" fullWidth>
            Done
          </Button>
        </div>
      </div>
    ),
    width: 240,
  },
  skeleton: {
    node: (
      <div style={column}>
        <Skeleton variant="card" />
      </div>
    ),
    width: 220,
    crop: true,
  },
  'empty-state': {
    node: <EmptyState icon={<CalendarCheck size={22} />} title="No bookings today" />,
    zoom: 0.8,
  },
};

const never = () => () => {};

/** The stage of one card. Drawn in the browser only: the date components would not match the built page otherwise. */
export function ComponentPreview({ slug }: { slug: string }) {
  const mounted = React.useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const preview = PREVIEWS[slug];
  if (!preview) return null;
  const { node, width, zoom, crop } = preview;
  return (
    <div className={crop ? 'ds-preview ds-preview-crop' : 'ds-preview'} data-preview={slug} inert aria-hidden="true">
      {mounted && (
        <div className={width ? 'ds-preview-content ds-preview-fill' : 'ds-preview-content'} style={{ width, zoom }}>
          {node}
        </div>
      )}
    </div>
  );
}
