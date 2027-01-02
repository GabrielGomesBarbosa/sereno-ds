'use client';

import * as React from 'react';
import { Check, Copy } from 'lucide-react';
import { Button, Tabs, Typography } from '@sereno-ds/ui';
import type { Example } from './catalog';
import { DEMOS } from './demos';
import { highlight } from './highlight';

export function ExampleSection({ slug, example }: { slug: string; example: Example }) {
  const [view, setView] = React.useState<'preview' | 'code'>('preview');
  const [copied, setCopied] = React.useState(false);
  const Demo = DEMOS[slug]?.[example.id];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(example.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <section id={example.id} style={{ scrollMarginTop: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      <Typography variant="h2" style={{ letterSpacing: '-0.01em' }}>
        {example.title}
      </Typography>
      {example.description && (
        <Typography variant="bodySm" style={{ lineHeight: 1.6, maxWidth: 620 }}>
          <InlineCode text={example.description} />
        </Typography>
      )}

      <div className="ds-example-bar">
        <Tabs value={view} onChange={(v) => setView(v as 'preview' | 'code')} variant="pill">
          <Tabs.List aria-label={`${example.title}: preview or code`}>
            <Tabs.Tab value="preview">Preview</Tabs.Tab>
            <Tabs.Tab value="code">Code</Tabs.Tab>
          </Tabs.List>
        </Tabs>
        <Button variant="ghost" size="sm" iconLeft={copied ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={2} />} onClick={copy}>
          {copied ? 'Copied' : 'Copy code'}
        </Button>
      </div>

      {/* No clip on the card: a live example may pop out a Select / DateTimePicker panel. The code clips its own corners. */}
      <div className="ds-example-card">
        {/* Hidden, not unmounted, while the code shows: what was typed or picked in the demo is still there on the way back. */}
        <div data-example-preview className="ds-stage" hidden={view !== 'preview'}>
          {Demo ? <Demo /> : <em style={{ color: 'var(--text-muted)' }}>No preview.</em>}
        </div>
        {view === 'code' && (
          <pre className="ds-code" tabIndex={0}>
            <code>{highlight(example.code)}</code>
          </pre>
        )}
      </div>
    </section>
  );
}

/** Render `backtick` spans in an authored caption as inline <code>. */
/**
 * Minimal inline markdown: `code`, **bold**, and *italic*. The alternation
 * tries backtick and **bold** first - matching single-`*` italic first
 * would swallow `**bold**` as two adjacent (and unclosed-looking) italics
 * instead. Single-asterisk emphasis was authored all over catalog.ts
 * (`*initial*`, `*starting*`, …) with nothing to render it - every one
 * showed up as literal, un-italicised asterisks.
 */
export function InlineCode({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('`') && p.endsWith('`')) {
          return (
            <code key={i} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.92em', color: 'var(--text-brand)' }}>
              {p.slice(1, -1)}
            </code>
          );
        }
        if (p.startsWith('**') && p.endsWith('**')) {
          return (
            <strong key={i} style={{ fontWeight: 'var(--weight-semibold)', color: 'var(--text-primary)' }}>
              {p.slice(2, -2)}
            </strong>
          );
        }
        if (p.startsWith('*') && p.endsWith('*')) {
          return <em key={i}>{p.slice(1, -1)}</em>;
        }
        return <React.Fragment key={i}>{p}</React.Fragment>;
      })}
    </>
  );
}
