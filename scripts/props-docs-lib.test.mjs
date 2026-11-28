import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareComponent, documentedProps, ownerOf, rowProps } from './props-docs-lib.mjs';

test('a row that names one prop, or several joined by a slash', () => {
  assert.deepEqual(rowProps('min'), ['min']);
  assert.deepEqual(rowProps('label / hint / error / required'), ['label', 'hint', 'error', 'required']);
  assert.deepEqual(rowProps('aria-describedby'), ['aria-describedby']);
});

test('the props of a sub-component are what follows the qualifier', () => {
  assert.deepEqual(rowProps('SidebarNav.Item · value / label / icon / count'), ['value', 'label', 'icon', 'count']);
  assert.deepEqual(rowProps('Dialog.Header · title / description'), ['title', 'description']);
  assert.deepEqual(rowProps('Table.Cell / Table.HeaderCell · align'), ['align']);
  assert.deepEqual(rowProps('<ToastProvider> position'), ['position']);
});

test('what is not a prop is not read as one: a part with no props, a hook, the native attributes', () => {
  assert.deepEqual(rowProps('Dialog.Body'), []);
  assert.deepEqual(rowProps('TopBar.Actions'), []);
  assert.deepEqual(rowProps('useToast() → toast'), []);
  assert.deepEqual(rowProps('className / style / …'), ['className', 'style']);
  assert.deepEqual(rowProps('onClick / type / …'), ['onClick', 'type']);
});

test('the props a component documents are the union over its rows, once each, sorted', () => {
  assert.deepEqual(documentedProps([{ name: 'b / a' }, { name: 'a' }, { name: 'Sub.Part · c' }]), ['a', 'b', 'c']);
});

test('a *Props type belongs to the longest component name it starts with', () => {
  const names = ['Avatar', 'AvatarUpload', 'Input', 'SearchInput', 'Toast', 'Dialog'];
  assert.equal(ownerOf('AvatarProps', names), 'Avatar');
  assert.equal(ownerOf('AvatarUploadProps', names), 'AvatarUpload');
  assert.equal(ownerOf('SearchInputProps', names), 'SearchInput');
  assert.equal(ownerOf('InputProps', names), 'Input');
  assert.equal(ownerOf('ToastProviderProps', names), 'Toast');
  assert.equal(ownerOf('DialogHeaderProps', names), 'Dialog');
});

test('a type that is not a *Props type, or that belongs to no page, belongs to nobody', () => {
  assert.equal(ownerOf('AvatarUploadLabels', ['Avatar', 'AvatarUpload']), null);
  assert.equal(ownerOf('ThemeProviderProps', ['Avatar', 'Button']), null);
});

const base = { own: ['a', 'b'], all: ['a', 'b', 'onClick'], documented: ['a', 'b'] };

test('everything documented: nothing to report', () => {
  assert.deepEqual(compareComponent(base), { missing: [], stale: [], unusedAllow: [] });
});

test('a prop added to the type with no row is missing', () => {
  const r = compareComponent({ ...base, own: ['a', 'b', 'c'], all: ['a', 'b', 'c'] });
  assert.deepEqual(r.missing, ['c']);
  assert.deepEqual(r.stale, []);
});

test('a prop removed from the type that keeps its row is stale', () => {
  const r = compareComponent({ ...base, own: ['a'], all: ['a'] });
  assert.deepEqual(r.stale, ['b']);
});

test('a rename is both: the old row is stale and the new prop is missing', () => {
  const r = compareComponent({ own: ['a', 'bb'], all: ['a', 'bb'], documented: ['a', 'b'] });
  assert.deepEqual(r.missing, ['bb']);
  assert.deepEqual(r.stale, ['b']);
});

test('a row for an inherited prop is fine (`onClick` of a button it extends), though it is not an own prop', () => {
  assert.deepEqual(compareComponent({ ...base, documented: ['a', 'b', 'onClick'] }).stale, []);
});

test('an allow-list entry excuses a missing prop, and a stale row', () => {
  const missing = compareComponent({ ...base, own: ['a', 'b', 'c'], all: ['a', 'b', 'c'], allow: { missing: { c: 'set by the parent' } } });
  assert.deepEqual(missing, { missing: [], stale: [], unusedAllow: [] });
  const stale = compareComponent({ own: ['a'], all: ['a'], documented: ['a', 'z'], allow: { stale: { z: 'documented for a part we cannot read' } } });
  assert.deepEqual(stale, { missing: [], stale: [], unusedAllow: [] });
});

test('an allow-list entry that excuses nothing any more is reported, so the list cannot rot', () => {
  // `c` got its row: the entry is not needed
  const fixed = compareComponent({ own: ['a', 'c'], all: ['a', 'c'], documented: ['a', 'c'], allow: { missing: { c: 'was missing' } } });
  assert.deepEqual(fixed.unusedAllow, ['missing: c']);
  // `c` was removed from the type: same
  const gone = compareComponent({ own: ['a'], all: ['a'], documented: ['a'], allow: { missing: { c: 'was missing' } } });
  assert.deepEqual(gone.unusedAllow, ['missing: c']);
  // a stale excuse whose row was deleted
  const staleGone = compareComponent({ own: ['a'], all: ['a'], documented: ['a'], allow: { stale: { z: 'was stale' } } });
  assert.deepEqual(staleGone.unusedAllow, ['stale: z']);
});
