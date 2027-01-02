'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Brand, SidebarNav } from '@sereno-ds/ui';
import { CATEGORIES, COMPONENTS } from './catalog';

const TOP_LEVEL = [
  { label: 'Overview', href: '/design-system' },
  { label: 'Tokens', href: '/design-system/tokens' },
  { label: 'Theme playground', href: '/design-system/theme' },
];

/**
 * The showcase's own left nav: the SidebarNav component rendering real links, with its built-in search (`searchable`).
 *
 * The search used to be composed here, a `position: sticky` child inside the nav's scroll area, with its own filter, its own `/` shortcut and
 * its own ranking. It looked shoved in, a hairline of the list showed above, below and beside it at fractional pixel positions, and it trembled
 * while the list scrolled (#218). It is part of the nav now: its own row above the list, the same matching and ranking in the component, and
 * what this app adds is only what to match besides the label (`keywords`: the slug, so "date-picker" finds DatePicker).
 *
 * No collapse toggle here: this catalogue has no per-item icons, so a collapsed icon rail would have nothing to show.
 */
export function Sidebar() {
  const pathname = usePathname();
  const active = pathname.replace(/\/$/, '') || '/design-system';

  return (
    <SidebarNav
      value={active}
      linkComponent={Link}
      collapsible={false}
      searchable
      labels={{ search: 'Search components', clearSearch: 'Clear search', noResults: 'No component matches “{query}”.' }}
      header={
        <Link href="/" aria-label="Sereno: home" style={{ display: 'inline-flex', textDecoration: 'none' }}>
          <Brand variant="lockup" size={28} />
        </Link>
      }
      style={{ width: '100%', height: '100%' }}
    >
      <SidebarNav.Section>
        {TOP_LEVEL.map((item) => (
          <SidebarNav.Item key={item.href} value={item.href} label={item.label} href={item.href} />
        ))}
      </SidebarNav.Section>
      {/* One fold per category, with its count. The one holding the current page starts open: the key remounts it when that changes, since
          an `Item` only takes its open state when it mounts. */}
      <SidebarNav.Section label="Components">
        {CATEGORIES.map((cat) => {
          const components = COMPONENTS.filter((c) => c.category === cat.id);
          const current = active.startsWith(`/design-system/${cat.id}/`);
          return (
            <SidebarNav.Item key={`${cat.id}-${current}`} value={cat.id} label={cat.label} count={components.length}>
              {components.map((c) => {
                const href = `/design-system/${c.category}/${c.slug}`;
                return <SidebarNav.SubItem key={href} value={href} label={c.name} href={href} keywords={[c.slug]} />;
              })}
            </SidebarNav.Item>
          );
        })}
      </SidebarNav.Section>
    </SidebarNav>
  );
}
