import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DocPage } from '@/design-system/DocPage';
import { ThemePlayground } from '@/design-system/ThemePlayground';

export const metadata: Metadata = {
  title: 'Theme playground · Design System',
  robots: { index: false, follow: false },
};

const TOC = [
  { id: 'theme', label: 'Theme' },
  { id: 'preview', label: 'Preview' },
  { id: 'contrast', label: 'Contrast report' },
  { id: 'export', label: 'Export and share' },
];

export default function ThemePlaygroundPage() {
  return (
    <DocPage
      kicker="Theming"
      title="Theme playground"
      toc={TOC}
      intro={
        <p style={{ margin: 0 }}>
          Pick the brand colour, the gray and the page background, how round the corners are, how dense the interface is and the fonts, and see a screen of real components change. The colours are made accessible
          for you, and the report says what had to move. Copy the CSS into an app, or share the link.
        </p>
      }
    >
      {/* useSearchParams needs a Suspense boundary in a static export. */}
      <Suspense fallback={null}>
        <ThemePlayground />
      </Suspense>
    </DocPage>
  );
}
