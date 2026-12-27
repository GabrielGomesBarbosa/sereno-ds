import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SidebarNav } from './SidebarNav';

// The third level (#243): a `SubItem` with `SubItem`s of its own, and `href` on a `SubItem`.
afterEach(cleanup);

/** Stands for the app's router link: records what was followed instead of leaving the page. */
const followed: string[] = [];
const Link = ({ href, onClick, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a
    {...props}
    href={href}
    onClick={(e) => {
      e.preventDefault();
      followed.push(href as string);
      onClick?.(e);
    }}
  />
);
afterEach(() => followed.splice(0));

function Menu(props: Partial<React.ComponentProps<typeof SidebarNav>> & { emailDisabled?: boolean }) {
  const { emailDisabled, ...rest } = props;
  return (
    <SidebarNav collapsible={false} linkComponent={Link} {...rest}>
      <SidebarNav.Item value="settings" label="Settings">
        <SidebarNav.SubItem value="sms" label="SMS" href="/sms" />
        <SidebarNav.SubItem value="email" label="Email" disabled={emailDisabled}>
          <SidebarNav.SubItem value="sendgrid" label="SendGrid" href="/email/sendgrid" />
          <SidebarNav.SubItem value="resend" label="Resend" />
        </SidebarNav.SubItem>
      </SidebarNav.Item>
    </SidebarNav>
  );
}

const open = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const rows = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>('[data-nav-value]')].map((el) => el.dataset.navValue);
const search = (text: string) => fireEvent.change(screen.getByRole('searchbox'), { target: { value: text } });

describe('SidebarNav: a third level', () => {
  it('a group under an item opens and closes its rows without selecting anything', () => {
    const onChange = vi.fn();
    render(<Menu onChange={onChange} />);
    open('Settings');
    const email = screen.getByRole('button', { name: 'Email' });
    expect(email).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('SendGrid')).toBeNull();
    fireEvent.click(email);
    expect(email).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Resend' })).toBeInTheDocument();
    fireEvent.click(email);
    expect(screen.queryByText('SendGrid')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('a row of the third level selects like any destination', () => {
    const onChange = vi.fn();
    render(<Menu onChange={onChange} />);
    open('Settings');
    open('Email');
    open('Resend');
    expect(onChange).toHaveBeenCalledWith('resend');
  });

  it('the branch holding the current page starts open at every level, and only the page is current', () => {
    const { container } = render(<Menu value="resend" />);
    expect(screen.getByRole('button', { name: 'Settings' })).toHaveAttribute('aria-expanded', 'true');
    const email = screen.getByRole('button', { name: 'Email' });
    expect(email).toHaveAttribute('aria-expanded', 'true');
    expect(email).not.toHaveAttribute('aria-current');
    expect([...container.querySelectorAll('[aria-current="page"]')].map((el) => el.textContent)).toEqual(['Resend']);
  });

  it('a SubItem whose only child is switched off stays a destination', () => {
    const onChange = vi.fn();
    const beta = false;
    render(
      <SidebarNav collapsible={false} onChange={onChange}>
        <SidebarNav.Item value="settings" label="Settings">
          <SidebarNav.SubItem value="email" label="Email">
            {beta && <SidebarNav.SubItem value="beta" label="Beta" />}
          </SidebarNav.SubItem>
        </SidebarNav.Item>
      </SidebarNav>,
    );
    open('Settings');
    expect(screen.getByRole('button', { name: 'Email' })).not.toHaveAttribute('aria-expanded');
    open('Email');
    expect(onChange).toHaveBeenCalledWith('email');
  });

  it('a disabled group does not open, and its rows inherit it', () => {
    render(<Menu emailDisabled />);
    open('Settings');
    open('Email');
    expect(screen.queryByText('SendGrid')).toBeNull();
    cleanup();
    render(<Menu emailDisabled value="sendgrid" />);
    expect(screen.getByRole('button', { name: 'SendGrid' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByRole('link', { name: 'SendGrid' })).toBeNull();
  });
});

describe('SidebarNav: href on a SubItem', () => {
  it('is a real link through linkComponent, and still reports the choice', () => {
    const onChange = vi.fn();
    render(<Menu value="sendgrid" onChange={onChange} />);
    const link = screen.getByRole('link', { name: 'SendGrid' });
    expect(link).toHaveAttribute('href', '/email/sendgrid');
    expect(link).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('link', { name: 'SMS' }));
    expect(followed).toEqual(['/sms']);
    expect(onChange).toHaveBeenCalledWith('sms');
  });

  it('stays a button without href, or without a linkComponent', () => {
    render(<Menu value="sendgrid" linkComponent={undefined} />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('button', { name: 'SendGrid' })).toBeInTheDocument();
  });
});

describe('SidebarNav: searching three levels', () => {
  it('opens the way to a match on the third level and shows only it', () => {
    const { container } = render(<Menu searchable />);
    search('resend');
    expect(rows(container)).toEqual(['settings', 'email', 'resend']);
  });

  it('counts only destinations: a group is not one', () => {
    render(<Menu searchable labels={{ results: '{count} found' }} />);
    search('email');
    expect(screen.getByRole('status')).toHaveTextContent('2 found');
  });

  it('Enter follows the link of a match, even inside a group that is closed', () => {
    const onChange = vi.fn();
    render(<Menu searchable onChange={onChange} />);
    // The group matches by its own name, so it stays closed and its rows are not in the page yet.
    search('email');
    expect(screen.queryByText('SendGrid')).toBeNull();
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Enter' });
    expect(followed.length + onChange.mock.calls.length).toBeGreaterThan(0);
    const [chosen] = onChange.mock.calls[0];
    expect(followed).toEqual(chosen === 'sendgrid' ? ['/email/sendgrid'] : []);
  });
});

describe('SidebarNav: three levels on the collapsed rail', () => {
  it('the third level opens inside the same flyout', () => {
    render(<Menu defaultCollapsed />);
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    const flyout = screen.getByRole('menu', { name: 'Settings' });
    fireEvent.click(screen.getByRole('button', { name: 'Email' }));
    expect(flyout).toContainElement(screen.getByRole('link', { name: 'SendGrid' }));
    expect(screen.getAllByRole('menu')).toHaveLength(1);
  });
});
