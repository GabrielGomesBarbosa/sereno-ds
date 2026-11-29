import * as React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { Card } from './Card';
import { ActionCard } from './ActionCard';
import { Checkbox } from '../forms/Checkbox';
import { Radio } from '../forms/Radio';
import { AvatarUpload } from '../forms/AvatarUpload';
import { Input } from '../forms/Input';
import { Textarea } from '../forms/Textarea';
import { Select } from '../forms/Select';
import { Autocomplete } from '../forms/Autocomplete';
import { DatePicker } from '../forms/DatePicker';
import { Switch } from '../forms/Switch';
import { DateTimePicker } from '../forms/DateTimePicker';
import { CalendarLegend } from '../forms/CalendarLegend';
import { MenuOption } from '../_internal/MenuOption';
import { Stepper } from '../navigation/Stepper';
import { SidebarNav } from '../navigation/SidebarNav';
import { Alert } from '../feedback/Alert';
import { Toast } from '../feedback/Toast';

afterEach(cleanup);

/**
 * Hover, press and keyboard focus of Button, IconButton, Card, ActionCard, the rows and the collapse control of SidebarNav,
 * Checkbox, Radio and the actions of AvatarUpload are CSS (SS-577), and so is the border colour and focus ring of
 * Input, Textarea, Select, DatePicker and Autocomplete (SS-582): the component declares what each
 * state looks like as `--sd-*` custom properties and `styles.css` switches between them. jsdom has no :hover, so what
 * is tested here is the contract between the two halves (the values the component sets, the rules the stylesheet has);
 * the pixels of every state are the visual tests' (`apps/docs/e2e`).
 */
const v = (el: HTMLElement, name: string) => el.style.getPropertyValue(name);
const icon = <svg aria-hidden width={16} height={16} />;

describe('the class and the caller', () => {
  it('Button, IconButton and Card carry their stylesheet class, and the caller class next to it', () => {
    render(
      <>
        <Button className="mine">B</Button>
        <IconButton label="I" className="mine">
          {icon}
        </IconButton>
        <Card className="mine" data-testid="card">
          C
        </Card>
      </>,
    );
    expect(screen.getByRole('button', { name: 'B' })).toHaveClass('sereno-btn', 'mine');
    expect(screen.getByRole('button', { name: 'I' })).toHaveClass('sereno-btn', 'mine');
    expect(screen.getByTestId('card')).toHaveClass('sereno-card', 'mine');
  });

  it('an enabled Button leaves background, colour and shadow to the stylesheet, so a caller can restyle them', () => {
    render(<Button>B</Button>);
    const el = screen.getByRole('button');
    expect(el.style.background).toBe('');
    expect(el.style.color).toBe('');
    expect(el.style.boxShadow).toBe('');
    expect(el.style.transform).toBe('');
  });

  it('a style prop still wins over the stylesheet', () => {
    render(<Button style={{ background: 'red' }}>B</Button>);
    expect(screen.getByRole('button').style.background).toBe('red');
  });
});

describe('no state to re-render', () => {
  it.each([
    ['Button', <Button key="b">B</Button>, () => screen.getByRole('button')],
    [
      'IconButton',
      <IconButton key="i" label="I">
        {icon}
      </IconButton>,
      () => screen.getByRole('button'),
    ],
    [
      'Card',
      <Card key="c" interactive onClick={() => {}}>
        C
      </Card>,
      () => screen.getByRole('button'),
    ],
    ['ActionCard', <ActionCard key="a" title="A" />, () => screen.getByRole('button')],
    ['Checkbox row', <Checkbox key="k" label="K" />, () => screen.getByText('K').closest('label') as HTMLElement],
    ['Radio row', <Radio key="r" label="R" />, () => screen.getByText('R').closest('label') as HTMLElement],
    ['Input row', <Input key="n" label="N" />, () => screen.getByLabelText('N').parentElement as HTMLElement],
    ['Textarea', <Textarea key="t" label="T" />, () => screen.getByLabelText('T')],
    [
      'SidebarNav item',
      <SidebarNav key="s" value="a" collapsible={false}>
        <SidebarNav.Item value="b" label="B" />
      </SidebarNav>,
      () => screen.getByRole('button', { name: 'B' }),
    ],
  ])('%s: the pointer and the focus change nothing on the element', (_name, element, get) => {
    render(element);
    const el = get() as HTMLElement;
    const before = el.outerHTML;
    fireEvent.mouseEnter(el);
    fireEvent.mouseOver(el);
    fireEvent.mouseDown(el);
    fireEvent.focus(el);
    expect(el.outerHTML).toBe(before);
    fireEvent.mouseUp(el);
    fireEvent.mouseLeave(el);
    fireEvent.blur(el);
    expect(el.outerHTML).toBe(before);
  });
});

describe('Button: the values of each variant', () => {
  it('primary: its own fill, a darker hover and press, and a brand shadow on hover', () => {
    render(<Button>B</Button>);
    const el = screen.getByRole('button');
    expect(v(el, '--sd-bg')).toBe('var(--interactive-primary)');
    expect(v(el, '--sd-bg-hover')).toBe('var(--interactive-primary-hover)');
    expect(v(el, '--sd-bg-active')).toBe('var(--interactive-primary-active)');
    expect(v(el, '--sd-sh')).toBe('var(--shadow-xs)');
    expect(v(el, '--sd-sh-hover')).toBe('var(--shadow-brand)');
  });

  it('accent: an accent shadow on hover and an accent focus ring', () => {
    render(<Button variant="accent">B</Button>);
    const el = screen.getByRole('button');
    expect(v(el, '--sd-sh-hover')).toBe('var(--shadow-accent)');
    expect(v(el, '--sd-ring')).toBe('var(--focus-ring-accent)');
  });

  it('secondary: a border, and its own hover and press fills', () => {
    render(<Button variant="secondary">B</Button>);
    const el = screen.getByRole('button');
    expect(v(el, '--sd-bd')).toBe('var(--border-default)');
    expect(v(el, '--sd-bg-hover')).toBe('var(--interactive-secondary-hover)');
    expect(v(el, '--sd-bg-active')).toBe('var(--interactive-secondary-active)');
  });

  it('ghost: transparent, a fill only on hover, no shadow', () => {
    render(<Button variant="ghost">B</Button>);
    const el = screen.getByRole('button');
    expect(v(el, '--sd-bg')).toBe('transparent');
    expect(v(el, '--sd-bg-hover')).toBe('var(--interactive-ghost-hover)');
    expect(v(el, '--sd-sh')).toBe('none');
  });

  it('link: the text colour changes on hover and is underlined, with no fill', () => {
    render(<Button variant="link">B</Button>);
    const el = screen.getByRole('button');
    expect(v(el, '--sd-bg')).toBe('transparent');
    expect(v(el, '--sd-bg-hover')).toBe('');
    expect(v(el, '--sd-fg')).toBe('var(--text-link)');
    expect(v(el, '--sd-fg-hover')).toBe('var(--text-link-hover)');
    expect(v(el, '--sd-deco-hover')).toBe('underline');
  });

  it.each(['success', 'warning', 'error'] as const)('%s: a hover fill and no separate press fill', (variant) => {
    render(<Button variant={variant}>B</Button>);
    const el = screen.getByRole('button');
    expect(v(el, '--sd-bg')).toBe(`var(--interactive-${variant})`);
    expect(v(el, '--sd-bg-hover')).toBe(`var(--interactive-${variant}-hover)`);
    expect(v(el, '--sd-bg-active')).toBe('');
  });

  it('disabled: one look, with no hover, press or ring values', () => {
    render(
      <Button variant="accent" disabled>
        B
      </Button>,
    );
    const el = screen.getByRole('button');
    expect(v(el, '--sd-bg')).toBe('var(--interactive-disabled-bg)');
    expect(v(el, '--sd-fg')).toBe('var(--interactive-disabled-fg)');
    expect(v(el, '--sd-sh')).toBe('none');
    expect(v(el, '--sd-bg-hover')).toBe('');
    expect(v(el, '--sd-ring')).toBe('');
    expect(el.style.cursor).toBe('not-allowed');
  });

  it('loading: keeps its variant look (dimmed) and is a disabled element, which the stylesheet leaves out of every state', () => {
    render(<Button loading>B</Button>);
    const el = screen.getByRole('button');
    expect(el).toBeDisabled();
    expect(v(el, '--sd-bg')).toBe('var(--interactive-primary)');
    expect(el.style.opacity).toBe('0.75');
  });
});

describe('IconButton: the values of each variant', () => {
  it('ghost (default): transparent with a hover fill', () => {
    render(<IconButton label="I">{icon}</IconButton>);
    const el = screen.getByRole('button');
    expect(v(el, '--sd-bg')).toBe('transparent');
    expect(v(el, '--sd-bg-hover')).toBe('var(--interactive-ghost-hover)');
    expect(v(el, '--sd-bd')).toBe('transparent');
  });

  it('secondary: framed, with its own hover fill', () => {
    render(
      <IconButton label="I" variant="secondary">
        {icon}
      </IconButton>,
    );
    const el = screen.getByRole('button');
    expect(v(el, '--sd-bd')).toBe('var(--border-default)');
    expect(v(el, '--sd-bg')).toBe('var(--interactive-secondary)');
    expect(v(el, '--sd-bg-hover')).toBe('var(--interactive-secondary-hover)');
  });

  it.each(['primary', 'success', 'warning', 'error'] as const)('%s: a solid fill with its hover fill and text colour', (variant) => {
    render(
      <IconButton label="I" variant={variant}>
        {icon}
      </IconButton>,
    );
    const el = screen.getByRole('button');
    expect(v(el, '--sd-bg')).toBe(`var(--interactive-${variant})`);
    expect(v(el, '--sd-bg-hover')).toBe(`var(--interactive-${variant}-hover)`);
    expect(v(el, '--sd-fg')).toBe(`var(--interactive-${variant}-fg)`);
  });

  it('disabled: the disabled look and no hover fill (a secondary one keeps its frame, as it always did)', () => {
    render(
      <IconButton label="I" variant="secondary" disabled>
        {icon}
      </IconButton>,
    );
    const el = screen.getByRole('button');
    expect(v(el, '--sd-bg')).toBe('var(--interactive-disabled-bg)');
    expect(v(el, '--sd-bg-hover')).toBe('');
    expect(v(el, '--sd-bd')).toBe('var(--border-default)');
  });
});

describe('Card: the ring and the drop shadow, each with its hover value', () => {
  const card = () => screen.getByTestId('card');

  it('a plain Card: the default ring and a small drop shadow, no data attributes', () => {
    render(<Card data-testid="card">C</Card>);
    expect(v(card(), '--sd-ring')).toBe('0 0 0 1px var(--border-default)');
    expect(v(card(), '--sd-drop')).toBe('var(--shadow-xs)');
    expect(card()).not.toHaveAttribute('data-interactive');
    expect(card()).not.toHaveAttribute('data-clickable');
  });

  it('interactive: marked for the lift and press rules, with a stronger ring and a bigger shadow on hover', () => {
    render(
      <Card data-testid="card" interactive>
        C
      </Card>,
    );
    expect(card()).toHaveAttribute('data-interactive', 'true');
    expect(card()).not.toHaveAttribute('data-clickable'); // no onClick: it borrows the look inside another control
    expect(card()).not.toHaveAttribute('tabindex');
    expect(v(card(), '--sd-ring-h')).toBe('0 0 0 1px var(--border-strong)');
    expect(v(card(), '--sd-drop-h')).toBe('var(--shadow-md)');
  });

  it('interactive with onClick: a real button, marked for the focus ring too', () => {
    render(
      <Card data-testid="card" interactive onClick={() => {}}>
        C
      </Card>,
    );
    expect(card()).toHaveAttribute('data-clickable', 'true');
    expect(card()).toHaveAttribute('role', 'button');
    expect(card()).toHaveAttribute('tabindex', '0');
    expect(card().style.outline).toBe(''); // `.sereno-card[data-clickable] { outline: none }` is in styles.css
  });

  it('selected: a brand ring that does not change on hover, and a medium shadow in both states', () => {
    render(
      <Card data-testid="card" interactive selected>
        C
      </Card>,
    );
    expect(v(card(), '--sd-ring')).toBe('0 0 0 1.5px var(--border-brand)');
    expect(v(card(), '--sd-ring-h')).toBe(v(card(), '--sd-ring'));
    expect(v(card(), '--sd-drop')).toBe('var(--shadow-md)');
    expect(v(card(), '--sd-drop-h')).toBe('var(--shadow-md)');
  });

  it('elevation: none has a drop that draws nothing (so the shadow list stays valid), and lg lifts to a large one', () => {
    const { rerender } = render(
      <Card data-testid="card" elevation="none">
        C
      </Card>,
    );
    expect(v(card(), '--sd-drop')).toBe('0 0 0 0 transparent');
    rerender(
      <Card data-testid="card" elevation="lg" interactive>
        C
      </Card>,
    );
    expect(v(card(), '--sd-drop')).toBe('var(--shadow-lg)');
    expect(v(card(), '--sd-drop-h')).toBe('var(--shadow-lg)');
  });

  it('draws no shadow or transform of its own on the element: the stylesheet does', () => {
    render(
      <Card data-testid="card" interactive>
        C
      </Card>,
    );
    expect(card().style.boxShadow).toBe('');
    expect(card().style.transform).toBe('');
  });
});

describe('SidebarNav rows: the fill and its hover value', () => {
  const nav = (props: { value?: string; disabled?: boolean; itemDisabled?: boolean } = {}) =>
    render(
      <SidebarNav value={props.value ?? 'a'} disabled={props.disabled} collapsible={false}>
        <SidebarNav.Item value="a" label="A" />
        <SidebarNav.Item value="b" label="B" disabled={props.itemDisabled} />
        <SidebarNav.Item value="c" label="C">
          <SidebarNav.SubItem value="c1" label="C1" />
        </SidebarNav.Item>
      </SidebarNav>,
    );
  const row = (name: string) => screen.getByRole('button', { name });

  it('an ordinary row is transparent, with the ghost fill as its hover value', () => {
    nav();
    expect(row('B')).toHaveClass('sereno-sidenav-btn', 'sereno-sidenav-row');
    expect(v(row('B'), '--sd-bg')).toBe('transparent');
    expect(v(row('B'), '--sd-bg-hover')).toBe('var(--interactive-ghost-hover)');
    expect(row('B').style.background).toBe(''); // the stylesheet paints it, so a caller can restyle the hover
  });

  it('the current page keeps its brand fill under the pointer: no hover value', () => {
    nav({ value: 'a' });
    expect(v(row('A'), '--sd-bg')).toBe('var(--bg-brand-soft)');
    expect(v(row('A'), '--sd-bg-hover')).toBe('');
  });

  it('a disabled row (its own, or the whole nav) has no hover value', () => {
    const { unmount } = nav({ itemDisabled: true });
    expect(v(row('B'), '--sd-bg-hover')).toBe('');
    unmount();
    nav({ disabled: true });
    expect(v(row('B'), '--sd-bg-hover')).toBe('');
  });

  it('an open parent keeps the ghost fill at rest, and a sub item has the same pair of values', () => {
    nav();
    fireEvent.click(row('C'));
    expect(v(row('C'), '--sd-bg')).toBe('var(--interactive-ghost-hover)');
    expect(row('C1')).toHaveClass('sereno-sidenav-row');
    expect(v(row('C1'), '--sd-bg')).toBe('transparent');
    expect(v(row('C1'), '--sd-bg-hover')).toBe('var(--interactive-ghost-hover)');
  });

  it('a sub item that is the current page keeps its brand fill', () => {
    nav({ value: 'c1' }); // the branch holding the current page starts open
    expect(v(row('C1'), '--sd-bg')).toBe('var(--bg-brand-soft)');
    expect(v(row('C1'), '--sd-bg-hover')).toBe('');
  });
});

describe('Checkbox and Radio: the row carries the border colours', () => {
  it.each([
    ['Checkbox', () => render(<Checkbox label="K" />), 'K', 'sereno-check'],
    ['Radio', () => render(<Radio label="R" />), 'R', 'sereno-radio'],
  ])('%s: no error sets nothing, so the stylesheet fallbacks (strong at rest, brand on hover) apply', (_n, draw, text, cls) => {
    draw();
    const row = screen.getByText(text).closest('label') as HTMLElement;
    expect(row).toHaveClass('sereno-choice');
    expect(row.style.getPropertyValue('--sd-bd')).toBe('');
    expect(row.style.getPropertyValue('--sd-bd-hover')).toBe('');
    const box = row.querySelector('input') as HTMLInputElement;
    expect(box).toHaveClass(cls);
    expect(box.style.borderColor).toBe(''); // the colour is the stylesheet's, so the hover can change it
    expect(box.style.borderStyle).toBe('solid');
    expect(box.style.borderWidth).toBe('var(--border-width-emphasis)');
  });

  it('an error keeps the error colour under the pointer too, and a style prop still reaches the row', () => {
    render(<Checkbox label="K" error="No" style={{ marginTop: 3 }} />);
    const row = screen.getByText('K').closest('label') as HTMLElement;
    expect(row.style.getPropertyValue('--sd-bd')).toBe('var(--interactive-error)');
    expect(row.style.getPropertyValue('--sd-bd-hover')).toBe('var(--interactive-error)');
    expect(row.style.marginTop).toBe('3px');
  });
});

describe('AvatarUpload: the actions of its menu', () => {
  it('are menu items with the stylesheet class and no fill of their own', () => {
    render(<AvatarUpload label="Photo" />);
    fireEvent.click(screen.getByRole('button', { name: 'Change photo' }));
    const items = screen.getAllByRole('menuitem');
    expect(items.length).toBeGreaterThan(1);
    for (const item of items) {
      expect(item).toHaveClass('sereno-menuitem');
      expect(item.style.background).toBe('');
    }
  });
});

describe('SidebarNav collapse control: fill, ink and border, each with its hover value', () => {
  it('declares the values and sets none of the three inline, so the stylesheet hover can show', () => {
    render(
      <SidebarNav value="a">
        <SidebarNav.Item value="a" label="A" />
      </SidebarNav>,
    );
    const toggle = screen.getByRole('button', { name: 'Collapse' });
    expect(toggle).toHaveClass('sereno-sidenav-btn', 'sereno-sidenav-toggle');
    expect(v(toggle, '--sd-bg')).toBe('var(--bg-surface)');
    expect(v(toggle, '--sd-bg-hover')).toBe('var(--interactive-secondary-hover)');
    expect(v(toggle, '--sd-fg')).toBe('var(--text-secondary)');
    expect(v(toggle, '--sd-fg-hover')).toBe('var(--text-primary)');
    expect(v(toggle, '--sd-bd')).toBe('var(--border-default)');
    expect(v(toggle, '--sd-bd-hover')).toBe('var(--border-strong)');
    // An inline value beats every stylesheet rule: this is what kept the hover from ever showing.
    expect(toggle.style.background).toBe('');
    expect(toggle.style.color).toBe('');
    expect(toggle.style.borderColor).toBe('');
  });
});

describe('text fields: the frame carries the border colours', () => {
  it('the three boxes that open something are field frames, active only while open', () => {
    render(
      <>
        <Select label="S" options={[{ value: 'a', label: 'A' }]} />
        <Autocomplete label="Au" options={[{ value: 'a', label: 'Apple' }]} />
        <DatePicker label="Dp" />
      </>,
    );
    const boxes = [
      screen.getByRole('combobox', { name: 'S' }),
      (screen.getByRole('combobox', { name: 'Au' }) as HTMLElement).parentElement as HTMLElement,
      screen.getByRole('button', { name: 'Dp' }).parentElement as HTMLElement,
    ];
    for (const box of boxes) {
      expect(box).toHaveClass('sereno-field');
      expect(box).not.toHaveAttribute('data-active');
      expect(v(box, '--sd-bd')).toBe('var(--border-default)');
      expect(v(box, '--sd-bd-active')).toBe('var(--border-focus)');
      expect(v(box, '--sd-ring-active')).toBe('var(--focus-ring)');
      expect(box.style.borderColor).toBe('');
      expect(box.style.boxShadow).toBe('');
    }
    fireEvent.keyDown(boxes[0], { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('combobox', { name: 'Au' }), { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('button', { name: 'Dp' }));
    for (const box of boxes) expect(box).toHaveAttribute('data-active');
  });

  it('an error keeps its border in both states and has no ring, on every box', () => {
    render(
      <>
        <Select label="S" error="x" options={[{ value: 'a', label: 'A' }]} />
        <Autocomplete label="Au" error="x" options={[{ value: 'a', label: 'Apple' }]} />
        <DatePicker label="Dp" error="x" />
      </>,
    );
    const boxes = [
      screen.getByRole('combobox', { name: 'S' }),
      (screen.getByRole('combobox', { name: 'Au' }) as HTMLElement).parentElement as HTMLElement,
      screen.getByRole('button', { name: 'Dp' }).parentElement as HTMLElement,
    ];
    for (const box of boxes) {
      expect(v(box, '--sd-bd')).toBe('var(--interactive-error)');
      expect(v(box, '--sd-bd-active')).toBe('var(--interactive-error)');
      expect(v(box, '--sd-ring-active')).toBe('none');
    }
  });

  it('the Autocomplete box does not change when its text box takes or loses the focus (the stylesheet reads the :focus)', () => {
    const { container } = render(<Autocomplete label="Au" options={[{ value: 'a', label: 'Apple' }]} />);
    const input = screen.getByRole('combobox', { name: 'Au' });
    const before = container.innerHTML;
    fireEvent.focus(input);
    expect(container.innerHTML).toBe(before);
    fireEvent.blur(input);
    expect(container.innerHTML).toBe(before);
  });
});

describe('forced colors (#135): nothing inline gets in the way of the stylesheet', () => {
  it('Button, IconButton, a clickable Card, ActionCard and Textarea set no outline inline: the stylesheet owns it, so the forced-colors rule can win it', () => {
    render(
      <>
        <Button>B</Button>
        <IconButton label="I">{icon}</IconButton>
        <Card interactive onClick={() => {}} data-testid="card">
          C
        </Card>
        <ActionCard title="A" />
        <Textarea label="T" />
      </>,
    );
    for (const el of [screen.getByRole('button', { name: 'B' }), screen.getByRole('button', { name: 'I' }), screen.getByTestId('card'), screen.getByRole('button', { name: /^A/ }), screen.getByLabelText('T')]) {
      expect(el.style.outline).toBe('');
    }
  });

  it('Switch: the track fill is a --sd-bg value and the thumb a class, neither an inline background', () => {
    const { rerender } = render(<Switch label="S" checked={false} />);
    const track = () => screen.getByRole('switch');
    const thumb = () => track().firstElementChild as HTMLElement;
    expect(v(track(), '--sd-bg')).toBe('var(--border-strong)');
    expect(track().style.background).toBe('');
    expect(thumb()).toHaveClass('sereno-switch-thumb');
    expect(thumb().style.background).toBe('');
    rerender(<Switch label="S" checked />);
    expect(v(track(), '--sd-bg')).toBe('var(--interactive-primary)');
  });
});

describe('forced colors (#141): what the states key on', () => {
  it('a selected Card says so with data-selected, and an unselected one does not', () => {
    render(
      <>
        <Card selected data-testid="on">
          A
        </Card>
        <Card data-testid="off">B</Card>
      </>,
    );
    expect(screen.getByTestId('on')).toHaveAttribute('data-selected', 'true');
    expect(screen.getByTestId('off')).not.toHaveAttribute('data-selected');
  });

  it('ActionCard sets no border inline (the stylesheet owns it, so the forced-colors frame can win) and a selected one is aria-pressed', () => {
    render(<ActionCard title="A" selected />);
    const el = screen.getByRole('button', { name: /^A/ });
    expect(el.style.border).toBe('');
    expect(el).toHaveAttribute('aria-pressed', 'true');
  });

  it('Stepper: each segment has the class and a data-state of done, active or todo, and its fill is a --sd-bg value', () => {
    render(
      <Stepper current={1} onStepClick={() => {}}>
        <Stepper.Step label="One" index={0} />
        <Stepper.Step label="Two" index={1} />
        <Stepper.Step label="Three" index={2} />
      </Stepper>,
    );
    const seg = (name: string) => screen.getByRole('button', { name });
    expect(seg('One')).toHaveAttribute('data-state', 'done');
    expect(seg('Two')).toHaveAttribute('data-state', 'active');
    expect(seg('Three')).toHaveAttribute('data-state', 'todo');
    for (const n of ['One', 'Two', 'Three']) {
      expect(seg(n)).toHaveClass('sereno-step');
      expect(seg(n).style.background).toBe('');
    }
    expect(v(seg('Two'), '--sd-bg')).toBe('var(--interactive-primary)');
    expect(v(seg('Three'), '--sd-bg')).toBe('var(--border-default)');
  });

  it('a list option says it is the cursor with data-active, unless it is disabled or not the cursor', () => {
    render(
      <ul>
        <MenuOption label="On" selected={false} active coarse={false} padY={8} />
        <MenuOption label="Off" selected={false} active={false} coarse={false} padY={8} />
        <MenuOption label="Disabled" selected={false} active disabled coarse={false} padY={8} />
      </ul>,
    );
    expect(screen.getByRole('option', { name: 'On' })).toHaveAttribute('data-active', 'true');
    expect(screen.getByRole('option', { name: 'Off' })).not.toHaveAttribute('data-active');
    expect(screen.getByRole('option', { name: 'Disabled' })).not.toHaveAttribute('data-active');
  });

  it('calendar: a day and a time slot set no border inline (the stylesheet owns it) and say which one is picked with aria-pressed', () => {
    const { container } = render(<DateTimePicker year={2026} month={9} selectedDate={15} times={['09:00', { value: '10:00', capacity: 2, booked: 2 }]} selectedTime="09:00" />);
    const day = (n: number) => container.querySelector<HTMLButtonElement>(`[data-day="${n}"]`)!;
    expect(day(15)).toHaveAttribute('aria-pressed', 'true');
    expect(day(16)).toHaveAttribute('aria-pressed', 'false');
    for (const n of [15, 16]) expect(day(n).style.border).toBe('');
    const slot = (name: RegExp) => screen.getByRole('button', { name });
    expect(slot(/^09:00/)).toHaveAttribute('aria-pressed', 'true');
    expect(slot(/^10:00/)).toHaveAttribute('aria-pressed', 'false');
    for (const el of [slot(/^09:00/), slot(/^10:00/)]) {
      expect(el).toHaveClass('sereno-dtp-time');
      expect(el.style.border).toBe('');
    }
    // the colour of the border is a value of its own: transparent when picked, the warning one for a full slot
    expect(v(slot(/^09:00/), '--sd-border')).toBe('transparent');
    expect(v(slot(/^10:00/), '--sd-border')).toBe('var(--interactive-warning)');
  });

  it('calendar marks: a day dot and a legend dot carry the class, the tone and a --sd-dot value, never an inline background; the legend ring has its class', () => {
    const { container } = render(
      <>
        <DateTimePicker year={2026} month={9} selectedDate={15} dayDots={{ 15: { tone: 'success' }, 16: { tone: 'error' }, 17: {} }} />
        <CalendarLegend items={[{ label: 'Today', outline: true, dot: 'warning' }, { label: 'Pending', dot: 'info' }, { label: 'Open', dot: true }]} />
      </>,
    );
    const dots = [...container.querySelectorAll<HTMLElement>('.sereno-dtp-dot')];
    expect(dots).toHaveLength(6); // 3 under the days, 3 in the legend
    for (const d of dots) {
      expect(d.getAttribute('data-tone')).toMatch(/^(brand|success|warning|error|info)$/);
      expect(d.style.background).toBe(''); // an inline background beats the forced-colors rule that redraws the dot (#157)
      expect(d.style.borderRadius).toBe('');
      expect(v(d, '--sd-dot')).not.toBe('');
    }
    // the dot on the picked day is the text colour for the primary fill, whatever its tone; the others keep their tone
    expect(v(container.querySelector('[data-day="15"] .sereno-dtp-dot')!, '--sd-dot')).toBe('var(--interactive-primary-fg)');
    expect(v(container.querySelector('[data-day="16"] .sereno-dtp-dot')!, '--sd-dot')).toBe('var(--status-error-dot)');
    expect(container.querySelector('[data-day="17"] .sereno-dtp-dot')).toHaveAttribute('data-tone', 'brand');
    // the box-shadow ring for today in the legend is dropped in forced colors: its class is where the stylesheet gives it a border
    const ring = container.querySelectorAll('.sereno-dtp-ring');
    expect(ring).toHaveLength(1);
    expect(ring[0].querySelector('.sereno-dtp-dot')).toHaveAttribute('data-tone', 'warning');
  });
});

describe('the stylesheet has the rules the components rely on', () => {
  const css = readFileSync(resolve(__dirname, '../styles.css'), 'utf8');

  it('calendar marks: the dot fill and corners are the stylesheet\'s, and forced colors draws each tone as its own shape and today\'s swatch with a border', () => {
    expect(css).toMatch(/\.sereno-dtp-dot \{ background: var\(--sd-dot\); border-radius: var\(--radius-pill\); \}/);
    const at = css.indexOf('@media (forced-colors: active) {');
    const block = css.slice(at);
    // the base rule comes before the media block, so the forced rules (same specificity, later) win
    expect(css.indexOf('.sereno-dtp-dot { background: var(--sd-dot)')).toBeLessThan(at);
    expect(block).toMatch(/\.sereno-dtp-dot \{\s*box-sizing: border-box;\s*background: CanvasText;/);
    expect(block).toMatch(/\.sereno-dtp-dot\[data-tone='success'\],\s*\.sereno-dtp-dot\[data-tone='info'\] \{\s*background: transparent;\s*border: 1px solid CanvasText;/);
    expect(block).toMatch(/\.sereno-dtp-dot\[data-tone='warning'\],\s*\.sereno-dtp-dot\[data-tone='error'\],\s*\.sereno-dtp-dot\[data-tone='info'\] \{\s*border-radius: 0;/);
    expect(block).toMatch(/\.sereno-dtp-dot\[data-tone='error'\] \{\s*transform: rotate\(45deg\)/);
    expect(block).toMatch(/\.sereno-dtp-ring \{\s*box-sizing: border-box;\s*border: 1px solid CanvasText;/);
  });

  it('range calendar: a band behind the days between, half a band on each end, a lighter preview, and in forced colors two lines instead of a fill', () => {
    const at = css.indexOf('@media (forced-colors: active) {');
    const block = css.slice(at);
    // normal mode, before the media block: the band is a ::before in the selection colour, reaching half a grid gap past the cell
    // the band exists for a settled day, an end AND a day of the provisional stretch (the preview had none: found by looking at it)
    expect(css).toMatch(/\.sereno-dtp-days button\[data-in-range\]::before,\s*\.sereno-dtp-days button\[data-range-edge\]::before,\s*\.sereno-dtp-days button\[data-preview\]::before \{[^}]*background: color-mix\(in srgb, var\(--interactive-primary\) 14%, transparent\);/);
    expect(css).toMatch(/\[data-range-edge='start'\]::before \{ left: 50%; \}/);
    expect(css).toMatch(/\[data-range-edge='end'\]::before \{ right: 50%; \}/);
    expect(css).toMatch(/button\[data-preview\]::before \{ background: color-mix\(in srgb, var\(--interactive-primary\) 8%, transparent\); \}/);
    expect(css.indexOf('button[data-in-range]::before')).toBeLessThan(at);
    // forced colors: no fill (it would be the page colour), a line above and below in the selection colour, dashed while picking
    expect(block).toMatch(/button\[data-in-range\]::before,\s*\.sereno-dtp-days button\[data-preview\]::before \{\s*background: transparent;\s*border-block: 1px solid Highlight;/);
    expect(block).toMatch(/button\[data-range-edge\]::before \{\s*display: none;/); // an end has its own border: no band through it
    expect(block).toMatch(/button\[data-preview\]::before \{\s*border-block-style: dashed;/);
    expect(block).toMatch(/button\[data-preview-end\] \{\s*border: 2px dashed Highlight;/);
    // and never a Highlight fill behind the day numbers
    expect(block.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/data-(in-range|range-edge|preview)[^{]*\{[^}]*background: Highlight/);
  });

  it('Button and IconButton: base, hover, press and focus-visible, in that order, none of them on a disabled control', () => {
    const at = (s: string) => css.indexOf(s);
    const base = at('.sereno-btn {');
    const hover = at('.sereno-btn:hover:where(:not(:disabled))');
    const active = at('.sereno-btn:active:where(:not(:disabled))');
    const focus = at('.sereno-btn:focus-visible:where(:not(:disabled))');
    expect([base, hover, active, focus].every((i) => i >= 0)).toBe(true);
    expect(base).toBeLessThan(hover);
    expect(hover).toBeLessThan(active);
    expect(active).toBeLessThan(focus); // the focus ring wins over a hover or press shadow
  });

  it('Card: hover lift, press scale and the focus ring, with and without hover', () => {
    for (const rule of [
      '.sereno-card[data-interactive]:hover {',
      '.sereno-card[data-interactive]:active {',
      '.sereno-card[data-clickable]:focus-visible {',
      '.sereno-card[data-clickable]:hover:focus-visible {',
    ]) {
      expect(css).toContain(rule);
    }
  });

  it('ActionCard: hover, press and focus, with and without hover, none of them on a disabled card but the focus ring', () => {
    for (const rule of [
      '.sereno-action {',
      '.sereno-action:hover:where(:not(:disabled)) {',
      '.sereno-action:active:where(:not(:disabled)) {',
      '.sereno-action:focus-visible {',
      '.sereno-action:hover:focus-visible:where(:not(:disabled)) {',
    ]) {
      expect(css).toContain(rule);
    }
    // The focus ring is drawn on top of the ring in use: a hover ring when hovered, the rest ring otherwise.
    expect(css).toMatch(/\.sereno-action:focus-visible \{\s*box-shadow: var\(--sd-ring\), var\(--focus-ring\);/);
    expect(css).toMatch(/\.sereno-action:hover:focus-visible:where\(:not\(:disabled\)\) \{\s*box-shadow: var\(--sd-ring-hover, var\(--sd-ring\)\), var\(--focus-ring\);/);
  });

  it('SidebarNav rows: a base fill and a hover fill that falls back to it', () => {
    expect(css).toMatch(/\.sereno-sidenav-row \{\s*background: var\(--sd-bg, transparent\);/);
    expect(css).toMatch(/\.sereno-sidenav-row:hover \{\s*background: var\(--sd-bg-hover, var\(--sd-bg, transparent\)\);/);
  });

  it('SidebarNav scroll area: the space above the first item is a spacer that scrolls away, not padding (#175)', () => {
    // A child pinned with `position: sticky; top: 0` sticks at the content edge of the scroll area, so any padding-top is a strip
    // above it that the list scrolls through. The same 8px is a flex spacer instead, and the area itself has no top padding.
    expect(css).toMatch(/\.sereno-sidenav::before \{\s*content: '';\s*flex: 0 0 var\(--space-2\);\s*\}/);
    const { container } = render(
      <SidebarNav value="a" collapsible={false}>
        <SidebarNav.Item value="b" label="B" />
      </SidebarNav>,
    );
    const area = container.querySelector<HTMLElement>('.sereno-sidenav')!;
    expect(area.getAttribute('style')).toMatch(/padding: 0(px)? var\(--space-3\) var\(--space-2\)/);
  });

  it('the dismiss x of Alert and Toast: the resting opacity and fill are in the stylesheet (so hover and focus win), and it is not under 0.8 (#176)', () => {
    // An inline `opacity` beats `.sereno-dismiss:hover { opacity: 1 }`, so the hover and focus rules did nothing while it was inline;
    // and at the 0.6 it had, the glyph measured 2.4 to 2.6:1 on the coloured tones of the light theme (3:1 is needed, WCAG 1.4.11).
    const rest = /\.sereno-dismiss \{\s*opacity: ([\d.]+);/.exec(css);
    expect(rest, 'the resting opacity of .sereno-dismiss').not.toBeNull();
    expect(Number(rest![1])).toBeGreaterThanOrEqual(0.8);
    expect(css).toMatch(/\.sereno-dismiss \{\s*opacity: [\d.]+;\s*background: transparent;/);
    expect(css).toMatch(/\.sereno-dismiss:hover \{\s*opacity: 1;\s*background: color-mix/);
    expect(css).toMatch(/\.sereno-dismiss:focus-visible \{\s*opacity: 1;/);
    render(
      <>
        <Alert title="A" onDismiss={() => {}} />
        <Toast title="T" onClose={() => {}} />
      </>,
    );
    for (const name of ['Dispensar', 'Fechar']) {
      const button = screen.getByRole('button', { name });
      expect(button.style.opacity, `${name}: no inline opacity`).toBe('');
      expect(button.style.background, `${name}: no inline background`).toBe('');
    }
  });

  it('Checkbox and Radio: the border colour at rest, and the hover one only on an enabled box inside the hovered row', () => {
    expect(css).toMatch(/\.sereno-check,\s*\.sereno-radio \{\s*border-color: var\(--sd-bd, var\(--border-strong\)\);/);
    expect(css).toContain('.sereno-choice:hover .sereno-check:where(:not(:disabled))');
    expect(css).toContain('.sereno-choice:hover .sereno-radio:where(:not(:disabled))');
    expect(css).toMatch(/border-color: var\(--sd-bd-hover, var\(--border-brand\)\);/);
  });

  it('text fields: border colour at rest, and the active one (a focused text box, a focused textarea, or data-active)', () => {
    expect(css).toMatch(/\.sereno-field \{\s*border-color: var\(--sd-bd, var\(--border-default\)\);\s*box-shadow: none;/);
    expect(css).toMatch(
      /\.sereno-field:where\(textarea:focus, :has\(> input:focus\), \[data-active\]\) \{\s*border-color: var\(--sd-bd-active, var\(--border-focus\)\);\s*box-shadow: var\(--sd-ring-active, var\(--focus-ring\)\);/,
    );
    // The active rule comes after the base one, at the same specificity, so it wins.
    expect(css.indexOf('.sereno-field:where(')).toBeGreaterThan(css.indexOf('.sereno-field {'));
  });

  it('SidebarNav collapse control: a base from the values and a hover that falls back to them', () => {
    expect(css).toMatch(/\.sereno-sidenav-toggle \{\s*background: var\(--sd-bg\);\s*color: var\(--sd-fg\);\s*border-color: var\(--sd-bd\);/);
    expect(css).toMatch(
      /\.sereno-sidenav-toggle:hover \{\s*background: var\(--sd-bg-hover, var\(--sd-bg\)\);\s*color: var\(--sd-fg-hover, var\(--sd-fg\)\);\s*border-color: var\(--sd-bd-hover, var\(--sd-bd\)\);/,
    );
  });

  it('forced colors: a focus outline where the ring is a shadow, a visible Switch, after the rules it overrides, !important only on the checked box', () => {
    const at = css.indexOf('@media (forced-colors: active) {');
    expect(at).toBeGreaterThan(-1);
    const block = css.slice(at);
    for (const sel of ['.sereno-btn:focus-visible:where(:not(:disabled))', '.sereno-action:focus-visible', '.sereno-card[data-clickable]:focus-visible', '.sereno-switch:focus-visible']) {
      expect(block).toContain(sel);
    }
    expect(block).toMatch(/outline: 2px solid Highlight;/);
    expect(block).toContain('.sereno-field:where(:has(> input:focus), [data-active]),\n  textarea.sereno-field:focus');
    expect(block).toMatch(/\.sereno-switch \{\s*box-sizing: content-box;\s*border: 2px solid ButtonText;/);
    // `!important` only in the Checkbox / Radio rule, whose normal-mode counterparts are `!important` themselves.
    const code = block.replace(/\/\*[\s\S]*?\*\//g, ''); // the comments talk about !important too
    const withoutCheckRule = code.replace(/\.sereno-check:checked,\s*\.sereno-check:indeterminate,\s*\.sereno-radio:checked \{[^}]*\}/, '');
    expect(withoutCheckRule).not.toContain('!important');
    expect(code).toMatch(/\.sereno-check:checked,\s*\.sereno-check:indeterminate,\s*\.sereno-radio:checked \{[^}]*!important/);
    // The overrides come after the bases they beat (same source, a pseudo-class more specific).
    for (const base of ['.sereno-btn {', '.sereno-action {', '.sereno-switch {', 'textarea.sereno-field {']) {
      expect(css.indexOf(base)).toBeGreaterThan(-1);
      expect(css.indexOf(base)).toBeLessThan(at);
    }
  });

  it('forced colors: a cue that survives for each current, selected and checked state, with no fill behind text', () => {
    const block = css.slice(css.indexOf('@media (forced-colors: active) {'));
    for (const sel of [
      ".sereno-card[data-selected],\n  .sereno-action[aria-pressed='true']",
      ".sereno-btn[aria-current='page']",
      ".sereno-sidenav-row[aria-current='page'],\n  .sereno-bottom-nav-item[aria-current='page'],\n  .sereno-tab[aria-selected='true']",
      '.sereno-table tbody tr[data-selected] td',
      ".sereno-step[data-state='done'],\n  .sereno-step[data-state='active']",
      '.sereno-check:checked::after',
      '.sereno-check:indeterminate::after',
      '.sereno-radio:checked::after',
    ]) {
      expect(block).toContain(sel);
    }
    // Chromium puts a backplate behind text on a non-Canvas fill in forced colors, so no rule that targets text
    // (a button, a row, a tab, a table cell) may paint a `Highlight` background.
    for (const textual of ['.sereno-btn[aria-current', '.sereno-sidenav-row[aria-current', '.sereno-tab[aria-selected', '.sereno-table tbody tr[data-selected]']) {
      const at = block.indexOf(textual);
      const rule = block.slice(at, block.indexOf('}', at));
      expect(rule).not.toMatch(/background(-color)?:\s*Highlight/);
    }
  });

  it('forced colors: the list cursor is an outline, and the calendar day, time and month get a border (no fill behind their text)', () => {
    const block = css.slice(css.indexOf('@media (forced-colors: active) {'));
    expect(block).toMatch(/:is\(\[role='option'\], \[role='menuitem'\]\)\[data-active\] \{\s*outline: 2px solid Highlight;/);
    expect(block).toMatch(/\.sereno-dtp-days button\[aria-pressed='true'\],\s*\.sereno-dtp-time\[aria-pressed='true'\],\s*\.sereno-dtp-grid button\[data-current\] \{\s*border: 3px solid Highlight;/);
    expect(block).toMatch(/\.sereno-dtp-days button\[aria-current='date'\]:not\(\[aria-pressed='true'\]\) \{\s*border: 1px solid CanvasText;/);
    // the borders the forced rules replace live in the stylesheet, before the media block
    const at = css.indexOf('@media (forced-colors: active) {');
    expect(css).toMatch(/\.sereno-dtp-days button \{ outline: none; border: none; \}/);
    expect(css).toMatch(/\.sereno-dtp-time \{ border: var\(--border-width-hairline\) solid var\(--sd-border, var\(--border-default\)\); \}/);
    expect(css.indexOf('.sereno-dtp-time {')).toBeLessThan(at);
    for (const textual of ['.sereno-dtp-days button[aria-pressed', '.sereno-dtp-days button[aria-current']) {
      const i = block.indexOf(textual);
      expect(block.slice(i, block.indexOf('}', i))).not.toMatch(/background(-color)?:\s*Highlight/);
    }
  });

  it('the bases that drop the browser outline are in the stylesheet', () => {
    expect(css).toMatch(/\.sereno-btn \{[^}]*\boutline: none;/);
    expect(css).toMatch(/\.sereno-action \{\s*outline: none;/);
    expect(css).toMatch(/\.sereno-card\[data-clickable\] \{\s*outline: none;/);
    expect(css).toMatch(/textarea\.sereno-field \{\s*outline: none;/);
  });

  it('menu items: transparent, and a subtle fill on hover unless disabled', () => {
    expect(css).toMatch(/\.sereno-menuitem \{\s*background: transparent;/);
    expect(css).toMatch(/\.sereno-menuitem:hover:where\(:not\(:disabled\)\) \{\s*background: var\(--bg-subtle\);/);
  });
});
