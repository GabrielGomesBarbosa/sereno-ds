import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Accessibility, ArrowRight, Ban, ExternalLink, Feather, Layers, ListChecks, MonitorSmartphone, MoonStar, Palette, Server } from 'lucide-react';
import { Brand, Button, Card, IconButton, ThemeToggle, Typography } from '@sereno-ds/ui';
import { CATEGORIES, COMPONENTS } from '@/design-system/catalog';
import { DS_VERSION } from '@/design-system/version';
import { CustomizeProvider } from '@/design-system/customize/CustomizeProvider';
import { CustomizeButton } from '@/design-system/customize/CustomizeButton';
import { Waves } from '@/home/art';
import { InstallCommand } from '@/home/InstallCommand';
import { Mosaic } from '@/home/Mosaic';
import { Screen } from '@/home/Screen';
import { Showcase } from '@/home/Showcase';
import { ThemeCode } from '@/home/ThemeCode';
import { ThemeDots } from '@/home/ThemeDots';
import { GithubMark, NextMark, NpmMark, ReactMark } from '@/home/tech';
import '@/home/home.css';

const REPO = 'https://github.com/GabrielGomesBarbosa/sereno-ds';
const NPM_UI = 'https://www.npmjs.com/package/@sereno-ds/ui';
const NPM_TOKENS = 'https://www.npmjs.com/package/@sereno-ds/tokens';
const NPM_SEARCH = 'https://www.npmjs.com/search?q=%40sereno-ds';

// The demo is a separate app (apps/demo). SS-158 sets NEXT_PUBLIC_DEMO_URL for
// the deployed build; locally it runs on :3002.
const DEMO_URL = process.env.NEXT_PUBLIC_DEMO_URL ?? 'http://localhost:3002';

// The number of primitives is the catalogue's: never typed by hand again (it was 30 here long after it was 37).
const COUNT = COMPONENTS.length;

const pageTitle = 'Sereno Design System';
const pageDescription = `${COUNT} token-driven React primitives for the Sereno scheduling platform, native dark mode, no UI base library, built for React and Next.js.`;

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: '/' },
  openGraph: { title: pageTitle, description: pageDescription, url: '/' },
};

const FEATURES: { icon: ReactNode; title: string; body: string }[] = [
  { icon: <Palette size={20} strokeWidth={1.75} />, title: 'Token-driven', body: 'Every value is a CSS custom property. Light and dark are the same components on a different token set.' },
  { icon: <Ban size={20} strokeWidth={1.75} />, title: 'No base library', body: 'No Radix, MUI or Tailwind. Inline styles, built from scratch: the surface is exactly the design system.' },
  { icon: <MoonStar size={20} strokeWidth={1.75} />, title: 'Native dark mode', body: 'One `data-theme` on the root. No theme prop, no variant, no flash.' },
  { icon: <MonitorSmartphone size={20} strokeWidth={1.75} />, title: 'Responsive UI', body: 'Adapts to the pointer, not just the width. Select opens as a bottom sheet on touch, Dialog as a slide-up, the dashboard re-homes its nav.' },
  { icon: <Accessibility size={20} strokeWidth={1.75} />, title: 'Keyboard & focus', body: 'Real focus rings, `:focus-visible`, roving tabindex where it matters, on every control.' },
  { icon: <ListChecks size={20} strokeWidth={1.75} />, title: 'WCAG 2.1 AA audited', body: 'Every primitive checked for contrast, keyboard access, screen readers and focus management, real issues found and fixed, not a badge.' },
  { icon: <Layers size={20} strokeWidth={1.75} />, title: `${COUNT} primitives, ${CATEGORIES.length} categories`, body: 'Core, forms, navigation and feedback, a live preview for each.' },
  { icon: <Feather size={20} strokeWidth={1.75} />, title: 'Zero runtime', body: 'No CSS-in-JS engine. Plain inline styles reading `var(--token)`: nothing ships but the components.' },
  { icon: <Server size={20} strokeWidth={1.75} />, title: 'RSC-ready', body: "Each primitive keeps its own `'use client'` boundary, server components import them freely; only what's interactive hydrates." },
];

/** Renders `backtick` spans in a plain string as styled <code>. */
function withCode(text: string): ReactNode[] {
  return text.split(/`([^`]+)`/).map((part, i) =>
    i % 2 ? (
      <code key={i} className="hm-code">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

export default function Home() {
  return (
    // The same theme as the docs pages: a look picked here is still on when you open them.
    <CustomizeProvider>
      <main className="hm-page">
        <header className="hm-header">
          <div className="hm-wrap hm-header-row">
            <div className="hm-brand">
              <Brand variant="lockup" size={26} />
              <a href={NPM_UI} target="_blank" rel="noopener noreferrer" title="@sereno-ds/ui on npm" aria-label="@sereno-ds/ui on npm" className="hm-version">
                v{DS_VERSION}
              </a>
            </div>
            <nav aria-label="Site" className="hm-nav">
              <Link href="/design-system">Components</Link>
              <Link href="/design-system/tokens">Tokens</Link>
              <Link href="/design-system/theme">Themes</Link>
              <a href={DEMO_URL} target="_blank" rel="noopener noreferrer">
                See the app <ExternalLink size={13} strokeWidth={2} />
              </a>
            </nav>
            <div className="hm-actions">
              {/* Also in the footer: on a phone the header has no room for them beside the theme buttons. */}
              <span className="hm-header-links">
                <IconButton asChild size="sm" label="@sereno-ds packages on npm">
                  <a href={NPM_SEARCH} target="_blank" rel="noopener noreferrer">
                    <NpmMark size={18} />
                  </a>
                </IconButton>
                <IconButton asChild size="sm" label="GitHub repository">
                  <a href={REPO} target="_blank" rel="noopener noreferrer">
                    <GithubMark size={18} />
                  </a>
                </IconButton>
              </span>
              <CustomizeButton />
              <ThemeToggle variant="ghost" />
            </div>
          </div>
        </header>

        <section className="hm-stage">
          <div className="hm-sky" aria-hidden="true">
            <Waves />
          </div>
          <div className="hm-wrap hm-hero">
            <div className="hm-hero-copy">
              <h1 className="hm-title">
                The UI behind Sereno, <span>as a system.</span>
              </h1>
              <p className="hm-lead">
                Token-driven React components with native dark mode and no UI base library. Pick a theme and this whole page wears it.
              </p>
              <div className="hm-cta">
                <Button asChild size="lg" iconRight={<ArrowRight size={18} strokeWidth={2} />}>
                  <Link href="/design-system">Open the Design System</Link>
                </Button>
              </div>
              <InstallCommand />
              <ThemeDots />
              <div className="hm-tech">
                <span>
                  <ReactMark size={16} /> React 18 &amp; 19
                </span>
                <span>
                  <NextMark size={16} /> Next.js App Router
                </span>
              </div>
            </div>
            <Mosaic />
          </div>
        </section>

        <div className="hm-wrap hm-body">
          <section className="hm-section">
            <div className="hm-heading">
              <h2 className="hm-h2">Pieces that make a screen.</h2>
              <Typography variant="body" color="secondary">
                Navigation, figures, a table and its menus. All of it works, and none of it was styled by hand.
              </Typography>
            </div>
            <Screen />
          </section>

          <section className="hm-section">
            <div className="hm-heading">
              <h2 className="hm-h2">Try one, copy it.</h2>
              <Link href="/design-system" className="hm-more">
                Browse all {COUNT} <ArrowRight size={16} strokeWidth={2} />
              </Link>
            </div>
            <Showcase />
          </section>

          <ThemeCode />

          <section className="hm-section">
            <div className="hm-heading">
              <h2 className="hm-h2">What it is.</h2>
            </div>
            <div className="hm-features">
              {FEATURES.map((f) => (
                <Card key={f.title} padding="lg" className="hm-feature">
                  <span className="hm-feature-icon">{f.icon}</span>
                  <Typography as="h3" variant="h3">
                    {f.title}
                  </Typography>
                  <Typography variant="bodySm" style={{ lineHeight: 1.55 }}>
                    {withCode(f.body)}
                  </Typography>
                </Card>
              ))}
            </div>
          </section>

          <section className="hm-final">
            <h2 className="hm-h2">Start with a calm screen.</h2>
            <div className="hm-cta">
              <Button asChild size="lg" iconRight={<ArrowRight size={18} strokeWidth={2} />}>
                <Link href="/design-system">Browse the components</Link>
              </Button>
              <Button asChild size="lg" variant="secondary" iconRight={<ExternalLink size={16} strokeWidth={2} />}>
                <a href={DEMO_URL} target="_blank" rel="noopener noreferrer">
                  See the app
                </a>
              </Button>
            </div>
          </section>

          <footer className="hm-footer">
            <span>
              <Brand variant="symbol" size={16} mono />
              Sereno Design System · v{DS_VERSION}
            </span>
            <a href={REPO} target="_blank" rel="noopener noreferrer">
              <GithubMark size={14} /> GitHub
            </a>
            <a href={NPM_UI} target="_blank" rel="noopener noreferrer">
              <NpmMark size={13} /> npm · ui
            </a>
            <a href={NPM_TOKENS} target="_blank" rel="noopener noreferrer">
              <NpmMark size={13} /> npm · tokens
            </a>
          </footer>
        </div>
      </main>
    </CustomizeProvider>
  );
}
