// where a bare address opens: the event in the address, else the one this browser last had open.
// the stored one goes through the same reading as the address, so an event that is told inside
// another entry now opens that entry, not the first event of all

import { afterEach, describe, expect, it, vi } from 'vitest';
import { EVENTS } from '../data/events';
import { MOVED } from '../data/events/moved';
import { initialIndex } from './useAppState';

function browser(search: string, last: string | null) {
  vi.stubGlobal('window', {
    location: { search },
    localStorage: {
      getItem: (k: string) => (k === 'learnrome:last-event' ? last : null),
      setItem: () => {},
      removeItem: () => {},
    },
  });
}

afterEach(() => vi.unstubAllGlobals());

describe('the event a bare address opens', () => {
  it('opens the entry that tells a moved event this browser last had open', () => {
    const moved = Object.entries(MOVED);
    expect(moved.length).toBeGreaterThan(0);
    for (const [old, now] of moved) {
      browser('', old);
      expect(EVENTS[initialIndex()].id, old).toBe(now);
    }
  });

  it('opens the stored event when it is one of today’s', () => {
    browser('', EVENTS[7].id);
    expect(initialIndex()).toBe(7);
  });

  it('lets the address win, and starts at the first event with nothing to go on', () => {
    browser(`?e=${EVENTS[3].id}`, EVENTS[7].id);
    expect(initialIndex()).toBe(3);
    browser('', null);
    expect(initialIndex()).toBe(0);
    browser('', 'not an event');
    expect(initialIndex()).toBe(0);
  });
});
