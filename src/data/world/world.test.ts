// the generated world file has to match the authored modules, and every checkpoint
// the authors pinned has to have held when it was built (npm run build:world)

import { describe, expect, it } from 'vitest';
import { WORLD_MODULES } from './regions';
import { zones } from './horizon';
import raw from './generated/world.gen.json';
import rawNotes from './generated/world-notes.gen.json';
import { HORIZON_EVENTS } from './generated/horizon-events.gen';
import { horizonEvents } from './horizonEvents';
import { FULL_EVENTS } from '../events/full';
import bend from '../../../scripts/lib/bend.mjs?raw';
import rivers from '../terrain/generated/rivers.gen.json?raw';
import crests from '../../../scripts/seed/lines/crests.json?raw';
import walls from '../works/walls.ts?raw';

const seeds = import.meta.glob<string>('../../../scripts/seed/*.json', { query: '?raw', import: 'default', eager: true });

const generated = raw as unknown as {
  hash: string;
  checks: number;
  polities: { id: string; phases: { from: number; to: number }[] }[];
  places: { id: string; names: { from?: number }[] }[];
};

// keep in step with sourceHash() in scripts/build-world.mjs
function sourceHash(): string {
  const ordered = Object.keys(WORLD_MODULES)
    .sort()
    .map((k) => [k, WORLD_MODULES[k].polities, WORLD_MODULES[k].places, WORLD_MODULES[k].checks]);
  return fnv1a(JSON.stringify([ordered, zones]) + [bend, rivers, crests, walls, ...Object.keys(seeds).sort().map((k) => seeds[k])].join(''));
}

function fnv1a(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

describe('world layer', () => {
  it('generated file is current (run npm run build:world)', () => {
    expect(generated.hash).toBe(sourceHash());
  });

  // the words are compiled into a second file by the same run: it is current too, it has a
  // summary and a source for every polity, and nothing wordy is left in the file the globe loads
  it('the notes file is current and complete, and the globe\'s file carries none of it', () => {
    const notes = rawNotes as unknown as { hash: string; polities: Record<string, { summary: string; sources: string[]; phases?: string[] }>; places: Record<string, string>; zones: Record<string, { gloss: string }> };
    expect(notes.hash).toBe(sourceHash());
    for (const p of generated.polities) {
      const w = notes.polities[p.id];
      expect(w?.summary.length, p.id).toBeGreaterThan(20);
      expect(w.sources.length, p.id).toBeGreaterThan(0);
      if (w.phases) expect(w.phases.length, p.id).toBe(p.phases.length);
      expect(p, p.id).not.toHaveProperty('summary');
      expect(p, p.id).not.toHaveProperty('sources');
      for (const ph of p.phases) expect(ph, p.id).not.toHaveProperty('note');
    }
    for (const pl of generated.places) expect(pl, pl.id).not.toHaveProperty('note');
    for (const z of zones) expect(notes.zones[z.id]?.gloss, z.id).toBe(z.gloss);
    // every authored phase note and place note made it across
    const authored = Object.values(WORLD_MODULES);
    for (const p of authored.flatMap((m) => m.polities)) {
      p.phases.forEach((ph, i) => {
        if (ph.note) expect(notes.polities[p.id].phases?.[i], `${p.id} phase ${i}`).toBe(ph.note);
      });
    }
    for (const pl of authored.flatMap((m) => m.places)) {
      if (pl.note) expect(notes.places[pl.id], pl.id).toBe(pl.note);
    }
  });

  it('every authored checkpoint held at build time', () => {
    const total = Object.values(WORLD_MODULES).reduce((s, m) => s + m.checks.length, 0);
    expect(generated.checks).toBe(total);
  });

  it('polity phases are ordered and inside the range', () => {
    for (const p of generated.polities) {
      for (let i = 0; i < p.phases.length; i++) {
        const ph = p.phases[i];
        expect(ph.from <= ph.to, `${p.id} phase ${i}`).toBe(true);
        if (i > 0) expect(ph.from > p.phases[i - 1].to, `${p.id} phase ${i} overlaps`).toBe(true);
      }
    }
  });

  it('place names run forward in time', () => {
    for (const pl of generated.places) {
      for (let i = 2; i < pl.names.length; i++) {
        expect((pl.names[i].from ?? 0) > (pl.names[i - 1].from ?? 0), pl.id).toBe(true);
      }
    }
  });

  // the zones each event brings into view, which the reader says at first render
  describe('the horizon map', () => {
    it('is current (run npm run build:world)', () => {
      expect(HORIZON_EVENTS, 'run npm run build:world').toEqual(horizonEvents(FULL_EVENTS, zones));
    });

    it('names every dated zone after the baseline once, and no other', () => {
      const first = FULL_EVENTS[0].year;
      const named = Object.values(HORIZON_EVENTS).flat();
      const after = zones.filter((z) => z.knownFrom != null && z.knownFrom > first);
      const baseline = zones.filter((z) => z.knownFrom != null && z.knownFrom <= first);
      const undated = zones.filter((z) => z.knownFrom == null);
      expect(named.length).toBe(75);
      expect(after.length).toBe(75);
      expect(baseline.length).toBe(4);
      expect(undated.length).toBe(16);
      expect(new Set(named).size).toBe(named.length);
      expect([...named].sort()).toEqual(after.map((z) => z.name).sort());
      for (const z of [...baseline, ...undated]) expect(named, z.id).not.toContain(z.name);
      const names = new Set(zones.map((z) => z.name));
      for (const n of named) expect(names.has(n), n).toBe(true);
    });

    it('has its keys in corpus order', () => {
      const order = FULL_EVENTS.map((e) => e.id).filter((id) => id in HORIZON_EVENTS);
      expect(Object.keys(HORIZON_EVENTS)).toEqual(order);
      expect(order.length).toBe(33);
      expect(order[0]).toBe('olympic-games-776bce');
      expect(HORIZON_EVENTS['olympic-games-776bce']).toEqual(['Africa', 'Tartessos', 'the Ocean beyond the Pillars']);
      // what Alexander's men and Pytheas brought back lands on Alexander's own entries, no longer
      // on the Via Appia, the next event after them before the Greek ones came in
      expect(HORIZON_EVENTS['hydaspes-326bce']).toEqual(['the Hyphasis']);
      expect(HORIZON_EVENTS['alexander-death-323bce'].slice(0, 3)).toEqual(['Britannia', 'Hibernia', 'Thule']);
      expect(HORIZON_EVENTS['alexander-death-323bce']).toHaveLength(7);
      expect(HORIZON_EVENTS['via-appia-312bce']).toBeUndefined();
    });

    it('is small enough for first paint', () => {
      // 1,022 bytes gzipped when it was made: past 2,000 characters it has outgrown the shell
      expect(JSON.stringify(HORIZON_EVENTS).length).toBeLessThan(2000);
    });
  });
});
