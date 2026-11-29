import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SidebarNav } from './SidebarNav';

afterEach(cleanup);

function Basic({ value, onChange }: { value: string; onChange?: (v: string) => void }) {
  return (
    <SidebarNav value={value} onChange={onChange} collapsible={false}>
      <SidebarNav.Section label="Workspace">
        <SidebarNav.Item value="agenda" label="Agenda" />
        <SidebarNav.Item value="finance" label="Finance">
          <SidebarNav.SubItem value="finance:incoming" label="Incoming" />
          <SidebarNav.SubItem value="finance:payouts" label="Payouts" count={3} />
        </SidebarNav.Item>
      </SidebarNav.Section>
    </SidebarNav>
  );
}

describe('SidebarNav', () => {
  it('renders sections and items, marking the active leaf', () => {
    render(<Basic value="agenda" />);
    expect(screen.getByText('Workspace')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Agenda' })).toHaveAttribute('aria-current', 'page');
  });

  it('draws a group label in the muted text colour, never the disabled one (contrast, #155)', () => {
    // `--text-disabled` is 2.5:1 on the surface: fine for an inactive control, which WCAG exempts, wrong for a label
    // people read. axe measures it in the docs (a11y.spec.ts); this keeps the unit suite from letting it slip back.
    render(<Basic value="agenda" />);
    const style = screen.getByText('Workspace').getAttribute('style') ?? '';
    expect(style).toContain('var(--text-muted)');
    expect(style).not.toContain('--text-disabled');
  });

  it('clicking a leaf Item fires onChange', () => {
    const onChange = vi.fn();
    render(<Basic value="agenda" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Agenda' }));
    expect(onChange).toHaveBeenCalledWith('agenda');
  });

  it('an Item with SubItem children starts closed and toggles an inline accordion on click', () => {
    render(<Basic value="agenda" />);
    expect(screen.queryByText('Incoming')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Finance' }));
    expect(screen.getByText('Incoming')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Finance' }));
    expect(screen.queryByText('Incoming')).toBeNull();
  });

  it('seeds the accordion open when the active value is one of its SubItems', () => {
    render(<Basic value="finance:payouts" />);
    expect(screen.getByText('Incoming')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Payouts/ })).toHaveAttribute('aria-current', 'page');
  });

  it('clicking a SubItem fires onChange with its value', () => {
    const onChange = vi.fn();
    render(<Basic value="finance:incoming" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: /Payouts/ }));
    expect(onChange).toHaveBeenCalledWith('finance:payouts');
  });

  it('renders a leaf with href through linkComponent', () => {
    const Link = ({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a data-testid="custom-link" href={href} {...rest}>
        {children}
      </a>
    );
    render(
      <SidebarNav value="home" collapsible={false} linkComponent={Link}>
        <SidebarNav.Section>
          <SidebarNav.Item value="home" label="Home" href="/" />
        </SidebarNav.Section>
      </SidebarNav>,
    );
    expect(screen.getByTestId('custom-link')).toHaveAttribute('href', '/');
  });

  describe('disabled', () => {
    it('a disabled leaf is aria-disabled and a click never fires onChange', () => {
      const onChange = vi.fn();
      render(
        <SidebarNav value="agenda" onChange={onChange} collapsible={false}>
          <SidebarNav.Section>
            <SidebarNav.Item value="agenda" label="Agenda" />
            <SidebarNav.Item value="domain" label="Domain" disabled />
          </SidebarNav.Section>
        </SidebarNav>,
      );
      const btn = screen.getByRole('button', { name: 'Domain' });
      expect(btn).toHaveAttribute('aria-disabled', 'true');
      fireEvent.click(btn);
      expect(onChange).not.toHaveBeenCalled();
      // aria-disabled, not the native attribute - still in the accessibility
      // tree, but out of the Tab order (a locked menu shouldn't cost a dead tab stop per item).
      expect(btn).not.toBeDisabled();
      expect(btn).toHaveAttribute('tabindex', '-1');
      const enabled = screen.getByRole('button', { name: 'Agenda' });
      expect(enabled).not.toHaveAttribute('aria-disabled');
      expect(enabled).not.toHaveAttribute('tabindex');
    });

    it('a disabled leaf with an href never renders as a link', () => {
      const Link = ({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
        <a data-testid="custom-link" href={href} {...rest}>
          {children}
        </a>
      );
      render(
        <SidebarNav value="home" collapsible={false} linkComponent={Link}>
          <SidebarNav.Section>
            <SidebarNav.Item value="home" label="Home" href="/" />
            <SidebarNav.Item value="pro" label="Pro" href="/pro" disabled />
          </SidebarNav.Section>
        </SidebarNav>,
      );
      expect(screen.getAllByTestId('custom-link')).toHaveLength(1);
      expect(screen.getByRole('button', { name: 'Pro' })).toHaveAttribute('aria-disabled', 'true');
    });

    it('a disabled item can still be the current page, `value` pointing at it keeps aria-current, and it is still not clickable', () => {
      const onChange = vi.fn();
      render(
        <SidebarNav value="domain" onChange={onChange} collapsible={false}>
          <SidebarNav.Section>
            <SidebarNav.Item value="domain" label="Domain" disabled />
          </SidebarNav.Section>
        </SidebarNav>,
      );
      const btn = screen.getByRole('button', { name: 'Domain' });
      expect(btn).toHaveAttribute('aria-current', 'page');
      expect(btn).toHaveAttribute('aria-disabled', 'true');
      fireEvent.click(btn);
      expect(onChange).not.toHaveBeenCalled();
    });

    it('the branch holding a disabled current SubItem stays open (you can still see where you are), but nothing in it is clickable or toggles closed', () => {
      const onChange = vi.fn();
      render(
        <SidebarNav value="finance:incoming" onChange={onChange} collapsible={false} disabled>
          <SidebarNav.Section>
            <SidebarNav.Item value="finance" label="Finance">
              <SidebarNav.SubItem value="finance:incoming" label="Incoming" />
              <SidebarNav.SubItem value="finance:payouts" label="Payouts" />
            </SidebarNav.Item>
          </SidebarNav.Section>
        </SidebarNav>,
      );
      expect(screen.getByRole('button', { name: 'Incoming' })).toHaveAttribute('aria-current', 'page');
      fireEvent.click(screen.getByRole('button', { name: 'Payouts' }));
      expect(onChange).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button', { name: 'Finance' }));
      expect(screen.getByText('Incoming')).toBeInTheDocument();
    });

    it('a disabled parent does not open its accordion', () => {
      render(
        <SidebarNav value="agenda" collapsible={false}>
          <SidebarNav.Section>
            <SidebarNav.Item value="finance" label="Finance" disabled>
              <SidebarNav.SubItem value="finance:incoming" label="Incoming" />
            </SidebarNav.Item>
          </SidebarNav.Section>
        </SidebarNav>,
      );
      const btn = screen.getByRole('button', { name: 'Finance' });
      fireEvent.click(btn);
      expect(btn).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByText('Incoming')).toBeNull();
    });

    it('a disabled SubItem is aria-disabled and a click never fires onChange, siblings still work', () => {
      const onChange = vi.fn();
      render(
        <SidebarNav value="finance:incoming" onChange={onChange} collapsible={false}>
          <SidebarNav.Section>
            <SidebarNav.Item value="finance" label="Finance">
              <SidebarNav.SubItem value="finance:incoming" label="Incoming" />
              <SidebarNav.SubItem value="finance:invoices" label="Invoices" disabled />
              <SidebarNav.SubItem value="finance:payouts" label="Payouts" />
            </SidebarNav.Item>
          </SidebarNav.Section>
        </SidebarNav>,
      );
      const invoices = screen.getByRole('button', { name: 'Invoices' });
      expect(invoices).toHaveAttribute('aria-disabled', 'true');
      fireEvent.click(invoices);
      expect(onChange).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button', { name: 'Payouts' }));
      expect(onChange).toHaveBeenCalledWith('finance:payouts');
    });

    it('on the collapsed rail a disabled parent opens no flyout but still shows the label tooltip', () => {
      render(
        <SidebarNav value="agenda" collapsed collapsible={false}>
          <SidebarNav.Section>
            <SidebarNav.Item value="finance" label="Finance" disabled>
              <SidebarNav.SubItem value="finance:incoming" label="Incoming" />
            </SidebarNav.Item>
          </SidebarNav.Section>
        </SidebarNav>,
      );
      const btn = screen.getByRole('button', { name: 'Finance' });
      fireEvent.mouseEnter(btn);
      expect(screen.queryByRole('menu')).toBeNull();
      expect(screen.getByRole('tooltip')).toHaveTextContent('Finance');
    });

    describe('on the root', () => {
      function Locked({ onChange, onCollapsedChange }: { onChange?: (v: string) => void; onCollapsedChange?: (c: boolean) => void }) {
        return (
          <SidebarNav value="agenda" onChange={onChange} onCollapsedChange={onCollapsedChange} disabled header={<span>Brand</span>} footer={<button type="button">Upgrade</button>}>
            <SidebarNav.Section>
              <SidebarNav.Item value="agenda" label="Agenda" />
              <SidebarNav.Item value="clients" label="Clients" />
              <SidebarNav.Item value="help" label="Help" disabled={false} />
              <SidebarNav.Item value="finance" label="Finance">
                <SidebarNav.SubItem value="finance:incoming" label="Incoming" />
              </SidebarNav.Item>
            </SidebarNav.Section>
          </SidebarNav>
        );
      }

      it('disables every Item at once; the current page keeps its aria-current', () => {
        const onChange = vi.fn();
        render(<Locked onChange={onChange} />);
        for (const name of ['Agenda', 'Clients', 'Finance']) {
          expect(screen.getByRole('button', { name })).toHaveAttribute('aria-disabled', 'true');
        }
        fireEvent.click(screen.getByRole('button', { name: 'Clients' }));
        expect(onChange).not.toHaveBeenCalled();
        expect(screen.getByRole('button', { name: 'Agenda' })).toHaveAttribute('aria-current', 'page');
      });

      it('an Item with its own `disabled={false}` stays live under a disabled root', () => {
        const onChange = vi.fn();
        render(<Locked onChange={onChange} />);
        const help = screen.getByRole('button', { name: 'Help' });
        expect(help).not.toHaveAttribute('aria-disabled');
        fireEvent.click(help);
        expect(onChange).toHaveBeenCalledWith('help');
      });

      it('SubItems inherit from their parent Item, not straight from the root, an explicitly-enabled parent is not re-locked underneath', () => {
        render(
          <SidebarNav value="agenda" disabled>
            <SidebarNav.Section>
              <SidebarNav.Item value="finance" label="Finance" disabled={false}>
                <SidebarNav.SubItem value="finance:incoming" label="Incoming" />
                <SidebarNav.SubItem value="finance:payouts" label="Payouts" disabled />
              </SidebarNav.Item>
            </SidebarNav.Section>
          </SidebarNav>,
        );
        fireEvent.click(screen.getByRole('button', { name: 'Finance' }));
        expect(screen.getByRole('button', { name: 'Incoming' })).not.toHaveAttribute('aria-disabled');
        // ...and a SubItem's own value still wins over whatever it inherits.
        expect(screen.getByRole('button', { name: 'Payouts' })).toHaveAttribute('aria-disabled', 'true');
      });

      it('the collapse toggle, header and footer stay live; they are not destinations', () => {
        const onCollapsedChange = vi.fn();
        render(<Locked onCollapsedChange={onCollapsedChange} />);
        expect(screen.getByText('Brand')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Upgrade' })).not.toHaveAttribute('aria-disabled');
        const toggle = screen.getByRole('button', { name: 'Collapse' });
        expect(toggle).not.toHaveAttribute('aria-disabled');
        fireEvent.click(toggle);
        expect(onCollapsedChange).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('searchable', () => {
    function Searchable({ collapsed, onChange, labels, disabled }: { collapsed?: boolean; onChange?: (v: string) => void; labels?: React.ComponentProps<typeof SidebarNav>['labels']; disabled?: boolean }) {
      return (
        <SidebarNav value="agenda" onChange={onChange} collapsed={collapsed} collapsible={false} searchable labels={labels} disabled={disabled} header={<span>Brand</span>}>
          <SidebarNav.Section>
            <SidebarNav.Item value="agenda" label="Agenda" />
            <SidebarNav.Item value="clients" label="Clients" keywords={['patients', 'people']} />
          </SidebarNav.Section>
          <SidebarNav.Section label="Forms">
            <SidebarNav.Item value="date" label="DatePicker" />
            <SidebarNav.Item value="datetime" label="DateTimePicker" />
            <SidebarNav.Item value="finance" label="Finance">
              <SidebarNav.SubItem value="finance:incoming" label="Incoming" />
              <SidebarNav.SubItem value="finance:payouts" label="Payouts" keywords={['transfers']} />
            </SidebarNav.Item>
          </SidebarNav.Section>
        </SidebarNav>
      );
    }
    const field = () => screen.getByRole('searchbox', { name: 'Search' });
    const type = (text: string) => fireEvent.change(field(), { target: { value: text } });
    const rows = (container: HTMLElement) => Array.from(container.querySelectorAll<HTMLElement>('[data-nav-value]')).map((e) => e.dataset.navValue);

    it('is off by default: no field, no row', () => {
      const { container } = render(<Basic value="agenda" />);
      expect(container.querySelector('[data-sidenav-search]')).toBeNull();
      expect(screen.queryByRole('textbox')).toBeNull();
    });

    it('is its own row between the header and the list, never inside the scroll area', () => {
      const { container } = render(<Searchable />);
      const scroller = container.querySelector('.sereno-sidenav') as HTMLElement;
      const row = container.querySelector('[data-sidenav-search]') as HTMLElement;
      expect(row).toContainElement(field());
      expect(scroller.contains(row), 'a field pinned inside the scroll area is what let the list show through and made it tremble').toBe(false);
      const kids = Array.from((container.querySelector('nav') as HTMLElement).children);
      expect(kids.indexOf(row)).toBeGreaterThan(kids.findIndex((r) => r.textContent === 'Brand'));
      expect(kids.indexOf(row) + 1).toBe(kids.indexOf(scroller));
      expect(scroller).toHaveAttribute('data-below-toolbar');
    });

    it('filters by label, ignoring case, spaces and punctuation, and says how many match', () => {
      const { container } = render(<Searchable />);
      type('date time');
      expect(rows(container)).toEqual(['datetime']);
      expect(screen.getByRole('status')).toHaveTextContent('1 result');
      type('DATE');
      expect(rows(container)).toEqual(['date', 'datetime']);
      expect(screen.getByRole('status')).toHaveTextContent('2 results');
    });

    it('matches the keywords too, and shows nothing it should not', () => {
      const { container } = render(<Searchable />);
      type('patients');
      expect(rows(container)).toEqual(['clients']);
    });

    it('hides a section whose items all miss, and a section whose label matches shows every item', () => {
      const { container } = render(<Searchable />);
      type('agenda');
      expect(rows(container)).toEqual(['agenda']);
      expect(screen.queryByText('Forms')).toBeNull();
      type('forms');
      expect(rows(container)).toEqual(['date', 'datetime', 'finance']);
      expect(screen.getByText('Forms')).toBeInTheDocument();
    });

    it('opens a branch whose SubItems match, and shows only those; a parent that matches shows them all', () => {
      const { container } = render(<Searchable />);
      type('transfers');
      expect(rows(container)).toEqual(['finance', 'finance:payouts']);
      type('finance');
      expect(rows(container)).toEqual(['finance']); // the parent matched by itself: the accordion keeps its own state
      fireEvent.click(container.querySelector('[data-nav-value="finance"]') as HTMLElement);
      expect(rows(container)).toEqual(['finance', 'finance:incoming', 'finance:payouts']);
    });

    it('says so when nothing matches, in the words it was given', () => {
      render(<Searchable labels={{ noResults: 'Nothing called “{query}”.' }} />);
      type('zzz');
      expect(screen.getByRole('status')).toHaveTextContent('Nothing called “zzz”.');
    });

    it('takes its words from labels: the placeholder, the accessible name, the clear button and the count', () => {
      render(<Searchable labels={{ search: 'Buscar', clearSearch: 'Limpar', results: '{count} achados' }} />);
      const input = screen.getByRole('searchbox', { name: 'Buscar' });
      expect(input).toHaveAttribute('placeholder', 'Buscar');
      fireEvent.change(input, { target: { value: 'agenda' } });
      expect(screen.getByRole('button', { name: 'Limpar' })).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent('1 achados');
    });

    it('Enter opens the best match: an exact or prefix hit beats a plain contains, and between equals the shorter label ("date" is DatePicker)', () => {
      const onChange = vi.fn();
      render(<Searchable onChange={onChange} />);
      type('date');
      fireEvent.keyDown(field(), { key: 'Enter' });
      expect(onChange).toHaveBeenCalledWith('date');
      onChange.mockClear();
      type('ing'); // "Incoming" has it inside; "Finance" does not; nothing starts with it
      fireEvent.keyDown(field(), { key: 'Enter' });
      expect(onChange).toHaveBeenCalledWith('finance:incoming');
    });

    it('Enter with no match does nothing, and picking anything clears the search', () => {
      const onChange = vi.fn();
      const { container } = render(<Searchable onChange={onChange} />);
      type('zzz');
      fireEvent.keyDown(field(), { key: 'Enter' });
      expect(onChange).not.toHaveBeenCalled();
      type('clients');
      fireEvent.click(container.querySelector('[data-nav-value="clients"]') as HTMLElement);
      expect(onChange).toHaveBeenCalledWith('clients');
      expect(field()).toHaveValue('');
      expect(rows(container)).toContain('agenda');
    });

    it('never offers a disabled item to Enter', () => {
      const onChange = vi.fn();
      render(<Searchable onChange={onChange} disabled />);
      type('agenda');
      fireEvent.keyDown(field(), { key: 'Enter' });
      expect(onChange).not.toHaveBeenCalled();
      expect(field(), 'the field is not a destination: it stays live').not.toBeDisabled();
    });

    it('Escape clears it', () => {
      const { container } = render(<Searchable />);
      type('agenda');
      fireEvent.keyDown(field(), { key: 'Escape' });
      expect(field()).toHaveValue('');
      expect(rows(container)).toHaveLength(5); // the finance branch is closed again
    });

    it('is hidden while collapsed, like the footer, and the list shows in full then', () => {
      const { container, rerender } = render(<Searchable />);
      type('agenda');
      rerender(<Searchable collapsed />);
      expect(container.querySelector('[data-sidenav-search]')).toBeNull();
      expect(rows(container)).toHaveLength(5);
      expect(container.querySelector('.sereno-sidenav')).not.toHaveAttribute('data-below-toolbar');
    });

    it('"/" and Ctrl or Cmd+K focus the field, but "/" typed into another field stays a character', () => {
      render(
        <>
          <input aria-label="Other" />
          <Searchable />
        </>,
      );
      // jsdom has no layout: say the field is on screen, as the shortcut asks of the nav that answers
      Object.defineProperty(field(), 'getClientRects', { value: () => [{}] });
      fireEvent.keyDown(document.body, { key: '/' });
      expect(document.activeElement).toBe(field());
      (document.activeElement as HTMLElement).blur();
      fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true });
      expect(document.activeElement).toBe(field());
      (document.activeElement as HTMLElement).blur();
      const other = screen.getByRole('textbox', { name: 'Other' });
      other.focus();
      fireEvent.keyDown(other, { key: '/' });
      expect(document.activeElement).toBe(other);
    });

    it('a modal that does not contain the field owns the keyboard', () => {
      render(
        <>
          <div aria-modal="true" role="dialog">
            <button>Inside</button>
          </div>
          <Searchable />
        </>,
      );
      Object.defineProperty(field(), 'getClientRects', { value: () => [{}] });
      fireEvent.keyDown(document.body, { key: '/' });
      expect(document.activeElement).not.toBe(field());
    });
  });

  describe('label tooltip', () => {
    // jsdom has no layout - fake the ellipsis by giving the label span a
    // scrollWidth wider than its clientWidth (what a truncated one reports).
    const truncate = (el: HTMLElement) => {
      Object.defineProperty(el, 'scrollWidth', { configurable: true, value: 240 });
      Object.defineProperty(el, 'clientWidth', { configurable: true, value: 120 });
    };
    const LONG = 'Programa de indicação de clientes';

    function Nav({ collapsed = false, disabled = false }: { collapsed?: boolean; disabled?: boolean }) {
      return (
        <SidebarNav value="agenda" collapsible={false} collapsed={collapsed}>
          <SidebarNav.Section>
            <SidebarNav.Item value="agenda" label="Agenda" />
            <SidebarNav.Item value="referral" label={LONG} disabled={disabled} />
            <SidebarNav.Item value="finance" label="Finance">
              <SidebarNav.SubItem value="finance:sub" label="Notas fiscais e comprovantes de repasse" />
            </SidebarNav.Item>
          </SidebarNav.Section>
        </SidebarNav>
      );
    }

    it('shows the full label on hover when the ellipsis is cutting it, and hides it on leave', () => {
      render(<Nav />);
      truncate(screen.getByText(LONG));
      const btn = screen.getByRole('button', { name: LONG });
      fireEvent.mouseEnter(btn);
      expect(screen.getByRole('tooltip')).toHaveTextContent(LONG);
      fireEvent.mouseLeave(btn);
      expect(screen.queryByRole('tooltip')).toBeNull();
    });

    it('shows nothing for a label that fits, no redundant tooltip', () => {
      render(<Nav />);
      fireEvent.mouseEnter(screen.getByRole('button', { name: 'Agenda' }));
      expect(screen.queryByRole('tooltip')).toBeNull();
    });

    it('shows on keyboard focus too, hides on blur, and Esc dismisses it without moving focus', () => {
      render(<Nav />);
      truncate(screen.getByText(LONG));
      const btn = screen.getByRole('button', { name: LONG });
      act(() => btn.focus());
      expect(screen.getByRole('tooltip')).toHaveTextContent(LONG);
      fireEvent.keyDown(btn, { key: 'Escape' });
      expect(screen.queryByRole('tooltip')).toBeNull();
      expect(btn).toHaveFocus();
      act(() => btn.focus());
      act(() => btn.blur());
      expect(screen.queryByRole('tooltip')).toBeNull();
    });

    it('a truncated SubItem gets the same tooltip', () => {
      render(
        <SidebarNav value="finance:sub" collapsible={false}>
          <SidebarNav.Section>
            <SidebarNav.Item value="finance" label="Finance">
              <SidebarNav.SubItem value="finance:sub" label="Notas fiscais e comprovantes de repasse" />
            </SidebarNav.Item>
          </SidebarNav.Section>
        </SidebarNav>,
      );
      truncate(screen.getByText('Notas fiscais e comprovantes de repasse'));
      fireEvent.mouseEnter(screen.getByRole('button', { name: /Notas fiscais/ }));
      expect(screen.getByRole('tooltip')).toHaveTextContent('Notas fiscais e comprovantes de repasse');
    });

    it('a disabled item still shows its full label on hover', () => {
      render(<Nav disabled />);
      truncate(screen.getByText(LONG));
      fireEvent.mouseEnter(screen.getByRole('button', { name: LONG }));
      expect(screen.getByRole('tooltip')).toHaveTextContent(LONG);
    });

    it('on the icon-only rail keyboard focus shows the label too (it was hover-only), for every item', () => {
      render(<Nav collapsed />);
      const btn = screen.getByRole('button', { name: 'Agenda' });
      act(() => btn.focus());
      expect(screen.getByRole('tooltip')).toHaveTextContent('Agenda');
    });

    it('clicking dismisses the tooltip', () => {
      render(<Nav />);
      truncate(screen.getByText(LONG));
      const btn = screen.getByRole('button', { name: LONG });
      fireEvent.mouseEnter(btn);
      expect(screen.getByRole('tooltip')).toBeInTheDocument();
      fireEvent.click(btn);
      expect(screen.queryByRole('tooltip')).toBeNull();
    });
  });

  it('throws when a subcomponent is rendered outside <SidebarNav>', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<SidebarNav.Item value="a" label="A" />)).toThrow(/must be rendered inside <SidebarNav>/);
    spy.mockRestore();
  });
});
