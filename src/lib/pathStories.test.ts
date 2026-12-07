import { describe, expect, it } from 'vitest';
import { EVENTS, eventIndexById } from '../data/events';
import { TOURS } from '../data/tours';
import { OFFERS } from '../rulers/offers.gen';
import { storyIndexOf } from '../rulers/offers';
import { STORY_COUNT, STORY_COUNT_WORDS, storiesOn, storyAt } from './pathStories';
import { GROWTH } from './useRomeGrows';

const ix = storyIndexOf(OFFERS);
const stopsOf = (id: string) => TOURS.find((t) => t.id === id)!.eventIds.map((e) => EVENTS[eventIndexById(e)]);

describe('the paths and the stories', () => {
  it('the opening counts the stories the index has, in words', () => {
    expect(Object.keys(OFFERS.stories).length).toBe(STORY_COUNT);
    // a new story changes both
    expect({ 34: 'Thirty-four' }[STORY_COUNT]).toBe(STORY_COUNT_WORDS);
  });

  it('the first path runs from the first event to the last, in time order', () => {
    const first = TOURS[0];
    expect(first.id).toBe('whole-thing');
    expect(first.eventIds[0]).toBe('iron-age-villages-1000bce');
    expect(first.eventIds[first.eventIds.length - 1]).toBe('east-continues-1453');
  });

  it('the first path passes the great stories', () => {
    const passed = storiesOn(ix, stopsOf('whole-thing')).map((o) => o.id);
    for (const id of ['romulus', 'alexander', 'julius-caesar', 'cleopatra', 'augustus', 'nero', 'trajan', 'hadrian', 'marcus-aurelius', 'diocletian', 'constantine-i', 'romulus-augustulus']) {
      expect(passed, id).toContain(id);
    }
  });

  it('the themed paths pass their rulers', () => {
    const on = (t: string) => storiesOn(ix, stopsOf(t)).map((o) => o.id);
    expect(on('greece-and-rome')).toEqual(expect.arrayContaining(['philip-ii', 'alexander', 'pyrrhus', 'cleopatra']));
    expect(on('republic-death')).toEqual(expect.arrayContaining(['sulla', 'julius-caesar']));
  });

  it('a note belongs to a stop of its path, says one short thing, and counts the stories right', () => {
    for (const t of TOURS) {
      for (const [id, note] of Object.entries(t.notes ?? {})) {
        expect(t.eventIds, `${t.id}: a note for ${id}, which isn't a stop`).toContain(id);
        expect(note.length, `${t.id}: ${id}`).toBeLessThan(130);
        expect(note).not.toMatch(/[\u2014\u2013]/);
      }
    }
    const story = Object.values(TOURS[0].notes ?? {}).find((n) => /animated story/.test(n));
    expect(story).toContain(STORY_COUNT_WORDS);
  });

  it('a stop offers the ruler reigning in its year, once a path', () => {
    expect(storyAt(ix, EVENTS[eventIndexById('actium-31bce')])?.id).toBe('cleopatra');
    expect(storyAt(null, EVENTS[0])).toBeNull();
    const ids = storiesOn(ix, stopsOf('republic-death')).map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('Rome grows through real events, in time order', () => {
    const at = GROWTH.map(eventIndexById);
    expect(at.every((i) => i >= 0)).toBe(true);
    for (let k = 1; k < at.length; k++) expect(at[k]).toBeGreaterThan(at[k - 1]);
  });
});
