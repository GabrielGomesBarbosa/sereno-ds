import * as React from 'react';
import { sx } from '../../_internal/style';

/** The label of a `Checkbox` or a `Radio`, with the description or, in its place, the error under it. */
export function ChoiceText({
  label,
  description,
  error,
  preserveHelperSpace,
}: {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  preserveHelperSpace: boolean;
}) {
  return (
    <span style={sx({ display: 'flex', flexDirection: 'column', gap: 2 })}>
      {label && <span style={sx({ fontFamily: 'var(--font-body)', fontSize: 'var(--text-base)', color: 'var(--text-primary)', lineHeight: 1.35 })}>{label}</span>}
      {(description || error || preserveHelperSpace) && (
        <span
          style={sx({
            fontFamily: 'var(--font-body)',
            fontSize: 'var(--text-xs)',
            color: error ? 'var(--interactive-error)' : 'var(--text-muted)',
            lineHeight: 1.45,
            minHeight: preserveHelperSpace ? 'calc(var(--text-xs) * 1.45)' : undefined,
          })}
        >
          {error || description}
        </span>
      )}
    </span>
  );
}
