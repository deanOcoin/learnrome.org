// how the app talks about a horizon zone in a small space: when word of it came, its "how" note
// cut short at a sentence end, and its sources in a line. shared by the globe's card and search,
// so the two always say it the same way

import { formatYear } from '../types';
import { splitSentences } from './sentences';

export const STORY_START = -1000;

/** when word of a zone reached the Mediterranean, as the card and search say it. no full stop */
export function heardOf(knownFrom: number | null): string {
  // always "by about": a zone's date is the first surviving report, not the day news arrived
  if (knownFrom == null) return 'No firm report of it survives from the ancient Mediterranean';
  if (knownFrom <= STORY_START) return 'Known from the start of this story';
  return `Heard of by about ${formatYear(knownFrom)}`;
}

const MAX_WORDS = 70;
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

/** a zone's "how" note cut at a sentence end: its first sentence, and the second too when the two
 *  together are at most 70 words (`sentences` 1 keeps only the first) */
export function howShort(how: string, sentences: 1 | 2 = 2): string {
  const s = splitSentences(how);
  if (!s.length) return '';
  if (sentences === 2 && s.length > 1) {
    const two = `${s[0]} ${s[1]}`;
    if (words(two) <= MAX_WORDS) return two;
  }
  return s[0];
}

const MAX_SOURCE = 100;
const OTHERS = '; and others';

/** a source list for a small card: whole when at most 100 characters, otherwise its leading
 *  citations (split on "; ") that fit in 100, at least the first, then "; and others" */
export function sourceShort(source: string): string {
  if (source.length <= MAX_SOURCE) return source;
  const parts = source.split('; ');
  // one long citation is cut nowhere: there are no others to speak of
  if (parts.length === 1) return source;
  let line = parts[0];
  // the line with its "and others" stays within the hundred wherever the first citation allows
  for (const p of parts.slice(1)) {
    const next = `${line}; ${p}`;
    if (next.length + OTHERS.length > MAX_SOURCE) break;
    line = next;
  }
  return line + OTHERS;
}

/** the same text with its first letter in upper case ("the Sinus Persicus" heads a card as "The Sinus Persicus") */
export function capFirst(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
