// where a bare address opens: the event in the address, else the one this browser last had open.
// the stored one goes through the same reading as the address, so an event that is told inside
// another entry now opens that entry, not the first event of all

import { afterEach, describe, expect, it, vi } from 'vitest';
import { EVENTS } from '../data/events';
import { MOVED } from '../data/events/moved';
import { initialIndex, isCovered, opensOnOpening, settledAtStart, type Overlays } from './useAppState';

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

describe('a first visit’s opening', () => {
  const cannae = '?e=cannae-216bce';
  it('opens a first visit with no address, and never a returning one', () => {
    expect(opensOnOpening('', false)).toBe(true);
    expect(opensOnOpening('', true)).toBe(false);
  });

  it('stays away from a link to an event, and opens over a link to one that isn’t there', () => {
    expect(opensOnOpening(cannae, false)).toBe(false);
    expect(opensOnOpening('?e=no-such-event', false)).toBe(true);
    expect(opensOnOpening('?e=no-such-event', true)).toBe(true);
  });

  it('stays away from a link to the rulers, a ruler or a story, on a first visit too', () => {
    for (const q of ['?r=', '?r', '?r=trajan', '?r=trajan&play', '?r=Trajan', '?e=no-such-event&r=trajan', `${cannae}&r=`, '?r=no-such-ruler']) {
      expect(opensOnOpening(q, false), q).toBe(false);
      expect(settledAtStart(q, false), q).toBe(true);
    }
  });

  it('takes an r that can’t be an id for no address at all', () => {
    for (const q of ['?r=%3Cscript%3E', '?r=../x', `?r=${'a'.repeat(97)}`, '?r=-', '?play']) {
      expect(opensOnOpening(q, false), q).toBe(true);
      expect(settledAtStart(q, false), q).toBe(false);
    }
  });

  it('counts the open event as the reader’s place at once for a link or a returning visitor', () => {
    expect(settledAtStart('', false)).toBe(false);
    expect(settledAtStart('', true)).toBe(true);
    expect(settledAtStart(cannae, false)).toBe(true);
  });
});

describe('what covers the reading', () => {
  const NONE: Overlays = {
    opening: false,
    showLanding: false,
    showMisconceptions: false,
    showGlance: false,
    showAbout: false,
    showPalette: false,
    showHelp: false,
    rulers: null,
    story: null,
  };

  it('is nothing when nothing is open', () => {
    expect(isCovered(NONE)).toBe(false);
  });

  it('is every sheet, the opening, the rulers and a story, each alone', () => {
    const on: Record<keyof Overlays, unknown> = {
      opening: true,
      showLanding: true,
      showMisconceptions: true,
      showGlance: true,
      showAbout: true,
      showPalette: true,
      showHelp: true,
      rulers: { ruler: null },
      story: { id: 'trajan', chain: false, bare: true },
    };
    for (const k of Object.keys(NONE) as (keyof Overlays)[]) expect(isCovered({ ...NONE, [k]: on[k] }), k).toBe(true);
    // a ruler's page as much as the list
    expect(isCovered({ ...NONE, rulers: { ruler: 'trajan' } })).toBe(true);
  });

  // the hook itself needs a page to run in, so these read its source: the one list of what
  // covers the reading, and Escape's close-all closing every part of it
  async function source(): Promise<string> {
    const [fs, url] = ['node:fs', 'node:url'];
    const { readFileSync } = (await import(/* @vite-ignore */ fs)) as { readFileSync: (p: string, enc: 'utf8') => string };
    const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
    return readFileSync(fileURLToPath(new URL('./useAppState.ts', import.meta.url)), 'utf8');
  }

  it('is worked out in one place, which names every overlay', async () => {
    const text = await source();
    const line = text.split('\n').find((l) => /const covered = /.test(l));
    expect(line).toBeDefined();
    expect(line).toContain('isCovered(');
    for (const k of Object.keys(NONE)) expect(line, k).toMatch(new RegExp(`\\b${k}\\b`));
  });

  it('closes every overlay on Escape’s close-all, the rulers and a story with their address', async () => {
    const text = await source();
    const body = /const closeAllOverlays = useCallback\(\(\) => \{([\s\S]*?)\n {2}\}, \[/.exec(text)?.[1];
    expect(body).toBeDefined();
    for (const k of ['showHelp', 'showLanding', 'showMisconceptions', 'showGlance', 'showAbout', 'showPalette']) {
      expect(body, k).toContain(`set${k.charAt(0).toUpperCase()}${k.slice(1)}(false)`);
    }
    expect(body).toContain('moveLayers(NO_LAYERS)');
  });
});
