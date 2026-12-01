import { describe, expect, it } from 'vitest';
import { FULL_EVENTS } from '../data/events/full';
import { TERMS } from '../data/terms';
import { plain } from '../components/Inline';
import { buildReadingIndex, searchReading } from './readingSearch';
import { findKey, findTargetOf } from './findHit';

const prose = Object.fromEntries(FULL_EVENTS.map((e) => [e.id, { body: e.body, whyItMatters: e.whyItMatters, sources: e.sources, misconception: e.misconception }]));
const index = buildReadingIndex(FULL_EVENTS, prose);

// the paragraph the reader marks data-find="<part>:<n>", split as the reader splits it
function paragraph(id: string, key: string): string {
  const e = FULL_EVENTS.find((x) => x.id === id)!;
  const [part, n] = key.split(':');
  const paras =
    part === 'body'
      ? e.body.split(/\n\s*\n/).filter(Boolean)
      : part === 'why'
        ? e.whyItMatters.split(/\n\s*\n/)
        : part === 'claim'
          ? [e.misconception!.claim]
          : [e.misconception!.correction];
  return plain(paras[Number(n)] ?? '');
}

describe('find target of a reading row', () => {
  it('is the row\'s entry, part and paragraph', () => {
    expect(findTargetOf({ part: 'why', paragraph: 2 }, 'a')).toEqual({ eventId: 'a', part: 'why', paragraph: 2 });
    expect(findKey({ part: 'correction', paragraph: 0 })).toBe('correction:0');
  });

  // the keys feat/search.mjs expects the reader to tint after Enter on these rows
  it('points romulus at the founding\'s first paragraph and the settlement\'s fourth', () => {
    const hits = searchReading(index, 'romulus', TERMS);
    const founding = hits.find((h) => FULL_EVENTS[h.index].id === 'rome-founding-753bce')!;
    const settlement = hits.find((h) => FULL_EVENTS[h.index].id === 'first-settlement-27bce')!;
    expect(findKey(findTargetOf(founding, 'rome-founding-753bce'))).toBe('body:0');
    expect(findKey(findTargetOf(settlement, 'first-settlement-27bce'))).toBe('body:3');
  });

  it('names a paragraph that holds the row\'s sentence, for every kind of row', () => {
    for (const q of ['romulus', 'nero fiddled', 'pax romana', 'what is a tribune', 'carthage', 'grain', 'odoacer', 'christian']) {
      for (const hit of searchReading(index, q, TERMS)) {
        const id = FULL_EVENTS[hit.index].id;
        const text = paragraph(id, findKey(findTargetOf(hit, id)));
        // the row's words, without the cut marks, stand in that paragraph
        for (const p of hit.pieces) {
          const t = p.text.replace(/…/g, '').trim();
          if (t) expect(text, `${q}: ${id}`).toContain(t);
        }
      }
    }
  });
});
