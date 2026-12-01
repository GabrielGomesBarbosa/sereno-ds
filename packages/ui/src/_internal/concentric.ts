/**
 * The radius of a box that sits inside a rounded one, inset by `inset` (the border plus the padding): the outer radius minus the inset, never below 0.
 * With it the gap between the two curves is the same all round. A fixed radius token for the inner box looks right only while the outer radius and the
 * inset happen to differ by that much (a pixel off at the Sereno look) and drifts as `--radius-factor` grows (#224): at Full a list is 30px round and
 * its rows, at 18px, no longer follow its curve.
 */
export const concentric = (inset: string, outer = 'var(--radius-md)'): string => `max(0px, calc(${outer} - ${inset}))`;

/** The inset of a row inside a list surface (`menuSurfaceStyle`, `Menu`): the hairline of its border and the padding of its scrolling area. */
export const LIST_INSET = 'calc(var(--border-width-hairline) + var(--space-1))';
