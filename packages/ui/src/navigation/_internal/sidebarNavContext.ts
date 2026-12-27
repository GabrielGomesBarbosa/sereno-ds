import * as React from 'react';

export interface SidebarNavContextValue {
  value?: string;
  /** The root's `disabled` - what an `Item` falls back to when it doesn't set its own. */
  disabled: boolean;
  /**
   * Closes any open flyout, then calls the root's `onChange`. What `Item` / `SubItem` call on click. `closeLater` is for a link
   * inside the flyout: it has to stay in the page until the browser has followed it.
   */
  select: (value: string, closeLater?: boolean) => void;
  /** A destination whose branches must be open now: Enter on a search result that is inside a closed group. */
  openFor: string | null;
  collapsed: boolean;
  linkComponent?: React.ElementType;
  /** Which item's collapsed-rail flyout is open, if any - single, cross-item (opening one closes another). */
  flyoutValue: string | null;
  openFlyout: (value: string) => void;
  closeFlyoutSoon: () => void;
  closeFlyoutNow: () => void;
  showTip: (label: string, rect: DOMRect) => void;
  hideTip: () => void;
  /** What the built-in search is filtering by (trimmed). Empty when it is off, empty, or the rail is collapsed: nothing is filtered. */
  query: string;
}

export const SidebarNavContext = React.createContext<SidebarNavContextValue | null>(null);

/** `true` inside a `Section` whose label matches the search: its items all show. */
export const SectionMatchedContext = React.createContext(false);

/** An `Item`'s effective `disabled`, handed to its `SubItem`s so they inherit from their parent (which itself inherited the root's). */
export const ParentDisabledContext = React.createContext<boolean | undefined>(undefined);

export function useSidebarNavContext(component: string): SidebarNavContextValue {
  const ctx = React.useContext(SidebarNavContext);
  if (!ctx) throw new Error(`<SidebarNav.${component}> must be rendered inside <SidebarNav>.`);
  return ctx;
}

/** While searching: an ancestor of this row matched by its own label, so everything under it shows. */
export const BranchMatchedContext = React.createContext(false);
