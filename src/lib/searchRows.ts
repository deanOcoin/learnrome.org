// how a row of search shows what it found: the words that matched marked where they stand, a long
// line cut so the match is in view, a reign or a span in the date column, and the one plain word
// that says what a row is. pieces of text, never markup (Trusted Types are on with no policy)

import { nearWord, STOPWORDS } from './fuzzy';

export interface Piece {
  text: string;
  hit: boolean;
}

/** the words a row is marked by: the query's, small words dropped when others remain, as the search drops them */
export function markWords(q: string): string[] {
  const all = q.trim().slice(0, 200).toLowerCase().replace(/’/g, "'").split(/\W+/).filter(Boolean);
  const kept = all.filter((w) => !STOPWORDS.has(w));
  // a number is a year, and a year is said in the date column, never marked in a title
  return [...new Set(kept.length ? kept : all)].filter((w) => !/^\d+$/.test(w)).slice(0, 12);
}

// a word of the text is marked when a word of the query starts it, or is a slip from it ("ceasar"
// marks Caesar, "fall" marks fell), the rules the search found it by
function marks(words: readonly string[], word: string): boolean {
  const t = word.toLowerCase();
  return words.some((w) => {
    const stem = w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
    return t.startsWith(w) || t.startsWith(stem) || (w.length >= 4 && nearWord(w, t));
  });
}

/** the text in pieces, each run of matched words its own piece */
export function marked(text: string, words: readonly string[]): Piece[] {
  if (!words.length || !text) return text ? [{ text, hit: false }] : [];
  const out: Piece[] = [];
  for (const m of text.matchAll(/[\p{L}\p{N}]+|[^\p{L}\p{N}]+/gu)) {
    const part = m[0];
    const hit = /[\p{L}\p{N}]/u.test(part[0]) && marks(words, part);
    const last = out[out.length - 1];
    // a space between two matched words stays inside the run: "Julius Caesar" is one mark
    if (last && (last.hit === hit || (!hit && /^\s+$/.test(part) && last.hit))) last.text += part;
    else out.push({ text: part, hit });
  }
  // a run's trailing space goes back to plain text
  for (let i = 0; i < out.length; i++) {
    const p = out[i];
    const trail = p.hit ? p.text.match(/\s+$/) : null;
    if (!trail) continue;
    p.text = p.text.slice(0, -trail[0].length);
    if (out[i + 1] && !out[i + 1].hit) out[i + 1].text = trail[0] + out[i + 1].text;
    else out.splice(i + 1, 0, { text: trail[0], hit: false });
  }
  return out.filter((p) => p.text);
}

export const hasHit = (pieces: readonly Piece[]): boolean => pieces.some((p) => p.hit);

/**
 * a long line cut so its first match is in view: a row shows one line or two, and a name found in
 * a headline's last words was cut off before it was reached. the cut falls between words, about
 * `lead` characters ahead of the match, and says so with an ellipsis
 */
export function around(pieces: readonly Piece[], lead = 28): Piece[] {
  const whole = pieces.map((p) => p.text).join('');
  let at = 0;
  for (const p of pieces) {
    if (p.hit) break;
    at += p.text.length;
  }
  // no match, or one near enough the start to be in view
  if (at >= whole.length || at <= lead + 12) return [...pieces];
  // from the start of a word about `lead` characters ahead of the match
  const space = whole.slice(at - lead, at).search(/\s/);
  const start = space >= 0 ? at - lead + space + 1 : at - lead;
  const out: Piece[] = [{ text: '…', hit: false }];
  let pos = 0;
  for (const p of pieces) {
    const end = pos + p.text.length;
    if (end > start) {
      const text = pos < start ? p.text.slice(start - pos) : p.text;
      const last = out[out.length - 1];
      if (last.hit === p.hit) last.text += text;
      else out.push({ text, hit: p.hit });
    }
    pos = end;
  }
  return out;
}

/** a span as the date column sets it: '753–716 BCE', '27 BCE–14 CE', '14–37 CE'; one year alone as itself */
export function compactSpan(from: number, to?: number): string {
  const one = (y: number) => (y < 0 ? `${-y} BCE` : `${y} CE`);
  if (to == null || to === from) return one(from);
  if (to < 0) return `${-from}–${-to} BCE`;
  if (from < 0) return `${-from} BCE–${to} CE`;
  return `${from}–${to} CE`;
}

/** the one word that says what a row is, by what search knows of it */
export const KIND_WORD = {
  event: 'Entry',
  essay: 'Essay',
  year: 'Year',
  ruler: 'Ruler',
  path: 'Path',
  filter: 'Filter',
  region: 'Region',
  zone: 'Region',
  polity: 'Power',
  place: 'Place',
  road: 'Road',
  route: 'Route',
  wall: 'Wall',
  site: 'Landmark',
  river: 'River',
  sea: 'Sea',
  strait: 'Strait',
  range: 'Mountains',
  desert: 'Desert',
} as const;
