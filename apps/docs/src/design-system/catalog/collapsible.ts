import type { ComponentMeta } from '../catalog';
import { R } from './_shared';

export const collapsibleMeta: ComponentMeta = {
  slug: 'collapsible',
  name: 'Collapsible',
  category: 'core',
  summary:
    'One block that opens and closes, around whatever you already have: a card, a form section. A **compound component** that draws no surface of its own. For a list of sections that answer to each other, use `Accordion`.',
  props: [
    R('open / onOpenChange', 'boolean / (open) => void', 'Controlled state. Leave `open` out to let the component keep it.'),
    R('defaultOpen', 'boolean', 'Open on the first render, when uncontrolled.', 'false'),
    R('disabled', 'boolean', 'The trigger cannot be pressed; the content stays as it is.', 'false'),
    R('Collapsible.Trigger · headingLevel', '2 | 3 | 4 | 5 | 6', 'Wraps the button in a heading of this level. Put no heading and no other control inside the trigger.'),
    R('Collapsible.Trigger · chevron', "'start' | 'end' | 'none'", 'Where the chevron goes.', "'end'"),
    R('Collapsible.Trigger · asChild', 'boolean', 'Uses the child, a `Button` or an `IconButton`, as the trigger. It keeps its own look and gets no chevron.', 'false'),
    R('Collapsible.Trigger · children', 'ReactNode', 'What the button says: text, a logo, a badge.'),
    R('Collapsible.Content', 'ReactNode', 'What opens. Closed, it stays mounted and hidden, so what was typed in it is kept.'),
  ],
  code: `<Card padding="lg">
  <Collapsible defaultOpen>
    <Collapsible.Trigger headingLevel={3}>SendGrid <Badge tone="success">Active</Badge></Collapsible.Trigger>
    <Collapsible.Content>…</Collapsible.Content>
  </Collapsible>
</Card>`,
  examples: [
    {
      id: 'cards',
      title: 'Cards that close',
      description:
        'The `Card` stays a `Card`: the `Collapsible` goes inside it. A button for another action sits **beside** the trigger, not inside it. A popup inside the content, like this `Select`, is not cut off.',
      code: `<Card padding="lg">
  <Collapsible>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Collapsible.Trigger headingLevel={3}>Resend <Badge>Not configured</Badge></Collapsible.Trigger>
      <Button variant="secondary" size="sm">Activate</Button>
    </div>
    <Collapsible.Content>…</Collapsible.Content>
  </Collapsible>
</Card>`,
    },
    {
      id: 'inline',
      title: 'Inside a form',
      description: '`chevron="start"` reads as a small disclosure, for options most people never need.',
      code: `<Collapsible>
  <Collapsible.Trigger chevron="start">Advanced options</Collapsible.Trigger>
  <Collapsible.Content>…</Collapsible.Content>
</Collapsible>`,
    },
    {
      id: 'controlled',
      title: 'Controlled',
      description: 'With `open` your screen decides: open the section that has an error, or one asked for from elsewhere.',
      code: `const [open, setOpen] = React.useState(false);

<Button variant="secondary" onClick={() => setOpen(true)}>Show the address</Button>
<Collapsible open={open} onOpenChange={setOpen}>
  <Collapsible.Trigger>Address</Collapsible.Trigger>
  <Collapsible.Content>…</Collapsible.Content>
</Collapsible>`,
    },
    {
      id: 'order',
      title: 'Summary and details',
      description: 'What matters stays on screen; the rest opens under it.',
      code: `<Collapsible>
  <Collapsible.Trigger>Order #4189</Collapsible.Trigger>
  <div>Status: <Badge tone="success">Shipped</Badge></div>
  <Collapsible.Content>…address and items…</Collapsible.Content>
</Collapsible>`,
    },
    {
      id: 'checkboxes',
      title: 'Settings',
      description: 'A group of options kept closed until asked for. What was ticked is kept.',
      code: `<Collapsible>
  <Collapsible.Trigger chevron="start">Notification settings</Collapsible.Trigger>
  <Collapsible.Content>
    <Checkbox label="Push notifications" defaultChecked />
    <Checkbox label="E-mail notifications" />
    <Checkbox label="SMS notifications" />
  </Collapsible.Content>
</Collapsible>`,
    },
    {
      id: 'show-more',
      title: 'Show more, at the bottom',
      description: 'The trigger can come after the content. With `asChild` it is a `Button` of yours, and `open` lets its words follow.',
      code: `<Collapsible open={open} onOpenChange={setOpen}>
  <Collapsible.Content>…</Collapsible.Content>
  <Collapsible.Trigger asChild>
    <Button variant="ghost" fullWidth>{open ? 'Show less' : 'Show more'}</Button>
  </Collapsible.Trigger>
</Collapsible>`,
    },
    {
      id: 'more-fields',
      title: 'More fields',
      description: 'An `IconButton` beside a field opens the ones that go with it.',
      code: `<Collapsible>
  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
    <Input label="Price" prefix="R$" containerStyle={{ flex: 1, minWidth: 0 }} />
    <Collapsible.Trigger asChild>
      <IconButton variant="secondary" label="Pricing options"><SlidersHorizontal /></IconButton>
    </Collapsible.Trigger>
  </div>
  <Collapsible.Content>…</Collapsible.Content>
</Collapsible>`,
    },
    {
      id: 'profile',
      title: 'A person',
      description: 'The trigger takes any content: here an `Avatar` and two lines.',
      code: `<Collapsible>
  <Collapsible.Trigger><Avatar name="Ana Ramos" size="sm" /> Ana Ramos</Collapsible.Trigger>
  <Collapsible.Content>…</Collapsible.Content>
</Collapsible>`,
    },
    {
      id: 'tree',
      title: 'Nested',
      description: 'One `Collapsible` inside another: folders, a menu with groups.',
      code: `<Collapsible defaultOpen>
  <Collapsible.Trigger chevron="start">src</Collapsible.Trigger>
  <Collapsible.Content>
    <Collapsible>
      <Collapsible.Trigger chevron="start">components</Collapsible.Trigger>
      <Collapsible.Content>…</Collapsible.Content>
    </Collapsible>
  </Collapsible.Content>
</Collapsible>`,
    },
    {
      id: 'disabled',
      title: 'Disabled',
      description: 'The trigger cannot be pressed.',
      code: `<Collapsible disabled>
  <Collapsible.Trigger>Billing (ask an administrator)</Collapsible.Trigger>
</Collapsible>`,
    },
  ],
};
