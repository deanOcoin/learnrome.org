import { ROSTER } from './roster';
import type { Ending, Ruler, RulerEra } from './types';

/**
 * how the rulers list sorts, filters and groups. pure: nothing here draws or fetches.
 *
 * the measures are estimates, so an unknown always sorts after every known figure, nought
 * included, whichever way the list runs. ties fall back to time order, so a sort never
 * depends on the order the list came in.
 */

export type SortKey = 'time' | 'land' | 'deaths' | 'years';
export type Direction = 'asc' | 'desc';

export interface SortDef {
  readonly key: SortKey;
  /** the control's words, sentence case */
  readonly label: string;
  /** which way it runs unless the reader turns it round: biggest first for the measures */
  readonly dir: Direction;
}

export const SORTS: readonly SortDef[] = [
  { key: 'time', label: 'In order', dir: 'asc' },
  { key: 'land', label: 'Land won', dir: 'desc' },
  { key: 'deaths', label: 'War deaths', dir: 'desc' },
  { key: 'years', label: 'Years ruled', dir: 'desc' },
];

const INDEX: ReadonlyMap<string, number> = new Map(ROSTER.map((r, i) => [r.id, i]));

export function rulerById(id: string): Ruler | undefined {
  const i = INDEX.get(id);
  return i === undefined ? undefined : ROSTER[i];
}

/** every featured ruler, in time order */
/**
 * the order the stories are told in: by the year each reign ended, a tie in the roster's order.
 * the roster runs by when a reign began, which would tell Cleopatra's story (Caesar, Antony,
 * Octavian) before Caesar's own; a story is about a whole reign, so it comes when the reign is
 * over. where "Play them in order" starts and where it goes next both read this one list
 */
export function storyOrder(roster: readonly Ruler[] = ROSTER): Ruler[] {
  return roster
    .map((r, i) => ({ r, i }))
    .filter((x) => x.r.tier === 'featured')
    .sort((a, b) => a.r.to - b.r.to || a.i - b.i)
    .map((x) => x.r);
}

export function featured(): readonly Ruler[] {
  return FEATURED;
}

const FEATURED: readonly Ruler[] = ROSTER.filter((r) => r.tier === 'featured');

/* ------------------------------------------------------------------ years on the throne */

// there is no year 0: 1 BCE is followed by 1 CE, so a reign across it is a year shorter
const astro = (y: number) => (y < 0 ? y + 1 : y);

const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

const WORDS: Readonly<Record<string, number>> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
};

const MONTH = `(${MONTHS.join('|')})`;
// a range: [day] [month] [year] [BCE|CE] to [day] [month] year [BCE|CE]. the first end may be
// a bare month ('January to April 69'), so the space after its month is optional and the
// space before 'to' is left for the ' to '
const FIRST = `(?:(\\d{1,2}) )?(?:${MONTH} ?)?(\\d{1,4})?(?: (BCE|CE))?`;
const RANGE = new RegExp(`${FIRST} to (?:(\\d{1,2}) )?(?:${MONTH} )?(\\d{1,4})(?: (BCE|CE))?`, 'gi');
const LENGTH = /\b(\d+|[a-z]+) (days?|weeks?|months?|years?)\b/i;

// a date as a year with a fraction: mid-month when there is no day, mid-year when no month
function at(year: number, month: string | undefined, day: string | undefined): number {
  if (!month) return astro(year) + 0.5;
  const m = MONTHS.indexOf(month.toLowerCase());
  const d = day ? Number(day) : 15;
  return astro(year) + (m + (d - 1) / 30.5) / 12;
}

/**
 * the reign's length from its `span`, when the span gives dates ('1 January to 28 March 193',
 * '306 to 302 and 297 to 272 BCE') or a length ('about three months in 238'); null when it
 * gives neither. a year without an era takes the ruler's own (bce when the reign ends before 1)
 */
export function spanYears(r: Ruler): number | null {
  const span = r.span;
  if (!span) return null;
  const sign = r.to < 0 ? -1 : 1;
  const year = (y: string, era: string | undefined) => (era ? (era.toUpperCase() === 'BCE' ? -1 : 1) : sign) * Number(y);
  let total = 0;
  let found = false;
  for (const m of span.matchAll(RANGE)) {
    const [, d1, m1, y1, e1, d2, m2, y2, e2] = m;
    const endYear = year(y2, e2 ?? e1);
    // the first end borrows the second's year when it has none ('January to April 69')
    const startYear = y1 ? year(y1, e1 ?? e2) : endYear;
    const start = at(startYear, m1, d1);
    const end = at(endYear, m2, d2);
    if (end <= start) continue;
    total += end - start;
    found = true;
  }
  if (found) return total;
  const len = LENGTH.exec(span);
  if (!len) return null;
  const n = /^\d+$/.test(len[1]) ? Number(len[1]) : WORDS[len[1].toLowerCase()];
  if (!n) return null;
  const unit = len[2].toLowerCase().replace(/s$/, '');
  const per = unit === 'day' ? 365.25 : unit === 'week' ? 365.25 / 7 : unit === 'month' ? 12 : 1;
  return n / per;
}

/** years on the throne: the span's dates where it has them, otherwise to - from with no year 0 */
export function reignYears(r: Ruler): number {
  return spanYears(r) ?? astro(r.to) - astro(r.from);
}

/* ------------------------------------------------------------------ sorting */

/**
 * the number a sort ranks by; null for an unknown. a legend king's years are tradition's sums,
 * not a record, so they rank with the unknowns; his page can still give them as tradition
 */
export function measure(r: Ruler, key: SortKey): number | null {
  switch (key) {
    case 'time':
      return r.from;
    case 'land':
      return r.land?.gained ?? null;
    case 'deaths':
      return r.deaths?.figure ?? null;
    case 'years':
      return r.legend ? null : reignYears(r);
  }
}

// time order: the roster's own order, which is by year and within a year by the record
function byTime(a: Ruler, b: Ruler): number {
  const ia = INDEX.get(a.id) ?? Number.MAX_SAFE_INTEGER;
  const ib = INDEX.get(b.id) ?? Number.MAX_SAFE_INTEGER;
  if (a.from !== b.from) return a.from - b.from;
  if (ia !== ib) return ia - ib;
  if (a.to !== b.to) return a.to - b.to;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * a sorted copy. unknowns go last in either direction and are never counted as nought; equal
 * figures keep time order
 */
export function sortRulers(list: readonly Ruler[], key: SortKey, dir?: Direction): Ruler[] {
  const way = dir ?? SORTS.find((s) => s.key === key)?.dir ?? 'asc';
  const sign = way === 'asc' ? 1 : -1;
  const keyed = list.map((r) => ({ r, v: measure(r, key) }));
  keyed.sort((a, b) => {
    if (key === 'time') return sign * byTime(a.r, b.r);
    if (a.v === null || b.v === null) {
      if (a.v !== b.v) return a.v === null ? 1 : -1;
      return byTime(a.r, b.r);
    }
    return a.v !== b.v ? sign * (a.v - b.v) : byTime(a.r, b.r);
  });
  return keyed.map((k) => k.r);
}

/* ------------------------------------------------------------------ how it ended */

export interface EndingDef {
  readonly how: Ending;
  readonly label: string;
}

export const ENDINGS: readonly EndingDef[] = [
  { how: 'murdered', label: 'Murdered' },
  { how: 'battle', label: 'Killed in battle' },
  { how: 'executed', label: 'Executed' },
  { how: 'suicide', label: 'Took their own life' },
  { how: 'deposed', label: 'Deposed' },
  { how: 'abdicated', label: 'Stepped down' },
  { how: 'natural', label: 'Died of illness or age' },
  { how: 'legend', label: 'Legend' },
  { how: 'unknown', label: 'The sources disagree' },
];

/** the rulers whose reign ended this way, in the order given; everyone when how is null */
export function byEnding(list: readonly Ruler[], how: Ending | null): Ruler[] {
  return how === null ? [...list] : list.filter((r) => r.ended.how === how);
}

/** how many of the list ended each way, for the filter's counts */
export function endingCounts(list: readonly Ruler[]): Record<Ending, number> {
  const out = Object.fromEntries(ENDINGS.map((e) => [e.how, 0])) as Record<Ending, number>;
  for (const r of list) out[r.ended.how] += 1;
  return out;
}

/* ------------------------------------------------------------------ groups */

export const ERA_TITLES: Readonly<Record<RulerEra, string>> = {
  kings: "Rome's kings",
  republic: 'The Republic',
  greeks: 'Greeks',
  principate: 'The early empire',
  crisis: 'The crisis',
  late: 'The late empire',
  west: 'The last emperors in the West',
  east: 'At Constantinople',
};

export interface RulerGroup {
  readonly era: RulerEra;
  readonly title: string;
  /** the first and last year of the whole era's rulers, whatever the list holds */
  readonly first: number;
  readonly last: number;
  readonly rulers: readonly Ruler[];
}

// each era's span and its place: by its first ruler's year, the West before Constantinople at 395
const ERA_ORDER = Object.keys(ERA_TITLES) as RulerEra[];
const SPANS: ReadonlyMap<RulerEra, { first: number; last: number }> = (() => {
  const out = new Map<RulerEra, { first: number; last: number }>();
  for (const r of ROSTER) {
    const s = out.get(r.era);
    out.set(r.era, s ? { first: Math.min(s.first, r.from), last: Math.max(s.last, r.to) } : { first: r.from, last: r.to });
  }
  return out;
})();
const ERAS_IN_TIME: readonly RulerEra[] = [...ERA_ORDER].sort(
  (a, b) =>
    (SPANS.get(a)?.first ?? Infinity) - (SPANS.get(b)?.first ?? Infinity) || ERA_ORDER.indexOf(a) - ERA_ORDER.indexOf(b),
);

/** the list split by era, eras in time order, each keeping the list's own order; empty eras left out */
export function groups(list: readonly Ruler[] = ROSTER): RulerGroup[] {
  const out: RulerGroup[] = [];
  for (const era of ERAS_IN_TIME) {
    const rulers = list.filter((r) => r.era === era);
    const span = SPANS.get(era);
    if (!rulers.length || !span) continue;
    out.push({ era, title: ERA_TITLES[era], first: span.first, last: span.last, rulers });
  }
  return out;
}

/* ------------------------------------------------------------------ neighbours */

export interface Neighbours {
  readonly prev?: Ruler;
  readonly next?: Ruler;
  readonly prevFeatured?: Ruler;
  readonly nextFeatured?: Ruler;
}

/** the rulers before and after in time, and the nearest featured ones; undefined for an unknown id */
export function neighbours(id: string): Neighbours | undefined {
  const i = INDEX.get(id);
  if (i === undefined) return undefined;
  let prevFeatured: Ruler | undefined;
  for (let j = i - 1; j >= 0 && !prevFeatured; j--) if (ROSTER[j].tier === 'featured') prevFeatured = ROSTER[j];
  let nextFeatured: Ruler | undefined;
  for (let j = i + 1; j < ROSTER.length && !nextFeatured; j++) if (ROSTER[j].tier === 'featured') nextFeatured = ROSTER[j];
  return { prev: ROSTER[i - 1], next: ROSTER[i + 1], prevFeatured, nextFeatured };
}
