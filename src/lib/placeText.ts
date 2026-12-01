// the words of the reader's place links: which names in a text are places, which of them link,
// and the emphasis no link may sit in. no imports but types, so the corpus build can run the very
// code the reader runs (scripts/build-corpus.mjs, through cityLinks.ts)

import type { RegionId } from '../types';

export interface Place {
  /** the name as the text says it */
  name: string;
  /** where the globe turns, [lon, lat] */
  at: [number, number];
  region?: RegionId;
}

/** what a body of text links to: the candidates, the ones already linked (the first mention
 * wins, across the headline and every paragraph), and what a click does */
export interface PlaceLinks {
  list: Place[];
  seen: Set<string>;
  onPick: (place: Place, from: HTMLElement) => void;
}

/** a piece of text, or a place it names */
export type PlacePiece = string | { text: string; place: Place };

/** at most this many links in one event's headline and body together: more is clutter */
export const MAX_PLACE_LINKS = 6;

// longer names that hold a shorter one and mean somewhere else: Asia Minor is all of Anatolia,
// not the province of Asia, and New Carthage is in Spain. matched before the short name and
// left as text, unless the event names the longer place itself
export const NOT_THESE = ['Asia Minor', 'Cisalpine Gaul', 'Transalpine Gaul', 'New Carthage', 'New Rome'];

// the corpus marks Latin and titles with *asterisks*. the character before the opening asterisk
// (not another asterisk, not part of a word) is matched and kept, where a lookbehind would only
// look: Safari before 16.4 cannot compile a lookbehind, and this pattern is made as the page
// starts, so there the page never got past its loading screen. it finds the same spans: a span
// ends on an asterisk, which the next can't follow
const EMPHASIS = /(^|[^*\w])\*([^*\n]+)\*(?![*\w])/g;

/**
 * the stretches of a text outside its *emphasis*, with where each starts, empty ones left out.
 * what lies between two of them (or before the first, or after the last) is one emphasis, its
 * asterisks and all: two can't touch, since the second needs a character before it
 */
export function plainRuns(text: string): { text: string; at: number }[] {
  const out: { text: string; at: number }[] = [];
  let last = 0;
  for (const m of text.matchAll(EMPHASIS)) {
    // where the asterisk is, past the character before it
    const at = m.index + m[1].length;
    if (at > last) out.push({ text: text.slice(last, at), at: last });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), at: last });
  return out;
}

/** the same text with the markers dropped, for places that can't hold markup */
export function plain(text: string): string {
  return text.replace(EMPHASIS, '$1$2');
}

const sameQuote = (s: string) => s.replace(/’/g, "'");
// one region can go by two names (Sicilia, Sicily): either counts as its mention
const keyOf = (p: Place) => p.region ?? `@${p.name}`;

const matchers = new WeakMap<readonly Place[], { re: RegExp; byName: Map<string, Place> } | null>();

// a letter or a digit last, which a name must not come straight after
const IN_WORD = /[\p{L}\p{N}]$/u;

/**
 * every match of a global unicode pattern that does not start inside a word, in order, none
 * overlapping. the pattern says what may follow a name; what comes before it is checked here
 * and not by a lookbehind in the pattern, which Safari before 16.4 cannot compile: the reader
 * builds its pattern as the page starts, and there the page stopped at its loading screen
 */
export function wholeWords(re: RegExp, text: string): RegExpExecArray[] {
  const out: RegExpExecArray[] = [];
  re.lastIndex = 0;
  for (let hit: RegExpExecArray | null; (hit = re.exec(text)); ) {
    const i = hit.index;
    // two code units back: the character before can be one outside the basic plane
    const inWord = IN_WORD.test(text.slice(Math.max(0, i - 2), i));
    if (!inWord) out.push(hit);
    // inside a word: look again from the next character, as a lookbehind would. and a match
    // of nothing has to be stepped past by hand
    if (inWord || !hit[0]) re.lastIndex = i + ((text.codePointAt(i) ?? 0) > 0xffff ? 2 : 1);
  }
  return out;
}

// whole words only (no Asia inside Asian), longest name first so Asia Minor is seen before Asia
function matcher(list: readonly Place[]) {
  let m = matchers.get(list);
  if (m !== undefined) return m;
  if (list.length === 0) m = null;
  else {
    const byName = new Map(list.map((p) => [sameQuote(p.name), p]));
    const names = [...new Set([...byName.keys(), ...NOT_THESE])].sort((a, b) => b.length - a.length);
    const alt = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’]")).join('|');
    m = { re: new RegExp(`(?:${alt})(?![\\p{L}\\p{N}])`, 'gu'), byName };
  }
  matchers.set(list, m);
  return m;
}

/** every mention of a listed place in a plain text by the reader's rule (whole words, the longer
 * names that mean somewhere else skipped), linked or not, in order */
export function placeMentions(text: string, list: readonly Place[]): { place: Place; text: string; index: number }[] {
  const m = matcher(list);
  if (!m || !text) return [];
  const out: { place: Place; text: string; index: number }[] = [];
  for (const hit of wholeWords(m.re, text)) {
    const place = m.byName.get(sameQuote(hit[0]));
    if (place) out.push({ place, text: hit[0], index: hit.index });
  }
  return out;
}

// which text claimed each place, per render's `seen`: React renders a component twice in strict
// mode, and the second pass over the same text has to link the same words again
const claims = new WeakMap<Set<string>, Map<string, string>>();

/**
 * the text cut at the places it names: the first mention of each across everything that shares
 * `seen`, while the event has links to spare. call it on plain text only, never inside emphasis
 */
export function linkPlaces(text: string, links: Pick<PlaceLinks, 'list' | 'seen'>): PlacePiece[] {
  const m = matcher(links.list);
  if (!m || !text) return [text];
  let claimed = claims.get(links.seen);
  if (!claimed) claims.set(links.seen, (claimed = new Map()));
  const here = new Set<string>();
  const out: PlacePiece[] = [];
  let last = 0;
  for (const hit of wholeWords(m.re, text)) {
    const place = m.byName.get(sameQuote(hit[0]));
    // one of the longer names that mean somewhere else
    if (!place) continue;
    const key = keyOf(place);
    if (here.has(key)) continue;
    const again = claimed.get(key) === text;
    if (!again && (links.seen.has(key) || links.seen.size >= MAX_PLACE_LINKS)) continue;
    links.seen.add(key);
    claimed.set(key, text);
    here.add(key);
    if (hit.index > last) out.push(text.slice(last, hit.index));
    out.push({ text: hit[0], place });
    last = hit.index + hit[0].length;
  }
  if (last === 0) return [text];
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** the key a link counts under in `seen`: the region, or the name */
export const placeKey = keyOf;
