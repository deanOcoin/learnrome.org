// where a bare address opens: the event in the address, else the one this browser last had open.
// the stored one goes through the same reading as the address, so an event that is told inside
// another entry now opens that entry, not the first event of all

import { afterEach, describe, expect, it, vi } from 'vitest';
import { EVENTS } from '../data/events';
import { MOVED } from '../data/events/moved';
import { OFFER_HOLD_LEAST, OFFER_HOLD_MS, holdDue, holdFor, holdGo, holdStop, initialIndex, isCovered, missedLink, offerOnce, opensOnOpening, settledAtStart, type Overlays } from './useAppState';
import { TOURS } from '../data/tours';
import { eventIndexById } from '../data/events';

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

  it('stays away from a link to an event, and from a link to one that isn’t there, which opens search on its words', () => {
    expect(opensOnOpening(cannae, false)).toBe(false);
    expect(opensOnOpening('?e=no-such-event', false)).toBe(false);
    expect(opensOnOpening('?e=no-such-event', true)).toBe(false);
    expect(missedLink('?e=caesar-crosses-rubicon')).toBe('caesar crosses rubicon');
    expect(missedLink('?e=%3Cb%3EHi%3C%2Fb%3E')).toBe('b hi b');
    expect(missedLink('?e=c%C3%A1diz')).toBe('cadiz');
    expect(missedLink('?e=diyarbak%C4%B1r')).toBe('diyarbakir');
    // nothing to search for: no search, the page as it would open
    expect(missedLink('?e=%3C%3E')).toBeNull();
    for (const q of ['', '?e=', cannae, '?e=cannae-216', '?e=no-such-event&r=trajan']) expect(missedLink(q), q).toBe(q === '?e=cannae-216' ? 'cannae 216' : null);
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


describe('playback holding at a story', () => {
  const offer = (id: string) => ({ id, name: id, minutes: 3.5, from: -753, to: -716 }) as never;
  // Romulus over two events, Numa at the next, nothing after
  const stories = {
    forEvent: (id: string) => (id === 'a' || id === 'b' ? offer('romulus') : id === 'c' ? offer('numa') : null),
  };

  it('offers each ruler once in a play-through, and again in the next', () => {
    const offered = new Set<string>();
    expect(offerOnce(stories, { id: 'a', year: -753 }, offered)?.id).toBe('romulus');
    // the same reign's next event: not again
    expect(offerOnce(stories, { id: 'b', year: -750 }, offered)).toBeNull();
    expect(offerOnce(stories, { id: 'c', year: -715 }, offered)?.id).toBe('numa');
    expect(offerOnce(stories, { id: 'd', year: -700 }, offered)).toBeNull();
    expect([...offered]).toEqual(['romulus', 'numa']);
    // play pressed somewhere else starts a new play-through with nothing remembered
    expect(offerOnce(stories, { id: 'b', year: -750 }, new Set())?.id).toBe('romulus');
  });

  it('holds for the step’s own time and six seconds more, then goes on', () => {
    const h = holdFor(4000, 1000);
    expect(OFFER_HOLD_MS).toBe(6000);
    expect(holdDue(h)).toBe(1000 + 4000 + OFFER_HOLD_MS);
  });

  it('stands while the pointer is on the offer, and picks up what was left when it goes', () => {
    let h = holdFor(4000, 0);
    h = holdStop(h, 3000);
    // nothing is due, however long the pointer stays
    expect(holdDue(h)).toBeNull();
    expect(h.left).toBe(7000);
    h = holdGo(h, 60_000);
    expect(holdDue(h)).toBe(67_000);
    // stopped twice or let go twice changes nothing
    expect(holdStop(holdStop(h, 61_000), 65_000).left).toBe(6000);
    expect(holdGo(h, 62_000)).toBe(h);
  });

  it('never goes on under the hand that has just left it', () => {
    let h = holdFor(4000, 0);
    h = holdStop(h, 9900);
    expect(h.left).toBe(100);
    h = holdGo(h, 20_000);
    expect(holdDue(h)).toBe(20_000 + OFFER_HOLD_LEAST);
    // a pointer that stays past the end leaves nothing negative
    expect(holdStop(holdFor(4000, 0), 99_000).left).toBe(0);
  });

  // the hook itself needs a page to run in, so these read its source, as the tests above do
  async function source(): Promise<string> {
    const [fs, url] = ['node:fs', 'node:url'];
    const { readFileSync } = (await import(/* @vite-ignore */ fs)) as { readFileSync: (p: string, enc: 'utf8') => string };
    const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
    return readFileSync(fileURLToPath(new URL('./useAppState.ts', import.meta.url)), 'utf8');
  }

  it('does not stop playback to make the offer', async () => {
    const text = await source();
    const body = /const o = offerOnce\(stories, EVENTS\[index\], offered\.current\);([\s\S]*?)\n {2}\}, \[index, arrival, stories\]\);/.exec(text)?.[1];
    expect(body).toBeDefined();
    expect(body).toContain('setPlayOffer(');
    expect(body).not.toContain('setPlaying(');
  });

  it('shows the Short reading while it plays and leaves the reader’s own choice alone', async () => {
    const text = await source();
    expect(text).toContain("shownDepth: playing ? ('brief' as ReadingDepth) : depth,");
    expect(text).toContain('ownDepth: depth,');
    // and `depth` itself is still the choice, for everything that asks what the reader picked
    expect(text).toMatch(/\n {4}depth,\n {4}ownDepth: depth,/);
    // what is stored is only ever what setDepth was given
    expect(text.match(/writeStored\(LS_DEPTH/g)?.length).toBe(1);
  });
});

describe('a path’s stops that are about the globe', () => {
  it('names only stops of its own path, each with a line to read there', () => {
    for (const t of TOURS) {
      for (const id of [...(t.globe ?? []), ...(t.wide ?? []), ...(t.reading ?? [])]) {
        expect(t.eventIds, `${t.id}: ${id}`).toContain(id);
        expect(eventIndexById(id), id).toBeGreaterThanOrEqual(0);
        expect(t.notes?.[id], `${t.id}: ${id} has no line`).toBeTruthy();
      }
      // the whole world is shown for a line about the globe, never for one about the reading
      for (const id of t.wide ?? []) expect(t.globe, `${t.id}: ${id}`).toContain(id);
      // and a line is about the globe or about the reading, not both
      for (const id of t.reading ?? []) expect(t.globe ?? [], `${t.id}: ${id}`).not.toContain(id);
    }
  });

  it('the first path folds a phone’s reading for stops 1, 2, 6, 7 and 8, and shows the whole world at 6', () => {
    const t = TOURS[0];
    const at = (id: string) => t.eventIds.indexOf(id) + 1;
    expect((t.globe ?? []).map(at).sort((a, b) => a - b)).toEqual([1, 2, 6, 7, 8]);
    expect((t.wide ?? []).map(at)).toEqual([6]);
    // Short and Full, and the pill under the title, are in the reading
    expect((t.reading ?? []).map(at)).toEqual([5]);
  });

  it('the first path’s lines are in American spelling and never send a reader to the arrows', () => {
    for (const note of Object.values(TOURS[0].notes ?? {})) {
      expect(note).not.toMatch(/colour/);
      expect(note).not.toMatch(/arrows/);
    }
  });
});
