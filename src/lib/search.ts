// one search for both dates and names, ranked on every keystroke

import { isYearZero, parseDateInput, snapToEvent, wordsAndYear, yearDistance } from './dateParser';
import { fuzzyFind, SUBSEQUENCE_MAX } from './fuzzy';
import { formatEventRange, type RomeEvent } from '../types';

export interface SearchHit {
  index: number;
  event: RomeEvent;
  /** shown as a small note on the row */
  note?: string;
}

export type SearchResult =
  | { kind: 'idle' }
  /** a bare number under 476 could be either era, never guess */
  | { kind: 'ambiguous'; bce: number; ce: number; query: string }
  // strong means the best hit really matches the query's words, not scattered letters. text
  // hits that are only scattered letters come back as 'empty', so today every hit is strong;
  // callers mixing events with other result kinds still read it
  // best is the top fuzzy score of a text search, comparable with fuzzyFind over other things
  | { kind: 'hits'; hits: SearchHit[]; exact?: SearchHit; asked?: number; strong: boolean; best?: number }
  /** "0", "ad 0": there is no year 0. the entries either side of the year 1, the last before it and the first after */
  | { kind: 'zero'; hits: SearchHit[] }
  | { kind: 'empty'; query: string };

/** the note of an entry dated to the very year asked for: its date says as much, and a row can leave it out */
export const EXACT_NOTE = 'exactly the year you asked for';

/** where an entry stands from the year asked for: 'exactly the year you asked for', '3 years later' */
export function yearNote(asked: number, e: RomeEvent): string {
  const bracketed = e.yearEnd != null && asked >= e.year && asked <= e.yearEnd;
  if (bracketed) return 'covers the year you asked for';
  // from the end of a span that is over by then: "2000" is 547 years after 1453, not 1524 after 476
  // counted on a line with no year 0 (1 BCE is followed by 1 CE): 5 BCE to 5 CE is nine years, not ten
  const line = (y: number) => (y < 0 ? y + 1 : y);
  const d = e.yearEnd != null && asked > e.yearEnd ? line(e.yearEnd) - line(asked) : line(e.year) - line(asked);
  if (d === 0) return EXACT_NOTE;
  const n = Math.abs(d);
  return `${n} year${n === 1 ? '' : 's'} ${d < 0 ? 'earlier' : 'later'}`;
}

function nearestByYear(events: RomeEvent[], year: number, count: number): SearchHit[] {
  const snap = snapToEvent(events, year);
  const seen = new Set<number>([snap.index]);
  const hits: SearchHit[] = [{ index: snap.index, event: events[snap.index], note: yearNote(year, events[snap.index]) }];
  const byDistance = events
    .map((e, i) => ({ i, d: Math.abs(e.year - year) }))
    .sort((a, b) => a.d - b.d);
  for (const { i } of byDistance) {
    if (hits.length >= count) break;
    if (seen.has(i)) continue;
    seen.add(i);
    hits.push({ index: i, event: events[i], note: yearNote(year, events[i]) });
  }
  return hits;
}

// an entry dated to a year: on it, or a span that holds it. the epilogue's thousand-year span
// (476 to 1453) holds every later year and is dated to none of them
export const datedTo = (e: RomeEvent, year: number) => yearDistance(e, year) === 0 && (e.yearEnd ?? e.year) - e.year < 100;

// an entry's title and headline, and the names it puts on the globe, which count as its name: the
// wall's entry is "A Frontier You Can Touch", and Hadrian's Wall is what it draws
const labelCache = new WeakMap<RomeEvent, string>();
function eventText(e: RomeEvent): readonly string[] {
  let labels = labelCache.get(e);
  if (labels === undefined) {
    labels = [...new Set([...(e.markers ?? []), ...(e.movements ?? [])].map((m) => m.label))].join(' ');
    labelCache.set(e, labels);
  }
  return [e.title, e.headline, labels];
}

/** years something stood, from and to, to left out where it outlasted the story */
export type Stood = readonly (readonly [number, number | undefined])[];

/**
 * the entry to open for something that stood only in some years (a road, a wall, a town, a sea's
 * name): the entry about it where it names one, else the open entry if it stood then, else the
 * entry nearest the open one inside its years. -1 to stay where the reader is
 */
export function whenStood(events: readonly RomeEvent[], open: number, stood: Stood, own?: string): number {
  const inside = (y: number) => stood.some(([from, to]) => from <= y && (to == null || y <= to));
  // its own entry, if it stood in that entry's year: the Parthenon's dates its building from 447,
  // and the temple stands from 438, so its card would point at nothing there
  const mine = own ? events.findIndex((e) => e.id === own) : -1;
  if (mine >= 0 && inside(events[mine].year)) return mine;
  const now = events[open]?.year ?? 0;
  if (inside(now)) return -1;
  let best = -1;
  events.forEach((e, i) => {
    if (inside(e.year) && (best < 0 || Math.abs(e.year - now) < Math.abs(events[best].year - now))) best = i;
  });
  return best;
}

/** a year asked for, as search lists it: a row for the year itself, then its entries */
export interface YearAsked {
  year: number;
  /** the entries dated to it, or the nearest when none is, each with its note */
  hits: SearchHit[];
  /** what the year's own row says it opens */
  hint: string;
}

const entryWord = (n: number) => `${n} ${n === 1 ? 'entry' : 'entries'}`;

/**
 * what going to a year opens, said before it is chosen: the entries that begin in it, or the span
 * it falls inside (3 BCE is in the middle of three campaigns, 1200 inside the epilogue's thousand
 * years), or the entry nearest it. going there opens the same one (jumpToYear, snapToEvent)
 */
export function yearHint(events: RomeEvent[], year: number): string {
  const own = events.filter((e) => e.year === year && datedTo(e, year)).length;
  if (own) return `${entryWord(own)} this year`;
  const snap = snapToEvent(events, year);
  const e = events[snap.index];
  if (snap.bracketed) return `Inside ${e.title}, ${formatEventRange(e)}`;
  return `No entry this year. Opens the nearest, ${formatEventRange(e)}`;
}

/**
 * the years a search asked for, each with its entries: a year typed ("44 BCE", "753") is one; a
 * number on both sides of the year 1 ("476", "79") is both, the one with more of the story first
 * (its entries' weight; CE on a tie, the reading a bare number gets everywhere else). nothing is
 * chosen for the reader: the list shows both, and the first row is only where Enter starts
 */
export function yearsAsked(events: RomeEvent[], r: SearchResult, each = 8): YearAsked[] {
  if (r.kind === 'hits' && r.asked != null) {
    return [{ year: r.asked, hits: r.hits.slice(0, each), hint: yearHint(events, r.asked) }];
  }
  if (r.kind !== 'ambiguous') return [];
  const weight = (y: number) => events.reduce((s, e) => s + (datedTo(e, y) ? e.weight : 0), 0);
  const years = weight(r.bce) > weight(r.ce) ? [r.bce, r.ce] : [r.ce, r.bce];
  // fewer under each: two years' worth is still one list
  const n = Math.min(each, 3);
  return years.map((year) => ({ year, hits: nearestByYear(events, year, n), hint: yearHint(events, year) }));
}

export function search(
  events: RomeEvent[],
  raw: string,
  limit = 24,
  /** words never read as a slip for another (fuzzyFind's `own`) */
  own?: (word: string) => boolean
): SearchResult {
  const parsed = parseDateInput(raw);
  if (parsed.kind === 'text' && isYearZero(raw)) {
    const at = (i: number): SearchHit[] => (i >= 0 ? [{ index: i, event: events[i] }] : []);
    const after = events.findIndex((e) => e.year > 0);
    // the list is in time order: the entry before the first of CE is the last of BCE
    return { kind: 'zero', hits: [...at(after < 0 ? events.length - 1 : after - 1), ...at(after)] };
  }

  switch (parsed.kind) {
    case 'empty':
      return { kind: 'idle' };

    case 'ambiguous':
      // the number alone: "year 79" asks about 79
      return { kind: 'ambiguous', bce: parsed.bce, ce: parsed.ce, query: String(parsed.ce) };

    case 'year': {
      // "527" and "565" are Justinian's years as much as anything BCE: ask, as "79" does
      if (parsed.bare && events.some((e) => datedTo(e, -parsed.year))) {
        return { kind: 'ambiguous', bce: parsed.year, ce: -parsed.year, query: String(-parsed.year) };
      }
      const hits = nearestByYear(events, parsed.year, limit);
      // a parsed year is unambiguous about intent, whatever it lands near
      return { kind: 'hits', hits, exact: hits[0], asked: parsed.year, strong: true };
    }

    case 'text': {
      const matches = fuzzyFind(events, eventText, parsed.query, limit, undefined, own, true);
      const best = matches[0]?.score ?? 0;
      // words with a year: the entries dated to it that the words also find come first ("fall of
      // rome 410" is Alaric's sack), then the words' own answers as ever. an entry of that year
      // the words say nothing of does not lead: "12 tables" is not the year 12
      const dated = wordsAndYear(parsed.query);
      if (dated) {
        const ofYear = events.filter((e) => dated.years.some((y) => datedTo(e, y)));
        const lead = fuzzyFind(ofYear, eventText, dated.words, limit, undefined, own, true).filter((m) => m.score > SUBSEQUENCE_MAX);
        if (lead.length) {
          const first = lead.map((m) => m.item);
          const rest = matches.filter((m) => m.score >= best * 0.45 && m.score > SUBSEQUENCE_MAX && !first.includes(m.item)).map((m) => m.item);
          const hits = [...first, ...rest].slice(0, 12).map((e, k) => ({
            index: events.indexOf(e),
            event: e,
            note: k < first.length ? yearNote(dated.years.find((y) => datedTo(e, y))!, e) : undefined,
          }));
          return { kind: 'hits', hits, exact: first.length === 1 ? hits[0] : undefined, strong: true, best: Math.max(best, 100) };
        }
      }
      // letters scattered in order through a headline are not a match: "romulus" landing on
      // the Twelve Tables reads as the app's answer, so say nothing was found instead
      if (best <= SUBSEQUENCE_MAX) return { kind: 'empty', query: parsed.query };
      // drop the long tail, otherwise "rubicon" trails 20-odd incidental hits behind the answer
      const relevant = matches.filter((m) => m.score >= best * 0.45 && m.score > SUBSEQUENCE_MAX).slice(0, 12);
      const hits = relevant.map((m) => ({ index: events.indexOf(m.item), event: m.item }));
      // only teleport to an exact hit when one match clearly dominates
      const dominant = relevant.length === 1 || matches[0].score > matches[1].score * 1.8;
      return { kind: 'hits', hits, exact: dominant ? hits[0] : undefined, strong: true, best };
    }
  }
}
