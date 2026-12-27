'use client';

import { Avatar, Badge, Button, Card, Checkbox, Collapsible, IconButton, Input, Select, Typography } from '@sereno-ds/ui';
import { FileText, Folder, SlidersHorizontal } from 'lucide-react';
import * as React from 'react';
import { col } from './_shared';

const head: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 12 };

function CollapsibleCards() {
  return (
    <div style={col}>
      <Card padding="lg">
        <Collapsible defaultOpen>
          <div style={head}>
            <Collapsible.Trigger headingLevel={3}>
              SendGrid <Badge tone="success">Active</Badge>
            </Collapsible.Trigger>
          </div>
          <Collapsible.Content>
            <div style={col}>
              <Input label="Sender e-mail" type="email" defaultValue="hello@example.com" />
              <Select label="Region" options={[{ value: 'us', label: 'United States' }, { value: 'eu', label: 'European Union' }]} defaultValue="us" />
              <Button style={{ alignSelf: 'flex-end' }}>Save</Button>
            </div>
          </Collapsible.Content>
        </Collapsible>
      </Card>
      <Card padding="lg">
        <Collapsible>
          <div style={head}>
            <Collapsible.Trigger headingLevel={3}>
              Resend <Badge>Not configured</Badge>
            </Collapsible.Trigger>
            <Button variant="secondary" size="sm">
              Activate
            </Button>
          </div>
          <Collapsible.Content>
            <Input label="API key" placeholder="re_..." />
          </Collapsible.Content>
        </Collapsible>
      </Card>
    </div>
  );
}

function CollapsibleInline() {
  return (
    <div style={col}>
      <Input label="Service name" defaultValue="Haircut" />
      <Collapsible>
        <Collapsible.Trigger chevron="start">Advanced options</Collapsible.Trigger>
        <Collapsible.Content>
          <Input label="Interval after the service (minutes)" type="number" defaultValue="10" />
        </Collapsible.Content>
      </Collapsible>
    </div>
  );
}

function CollapsibleControlled() {
  const [open, setOpen] = React.useState(false);
  return (
    <div style={col}>
      <Button variant="secondary" style={{ alignSelf: 'flex-start' }} onClick={() => setOpen(true)}>
        Show the address
      </Button>
      <Collapsible open={open} onOpenChange={setOpen}>
        <Collapsible.Trigger>Address</Collapsible.Trigger>
        <Collapsible.Content>
          <Input label="Street" />
        </Collapsible.Content>
      </Collapsible>
    </div>
  );
}

const line: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 };

function CollapsibleOrder() {
  return (
    <Card>
      <Collapsible>
        <Collapsible.Trigger>Order #4189</Collapsible.Trigger>
        <div style={{ ...line, marginTop: 'var(--space-3)' }}>
          <Typography variant="bodySm" color="secondary">
            Status
          </Typography>
          <Badge tone="success">Shipped</Badge>
        </div>
        <Collapsible.Content>
          <div style={col}>
            <Typography variant="bodySm">Shipping to 100 Market Street, San Francisco.</Typography>
            <div style={line}>
              <Typography variant="bodySm" color="secondary">
                Studio headphones
              </Typography>
              <Typography variant="bodySm">$ 129</Typography>
            </div>
          </div>
        </Collapsible.Content>
      </Collapsible>
    </Card>
  );
}

function CollapsibleCheckboxes() {
  return (
    <Collapsible>
      <Collapsible.Trigger chevron="start">Notification settings</Collapsible.Trigger>
      <Collapsible.Content>
        <div style={col}>
          <Checkbox label="Push notifications" defaultChecked />
          <Checkbox label="E-mail notifications" />
          <Checkbox label="SMS notifications" />
        </div>
      </Collapsible.Content>
    </Collapsible>
  );
}

function CollapsibleShowMore() {
  const [open, setOpen] = React.useState(false);
  return (
    <Card>
      <Collapsible open={open} onOpenChange={setOpen}>
        <Typography variant="bodySm">The shop opens Monday to Saturday, from 9 to 19, and takes bookings up to a month ahead.</Typography>
        <Collapsible.Content>
          <Typography variant="bodySm" color="secondary">
            Lunch break from 12 to 13. On holidays the hours change: they are shown when you pick the day.
          </Typography>
        </Collapsible.Content>
        <Collapsible.Trigger asChild>
          <Button variant="ghost" size="sm" fullWidth style={{ marginTop: 'var(--space-3)' }}>
            {open ? 'Show less' : 'Show more'}
          </Button>
        </Collapsible.Trigger>
      </Collapsible>
    </Card>
  );
}

function CollapsibleMoreFields() {
  return (
    <Card>
      <Collapsible>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <Input label="Price" prefix="R$" defaultValue="60" containerStyle={{ flex: 1, minWidth: 0 }} />
          <Collapsible.Trigger asChild>
            <IconButton variant="secondary" label="Pricing options">
              <SlidersHorizontal size={18} />
            </IconButton>
          </Collapsible.Trigger>
        </div>
        <Collapsible.Content>
          <div style={col}>
            <Input label="Price with promotion" prefix="R$" />
            <Input label="Down payment" prefix="R$" />
          </div>
        </Collapsible.Content>
      </Collapsible>
    </Card>
  );
}

function CollapsibleProfile() {
  return (
    <Card>
      <Collapsible>
        <Collapsible.Trigger>
          <Avatar name="Ana Ramos" size="sm" />
          Ana Ramos
        </Collapsible.Trigger>
        <Collapsible.Content>
          <div style={col}>
            <Typography variant="bodySm" color="secondary">
              Last visit: two weeks ago
            </Typography>
            <Typography variant="bodySm" color="secondary">
              Client since March 2025
            </Typography>
            <Typography variant="bodySm" color="secondary">
              Prefers mornings
            </Typography>
          </div>
        </Collapsible.Content>
      </Collapsible>
    </Card>
  );
}

/** A row of the tree that is not a folder: indented to where the folders' names start. */
function Leaf({ name }: { name: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0 4px 26px', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
      <FileText size={15} aria-hidden />
      {name}
    </div>
  );
}

function Branch({ name, open, children }: { name: string; open?: boolean; children: React.ReactNode }) {
  return (
    <Collapsible defaultOpen={open}>
      <Collapsible.Trigger chevron="start">
        <Folder size={16} aria-hidden />
        {name}
      </Collapsible.Trigger>
      <Collapsible.Content style={{ paddingTop: 'var(--space-1)', paddingLeft: 'var(--space-5)' }}>{children}</Collapsible.Content>
    </Collapsible>
  );
}

function CollapsibleTree() {
  return (
    <div style={col}>
      <Branch name="src" open>
        <Branch name="components">
          <Leaf name="Button.tsx" />
          <Leaf name="Card.tsx" />
        </Branch>
        <Leaf name="index.ts" />
      </Branch>
      <Branch name="public">
        <Leaf name="logo.svg" />
      </Branch>
    </div>
  );
}

function CollapsibleDisabled() {
  return (
    <Collapsible disabled>
      <Collapsible.Trigger>Billing (ask an administrator)</Collapsible.Trigger>
    </Collapsible>
  );
}

export const collapsibleDemos = {
  cards: CollapsibleCards,
  inline: CollapsibleInline,
  controlled: CollapsibleControlled,
  order: CollapsibleOrder,
  checkboxes: CollapsibleCheckboxes,
  'show-more': CollapsibleShowMore,
  'more-fields': CollapsibleMoreFields,
  profile: CollapsibleProfile,
  tree: CollapsibleTree,
  disabled: CollapsibleDisabled,
};
