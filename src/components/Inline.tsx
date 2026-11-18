// the corpus marks Latin and titles with *asterisks*; this sets them in italics and leaves
// everything else as plain text (no HTML ever comes from the data)

import { Fragment } from 'react';

const EMPHASIS = /(?<![*\w])\*([^*\n]+)\*(?![*\w])/g;

export default function Inline({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(EMPHASIS)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(<em key={m.index}>{m[1]}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <Fragment>{out}</Fragment>;
}

/** the same text with the markers dropped, for places that can't hold markup */
export function plain(text: string): string {
  return text.replace(EMPHASIS, '$1');
}
