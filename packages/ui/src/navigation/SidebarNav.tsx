'use client';

import * as React from 'react';
import { createPortal, flushSync } from 'react-dom';
import { ChevronLeft } from 'lucide-react';
import { sx } from '../_internal/style';
import { SidebarNavContext, type SidebarNavContextValue } from './_internal/sidebarNavContext';
import { SearchInput } from '../forms/SearchInput';
import { bestEntry, collectEntries } from './_internal/sidebarSearch';
import { Item, Section, SubItem } from './_internal/SidebarNavItems';

export type { SidebarNavItemProps, SidebarNavSectionProps, SidebarNavSubItemProps } from './_internal/SidebarNavItems';

/**
 * Desktop primary navigation - a **compound component**, the counterpart to
 * `BottomNav`. Grouped sections with dividers, up to two more levels under an
 * item, and a collapse toggle that drops it to a 72px icon rail.
 *
 * ```tsx
 * <SidebarNav value={view} onChange={setView} header={<Wordmark />}>
 *   <SidebarNav.Section label="Workspace">
 *     <SidebarNav.Item value="agenda" label="Calendar" icon={<Calendar size={18} />} />
 *     <SidebarNav.Item value="finance" label="Finance" icon={<Wallet size={18} />}>
 *       <SidebarNav.SubItem value="finance:incoming" label="Incoming" />
 *       <SidebarNav.SubItem value="finance:payouts" label="Payouts" count={3} />
 *     </SidebarNav.Item>
 *   </SidebarNav.Section>
 * </SidebarNav>
 * ```
 *
 * `Item` is not a destination once it has `SubItem` children - it toggles
 * them instead (an inline accordion when expanded, a hover flyout on the
 * collapsed rail).
 */
export interface SidebarNavProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
  value?: string;
  onChange?: (value: string) => void;
  /** Controlled collapse (icon-only rail). */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Show the collapse toggle in the footer. */
  collapsible?: boolean;
  /** Brand / logo slot at the top. */
  header?: React.ReactNode;
  /** Persistent slot pinned to the bottom (user card, plan nudge). Hidden while collapsed. */
  footer?: React.ReactNode;
  /**
   * A search field above the list that filters it. Off by default. It is part of the nav, not something the caller composes inside the scroll area: it
   * is its own row between the header and the list, so the list scrolls in a box that starts where the row ends and nothing of it can show above,
   * beside or through the field (a field pinned with `position: sticky` inside a scroller lets a hairline of the list through at fractional pixel
   * positions, and trembles while it scrolls, #218). It matches an item's `label` and its `keywords`; a `Section` whose label matches shows all
   * its items; a branch whose `SubItem`s match opens. `/` and Ctrl or Cmd+K focus it, Esc clears it, and Enter opens the best match. Hidden while
   * collapsed, like `footer`, and the list shows in full then.
   */
  searchable?: boolean;
  /**
   * The words the nav says. `search` is the placeholder and the accessible name of the search field; `noResults` is what the list says when nothing
   * matches (`{query}` is the text typed); `results` is what a screen reader hears as the count (`{count}`), the `1` form being `{count} result` when
   * you leave it out.
   */
  labels?: { expand?: string; collapse?: string; search?: string; clearSearch?: string; noResults?: string; results?: string };
  /** Component used to render items that carry `href` (e.g. Next's `Link`). Defaults to `'a'`. */
  linkComponent?: React.ElementType;
  /**
   * Disables every `Item` / `SubItem` at once - a gated area, an account that
   * isn't active yet. An item can still opt back in with its own
   * `disabled={false}` (e.g. a "Help" link that must stay reachable). Only the
   * destinations are affected: the collapse toggle, `header` and `footer` stay
   * live, since they aren't navigation.
   */
  disabled?: boolean;
  children: React.ReactNode;
}

/** Visually hidden but still announced - the result count for screen readers. */
const SR_ONLY: React.CSSProperties = { position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 };

const EXPANDED = 248;
const COLLAPSED = 72;

function SidebarNavRoot({
  value,
  onChange,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  collapsible = true,
  header,
  footer,
  searchable = false,
  labels,
  linkComponent,
  disabled = false,
  children,
  style,
  ...rest
}: SidebarNavProps) {
  const [internalCollapsed, setInternalCollapsed] = React.useState(defaultCollapsed);
  const collapsed = collapsedProp ?? internalCollapsed;
  const setCollapsed = (c: boolean) => {
    if (collapsedProp === undefined) setInternalCollapsed(c);
    onCollapsedChange?.(c);
  };

  // Custom hover tooltip for the collapsed rail - portalled so the rail's own
  // overflow clipping can't hide it.
  const [mounted, setMounted] = React.useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- portal target is client-only
  React.useEffect(() => setMounted(true), []);
  const [tip, setTip] = React.useState<{ label: string; top: number; left: number } | null>(null);
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- drop a stale tip when the rail expands
    if (!collapsed) setTip(null);
  }, [collapsed]);
  const showTip = (label: string, r: DOMRect) => setTip({ label, top: r.top + r.height / 2, left: r.right + 10 });
  const hideTip = () => setTip(null);

  // Single cross-item flyout for the collapsed rail (only one open at a time).
  const [flyoutValue, setFlyoutValue] = React.useState<string | null>(null);
  const flyoutTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const openFlyout = (v: string) => {
    clearTimeout(flyoutTimer.current);
    setFlyoutValue(v);
  };
  const closeFlyoutSoon = () => {
    clearTimeout(flyoutTimer.current);
    flyoutTimer.current = setTimeout(() => setFlyoutValue(null), 140);
  };
  const closeFlyoutNow = () => {
    clearTimeout(flyoutTimer.current);
    setFlyoutValue(null);
  };
  React.useEffect(() => () => clearTimeout(flyoutTimer.current), []);
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- drop a stale flyout when the rail expands
    if (!collapsed) setFlyoutValue(null);
  }, [collapsed]);

  // The built-in search. A search is a "jump to": once you have jumped the full list is what you want back, so choosing anything clears it.
  const [typed, setTyped] = React.useState('');
  const searching = searchable && !collapsed;
  const query = searching ? typed.trim() : '';
  const navRef = React.useRef<HTMLElement>(null);
  const fieldRef = React.useRef<HTMLInputElement>(null);

  const [openFor, setOpenFor] = React.useState<string | null>(null);
  const select = (v: string, closeLater = false) => {
    if (closeLater) setTimeout(closeFlyoutNow, 0);
    else closeFlyoutNow();
    setTyped('');
    onChange?.(v);
  };

  const ctx: SidebarNavContextValue = { value, disabled, select, collapsed, linkComponent, flyoutValue, openFlyout, closeFlyoutSoon, closeFlyoutNow, showTip, hideTip, query, openFor };

  const entries = React.useMemo(
    () => (query ? collectEntries(query, children, { section: (t) => t === Section, item: (t) => t === Item }, false, disabled) : []),
    [query, children, disabled],
  );

  // `/` and Ctrl or Cmd+K focus the field. There can be two navs (a desktop panel and a phone drawer); only the one on screen answers.
  React.useEffect(() => {
    if (!searching) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const field = fieldRef.current;
      if (!field || field.getClientRects().length === 0) return;
      // A modal that does not contain the field owns the keyboard.
      const modal = document.querySelector('[aria-modal="true"]');
      if (modal && !modal.contains(field)) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      const typing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      const chord = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
      const slash = e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !typing;
      if (!chord && !slash) return;
      e.preventDefault();
      field.focus();
      field.select();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [searching]);

  // Enter opens the best match: the row is clicked, so a link navigates and a button selects, exactly as if it had been picked.
  const openBest = () => {
    const best = bestEntry(entries);
    if (!best) return;
    const find = () => Array.from(navRef.current?.querySelectorAll<HTMLElement>('[data-nav-value]') ?? []).find((el) => el.dataset.navValue === best.value);
    // Inside a closed group the row is not in the page yet: open the way to it, so that a link still navigates.
    if (!find()) flushSync(() => setOpenFor(best.value));
    const row = find();
    if (row) row.click();
    else select(best.value);
    setOpenFor(null);
  };

  const searchLabel = labels?.search ?? 'Search';
  const noResultsText = (labels?.noResults ?? 'No results for “{query}”.').replace('{query}', query);
  const countText = (labels?.results ?? (entries.length === 1 ? '{count} result' : '{count} results')).replace('{count}', String(entries.length));

  // The collapse control straddles the sidebar's right edge, level with the logo.
  const toggleLabel = collapsed ? labels?.expand ?? 'Expand' : labels?.collapse ?? 'Collapse';
  const toggleBtn = collapsible ? (
    <button
      type="button"
      className="sereno-sidenav-btn sereno-sidenav-toggle"
      aria-label={toggleLabel}
      aria-pressed={collapsed}
      title={toggleLabel}
      onClick={() => setCollapsed(!collapsed)}
      style={sx({
        position: 'absolute',
        top: 'calc(var(--sidenav-header-h, calc(56px * var(--scaling))) / 2)',
        right: 'calc(-13px * var(--scaling))',
        transform: 'translateY(-50%)',
        zIndex: 5,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 'calc(26px * var(--scaling))',
        height: 'calc(26px * var(--scaling))',
        borderRadius: '999px',
        // Fill, ink and border come from the `--sd-*` values (the hover is the `:hover` rule of
        // `.sereno-sidenav-toggle`); set inline they would beat that rule and the hover would never show.
        '--sd-bg': 'var(--bg-surface)',
        '--sd-bg-hover': 'var(--interactive-secondary-hover)',
        '--sd-fg': 'var(--text-secondary)',
        '--sd-fg-hover': 'var(--text-primary)',
        '--sd-bd': 'var(--border-default)',
        '--sd-bd-hover': 'var(--border-strong)',
        borderWidth: 'var(--border-width-hairline)',
        borderStyle: 'solid',
        boxShadow: 'var(--shadow-sm)',
        cursor: 'pointer',
        transition: 'var(--transition-control)',
      })}
    >
      <ChevronLeft
        size={15}
        strokeWidth={2}
        style={{ transition: 'transform var(--duration-normal) var(--ease-out)', transform: collapsed ? 'rotate(180deg)' : 'none' }}
      />
    </button>
  ) : null;

  return (
    <SidebarNavContext.Provider value={ctx}>
      <nav
        {...rest}
        ref={navRef}
        className={['sereno-sidenav-root', rest.className].filter(Boolean).join(' ')}
        data-collapsed={collapsed ? '' : undefined}
        style={sx({
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          flex: '0 0 auto',
          width: collapsed ? COLLAPSED : EXPANDED,
          height: '100%',
          background: 'var(--bg-surface)',
          borderRight: 'var(--border-width-hairline) solid var(--border-default)',
          transition: 'width var(--duration-normal) var(--ease-out)',
          ...style,
        })}
      >
        {toggleBtn}

        {header !== undefined && (
          <div
            style={sx({
              flex: '0 0 auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              height: 'var(--sidenav-header-h, calc(56px * var(--scaling)))',
              padding: collapsed ? '0' : '0 var(--space-4)',
            })}
          >
            <div style={sx({ minWidth: 0, overflow: 'hidden', display: 'flex', alignItems: 'center' })}>{header}</div>
          </div>
        )}

        {searching && (
          <div
            data-sidenav-search=""
            // The row between the header and the list. Plain flow: as wide as the nav's inside, nothing painted over it.
            style={sx({ flex: '0 0 auto', padding: 'var(--space-4) var(--space-3) var(--space-2)' })}
          >
            <SearchInput
              ref={fieldRef}
              aria-label={searchLabel}
              aria-keyshortcuts="/ Control+K Meta+K"
              placeholder={searchLabel}
              clearLabel={labels?.clearSearch ?? 'Clear search'}
              value={typed}
              onValueChange={setTyped}
              // Runs before the field's own Enter / Esc handling; `preventDefault()` keeps Enter for the best match.
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing && query) {
                  e.preventDefault();
                  openBest();
                }
              }}
            />
          </div>
        )}

        <div
          className="sereno-sidenav"
          data-below-toolbar={searching ? '' : undefined}
          style={sx({
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            // No padding on top: it would be a strip above anything pinned with `position: sticky; top: 0` that the
            // content scrolls through (#175). The same 8px is a `::before` spacer (styles.css) that scrolls away instead.
            padding: '0 var(--space-3) var(--space-2)',
            display: 'flex',
            flexDirection: 'column',
          })}
        >
          {query && (
            <p
              role="status"
              style={
                entries.length === 0
                  ? { margin: 0, padding: 'var(--space-2) var(--space-3)', fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }
                  : SR_ONLY
              }
            >
              {entries.length === 0 ? noResultsText : countText}
            </p>
          )}
          {children}
        </div>

        {footer && !collapsed && (
          <div
            style={sx({
              borderTop: 'var(--border-width-hairline) solid var(--border-subtle)',
              padding: 'var(--space-3)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-2)',
            })}
          >
            {footer}
          </div>
        )}

        {mounted &&
          tip &&
          createPortal(
            <div
              role="tooltip"
              style={sx({
                position: 'fixed',
                top: tip.top,
                left: tip.left,
                transform: 'translateY(-50%)',
                padding: 'calc(5px * var(--scaling)) calc(9px * var(--scaling))',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-inverse)',
                color: 'var(--text-inverse)',
                fontFamily: 'var(--font-body)',
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--weight-medium)',
                lineHeight: 1,
                whiteSpace: 'nowrap',
                boxShadow: 'var(--shadow-md)',
                pointerEvents: 'none',
                zIndex: 1000,
                animation: 'sereno-fade-in var(--duration-fast) var(--ease-out)',
              })}
            >
              <span
                aria-hidden
                style={sx({
                  position: 'absolute',
                  left: -3,
                  top: '50%',
                  width: 6,
                  height: 6,
                  background: 'var(--bg-inverse)',
                  transform: 'translateY(-50%) rotate(45deg)',
                  borderRadius: 1,
                })}
              />
              {tip.label}
            </div>,
            document.body,
          )}
      </nav>
    </SidebarNavContext.Provider>
  );
}

export const SidebarNav = Object.assign(SidebarNavRoot, { Section, Item, SubItem });
