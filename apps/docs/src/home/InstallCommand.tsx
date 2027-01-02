'use client';

import * as React from 'react';
import { Check, Copy } from 'lucide-react';
import { IconButton } from '@sereno-ds/ui';

/** The same packages the README tells to install. */
const PACKAGES = ['@sereno-ds/ui', '@sereno-ds/tokens', 'lucide-react'];
const COMMAND = `npm i ${PACKAGES.join(' ')}`;

/** The install command in sight, with one button to copy it. */
export function InstallCommand() {
  const [copied, setCopied] = React.useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(COMMAND);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* no clipboard: the text is on screen and one click selects it */
    }
  };
  return (
    <div className="hm-install">
      <span className="hm-prompt" aria-hidden="true">
        $
      </span>
      <code>
        <span>npm i</span>
        {PACKAGES.map((name) => (
          <React.Fragment key={name}>
            {' '}
            <span>{name}</span>
          </React.Fragment>
        ))}
      </code>
      <IconButton size="sm" label={copied ? 'Copied' : 'Copy install command'} onClick={copy}>
        {copied ? <Check size={16} /> : <Copy size={16} />}
      </IconButton>
    </div>
  );
}
