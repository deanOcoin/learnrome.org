// the reading's way to the stories, without the roster: which story an event or a power of the wider
// world leads to, who exists and whose story is written. made from the roster by
// scripts/build-ruler-index.mjs into offers.gen.ts (a few kilobytes), which the reading loads at idle;
// the roster itself (about 120 KB) comes only with the rulers sheet, search or a ruler's address.
// types only from elsewhere, so the generator can bundle this file on its own

import type { StyleId } from '../stage/script';
import type { Ruler } from './types';

/** a story the reading can offer: whose, how long, how it is told, and the reign's years */
export interface StoryOffer {
  readonly id: string;
  readonly name: string;
  readonly minutes: number;
  readonly look: StyleId;
  /** how it is told, in a few words after its length: '5 min, carved in marble relief' */
  readonly told: string;
  readonly from: number;
  readonly to: number;
}

// how each look is said on the reading's story card. a few words, a reader's words, about what
// the pictures are made of; the ruler's own page says it at more length (LOOKS in view/model.ts)
export const TOLD: Readonly<Record<StyleId, string>> = {
  cinema: 'told in painted silhouettes, like a film',
  'vase-black': 'painted on a black-figure pot',
  'vase-red': 'painted on a red-figure pot',
  relief: 'carved in marble relief',
  mosaic: 'laid in a floor mosaic',
  'gold-mosaic': 'set in gold mosaic',
  fresco: 'painted on a Roman wall',
  coin: 'struck on coins',
  papyrus: 'drawn in ink on papyrus',
  ink: 'drawn in pen and ink',
  theatre: 'played as a farce on a lit stage',
  shadow: 'played by shadow puppets',
  blueprint: 'drawn on an architect’s sheet',
  stone: 'cut in stone',
  woodcut: 'cut as an old woodcut',
};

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
  /** every story whose reign runs into these years, in the roster's order (an era's opening lists them) */
  within(from: number, to: number): StoryOffer[];
  /** the corpus events a story's ruler is among (the timeline's coin stands on one). not in time
   * order: an event an earlier ruler's story names too keeps that ruler's place, and the index has no years */
  eventsOf(id: string): readonly string[];
}

/** a story that can be offered: name, minutes, the reign's first and last years, and its look */
export type OfferRow = readonly [name: string, minutes: number, from: number, to: number, look: StyleId];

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
    stories[r.id] = [r.name, r.story.minutes, r.from, r.to, r.story.style];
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
  const offer = (id: string): StoryOffer => {
    const [name, minutes, from, to, look] = data.stories[id];
    return { id, name, minutes, look, told: TOLD[look] ?? '', from, to };
  };
  // each story's events, the other way round from the data's map
  const byStory = new Map<string, string[]>();
  for (const [e, ids] of Object.entries(data.events)) for (const id of ids) (byStory.get(id) ?? byStory.set(id, []).get(id)!).push(e);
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
    // a reign that only touches the years at an end (Caesar's ends in 44, as the Triumviral begins)
    // belongs to the era beside them
    within(from, to) {
      return Object.keys(data.stories)
        .filter((id) => data.stories[id][2] < to && data.stories[id][3] > from)
        .map(offer);
    },
    eventsOf: (id) => byStory.get(id) ?? [],
  };
}
