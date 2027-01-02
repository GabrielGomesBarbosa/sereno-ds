import Link from 'next/link';
import { Button, Typography } from '@sereno-ds/ui';
import { CATEGORIES, COMPONENTS } from '@/design-system/catalog';
import { DocPage } from '@/design-system/DocPage';
import { docSectionAnchor } from '@/design-system/TableOfContents';
import { InlineCode } from '@/design-system/ExampleSection';
import { ComponentPreview } from '@/design-system/previews';

export default function DesignSystemOverview() {
  const toc = CATEGORIES.map((cat) => ({ id: cat.id, label: cat.label }));

  return (
    <DocPage
      title="Sereno Design System"
      toc={toc}
      wide
      intro={
        <>
          <p style={{ margin: 0 }}>
            {COMPONENTS.length} token-driven React primitives for the Sereno scheduling platform. Minimal, clean, native dark mode. Each card below
            shows the component itself and opens its examples and props. Change the theme in the top-right and the cards follow.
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 'var(--space-4)' }}>
            {COMPONENTS.filter((c) => c.category === cat.id).map((c) => (
              // The border, the shadow and the hover are in `.ds-overview-card` (globals.css). The link is the name, stretched over the card: the
              // preview above it has buttons and fields, which may not live inside an `<a>`.
              <div key={c.slug} className="ds-overview-card">
                <ComponentPreview slug={c.slug} />
                <div className="ds-overview-text">
                  <Typography as="span" variant="h3" style={{ letterSpacing: 'normal', lineHeight: 'normal' }}>
                    <Link className="ds-overview-link" href={`/design-system/${c.category}/${c.slug}`}>
                      {c.name}
                    </Link>
                  </Typography>
                  <Typography as="span" variant="caption" color="secondary">
                    <InlineCode text={c.summary} />
                  </Typography>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </DocPage>
  );
}
