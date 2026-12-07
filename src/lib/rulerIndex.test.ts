// which story the reading and a power's panel offer: only a featured ruler's whose story is written,
// the one reigning in the year on screen where several could be, the nearest in time for a power

import { describe, expect, it } from 'vitest';
import { ROSTER } from '../rulers/roster';
import { offersOf, storyIndexOf } from '../rulers/offers';
import { OFFERS } from '../rulers/offers.gen';
import { hasStory } from '../rulers/stories';
import { buildRulerIndex } from './rulerIndex';
import { EVENTS } from '../data/events';
import { storyMinutes } from './rulers';

const ALL = () => true;

describe('the rulers’ index', () => {
  it('knows every ruler, and plays only a featured one whose story is written', () => {
    const ix = buildRulerIndex(ROSTER, (id) => id === 'trajan');
    for (const r of ROSTER) expect(ix.known(r.id), r.id).toBe(true);
    expect(ix.known('napoleon')).toBe(false);
    expect(ix.known('constructor')).toBe(false);
    expect(ix.playable('trajan')).toBe(true);
    expect(ix.playable('hadrian')).toBe(false);
    // a grey ruler never plays, written or not
    const grey = ROSTER.find((r) => r.tier === 'grey')!;
    expect(buildRulerIndex(ROSTER, ALL).playable(grey.id)).toBe(false);
  });

  it('offers a story for an event among a featured ruler’s events, and for no other', () => {
    const ix = buildRulerIndex(ROSTER, ALL);
    const trajan = ROSTER.find((r) => r.id === 'trajan')!;
    for (const id of trajan.events) {
      const e = EVENTS.find((x) => x.id === id);
      expect(e, id).toBeDefined();
      const o = ix.forEvent(id, e!.year);
      expect(o, id).not.toBeNull();
    }
    expect(ix.forEvent('dacian-wars-101ce', 101)).toEqual({ id: 'trajan', name: 'Trajan', minutes: 5 });
    expect(ix.forEvent('no-such-event', 101)).toBeNull();
    // nothing written, nothing offered
    expect(buildRulerIndex(ROSTER, () => false).forEvent('dacian-wars-101ce', 101)).toBeNull();
  });

  it('offers the ruler reigning that year when an event is in two rulers’ stories', () => {
    const ix = buildRulerIndex(ROSTER, ALL);
    const shared = new Map<string, string[]>();
    for (const r of ROSTER) if (r.tier === 'featured') for (const e of r.events) shared.set(e, [...(shared.get(e) ?? []), r.id]);
    for (const [eventId, ids] of shared) {
      if (ids.length < 2) continue;
      const e = EVENTS.find((x) => x.id === eventId);
      if (!e) continue;
      const reigning = ids.map((id) => ROSTER.find((r) => r.id === id)!).filter((r) => e.year >= r.from && e.year <= r.to);
      const o = ix.forEvent(eventId, e.year)!;
      if (reigning.length) expect(reigning.map((r) => r.id), eventId).toContain(o.id);
      else expect(o.id, eventId).toBe(ids[0]);
    }
  });

  it('offers Macedon’s, Epirus’s and the Ptolemies’ rulers on their powers’ panels', () => {
    const ix = buildRulerIndex(ROSTER, ALL);
    expect(ix.forPolity('argead-macedon', -330)?.id).toBe('alexander');
    expect(ix.forPolity('argead-macedon', -340)?.id).toBe('philip-ii');
    // outside every reign, the nearest in time: before Philip, Philip; after Alexander, Alexander
    expect(ix.forPolity('argead-macedon', -500)?.id).toBe('philip-ii');
    expect(ix.forPolity('epirus', -280)?.id).toBe('pyrrhus');
    expect(ix.forPolity('ptolemaic', -200)?.id).toBe('cleopatra');
    expect(ix.forPolity('seleucid', -200)).toBeNull();
    expect(ix.forPolity('nowhere', 0)).toBeNull();
    expect(buildRulerIndex(ROSTER, () => false).forPolity('epirus', -280)).toBeNull();
  });

  it('says a story’s length the way the reading does', () => {
    expect(storyMinutes(4)).toBe('4 min');
    expect(storyMinutes(3.5)).toBe('3.5 min');
    expect(storyMinutes(10)).toBe('10 min');
  });

  it('has the reading’s small index in step with the roster and the stories written', () => {
    // the reading loads src/rulers/offers.gen.ts instead of the roster. when this fails the roster
    // or the stories changed since it was written: run npm run build:rulers (node
    // scripts/build-ruler-index.mjs) and keep the file it writes
    expect(OFFERS, 'src/rulers/offers.gen.ts is out of date: run npm run build:rulers').toEqual(offersOf(ROSTER, hasStory));
  });

  it('answers the reading as the roster’s own index does, for every event and every power', () => {
    const small = storyIndexOf(offersOf(ROSTER, () => true));
    const whole = buildRulerIndex(ROSTER, () => true);
    for (const e of EVENTS) expect(small.forEvent(e.id, e.year), e.id).toEqual(whole.forEvent(e.id, e.year));
    const powers = [...new Set(ROSTER.map((r) => r.polity).filter((p): p is string => !!p)), 'nowhere'];
    for (const p of powers) for (const y of [-600, -350, -330, -280, -200, -40, 0, 300]) expect(small.forPolity(p, y), `${p} ${y}`).toEqual(whole.forPolity(p, y));
    for (const r of ROSTER) {
      expect(small.known(r.id), r.id).toBe(true);
      expect(small.playable(r.id), r.id).toBe(whole.playable(r.id));
    }
    for (const id of ['napoleon', 'constructor', '__proto__', 'toString']) {
      expect(small.known(id), id).toBe(false);
      expect(small.playable(id), id).toBe(false);
      expect(small.forEvent(id, 0), id).toBeNull();
      expect(small.forPolity(id, 0), id).toBeNull();
    }
  });

  it('keeps the reading’s index small: a few kilobytes, not the roster', async () => {
    const [fs, url] = ['node:fs', 'node:url'];
    const { readFileSync } = (await import(/* @vite-ignore */ fs)) as { readFileSync: (p: string, enc: 'utf8') => string };
    const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
    const text = readFileSync(fileURLToPath(new URL('../rulers/offers.gen.ts', import.meta.url)), 'utf8');
    // every story written (34 or so) with its events and powers stays well under this
    expect(text.length).toBeLessThan(16_000);
    expect(text).not.toMatch(/^import (?!type )/m);
  });
});
