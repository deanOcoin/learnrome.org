// search over the book's own words: every sentence of every entry's body, "Why it matters" and
// mistake, so "romulus" finds the founding though no title says it. words only, matched whole or
// by their start: no typo tolerance and no letters scattered through a word, which read as the
// app's answer when they are noise. pure, so the index can be built once a visit and tested in node

import { splitSentences } from './sentences';
import { parseDateInput } from './dateParser';
import { plain } from '../components/Inline';
import type { Term } from '../data/terms';
import type { FindPart } from './findTarget';
import type { Prose } from '../data/events/full';
import { formatEventRange, type RomeEvent } from '../types';

export interface ReadingHit {
  /** the entry's index in the corpus */
  index: number;
  part: FindPart;
  /** paragraph within the part, from 0 */
  paragraph: number;
  /** the sentence, trimmed round the match and cut into pieces; `hit` marks a matched word */
  pieces: { text: string; hit: boolean }[];
  /** the sentence where the story itself explains the term asked for (TERMS) */
  explained: boolean;
}

interface Sentence {
  entry: number;
  part: FindPart;
  paragraph: number;
  text: string;
  /** its words, three numbers each: where it starts, where it ends, and its place in `vocab` */
  toks: Int32Array;
}

export interface ReadingIndex {
  sentences: Sentence[];
  /** every word the reading holds, normalised and sorted, so a word's start is a range */
  vocab: string[];
  /** for each word in `vocab`, the sentences holding it, in order */
  postings: Int32Array[];
  /** where each entry's sentences start; the last element is the count */
  entryStart: Int32Array;
  entryOf: Map<string, number>;
}

// a run of letters and digits; the marks are kept with their letters until they are dropped
const TOKEN = /[\p{L}\p{N}\p{M}]+/gu;
const MARKS = /\p{M}/gu;
const SPACE = /\s/;
const norm = (w: string) => w.normalize('NFD').replace(MARKS, '').toLowerCase();

// words that say what kind of question it is, not what it is about
const QUESTION = new Set('the of a an and in on to is was were are why how did does do what who when where mean means'.split(' '));

/** the words of a text as search sees them, with where each sits in the text. a lone "s" (Rome's) is no word */
export function words(text: string): { w: string; start: number; end: number }[] {
  const out: { w: string; start: number; end: number }[] = [];
  for (const m of text.matchAll(TOKEN)) {
    const w = norm(m[0]);
    if (!w || w === 's') continue;
    out.push({ w, start: m.index, end: m.index + m[0].length });
  }
  return out;
}

const paragraphs = (text: string) => text.split(/\n\s*\n/);

export function buildReadingIndex(events: readonly { id: string }[], prose: Readonly<Record<string, Prose>>): ReadingIndex {
  const sentences: Sentence[] = [];
  const raw: { s: Sentence; ws: { w: string; start: number; end: number }[] }[] = [];
  const entryStart = new Int32Array(events.length + 1);
  const entryOf = new Map<string, number>();
  const add = (entry: number, part: FindPart, paragraph: number, text: string) => {
    for (const t of splitSentences(plain(text))) {
      const s: Sentence = { entry, part, paragraph, text: t, toks: new Int32Array(0) };
      sentences.push(s);
      raw.push({ s, ws: words(t) });
    }
  };
  events.forEach((e, i) => {
    entryStart[i] = sentences.length;
    entryOf.set(e.id, i);
    const p = prose[e.id];
    if (!p) return;
    // split as the reader splits them, so a paragraph's number is the one the reader gives it:
    // the body without its empty pieces, "Why it matters" as it comes
    paragraphs(p.body)
      .filter(Boolean)
      .forEach((para, n) => add(i, 'body', n, para));
    paragraphs(p.whyItMatters).forEach((para, n) => add(i, 'why', n, para));
    if (p.misconception) {
      add(i, 'claim', 0, p.misconception.claim);
      add(i, 'correction', 0, p.misconception.correction);
    }
  });
  entryStart[events.length] = sentences.length;

  const postingsOf = new Map<string, number[]>();
  raw.forEach(({ ws }, si) => {
    for (const { w } of ws) {
      const list = postingsOf.get(w);
      if (!list) postingsOf.set(w, [si]);
      else if (list[list.length - 1] !== si) list.push(si);
    }
  });
  const vocab = [...postingsOf.keys()].sort();
  const id = new Map(vocab.map((w, i) => [w, i]));
  const postings = vocab.map((w) => Int32Array.from(postingsOf.get(w)!));
  for (const { s, ws } of raw) {
    const toks = new Int32Array(ws.length * 3);
    ws.forEach((x, k) => {
      toks[k * 3] = x.start;
      toks[k * 3 + 1] = x.end;
      toks[k * 3 + 2] = id.get(x.w)!;
    });
    s.toks = toks;
  }
  latest = { sentences, vocab, postings, entryStart, entryOf };
  return latest;
}

// the last index built, kept for readingUses
let latest: ReadingIndex | null = null;

/**
 * whether the reading uses this word, itself or as its plural; null until the reading is here.
 * (not as its singular: "augustas" is a slip for Augustus though the reading says Augusta.) search asks before it reads a word as a misspelt name: "several" is one letter from
 * Severus and "trojan" from Trajan, and both are the reading's own words
 */
export function readingUses(word: string, index: ReadingIndex | null = latest): boolean | null {
  if (!index) return null;
  const { vocab } = index;
  const has = (w: string) => vocab[lowerBound(vocab, w)] === w;
  return has(word) || has(`${word}s`);
}

/** what a query asks about: its words without the question words, from its first 200 characters, at most 12 */
export function queryWords(query: string): string[] {
  const out: string[] = [];
  for (const { w } of words(query.slice(0, 200))) {
    if (QUESTION.has(w)) continue;
    out.push(w);
    if (out.length === 12) break;
  }
  return out;
}

const LETTERS = /[\p{L}\p{N}]/gu;
/**
 * whether the reading is asked at all: fewer than three letters or digits, a year, or nothing but
 * question words have nothing to ask it, so nothing is fetched (useReadingSearch)
 */
export function readingAsks(query: string): boolean {
  const q = query.trim();
  return (q.match(LETTERS)?.length ?? 0) >= 3 && parseDateInput(q).kind === 'text' && queryWords(q).length > 0;
}

function lowerBound(sorted: string[], key: string): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] < key) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** the words of the reading a query word matches, and which of those are the word itself or its plural */
function matching(index: ReadingIndex, q: string): { all: number[]; whole: Set<number> } {
  const { vocab } = index;
  const all: number[] = [];
  const whole = new Set<number>();
  const exact = (w: string) => {
    const i = lowerBound(vocab, w);
    return vocab[i] === w ? i : -1;
  };
  if (q.length >= 4) {
    // a word of four letters or more matches the words it starts
    for (let i = lowerBound(vocab, q); i < vocab.length && vocab[i].startsWith(q); i++) all.push(i);
  } else {
    // three letters: the word or its plural ("war", "wars", never "toward" or "warned"); fewer: the word
    for (const w of q.length === 3 ? [q, `${q}s`] : [q]) {
      const i = exact(w);
      if (i >= 0) all.push(i);
    }
  }
  for (const w of q.length >= 3 ? [q, `${q}s`] : [q]) {
    const i = exact(w);
    if (i >= 0) whole.add(i);
  }
  return { all, whole };
}

// a term's forms answer only to themselves (or the plural): "praetor" must not find the Praetorians
const sameWord = (a: string, b: string) => a === b || `${a}s` === b || a === `${b}s`;
const formWords = new WeakMap<Term, string[][]>();
function forms(t: Term): string[][] {
  let f = formWords.get(t);
  if (!f) {
    f = [t.term, ...(t.also ?? [])].map(queryWords);
    formWords.set(t, f);
  }
  return f;
}

/** the term a query asks about: as many words as one of its forms, each the same word, in order */
export function termFor(query: string, terms: readonly Term[]): Term | null {
  const q = queryWords(query);
  if (!q.length) return null;
  return terms.find((t) => forms(t).some((f) => f.length === q.length && f.every((w, i) => sameWord(q[i], w)))) ?? null;
}

const PART_NAME: Record<FindPart, string> = { body: '', why: 'Why it matters', claim: 'A common mistake', correction: 'A common mistake' };
// a mistake's own sentence is false, and in a list of answers it stands beside true ones ("Julius
// Caesar was the first Roman emperor." under a search for the first emperor): its line says so
// before anything else, and the row sets it in quotation marks (CommandPalette)
const PART_LINE: Record<FindPart, string> = { ...PART_NAME, claim: 'Not true: a common mistake', correction: 'Correcting a common mistake' };

/** the small line under a row: where the sentence comes from, by the entry's title and date */
export function readingLine(hit: Pick<ReadingHit, 'part' | 'explained'>, event: Pick<RomeEvent, 'title' | 'year' | 'yearEnd'>): string {
  const entry = `${event.title}, ${formatEventRange(event)}`;
  if (hit.explained) return PART_NAME[hit.part] ? `Explained in ${PART_NAME[hit.part]}, ${entry}` : `Explained in ${entry}`;
  const part = PART_LINE[hit.part];
  return part ? `${part}, in ${entry}` : entry;
}

/** what a screen reader hears for a row: the sentence, a full stop, then its line */
export function readingLabel(hit: ReadingHit, event: Pick<RomeEvent, 'title' | 'year' | 'yearEnd'>): string {
  const sentence = hit.pieces.map((p) => p.text).join('');
  const stop = /[.!?…]["”’')\]]*$/.test(sentence) ? '' : '.';
  // a mistake's sentence is heard as what it is before it is heard at all
  if (hit.part === 'claim' && !hit.explained) return `${readingLine(hit, event)}: ${sentence}${stop}`;
  return `${sentence}${stop} ${readingLine(hit, event)}`;
}

const WINDOW = 160;
/** the explained row's longer window: it has a line more than the others (search-reading.css) */
export const EXPLAINED_WINDOW = 200;
const LEAD = 40;
const NEAR_START = 12;
const ELLIPSIS = '…';
const wordStart = (t: string, i: number) => i === 0 || (SPACE.test(t[i - 1]) && !SPACE.test(t[i]));
const wordEnd = (t: string, i: number) => i === t.length || (SPACE.test(t[i]) && !SPACE.test(t[i - 1]));

/** the sentence as a row shows it: whole when short, otherwise a window that opens a little before the first match */
function cut(s: Sentence, hit: (id: number) => boolean, anchor = 0, span = WINDOW): ReadingHit['pieces'] {
  const { text, toks } = s;
  const hits: [number, number][] = [];
  for (let k = 0; k < toks.length; k += 3) if (hit(toks[k + 2])) hits.push([toks[k], toks[k + 1]]);
  let from = 0;
  let to = text.length;
  if (text.length > span) {
    const first = hits.length ? hits[0][0] : anchor;
    from = first;
    for (let i = Math.max(0, first - LEAD); i <= first; i++) {
      if (wordStart(text, i)) {
        from = i;
        break;
      }
    }
    if (from <= NEAR_START) from = 0;
    to = -1;
    for (let i = Math.min(text.length, from + span); i > from; i--) {
      if (wordEnd(text, i)) {
        to = i;
        break;
      }
    }
    if (to < 0) to = Math.min(text.length, from + span);
    // a cut after a comma reads as a pause, not a cut
    if (to < text.length) while (to > from && /[,;:]/.test(text[to - 1])) to--;
  }
  const pieces: ReadingHit['pieces'] = [];
  let at = from;
  for (const [a, b] of hits) {
    if (a < from || b > to) continue;
    if (a > at) pieces.push({ text: text.slice(at, a), hit: false });
    pieces.push({ text: text.slice(a, b), hit: true });
    at = b;
  }
  if (at < to) pieces.push({ text: text.slice(at, to), hit: false });
  if (from > 0) {
    if (pieces[0] && !pieces[0].hit) pieces[0] = { text: ELLIPSIS + pieces[0].text, hit: false };
    else pieces.unshift({ text: ELLIPSIS, hit: false });
  }
  if (to < text.length) {
    const last = pieces[pieces.length - 1];
    if (last && !last.hit) pieces[pieces.length - 1] = { text: last.text + ELLIPSIS, hit: false };
    else pieces.push({ text: ELLIPSIS, hit: false });
  }
  return pieces;
}

/**
 * the sentences that hold every word asked for, one row an entry (its best sentence), the best
 * entries first. a term the story explains (TERMS) answers first, with the sentence that explains it
 */
export function searchReading(index: ReadingIndex, query: string, terms: readonly Term[], limit = 5): ReadingHit[] {
  // a year or a bare number is the timeline's question, not the reading's
  if (parseDateInput(query).kind !== 'text') return [];
  const asked = queryWords(query);
  if (!asked.length || limit <= 0) return [];
  const qs = [...new Set(asked)];
  const n = index.sentences.length;
  const count = new Uint8Array(n);
  const whole = new Uint8Array(n);
  const marked = new Uint8Array(index.vocab.length);
  qs.forEach((q) => {
    const { all, whole: exact } = matching(index, q);
    // each query word counts once a sentence, however many of its words it matches
    const seen = new Uint8Array(n);
    const seenWhole = new Uint8Array(n);
    for (const id of all) {
      marked[id] = 1;
      const isWhole = exact.has(id);
      for (const s of index.postings[id]) {
        if (!seen[s]) {
          seen[s] = 1;
          count[s]++;
        }
        if (isWhole && !seenWhole[s]) {
          seenWhole[s] = 1;
          whole[s]++;
        }
      }
    }
  });
  const hit = (id: number) => marked[id] === 1;

  // per entry: its best sentence (most whole words; the earliest of equals, and sentences are
  // in order body, "Why it matters", the mistake) and how many of its sentences match
  const best = new Map<number, { s: number; whole: number; matches: number }>();
  for (let s = 0; s < n; s++) {
    if (count[s] !== qs.length) continue;
    const e = index.sentences[s].entry;
    const b = best.get(e);
    if (!b) best.set(e, { s, whole: whole[s], matches: 1 });
    else {
      b.matches++;
      if (whole[s] > b.whole) {
        b.s = s;
        b.whole = whole[s];
      }
    }
  }
  const ranked = [...best.entries()].sort(([ea, a], [eb, b]) => b.whole - a.whole || b.matches - a.matches || ea - eb);

  const out: ReadingHit[] = [];
  const row = (s: number): ReadingHit => {
    const x = index.sentences[s];
    return { index: x.entry, part: x.part, paragraph: x.paragraph, pieces: cut(x, hit), explained: false };
  };
  let explainedEntry = -1;
  const term = termFor(query, terms);
  const entry = term ? index.entryOf.get(term.event) : undefined;
  if (term && entry != null) {
    // the term is marked in its own sentence in whichever form the sentence has it: "praetorians"
    // asked for, "Praetorian cohorts" written
    const own = new Set(forms(term).flat().flatMap((w) => [w, `${w}s`]));
    const termHit = (id: number) => hit(id) || own.has(index.vocab[id]);
    for (let s = index.entryStart[entry]; s < index.entryStart[entry + 1]; s++) {
      const x = index.sentences[s];
      const at = x.text.indexOf(term.phrase);
      if (at < 0) continue;
      // the wider window: a sentence that explains a word is shown whole when the row can hold it
      out.push({ index: x.entry, part: x.part, paragraph: x.paragraph, pieces: cut(x, termHit, at, EXPLAINED_WINDOW), explained: true });
      explainedEntry = entry;
      break;
    }
  }
  for (const [e, b] of ranked) {
    if (out.length >= limit) break;
    if (e === explainedEntry) continue;
    out.push(row(b.s));
  }
  return out;
}
