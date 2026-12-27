import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Brand, Button, ThemeToggle, Typography } from '@sereno-ds/ui';

export const metadata: Metadata = { title: 'Page not found' };

/** Every unknown address of the static export (`out/404.html`, #240). In English, as the demo's home, where it sends the person back. */
export default function NotFound() {
  return (
    <div lang="en" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', padding: '0 var(--gutter-desktop)', background: 'var(--bg-canvas)' }}>
      <header style={{ width: '100%', maxWidth: 'var(--container-app)', margin: '0 auto', height: 'var(--topbar-height)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" aria-label="Sereno: home" style={{ display: 'inline-flex', textDecoration: 'none' }}>
          <Brand variant="lockup" size={26} />
        </Link>
        <ThemeToggle variant="ghost" />
      </header>
      {/* The bottom padding is the height of the header: the message sits in the middle of the screen, not of what is left of it. */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-4)', textAlign: 'center', paddingBottom: 'var(--topbar-height)' }}>
        <Typography as="span" variant="eyebrow">
          Error 404
        </Typography>
        <Typography variant="h1">This page does not exist</Typography>
        <Typography variant="body" color="secondary" style={{ maxWidth: 420 }}>
          Check the address, or go back to the start of the demo, which links to every screen.
        </Typography>
        <Button asChild size="lg" iconRight={<ArrowRight size={18} strokeWidth={2} />}>
          <Link href="/">Back to the demo</Link>
        </Button>
      </main>
    </div>
  );
}
