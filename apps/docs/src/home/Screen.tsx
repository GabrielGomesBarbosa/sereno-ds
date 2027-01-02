'use client';

import * as React from 'react';
import { CalendarCheck, Ellipsis, LayoutDashboard, Plus, Settings, Users, Wallet } from 'lucide-react';
import { Avatar, Badge, BottomNav, Brand, Button, IconButton, Menu, SearchInput, SidebarNav, StatCard, Table, Tabs, Typography, useToast } from '@sereno-ds/ui';

const NAV = [
  { value: 'agenda', label: 'Agenda', icon: <CalendarCheck size={18} /> },
  { value: 'clients', label: 'Clients', icon: <Users size={18} /> },
  { value: 'money', label: 'Finance', icon: <Wallet size={18} /> },
];

const ROWS = [
  { time: '09:00', name: 'Marina Alves', service: 'Therapy session', status: 'success', label: 'Confirmed' },
  { time: '11:00', name: 'Carlos Dias', service: 'First visit', status: 'warning', label: 'Pending' },
  { time: '14:30', name: 'Juliana Prado', service: 'Follow-up', status: 'success', label: 'Confirmed' },
  { time: '16:00', name: 'Helena Costa', service: 'Therapy session', status: 'error', label: 'Cancelled' },
] as const;

/** A screen of an app, made only of the library, to show the pieces together. */
export function Screen() {
  const { toast } = useToast();
  const [page, setPage] = React.useState('agenda');
  const [range, setRange] = React.useState('today');
  const [query, setQuery] = React.useState('');
  const rows = ROWS.filter((r) => r.name.toLowerCase().includes(query.toLowerCase()));
  const title = NAV.find((n) => n.value === page)?.label ?? 'Agenda';

  return (
    <div className="hm-frame">
      <div className="hm-chrome" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>app.sereno.example</span>
      </div>
      <div className="hm-window">
      <div className="hm-window-nav">
        <SidebarNav value={page} onChange={setPage} collapsible={false} header={<Brand variant="lockup" size={22} />} style={{ width: '100%', height: '100%' }}>
          <SidebarNav.Section label="Workspace">
            {NAV.map((n) => (
              <SidebarNav.Item key={n.value} value={n.value} label={n.label} icon={n.icon} />
            ))}
          </SidebarNav.Section>
          <SidebarNav.Section label="Account">
            <SidebarNav.Item value="overview" label="Overview" icon={<LayoutDashboard size={18} />} />
            <SidebarNav.Item value="settings" label="Settings" icon={<Settings size={18} />} />
          </SidebarNav.Section>
        </SidebarNav>
      </div>

      <div className="hm-window-main">
        <div className="hm-window-bar">
          <Typography as="span" variant="h2">
            {title}
          </Typography>
          <Button size="sm" iconLeft={<Plus size={16} />} onClick={() => toast.success('This is a demo', { description: 'Nothing is saved.' })}>
            New booking
          </Button>
        </div>
        <div className="hm-stats">
          <StatCard label="Today" value={5} hint="1 to confirm" />
          <StatCard label="This week" value={23} hint="+4 vs. last" />
          <StatCard label="Attendance" value="94%" hint="last 30 days" />
        </div>
        <div className="hm-window-tools">
          <Tabs variant="pill" value={range} onChange={setRange}>
            <Tabs.List>
              <Tabs.Tab value="today">Today</Tabs.Tab>
              <Tabs.Tab value="week">Week</Tabs.Tab>
              <Tabs.Tab value="month">Month</Tabs.Tab>
            </Tabs.List>
          </Tabs>
          <SearchInput placeholder="Search a client" onSearch={setQuery} containerStyle={{ maxWidth: 220 }} />
        </div>
        <div className="hm-table">
          <Table caption="Bookings">
            <Table.Head>
              <Table.Row>
                <Table.HeaderCell className="hm-wide-only">Time</Table.HeaderCell>
                <Table.HeaderCell>Client</Table.HeaderCell>
                <Table.HeaderCell className="hm-wide-only">Status</Table.HeaderCell>
                <Table.HeaderCell srOnly>Actions</Table.HeaderCell>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {rows.map((r) => (
                <Table.Row key={r.time}>
                  <Table.Cell className="hm-wide-only">{r.time}</Table.Cell>
                  <Table.Cell>
                    <span className="hm-client">
                      <Avatar name={r.name} size="sm" className="hm-wide-only" />
                      <span className="hm-stack">
                        <Typography as="span" variant="bodySm">
                          {r.name}
                        </Typography>
                        <Typography as="span" variant="caption" color="muted">
                          <span className="hm-narrow-inline">{r.time} · </span>
                          {r.service}
                        </Typography>
                        <span className="hm-narrow-only">
                          <Badge tone={r.status} size="sm">
                            {r.label}
                          </Badge>
                        </span>
                      </span>
                    </span>
                  </Table.Cell>
                  <Table.Cell className="hm-wide-only">
                    <Badge tone={r.status}>{r.label}</Badge>
                  </Table.Cell>
                  <Table.Cell align="right">
                    <Menu
                      trigger={
                        <IconButton size="sm" variant="ghost" label={`Actions for ${r.name}`}>
                          <Ellipsis size={16} />
                        </IconButton>
                      }
                      items={[
                        { label: 'Reschedule', onClick: () => toast.success('Demo: rescheduled') },
                        { label: 'Cancel', tone: 'danger', onClick: () => toast.error('Demo: cancelled') },
                      ]}
                    />
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>
        <div className="hm-window-bottom">
          <BottomNav value={page} onChange={setPage}>
            {NAV.map((n) => (
              <BottomNav.Item key={n.value} value={n.value} label={n.label} icon={n.icon} />
            ))}
          </BottomNav>
        </div>
      </div>
      </div>
    </div>
  );
}
