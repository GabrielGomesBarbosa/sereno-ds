import { fireEvent, render, screen } from '@testing-library/react';
import type * as React from 'react';
import { describe, expect, it } from 'vitest';
import { Button } from './Button';
import { Collapsible } from './Collapsible';
import { IconButton } from './IconButton';

describe('Button and IconButton asChild (#249)', () => {
  it('draws the link as the button and keeps it a link', () => {
    render(
      <Button asChild size="lg" iconRight={<span data-testid="arrow" />}>
        <a href="/design-system" className="mine" style={{ margin: 4 }}>
          Open
        </a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Open' });
    expect(screen.queryByRole('button')).toBeNull();
    expect(link.getAttribute('href')).toBe('/design-system');
    expect(link.className).toBe('mine sereno-btn sereno-ripple');
    expect(link.style.margin).toBe('4px');
    expect(link.style.boxSizing).toBe('border-box');
    expect(link.hasAttribute('type')).toBe(false);
    expect(link.querySelector('[data-testid="arrow"]')).not.toBeNull();
  });

  // What a child written in a Next server component can look like on the client.
  const lazy = (element: React.ReactElement) => ({ $$typeof: Symbol.for('react.lazy'), _payload: element, _init: (p: unknown) => p }) as unknown as React.ReactElement;

  it('takes a child that arrives as a lazy node', () => {
    render(
      <>
        <Button asChild>{lazy(<a href="/a">Button</a>)}</Button>
        <IconButton asChild label="Icon">
          {lazy(<a href="/b">x</a>)}
        </IconButton>
        <Collapsible>
          <Collapsible.Trigger asChild>{lazy(<button>Trigger</button>)}</Collapsible.Trigger>
        </Collapsible>
      </>,
    );
    expect(screen.getByRole('link', { name: 'Button' }).getAttribute('href')).toBe('/a');
    expect(screen.getByRole('link', { name: 'Icon' }).getAttribute('href')).toBe('/b');
    expect(screen.getByRole('button', { name: 'Trigger' }).getAttribute('aria-expanded')).toBe('false');
  });

  it('calls the handlers of both', () => {
    const calls: string[] = [];
    render(
      <Button asChild onClick={() => calls.push('button')}>
        <a
          href="#here"
          onClick={(e) => {
            e.preventDefault();
            calls.push('link');
          }}
        >
          Go
        </a>
      </Button>,
    );
    fireEvent.click(screen.getByRole('link'));
    expect(calls).toEqual(['link', 'button']);
  });

  it('is a real disabled button when it cannot be followed', () => {
    const view = render(
      <Button asChild disabled>
        <a href="/x">Go</a>
      </Button>,
    );
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Go' }).disabled).toBe(true);
    expect(screen.queryByRole('link')).toBeNull();
    view.rerender(
      <Button asChild loading>
        <a href="/x">Go</a>
      </Button>,
    );
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Go' }).disabled).toBe(true);
  });

  it('names an icon link with the label', () => {
    render(
      <IconButton asChild label="GitHub repository">
        <a href="https://example.com">
          <svg aria-hidden="true" />
        </a>
      </IconButton>,
    );
    const link = screen.getByRole('link', { name: 'GitHub repository' });
    expect(link.getAttribute('title')).toBe('GitHub repository');
    expect(link.querySelector('svg')).not.toBeNull();
  });
});
