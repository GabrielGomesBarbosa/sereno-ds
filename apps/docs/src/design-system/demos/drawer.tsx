'use client';

import * as React from 'react';
import { Button, DatePicker, Drawer, Input, Select, Switch } from '@sereno-ds/ui';
import { col, row } from './_shared';

const para: React.CSSProperties = { margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6 };

function DrawerBasic() {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer open={open} onClose={() => setOpen(false)}>
        <Drawer.Header title="Booking details" description="Marina Alves, Tuesday 14:30">
          <Drawer.Close />
        </Drawer.Header>
        <Drawer.Body>
          <div style={col}>
            <p style={para}>First assessment, 60 minutes. The client confirmed by WhatsApp and asked for the room on the ground floor.</p>
            <p style={para}>Payment: paid in full at booking.</p>
          </div>
        </Drawer.Body>
        <Drawer.Footer>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Close
          </Button>
          <Button onClick={() => setOpen(false)}>Reschedule</Button>
        </Drawer.Footer>
      </Drawer>
    </div>
  );
}

function DrawerNonModal() {
  const [open, setOpen] = React.useState(false);
  const [compact, setCompact] = React.useState(false);
  return (
    <div style={col}>
      <div style={row}>
        <Button onClick={() => setOpen(true)}>Open panel</Button>
        <Switch label="Compact list (a control on the page, usable while the panel is open)" checked={compact} onChange={(e) => setCompact(e.target.checked)} />
      </div>
      <ul style={{ margin: 0, paddingLeft: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: compact ? 2 : 'var(--space-3)', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
        <li>Marina Alves, 14:30</li>
        <li>Carlos Dias, 15:30</li>
        <li>Juliana Prado, 16:30</li>
      </ul>
      <Drawer modal={false} open={open} onClose={() => setOpen(false)}>
        <Drawer.Header title="Customize" description="The page behind stays visible and usable.">
          <Drawer.Close />
        </Drawer.Header>
        <Drawer.Body>
          <div style={col}>
            <Input label="Clinic name" placeholder="Clínica Aurora" />
            <Switch label="Show the price on the public page" />
          </div>
        </Drawer.Body>
      </Drawer>
    </div>
  );
}

function DrawerLeft() {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open from the left
      </Button>
      <Drawer side="left" size="sm" open={open} onClose={() => setOpen(false)}>
        <Drawer.Header title="Clients">
          <Drawer.Close />
        </Drawer.Header>
        <Drawer.Body>
          <div style={col}>
            {['Marina Alves', 'Carlos Dias', 'Juliana Prado', 'Helena Costa'].map((n) => (
              <div key={n} style={{ ...para, color: 'var(--text-primary)' }}>
                {n}
              </div>
            ))}
          </div>
        </Drawer.Body>
      </Drawer>
    </div>
  );
}

const SIZES = ['sm', 'md', 'lg'] as const;

function DrawerSizes() {
  const [size, setSize] = React.useState<(typeof SIZES)[number] | null>(null);
  return (
    <div style={row}>
      {SIZES.map((s) => (
        <Button key={s} variant="secondary" onClick={() => setSize(s)}>
          {s}
        </Button>
      ))}
      <Drawer open={size !== null} size={size ?? 'md'} onClose={() => setSize(null)}>
        <Drawer.Header title={`size="${size ?? 'md'}"`} description="The panel is 320, 400 or 480 px wide and never wider than the screen.">
          <Drawer.Close />
        </Drawer.Header>
      </Drawer>
    </div>
  );
}

const WIDE = ['xl', 'xxl'] as const;

function DrawerWide() {
  const [size, setSize] = React.useState<(typeof WIDE)[number] | null>(null);
  return (
    <div style={row}>
      {WIDE.map((s) => (
        <Button key={s} variant="secondary" onClick={() => setSize(s)}>
          {s}
        </Button>
      ))}
      <Drawer open={size !== null} size={size ?? 'xl'} onClose={() => setSize(null)}>
        <Drawer.Header title={`size="${size ?? 'xl'}"`} description="The wide panels are 640 and 800 px, for a table or a report you read beside the page. On a narrower screen they take all of it.">
          <Drawer.Close />
        </Drawer.Header>
      </Drawer>
    </div>
  );
}

function DrawerDividers() {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer open={open} dividers onClose={() => setOpen(false)}>
        <Drawer.Header title="Terms of service">
          <Drawer.Close />
        </Drawer.Header>
        <Drawer.Body>
          <div style={col}>
            {Array.from({ length: 24 }, (_, i) => (
              <p key={i} style={para}>
                {i + 1}. Cras mattis consectetur purus sit amet fermentum. Morbi leo risus, porta ac consectetur ac, vestibulum at eros. Praesent commodo cursus magna, vel scelerisque nisl consectetur et.
              </p>
            ))}
          </div>
        </Drawer.Body>
        <Drawer.Footer>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Decline
          </Button>
          <Button onClick={() => setOpen(false)}>Accept</Button>
        </Drawer.Footer>
      </Drawer>
    </div>
  );
}

function DrawerForm() {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <Button onClick={() => setOpen(true)}>New booking</Button>
      <Drawer open={open} onClose={() => setOpen(false)}>
        <Drawer.Header title="New booking" description="A popup opened inside is drawn over the drawer, and Escape closes it first.">
          <Drawer.Close />
        </Drawer.Header>
        <Drawer.Body>
          <div style={col}>
            <Input label="Client" placeholder="Full name" />
            <Select
              label="Service"
              placeholder="Pick one"
              options={[
                { value: 'assessment', label: 'First assessment (60 min)' },
                { value: 'session', label: 'Therapy session (50 min)' },
                { value: 'followup', label: 'Follow-up (30 min)' },
              ]}
            />
            <DatePicker label="Date" locale="en" />
          </div>
        </Drawer.Body>
        <Drawer.Footer>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => setOpen(false)}>Save</Button>
        </Drawer.Footer>
      </Drawer>
    </div>
  );
}

export const drawerDemos: Record<string, React.FC> = {
  basic: DrawerBasic,
  'non-modal': DrawerNonModal,
  left: DrawerLeft,
  sizes: DrawerSizes,
  wide: DrawerWide,
  dividers: DrawerDividers,
  form: DrawerForm,
};
