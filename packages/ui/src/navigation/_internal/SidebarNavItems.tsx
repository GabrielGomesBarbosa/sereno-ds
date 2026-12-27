'use client';

import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { concentric } from '../../_internal/concentric';
import { Collapsible } from '../../core/Collapsible';
import { sx } from '../../_internal/style';
import { BranchMatchedContext, ParentDisabledContext, SectionMatchedContext, type SidebarNavContextValue, useSidebarNavContext } from './sidebarNavContext';
import { itemShows, matchRank, matchesDeep, matchesOwn, subItemsOf, type SearchableProps } from './sidebarSearch';
import { SubmenuPopover } from './SidebarSubmenuPopover';

export interface SidebarNavSectionProps {
  /** Small uppercase heading above the block. Omit for an unlabelled group - the divider still shows. */
  label?: string;
  children: React.ReactNode;
}

export interface SidebarNavItemProps {
  value: string;
  label: string;
  /** A Lucide icon passed as a node - sized by the caller. */
  icon?: React.ReactNode;
  count?: number;
  /** Render this leaf as a real link (routing, new-tab, SSR-active) via `linkComponent`. Ignored while `disabled`. */
  href?: string;
  /**
   * Not selectable - e.g. a feature locked behind a higher plan. Inherits the
   * root's `disabled` when unset; an explicit `false` opts back in under a
   * disabled root.
   *
   * `aria-disabled` (not the native attribute), so the row is still in the
   * accessibility tree and a screen reader finds it - but it leaves the Tab
   * order (a locked area shouldn't cost a dead tab stop per item), a click
   * never fires `onChange`, `href` never navigates (it renders as a `<button>`,
   * never a link), and a parent `Item` doesn't toggle its accordion or open its
   * rail flyout. It can still be the current page: `value` pointing at it keeps
   * `aria-current` and the active look, just muted.
   */
  disabled?: boolean;
  /** Words the built-in search (`searchable`) matches besides the label: a slug, a synonym, the name an old tab used to have. */
  keywords?: string[];
  /** `SidebarNav.SubItem`s - a second level. Present ⇒ this item is not a destination itself, it toggles them. */
  children?: React.ReactNode;
}

export interface SidebarNavSubItemProps {
  value: string;
  label: string;
  count?: number;
  /** Words the built-in search (`searchable`) matches besides the label. */
  keywords?: string[];
  /** Render this row as a real link (routing, new tab, copy address) via `linkComponent`. Ignored while `disabled` or with `children`. */
  href?: string;
  /** Not selectable. Inherits from its parent `Item` (which inherits the root); an explicit value wins. Same contract as `SidebarNav.Item`'s `disabled`. */
  disabled?: boolean;
  /** `SidebarNav.SubItem`s - a third level. Present ⇒ this row is not a destination itself, it toggles them. */
  children?: React.ReactNode;
  /** Set by the parent `Item` when rendering this into the collapsed rail's flyout popover - not for consumers to pass. */
  compact?: boolean;
}

const groupHead = sx({
  fontFamily: 'var(--font-body)',
  fontSize: 'var(--text-2xs)',
  fontWeight: 'var(--weight-bold)',
  letterSpacing: '0.09em',
  textTransform: 'uppercase',
  // Read text, not a disabled control: `--text-disabled` is exempt from WCAG contrast only on an inactive component, and
  // it gave this 11 px label 2.5:1 (#155). `--text-muted` is the quietest colour that still passes 4.5:1 on the surface.
  color: 'var(--text-muted)',
  // No top padding: the section's own top gap is the section break; this hugs its items.
  padding: '0 var(--space-3) var(--space-2)',
});

const countPill = (active: boolean, disabled = false) =>
  sx({
    marginLeft: 'auto',
    flex: '0 0 auto',
    fontSize: 'var(--text-2xs)',
    fontWeight: 'var(--weight-bold)',
    lineHeight: 1,
    padding: '2px calc(6px * var(--scaling))',
    borderRadius: '999px',
    // A bordered chip so it stays legible over the row's hover / active fill.
    background: 'var(--bg-surface)',
    color: disabled ? 'var(--text-disabled)' : active ? 'var(--text-brand)' : 'var(--text-muted)',
    boxShadow: 'inset 0 0 0 1px ' + (disabled ? 'var(--border-subtle)' : active ? 'var(--border-brand)' : 'var(--border-default)'),
  });

/** The `value`s of everything under a node, at any depth - used for "does this branch hold the active leaf". */
function childValuesOf(children: React.ReactNode): string[] {
  const out: string[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement<{ value?: unknown; children?: React.ReactNode }>(child)) return;
    if (typeof child.props.value === 'string') out.push(child.props.value);
    out.push(...childValuesOf(child.props.children));
  });
  return out;
}

/** In the flyout every row under an item is the compact one, however deep. */
function asCompact(children: React.ReactNode) {
  return React.Children.map(children, (child) =>
    React.isValidElement<SidebarNavSubItemProps>(child) ? React.cloneElement(child, { compact: true }) : child,
  );
}

/**
 * The rows under a parent: indented beside a guide line, folding with the same motion as `Accordion`.
 *
 * A closed branch is not in the page: the rows are added when it opens and taken out once it has folded. Opening draws the closed
 * state first, so there is something to animate from. Where nothing animates (reduced motion, tests) both are immediate.
 */
function Branch({ open, disabled, matched, indent, pad, children }: { open: boolean; disabled: boolean; matched: boolean; indent: string; pad: string; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [present, setPresent] = React.useState(open);
  const [unfolded, setUnfolded] = React.useState(open);
  if (open && !present) setPresent(true);

  React.useLayoutEffect(() => {
    if (!present) return;
    const fold = ref.current?.querySelector<HTMLElement>('.sereno-collapse');
    if (open) {
      void fold?.offsetHeight; // the closed state is computed before the open one, so the change animates
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the second step of opening, after the closed state is in the page
      setUnfolded(true);
      return;
    }
    setUnfolded(false);
    const ms = fold ? (parseFloat(getComputedStyle(fold).transitionDuration) || 0) * 1000 : 0;
    if (!ms) {
      setPresent(false);
      return;
    }
    const timer = setTimeout(() => setPresent(false), ms);
    return () => clearTimeout(timer);
  }, [open, present]);

  if (!present) return null;
  return (
    <div ref={ref}>
      <Collapsible open={unfolded}>
        <Collapsible.Content
          style={sx({
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            margin: '2px 0 2px ' + indent,
            padding: '0 0 0 ' + pad,
            borderLeft: 'var(--border-width-hairline) solid var(--border-default)',
          })}
        >
          <ParentDisabledContext.Provider value={disabled}>
            <BranchMatchedContext.Provider value={matched}>{children}</BranchMatchedContext.Provider>
          </ParentDisabledContext.Provider>
        </Collapsible.Content>
      </Collapsible>
    </div>
  );
}

/**
 * Shows `label` as a tooltip beside `row`. On the icon-only rail every label is
 * hidden (`labelEl` is null), so it always shows; expanded, only when the
 * ellipsis is actually cutting the text off - a short label gets no redundant tooltip.
 */
function showLabelTip(row: HTMLElement, labelEl: HTMLElement | null, label: string, showTip: SidebarNavContextValue['showTip']) {
  if (labelEl && labelEl.scrollWidth <= labelEl.clientWidth) return;
  showTip(label, row.getBoundingClientRect());
}

/** Keyboard focus only - a mouse click focuses the row too, but the pointer is already showing (or has dismissed) the tip. */
function isKeyboardFocus(el: HTMLElement): boolean {
  try {
    return el.matches(':focus-visible');
  } catch {
    return false;
  }
}

export function Section({ label, children }: SidebarNavSectionProps) {
  const { collapsed, query } = useSidebarNavContext('Section');
  // While searching, a section shows when its own label matches (then all its items do) or when any of its items does.
  const matched = !!query && !!label && matchRank(query, label) !== null;
  if (query && !matched && !React.Children.toArray(children).some((c) => !React.isValidElement(c) || itemShows(query, c as React.ReactElement<SearchableProps>, false))) return null;
  return (
    <div className="sereno-sidenav-section" style={sx({ display: 'flex', flexDirection: 'column', gap: 2 })}>
      {label && !collapsed && <span style={groupHead}>{label}</span>}
      <SectionMatchedContext.Provider value={matched}>{children}</SectionMatchedContext.Provider>
    </div>
  );
}

export function Item({ value, label, icon, count, href, keywords, disabled: disabledProp, children }: SidebarNavItemProps) {
  const {
    value: activeValue,
    disabled: rootDisabled,
    select,
    collapsed,
    linkComponent,
    flyoutValue,
    openFlyout,
    closeFlyoutSoon,
    closeFlyoutNow,
    showTip,
    hideTip,
    query,
    openFor,
  } = useSidebarNavContext('Item');
  const sectionMatched = React.useContext(SectionMatchedContext);
  // Its own `disabled` wins - including an explicit `false` under a disabled root.
  const disabled = disabledProp ?? rootDisabled;
  const btnRef = React.useRef<HTMLButtonElement>(null);
  const labelRef = React.useRef<HTMLSpanElement>(null);
  const hasChildren = React.Children.count(children) > 0;
  // Searching: an item shows by its own label, or because its section matched, or through the SubItems that match; those are the ones it shows.
  const ownMatch = !query || sectionMatched || matchesOwn(query, { label, keywords });
  const shownSubs = query && !ownMatch ? subItemsOf(children).filter((sub) => matchesDeep(query, sub.props)) : children;
  const hidden = !!query && !ownMatch && (!hasChildren || (shownSubs as React.ReactElement[]).length === 0);
  const childVals = hasChildren ? childValuesOf(children) : [];
  // Still the current page while disabled (a locked area can be showing you where you are) - just muted.
  const selfActive = activeValue === value && !hasChildren;
  const childActive = hasChildren && childVals.includes(activeValue ?? '');
  const highlight = selfActive || (collapsed && childActive);
  // A disabled parent has nothing to open: no rail flyout (it falls back to the plain label tooltip).
  const railFlyout = collapsed && hasChildren && !disabled;
  // A disabled item is never a real link - `href` must not navigate.
  const asLink = !hasChildren && !!href && !!linkComponent && !disabled;
  const Link = linkComponent ?? 'a';

  // Expanded: an inline accordion, local per-item and seeded open once (on
  // mount) for the branch holding the active child - that seed still applies
  // while disabled, so the "you are here" branch stays visible (it just can't
  // be toggled). Collapsed: a hover flyout instead - that one is cross-item
  // (only one open at a time), so it lives in the root's flyoutValue, not
  // here, and a disabled parent never opens it.
  const [localOpen, setLocalOpen] = React.useState(() => childActive);
  // Searching opens the branches whose SubItems match, so the match is in view.
  const open = collapsed ? !disabled && flyoutValue === value : localOpen || (!!query && hasChildren && !ownMatch) || (openFor !== null && childVals.includes(openFor));

  const onToggle = () => {
    if (collapsed) {
      if (flyoutValue === value) closeFlyoutNow();
      else openFlyout(value);
    } else {
      setLocalOpen((o) => !o);
    }
  };

  if (hidden) return null;

  const rowStyle = sx({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-3)',
    width: '100%',
    height: 'var(--control-height-md)',
    padding: collapsed ? 0 : '0 var(--space-3)',
    justifyContent: collapsed ? 'center' : 'flex-start',
    border: 'none',
    borderRadius: 'var(--radius-control)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    textAlign: 'left',
    fontFamily: 'var(--font-body)',
    fontSize: 'var(--text-base)',
    fontWeight: highlight || childActive ? 'var(--weight-semibold)' : 'var(--weight-medium)',
    // The fill and its hover value, as custom properties `.sereno-sidenav-btn` (styles.css) switches between on `:hover`
    // (SS-577). The current page keeps its own fill under the pointer, and a disabled row has no hover value.
    '--sd-bg': highlight ? 'var(--bg-brand-soft)' : open ? 'var(--interactive-ghost-hover)' : 'transparent',
    '--sd-bg-hover': highlight || disabled ? undefined : 'var(--interactive-ghost-hover)',
    color: disabled ? 'var(--text-disabled)' : highlight || childActive ? 'var(--text-brand)' : 'var(--text-secondary)',
    transition: 'var(--transition-control)',
  });

  const inner = (
    <>
      {icon && (
        <span style={sx({ flex: '0 0 auto', display: 'inline-flex', width: 20, height: 20, alignItems: 'center', justifyContent: 'center' })}>{icon}</span>
      )}
      {collapsed && !disabled && (count !== undefined || childActive) && (
        <span
          aria-hidden
          style={sx({
            position: 'absolute',
            top: 'calc(7px * var(--scaling))',
            right: 'var(--space-3)',
            width: 6,
            height: 6,
            borderRadius: '999px',
            background: 'var(--interactive-accent)',
          })}
        />
      )}
      {!collapsed && (
        <>
          <span ref={labelRef} style={sx({ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' })}>
            {label}
          </span>
          {count !== undefined && <span style={countPill(highlight, disabled)}>{count}</span>}
          {hasChildren && (
            <ChevronDown
              size={16}
              strokeWidth={2}
              style={{ flex: '0 0 auto', transition: 'transform var(--duration-fast) var(--ease-standard)', transform: open ? 'rotate(180deg)' : 'none' }}
            />
          )}
        </>
      )}
    </>
  );

  const hoverHandlers = {
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
      if (railFlyout) openFlyout(value);
      else showLabelTip(e.currentTarget, labelRef.current, label, showTip);
    },
    onMouseLeave: () => {
      if (railFlyout) closeFlyoutSoon();
      else hideTip();
    },
    // Keyboard parity with hover - on the rail a Tab stop is otherwise just an unlabelled icon.
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      if (isKeyboardFocus(e.currentTarget)) showLabelTip(e.currentTarget, labelRef.current, label, showTip);
    },
    onBlur: () => hideTip(),
    // Dismissible without moving the pointer or focus (WCAG 1.4.13).
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === 'Escape') hideTip();
    },
  };

  // The flyout popover reuses the same SubItem elements, just 2px shorter to
  // read as a compact menu rather than the accordion's own row height.
  const compactChildren = asCompact(shownSubs);

  return (
    <div style={sx({ display: 'flex', flexDirection: 'column' })}>
      {asLink ? (
        <Link
          href={href}
          data-nav-value={value}
          className="sereno-sidenav-btn sereno-sidenav-row"
          aria-label={collapsed ? label : undefined}
          aria-current={selfActive ? 'page' : undefined}
          onClick={() => {
            hideTip();
            select(value);
          }}
          {...hoverHandlers}
          style={rowStyle}
        >
          {inner}
        </Link>
      ) : (
        <button
          ref={btnRef}
          type="button"
          data-nav-value={value}
          className="sereno-sidenav-btn sereno-sidenav-row"
          aria-label={collapsed ? label : undefined}
          aria-current={selfActive ? 'page' : undefined}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : undefined}
          aria-haspopup={hasChildren ? 'menu' : undefined}
          aria-expanded={hasChildren ? open : undefined}
          onClick={() => {
            if (disabled) return;
            hideTip();
            if (hasChildren) onToggle();
            else select(value);
          }}
          {...hoverHandlers}
          style={rowStyle}
        >
          {inner}
        </button>
      )}

      {/* Expanded: inline accordion. */}
      {hasChildren && !collapsed && (
        <Branch open={open} disabled={disabled} matched={!!query && ownMatch} indent="calc(19px * var(--scaling))" pad="var(--space-3)">
          {shownSubs}
        </Branch>
      )}

      {/* Collapsed rail: hover flyout. */}
      {railFlyout && open && (
        <SubmenuPopover anchorRef={btnRef} label={label} icon={icon} onClose={closeFlyoutNow} onMouseEnter={() => openFlyout(value)} onMouseLeave={closeFlyoutSoon}>
          <ParentDisabledContext.Provider value={disabled}>{compactChildren}</ParentDisabledContext.Provider>
        </SubmenuPopover>
      )}
    </div>
  );
}

export function SubItem({ value, label, count, href, keywords, disabled: disabledProp, compact = false, children }: SidebarNavSubItemProps) {
  const { value: activeValue, disabled: rootDisabled, select, showTip, hideTip, query, openFor, linkComponent } = useSidebarNavContext('SubItem');
  const parentDisabled = React.useContext(ParentDisabledContext);
  const branchMatched = React.useContext(BranchMatchedContext);
  const labelRef = React.useRef<HTMLSpanElement>(null);
  // Its own `disabled` wins, then its parent Item's (already resolved against the root), then the root's.
  const disabled = disabledProp ?? parentDisabled ?? rootDisabled;
  // `toArray` drops `false` and `null`: a row whose only child is switched off stays a destination, not an empty group.
  const hasChildren = React.Children.toArray(children).length > 0;
  const childVals = hasChildren ? childValuesOf(children) : [];
  const childActive = childVals.includes(activeValue ?? '');
  const active = activeValue === value && !hasChildren;
  const [localOpen, setLocalOpen] = React.useState(() => childActive);
  const matched = !!query && (branchMatched || matchesOwn(query, { label, keywords }));
  const shown = query && !matched ? subItemsOf(children).filter((sub) => matchesDeep(query, sub.props)) : children;
  const open = localOpen || (!!query && hasChildren && !matched) || (openFor !== null && childVals.includes(openFor));
  const asLink = !hasChildren && !!href && !!linkComponent && !disabled;
  const Link = linkComponent ?? 'a';

  // What a link and a button share: all but what each does when pressed.
  const rowProps = {
    'data-nav-value': value,
    className: 'sereno-sidenav-btn sereno-sidenav-row',
    'aria-current': active ? ('page' as const) : undefined,
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => showLabelTip(e.currentTarget, labelRef.current, label, showTip),
    onMouseLeave: () => hideTip(),
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      if (isKeyboardFocus(e.currentTarget)) showLabelTip(e.currentTarget, labelRef.current, label, showTip);
    },
    onBlur: () => hideTip(),
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === 'Escape') hideTip();
    },
    style: sx({
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
        width: '100%',
        // A link is not `border-box` on its own, as a button is.
        boxSizing: 'border-box',
        height: compact ? 32 : 34,
        padding: '0 var(--space-2)',
        border: 'none',
        // In the collapsed rail's flyout the row is inset by the popover's padding: concentric with it (#224). In the accordion it sits in the nav, which is not rounded.
        borderRadius: compact ? concentric('calc(5px * var(--scaling))') : 'var(--radius-sm)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        textAlign: 'left',
        fontFamily: 'var(--font-body)',
        fontSize: 'var(--text-sm)',
        fontWeight: active || childActive ? 'var(--weight-semibold)' : 'var(--weight-medium)',
        '--sd-bg': active ? 'var(--bg-brand-soft)' : 'transparent',
        '--sd-bg-hover': active || disabled ? undefined : 'var(--interactive-ghost-hover)',
        color: disabled ? 'var(--text-disabled)' : active || childActive ? 'var(--text-brand)' : 'var(--text-secondary)',
        transition: 'var(--transition-control)',
    }),
  };
  const inner = (
    <>
      <span ref={labelRef} style={sx({ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' })}>
        {label}
      </span>
      {count !== undefined && <span style={countPill(active, disabled)}>{count}</span>}
      {hasChildren && (
        <ChevronDown
          aria-hidden
          size={14}
          strokeWidth={2}
          style={{ flex: '0 0 auto', transition: 'transform var(--duration-fast) var(--ease-standard)', transform: open ? 'rotate(180deg)' : 'none' }}
        />
      )}
    </>
  );

  const row = asLink ? (
    <Link
      {...rowProps}
      href={href}
      onClick={() => {
        hideTip();
        select(value, compact);
      }}
    >
      {inner}
    </Link>
  ) : (
    <button
      {...rowProps}
      type="button"
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
      aria-expanded={hasChildren ? open : undefined}
      onClick={() => {
        hideTip();
        if (disabled) return;
        if (hasChildren) setLocalOpen((o) => !o);
        else select(value);
      }}
    >
      {inner}
    </button>
  );

  if (!hasChildren) return row;
  return (
    <div style={sx({ display: 'flex', flexDirection: 'column' })}>
      {row}
      <Branch open={open} disabled={disabled} matched={matched} indent="var(--space-2)" pad="var(--space-2)">
        {compact ? asCompact(shown) : shown}
      </Branch>
    </div>
  );
}
