// what the app outside the rulers view needs to know about the rulers: who exists, whose story is
// written, and which story an event or a power of the wider world leads to. it brings the roster
// (about 120 KB) with it, so nothing in first paint imports it: rulers.ts loads it at idle, and
// src/lib/firstPaint.test.ts fails if a first-paint module ever imports it

import { ROSTER } from '../rulers/roster';
import { hasStory } from '../rulers/stories';
import type { Ruler } from '../rulers/types';

/** a story the reading can offer: whose, and how long */
export interface StoryOffer {
  readonly id: string;
  readonly name: string;
  readonly minutes: number;
}

export interface RulerIndex {
  /** every ruler, in time order */
  readonly all: readonly Ruler[];
  byId(id: string): Ruler | undefined;
  /** the roster has this id */
  known(id: string): boolean;
  /** a featured ruler whose story is written */
  playable(id: string): boolean;
  /** the story an event in the reading leads to: the ruler whose events it is among (the one reigning that year, if several) */
  forEvent(eventId: string, year: number): StoryOffer | null;
  /** the story a power of the wider world leads to: its ruler reigning that year, else the one nearest in time */
  forPolity(polityId: string, year: number): StoryOffer | null;
}

const offer = (r: Ruler): StoryOffer => ({ id: r.id, name: r.name, minutes: r.story?.minutes ?? 0 });

// how far a year lies outside a reign (0 inside it)
const distance = (r: Ruler, year: number) => (year < r.from ? r.from - year : year > r.to ? year - r.to : 0);

function nearest(list: readonly Ruler[], year: number): Ruler | null {
  let best: Ruler | null = null;
  for (const r of list) if (!best || distance(r, year) < distance(best, year)) best = r;
  return best;
}

export function buildRulerIndex(roster: readonly Ruler[] = ROSTER, written: (id: string) => boolean = hasStory): RulerIndex {
  const byId = new Map(roster.map((r) => [r.id, r]));
  const playable = (r: Ruler | undefined): r is Ruler => !!r && r.tier === 'featured' && !!r.story && written(r.id);
  const stories = roster.filter((r) => playable(r));
  const byEvent = new Map<string, Ruler[]>();
  const byPolity = new Map<string, Ruler[]>();
  for (const r of stories) {
    for (const e of r.events) byEvent.set(e, [...(byEvent.get(e) ?? []), r]);
    if (r.polity) byPolity.set(r.polity, [...(byPolity.get(r.polity) ?? []), r]);
  }
  return {
    all: roster,
    byId: (id) => byId.get(id),
    known: (id) => byId.has(id),
    playable: (id) => playable(byId.get(id)),
    forEvent(eventId, year) {
      const list = byEvent.get(eventId);
      if (!list?.length) return null;
      // the one reigning that year; or the first whose events name it (an event a ruler's life
      // leads into, told before his reign: Caesar's Gaul)
      return offer(list.find((r) => distance(r, year) === 0) ?? list[0]);
    },
    forPolity(polityId, year) {
      const r = nearest(byPolity.get(polityId) ?? [], year);
      return r ? offer(r) : null;
    },
  };
}
