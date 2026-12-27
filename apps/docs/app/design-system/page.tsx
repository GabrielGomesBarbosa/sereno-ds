import Link from 'next/link';
import { Button, Typography } from '@sereno-ds/ui';
import { CATEGORIES, COMPONENTS } from '@/design-system/catalog';
import { DocPage } from '@/design-system/DocPage';
import { docSectionAnchor } from '@/design-system/TableOfContents';
import { InlineCode } from '@/design-system/ExampleSection';

export default function DesignSystemOverview() {
  const toc = CATEGORIES.map((cat) => ({ id: cat.id, label: cat.label }));

  return (
    <DocPage
      title="Sereno Design System"
      toc={toc}
      intro={
        <>
          <p style={{ margin: 0 }}>
            {COMPONENTS.length} token-driven React primitives for the Sereno scheduling platform. Minimal, clean, native dark mode. Every component
            below has a live preview, a props table and usage examples, toggle the theme in the top-right to see light and dark.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <Button asChild variant="secondary">
              <Link href="/design-system/tokens">View tokens</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/design-system/core/button">Start with Button</Link>
            </Button>
          </div>
        </>
      }
    >
      {CATEGORIES.map((cat) => (
        <section key={cat.id} id={cat.id} style={{ ...docSectionAnchor, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="h2" style={{ letterSpacing: 'normal' }}>
              {cat.label}
            </Typography>
            <Typography variant="bodySm" color="muted" style={{ lineHeight: 'normal' }}>
              {cat.blurb}
            </Typography>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 'var(--space-3)' }}>
            {COMPONENTS.filter((c) => c.category === cat.id).map((c) => (
              <Link
                key={c.slug}
                href={`/design-system/${c.category}/${c.slug}`}
                // The border, the shadow and the hover are in `.ds-overview-card` (globals.css): an inline style cannot be `:hover`, and it
                // would also beat the class.
                className="ds-overview-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  padding: 'var(--space-4)',
                  background: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-card)',
                  textDecoration: 'none',
                }}
              >
                <Typography as="span" variant="h3" style={{ letterSpacing: 'normal', lineHeight: 'normal' }}>
                  {c.name}
                </Typography>
                <Typography as="span" variant="caption" color="secondary">
                  <InlineCode text={c.summary} />
                </Typography>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </DocPage>
  );
}
