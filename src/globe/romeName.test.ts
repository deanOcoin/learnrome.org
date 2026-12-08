// where the globe writes Rome's own name: on land Rome holds after every event of the corpus,
// never in the sea and never on someone else's land (the world layer's powers are held to the
// same in src/data/world/labels.test.ts)

import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/events';
import { buildControlTimeline } from '../lib/resolveControl';
import { REGION_META } from '../data/regionMeta';
import regionsRaw from '../data/regions.json';
import globeRaw from '../data/regions-globe.json';
import { inPolygon, type LonLat } from './geo';
import { romeLands, romeName } from './romeName';
import type { RegionId } from '../types';

const features = (regionsRaw as unknown as { features: { id: string; geometry: { coordinates: number[][][][] } }[] }).features;
const polys = new Map<string, LonLat[][][]>(features.map((f) => [f.id, f.geometry.coordinates.map((p) => p.map((ring) => ring.map((q) => [q[0], q[1]] as LonLat)))]));
const arcs = (globeRaw as unknown as { arcs: { a: string; b: string }[] }).arcs;
// built as the engine builds them
const lands = romeLands(
  features.map((f) => ({ id: f.id, polys: polys.get(f.id)! })),
  (id) => REGION_META[id as RegionId]?.labelAnchor
);
const timeline = buildControlTimeline(EVENTS);
const at = (id: string) => {
  const i = EVENTS.findIndex((e) => e.id === id);
  expect(i, id).toBeGreaterThanOrEqual(0);
  return romeName(timeline.stateAt(i), EVENTS[i].year, lands, arcs);
};

describe("Rome's name on the globe", () => {
  it('every region can carry it: an anchor inside its own outline', () => {
    expect(lands.length).toBe(features.length);
    for (const l of lands) expect(polys.get(l.id)!.some((p) => inPolygon(l.anchor, p)), l.id).toBe(true);
  });

  it('is on land Rome holds after every event, and there whenever Rome holds any', () => {
    const off: string[] = [];
    EVENTS.forEach((e, i) => {
      const state = timeline.stateAt(i);
      const n = romeName(state, e.year, lands, arcs);
      const any = lands.some((l) => state[l.id as RegionId] === 'core' || state[l.id as RegionId] === 'provincial');
      if (!n) {
        if (any) off.push(`${e.id}: Rome holds land and has no name`);
        return;
      }
      // the place it takes first, and each place it may take instead
      for (const c of [n, ...n.others]) {
        const s = state[c.region as RegionId];
        if (s !== 'core' && s !== 'provincial') off.push(`${e.id}: on ${c.region}, which is ${s}`);
        else if (!polys.get(c.region)!.some((p) => inPolygon(c.at, p))) off.push(`${e.id}: at ${c.at}, outside ${c.region}`);
      }
    });
    expect(off).toEqual([]);
  });

  it('is "Rome", on Latium, from the Republic to the last western emperor', () => {
    for (const id of ['consuls-509bce', 'first-punic-264bce', 'assassination-44bce', 'trajan-parthia-114ce', 'theodosius-division-395ce']) {
      expect(at(id), id).toMatchObject({ text: 'Rome', region: 'latium', others: [] });
    }
  });

  it('is the Eastern Roman Empire once the west has no court, on the east\'s own land', () => {
    let seen = 0;
    EVENTS.forEach((e, i) => {
      const n = romeName(timeline.stateAt(i), e.year, lands, arcs);
      if (!n) return;
      if (e.year < 476) expect(n.text, e.id).toBe('Rome');
      if (e.year > 476) {
        seen += 1;
        expect(n.text, e.id).toBe('Eastern Roman Empire');
        // Justinian's Italy is held, and the name still stays east
        // (east of the line the empire was divided on in 395, which ran near 19 degrees east)
        for (const c of [n, ...n.others]) expect(c.at[0], `${e.id}: ${c.region}`).toBeGreaterThan(19);
      }
    });
    expect(seen).toBeGreaterThan(0);
  });

  it('says nothing where Rome holds nothing', () => {
    const none = Object.fromEntries(lands.map((l) => [l.id, 'unshown' as const]));
    expect(romeName(none, -1000, lands, arcs)).toBeNull();
    expect(romeName({ ...none, hispania: 'rival-carthage', armenia: 'client' }, -216, lands, arcs)).toBeNull();
  });
});
