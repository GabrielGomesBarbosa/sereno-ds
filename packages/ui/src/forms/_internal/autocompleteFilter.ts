import type { AutocompleteOption, AutocompleteProps } from '../Autocomplete';

const MARKS = /[̀-ͯ]/g;
const plain = (s: string) => s.normalize('NFD').replace(MARKS, '').toLowerCase();

/** The options the typed text leaves, ignoring case and accents unless the caller filters. */
export function narrow(
  options: AutocompleteOption[],
  filter: AutocompleteProps['filter'],
  query: string,
): AutocompleteOption[] {
  if (filter === false) return options;
  const q = query.trim();
  if (!q) return options;
  if (typeof filter === 'function') return options.filter((o) => filter(o, query));
  const needle = plain(q);
  return options.filter((o) => plain(o.label).includes(needle));
}
