/**
 * The radius of a box that sits inside a rounded one, inset by `inset` (the border plus the padding): the outer radius minus the inset, never below 0.
 * With it the gap between the two curves is the same all round. A fixed radius token for the inner box looks right only while the outer radius and the
 * inset happen to differ by that much (a pixel off at the Sereno look) and drifts as `--radius-factor` grows (#224): at Full a list is 30px round and
 * its rows, at 18px, no longer follow its curve.
 */
export const concentric = (inset: string, outer = 'var(--radius-md)'): string => `max(0px, calc(${outer} - ${inset}))`;

/** The inset of a row inside a list surface (`menuSurfaceStyle`, `Menu`): the hairline of its border and the padding of its scrolling area. */
export const LIST_INSET = 'calc(var(--border-width-hairline) + var(--space-1))';

/**
 * Half the height of a row: its vertical padding plus half of its line. `font` is the font size of the row (`1em` is the one of the element the value
 * is used on, which is the row or the list that holds it), `line` its line height as a multiple of that, and `minHalf` the half of a minimum height
 * the row may have. A row is never rounder than a pill, which is this: past it the browser clips the radius and the row stops following the list.
 */
export const rowHalfHeight = (padY: string, font = '1em', line = 'var(--leading-normal)', minHalf?: string): string => {
  const half = `calc(${padY} + ${font} * ${line} / 2)`;
  return minHalf ? `max(${minHalf}, ${half})` : half;
};

/**
 * The radius of a list surface that has rows inside it (#224): the radius token, but no more than a row can follow, that is half a row plus the inset.
 * At Full (30px) a row is a pill of about 19px, and a 30px list around it leaves the ends of the row close to the curve at the corners and far from it on
 * the sides. With the cap the list is as round as its rows allow (about 24px) and the rows are pills with the same gap all round. Below that nothing
 * changes: `min()` keeps the token, so the Sereno look and every smaller radius are the same pixels as before.
 */
export const listRadius = (rowHalf: string, outer = 'var(--radius-md)'): string => `min(${outer}, calc(${rowHalf} + ${LIST_INSET}))`;

/**
 * The radius of a row inside a list (`Select`, `Autocomplete`, `Menu`): the radius of the list, which is the one of the field it opens from, so the highlighted row
 * reads as the same shape as the surfaces around it; but never more than half the row, which is a pill (past it the browser clips the radius). Where the cap
 * applies, `listRadius` has stopped at half a row plus the inset, so the row is then exactly concentric with the list.
 */
export const rowRadius = (rowHalf: string, outer = 'var(--radius-md)'): string => `min(${outer}, ${rowHalf})`;
