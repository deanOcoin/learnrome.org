// what a move through time did to the map, read off the control timeline: what changed between
// two moments (and how the reader is told it), the last change before a quiet event, and what an
// era holds. pure, so the reader can say it in words and the tests can hold it to the data

import type { ControlChange, ControlTimeline } from './resolveControl';
import { yearsBetween } from './timeWords';
import { ALL_REGION_IDS, ERAS, formatYear, type ControlStatus, type EraId, type RomeEvent } from '../types';

/** the statuses that count as Rome's: held firmly, as a province, through a client, for a
 * moment, while fought over, or by Romans who had broken away */
export const ROMAN_STATUSES: ReadonlySet<ControlStatus> = new Set<ControlStatus>(['core', 'provincial', 'client', 'transient', 'contested', 'breakaway']);

export const isRoman = (s: ControlStatus): boolean => ROMAN_STATUSES.has(s);

/** what Rome holds, as the era band says it and a path's recap does: its own regions and its
 * clients, for good or for a moment. contested ground was in doubt that year and a breakaway state
 * answered to someone else, so neither is held, though a journey still counts both as Rome's */
export const HELD_STATUSES: ReadonlySet<ControlStatus> = new Set<ControlStatus>(['core', 'provincial', 'client', 'transient']);

/** how the map at b differs from the map at a, a being where the reader was */
export interface Journey {
  /** not Rome's at a, Rome's at b */
  cameUnder: ControlChange[];
  /** Rome's at a, not at b */
  left: ControlChange[];
  /** Rome's at neither end but Rome's for a while in between: won and lost again */
  cameAndWent: ControlChange[];
  /** Rome's at both ends but lost for a while in between, and won back */
  wonBack: ControlChange[];
  /** Rome's at neither, and different at b (a rival's hand, or coming into the story) */
  elsewhere: ControlChange[];
  /** Rome's at both, held differently (a province made core, a client annexed) */
  within: ControlChange[];
}

/** compares the resolved map at a with the map at b, in either direction of time. comparing the
 * two ends alone would hide a round trip (the West won and lost between Cannae and Justinian
 * would read as nothing lost), so what happened in between is looked at too. regions come in
 * the order the corpus lists them, which keeps neighbours together */
export function diffBetween(timeline: ControlTimeline, a: number, b: number): Journey {
  const was = timeline.stateAt(a);
  const now = timeline.stateAt(b);
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  // whether the region held a Roman status, or a non-Roman one, at some event strictly between
  const between = (region: (typeof ALL_REGION_IDS)[number], roman: boolean) =>
    timeline.historyOf(region).some((h) => h.index > lo && h.index < hi && isRoman(h.to) === roman);
  const out: Journey = { cameUnder: [], left: [], cameAndWent: [], wonBack: [], elsewhere: [], within: [] };
  for (const region of ALL_REGION_IDS) {
    const from = was[region];
    const to = now[region];
    const c = { region, from, to };
    if (isRoman(to) && !isRoman(from)) out.cameUnder.push(c);
    else if (isRoman(from) && !isRoman(to)) out.left.push(c);
    else if (isRoman(from)) {
      if (between(region, false)) out.wonBack.push(c);
      else if (from !== to) out.within.push(c);
    } else if (between(region, true)) out.cameAndWent.push(c);
    else if (from !== to) out.elsewhere.push(c);
  }
  return out;
}

/** a jump from event `from` to event `to` in either direction, compared in time order: going
 * back, the reader is at the earlier end */
export const journeyBetween = (timeline: ControlTimeline, from: number, to: number): Journey =>
  from > to ? diffBetween(timeline, to, from) : diffBetween(timeline, from, to);

/** the groups a journey's regions fall in, each headed by what happened to them, the same either
 * way through time. a round trip's regions are named alone, under where they ended up */
export const JOURNEY_GROUPS: readonly { key: keyof Journey; label: string; roundTrip: boolean }[] = [
  { key: 'cameUnder', label: 'Came under Rome', roundTrip: false },
  { key: 'left', label: 'Left Rome', roundTrip: false },
  { key: 'cameAndWent', label: 'Won by Rome and lost again', roundTrip: true },
  { key: 'wonBack', label: 'Lost and won back', roundTrip: true },
  { key: 'elsewhere', label: "Changed outside Rome's lands", roundTrip: false },
  { key: 'within', label: "Still Rome's, held differently", roundTrip: false },
];

/**
 * the line the 'On the globe' card opens with after a jump: 'Since 216 BCE, where you were, 41
 * regions came under Rome, 1 was won and lost again, and 9 others changed on the map.' told as
 * history, in time order and the past tense, whichever way the reader went: going back ('Back from
 * 9 CE, where you were. In the years between, …') the same words say why the map has just lost
 * what it had ('between now and then' left the reader to work out which was which). '' when
 * nothing changed, which the card already says in its own words
 */
export function journeyLine(events: readonly RomeEvent[], from: number, to: number, d: Journey): string {
  const g = d.cameUnder.length;
  const l = d.left.length;
  const w = d.cameAndWent.length;
  const r = d.wonBack.length;
  const o = d.elsewhere.length + d.within.length;
  const parts: string[] = [];
  // the first clause says what is counted, and whose, and the rest lean on it. a count never ends a
  // line apart from what it counts
  const count = (k: number) => (parts.length ? `${k}` : `${k}\u00a0${k === 1 ? 'region' : 'regions'}`);
  const rome = (by: string) => (parts.length ? '' : ` ${by} Rome`);
  const was = (k: number) => (k === 1 ? 'was' : 'were');
  const others = (k: number) => `${k}\u00a0${k === 1 ? 'other' : 'others'} changed on the map`;
  if (g) parts.push(`${count(g)} came under Rome`);
  if (l) parts.push(`${count(l)} ${was(l)} lost${rome('to')}`);
  else if (g && !w && !r) parts.push('none were lost');
  if (w) parts.push(`${count(w)} ${was(w)} won${rome('by')} and lost again`);
  if (r) parts.push(`${count(r)} ${was(r)} lost${rome('to')} and won back`);
  if (o) parts.push(parts.length ? others(o) : `no region came under Rome or left it, but ${others(o)}`);
  if (!parts.length) return '';
  const said = parts.length < 2 ? parts[0] : `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`;
  // nor a year apart from its era
  const when = formatYear(events[from].year).replace(' ', '\u00a0');
  if (from < to) return `Since ${when}, where you were, ${said}.`;
  const between = Math.abs(yearsBetween(events[to].year, events[from].year)) > 1 ? 'In the years between' : 'In between';
  return `Back from ${when}, where you were. ${between}, ${said}.`;
}

export interface LastChange {
  /** the event that made it */
  index: number;
  /** what it changed: only the changes that touch Rome when there are any */
  changes: ControlChange[];
}

const touchesRome = (c: ControlChange) => isRoman(c.from) || isRoman(c.to);

// one pass per corpus: for every event, the nearest earlier one that moved a frontier. a change
// that touches Rome wins over a nearer one that only shuffles rivals or brings a region into the
// story, which reads oddly as 'the last change'
const lastCache = new WeakMap<ControlTimeline, { events: readonly RomeEvent[]; table: (LastChange | null)[] }>();

/** the last change to the map before event i, or null when nothing has moved yet */
export function lastChangeBefore(timeline: ControlTimeline, events: readonly RomeEvent[], i: number): LastChange | null {
  let hit = lastCache.get(timeline);
  if (!hit || hit.events !== events) {
    const table: (LastChange | null)[] = [];
    let roman: LastChange | null = null;
    let any: LastChange | null = null;
    for (let j = 0; j < events.length; j++) {
      table.push(roman ?? any);
      const diff = timeline.diffAt(j);
      if (diff.length === 0) continue;
      const mine = diff.filter(touchesRome);
      if (mine.length) roman = { index: j, changes: mine };
      any = { index: j, changes: diff };
    }
    hit = { events, table };
    lastCache.set(timeline, hit);
  }
  return hit.table[Math.max(0, Math.min(i, hit.table.length - 1))] ?? null;
}

export type Era = (typeof ERAS)[number];

export interface EraFacts {
  era: Era;
  /** the era's first and last event, and how many it has */
  first: number;
  last: number;
  count: number;
  /** regions Rome holds (HELD_STATUSES) at the era's first event and at its last */
  heldAtStart: number;
  heldAtEnd: number;
  /** the year the last count holds by: the end of the era's last event, which can fall well
   * short of the era's stated end (the epilogue runs to 1453, its last event to 565) */
  endYear: number;
  /** the era's turning points (weight 3), in order */
  turningPoints: number[];
}

const heldCount = (state: Record<string, ControlStatus>) => Object.values(state).filter((s) => HELD_STATUSES.has(s)).length;
// keyed on the timeline, as the last-change table is: the counts are read off it
const eraCache = new WeakMap<ControlTimeline, { events: readonly RomeEvent[]; byEra: Map<EraId, EraFacts> }>();

/** what the era of event i holds, worked out once per corpus */
export function eraFacts(timeline: ControlTimeline, events: readonly RomeEvent[], era: EraId): EraFacts | null {
  let hit = eraCache.get(timeline);
  if (!hit || hit.events !== events) {
    const byEra = new Map<EraId, EraFacts>();
    for (const e of ERAS) {
      const idx: number[] = [];
      events.forEach((ev, i) => {
        if (ev.era === e.id) idx.push(i);
      });
      if (idx.length === 0) continue;
      const first = idx[0];
      const last = idx[idx.length - 1];
      byEra.set(e.id, {
        era: e,
        first,
        last,
        count: idx.length,
        heldAtStart: heldCount(timeline.stateAt(first)),
        heldAtEnd: heldCount(timeline.stateAt(last)),
        endYear: events[last].yearEnd ?? events[last].year,
        turningPoints: idx.filter((i) => events[i].weight === 3),
      });
    }
    hit = { events, byEra };
    eraCache.set(timeline, hit);
  }
  return hit.byEra.get(era) ?? null;
}

/**
 * up to n of the era's turning points after event i, spread across the era rather than bunched
 * at its start, so the four say something about the whole of it
 */
export function turningPointsAhead(facts: EraFacts, i: number, n = 4): number[] {
  const ahead = facts.turningPoints.filter((t) => t > i);
  if (ahead.length <= n) return ahead;
  const picked = new Set<number>();
  for (let k = 0; k < n; k++) picked.add(ahead[Math.round((k * (ahead.length - 1)) / (n - 1))]);
  return [...picked];
}
