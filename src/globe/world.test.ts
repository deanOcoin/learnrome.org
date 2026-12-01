// the world layer's questions by place: which zone names a point, finding zones and places by
// id or name, and where to stand to look at a zone

import { describe, expect, it } from 'vitest';
import { World, type CompiledWorld, type CompiledZone } from './world';
import { boxOf, inBox, inRing, pairs, type LonLat } from './geo';
import raw from '../data/world/generated/world.gen.json';

const data = raw as unknown as CompiledWorld;
const world = new World(data);

/** a square zone from lon a to b, lat c to d, as the compiled file holds rings (flat) */
function square(id: string, knownFrom: number | null, [a, b, c, d]: [number, number, number, number]): CompiledZone {
  return { id, name: id, knownFrom, rings: [[a, c, b, c, b, d, a, d]] };
}

function synthetic(zones: CompiledZone[]) {
  return new World({ hash: 'x', polities: [], places: [], zones });
}

/** every zone whose rings hold the point */
function holding(pt: LonLat): CompiledZone[] {
  return data.zones.filter((z) => {
    const rings = z.rings.map(pairs);
    return inBox(pt, boxOf(rings)) && rings.some((r) => inRing(pt, r));
  });
}

describe('zoneAt', () => {
  it('prefers the zone known earliest, whatever the file order', () => {
    const w = synthetic([square('late', 100, [0, 10, 0, 10]), square('early', -300, [5, 15, 0, 10])]);
    expect(w.zoneAt([7, 5])?.id).toBe('early');
    expect(w.zoneAt([2, 5])?.id).toBe('late');
    expect(w.zoneAt([12, 5])?.id).toBe('early');
    expect(w.zoneAt([20, 5])).toBeNull();
  });

  it('a never-known zone loses to a dated one, and names ground no dated zone holds', () => {
    const w = synthetic([square('never', null, [0, 10, 0, 10]), square('dated', 400, [5, 15, 0, 10])]);
    expect(w.zoneAt([7, 5])?.id).toBe('dated');
    expect(w.zoneAt([2, 5])?.id).toBe('never');
  });

  it('equal dates keep the file order', () => {
    const a = synthetic([square('one', -100, [0, 10, 0, 10]), square('two', -100, [5, 15, 0, 10])]);
    const b = synthetic([square('two', -100, [5, 15, 0, 10]), square('one', -100, [0, 10, 0, 10])]);
    expect(a.zoneAt([7, 5])?.id).toBe('one');
    expect(b.zoneAt([7, 5])?.id).toBe('two');
    const c = synthetic([square('n1', null, [0, 10, 0, 10]), square('n2', null, [5, 15, 0, 10])]);
    expect(c.zoneAt([7, 5])?.id).toBe('n1');
  });

  it('on the real data, a point is named by the earliest-known zone holding it (5 degree grid)', () => {
    for (let lon = -180; lon <= 180; lon += 5) {
      for (let lat = -85; lat <= 85; lat += 5) {
        const pt: LonLat = [lon, lat];
        const z = world.zoneAt(pt);
        const all = holding(pt);
        if (!all.length) {
          expect(z, `${lon},${lat}`).toBeNull();
          continue;
        }
        expect(z, `${lon},${lat}`).not.toBeNull();
        const dated = all.filter((x) => x.knownFrom != null).map((x) => x.knownFrom!);
        if (dated.length) expect(z!.knownFrom, `${lon},${lat}`).toBe(Math.min(...dated));
        else expect(z!.knownFrom, `${lon},${lat}`).toBeNull();
      }
    }
    // a few hundred ms alone; generous, as several builds may share the machine
  }, 60_000);

  it('names known places', () => {
    expect(world.zoneAt([-1.5, 52.5])?.id).toBe('britannia');
    expect(world.zoneAt([80.7, 7.9])?.id).toBe('taprobane');
    expect(world.zoneAt([-100, 40])?.id).toBe('americas');
  });
});

describe('lookups', () => {
  it('every zone name is unique, and each zone is found by its name and its id', () => {
    expect(data.zones.length).toBe(95);
    expect(new Set(data.zones.map((z) => z.name)).size).toBe(data.zones.length);
    for (const z of data.zones) {
      expect(world.zoneByName(z.name), z.id).toBe(z);
      expect(world.zoneById(z.id), z.id).toBe(z);
    }
    expect(world.zoneById('nowhere')).toBeNull();
    expect(world.zoneByName('Nowhere')).toBeNull();
  });

  it('finds a place by id', () => {
    expect(world.placeById('capua')?.modern?.startsWith('Santa Maria Capua Vetere')).toBe(true);
    expect(world.placeById('nowhere')).toBeNull();
  });
});

describe('zoneSpot', () => {
  it('stands inside every zone, on ground the zone names, at a sensible distance', () => {
    for (const z of data.zones) {
      const spot = world.zoneSpot(z.id);
      expect(spot, z.id).not.toBeNull();
      const rings = z.rings.map(pairs);
      expect(inBox(spot!.at, boxOf(rings)) && rings.some((r) => inRing(spot!.at, r)), `${z.id} inside`).toBe(true);
      expect(world.zoneAt(spot!.at)?.id, `${z.id} named`).toBe(z.id);
      expect(spot!.distance, z.id).toBeGreaterThanOrEqual(0.45);
      expect(spot!.distance, z.id).toBeLessThanOrEqual(2.4);
      // two decimals, as every place in the data is written
      expect(Math.round(spot!.at[0] * 100) / 100).toBe(spot!.at[0]);
    }
    }, 60_000);

  it('gives the same answer every time, and none for a zone that is not there', () => {
    const a = world.zoneSpot('britannia');
    expect(world.zoneSpot('britannia')).toBe(a);
    expect(new World(data).zoneSpot('britannia')).toEqual(a);
    expect(world.zoneSpot('nowhere')).toBeNull();
  });
});
