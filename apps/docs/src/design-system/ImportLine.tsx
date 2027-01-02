'use client';

import * as React from 'react';
import { Check, Copy } from 'lucide-react';
import { IconButton } from '@sereno-ds/ui';
import { highlight } from './highlight';

/** The line a developer writes first, under the component's name, ready to copy. */
export function ImportLine({ name }: { name: string }) {
  const [copied, setCopied] = React.useState(false);
  const line = `import { ${name} } from '@sereno-ds/ui';`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(line);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="ds-import">
      <code>{highlight(line)}</code>
      <IconButton variant="ghost" size="sm" label={copied ? 'Copied' : 'Copy the import line'} onClick={copy}>
        {copied ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={2} />}
      </IconButton>
    </div>
  );
}
