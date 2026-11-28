/**
 * The pure part of the props-docs check (#137): which prop names a catalogue row documents, which component an exported
 * `*Props` type belongs to, and the verdict for one component. Plain Node, no dependency, so `npm run test:scripts` runs its
 * tests before `npm ci`. The part that reads the real types (the TypeScript compiler API) is `check-props-docs.ts`.
 */

const IDENT = /^[A-Za-z_][A-Za-z0-9_-]*$/;

/**
 * The prop names a catalogue row documents, from the free-form `name` of the row. A row names one prop (`min`), several
 * (`label / hint / error / required`), the props of a sub-component (`SidebarNav.Item · value / label`), or things that are
 * not props of the component (`useToast() → toast`, `Dialog.Body`, the `…` that stands for the native attributes).
 */
export function rowProps(name) {
  let s = name.trim().replace(/^<[A-Za-z]+>\s*/, ''); // `<ToastProvider> position`: the props of the provider
  if (s.includes('→') || s.includes('(')) return []; // a hook, a call signature
  if (s.includes('·')) s = s.split('·').slice(1).join('·'); // `Table.Cell / Table.HeaderCell · align`: what follows the qualifier
  return s
    .split('/')
    .map((t) => t.trim())
    .filter((t) => IDENT.test(t)); // drops `…`, and `Dialog.Body`, which names a part and lists no prop
}

/** Every prop name the rows of a component document, once each. */
export function documentedProps(rows) {
  return [...new Set(rows.flatMap((r) => rowProps(r.name)))].sort();
}

/**
 * The component an exported `*Props` type belongs to: the longest component name the type name starts with (so
 * `AvatarUploadProps` is `AvatarUpload`'s, not `Avatar`'s, and `DialogHeaderProps` and `ToastProviderProps` are `Dialog`'s
 * and `Toast`'s). `null` when it belongs to none (a type with no page of its own, such as the theme provider's).
 */
export function ownerOf(typeName, componentNames) {
  if (!typeName.endsWith('Props')) return null;
  let best = null;
  for (const c of componentNames) {
    if (typeName.startsWith(c) && (best === null || c.length > best.length)) best = c;
  }
  return best;
}

/**
 * The verdict for one component.
 *  - `own`: the props its `*Props` types declare themselves (not the native attributes they extend).
 *  - `all`: every prop those types have, inherited ones too (a row may document `onClick` of a button it extends).
 *  - `documented`: what the rows document.
 *  - `allow`: `{ missing: { prop: reason }, stale: { prop: reason } }`, the explicit exceptions.
 *
 * `missing`: a prop of the component with no row. `stale`: a documented prop the component does not have (renamed or removed).
 * `unusedAllow`: an exception that no longer excuses anything (it was fixed), which fails too, like a stale baseline entry.
 */
export function compareComponent({ own, all, documented, allow = {} }) {
  const doc = new Set(documented);
  const every = new Set(all);
  const owned = new Set(own);
  const allowMissing = allow.missing ?? {};
  const allowStale = allow.stale ?? {};
  const missing = own.filter((p) => !doc.has(p) && !(p in allowMissing)).sort();
  const stale = documented.filter((p) => !every.has(p) && !(p in allowStale)).sort();
  const unusedAllow = [
    ...Object.keys(allowMissing).filter((p) => !owned.has(p) || doc.has(p)).map((p) => `missing: ${p}`),
    ...Object.keys(allowStale).filter((p) => every.has(p) || !doc.has(p)).map((p) => `stale: ${p}`),
  ].sort();
  return { missing, stale, unusedAllow };
}
