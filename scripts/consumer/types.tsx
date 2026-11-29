import * as React from 'react';
import * as UI from '@sereno-ds/ui';
import { breakpoints, type Breakpoint } from '@sereno-ds/tokens/breakpoints';

/**
 * Type-checked by `scripts/consumer-smoke.mjs` against the installed tarball and the `@types/react` of each major (18 and 19),
 * with `skipLibCheck: false`, so a declaration that only compiles on one of them fails here and not in somebody's app.
 */

// Every export of the package: a declaration that does not resolve fails on this line.
export const everything: typeof UI = UI;

// What is easiest to get wrong between two majors of @types/react: refs, generics, compound parts and their props.
export function Usage() {
  const range = React.useRef<UI.DateRangePickerHandle>(null);
  const [value, setValue] = React.useState<UI.DateRange>({ start: '', end: '' });
  const bp: Breakpoint = 'md';
  return (
    <UI.ThemeProvider>
      <UI.Button onClick={() => range.current?.focus()}>{breakpoints[bp]}</UI.Button>
      <UI.DateRangePicker ref={range} label="Period" value={value} onChange={setValue} />
      <UI.Select label="Plan" options={[{ value: 'a', label: 'A' }]} />
      <UI.Table caption="Clients">
        <UI.Table.Head>
          <UI.Table.Row>
            <UI.Table.HeaderCell>Name</UI.Table.HeaderCell>
          </UI.Table.Row>
        </UI.Table.Head>
      </UI.Table>
      <UI.SidebarNav value="a">
        <UI.SidebarNav.Section>
          <UI.SidebarNav.Item value="a" label="A" />
        </UI.SidebarNav.Section>
      </UI.SidebarNav>
    </UI.ThemeProvider>
  );
}
