import { ENDINGS, byEnding, endingCounts, groups, measure, sortRulers, storyOrder, type RulerGroup, type SortKey } from '../order';
import type { StyleId } from '../../stage/script';
import type { Deaths, Ending, Ruler } from '../types';

/**
 * what the rulers sheet shows, worked out without drawing anything: a measure as words, the
 * list's rows for a sort and a filter, the counts the lead and the chips say. pure, so the
 * sheet's claims (an unknown is never nought, a figure says who claimed it) are pinned by tests.
 */

/* ------------------------------------------------------------------ numbers in words */

const ONES = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** a count the way a person says it, up to ninety-nine ('thirty-four'); figures past that */
export function numberWords(n: number, capital = false): string {
  let w: string;
  if (!Number.isInteger(n) || n < 0 || n > 99) w = new Intl.NumberFormat('en-GB').format(n);
  else if (n < 20) w = ONES[n];
  else w = TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '');
  return capital ? w.charAt(0).toUpperCase() + w.slice(1) : w;
}

const grouped = new Intl.NumberFormat('en-GB');

/** the sheet's lead, its counts from the roster so they can't drift */
export function leadLine(roster: readonly Ruler[]): string {
  const stories = roster.filter((r) => r.tier === 'featured').length;
  return `Every ruler of Rome from the kings to 476, and the Greeks who shaped it. ${numberWords(stories, true)} of the ${numberWords(roster.length)} have a story.`;
}

/* ------------------------------------------------------------------ a measure in words */

/** he or she, for the lines that say when a figure falls */
export function pronoun(r: Ruler): 'he' | 'she' {
  return r.coin.woman ? 'she' : 'he';
}

export type When = 'reign' | 'before' | 'both';

/** when the figure falls, said plainly: 'before he ruled' */
export function whenWords(r: Ruler, when: When | undefined): string | null {
  if (!when) return null;
  const p = pronoun(r);
  if (when === 'reign') return `in ${p === 'she' ? 'her' : 'his'} reign`;
  if (when === 'before') return `before ${p} ruled`;
  return `before ${p} ruled and in ${p === 'she' ? 'her' : 'his'} reign`;
}

/** an area, always rough: 'about 1.2 million km²', 'about 75,000 km²' */
export function formatArea(km2: number): string {
  if (km2 === 0) return 'none';
  if (km2 >= 1_000_000) {
    const m = Math.round(km2 / 100_000) / 10;
    return `about ${m % 1 === 0 ? m.toFixed(0) : m.toFixed(1)} million km²`;
  }
  return `about ${grouped.format(km2)} km²`;
}

/** a length of reign: '19 years', 'a year and 5 months', '7 months', '3 weeks', '17 days' */
export function formatYears(y: number): string {
  if (y >= 1.96) return `${Math.round(y)} years`;
  const months = Math.round(y * 12);
  if (y >= 1) {
    const over = months - 12;
    return over <= 0 ? 'a year' : `a year and ${over} month${over === 1 ? '' : 's'}`;
  }
  if (months >= 12) return 'a year';
  if (y * 12 >= 1.5) return `${months} months`;
  const days = Math.round(y * 365.25);
  if (days >= 21) return `${Math.round(days / 7)} weeks`;
  return `${days} day${days === 1 ? '' : 's'}`;
}

/**
 * who a death figure rests on, short enough for a row: the author an ancient figure comes from
 * ('Pliny the Elder'), or what it is when no ancient writer gives it
 */
export function deathsBy(d: Deaths): string {
  // no ancient source: the figure is a historian's estimate
  if (/^no\b/i.test(d.source.trim())) return 'a modern estimate';
  // a sum of several battles' figures, which no ancient writer gives as one
  if (/\badded up\b/i.test(d.counts)) return 'the ancient figures added up';
  const first = d.source.split(/[;,]/)[0].trim();
  return first.replace(/\s+\d[\d.\-\s]*$/, '').trim();
}

/** who claims a figure, as a line under it: 'says Pliny the Elder', or what it is ('a modern estimate') */
export function sayBy(by: string): string {
  return /^(a|an|the) /.test(by) ? by : `says ${by}`;
}

/** a measure for one ruler, as the list and the page say it */
export interface Figure {
  /** the figure: 'about 5 million km²', '1,192,000', '19 years', 'none' */
  readonly text: string;
  /** who claims it, for a death figure: 'Pliny the Elder', 'a modern estimate' */
  readonly by?: string;
  /** when it falls, where that matters: 'before he ruled' */
  readonly when?: string;
  /** the whole thing in one phrase, for a screen reader and a title */
  readonly said: string;
  /** the figure is a true nought: nothing won, no war */
  readonly nought: boolean;
}

/** the figure a sort ranks by, in words; null when there is no fair figure (never nought) */
export function figureFor(r: Ruler, key: Exclude<SortKey, 'time'>): Figure | null {
  const v = measure(r, key);
  if (v === null) return null;
  if (key === 'land') {
    const when = r.land?.when && r.land.when !== 'reign' ? (whenWords(r, r.land.when) ?? undefined) : undefined;
    if (v === 0) return { text: 'none', said: 'no land won', nought: true };
    const text = formatArea(v);
    return { text, when, said: `${text} won${when ? `, ${when}` : ''}`, nought: false };
  }
  if (key === 'deaths') {
    const d = r.deaths!;
    if (v === 0) return { text: 'none', said: 'no war fought', nought: true };
    const by = deathsBy(d);
    const text = grouped.format(v);
    const when = d.when !== 'reign' ? (whenWords(r, d.when) ?? undefined) : undefined;
    const said = by.startsWith('a modern') || by.startsWith('the ancient') ? `${text}, ${by}` : `${by} says ${text}`;
    return { text, by, when, said: when ? `${said}, ${when}` : said, nought: false };
  }
  const text = formatYears(v);
  return { text, said: `${text} on the throne`, nought: false };
}

/** what they were and where: 'Emperor of Rome', 'King of Macedon', 'Emperor in the West' */
export function roleAndRealm(r: Ruler): string {
  const role = r.role.charAt(0).toUpperCase() + r.role.slice(1);
  if (/ (of|in|at) /.test(r.role)) return role;
  return r.realm === 'Rome' ? `${role} of Rome` : `${role} in ${r.realm}`;
}

/** the reign's dates for a page: the roster's own span where it has one, with its era said */
export function datesLine(r: Pick<Ruler, 'from' | 'to' | 'span'>): string {
  const era = r.to < 0 ? 'BCE' : 'CE';
  if (!r.span) return r.to < 0 ? `${-r.from} to ${-r.to} BCE` : r.from < 0 ? `${-r.from} BCE to ${r.to} CE` : `${r.from} to ${r.to} CE`;
  return /\b(BCE|CE)\b/.test(r.span) ? r.span : `${r.span} ${era}`;
}

/** a list's line set as a sentence: its full stop, unless it has its own */
export function sentence(text: string): string {
  return /[.?!]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`;
}

/** the roster's prose as the page sets it: square kilometres with their raised two */
export function tidy(text: string): string {
  return text.replace(/\bkm2\b/g, 'km\u00b2');
}

/** a reign as the list sets it in its date column: '98–117 CE', '49–44 BCE', '27 BCE – 14 CE' */
export function reignRange(r: Pick<Ruler, 'from' | 'to'>): string {
  if (r.from === r.to) return r.from < 0 ? `${-r.from} BCE` : `${r.from} CE`;
  if (r.to < 0) return `${-r.from}–${-r.to} BCE`;
  if (r.from < 0) return `${-r.from} BCE – ${r.to} CE`;
  return `${r.from}–${r.to} CE`;
}

/* ------------------------------------------------------------------ the list */

/** one row of a ranked list: its place, its figure, and its share of the longest bar */
export interface RankedRow {
  readonly r: Ruler;
  /** from 1, within what the list shows */
  readonly rank: number;
  readonly fig: Figure;
  /** 0 to 1, against the largest figure shown */
  readonly share: number;
}

export type ListModel =
  | { readonly kind: 'groups'; readonly groups: readonly RulerGroup[]; readonly count: number }
  | {
      readonly kind: 'ranked';
      readonly key: Exclude<SortKey, 'time'>;
      /** a figure above nought, biggest first */
      readonly ranked: readonly RankedRow[];
      /** a true nought (no land won, no war), in time order */
      readonly noughts: readonly Ruler[];
      /** no fair figure, in time order: after a divider, never ranked as nought */
      readonly unknown: readonly Ruler[];
      readonly count: number;
    };

/** what the list shows for a sort and an ending: eras in time order, or one ranked list */
export function listModel(roster: readonly Ruler[], key: SortKey, ending: Ending | null): ListModel {
  const kept = byEnding(roster, ending);
  if (key === 'time') return { kind: 'groups', groups: groups(sortRulers(kept, 'time')), count: kept.length };
  const sorted = sortRulers(kept, key);
  const ranked: { r: Ruler; v: number }[] = [];
  const noughts: Ruler[] = [];
  const unknown: Ruler[] = [];
  for (const r of sorted) {
    const v = measure(r, key);
    // a reign of no length is one known only by its years: no fair figure, not a nought
    if (v === null || (v === 0 && key === 'years')) unknown.push(r);
    else if (v === 0) noughts.push(r);
    else ranked.push({ r, v });
  }
  const top = ranked.reduce((m, x) => Math.max(m, x.v), 0);
  return {
    kind: 'ranked',
    key,
    ranked: ranked.map(({ r, v }, i) => ({ r, rank: i + 1, fig: figureFor(r, key)!, share: top > 0 ? v / top : 0 })),
    noughts: sortRulers(noughts, 'time'),
    unknown: sortRulers(unknown, 'time'),
    count: kept.length,
  };
}

/** the filter's chips: every ending with its count, the empty ones left out */
export function endingChips(roster: readonly Ruler[]): { how: Ending; label: string; count: number }[] {
  const counts = endingCounts(roster);
  return ENDINGS.filter((e) => counts[e.how] > 0).map((e) => ({ how: e.how, label: e.label, count: counts[e.how] }));
}

// "In order" is the list's own order: its groups one after another (the Greeks come between the
// kings and the Republic, so it is not one run of years from top to bottom), and time order inside
// each group
const IN_ORDER = 'Group by group, from Rome’s kings to the fall of Constantinople, each group in time order.';

/** what each measure is, said once under the sort: what it counts, and that it is an estimate */
export const MEASURE_NOTES: Readonly<Record<SortKey, string>> = {
  time: `${IN_ORDER} The rulers in grey have a short card instead of a story.`,
  land: 'Land taken from foreign powers, in square kilometres, with a note where it was won before the reign. Every figure is an estimate, most of them rough sums of modern areas, and land won back from other Romans doesn\'t count.',
  deaths: 'The dead of a reign\'s wars and massacres as the sources give them. Most are ancient claims that historians think too high, and each page says what was counted and what historians make of it.',
  years: 'Counted from the day they took power to the day they lost it, where the sources give the dates. The legendary kings come last, since their reigns come from tradition alone.',
};

/** the note under the sort: with only the stories kept there are no grey rows to explain */
export function measureNote(key: SortKey, storied: boolean): string {
  return key === 'time' && storied ? `${IN_ORDER} Each of these has a story.` : MEASURE_NOTES[key];
}

/** what the noughts are called under each measure */
export const NOUGHT_TITLES: Readonly<Record<Exclude<SortKey, 'time'>, string>> = {
  land: 'Won no land',
  deaths: 'Fought no war',
  // never reached: a reign of no length has no fair figure (listModel)
  years: 'No time at all',
};

/** what the rows after the divider have in common */
export const UNKNOWN_TITLES: Readonly<Record<Exclude<SortKey, 'time'>, string>> = {
  land: 'No fair figure',
  deaths: 'No fair figure',
  years: 'The legendary kings',
};

/** the rulers the chain plays, in the order it plays them (storyOrder): every one whose story is written */
function chainLine(roster: readonly Ruler[], has: (id: string) => boolean): Ruler[] {
  return storyOrder(roster).filter((r) => has(r.id));
}

/**
 * the ruler the chain starts from: the page that's open, else the first story not yet seen to its
 * end (all of them run over two hours, so nobody sees them in one sitting), else, with every one
 * seen, the first again. "first" is by the order the stories are told in (storyOrder), which is
 * also where the player goes next (nextStory in player/model.ts)
 */
export function chainStart(roster: readonly Ruler[], open: string | null, has: (id: string) => boolean, finished: ReadonlySet<string> = new Set()): string | null {
  const line = chainLine(roster, has);
  if (open && line.some((r) => r.id === open)) return open;
  return (line.find((r) => !finished.has(r.id)) ?? line[0])?.id ?? null;
}

/** what the chain's button says: where it starts, when that is not the first story */
export function chainWords(roster: readonly Ruler[], start: string | null, has: (id: string) => boolean): string {
  const line = chainLine(roster, has);
  const from = line.find((r) => r.id === start);
  return !from || from === line[0] ? 'Play them in order' : `Play them in order, from ${from.name}`;
}

/** the rulers the list keeps when only those with a story are asked for */
export function withStory(roster: readonly Ruler[], has: (id: string) => boolean): Ruler[] {
  return roster.filter((r) => r.tier === 'featured' && has(r.id));
}

/** how a story is drawn, in a reader's words, after "the story is told": each has a look of its own age */
export const LOOKS: Readonly<Record<StyleId, string>> = {
  cinema: 'as a film, in painted silhouettes',
  'vase-black': 'as a black-figure vase painting',
  'vase-red': 'as a red-figure vase painting',
  relief: 'as a carved marble relief',
  mosaic: 'as a floor mosaic',
  'gold-mosaic': 'in gold mosaic, like a church vault',
  fresco: 'as a Roman wall painting',
  coin: 'in struck coins',
  papyrus: 'in ink on papyrus',
  ink: 'in pen and ink',
  theatre: 'as a farce on a lit stage',
  shadow: 'as a shadow-puppet play',
  blueprint: "as an architect's plans",
  stone: 'in carved stone',
  woodcut: 'as an old woodcut',
};

/** a story's length as the list's mark says it: '4 min', '2.5 min' */
export function storyLength(minutes: number): string {
  return `${minutes % 1 === 0 ? minutes.toFixed(0) : minutes.toFixed(1)} min`;
}
