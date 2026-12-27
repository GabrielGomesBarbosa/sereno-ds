'use client';

import { Accordion, type AccordionProps, Badge, Card, Typography } from '@sereno-ds/ui';
import { Baby, Scissors, Sparkles } from 'lucide-react';
import * as React from 'react';
import { col } from './_shared';

function AccordionQuestions() {
  return (
    <Accordion defaultValue="payment">
      <Accordion.Item value="payment" title="How can I pay?">
        Pix, debit or credit card, or cash at the counter.
      </Accordion.Item>
      <Accordion.Item value="cancel" title="Can I cancel or reschedule?">
        Yes, up to two hours before your time, from the link in your confirmation message.
      </Accordion.Item>
      <Accordion.Item value="late" title="What if I am late?">
        We wait ten minutes. After that the professional may have to shorten the service.
      </Accordion.Item>
    </Accordion>
  );
}

function AccordionHelp() {
  return (
    <Accordion variant="divided" defaultValue="shipping">
      <Accordion.Item value="shipping" title="What are your shipping options?">
        Standard (5 to 7 days), express (2 to 3 days) and overnight. Free shipping on international orders.
      </Accordion.Item>
      <Accordion.Item value="returns" title="What is your return policy?">
        Send it back within 30 days, unused and in its box.
      </Accordion.Item>
      <Accordion.Item value="support" title="How can I contact customer support?">
        By chat or e-mail, Monday to Friday, 9 to 18.
      </Accordion.Item>
    </Accordion>
  );
}

function AccordionInCard() {
  return (
    <Card padding="lg">
      <Typography variant="h3">Subscription and billing</Typography>
      <Typography variant="bodySm" color="secondary" style={{ marginBottom: 'var(--space-3)' }}>
        Plans, payments and cancellations.
      </Typography>
      <Accordion variant="divided" defaultValue="plans">
        <Accordion.Item value="plans" title="What plans do you offer?">
          Starter, Professional and Business. Each one adds more professionals and more reminders.
        </Accordion.Item>
        <Accordion.Item value="billing" title="How does billing work?">
          Monthly, on the day you subscribed, by card.
        </Accordion.Item>
        <Accordion.Item value="cancel" title="How do I cancel?">
          In Settings, under Subscription. You keep access until the end of the month.
        </Accordion.Item>
      </Accordion>
    </Card>
  );
}

function AccordionDetails() {
  return (
    <Accordion multiple defaultValue={['cut']}>
      <Accordion.Item value="cut" icon={<Scissors size={18} />} title="Haircut" description="45 minutes" meta="R$ 60">
        Wash, cut and finish. Bring a picture if you have one in mind.
      </Accordion.Item>
      <Accordion.Item value="beard" icon={<Sparkles size={18} />} title="Beard" description="30 minutes" meta={<Badge tone="success">New</Badge>}>
        Trim and hot towel.
      </Accordion.Item>
      <Accordion.Item value="kids" icon={<Baby size={18} />} title="Kids" description="Not available online" disabled>
        Ask at the counter.
      </Accordion.Item>
    </Accordion>
  );
}

function Sample(props: Pick<AccordionProps, 'variant' | 'size'> & { open?: string }) {
  const { open, ...rest } = props;
  return (
    <Accordion {...rest} defaultValue={open}>
      <Accordion.Item value="hours" title={`Opening hours (${props.variant ?? props.size})`}>
        Monday to Saturday, 9 to 19.
      </Accordion.Item>
      <Accordion.Item value="parking" title="Parking">
        Two spaces in front of the shop.
      </Accordion.Item>
    </Accordion>
  );
}

function AccordionVariants() {
  return (
    <div style={{ ...col, gap: 24 }}>
      <Sample variant="contained" open="hours" />
      <Sample variant="separated" open="hours" />
      <Sample variant="divided" open="hours" />
    </div>
  );
}

function AccordionSizes() {
  return (
    <div style={{ ...col, gap: 24 }}>
      <Sample size="sm" />
      <Sample size="md" />
      <Sample size="lg" />
    </div>
  );
}

export const accordionDemos = {
  questions: AccordionQuestions,
  help: AccordionHelp,
  'in-card': AccordionInCard,
  details: AccordionDetails,
  variants: AccordionVariants,
  sizes: AccordionSizes,
};
