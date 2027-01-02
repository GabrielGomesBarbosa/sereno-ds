import * as React from 'react';

/**
 * Colours for the TSX of the examples. It is decoration only (the text is the same as the source, character by character), so a small pattern does:
 * no highlighter dependency for a few dozen short snippets.
 */
/** One group per kind, in this order. */
const KINDS = ['comment', 'string', 'tag', 'keyword', 'attr', 'number'];
const TOKEN =
  /(\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(<\/?[A-Za-z][\w.]*|<\/?>|\/>)|(\b(?:import|from|export|default|const|let|function|return|if|else|new|async|await|true|false|null|undefined|type|interface)\b)|(\b[A-Za-z][\w-]*(?==[{"']))|(\b\d+(?:\.\d+)?\b)/g;

export function highlight(code: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    const kind = KINDS[match.slice(1).findIndex((text) => text !== undefined)];
    if (match.index > last) out.push(code.slice(last, match.index));
    out.push(
      <span key={match.index} className={`tk-${kind}`}>
        {match[0]}
      </span>,
    );
    last = match.index + match[0].length;
  }
  out.push(code.slice(last));
  return out;
}
