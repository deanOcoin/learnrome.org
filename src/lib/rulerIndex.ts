// the whole roster for the app outside the rulers view: search lists every ruler, and an address
// naming a ruler is checked against it. it brings the roster (about 120 KB) with it, so nothing in
// first paint imports it, and the reading doesn't wait on it: the reading's offers come from the small
// generated index (src/rulers/offers.gen.ts). src/lib/firstPaint.test.ts fails if a first-paint
// module ever imports this

import { offersOf, storyIndexOf, type StoryIndex } from '../rulers/offers';
import { ROSTER } from '../rulers/roster';
import { hasStory } from '../rulers/stories';
import type { Ruler } from '../rulers/types';

export type { StoryIndex, StoryOffer } from '../rulers/offers';

export interface RulerIndex extends StoryIndex {
  /** every ruler, in time order */
  readonly all: readonly Ruler[];
  byId(id: string): Ruler | undefined;
}

export function buildRulerIndex(roster: readonly Ruler[] = ROSTER, written: (id: string) => boolean = hasStory): RulerIndex {
  const byId = new Map(roster.map((r) => [r.id, r]));
  // the same lookups the reading's small index makes, from the same data, so the two never disagree
  return { ...storyIndexOf(offersOf(roster, written)), all: roster, byId: (id) => byId.get(id) };
}
