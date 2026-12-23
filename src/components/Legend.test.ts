// the Key says who wears a color in the year on the globe. held here against the map itself, at every
// entry: a people shows only on dry land that is not under Rome's colors or a rival's, so its dates
// are not enough, and its outline runs a little out to sea
import { describe, expect, it } from 'vitest';
import * as topojson from 'topojson-client';
import atlas from 'world-atlas/land-50m.json';
import regions from '../data/regions.json';
import raw from '../data/world/generated/world.gen.json';
import { EVENTS } from '../data/events';
import { boxOf, inBox, inPolygon, type LonLat } from '../globe/geo';
import { World, type ActivePhase, type CompiledWorld } from '../globe/world';
import { buildControlTimeline } from '../lib/resolveControl';
import { POWERS, wearers } from './Legend';

// every name the labels that change use for a people, and whose it is
const WHO: Record<string, string[]> = {
  'Balearic islanders': ['balearic-islanders'],
  Iberians: ['iberians'],
  Tartessos: ['tartessos'],
  Basques: ['vascones'],
  Cynetes: ['cynetes'],
  Etruscans: ['etruscans', 'proto-villanovans'],
  'Italic peoples': ['italic-peoples'],
  Ligurians: ['ligurians'],
  Veneti: ['veneti'],
  Raeti: ['raeti'],
  Sardinians: ['nuragic-sardinia'],
  // the Getae and the Triballi were Thracians to the Greeks who wrote of them
  Thracians: ['thracians', 'odrysian-kingdom', 'getae', 'triballi'],
  Illyrians: ['illyrians'],
  Dacians: ['dacians'],
  'Free Dacians': ['free-dacians'],
  Slavs: ['slavs'],
  Assyria: ['neo-assyrian'],
  Babylon: ['babylonia', 'neo-babylonian'],
  Carthage: ['carthage', 'phoenician-colonies'],
  Phoenicia: ['phoenician-cities', 'phoenician-colonies', 'phoenician-spain'],
  Egypt: ['egypt'],
  Kush: ['kush'],
  Aksum: ['aksum'],
  Nubia: ['noba', 'nobatia', 'makuria'],
};
// said of a whole stretch of the world, not of one people
const LOOSE = ['the old Near East', 'Peoples of the Caucasus'];

// where each line of latitude crosses a coast, a tenth of a degree apart: a point is on land with an
// odd number of coasts to its west
const lat = (k: number) => k / 10 + 0.037;
const coasts = new Map<number, number[]>();
const land = topojson.feature(atlas as never, (atlas as unknown as { objects: { land: never } }).objects.land) as unknown as { features: { geometry: { coordinates: LonLat[][][] } }[] };
for (const f of land.features)
  for (const ring of f.geometry.coordinates.flat())
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = ring[i - 1][1] < ring[i][1] ? [ring[i - 1], ring[i]] : [ring[i], ring[i - 1]];
      for (let k = Math.ceil((a[1] - 0.037) * 10); lat(k) < b[1]; k++) coasts.set(k, [...(coasts.get(k) ?? []), a[0] + ((b[0] - a[0]) * (lat(k) - a[1])) / (b[1] - a[1])]);
    }
const onLand = (lon: number, k: number) => (coasts.get(k)?.filter((x) => x < lon).length ?? 0) % 2 === 1;

const world = new World(raw as unknown as CompiledWorld);
const control = buildControlTimeline(EVENTS);
const held = regions.features.map((f) => {
  const polys = f.geometry.coordinates as LonLat[][][];
  return { id: f.id, polys, box: boxOf(polys.map((p) => p[0])) };
});
// a people's land as points, counted by the region of Rome's map each lies in
const grids = new Map<string, Map<string | null, number>>();
function grid(a: ActivePhase) {
  const key = `${a.polity.id}#${a.index}`;
  let g = grids.get(key);
  if (!g) {
    grids.set(key, (g = new Map()));
    // some four hundred of them, by its size: the first colonies are specks strewn along three coasts
    const apart = Math.sqrt(a.phase.areaKm2 / 400) / 111;
    const dLon = Math.max(0.02, apart);
    const dLat = Math.max(1, Math.round(apart * 10));
    for (const ring of a.rings) {
      const { lonMin, latMin, lonMax, latMax } = boxOf([ring]);
      for (let k = Math.ceil(latMin * 10); lat(k) <= latMax; k += dLat)
        for (let lon = lonMin; lon <= lonMax; lon += dLon) {
          const at: LonLat = [lon, lat(k)];
          if (!inPolygon(at, [ring]) || !onLand(lon, k)) continue;
          const id = held.find((l) => inBox(at, l.box) && l.polys.some((p) => inPolygon(at, p)))?.id ?? null;
          g.set(id, (g.get(id) ?? 0) + 1);
        }
    }
  }
  return g;
}
/** whether a people's color is on the globe: more than a sliver of its land shows */
function shows(a: ActivePhase, state: Record<string, string>) {
  let all = 0;
  let seen = 0;
  for (const [id, n] of grid(a)) {
    all += n;
    if (!id || state[id] === 'unshown' || state[id] === 'lost') seen += n;
  }
  return seen > all * 0.04;
}

describe('who the Key says wears a color', () => {
  for (const p of POWERS) {
    it(`${p.key}, at every entry`, { timeout: 20000 }, () => {
      EVENTS.forEach((e, i) => {
        const state = control.stateAt(i) as Record<string, string>;
        // a rival of Rome's wears its family's color on Rome's own map
        const rival = !!p.rival && Object.values(state).includes(p.rival);
        const here = world.active(e.year).filter((a) => p.families.includes(a.polity.family));
        if (!here.length && !rival) return;
        const seen = new Set(here.filter((a) => shows(a, state)).map((a) => a.polity.id));
        const label = wearers(p, e.year);
        if (label === null) return void expect([...seen, ...(rival ? [p.rival] : [])], `${e.id}: no row`).toEqual([]);
        expect(seen.size > 0 || rival, `${e.id}: somebody wears '${label}'`).toBe(true);
        for (const name of p.since ? label.split(/, | and /) : []) {
          if (LOOSE.includes(name)) continue;
          expect(WHO[name], `whose name '${name}' is`).toBeDefined();
          expect(WHO[name].some((id) => seen.has(id)) || (rival && name === 'Carthage'), `${e.id}: '${name}' of '${label}', where ${[...seen].join(', ') || 'nobody'} shows`).toBe(true);
        }
      });
    });
  }
});
