// the reading's way to the stories, without the roster: which story an event or a power of the wider
// world leads to, who exists and whose story is written. made from the roster by
// scripts/build-ruler-index.mjs into offers.gen.ts (a few kilobytes), which the reading loads at idle;
// the roster itself (about 120 KB) comes only with the rulers sheet, search or a ruler's address.
// types only from elsewhere, so the generator can bundle this file on its own

import type { Ruler } from './types';

/** a story the reading can offer: whose, and how long */
export interface StoryOffer {
  readonly id: string;
  readonly name: string;
  readonly minutes: number;
}

/** what the reading asks of the rulers */
export interface StoryIndex {
  /** the roster has this id */
  known(id: string): boolean;
  /** a featured ruler whose story is written */
  playable(id: string): boolean;
  /** the story an event in the reading leads to: the ruler whose events it is among (the one reigning that year, if several) */
  forEvent(eventId: string, year: number): StoryOffer | null;
  /** the story a power of the wider world leads to: its ruler reigning that year, else the one nearest in time */
  forPolity(polityId: string, year: number): StoryOffer | null;
}

/** a story that can be offered: name, minutes, and the reign's first and last years */
export type OfferRow = readonly [name: string, minutes: number, from: number, to: number];

/** the index as data, as the generator writes it */
export interface Offers {
  /** every ruler's id, in the roster's order */
  readonly known: readonly string[];
  /** every featured ruler whose story is written, by id */
  readonly stories: Readonly<Record<string, OfferRow>>;
  /** event id to the stories whose events name it, in the roster's order */
  readonly events: Readonly<Record<string, readonly string[]>>;
  /** world polity to its rulers' stories, in the roster's order */
  readonly polities: Readonly<Record<string, readonly string[]>>;
}

/** the index's data from the roster and the stories written (the generator, and the test that it is current) */
export function offersOf(roster: readonly Ruler[], written: (id: string) => boolean): Offers {
  const stories: Record<string, OfferRow> = {};
  const events: Record<string, string[]> = {};
  const polities: Record<string, string[]> = {};
  for (const r of roster) {
    if (r.tier !== 'featured' || !r.story || !written(r.id)) continue;
    stories[r.id] = [r.name, r.story.minutes, r.from, r.to];
    for (const e of r.events) {
      const list = (events[e] ??= []);
      if (!list.includes(r.id)) list.push(r.id);
    }
    if (r.polity) (polities[r.polity] ??= []).push(r.id);
  }
  return { known: roster.map((r) => r.id), stories, events, polities };
}

// how far a year lies outside a reign (0 inside it)
const distance = (row: OfferRow, year: number) => (year < row[2] ? row[2] - year : year > row[3] ? year - row[3] : 0);
const own = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

/** the lookups over the data: the same answers the roster's own index gives (rulerIndex.ts uses these too) */
export function storyIndexOf(data: Offers): StoryIndex {
  const known = new Set(data.known);
  const offer = (id: string): StoryOffer => ({ id, name: data.stories[id][0], minutes: data.stories[id][1] });
  return {
    known: (id) => known.has(id),
    playable: (id) => own(data.stories, id),
    forEvent(eventId, year) {
      const list = own(data.events, eventId) ? data.events[eventId] : null;
      if (!list?.length) return null;
      // the one reigning that year; or the first whose events name it (an event a ruler's life
      // leads into, told before his reign: Caesar's Gaul)
      return offer(list.find((id) => distance(data.stories[id], year) === 0) ?? list[0]);
    },
    forPolity(polityId, year) {
      const list = own(data.polities, polityId) ? data.polities[polityId] : [];
      let best: string | null = null;
      for (const id of list) if (best === null || distance(data.stories[id], year) < distance(data.stories[best], year)) best = id;
      return best === null ? null : offer(best);
    },
  };
}
