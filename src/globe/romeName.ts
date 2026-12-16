// Rome's own name on the globe. every power of the world layer is named on its land (a phase's
// label, world.ts); Rome is the corpus, region by region, and had only its capital's dot. this
// says what the land is called in a year and where the word goes, from the map as the corpus
// resolves it. no three.js here: the test walks every event with it
//
// the words: "Rome" while the corpus has a western court, which is to 476. after that the lands
// it still shows as Roman answer to Constantinople, so they are the "Eastern Roman Empire"
// (Justinian's Italy too: it was taken for the east, not given back to a western emperor).
// where: on Latium while the west stands and holds it, since that is where the name is from;
// otherwise on the largest stretch of Roman land (regions that touch, straits included), at the
// region of it nearest its middle. always a region's own anchor, so never the sea and never
// another power's land. how it yields is the engine's to say (rebuildLabels)

import type { ControlStatus } from '../types';
import { inPolygon, type LonLat } from './geo';

/** the last year of a western court in the corpus (Odoacer, 476) */
export const WEST_ENDS = 476;
const HOME = 'latium';

export interface RomeLand {
  id: string;
  /** where a name may be written on it: inside its own outline, always (romeLands sees to it) */
  anchor: LonLat;
  /** steradians, near enough: only ever compared with another's */
  area: number;
}

export interface RomeName {
  text: string;
  at: LonLat;
  /** the region the name is written on */
  region: string;
  /**
   * where else it may stand if something pinned has that place (a journey's own name lay right
   * across Anatolia in 527): the next regions out from the stretch's middle, nearest first. none
   * for "Rome" on Latium, which is where that name is from
   */
  others: { at: LonLat; region: string }[];
}

// ruled from Rome (or Constantinople): not a client king's land, not land in dispute, not a
// breakaway's, not a conquest that will not last. the name stands on what is surely Roman
const holds = (s: ControlStatus | undefined) => s === 'core' || s === 'provincial';

/** a rough area of a polygon's outer rings on the unit sphere (holes are small here and ignored) */
export function landArea(polys: LonLat[][][]): number {
  const r = Math.PI / 180;
  let sum = 0;
  for (const poly of polys) {
    const ring = poly[0];
    if (!ring) continue;
    let a = 0;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      a += (ring[i][0] - ring[j][0]) * r * (2 + Math.sin(ring[j][1] * r) + Math.sin(ring[i][1] * r));
    }
    sum += Math.abs(a) / 2;
  }
  return sum;
}

/** a point inside a polygon's largest piece: the middle of its widest run along the line through the middle of its height */
function inside(polys: LonLat[][][]): LonLat | null {
  let best: LonLat | null = null;
  let widest = 0;
  for (const poly of polys) {
    const ring = poly[0];
    if (!ring?.length) continue;
    let lo = Infinity;
    let hi = -Infinity;
    for (const p of ring) {
      lo = Math.min(lo, p[1]);
      hi = Math.max(hi, p[1]);
    }
    // a little off the exact middle, so the line never runs along an edge or through a corner
    const y = lo + (hi - lo) * 0.5003;
    const xs: number[] = [];
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > y !== yj > y) xs.push(((xj - xi) * (y - yi)) / (yj - yi) + xi);
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const pt: LonLat = [(xs[k] + xs[k + 1]) / 2, y];
      if (xs[k + 1] - xs[k] > widest && inPolygon(pt, poly)) {
        widest = xs[k + 1] - xs[k];
        best = pt;
      }
    }
  }
  return best;
}

/**
 * the corpus's regions as land a name can stand on. a region's own label anchor where it lies
 * inside the outline; six of the 75 sit a few kilometres outside theirs (Cappadocia, Thracia,
 * Arabia Petraea, Raetia, Dalmatia, Germania Superior: fine for a province's small name, but this
 * name must never be on someone else's land), and those get a point that is inside
 */
export function romeLands(regions: readonly { id: string; polys: LonLat[][][] }[], anchorOf: (id: string) => LonLat | undefined): RomeLand[] {
  const out: RomeLand[] = [];
  for (const r of regions) {
    const a = anchorOf(r.id);
    const anchor = a && r.polys.some((p) => inPolygon(a, p)) ? a : inside(r.polys);
    if (anchor) out.push({ id: r.id, anchor, area: landArea(r.polys) });
  }
  return out;
}

/**
 * where a story writes its own name for Rome's land (the film's "Rome" beside Parthia, the Kushans
 * and Han China): where the globe writes it. a land's name that says what romeName says stands on
 * romeName's region, so "Rome" is on Latium while the west holds it, never on Anatolia (a first
 * visit read the empire's name over Galatia as Rome being in Turkey). any other name keeps its own place
 */
export function storyLandAt(text: string, at: LonLat, named: RomeName | null): LonLat {
  return named && text === named.text ? named.at : at;
}

export function romeName(control: Record<string, ControlStatus>, year: number, lands: readonly RomeLand[], arcs: readonly { a: string; b: string }[]): RomeName | null {
  const held = lands.filter((l) => holds(control[l.id]));
  if (!held.length) return null;
  const home = held.find((l) => l.id === HOME);
  const text = year <= WEST_ENDS && (home || year < WEST_ENDS) ? 'Rome' : 'Eastern Roman Empire';
  if (home && text === 'Rome') return { text, at: home.anchor, region: home.id, others: [] };

  // the stretches: held regions joined by a shared border
  const group = new Map<string, string>(held.map((l) => [l.id, l.id]));
  const top = (id: string): string => {
    let g = id;
    while (group.get(g) !== g) g = group.get(g)!;
    group.set(id, g);
    return g;
  };
  for (const { a, b } of arcs) {
    if (!group.has(a) || !group.has(b)) continue;
    const ga = top(a);
    const gb = top(b);
    // the smaller id leads, so the answer never depends on the order the arcs came in
    if (ga !== gb) group.set(ga < gb ? gb : ga, ga < gb ? ga : gb);
  }
  const sizes = new Map<string, number>();
  for (const l of held) sizes.set(top(l.id), (sizes.get(top(l.id)) ?? 0) + l.area);
  let best = '';
  for (const [g, area] of sizes) if (!best || area > sizes.get(best)! || (area === sizes.get(best)! && g < best)) best = g;
  const stretch = held.filter((l) => top(l.id) === best);

  // its middle, by area, and the region whose anchor is nearest it
  const r = Math.PI / 180;
  let x = 0;
  let y = 0;
  let z = 0;
  for (const l of stretch) {
    const c = Math.cos(l.anchor[1] * r);
    x += l.area * c * Math.sin(l.anchor[0] * r);
    y += l.area * Math.sin(l.anchor[1] * r);
    z += l.area * c * Math.cos(l.anchor[0] * r);
  }
  const n = Math.hypot(x, y, z) || 1;
  const nearness = (l: RomeLand) => {
    const c = Math.cos(l.anchor[1] * r);
    return (c * Math.sin(l.anchor[0] * r) * x + Math.sin(l.anchor[1] * r) * y + c * Math.cos(l.anchor[0] * r) * z) / n;
  };
  // an island group is Roman land too, but a name across it reads as written on the sea: lands
  // of some size first (about 25,000 km2), and the small ones only where there is nothing else
  const roomy = stretch.filter((l) => l.area >= 0.0006);
  const byMiddle = (roomy.length ? roomy : stretch)
    .map((l) => ({ l, d: nearness(l) }))
    .sort((a, b) => b.d - a.d || (a.l.id < b.l.id ? -1 : 1))
    .map((e) => e.l);
  const [at, ...rest] = byMiddle;
  return { text, at: at.anchor, region: at.id, others: rest.slice(0, 3).map((l) => ({ at: l.anchor, region: l.id })) };
}
