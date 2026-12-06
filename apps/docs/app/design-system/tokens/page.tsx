import type { Metadata } from 'next';
import { CalendarClock } from 'lucide-react';
import { Typography } from '@sereno-ds/ui';
import { DocPage } from '@/design-system/DocPage';
import { docSectionAnchor } from '@/design-system/TableOfContents';

export const metadata: Metadata = {
  title: 'Tokens · Design System',
  robots: { index: false, follow: false },
};

const TOC = [
  { id: 'colours', label: 'Colours' },
  { id: 'type-scale', label: 'Type scale' },
  { id: 'spacing-scale', label: 'Spacing scale' },
  { id: 'density-roundness', label: 'Density & roundness' },
  { id: 'grid', label: 'Grid & iconography' },
  { id: 'contrast', label: 'Contrast' },
];

const SURFACES = [
  ['--bg-canvas', 'Canvas'],
  ['--bg-surface', 'Surface'],
  ['--bg-subtle', 'Subtle'],
  ['--bg-sunken', 'Sunken'],
  ['--bg-brand-soft', 'Brand soft'],
  ['--bg-accent-soft', 'Accent soft'],
  ['--bg-inverse', 'Inverse'],
];
const TEXTS = [
  ['--text-primary', 'Primary'],
  ['--text-secondary', 'Secondary'],
  ['--text-muted', 'Muted'],
  ['--text-brand', 'Brand'],
  ['--text-accent', 'Accent'],
];
const INTERACTIVE = [
  ['--interactive-primary', 'Primary'],
  ['--interactive-accent', 'Accent'],
  ['--interactive-success', 'Success'],
  ['--interactive-warning', 'Warning'],
  ['--interactive-error', 'Error'],
  ['--border-default', 'Border'],
  ['--border-strong', 'Border strong'],
];
const STATUS = [
  ['--status-success-bg', '--status-success-fg', 'success'],
  ['--status-warning-bg', '--status-warning-fg', 'warning'],
  ['--status-error-bg', '--status-error-fg', 'error'],
  ['--status-neutral-bg', '--status-neutral-fg', 'neutral'],
  ['--status-info-bg', '--status-info-fg', 'info'],
];

const TYPE_SCALE: [string, string][] = [
  ['--text-5xl', '48'],
  ['--text-4xl', '38'],
  ['--text-3xl', '31'],
  ['--text-2xl', '25'],
  ['--text-xl', '21'],
  ['--text-lg', '18'],
  ['--text-md', '16'],
  ['--text-base', '15'],
  ['--text-sm', '13'],
  ['--text-xs', '12'],
  ['--text-2xs', '11'],
];

const SPACE_SCALE: [string, string][] = [
  ['--space-1', '4'],
  ['--space-2', '8'],
  ['--space-3', '12'],
  ['--space-4', '16'],
  ['--space-5', '20'],
  ['--space-6', '24'],
  ['--space-7', '32'],
  ['--space-8', '40'],
  ['--space-9', '48'],
  ['--space-10', '64'],
];

const CONTAINERS: [string, string, string][] = [
  ['--container-narrow', '480', 'Focused single-column flow (booking card)'],
  ['--container-content', '760', 'Reading width: docs, forms, marketing'],
  ['--container-app', '1240', 'Full app shell (dashboard)'],
];

const BREAKPOINTS: [string, string][] = [
  ['--bp-sm', '560'],
  ['--bp-md', '768'],
  ['--bp-lg', '1024'],
  ['--bp-xl', '1280'],
];

const ICON_SIZES: [string, string][] = [
  ['--icon-xs', '14'],
  ['--icon-sm', '16'],
  ['--icon-md', '18'],
  ['--icon-lg', '20'],
  ['--icon-xl', '24'],
];

// WCAG 2.1 contrast ratios - worst case in the group, light × dark.
// Recompute if any colour token changes (see the SS-45 audit). AA = 4.5:1 for
// body text, 3:1 for large text / non-text UI.
const CONTRAST: { pair: string; need: string; light: string; dark: string }[] = [
  { pair: 'text-primary on any surface', need: '4.5', light: '12.2', dark: '11.2' },
  { pair: 'text-secondary on any surface', need: '4.5', light: '5.0', dark: '6.1' },
  { pair: 'text-muted on surface / canvas', need: '4.5', light: '4.6', dark: '5.3' },
  { pair: 'text-brand / text-link', need: '4.5', light: '5.5', dark: '7.4' },
  { pair: 'text-accent', need: '4.5', light: '5.1', dark: '8.6' },
  { pair: 'Badge / Alert text (status -fg on -bg)', need: '4.5', light: '5.0', dark: '6.3' },
  { pair: 'Button label (fg on fill)', need: '4.5', light: '4.5', dark: '5.1' },
  { pair: 'Status dots on surface', need: '3.0', light: '3.2', dark: '5.2' },
  { pair: 'Focus ring on surface', need: '3.0', light: '4.7', dark: '5.2' },
];

const mono: React.CSSProperties = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.92em',
  color: 'var(--text-primary)',
};

const SECTION_LABEL_OVERRIDE: React.CSSProperties = { fontWeight: 'var(--weight-bold)' };

function Swatch({ varName, name }: { varName: string; name: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ height: 56, borderRadius: 'var(--radius-md)', background: `var(${varName})`, border: '1px solid var(--border-default)' }} />
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <Typography as="span" variant="caption" color="primary" style={{ fontWeight: 'var(--weight-semibold)', lineHeight: 'normal' }}>
          {name}
        </Typography>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>{varName}</span>
      </div>
    </div>
  );
}

function ThemePanel({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <div
      data-theme={theme}
      style={{
        background: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
        border: '1px solid var(--border-default)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-6)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-6)',
      }}
    >
      <Typography as="span" variant="h3" style={{ fontWeight: 'var(--weight-extrabold)', letterSpacing: 'normal', lineHeight: 'normal' }}>
        {theme === 'light' ? 'Light' : 'Dark'}
      </Typography>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <Typography as="p" variant="eyebrow" style={SECTION_LABEL_OVERRIDE}>
          Surfaces
        </Typography>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 'var(--space-3)' }}>
          {SURFACES.map(([v, n]) => (
            <Swatch key={v} varName={v} name={n} />
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <Typography as="p" variant="eyebrow" style={SECTION_LABEL_OVERRIDE}>
          Interactive & borders
        </Typography>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 'var(--space-3)' }}>
          {INTERACTIVE.map(([v, n]) => (
            <Swatch key={v} varName={v} name={n} />
          ))}
        </div>
        <Typography variant="bodySm" style={{ lineHeight: 1.6, maxWidth: 560 }}>
          Solid fills for <code style={mono}>Button</code> / <code style={mono}>IconButton</code>. No <code style={mono}>--interactive-info</code>:
          on an action, &ldquo;info&rdquo; is the brand indigo, i.e. <code style={mono}>--interactive-primary</code>.
        </Typography>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <Typography as="p" variant="eyebrow" style={SECTION_LABEL_OVERRIDE}>
          Text
        </Typography>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {TEXTS.map(([v, n]) => (
            <Typography as="span" key={v} variant="body" style={{ fontWeight: 'var(--weight-semibold)', lineHeight: 'normal', color: `var(${v})` }}>
              {n}: {v}
            </Typography>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <Typography as="p" variant="eyebrow" style={SECTION_LABEL_OVERRIDE}>
          Status tones
        </Typography>
        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          {STATUS.map(([bg, fg, n]) => (
            <Typography
              as="span"
              key={n}
              variant="caption"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '4px 10px',
                borderRadius: 'var(--radius-chip)',
                background: `var(${bg})`,
                color: `var(${fg})`,
                fontWeight: 'var(--weight-semibold)',
              }}
            >
              {n}
            </Typography>
          ))}
        </div>
        <Typography variant="bodySm" style={{ lineHeight: 1.6, maxWidth: 560 }}>
          The five-word tone family (<code style={mono}>success</code>, <code style={mono}>warning</code>, <code style={mono}>error</code>,{' '}
          <code style={mono}>info</code>, <code style={mono}>neutral</code>) shared by <code style={mono}>Badge</code>, <code style={mono}>Alert</code>{' '}
          and <code style={mono}>Toast</code>. Each has <code style={mono}>-bg</code>, <code style={mono}>-fg</code> and <code style={mono}>-dot</code> tokens.
        </Typography>
      </div>
    </div>
  );
}

export default function TokensPage() {
  return (
    <DocPage
      title="Tokens"
      toc={TOC}
      intro={
        <p style={{ margin: 0 }}>
          Semantic aliases in both themes, the type scale (ratio ~1.22, 15px base) and the spacing scale (4px base). Every component
          reads only these tokens.
        </p>
      }
    >
      <section id="colours" style={{ ...docSectionAnchor, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <Typography as="h2" variant="eyebrow" style={SECTION_LABEL_OVERRIDE}>
          Colours: light × dark
        </Typography>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-4)' }}>
          <ThemePanel theme="light" />
          <ThemePanel theme="dark" />
        </div>
      </section>

      <section id="type-scale" style={{ ...docSectionAnchor, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <Typography as="h2" variant="eyebrow" style={SECTION_LABEL_OVERRIDE}>
          Type scale
        </Typography>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', borderTop: '1px solid var(--border-default)' }}>
          {TYPE_SCALE.map(([v, px]) => (
            <div key={v} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 'var(--space-2) var(--space-4)', borderBottom: '1px solid var(--border-default)', paddingBottom: 'var(--space-3)' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', width: 132, flex: '0 0 auto', whiteSpace: 'nowrap' }}>
                {v} · {px}px
              </span>
              <Typography as="span" variant="h1" style={{ fontSize: `var(${v})`, minWidth: 0, overflowWrap: 'anywhere' }}>
                Confirmed
              </Typography>
            </div>
          ))}
        </div>
      </section>

      <section id="spacing-scale" style={{ ...docSectionAnchor, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <Typography as="h2" variant="eyebrow" style={SECTION_LABEL_OVERRIDE}>
          Spacing scale
        </Typography>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {SPACE_SCALE.map(([v, px]) => (
            <div key={v} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', width: 132, flex: '0 0 auto', whiteSpace: 'nowrap' }}>
                {v} · {px}px
              </span>
              <span style={{ display: 'block', height: 16, width: `var(${v})`, background: 'var(--interactive-primary)', borderRadius: 'var(--radius-xs)' }} />
            </div>
          ))}
        </div>
      </section>

      <section id="density-roundness" style={{ ...docSectionAnchor, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <Typography as="h2" variant="eyebrow" style={SECTION_LABEL_OVERRIDE}>
          Density &amp; roundness
        </Typography>
        <Typography variant="bodySm" style={{ lineHeight: 1.6, maxWidth: 560 }}>
          Try them: the gear in the header opens a panel with the roundness, the density, the brand colour and the fonts, and the whole docs follows it, so you
          can watch any component page change.
        </Typography>
        <Typography variant="bodySm" style={{ lineHeight: 1.6, maxWidth: 560 }}>
          The look is two numbers, both <code>1</code> in the Sereno look. <code>--radius-factor</code> multiplies every radius: <code>0</code> is
          square, above <code>1</code> is rounder. A pill (<code>--radius-pill</code>: a switch, a radio) and the avatar (<code>--radius-avatar</code>) stay
          round; the badge (<code>--radius-chip</code>) follows, a pill from <code>1</code> up, squarer below and square at <code>0</code>.
        </Typography>
        <Typography variant="bodySm" style={{ lineHeight: 1.6, maxWidth: 560 }}>
          <code>--scaling</code> is the density: it multiplies the space scale (<code>--space-1</code> to <code>--space-12</code>), the gutters, the
          stacks, the control heights and the two bars (<code>--topbar-height</code>, <code>--bottom-nav-height</code>). Below <code>1</code> is denser,
          above is roomier; the documented range is <code>0.9</code> to <code>1.1</code>. It does not scale the text sizes, the icons, the tap target
          floor (<code>--tap-target-min</code>), the container widths or the breakpoints.
        </Typography>
        <Typography variant="bodySm" style={{ lineHeight: 1.6, maxWidth: 560 }}>
          Set them on <code>:root</code>. A custom property that uses <code>var()</code> is resolved where it is declared, so setting a multiplier on a
          wrapper would not reach the tokens, which are declared on <code>:root</code>.
        </Typography>
        <pre style={{ margin: 0, padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', overflowX: 'auto', maxWidth: 560 }}>
          {':root { --radius-factor: 0.5; --scaling: 0.9; }   /* squarer and denser */'}
        </pre>
      </section>

      <section id="grid" style={{ ...docSectionAnchor, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <Typography as="h2" variant="eyebrow" style={SECTION_LABEL_OVERRIDE}>
          Grid &amp; iconography
        </Typography>
        <Typography variant="bodySm" style={{ lineHeight: 1.6, maxWidth: 560 }}>
          There is no column-grid system: layout is flex / CSS grid, kept within one of three max content widths. The
          breakpoints are the fixed set of widths where the layout switches between phone, tablet and desktop.
        </Typography>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <Typography as="p" variant="caption" color="secondary" style={{ fontWeight: 'var(--weight-semibold)', lineHeight: 'normal' }}>
            Content widths
          </Typography>
          {CONTAINERS.map(([v, px, use]) => (
            <div key={v} style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-primary)', minWidth: 210 }}>
                {v} · {px}px
              </span>
              <Typography as="span" variant="caption">
                {use}
              </Typography>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <Typography as="p" variant="caption" color="secondary" style={{ fontWeight: 'var(--weight-semibold)', lineHeight: 'normal' }}>
            Breakpoints
          </Typography>
          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {BREAKPOINTS.map(([v, px]) => (
              <span
                key={v}
                style={{
                  display: 'inline-flex',
                  gap: 6,
                  alignItems: 'baseline',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-chip)',
                  background: 'var(--bg-subtle)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-primary)',
                }}
              >
                {v}
                <span style={{ color: 'var(--text-muted)' }}>{px}px</span>
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <Typography as="p" variant="caption" color="secondary" style={{ fontWeight: 'var(--weight-semibold)', lineHeight: 'normal' }}>
            Icon sizes
          </Typography>
          <Typography variant="bodySm" style={{ lineHeight: 1.6, maxWidth: 560 }}>
            <code style={mono}>lucide-react</code> at <code style={mono}>strokeWidth&#123;1.75&#125;</code>. <code style={mono}>sm</code>/
            <code style={mono}>md</code> controls use 16, <code style={mono}>lg</code> uses 18, standalone icons 20.
          </Typography>
          <div style={{ display: 'flex', gap: 'var(--space-5)', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            {ICON_SIZES.map(([v, px]) => (
              <div key={v} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: 'var(--text-primary)' }}>
                <CalendarClock size={Number(px)} strokeWidth={1.75} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>
                  {v.replace('--icon-', '')} · {px}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contrast" style={{ ...docSectionAnchor, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <Typography as="h2" variant="eyebrow" style={SECTION_LABEL_OVERRIDE}>
          Contrast (WCAG 2.1 AA)
        </Typography>
        <Typography variant="bodySm" style={{ lineHeight: 1.6, maxWidth: 560 }}>
          Worst-case ratio per group, light × dark. Body text needs <code style={mono}>4.5:1</code>, large text and non-text UI
          need <code style={mono}>3:1</code>. Every pair below passes for its use.
        </Typography>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', minWidth: 460 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--text-muted)' }}>
                <th style={{ padding: '6px 16px 6px 0', fontWeight: 600 }}>Pair</th>
                <th style={{ padding: '6px 16px 6px 0', fontWeight: 600 }}>Need</th>
                <th style={{ padding: '6px 16px 6px 0', fontWeight: 600 }}>Light</th>
                <th style={{ padding: '6px 16px 6px 0', fontWeight: 600 }}>Dark</th>
              </tr>
            </thead>
            <tbody>
              {CONTRAST.map((r) => (
                <tr key={r.pair} style={{ borderTop: '1px solid var(--border-default)', color: 'var(--text-primary)' }}>
                  <td style={{ padding: '6px 16px 6px 0' }}>{r.pair}</td>
                  <td style={{ padding: '6px 16px 6px 0', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{r.need}</td>
                  <td style={{ padding: '6px 16px 6px 0', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>{r.light}:1</td>
                  <td style={{ padding: '6px 16px 6px 0', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>{r.dark}:1</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Typography variant="bodySm" style={{ lineHeight: 1.6, maxWidth: 560 }}>
          <strong>Exemptions:</strong> disabled text (<code style={mono}>--text-disabled</code>, ~2.5:1). WCAG 1.4.3 excludes
          inactive controls. Resting <code style={mono}>--border-default</code> / <code style={mono}>--border-strong</code>:
          decorative, and never the only affordance (fields also carry a label, fill and focus ring).{' '}
          <code style={mono}>--text-muted</code> on <code style={mono}>--bg-subtle</code> / <code style={mono}>--bg-sunken</code>{' '}
          lands ~4.2:1 → large text only; use <code style={mono}>--text-secondary</code> there for body copy.
        </Typography>
      </section>
    </DocPage>
  );
}
