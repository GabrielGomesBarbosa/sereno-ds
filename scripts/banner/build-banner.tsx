/**
 * Step 1 of `npm run gen:banner`: writes the page that gets photographed into the link-share card of the
 * Design System site and the banner of the README (apps/docs/app/opengraph-image.png, 1200x630).
 *
 * The page is not a drawing: the cards are the real `@sereno-ds/ui` components on the real tokens and fonts, in the
 * look of the site's home page (its sky, cover art and bars come from apps/docs/src/home), and the number of
 * components is `COMPONENTS.length` of the catalogue, so the banner cannot drift away from the library the way a
 * hand-written "30 token-driven..." did. Step 2 (`render.mjs`, run in the pinned Playwright image) takes the picture.
 */
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Check } from 'lucide-react';
import { Avatar, Badge, Brand, Button, Card, StatCard, StatusDot, Switch, Toast, Typography } from '@sereno-ds/ui';
import { COMPONENTS } from '../../apps/docs/src/design-system/catalog.ts';
import { LOOKS } from '../../apps/docs/src/design-system/looks.ts';
import { CoverArt, Waves, WeekBars } from '../../apps/docs/src/home/art.tsx';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT_DIR = join(ROOT, 'scripts', '.banner');
const COUNT = COMPONENTS.length;

const LINES = [`${COUNT} components with native dark mode,`, 'no UI base library, and a theme for your brand.'];
/** What a screen reader (and the og:image:alt tag) says about the picture. */
export const ALT = `Sereno Design System: ${COUNT} token-driven React primitives, native dark mode, no UI base library and a theme for your brand. Cards built with the library are shown next to the text.`;

const TEAM = [
  { name: 'Juliana Prado', role: 'Dermatologist', tone: 'success', state: 'Free' },
  { name: 'Carlos Dias', role: 'Physiotherapist', tone: 'warning', state: 'Busy' },
  { name: 'Marina Alves', role: 'Nutritionist', tone: 'success', state: 'Free' },
] as const;

function Cards() {
  return (
    <div className="cards">
      <div className="col">
        <Card padding="none" elevation="md" className="hm-cover">
          <CoverArt />
          <div className="hm-cover-body">
            <div className="hm-line">
              <div className="hm-stack">
                <Typography as="span" variant="h3">
                  Therapy session
                </Typography>
                <Typography as="span" variant="caption" color="muted">
                  50 min · R$ 180
                </Typography>
              </div>
              <Badge tone="info" style={{ marginLeft: 'auto' }}>
                Online
              </Badge>
            </div>
            <Button fullWidth>Book a time</Button>
          </div>
        </Card>
        <Toast tone="success" title="Booking confirmed" description="Ana Ramos, Tuesday at 10:00" />
        <Card padding="md" elevation="md" className="hm-tile fill">
          <div className="hm-line">
            <div className="hm-stack">
              <Typography as="span" variant="eyebrow">
                This week
              </Typography>
              <span className="hm-figure">R$ 4,320</span>
            </div>
            <Badge tone="success" style={{ marginLeft: 'auto', alignSelf: 'flex-start' }}>
              +12%
            </Badge>
          </div>
          <WeekBars />
        </Card>
      </div>
      <div className="col">
        <Card padding="md" elevation="md" className="hm-tile">
          <div className="hm-line">
            <Avatar name="Ana Ramos" size="md" status="confirmed" />
            <div className="hm-stack">
              <Typography as="span" variant="h3">
                Ana Ramos
              </Typography>
              <Typography as="span" variant="caption" color="muted">
                Tue, 10:00
              </Typography>
            </div>
            <Badge tone="success" size="sm" style={{ marginLeft: 'auto' }}>
              Confirmed
            </Badge>
          </div>
          <div className="hm-times">
            {['09:00', '10:00', '11:30', '14:00'].map((time) => (
              <Button key={time} size="sm" variant={time === '10:00' ? 'accent' : 'secondary'}>
                {time}
              </Button>
            ))}
          </div>
          <Switch label="WhatsApp reminder" checked onChange={() => {}} />
          <div className="hm-line">
            <Button variant="secondary">Back</Button>
            <Button variant="accent" fullWidth iconLeft={<Check size={17} strokeWidth={2} />}>
              Confirm
            </Button>
          </div>
        </Card>
        <div className="hm-pair">
          <StatCard label="Today" value={12} />
          <StatCard label="Clients" value={48} />
        </div>
        <Card padding="md" elevation="md" className="hm-tile hm-team fill">
          {TEAM.map((person) => (
            <div key={person.name} className="hm-line">
              <Avatar name={person.name} size="sm" />
              <div className="hm-stack">
                <Typography as="span" variant="bodySm">
                  {person.name}
                </Typography>
                <Typography as="span" variant="caption" color="muted">
                  {person.role}
                </Typography>
              </div>
              <span className="hm-state">
                <StatusDot tone={person.tone} />
                <Typography as="span" variant="caption">
                  {person.state}
                </Typography>
              </span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

const brand = renderToStaticMarkup(<Brand variant="lockup" size={46} />);
const cards = renderToStaticMarkup(<Cards />);
const waves = renderToStaticMarkup(<Waves />);
const dots = LOOKS.map((look) => `<i style="background: linear-gradient(135deg, ${look.swatch[0]} 50%, ${look.swatch[1]} 50%)"></i>`).join('');

const css = `
@font-face { font-family: 'Inter'; src: url('../../fonts/Inter-latin.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }
@font-face { font-family: 'Manrope'; src: url('../../fonts/Manrope-latin.woff2') format('woff2'); font-weight: 500 800; font-style: normal; }
@font-face { font-family: 'JetBrains Mono'; src: url('../../fonts/JetBrainsMono-latin.woff2') format('woff2'); font-weight: 400 500; font-style: normal; }
:root { --font-inter: 'Inter'; --font-manrope: 'Manrope'; --font-jetbrains-mono: 'JetBrains Mono'; }

html, body { margin: 0; padding: 0; background: var(--bg-canvas); }
.banner {
  position: relative; isolation: isolate; width: 1200px; height: 630px; overflow: hidden;
  font-family: var(--font-body); color: var(--text-primary); -webkit-font-smoothing: antialiased;
}
.banner .hm-sky { inset: 0; }
.banner .hm-sky::after { display: none; }
.copy { position: absolute; left: 60px; top: 0; bottom: 0; width: 520px; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; }
h1 {
  margin: 44px 0 0; font-family: var(--font-display); font-weight: 800; font-size: 60px; line-height: 1.06; letter-spacing: -0.04em;
  color: var(--text-primary);
}
h1 span {
  display: block;
  background: linear-gradient(100deg, var(--text-brand), color-mix(in srgb, var(--interactive-accent) 72%, var(--text-primary)));
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.sub { margin: 20px 0 0; font-size: 21px; line-height: 1.55; color: var(--text-secondary); }
.row { display: flex; align-items: center; gap: 16px; margin-top: 30px; }
.install {
  display: inline-flex; align-items: center; gap: 10px; height: 44px; padding: 0 18px; border-radius: var(--radius-control);
  font-family: var(--font-mono); font-size: 17px; background: var(--bg-surface); border: 1px solid var(--border-default); box-shadow: var(--shadow-sm);
}
.install b { color: var(--text-brand); font-weight: 500; }
.dots { display: flex; gap: 8px; padding: 12px; border-radius: 999px; background: var(--bg-surface); border: 1px solid var(--border-default); box-shadow: var(--shadow-sm); }
.dots i { display: block; width: 18px; height: 18px; border-radius: 50%; }
.cards { position: absolute; right: 40px; top: 36px; bottom: 36px; width: 572px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.col { display: flex; flex-direction: column; gap: 14px; min-height: 0; }
.fill { flex: 1; justify-content: center; }
.banner .hm-art { height: 126px; }
`;

const html = `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8" />
<title>Sereno Design System banner</title>
<link rel="stylesheet" href="../../packages/tokens/tokens.css" />
<link rel="stylesheet" href="../../packages/ui/src/styles.css" />
<link rel="stylesheet" href="../../apps/docs/src/home/home.css" />
<style>${css}</style>
</head>
<body>
<div class="banner" id="banner">
  <div class="hm-sky">${waves}</div>
  <div class="copy">
    ${brand}
    <h1>The UI behind Sereno,<span>as a system.</span></h1>
    <p class="sub">${LINES[0]}<br />${LINES[1]}</p>
    <div class="row">
      <span class="install"><b>$</b> npm i @sereno-ds/ui</span>
      <span class="dots">${dots}</span>
    </div>
  </div>
  ${cards}
</div>
</body>
</html>
`;

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, 'banner.html'), html);
writeFileSync(join(OUT_DIR, 'alt.txt'), ALT + '\n');
console.log(`banner page written: ${COUNT} components -> scripts/.banner/banner.html`);
