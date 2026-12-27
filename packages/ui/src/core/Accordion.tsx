'use client';

import * as React from 'react';
import { Collapsible } from './Collapsible';

export type AccordionVariant = 'contained' | 'separated' | 'divided';
export type AccordionSize = 'sm' | 'md' | 'lg';

export interface AccordionBaseProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** How the sections are framed: one surface, one card each, or lines only. */
  variant?: AccordionVariant;
  size?: AccordionSize;
  /** Level of the heading around each header button, to fit the page outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  children?: React.ReactNode;
}

export type AccordionProps = AccordionBaseProps &
  (
    | {
        /** Several sections can be open at once. `value` and `onChange` are then lists. */
        multiple?: false;
        /** The open section, controlled. `null`: all closed. */
        value?: string | null;
        /** The open section on the first render, when uncontrolled. */
        defaultValue?: string | null;
        onChange?: (value: string | null) => void;
      }
    | {
        multiple: true;
        value?: string[];
        defaultValue?: string[];
        onChange?: (value: string[]) => void;
      }
  );

export interface AccordionItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** This section's identity: compared against the root `value`. */
  value: string;
  title: React.ReactNode;
  /** A second line under the title. */
  description?: React.ReactNode;
  /** Leading icon. */
  icon?: React.ReactNode;
  /** Trailing content beside the chevron: a badge, a count, a price. Nothing clickable: it is inside the header button. */
  meta?: React.ReactNode;
  disabled?: boolean;
  children?: React.ReactNode;
}

interface AccordionContextValue {
  openValues: readonly string[];
  toggle: (value: string) => void;
  headingLevel: 2 | 3 | 4 | 5 | 6;
  rootId: string;
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);

function useAccordionContext(component: string): AccordionContextValue {
  const ctx = React.useContext(AccordionContext);
  if (!ctx) throw new Error(`<Accordion.${component}> must be rendered inside <Accordion>.`);
  return ctx;
}

const toList = (v: string | string[] | null | undefined): string[] => (v == null ? [] : Array.isArray(v) ? v : [v]);

/** A list of sections that open and close, built on `Collapsible`. One open at a time unless `multiple`. */
function AccordionRoot(props: AccordionProps) {
  const {
    multiple = false,
    value,
    defaultValue,
    onChange,
    variant = 'contained',
    size = 'md',
    headingLevel = 3,
    className,
    onKeyDown,
    children,
    ...rest
  } = props;
  const [inner, setInner] = React.useState<string[]>(() => toList(defaultValue));
  const rootId = React.useId();

  const ctx = React.useMemo<AccordionContextValue>(() => {
    const open = value === undefined ? inner : toList(value);
    return {
      openValues: open,
      headingLevel,
      rootId,
      toggle: (item) => {
        const isOpen = open.includes(item);
        const next = multiple ? (isOpen ? open.filter((v) => v !== item) : [...open, item]) : isOpen ? [] : [item];
        if (value === undefined) setInner(next);
        // The union of the two callback types cannot be narrowed from the destructured `multiple`.
        (onChange as ((v: string | string[] | null) => void) | undefined)?.(multiple ? next : (next[0] ?? null));
      },
    };
  }, [value, inner, multiple, onChange, headingLevel, rootId]);

  // Up / Down / Home / End move between the headers of this accordion (WAI-ARIA). A nested one answers for its own.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
    const headers = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(`[data-accordion="${rootId}"]:not(:disabled)`));
    const current = headers.indexOf(e.target as HTMLButtonElement);
    if (current < 0) return;
    e.preventDefault();
    const count = headers.length;
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? count - 1 : (current + (e.key === 'ArrowDown' ? 1 : -1) + count) % count;
    headers[next].focus();
  };

  return (
    <AccordionContext.Provider value={ctx}>
      <div
        {...rest}
        className={['sereno-accordion', className].filter(Boolean).join(' ')}
        data-variant={variant}
        data-size={size}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

function Item({ value, title, description, icon, meta, disabled = false, className, children, ...rest }: AccordionItemProps) {
  const { openValues, toggle, headingLevel, rootId } = useAccordionContext('Item');
  const id = React.useId();
  const titleId = `${id}title`;
  const metaId = `${id}meta`;
  const descriptionId = `${id}description`;
  const hasMeta = meta != null && meta !== false;

  return (
    <Collapsible
      {...rest}
      className={['sereno-accordion-item', className].filter(Boolean).join(' ')}
      open={openValues.includes(value)}
      onOpenChange={() => toggle(value)}
      disabled={disabled}
    >
      <Collapsible.Trigger
        headingLevel={headingLevel}
        className="sereno-accordion-trigger"
        data-accordion={rootId}
        aria-labelledby={hasMeta ? `${titleId} ${metaId}` : titleId}
        aria-describedby={description ? descriptionId : undefined}
      >
        {icon && (
          <span className="sereno-accordion-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="sereno-accordion-text">
          <span id={titleId} className="sereno-accordion-title">
            {title}
          </span>
          {description && (
            <span id={descriptionId} className="sereno-accordion-description">
              {description}
            </span>
          )}
        </span>
        {hasMeta && (
          <span id={metaId} className="sereno-accordion-meta">
            {meta}
          </span>
        )}
      </Collapsible.Trigger>
      <Collapsible.Content className="sereno-accordion-content" role="region" aria-labelledby={titleId}>
        {children}
      </Collapsible.Content>
    </Collapsible>
  );
}

export const Accordion = Object.assign(AccordionRoot, { Item });
