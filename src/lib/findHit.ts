// where in an entry a reading row points. one line, kept apart from the palette so a test can say
// the target set for a row is that row's paragraph; the palette's chunk is its only user

import type { FindTarget } from './findTarget';
import type { ReadingHit } from './readingSearch';

/** where a reading row points: the entry, the part and the paragraph its sentence is in */
export function findTargetOf(hit: Pick<ReadingHit, 'part' | 'paragraph'>, eventId: string): FindTarget {
  return { eventId, part: hit.part, paragraph: hit.paragraph };
}

/** the key the reader puts on that paragraph (data-find) */
export const findKey = (t: Pick<FindTarget, 'part' | 'paragraph'>) => `${t.part}:${t.paragraph}`;
