import * as React from 'react';

type SlotProps = Record<string, unknown> & { className?: string; style?: React.CSSProperties; children?: React.ReactNode };

type LazyNode = { $$typeof?: symbol; _payload?: unknown; _init?: (payload: unknown) => React.ReactNode };

/**
 * A child written in a React Server Component can reach the client as a lazy node, which is not yet an element. React 19's
 * `Children` opens it, React 18's throws on it, so it is opened here, the way React does (a pending one suspends).
 */
function opened(node: React.ReactNode): React.ReactNode {
  const lazy = node as unknown as LazyNode | null | undefined;
  return lazy?.$$typeof === Symbol.for('react.lazy') && lazy._init ? opened(lazy._init(lazy._payload)) : node;
}

/** The single element of an `asChild`. */
export function onlyChild(children: React.ReactNode) {
  const [child, ...others] = React.Children.toArray(opened(children));
  if (others.length || !React.isValidElement<{ children?: React.ReactNode }>(child)) throw new Error('`asChild` needs exactly one element as its child.');
  return child;
}

/**
 * `asChild`: puts a component's look, attributes and handlers on its single child (a router's link, an `<a>`), with
 * `content` inside it. The child's own props win, except that both class names, both styles and both handlers apply.
 */
export function slot(child: React.ReactElement, props: object, content: React.ReactNode) {
  const own = child.props as SlotProps;
  const given = props as SlotProps;
  const merged: SlotProps = { ...given, ...own };
  for (const key of Object.keys(given)) {
    const mine = given[key];
    if (!/^on[A-Z]/.test(key) || typeof mine !== 'function') continue;
    const theirs = own[key];
    merged[key] =
      typeof theirs === 'function'
        ? (event: unknown) => {
            theirs(event);
            mine(event);
          }
        : mine;
  }
  merged.className = [own.className, given.className].filter(Boolean).join(' ') || undefined;
  merged.style = { ...given.style, ...own.style };
  return React.cloneElement(child, merged, content);
}
