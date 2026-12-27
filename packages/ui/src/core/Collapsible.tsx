'use client';

import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { onlyChild } from '../_internal/slot';

export interface CollapsibleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Controlled state. */
  open?: boolean;
  /** Open on the first render, when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger cannot be pressed: the content stays as it is. */
  disabled?: boolean;
  children?: React.ReactNode;
}

export interface CollapsibleTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Wraps the button in a heading of this level, so the section shows in the page outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Where the chevron goes. */
  chevron?: 'start' | 'end' | 'none';
  /** Uses the child, a `Button` or an `IconButton`, as the trigger instead of drawing one. It keeps its own look: no chevron is added. */
  asChild?: boolean;
  children?: React.ReactNode;
}

/** Attributes go to the element around the content, inside the animated clip. */
export type CollapsibleContentProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'hidden'>;

interface CollapsibleContextValue {
  open: boolean;
  toggle: () => void;
  disabled: boolean;
  contentId: string;
}

const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(null);

function useCollapsibleContext(component: string): CollapsibleContextValue {
  const ctx = React.useContext(CollapsibleContext);
  if (!ctx) throw new Error(`<Collapsible.${component}> must be rendered inside <Collapsible>.`);
  return ctx;
}

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(' ');

/** One block that opens and closes. It draws no surface of its own: put it inside a `Card`, a form section, anything. */
function CollapsibleRoot({ open, defaultOpen = false, onOpenChange, disabled = false, className, children, ...rest }: CollapsibleProps) {
  const [inner, setInner] = React.useState(defaultOpen);
  const isOpen = open ?? inner;
  const contentId = React.useId();

  const ctx = React.useMemo<CollapsibleContextValue>(
    () => ({
      open: isOpen,
      disabled,
      contentId,
      toggle: () => {
        if (open === undefined) setInner(!isOpen);
        onOpenChange?.(!isOpen);
      },
    }),
    [isOpen, open, onOpenChange, disabled, contentId],
  );

  return (
    <CollapsibleContext.Provider value={ctx}>
      <div {...rest} className={cx('sereno-collapsible', className)} data-open={isOpen || undefined}>
        {children}
      </div>
    </CollapsibleContext.Provider>
  );
}

function Trigger({ headingLevel, chevron = 'end', asChild = false, className, children, onClick, disabled: ownDisabled, ...rest }: CollapsibleTriggerProps) {
  const { open, toggle, disabled, contentId } = useCollapsibleContext('Trigger');
  const arrow = <ChevronDown className="sereno-collapsible-chevron" aria-hidden="true" />;

  const press = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (!e.defaultPrevented) toggle();
  };

  let button: React.ReactElement;
  if (asChild) {
    const child = onlyChild(children) as React.ReactElement<React.ButtonHTMLAttributes<HTMLButtonElement>>;
    button = React.cloneElement(child, {
      ...rest,
      // A plain `<button>` inside a form would submit it on opening.
      type: child.props.type ?? rest.type ?? 'button',
      className: cx(child.props.className, className) || undefined,
      'aria-expanded': open,
      'aria-controls': contentId,
      disabled: disabled || ownDisabled || child.props.disabled,
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
        child.props.onClick?.(e);
        press(e);
      },
    });
  } else {
    button = (
      <button
        type="button"
        {...rest}
        className={cx('sereno-collapsible-trigger', className)}
        aria-expanded={open}
        aria-controls={contentId}
        data-chevron={chevron}
        disabled={disabled || ownDisabled}
        onClick={press}
      >
        {chevron === 'start' && arrow}
        <span className="sereno-collapsible-label">{children}</span>
        {chevron === 'end' && arrow}
      </button>
    );
  }

  if (!headingLevel) return button;
  const Heading = `h${headingLevel}` as const;
  return <Heading className="sereno-collapsible-heading">{button}</Heading>;
}

// Closed content stays mounted (a form keeps what was typed). `styles.css` hides it, and the focus trap of `Dialog` and
// `Drawer` skips it by `data-sereno-collapsed`.
function Content({ className, children, ...rest }: CollapsibleContentProps) {
  const { open, contentId } = useCollapsibleContext('Content');
  return (
    <div id={contentId} className="sereno-collapse" data-sereno-collapsed={open ? undefined : ''}>
      <div className="sereno-collapse-clip">
        <div {...rest} className={cx('sereno-collapse-body', className)}>
          {children}
        </div>
      </div>
    </div>
  );
}

export const Collapsible = Object.assign(CollapsibleRoot, { Trigger, Content });
