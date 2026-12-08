// accepts '44 BCE', '44 BC', '-44', '212 CE', '212 AD', 'c. 390 BCE', '390BC', and the era
// first, the way AD is usually written: 'AD 79', 'a.d. 79', 'BC 44'.
// a bare number <= 476 with no era marker is ambiguous and is never guessed.

import type { RomeEvent } from '../types';

export type ParsedDate =
  // bare: no era was typed and BCE was taken for it (477 to 1000). search asks which side when an
  // entry of the epilogue is dated to that year CE
  | { kind: 'year'; year: number; approx: boolean; bare?: boolean }
  | { kind: 'ambiguous'; bce: number; ce: number }
  | { kind: 'text'; query: string }
  | { kind: 'empty' };

const ERA_TOKEN = /(b\.?\s?c\.?\s?e\.?|b\.?\s?c\.?|c\.?\s?e\.?|a\.?\s?d\.?)/;
const YEAR_RE = new RegExp(
  `^(-)?(\\d{1,4})\\s*${ERA_TOKEN.source}?$`,
  'i'
);
// 'ad 79', 'a.d. 79', 'bc 44': read as the same number with its era after it
const ERA_FIRST = new RegExp(`^${ERA_TOKEN.source}\\s*(\\d{1,4})$`, 'i');

// a query as a number and what stands round it, or null when it is not a year at all
function read(raw: string): { m: RegExpMatchArray; approx: boolean } | null {
  let t = raw.trim().toLowerCase().replace(/\s+/g, ' ').replace(/,/g, '');
  // words that only say a year is coming: 'year 79', 'the year 79', 'in 79 ad'
  t = t.replace(/^(?:in )?(?:the )?(?:year )?(?=\S)/, '');

  let approx = false;
  const circa = t.match(/^(?:c\.|ca\.|circa)\s+/);
  if (circa) {
    approx = true;
    t = t.slice(circa[0].length);
  }

  const eraFirst = t.match(ERA_FIRST);
  if (eraFirst) t = `${eraFirst[2]} ${eraFirst[1]}`;

  const m = t.match(YEAR_RE);
  return m ? { m, approx } : null;
}

/** '0', 'ad 0', 'year 0': a year that never was (1 BCE is followed by 1 CE). parseDateInput reads it as text */
export function isYearZero(raw: string): boolean {
  const r = read(raw);
  return !!r && parseInt(r.m[2], 10) === 0;
}

/** the story runs from 1000 BCE to 1453 CE: a bare number above this can only be CE */
const EARLIEST = 1000;

export function parseDateInput(raw: string): ParsedDate {
  if (!raw.trim()) return { kind: 'empty' };
  const r = read(raw);
  if (!r) return { kind: 'text', query: raw.trim() };
  const { m, approx } = r;

  const n = parseInt(m[2], 10);
  if (n === 0) return { kind: 'text', query: raw.trim() };
  const neg = !!m[1];
  const era = m[3]?.replace(/[\s.]/g, '');

  if (era) {
    const isBce = era === 'bc' || era === 'bce';
    // "-44 CE" is a contradiction, the sign wins
    const year = neg || isBce ? -n : n;
    return { kind: 'year', year, approx };
  }
  if (neg) return { kind: 'year', year: -n, approx };
  // nothing here is older than 1000 BCE, so "1453" is the year Constantinople fell
  if (n > EARLIEST) return { kind: 'year', year: n, approx };
  // both readings of a bare number up to 476 are inside the story proper
  if (n <= 476) return { kind: 'ambiguous', bce: -n, ce: n };
  // 477 to 1000: after 476 CE there is only the epilogue, so "753" is the founding
  return { kind: 'year', year: -n, approx, bare: true };
}

/**
 * words with a year at one end: "fall of rome 410", "caesar 44 bc", "79 pompeii". the years it
 * could be (both sides of the year 1 for a bare number) and the words without it, or null
 */
export function wordsAndYear(raw: string): { words: string; years: number[] } | null {
  // by its words, never one pattern over the whole of it: a page pasted in by mistake is read too
  const toks = raw.trim().toLowerCase().slice(0, 200).split(/\s+/);
  if (toks.length < 2) return null;
  const num = (s: string | undefined) => (s ?? '').match(NUMBER);
  const era = (s: string | undefined) => (ERA_WORD.test(s ?? '') ? s : undefined);
  const n = toks.length;
  // the year's own words: how many, from which end, and what they say
  let take = 0;
  let fromEnd = true;
  let m: RegExpMatchArray | null = null;
  let mark: string | undefined;
  if ((m = num(toks[n - 1]))) {
    // "... 410", "... 44bc", "... ad 79"
    mark = m[2] || (n > 2 ? era(toks[n - 2]) : undefined);
    take = m[2] || !mark ? 1 : 2;
  } else if (n > 2 && era(toks[n - 1]) && (m = num(toks[n - 2])) && !m[2]) {
    // "... 44 bc"
    mark = toks[n - 1];
    take = 2;
  } else if ((m = num(toks[0]))) {
    // "79 pompeii", "79ad pompeii", "79 ad pompeii"
    fromEnd = false;
    mark = m[2] || (n > 2 ? era(toks[1]) : undefined);
    take = m[2] || !mark ? 1 : 2;
  } else if (n > 2 && era(toks[0]) && (m = num(toks[1])) && !m[2]) {
    // "ad 79 pompeii"
    fromEnd = false;
    mark = toks[0];
    take = 2;
  }
  if (!m) return null;
  const words = (fromEnd ? toks.slice(0, n - take) : toks.slice(take)).join(' ');
  const year = parseInt(m[1], 10);
  // "44 bc" and "ad 79" are a year and nothing else
  if (!year || !/[a-z]/.test(words) || ERA_WORD.test(words)) return null;
  const bce = mark?.replace(/\./g, '').startsWith('b');
  if (mark) return { words, years: [bce ? -year : year] };
  return { words, years: year > EARLIEST ? [year] : [year, -year] };
}

// one word of a query: an era on its own, and a number with or without one stuck to it
const ERA_WORD = /^(?:b\.?c\.?(?:e\.?)?|c\.?e\.?|a\.?d\.?)$/;
const NUMBER = /^(\d{1,4})(b\.?c\.?(?:e\.?)?|c\.?e\.?|a\.?d\.?)?$/;

export interface SnapResult {
  index: number;
  /** eventYear - askedYear, negative means the event is earlier. 0 for bracketing spans */
  delta: number;
  bracketed: boolean;
  alternatives: number[];
}

/** 0 inside a span, else distance to the nearest endpoint */
export function yearDistance(e: Pick<RomeEvent, 'year' | 'yearEnd'>, year: number): number {
  const start = e.year;
  const end = e.yearEnd ?? e.year;
  if (year < start) return start - year;
  if (year > end) return year - end;
  return 0;
}

export function snapToEvent(events: RomeEvent[], year: number): SnapResult {
  if (events.length === 0) throw new Error('snapToEvent: empty event list');

  const scored = events.map((e, i) => ({
    i,
    e,
    d: yearDistance(e, year),
    span: (e.yearEnd ?? e.year) - e.year,
  }));

  // among hits an exact point beats a bracketing span (216 BCE means Cannae, not the
  // whole war) and the shortest span wins. a bracketing span still beats a nearer point event.
  const hits = scored
    .filter((x) => x.d === 0)
    .sort((a, b) => a.span - b.span || b.e.weight - a.e.weight || a.i - b.i);
  const byDistance = [...scored].sort(
    (a, b) => a.d - b.d || b.e.weight - a.e.weight || a.i - b.i
  );

  const chosen = hits.length > 0 ? hits[0] : byDistance[0];
  const bracketed = chosen.d === 0 && chosen.span > 0 && year !== chosen.e.year;

  const alternatives = byDistance
    .filter((x) => x.i !== chosen.i)
    .slice(0, 3)
    .map((x) => x.i);

  const start = chosen.e.year;
  const end = chosen.e.yearEnd ?? chosen.e.year;
  const nearestPoint = year < start ? start : year > end ? end : year;
  const delta = chosen.d === 0 ? 0 : nearestPoint - year;

  return { index: chosen.i, delta, bracketed, alternatives };
}
