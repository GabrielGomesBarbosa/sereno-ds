'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { Button, Card, DatePicker, Dialog, IconButton, Input, Select, Tabs, useToast } from '@sereno-ds/ui';
import { highlight } from '@/design-system/highlight';
import { useMounted } from './useMounted';

function ButtonDemo() {
  return (
    <div className="hm-row">
      <Button>Save</Button>
      <Button variant="accent">Confirm booking</Button>
      <Button variant="secondary">Back</Button>
      <Button variant="ghost">Skip</Button>
    </div>
  );
}

function FieldDemo() {
  return <Input label="WhatsApp" placeholder="(11) 90000-0000" hint="We send the confirmation here." containerStyle={{ width: 280 }} />;
}

function SelectDemo() {
  const [value, setValue] = React.useState('50');
  return (
    <Select
      label="Duration"
      value={value}
      onValueChange={setValue}
      options={[
        { value: '30', label: '30 min' },
        { value: '50', label: '50 min' },
        { value: '80', label: '1 h 20 min' },
      ]}
      containerStyle={{ width: 280 }}
    />
  );
}

function DateDemo() {
  const mounted = useMounted();
  const [value, setValue] = React.useState('');
  return mounted ? <DatePicker locale="en" label="Day of the visit" value={value} onChange={setValue} containerStyle={{ width: 280 }} /> : null;
}

function DialogDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Cancel booking
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)}>
        <Dialog.Header title="Cancel booking?" description="The client will be told by WhatsApp." />
        <Dialog.Footer>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Back
          </Button>
          <Button variant="error" onClick={() => setOpen(false)}>
            Cancel booking
          </Button>
        </Dialog.Footer>
      </Dialog>
    </>
  );
}

function ToastDemo() {
  const { toast } = useToast();
  return (
    <div className="hm-row">
      <Button variant="success" onClick={() => toast.success('Booking confirmed')}>
        Success
      </Button>
      <Button variant="warning" onClick={() => toast.warning('Almost full')}>
        Warning
      </Button>
      <Button variant="error" onClick={() => toast.error('Could not save')}>
        Error
      </Button>
    </div>
  );
}

const ITEMS = [
  {
    id: 'button',
    label: 'Button',
    href: '/design-system/core/button',
    demo: <ButtonDemo />,
    code: `<Button>Save</Button>
<Button variant="accent">Confirm booking</Button>
<Button variant="secondary">Back</Button>
<Button variant="ghost">Skip</Button>`,
  },
  {
    id: 'input',
    label: 'Input',
    href: '/design-system/forms/input',
    demo: <FieldDemo />,
    code: `<Input
  label="WhatsApp"
  placeholder="(11) 90000-0000"
  hint="We send the confirmation here."
/>`,
  },
  {
    id: 'select',
    label: 'Select',
    href: '/design-system/forms/select',
    demo: <SelectDemo />,
    code: `<Select
  label="Duration"
  value={value}
  onValueChange={setValue}
  options={durations}
/>`,
  },
  {
    id: 'date-picker',
    label: 'DatePicker',
    href: '/design-system/forms/date-picker',
    demo: <DateDemo />,
    code: `<DatePicker
  locale="en"
  label="Day of the visit"
  value={value}
  onChange={setValue}
/>`,
  },
  {
    id: 'dialog',
    label: 'Dialog',
    href: '/design-system/feedback/dialog',
    demo: <DialogDemo />,
    code: `<Dialog open={open} onClose={close}>
  <Dialog.Header title="Cancel booking?" />
  <Dialog.Footer>
    <Button variant="ghost" onClick={close}>Back</Button>
    <Button variant="error">Cancel booking</Button>
  </Dialog.Footer>
</Dialog>`,
  },
  {
    id: 'toast',
    label: 'Toast',
    href: '/design-system/feedback/toast',
    demo: <ToastDemo />,
    code: `const { toast } = useToast();

toast.success('Booking confirmed');
toast.error('Could not save');`,
  },
];

/** One component at a time: working on the left, its code on the right. */
export function Showcase() {
  const [id, setId] = React.useState('button');
  const [copied, setCopied] = React.useState(false);
  const item = ITEMS.find((i) => i.id === id) ?? ITEMS[0]!;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(item.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="hm-showcase">
      <Tabs variant="pill" value={id} onChange={setId}>
        <Tabs.List>
          {ITEMS.map((i) => (
            <Tabs.Tab key={i.id} value={i.id}>
              {i.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>
      <div className="hm-showcase-grid">
        <Card padding="none" className="hm-showcase-stage">
          {/* The key starts each demo fresh. */}
          <div key={item.id}>{item.demo}</div>
        </Card>
        <Card padding="none" className="hm-showcase-code">
          <IconButton size="sm" variant="ghost" label={copied ? 'Copied' : 'Copy the code'} onClick={copy} className="hm-copy">
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </IconButton>
          <pre className="hm-pre" tabIndex={0} aria-label={`${item.label} code`}>
            <code>{highlight(item.code)}</code>
          </pre>
        </Card>
      </div>
      <Link href={item.href} className="hm-more">
        All {item.label} examples and props <ArrowRight size={16} strokeWidth={2} />
      </Link>
    </div>
  );
}
