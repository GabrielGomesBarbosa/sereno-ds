'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { sx } from '../_internal/style';
import { useOverlayLayer } from '../_internal/overlayLayer';
import {
  DialogBody,
  DialogContext,
  DialogFooter,
  DialogHeader,
  type DialogBodyProps,
  type DialogContextValue,
  type DialogFooterProps,
  type DialogHeaderProps,
} from './Dialog';

/**
 * A panel that slides in from the side - a **compound component**, built like `Dialog` (`Drawer.Header`, `Drawer.Body`, `Drawer.Footer`, `Drawer.Close`).
 * Portalled to `<body>` and fixed to the viewport. On a phone (560px and under) it becomes a **bottom sheet**, so it stays within reach of a thumb.
 *
 * ```tsx
 * <Drawer open={open} onClose={close}>
 *   <Drawer.Header title="Customize"><Drawer.Close /></Drawer.Header>
 *   <Drawer.Body>…</Drawer.Body>
 *   <Drawer.Footer><Button onClick={close}>Done</Button></Drawer.Footer>
 * </Drawer>
 * ```
 *
 * **Modal** (the default) is the contract of `Dialog`: a scrim, the page scroll locked, Tab kept inside, `aria-modal`. **`modal={false}`** is for a
 * panel you change a setting in while you look at the page behind it: no scrim, no scroll lock, no focus trap, and the page stays clickable and
 * scrollable. A non-modal drawer sits over the edge of the page (it does not move the page's content aside), and Escape closes it only while the
 * focus is inside it. Host needs the `sereno-fade-in` keyframes and the `.sereno-drawer*` rules of `styles.css`.
 */
export interface DrawerProps extends React.HTMLAttributes<HTMLDivElement> {
  open?: boolean;
  onClose?: () => void;
  /** The edge it slides in from on a screen wider than a phone. On a phone it is always a bottom sheet. */
  side?: 'right' | 'left';
  /** Panel width: 320 / 400 / 480 / 640 / 800 px, never wider than the screen. */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  /**
   * `true` (default): a scrim, the page scroll locked, focus kept inside. `false`: none of those, the page behind stays usable, and Escape
   * only closes it while the focus is inside it.
   */
  modal?: boolean;
  /** When `false`, a scrim click and `Escape` no longer close it - only `Drawer.Close`, a footer action, or `open={false}` do. Defaults to `true`. */
  dismissible?: boolean;
  /** Hairline rules between header / body / footer. The body scrolls on its own. */
  dividers?: boolean;
  /** Explicit pixel width - overrides `size`. */
  width?: number;
  children?: React.ReactNode;
}

export type DrawerHeaderProps = DialogHeaderProps;
export type DrawerBodyProps = DialogBodyProps;
export type DrawerFooterProps = DialogFooterProps;

const SIZE_W = { sm: 320, md: 400, lg: 480, xl: 640, xxl: 800 } as const;

/** A part of the panel, with the error of a part rendered outside a `Drawer` worded for the Drawer. */
function part<P extends object>(name: string, Part: React.ComponentType<P>) {
  function DrawerPart(props: P) {
    if (!React.useContext(DialogContext)) throw new Error(`<Drawer.${name}> must be rendered inside <Drawer>.`);
    return <Part {...props} />;
  }
  DrawerPart.displayName = `Drawer.${name}`;
  return DrawerPart;
}
const Header = part('Header', DialogHeader);
const Body = part('Body', DialogBody);
const Footer = part('Footer', DialogFooter);

/**
 * The ✕. Not `Dialog.Close`: its size is in the stylesheet, so that on a phone, and on any touch screen, it is the 44px tap target and not
 * the 34px a mouse is happy with (`.sereno-drawer-close`).
 */
const Close = part('Close', function DrawerClose() {
  const { onClose } = React.useContext(DialogContext)!;
  return (
    <button
      type="button"
      className="sereno-dialog-close sereno-drawer-close"
      aria-label="Fechar"
      onClick={onClose}
      style={sx({ flex: '0 0 auto', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: 'none', borderRadius: 'var(--radius-md)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer' })}
    >
      <X size={18} strokeWidth={2} />
    </button>
  );
});
// `Drawer.Header` puts it in the row beside the title, as `Dialog.Header` does with `Dialog.Close`.
(Close as { dialogCloseSlot?: boolean }).dialogCloseSlot = true;

function DrawerRoot({ open = true, children, onClose, side = 'right', size = 'md', modal = true, dismissible = true, dividers = false, width, style, className, ...rest }: DrawerProps) {
  const rid = React.useId();
  const titleId = `${rid}-title`;

  // Portal target is client-only.
  const [mounted, setMounted] = React.useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- portal target is client-only
  React.useEffect(() => setMounted(true), []);

  const panelRef = React.useRef<HTMLDivElement>(null);
  useOverlayLayer({ open, mounted, panelRef, onClose, dismissible, modal });

  if (!open || !mounted) return null;

  // Body/Footer padding depends on whether a Header/Footer is actually present - read straight off the children, as `Dialog` does.
  const items = React.Children.toArray(children);
  const hasHeader = items.some((c) => React.isValidElement(c) && c.type === Header);
  const hasFooter = items.some((c) => React.isValidElement(c) && c.type === Footer);
  const ctx: DialogContextValue = { titleId, onClose, full: false, grow: true, dividers, hasHeader, hasFooter };

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal={modal ? 'true' : 'false'}
      aria-labelledby={hasHeader ? titleId : undefined}
      tabIndex={-1}
      data-side={side}
      data-modal={modal}
      {...rest}
      // A caller's class is added to the panel's own, never in its place (the layout is in `.sereno-drawer`).
      className={['sereno-drawer', className].filter(Boolean).join(' ')}
      style={sx({ '--sd-w': `${width ?? SIZE_W[size]}px`, ...style })}
    >
      {/* the grabber of the phone's bottom sheet; the stylesheet hides it everywhere else */}
      <span aria-hidden className="sereno-drawer-grabber" />
      <DialogContext.Provider value={ctx}>{children}</DialogContext.Provider>
    </div>
  );

  return createPortal(
    modal ? (
      <>
        <div aria-hidden className="sereno-drawer-scrim" onClick={dismissible ? onClose : undefined} />
        {panel}
      </>
    ) : (
      panel
    ),
    document.body,
  );
}

export const Drawer = Object.assign(DrawerRoot, { Header, Body, Footer, Close });
