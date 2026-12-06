/**
 * The fonts the docs can show a theme in (#202): the three the Sereno look uses and four more, all local files in `/fonts` (SIL OFL, `fonts/README.md`),
 * loaded by `next/font/local` in `app/layout.tsx`. No request leaves the site for any of them.
 *
 * `next/font/local` gives each file a generated family name (`__DM_Sans_a1b2c3`) and exposes it through a CSS variable, so the name a theme uses
 * (`"DM Sans"`, what `createTheme` writes and what an app that loads the font itself would use) is not a name the browser knows on this site. `cssVar`
 * is the bridge: the theme preview points its font variables at it for the families listed here, and the playground (#203) builds its font choice from this list.
 *
 * Adding a family: put the file and its licence in `fonts/`, call `localFont` in `app/layout.tsx` with `variable: '<cssVar>'`, put the class on `<html>`,
 * and add it here. The test in `e2e/theme-preview.spec.ts` loads every family of this list and fails if one is not served from this site.
 */
export interface CuratedFont {
  /** The family name, as a theme and the playground say it. */
  name: string;
  /** The CSS variable `next/font/local` sets on `<html>` for it (it holds the generated family name and its fallback). */
  cssVar: `--font-${string}`;
  /** What it is for, in a word or two: shown in the playground next to the name. */
  style: 'sans' | 'geometric sans' | 'humanist sans' | 'grotesque sans' | 'serif' | 'mono';
  /** Which of the three font variables it suits. */
  suits: ReadonlyArray<'display' | 'body' | 'mono'>;
}

export const CURATED_FONTS: readonly CuratedFont[] = [
  // The Sereno look: Manrope for headings, Inter for text, JetBrains Mono for code.
  { name: 'Manrope', cssVar: '--font-manrope', style: 'sans', suits: ['display', 'body'] },
  { name: 'Inter', cssVar: '--font-inter', style: 'sans', suits: ['display', 'body'] },
  { name: 'JetBrains Mono', cssVar: '--font-jetbrains-mono', style: 'mono', suits: ['mono'] },
  // The ones added for the playground.
  { name: 'DM Sans', cssVar: '--font-dm-sans', style: 'geometric sans', suits: ['display', 'body'] },
  { name: 'Source Sans 3', cssVar: '--font-source-sans-3', style: 'humanist sans', suits: ['display', 'body'] },
  { name: 'Space Grotesk', cssVar: '--font-space-grotesk', style: 'grotesque sans', suits: ['display', 'body'] },
  { name: 'Lora', cssVar: '--font-lora', style: 'serif', suits: ['display', 'body'] },
];

/** The CSS variable of a curated family, or `undefined` for a name that is not one (such a family is up to the page to load). */
export function curatedVar(name: string): CuratedFont['cssVar'] | undefined {
  return CURATED_FONTS.find((f) => f.name === name)?.cssVar;
}

/**
 * The rule that makes a theme's font variables use the files this site loads. `root` is `theme.variables.root` of `createTheme`: for each of the
 * three font variables that names a curated family (`"DM Sans",<generic stack>`), the family name is swapped for the `next/font` variable
 * (`var(--font-dm-sans),<generic stack>`). A family that is not curated is left as the theme wrote it. Put it after the theme's own CSS: same
 * selector, later, wins. Empty when there is nothing to swap.
 */
export function localFontCss(root: Record<string, string>): string {
  const lines: string[] = [];
  for (const kind of ['display', 'body', 'mono'] as const) {
    const value = root[`--font-${kind}`];
    const name = value?.match(/^"([^"]+)",/)?.[1];
    const cssVar = name ? curatedVar(name) : undefined;
    if (value && name && cssVar) lines.push(`  --font-${kind}: ${value.replace(`"${name}",`, `var(${cssVar}),`)};`);
  }
  return lines.length ? `:root {\n${lines.join('\n')}\n}\n` : '';
}
