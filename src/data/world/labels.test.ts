// where the globe writes each power's name. the build puts it at the centre of the power's largest
// piece of land unless a phase pins a label, and in 326 BCE that wrote "Macedon" in Afghanistan:
// the land was Alexander's, but a reader took the kingdom of Macedon to be there. these hold the
// names to the land they name. the full audit, year by year and against the corpus, is
// .claude/handoff/world-audit/audit.mjs

import { describe, expect, it } from 'vitest';
import * as topojson from 'topojson-client';
import type { Topology } from 'topojson-specification';
import landTopo from 'world-atlas/land-50m.json';
import raw from './generated/world.gen.json';
import { World, type CompiledWorld } from '../../globe/world';
import { boxOf, inBox } from '../../globe/geo';

type Pt = [number, number];
interface Phase {
  from: number;
  to: number;
  fill: number[][];
  label: Pt;
  name?: string;
}
interface Polity {
  id: string;
  name: string;
  phases: Phase[];
}

const polities = (raw as unknown as { polities: Polity[] }).polities;

function inRing(pt: Pt, ring: Pt[]): boolean {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// the same land the build clips to
const topo = landTopo as unknown as Topology;
const landFeature = topojson.feature(topo, topo.objects.land) as unknown as GeoJSON.FeatureCollection | GeoJSON.Feature;
const landGeom = ('features' in landFeature ? landFeature.features[0].geometry : landFeature.geometry) as GeoJSON.Polygon | GeoJSON.MultiPolygon;
const land = (landGeom.type === 'Polygon' ? [landGeom.coordinates] : landGeom.coordinates) as Pt[][][];
const isLand = (pt: Pt) => land.some((poly) => inRing(pt, poly[0]) && !poly.slice(1).some((h) => inRing(pt, h)));

function km(a: Pt, b: Pt): number {
  const r = Math.PI / 180;
  const h = Math.sin(((b[1] - a[1]) * r) / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(((b[0] - a[0]) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

const world = new World(raw as unknown as CompiledWorld);
// each phase's outlines, put together once, with a box round them asked first
const made = new Map<Phase, { rings: Pt[][]; box: ReturnType<typeof boxOf> }>();
const shape = (ph: Phase) => {
  let s = made.get(ph);
  if (!s) {
    const all = ph.fill.map((r) => world.ring(r) as Pt[]);
    made.set(ph, (s = { rings: all, box: boxOf(all) }));
  }
  return s;
};
const rings = (ph: Phase) => shape(ph).rings;
const holds = (ph: Phase, pt: Pt) => inBox(pt, shape(ph).box) && rings(ph).some((r) => inRing(pt, r));

/**
 * a name this far from every part of the power's first outline has left home. a phase that goes
 * that far needs its own name ("Alexander's empire", not "Macedon") unless it is listed below
 */
const FAR_KM = 900;

/** powers whose name may travel, because it never named a home */
const MAY_TRAVEL: Record<string, string> = {
  'bantu-speaking-peoples': 'a family of peoples, and the name goes where they spread',
  heruli: 'a people, who moved from the Sea of Azov to the middle Danube after 454',
  'phoenician-colonies': 'the colonies Carthage did not rule, which after 540 are the far western ones',
  vandals: 'the Vandal kingdom was in Africa from 439; the people had come through Spain',
  xianbei: 'a people of the steppe, and the name moves with the confederation',
  yuezhi: 'a people, who were driven from Gansu to Bactria',
};

/** a name's point also held by another power in a year they share, on purpose */
const SHARED_POINT: Record<string, string> = {
  'pergamon#0 lysimachus#5': 'in 282 Philetaerus has gone over to Seleucus with Pergamon, while Lysimachus still holds the rest until Corupedium',
};

describe('where the globe writes a power\'s name', () => {
  it('is on the power\'s own land in every phase, never in the sea', () => {
    const off: string[] = [];
    for (const p of polities) {
      p.phases.forEach((ph, i) => {
        if (!holds(ph, ph.label)) off.push(`${p.id}#${i} (${ph.from}..${ph.to}) at ${ph.label}: outside its own outline`);
        else if (!isLand(ph.label)) off.push(`${p.id}#${i} (${ph.from}..${ph.to}) at ${ph.label}: in the sea`);
      });
    }
    expect(off).toEqual([]);
  });

  it('is not on land another power holds in the same year', () => {
    const shared: string[] = [];
    const all = polities.flatMap((p) => p.phases.map((ph, i) => ({ p, ph, i })));
    for (const a of all) {
      for (const b of all) {
        if (a.p === b.p || b.ph.to < a.ph.from || a.ph.to < b.ph.from || !holds(b.ph, a.ph.label)) continue;
        const key = `${a.p.id}#${a.i} ${b.p.id}#${b.i}`;
        if (!(key in SHARED_POINT)) shared.push(`${key}: ${a.ph.name ?? a.p.name} at ${a.ph.label}`);
      }
    }
    expect(shared).toEqual([]);
  });

  it('stays near home, or the phase carries the name of what it became', () => {
    const far: string[] = [];
    for (const p of polities) {
      if (p.id in MAY_TRAVEL) continue;
      const home = p.phases[0];
      const homeRings = rings(home);
      p.phases.forEach((ph, i) => {
        if (i === 0 || ph.name || holds(home, ph.label)) return;
        const d = Math.min(...homeRings.flatMap((r) => r.map((v) => km(ph.label, v))));
        if (d > FAR_KM) far.push(`${p.id}#${i} (${ph.from}..${ph.to}): "${p.name}" written ${Math.round(d)} km from its first outline`);
      });
    }
    expect(far).toEqual([]);
  });

  it('keeps its exceptions honest', () => {
    // an exception for a power that no longer needs one is a hole for the next mistake
    const ids = new Set(polities.map((p) => p.id));
    for (const id of Object.keys(MAY_TRAVEL)) expect(ids.has(id), id).toBe(true);
    for (const key of Object.keys(SHARED_POINT)) {
      const [a, b] = key.split(' ').map((s) => s.split('#'));
      const pa = polities.find((p) => p.id === a[0])!.phases[Number(a[1])];
      const pb = polities.find((p) => p.id === b[0])!.phases[Number(b[1])];
      expect(holds(pb, pa.label), key).toBe(true);
    }
  });

  it('calls Alexander\'s conquests his empire, and keeps Macedon\'s name in Macedon', () => {
    const mac = polities.find((p) => p.id === 'argead-macedon')!;
    for (const ph of mac.phases) {
      if (ph.from >= -334) expect(ph.name, `${ph.from}`).toBe("Alexander's empire");
      else expect(ph.name ?? mac.name, `${ph.from}`).toBe('Macedon');
      // Macedon's own name never leaves the Balkans
      if (!ph.name) expect(ph.label[0], `${ph.from}`).toBeLessThan(30);
    }
  });

  // the eastern satrapies made both empires widest in the Lut desert, and the computed centre wrote
  // their names in eastern Iran. Seleucus's is in Babylonia until Ipsus and then on the Euphrates,
  // between Antioch and Seleucia; the Sasanians' is over Persis, their home
  it('keeps the early Seleucids\' name in Syria and Mesopotamia, and the Sasanians\' in Persis', () => {
    const sel = polities.find((p) => p.id === 'seleucid')!;
    for (const ph of sel.phases.filter((x) => x.to <= -246)) {
      expect(ph.label[0], `${ph.from}`).toBeGreaterThan(36);
      expect(ph.label[0], `${ph.from}`).toBeLessThan(45);
    }
    const sas = polities.find((p) => p.id === 'sasanian')!;
    for (const ph of sas.phases) {
      expect(ph.label[0], `${ph.from}`).toBeGreaterThan(50);
      expect(ph.label[0], `${ph.from}`).toBeLessThan(55);
      expect(ph.label[1], `${ph.from}`).toBeLessThan(31.5);
    }
  });

  // Barcid Spain was bigger than Carthage's African land, and the computed centre wrote the
  // city's name in Andalusia from 237 to 206, near enough home to pass the distance test above
  it('keeps Carthage\'s name in Africa while it holds Spain', () => {
    const carthage = polities.find((p) => p.id === 'carthage')!;
    for (const ph of carthage.phases) {
      expect(ph.label[0], `${ph.from}`).toBeGreaterThan(8);
      expect(ph.label[0], `${ph.from}`).toBeLessThan(12);
      expect(ph.label[1], `${ph.from}`).toBeLessThan(37.5);
    }
  });
});
