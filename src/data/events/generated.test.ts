// edit an era file and forget npm run build:corpus, and the app serves stale text
// while every content validator still passes. this is what makes that loud.

import { describe, expect, it } from 'vitest';
import { FULL_EVENTS, PROSE_KEYS } from './full';
import { EVENTS, READ_MINUTES } from './index';
import { readMinutes } from './readTime';
import { PROSE_ERAS, importProse } from './generated/prose-index.gen';
import { corpusCityLinks } from '../../lib/cityLinks';
import { WORLD_MODULES } from '../world/regions';
import cityReview from './generated/city-links.review.md?raw';

describe('generated corpus is current', () => {
  it('light index has every event, in the same order', () => {
    expect(EVENTS.length).toBe(FULL_EVENTS.length);
    expect(EVENTS.map((e) => e.id)).toEqual(FULL_EVENTS.map((e) => e.id));
  });

  it('light index matches the authored source field for field, minus prose', () => {
    FULL_EVENTS.forEach((full, i) => {
      const expected: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(full)) {
        if (!(PROSE_KEYS as readonly string[]).includes(k)) expected[k] = v;
      }
      expect(EVENTS[i], `${full.id} drifted — run npm run build:corpus`).toEqual(expected);
    });
  });

  it('reading times match the prose they were counted from', () => {
    for (const full of FULL_EVENTS) {
      expect(READ_MINUTES[full.id], `${full.id} reading time drifted — run npm run build:corpus`).toBe(readMinutes(full));
    }
    expect(Object.keys(READ_MINUTES).length).toBe(FULL_EVENTS.length);
  });

  it('light index carries no prose (that is the entire point)', () => {
    for (const e of EVENTS) {
      for (const k of PROSE_KEYS) {
        expect((e as unknown as Record<string, unknown>)[k], `${e.id} still carries ${k}`).toBeUndefined();
      }
    }
  });

  it('every event has prose in its era chunk, matching the source exactly', async () => {
    const loaded: Record<string, Record<string, unknown>> = {};
    for (const era of PROSE_ERAS) loaded[era] = (await importProse(era)).default;

    for (const full of FULL_EVENTS) {
      const chunk = loaded[full.era];
      expect(chunk, `no prose chunk for era ${full.era}`).toBeTruthy();
      const prose = chunk[full.id] as Record<string, unknown>;
      expect(prose, `${full.id} missing from prose-${full.era}`).toBeTruthy();
      expect(prose.body).toBe(full.body);
      expect(prose.whyItMatters).toBe(full.whyItMatters);
      expect(prose.sources).toEqual(full.sources);
      expect(prose.misconception).toEqual(full.misconception);
    }
  });

  it('prose chunks contain nothing that is not in the corpus', async () => {
    const ids = new Set(FULL_EVENTS.map((e) => e.id));
    for (const era of PROSE_ERAS) {
      const chunk = (await importProse(era)).default;
      for (const id of Object.keys(chunk)) {
        expect(ids.has(id), `stale prose entry ${id} in prose-${era} — run npm run build:corpus`).toBe(true);
      }
    }
  });

  // the cities each body links are worked out by the build from the corpus, the world's places
  // and the tables. this pins them: a change to any of the three shows as a diff of the review
  // file in the commit
  it('city links and their review file match what the rules make of the corpus', async () => {
    const { byEvent, review } = corpusCityLinks(FULL_EVENTS, WORLD_MODULES);
    for (const era of PROSE_ERAS) {
      const chunk = (await importProse(era)).default;
      for (const [id, prose] of Object.entries(chunk)) {
        if (byEvent[id]) expect(prose.cities, `${id} cities drifted — run npm run build:corpus`).toEqual(byEvent[id]);
        else expect('cities' in prose, `${id} has stale cities — run npm run build:corpus`).toBe(false);
      }
    }
    expect(cityReview, 'city-links.review.md drifted — run npm run build:corpus').toBe(review);
  }, 120_000);
});
