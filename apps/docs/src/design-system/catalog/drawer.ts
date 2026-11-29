import type { ComponentMeta } from '../catalog';
import { R } from './_shared';

export const drawerMeta: ComponentMeta = {
  slug: 'drawer',
  name: 'Drawer',
  category: 'feedback',
  summary:
    'A panel that slides in from the side, a **compound component** built like `Dialog`. Portalled to `<body>` and fixed to the viewport. **Modal** by default (a scrim, the page scroll locked, focus kept inside); with `modal={false}` the page behind it stays visible and usable, for a panel you change a setting in while you look at the page. On a phone it becomes a bottom sheet. Needs the `sereno-fade-in` keyframes and the `.sereno-drawer*` rules of `styles.css` on the host.',
  props: [
    R('open', 'boolean', 'Controls visibility.', 'true'),
    R('onClose', '() => void', 'Called on scrim click (modal), on Escape, and by `Drawer.Close`.'),
    R('side', "'right' | 'left'", 'The edge it slides in from on a screen wider than a phone. On a phone (560px and under) it is a bottom sheet whichever side it was asked for.', "'right'"),
    R('size', "'sm' | 'md' | 'lg' | 'xl' | 'xxl'", 'Panel width: 320 / 400 / 480 / 640 / 800 px. Never wider than the screen.', "'md'"),
    R('modal', 'boolean', 'When `false`: no scrim, no page scroll lock, no focus trap, the page behind stays clickable and scrollable, and Escape closes it only while the focus is inside it.', 'true'),
    R('dismissible', 'boolean', 'When false, a scrim click and Escape no longer close it, only `Drawer.Close`, a footer action, or open={false}.', 'true'),
    R('dividers', 'boolean', 'Hairline rules between header / body / footer; the body scrolls on its own.', 'false'),
    R('width', 'number', 'Explicit pixel width: overrides size.'),
    R('Drawer.Header · title / description', 'string', 'Both optional. The title names the panel for assistive technology. Put `Drawer.Close` here too, if you want one.'),
    R('Drawer.Body', 'React.ReactNode', 'The scrolling content area. It takes the height that is left, so the footer stays at the bottom.'),
    R('Drawer.Footer', 'React.ReactNode', 'Action buttons, right-aligned.'),
    R('Drawer.Footer · fill', 'boolean', 'The buttons share the row and grow to fill it, instead of hugging the right edge. Same as `Dialog.Footer`.', 'false'),
    R('Drawer.Close', '-', 'A ✕ button that calls the root’s `onClose`. Nothing renders one unless you add it.'),
  ],
  code: `<Drawer open={open} onClose={() => setOpen(false)}>
  <Drawer.Header title="Customize" description="Changes apply to the whole page."><Drawer.Close /></Drawer.Header>
  <Drawer.Body>{/* controls */}</Drawer.Body>
  <Drawer.Footer><Button onClick={() => setOpen(false)}>Done</Button></Drawer.Footer>
</Drawer>`,
  examples: [
    {
      id: 'basic',
      title: 'Modal (default)',
      description: 'Slides in from the right over a scrim, with the page scroll locked and the focus kept inside. A scrim click, `Escape` and `Drawer.Close` all close it. On a phone the same drawer is a bottom sheet with a grabber.',
      code: `<Drawer open={open} onClose={() => setOpen(false)}>
  <Drawer.Header title="Booking details" description="Marina Alves, Tuesday 14:30"><Drawer.Close /></Drawer.Header>
  <Drawer.Body>{/* the details */}</Drawer.Body>
  <Drawer.Footer>
    <Button variant="ghost" onClick={() => setOpen(false)}>Close</Button>
    <Button>Reschedule</Button>
  </Drawer.Footer>
</Drawer>`,
    },
    {
      id: 'non-modal',
      title: 'Beside the page (not modal)',
      description: '`modal={false}` keeps the page usable: no scrim, no scroll lock, no focus trap, and a click on the page does not close it. Use it for settings you change while you look at the page. `Escape` closes it only while the focus is inside it, and the drawer sits over the edge of the page: it does not move the page’s content aside.',
      code: `<Drawer modal={false} open={open} onClose={() => setOpen(false)}>
  <Drawer.Header title="Customize"><Drawer.Close /></Drawer.Header>
  <Drawer.Body>{/* controls that change the page behind */}</Drawer.Body>
</Drawer>`,
    },
    {
      id: 'left',
      title: 'Left side',
      description: '`side="left"` slides in from the left, for navigation or a list you pick from. `size="sm"` is a 320 px panel.',
      code: `<Drawer side="left" size="sm" open={open} onClose={() => setOpen(false)}>
  <Drawer.Header title="Clients"><Drawer.Close /></Drawer.Header>
  <Drawer.Body>{/* a list */}</Drawer.Body>
</Drawer>`,
    },
    {
      id: 'sizes',
      title: 'Sizes',
      description: '`size` is the panel width: `sm` (320), `md` (400), `lg` (480). It never exceeds the screen; `width` takes an explicit pixel value instead.',
      code: `<Drawer size="lg" open={open} onClose={close}>
  <Drawer.Header title="Report"><Drawer.Close /></Drawer.Header>
  <Drawer.Body>{/* wide content */}</Drawer.Body>
</Drawer>`,
    },
    {
      id: 'wide',
      title: 'Wide',
      description: '`xl` (640) and `xxl` (800) are for a table or a report you read beside the page. On a screen narrower than the panel it takes the whole width, and on a phone it is the usual bottom sheet.',
      code: `<Drawer size="xxl" modal={false} open={open} onClose={close}>
  <Drawer.Header title="Weekly report"><Drawer.Close /></Drawer.Header>
  <Drawer.Body>{/* a wide table */}</Drawer.Body>
</Drawer>`,
    },
    {
      id: 'dividers',
      title: 'Long content',
      description: 'Set `dividers` for a hairline rule under the header and above the footer. The body scrolls on its own between them, so the title and the actions stay in view.',
      code: `<Drawer dividers open={open} onClose={close}>
  <Drawer.Header title="Terms of service"><Drawer.Close /></Drawer.Header>
  <Drawer.Body>{/* long, scrolling content */}</Drawer.Body>
  <Drawer.Footer>{footer}</Drawer.Footer>
</Drawer>`,
    },
    {
      id: 'form',
      title: 'Form and popups inside',
      description: 'Inputs, a `Select` and a `DatePicker` sit inside a `Drawer.Body` like in a `Dialog`. A popup opened inside is drawn over the drawer, and `Escape` closes the popup first and the drawer on the next press.',
      code: `<Drawer open={open} onClose={close}>
  <Drawer.Header title="New booking"><Drawer.Close /></Drawer.Header>
  <Drawer.Body>
    <Input label="Client" />
    <Select label="Service" options={services} />
    <DatePicker label="Date" />
  </Drawer.Body>
  <Drawer.Footer>{footer}</Drawer.Footer>
</Drawer>`,
    },
  ],
  guidelines: {
    do: [
      'A short title that names what the panel is for.',
      '`modal={false}` when the person needs to see the page while they change something in the panel.',
      '`modal` (the default) when the panel asks for a decision or holds a task to finish: details, a form, a filter list.',
      '`dividers` whenever the body can scroll.',
      'A visible way out: a `Drawer.Close` or a footer button, as well as Escape.',
    ],
    dont: [
      'A `Drawer` for a short confirmation: a `Dialog` is the right size for that.',
      'A modal drawer for something the person wants to compare with the page behind it: it hides the page.',
      'Content that must always be on screen: a drawer is for what you open and close.',
      '`dismissible={false}` as a default.',
    ],
  },
};
