import type { ComponentMeta } from '../catalog';
import { R } from './_shared';

export const dateStripMeta: ComponentMeta = {
  slug: 'date-strip',
  name: 'DateStrip',
  category: 'forms',
  summary: 'One row of days that shows which still have room, with the whole month one button away. For booking, above all on a phone, where a month grid takes the screen.',
  props: [
    R('value / onChange', 'string | null / (date) => void', 'The selected day, ISO "YYYY-MM-DD" (the strip crosses months, so a day number would not be enough). `null` for none.'),
    R('defaultValue', 'string', 'The first selected day when the component is not controlled.'),
    R('min / max', 'string', 'First and last day that can be picked. The strip starts at `min`; the arrows and the month view stop at both. With no `min` it starts today and can go back.'),
    R('today', 'string', 'The day marked as today. An app in another time zone passes its own.', 'the browser\'s'),
    R('availability', "Record<string, 'none' | 'few' | 'many'>", 'How full each day is. `many` draws a bar, `few` a dot, `none` turns the day off. A day that is not listed can still be picked and has no mark.'),
    R('availabilityLabels', 'Partial<Record<level, string>>', 'What a screen reader says for each level. Defaults to the `locale`\'s text ("Many times free", "Few times free", "no times free").'),
    R('unavailable', 'string[]', 'Days shown but off.'),
    R('closed', 'string[]', 'Days the place is closed: off, with the word "Closed" under the number, in both views.'),
    R('onRangeChange', '(from, to) => void', 'The days on screen, also when it first shows, in both views: load their availability here.'),
    R('view / onViewChange', "'strip' | 'month' / (view) => void", 'Controls which of the two is shown.'),
    R('defaultView', "'strip' | 'month'", 'The view it starts on when `view` is not given.', "'strip'"),
    R('locale', "'pt-BR' | 'en'", 'Language of the days, the months and the labels.', "'pt-BR'"),
    R('className / style / …', '-', 'Passed to the root, a `div` with `role="group"`. Give it an `aria-label` to name it better.'),
  ],
  code: `<DateStrip
  value={day}
  onChange={setDay}
  min={firstFreeDay}
  availability={availability}
  onRangeChange={loadAvailability}
/>
<CalendarLegend
  items={[
    { label: 'Many times free', availability: 'many' },
    { label: 'Few times free', availability: 'few' },
  ]}
/>`,
  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description: 'A bar for many free times, a dot for few: the shape differs, so colour is not the only cue. A `CalendarLegend` says what they mean. As many days as the width holds, from 4 to 7.',
      code: `<DateStrip value={day} onChange={setDay} min={today} availability={availability} />
<CalendarLegend
  items={[
    { label: 'Many times free', availability: 'many' },
    { label: 'Few times free', availability: 'few' },
  ]}
/>`,
    },
    {
      id: 'limits',
      title: 'Limits',
      description: 'Nothing before `min` or after `max`: the strip starts at the first, and the arrows stop at both.',
      code: `<DateStrip min="2026-06-17" max="2026-07-05" />`,
    },
    {
      id: 'closed',
      title: 'Closed and unavailable',
      description: 'Closed says so under the number. A day in `unavailable`, or with the level `none`, is only off.',
      code: `<DateStrip closed={sundays} unavailable={['2026-06-17']} availability={availability} />`,
    },
    {
      id: 'month',
      title: 'Month view',
      description: 'The calendar button swaps the strip for the month, with the same limits, days off and marks. A day picked there goes back to the strip.',
      code: `<DateStrip defaultView="month" value={day} onChange={setDay} closed={sundays} availability={availability} />`,
    },
    {
      id: 'range',
      title: 'The days on screen',
      description: '`onRangeChange` says which days are showing, so their availability can be loaded page by page.',
      code: `<DateStrip onRangeChange={(from, to) => loadAvailability(from, to)} />`,
    },
    {
      id: 'dialog',
      title: 'In a dialog',
      description: 'It has no frame of its own, so it sits in a dialog, a drawer or a card.',
      code: `<Dialog open={open} onClose={close}>
  <Dialog.Header title="New booking" />
  <Dialog.Body>
    <DateStrip value={day} onChange={setDay} availability={availability} />
  </Dialog.Body>
</Dialog>`,
    },
  ],
  guidelines: {
    do: [
      'A `min` that is the first day with a free time, so the strip does not open on days that are gone.',
      'A `CalendarLegend` under it whenever `availability` is used.',
      'Load the levels in `onRangeChange`: a day not listed yet can still be picked.',
    ],
    dont: [
      'Time slots inside it: show them below, for the day picked.',
      'Using it to pick a date far away, a birth date for one: that is a `DatePicker`.',
    ],
  },
};
