import * as React from 'react';

/**
 * The matching behind `SidebarNav`'s built-in search (`searchable`). Pure on purpose: the components only decide what to render from these.
 */

/**
 * Lowercase and drop everything that is not a letter or a digit, so "date time", "date-time" and "DateTime" are the same query
 * for `DateTimePicker`.
 */
const squash = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/**
 * How well `query` matches any of the `labels`: `0` exact, `1` starts with, `2` contains, `null` no match. An empty query matches
 * everything (rank `0`), which is the "no filter" state.
 */
export function matchRank(query: string, ...labels: string[]): number | null {
  const wanted = squash(query);
  if (!wanted) return 0;
  let best: number | null = null;
  for (const label of labels) {
    const candidate = squash(label);
    const rank = candidate === wanted ? 0 : candidate.startsWith(wanted) ? 1 : candidate.includes(wanted) ? 2 : null;
    if (rank !== null && (best === null || rank < best)) best = rank;
  }
  return best;
}

/** The props of an `Item` or a `SubItem` the search reads. */
export interface SearchableProps {
  value: string;
  label: string;
  keywords?: string[];
  disabled?: boolean;
  href?: string;
  children?: React.ReactNode;
}

/** Whether an `Item` or `SubItem` element matches by its own label or keywords. */
export function matchesOwn(query: string, props: Pick<SearchableProps, 'label' | 'keywords'>): boolean {
  return matchRank(query, props.label, ...(props.keywords ?? [])) !== null;
}

/** The `SubItem` elements of an `Item`'s children. */
export function subItemsOf(children: React.ReactNode): React.ReactElement<SearchableProps>[] {
  return React.Children.toArray(children).filter((c): c is React.ReactElement<SearchableProps> => React.isValidElement(c));
}

/** Whether an `Item` or `SubItem` element matches, itself or through anything under it. */
export function matchesDeep(query: string, props: Pick<SearchableProps, 'label' | 'keywords' | 'children'>): boolean {
  return matchesOwn(query, props) || subItemsOf(props.children).some((sub) => matchesDeep(query, sub.props));
}

/**
 * Whether an `Item` element shows while searching: it matches by itself, because the section it is in matched, or through one of its `SubItem`s.
 * (`sectionMatched`: a section whose label matches shows all its items.)
 */
export function itemShows(query: string, item: React.ReactElement<SearchableProps>, sectionMatched: boolean): boolean {
  if (!query || sectionMatched || matchesOwn(query, item.props)) return true;
  return subItemsOf(item.props.children).some((sub) => matchesDeep(query, sub.props));
}

/** One place the search can take you: a leaf `Item` or a `SubItem`. */
export interface SearchEntry {
  value: string;
  label: string;
  rank: number;
}

/**
 * Every leaf that matches `query`, with how well it does. `isSection` and `isItem` say what a child element is (the compound parts live in
 * the other file, so this one does not import them). Walks `Section`s, fragments and arrays; an `Item` with `SubItem`s is not itself a destination.
 */
export function collectEntries(
  query: string,
  children: React.ReactNode,
  is: { section: (type: unknown) => boolean; item: (type: unknown) => boolean },
  sectionMatched = false,
  rootDisabled = false,
): SearchEntry[] {
  const out: SearchEntry[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement<SearchableProps & { label?: string }>(child)) return;
    if (child.type === React.Fragment) {
      out.push(...collectEntries(query, child.props.children, is, sectionMatched, rootDisabled));
    } else if (is.section(child.type)) {
      const matched = !!child.props.label && matchRank(query, child.props.label) !== null;
      out.push(...collectEntries(query, child.props.children, is, matched, rootDisabled));
    } else if (is.item(child.type)) {
      const subs = subItemsOf(child.props.children);
      if (subs.length === 0) {
        const rank = matchRank(query, child.props.label, ...(child.props.keywords ?? []));
        const disabled = child.props.disabled ?? rootDisabled;
        if (!disabled && (sectionMatched ? true : rank !== null)) out.push({ value: child.props.value, label: child.props.label, rank: rank ?? 3 });
      } else {
        const parentDisabled = child.props.disabled ?? rootDisabled;
        const ownMatch = sectionMatched || matchesOwn(query, child.props);
        // A `SubItem` with `SubItem`s of its own is a group, like an `Item` with children: only the leaves are destinations.
        const walk = (rows: React.ReactElement<SearchableProps>[], inheritedDisabled: boolean, matchedAbove: boolean) => {
          for (const row of rows) {
            const rank = matchRank(query, row.props.label, ...(row.props.keywords ?? []));
            const disabled = row.props.disabled ?? inheritedDisabled;
            const inner = subItemsOf(row.props.children);
            if (inner.length) walk(inner, disabled, matchedAbove || rank !== null);
            else if (!disabled && (matchedAbove || rank !== null)) out.push({ value: row.props.value, label: row.props.label, rank: rank ?? 3 });
          }
        };
        walk(subs, parentDisabled, ownMatch);
      }
    }
  });
  return out;
}

/** The entry Enter opens: the best match, and between equals the shorter label ("date" opens `DatePicker`, not `DateTimePicker`). */
export function bestEntry(entries: SearchEntry[]): SearchEntry | undefined {
  return entries.reduce<SearchEntry | undefined>((best, e) => (!best || e.rank < best.rank || (e.rank === best.rank && e.label.length < best.label.length) ? e : best), undefined);
}
