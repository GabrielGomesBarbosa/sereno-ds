import type { ComponentMeta } from '../catalog';
import { R } from './_shared';

export const accordionMeta: ComponentMeta = {
  slug: 'accordion',
  name: 'Accordion',
  category: 'core',
  summary:
    'A list of sections that open and close: questions and answers, service details. A **compound component** built on `Collapsible`, one section open at a time unless `multiple`. To close a single block you already have, use `Collapsible`.',
  props: [
    R('multiple', 'boolean', 'Several sections can be open at once. `value` and `onChange` are then lists.', 'false'),
    R('value / onChange', 'string | null / (value) => void', 'The open section, controlled. `null`: all closed. With `multiple`, a `string[]`.'),
    R('defaultValue', 'string | string[]', 'The open section on the first render, when uncontrolled.'),
    R('variant', "'contained' | 'separated' | 'divided'", 'One surface, one card per section, or lines only.', "'contained'"),
    R('size', "'sm' | 'md' | 'lg'", 'Height, padding and type size of the sections.', "'md'"),
    R('headingLevel', '2 | 3 | 4 | 5 | 6', 'Level of the heading around each header, to fit the page outline.', '3'),
    R('Accordion.Item · value', 'string', 'This section’s identity: compared against the root `value`.'),
    R('Accordion.Item · title', 'ReactNode', 'The header.'),
    R('Accordion.Item · description / icon / meta', 'ReactNode', 'A second line, a leading icon, and trailing content such as a badge or a price. Nothing clickable.'),
    R('Accordion.Item · disabled', 'boolean', 'The section cannot be opened or closed.', 'false'),
    R('Accordion.Item · children', 'ReactNode', 'What opens.'),
  ],
  code: `<Accordion defaultValue="payment">
  <Accordion.Item value="payment" title="How can I pay?">Pix, card or cash.</Accordion.Item>
  <Accordion.Item value="cancel" title="Can I cancel?">Up to two hours before.</Accordion.Item>
</Accordion>`,
  examples: [
    {
      id: 'questions',
      title: 'Questions and answers',
      description: 'The default: one surface, one section open at a time. Pressing the open one closes it. Up, Down, Home and End move between headers.',
      code: `<Accordion defaultValue="payment">
  <Accordion.Item value="payment" title="How can I pay?">…</Accordion.Item>
  <Accordion.Item value="cancel" title="Can I cancel or reschedule?">…</Accordion.Item>
  <Accordion.Item value="late" title="What if I am late?">…</Accordion.Item>
</Accordion>`,
    },
    {
      id: 'help',
      title: 'A help page',
      description: '`variant="divided"`: only the lines, the text aligned with the page.',
      code: `<Accordion variant="divided" defaultValue="shipping">
  <Accordion.Item value="shipping" title="What are your shipping options?">…</Accordion.Item>
  <Accordion.Item value="returns" title="What is your return policy?">…</Accordion.Item>
  <Accordion.Item value="support" title="How can I contact customer support?">…</Accordion.Item>
</Accordion>`,
    },
    {
      id: 'in-card',
      title: 'In a card',
      description: 'A title and a line of context in a `Card`, with a `divided` accordion under them.',
      code: `<Card padding="lg">
  <Typography variant="h3">Subscription and billing</Typography>
  <Typography variant="bodySm" color="secondary">Plans, payments and cancellations.</Typography>
  <Accordion variant="divided" defaultValue="plans">
    <Accordion.Item value="plans" title="What plans do you offer?">…</Accordion.Item>
    <Accordion.Item value="billing" title="How does billing work?">…</Accordion.Item>
    <Accordion.Item value="cancel" title="How do I cancel?">…</Accordion.Item>
  </Accordion>
</Card>`,
    },
    {
      id: 'details',
      title: 'Icon, description and meta',
      description: '`multiple` leaves the others open. `meta` takes a price, a count or a `Badge`.',
      code: `<Accordion multiple>
  <Accordion.Item value="cut" icon={<Scissors size={18} />} title="Haircut" description="45 minutes" meta="R$ 60">…</Accordion.Item>
  <Accordion.Item value="beard" icon={<Sparkles size={18} />} title="Beard" description="30 minutes" meta={<Badge tone="success">New</Badge>}>…</Accordion.Item>
  <Accordion.Item value="kids" icon={<Baby size={18} />} title="Kids" description="Not available online" disabled>…</Accordion.Item>
</Accordion>`,
    },
    {
      id: 'variants',
      title: 'Variants',
      description: '`contained` is one surface, `separated` a card per section, `divided` only the lines, for a section that already sits on a surface.',
      code: `<Accordion variant="contained">…</Accordion>
<Accordion variant="separated">…</Accordion>
<Accordion variant="divided">…</Accordion>`,
    },
    {
      id: 'sizes',
      title: 'Sizes',
      description: '`sm` for a side panel, `md` (the default) for a page, `lg` for a landing page.',
      code: `<Accordion size="sm">…</Accordion>
<Accordion size="md">…</Accordion>
<Accordion size="lg">…</Accordion>`,
    },
  ],
};
