'use client';

import * as React from 'react';
import { Check } from 'lucide-react';
import {
  Accordion,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  DateStrip,
  OtpInput,
  Select,
  StatCard,
  StatusDot,
  Switch,
  Tabs,
  Toast,
  Typography,
  useToast,
} from '@sereno-ds/ui';
import { CoverArt, WeekBars } from './art';
import { useMounted } from './useMounted';

// Short on purpose: three tabs have to fit a narrow card in any font a theme brings.
const STEPS = ['Service', 'Time', 'Done'] as const;
const TIMES = ['09:00', '10:00', '11:30', '14:00'];
const TEAM = [
  { name: 'Ana Ramos', role: 'Psychologist', tone: 'success', state: 'Free' },
  { name: 'Carlos Dias', role: 'Physiotherapist', tone: 'warning', state: 'Busy' },
  { name: 'Marina Alves', role: 'Nutritionist', tone: 'success', state: 'Free' },
] as const;

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const after = (d: Date, days: number) => iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));

function Service() {
  const { toast } = useToast();
  return (
    <Card padding="none" elevation="md" className="hm-cover">
      <CoverArt />
      <div className="hm-cover-body">
        <div className="hm-line">
          <div className="hm-stack">
            <Typography as="span" variant="h3">
              Therapy session
            </Typography>
            <Typography as="span" variant="caption" color="muted">
              50 min · R$ 180
            </Typography>
          </div>
          <Badge tone="info" style={{ marginLeft: 'auto' }}>
            Online
          </Badge>
        </div>
        <Button fullWidth onClick={() => toast.success('Time held', { description: 'It is yours for 10 minutes.' })}>
          Book a time
        </Button>
      </div>
    </Card>
  );
}

function Booking() {
  const { toast } = useToast();
  const [step, setStep] = React.useState<string>('Done');
  const [reminder, setReminder] = React.useState(true);
  return (
    <Card padding="md" elevation="md" className="hm-tile">
      <div className="hm-line">
        <Avatar name="Ana Ramos" size="md" status="confirmed" />
        <div className="hm-stack">
          <Typography as="span" variant="h3">
            Ana Ramos
          </Typography>
          <Typography as="span" variant="caption" color="muted">
            Tue, 10:00
          </Typography>
        </div>
        <Badge tone="success" size="sm" style={{ marginLeft: 'auto' }}>
          Confirmed
        </Badge>
      </div>
      <Tabs value={step} onChange={setStep} fullWidth>
        <Tabs.List>
          {STEPS.map((s) => (
            <Tabs.Tab key={s} value={s}>
              {s}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>
      <Switch label="WhatsApp reminder" checked={reminder} onChange={(e) => setReminder(e.target.checked)} />
      <div className="hm-line">
        <Button variant="secondary">Back</Button>
        <Button
          variant="accent"
          fullWidth
          iconLeft={<Check size={17} strokeWidth={2} />}
          onClick={() => toast.success('Booking confirmed', { description: reminder ? 'A reminder goes by WhatsApp.' : 'No reminder this time.' })}
        >
          Confirm
        </Button>
      </div>
    </Card>
  );
}

function Days() {
  const mounted = useMounted();
  const [picked, setPicked] = React.useState<string>();
  const [time, setTime] = React.useState('10:00');
  const now = new Date();
  const today = iso(now);
  return (
    <Card padding="lg" elevation="md" className="hm-tile">
      <div className="hm-days">
        {mounted && (
          <DateStrip
            locale="en"
            value={picked ?? after(now, 2)}
            min={today}
            today={today}
            onChange={setPicked}
            availability={{ [after(now, 1)]: 'many', [after(now, 2)]: 'many', [after(now, 3)]: 'few', [after(now, 5)]: 'many' }}
          />
        )}
      </div>
      <div className="hm-times">
        {TIMES.map((t) => (
          <Button key={t} size="sm" variant={t === time ? 'accent' : 'secondary'} aria-pressed={t === time} onClick={() => setTime(t)}>
            {t}
          </Button>
        ))}
      </div>
    </Card>
  );
}

/** Real components, wired up: everything here answers to a click and to the theme. The drawings and the chart are of this page only. */
export function Mosaic() {
  const [code, setCode] = React.useState('482');
  const [who, setWho] = React.useState('ana');
  return (
    <div className="hm-mosaic">
      <div className="hm-column">
        <Service />
        <Toast className="hm-extra" tone="success" title="Booking confirmed" description="Ana Ramos, Tuesday at 10:00" />
        <Accordion className="hm-extra" variant="separated" defaultValue="cancel">
          <Accordion.Item value="cancel" title="Can I cancel?">
            Yes, up to two hours before.
          </Accordion.Item>
          <Accordion.Item value="pay" title="How can I pay?">
            Pix, card or cash.
          </Accordion.Item>
        </Accordion>
        <Card padding="lg" elevation="md" className="hm-tile hm-fill hm-extra">
          <OtpInput label="Confirm your phone" digitLabel={(i, n) => `Digit ${i} of ${n}`} value={code} onChange={setCode} size="sm" />
        </Card>
      </div>

      <div className="hm-column">
        <Booking />
        <Card padding="lg" elevation="md" className="hm-tile">
          <div className="hm-line">
            <div className="hm-stack">
              <Typography as="span" variant="eyebrow">
                This week
              </Typography>
              <span className="hm-figure">R$ 4,320</span>
            </div>
            <Badge tone="success" style={{ marginLeft: 'auto', alignSelf: 'flex-start' }}>
              +12%
            </Badge>
          </div>
          <WeekBars />
        </Card>
        <Card padding="lg" elevation="md" className="hm-tile hm-team hm-fill hm-extra">
          {TEAM.map((p) => (
            <div key={p.name} className="hm-line">
              <Avatar name={p.name} size="sm" />
              <div className="hm-stack">
                <Typography as="span" variant="bodySm">
                  {p.name}
                </Typography>
                <Typography as="span" variant="caption" color="muted">
                  {p.role}
                </Typography>
              </div>
              <span className="hm-state">
                <StatusDot tone={p.tone} />
                <Typography as="span" variant="caption">
                  {p.state}
                </Typography>
              </span>
            </div>
          ))}
        </Card>
      </div>

      <div className="hm-column hm-column-last">
        <Days />
        <div className="hm-pair">
          <StatCard label="Today" value={12} hint="3 to confirm" />
          <StatCard label="Clients" value={48} hint="+6 new" />
        </div>
        <Card padding="lg" elevation="md" className="hm-tile hm-extra">
          <div className="hm-line">
            <Typography as="span" variant="bodySm">
              Room occupancy
            </Typography>
            <Typography as="span" variant="bodySm" style={{ marginLeft: 'auto' }}>
              78%
            </Typography>
          </div>
          <div className="hm-meter" role="img" aria-label="Room occupancy 78%">
            <span style={{ width: '78%' }} />
          </div>
        </Card>
        <Card padding="lg" elevation="md" className="hm-tile hm-fill hm-extra">
          <Select
            label="Professional"
            value={who}
            onValueChange={setWho}
            options={[
              { value: 'ana', label: 'Ana Ramos' },
              { value: 'carlos', label: 'Carlos Dias' },
              { value: 'marina', label: 'Marina Alves' },
            ]}
          />
          <Checkbox label="Send a reminder" defaultChecked />
          <Checkbox label="Ask for a review" />
        </Card>
      </div>
    </div>
  );
}
