import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ThemePreview } from '@/design-system/ThemePreview';

// Not under /design-system: that layout draws the docs shell around every page, and this one is the inside of an iframe, nothing around it (#201).
export const metadata: Metadata = {
  title: 'Theme preview',
  description: 'A screen of Sereno components painted with the theme the URL describes. The target of the theme playground.',
};

export default function ThemePreviewPage() {
  // useSearchParams needs a Suspense boundary in a static export.
  return (
    <Suspense fallback={null}>
      <ThemePreview />
    </Suspense>
  );
}
