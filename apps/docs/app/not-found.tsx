import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button, Typography } from '@sereno-ds/ui';
import { CustomizeProvider } from '@/design-system/customize/CustomizeProvider';
import { Shell } from '@/design-system/Shell';

export const metadata: Metadata = { title: 'Page not found' };

/**
 * Every unknown address of the static export (`out/404.html`, #240). Inside the shell of the Design System pages, so the sidebar, the search,
 * the theme button and a customized theme are there.
 */
export default function NotFound() {
  return (
    <CustomizeProvider>
      <Shell>
        <div style={{ minHeight: '60dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-4)', textAlign: 'center' }}>
          <Typography as="span" variant="eyebrow">
            Error 404
          </Typography>
          <Typography variant="h1">This page does not exist</Typography>
          <Typography variant="body" color="secondary" style={{ maxWidth: 420 }}>
            Check the address, or start again from the overview, which lists every component.
          </Typography>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 'var(--space-3)' }}>
            <Button asChild size="lg" iconRight={<ArrowRight size={18} strokeWidth={2} />}>
              <Link href="/design-system">Go to the overview</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/">Home</Link>
            </Button>
          </div>
        </div>
      </Shell>
    </CustomizeProvider>
  );
}
