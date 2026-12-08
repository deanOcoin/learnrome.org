// the rulers' stories a path passes, from the reading's index (src/lib/rulers.ts): what the
// chooser shows beside a path's stops, what its bar offers at a stop and what its recap names.
// nothing here imports the rulers; the index comes in at idle and these wait for it

import type { StoryIndex, StoryOffer } from './rulerIndex';
import type { RomeEvent } from '../types';

/** the story an event offers, as the reading offers it (the ruler reigning that year) */
export function storyAt(ix: StoryIndex | null, e: Pick<RomeEvent, 'id' | 'year'> | undefined): StoryOffer | null {
  return ix && e ? ix.forEvent(e.id, e.year) : null;
}

/** each story the stops offer, once, in the order the path meets them */
export function storiesOn(ix: StoryIndex | null, stops: readonly Pick<RomeEvent, 'id' | 'year'>[]): StoryOffer[] {
  const out: StoryOffer[] = [];
  const seen = new Set<string>();
  for (const e of stops) {
    const o = storyAt(ix, e);
    if (o && !seen.has(o.id)) {
      seen.add(o.id);
      out.push(o);
    }
  }
  return out;
}

/**
 * the event a story's coin stands on, by its index in the list: the first of the ruler's events
 * inside the reign, else the first. `keep` narrows the events it may stand on (the timeline keeps
 * those in the stretch it has opened up). one rule, so the phone's coin and the desktop's can't
 * drift onto different events
 */
export function standOf(
  ix: StoryIndex,
  offer: StoryOffer,
  at: ReadonlyMap<string, number>,
  events: readonly Pick<RomeEvent, 'year'>[],
  keep?: (i: number) => boolean
): number | undefined {
  const here = ix
    .eventsOf(offer.id)
    .map((id) => at.get(id))
    .filter((i): i is number => i !== undefined && (!keep || keep(i)))
    .sort((a, b) => a - b);
  return here.find((k) => events[k].year >= offer.from && events[k].year <= offer.to) ?? here[0];
}

/**
 * the event each story stands on in the whole list, by its index, as the timeline's coin stands in
 * an era opened up. the phone's list of every event marks these rows; every event of a reign
 * offering it would be half the list
 */
export function storyStands(ix: StoryIndex | null, events: readonly Pick<RomeEvent, 'id' | 'year'>[]): Map<number, StoryOffer> {
  const out = new Map<number, StoryOffer>();
  if (!ix) return out;
  const at = new Map(events.map((e, i) => [e.id, i]));
  for (const offer of ix.within(-Infinity, Infinity)) {
    const i = standOf(ix, offer, at, events);
    if (i !== undefined && !out.has(i)) out.set(i, offer);
  }
  return out;
}

/**
 * how many rulers have a story, as the opening and the first path's notes say it in words. a test
 * holds it to the index (offers.gen.ts), which first paint can't import
 */
export const STORY_COUNT = 34;
/** the same in words, as a sentence starts with it */
export const STORY_COUNT_WORDS = 'Thirty-four';

/** a ruler's small coin, drawn by the build beside their page (img-src 'self') */
export const coinSrc = (id: string) => `/rulers/${id}/coin-small.svg`;

/** 'Trajan’s story', as the list of every event names it on the row it stands on */
export const storyWords = (o: StoryOffer) => `${o.name}’s story`;

/** 'Watch Trajan’s story', the reading's own words for the offer */
export const watchWords = (o: StoryOffer) => `Watch ${storyWords(o)}`;
