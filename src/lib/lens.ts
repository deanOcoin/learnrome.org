// the time lens: a circle on the globe that shows the same ground in another state of the map.
// pure and quick, since it runs when the lens opens or moves and again when its year changes:
// which state to open on for an entry, what differs inside the circle layer by layer, a line for
// the strip under it, the entries in between that made the difference, and what the data cannot
// say. fetched with the globe. it imports only types from the globe and the works (world.ts brings
// three.js with it) and never the prose: the caller passes the region outlines, the world and the
// works it already has, and the sources for the one caveat that needs them

import type { World } from '../globe/world';
import type { Work } from '../data/works/types';
import { EVENTS } from '../data/events';
import { LENS_HEDGES, LENS_PAIRS, type LensPair } from '../data/lensPairs';
import { REGION_META } from '../data/regionMeta';
import { regionName, RIVAL_FAMILY } from '../data/regionNames';
import { writtenWhen } from '../data/writers';
import { eventPlace, type EventPlace } from './eventPlace';
import { km } from './placeCandidates';
import { buildControlTimeline, type ControlChange } from './resolveControl';
import { yearsBetween } from './timeWords';
import { formatYear, type ControlStatus, type RegionId, type RivalId, type RomeEvent, type Source } from '../types';

export type LonLat = readonly [number, number];

/**
 * a state of the map: the corpus's regions as they stand after the event at `index`, and the world
 * layer (its powers, places, works and known world) in `year`: the event's own year, unless the
 * lens asks for another (the year after a city fell, when the map no longer draws it)
 */
export interface LensState {
  index: number;
  year: number;
}

/** the corpus regions' outlines as regions.json has them: what the globe's setRegions is given */
export interface RegionShapes {
  features: { id: string; geometry: { coordinates: number[][][][] } }[];
}

/** what the globe has loaded. without the world there are no powers, places or known share to compare; without the works, no works */
export interface LensDeps {
  regions: RegionShapes;
  world?: Pick<World, 'polityAt' | 'places' | 'isKnown'> | null;
  works?: readonly Work[] | null;
}

/** the circle's radius when nothing else is asked for */
export const LENS_KM = 600;

const timeline = () => buildControlTimeline(EVENTS);

/** the state the reading shows at an entry: its regions, in its own year */
export function lensState(index: number, year?: number): LensState {
  const i = Math.min(Math.max(index, 0), EVENTS.length - 1);
  return { index: i, year: year ?? EVENTS[i].year };
}

/** the map as it stood in a year: the corpus after the last entry of that year or before it */
export function stateInYear(year: number): LensState {
  let index = 0;
  for (let k = 0; k < EVENTS.length && EVENTS[k].year <= year; k++) index = k;
  return { index, year };
}

const asState = (s: number | LensState): LensState => (typeof s === 'number' ? lensState(s) : { index: s.index, year: s.year });

// ------------------------------------------------------------------ the circle

interface Shape {
  id: RegionId;
  polys: LonLat[][][];
  box: [number, number, number, number];
}

const prepared = new WeakMap<RegionShapes, Shape[]>();

function shapesOf(g: RegionShapes): Shape[] {
  let out = prepared.get(g);
  if (out) return out;
  out = g.features.map((f) => {
    const polys = f.geometry.coordinates.map((poly) => poly.map((ring) => ring.map((p): LonLat => [p[0], p[1]])));
    const box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const poly of polys) {
      for (const [x, y] of poly[0]) {
        if (x < box[0]) box[0] = x;
        if (y < box[1]) box[1] = y;
        if (x > box[2]) box[2] = x;
        if (y > box[3]) box[3] = y;
      }
    }
    return { id: f.id as RegionId, polys, box };
  });
  prepared.set(g, out);
  return out;
}

// the ring test geo.ts has, here because geo.ts brings three.js with it
function inRing(pt: LonLat, ring: readonly LonLat[]): boolean {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function regionAt(shapes: Shape[], pt: LonLat): RegionId | null {
  for (const s of shapes) {
    if (pt[0] < s.box[0] || pt[0] > s.box[2] || pt[1] < s.box[1] || pt[1] > s.box[3]) continue;
    if (s.polys.some((p) => inRing(pt, p[0]) && !p.slice(1).some((h) => inRing(pt, h)))) return s.id;
  }
  return null;
}

interface Circle {
  center: LonLat;
  radiusKm: number;
  /** points on a grid over the circle, about 113 of them, each standing for an equal share of it */
  samples: LonLat[];
  /** the region under each sample */
  region: (RegionId | null)[];
  /** the regions in the circle, with how many samples each has: 0 for one too small to be hit (an island) */
  count: Map<RegionId, number>;
}

// half the grid's width in steps: 13 by 13 points over the circle's square, 100 km apart at 600 km
const STEPS = 6;
const KM_PER_DEG = 111.2;

const circles = new WeakMap<RegionShapes, Map<string, Circle>>();

function circleOf(regions: RegionShapes, center: LonLat, radiusKm: number): Circle {
  let memo = circles.get(regions);
  if (!memo) circles.set(regions, (memo = new Map()));
  const key = `${center[0].toFixed(3)},${center[1].toFixed(3)},${radiusKm}`;
  const hit = memo.get(key);
  if (hit) return hit;
  const shapes = shapesOf(regions);
  const cos = Math.max(0.05, Math.cos((center[1] * Math.PI) / 180));
  const step = radiusKm / STEPS;
  const samples: LonLat[] = [];
  for (let dy = -STEPS; dy <= STEPS; dy++) {
    for (let dx = -STEPS; dx <= STEPS; dx++) {
      const lat = center[1] + (dy * step) / KM_PER_DEG;
      if (Math.abs(lat) > 89.9) continue;
      const lon = wrapLon(center[0] + (dx * step) / (KM_PER_DEG * cos));
      if (km(center, [lon, lat]) <= radiusKm) samples.push([lon, lat]);
    }
  }
  const region = samples.map((p) => regionAt(shapes, p));
  const count = new Map<RegionId, number>();
  for (const r of region) if (r) count.set(r, (count.get(r) ?? 0) + 1);
  // a region the grid steps over (Rhodes and the islands, the Balearics) is still in the circle
  const dLat = radiusKm / KM_PER_DEG;
  const dLon = radiusKm / (KM_PER_DEG * cos);
  for (const s of shapes) {
    if (count.has(s.id)) continue;
    if (s.box[3] < center[1] - dLat || s.box[1] > center[1] + dLat || s.box[2] < center[0] - dLon || s.box[0] > center[0] + dLon) continue;
    if (s.polys.some((p) => p[0].some((v) => km(center, v) <= radiusKm))) count.set(s.id, 0);
  }
  const out = { center, radiusKm, samples, region, count };
  // a lens dragged across the globe asks at every step: keep the last few
  if (memo.size > 24) memo.delete(memo.keys().next().value!);
  memo.set(key, out);
  return out;
}

/** a region the circle shows: some of its ground under the grid, or its name inside (an island); a region it only grazes is not */
function touched(c: Circle, region: RegionId): boolean {
  const n = c.count.get(region);
  return n != null && (n > 0 || anchorIn(region, c.center, c.radiusKm));
}

const wrapLon = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180;

// ------------------------------------------------------------------ what differs

export type LensLayer = 'territory' | 'places' | 'works' | 'known';

export interface LensDiff {
  screen: LensState;
  lens: LensState;
  center: LonLat;
  radiusKm: number;
  /** the share of the circle drawn differently, 0 to 1: a region's status, or the world power under it */
  recolored: number;
  /**
   * the corpus regions in the circle whose status differs, the largest share of the circle first.
   * screenClient, lensClient: a client region on that side whose kingdom the other side draws as a
   * power (the Ptolemaic Kingdom, Egypt as Rome's client), by the world's name for it in that
   * side's own year, so the state is named as the power across the rim is, never as the region,
   * and as it was then (Hasmonean Judaea in 63 to 41 BCE, under no king, against the Hasmonean
   * kingdom before)
   */
  territory: { region: RegionId; screen: ControlStatus; lens: ControlStatus; share: number; screenRuler?: string; lensRuler?: string; screenClient?: string; lensClient?: string; screenClientId?: string; lensClientId?: string }[];
  /** world powers drawn in the circle on one side only, by the name the world gives them that year, the largest first */
  polities: { id: string; name: string; kind: string; family: string; side: 'screen' | 'lens'; share: number }[];
  /**
   * world places in the circle that stand on one side only, or under another name: null where it
   * does not stand. km: from the center. how: for a new name, what the world's note on it says
   * happened (Hadrian refounded Uskudama; Maleventum was renamed), where it says so
   */
  places: { id: string; screen: string | null; lens: string | null; rank: 1 | 2 | 3; kind?: string; km: number; how?: 'refounded' | 'renamed' }[];
  /** roads, routes, walls and single works in the circle on one side only, the best known first. approx: its date there is approximate (say 'about'). km: its nearest point to the center */
  works: { id: string; name: string; kind: Work['kind']; side: 'screen' | 'lens'; rank: 1 | 2 | 3; approx: boolean; event?: string; km: number }[];
  /** the share of the circle the Mediterranean world knew of, 0 to 1; null without the world layer */
  known: { screen: number; lens: number } | null;
  /** the layers that differ enough to see: territory (5% of the circle or a region named in it), places, works, the known share (10 points) */
  layers: LensLayer[];
  /**
   * the corpus regions the glass covers, changed or not: a share of it a line would name (COVERS), or
   * the region's name inside. what a note on a region's drawing is kept for, never a rim's sliver
   */
  regionsIn?: RegionId[];
}

const SHOWN = (s: ControlStatus | undefined) => !!s && s !== 'unshown' && s !== 'lost';

// a region with this share of the circle or more is one the glass covers, and a line may name
const COVERS = 0.03;

/**
 * what differs inside the circle between the map on the screen and the map in the lens, layer by
 * layer. `screen` and `lens` are event indices (each in its own year) or states
 */
export function lensDiff(screen: number | LensState, lens: number | LensState, center: LonLat, radiusKm: number, deps: LensDeps): LensDiff {
  const A = asState(screen);
  const B = asState(lens);
  const T = timeline();
  const sA = T.stateAt(A.index);
  const sB = T.stateAt(B.index);
  const c = circleOf(deps.regions, center, radiusKm);
  const n = Math.max(1, c.samples.length);
  const world = deps.world ?? null;

  // one side at a time: the world keeps one year's powers to hand, and asking by turns would rebuild them at every point
  const hA = holders(c, sA, A.year, world);
  const hB = holders(c, sB, B.year, world);
  let moved = 0;
  for (let k = 0; k < c.samples.length; k++) if (hA.at[k] !== hB.at[k]) moved++;

  const territory: LensDiff['territory'] = [];
  // a client kingdom drawn on the other side as a power in its own right is that power, named as
  // the world names it in the client's own year: Pompey left Hyrcanus high priest without the
  // crown, so the client of 63 to 41 BCE is Hasmonean Judaea, not the Hasmonean kingdom
  // the Ardiaei are never named so: the client coast of 229 to 168 was the land Rome took from them
  const clientAs = (mine: Holders, theirs: Holders, region: RegionId) => {
    const c = mine.clients.get(region);
    return c && c.id !== 'illyrian-kingdom' && theirs.rulerIds.get(region) === c.id ? c.name : undefined;
  };
  const differ = [...c.count].filter(([region]) => (sA[region] ?? 'unshown') !== (sB[region] ?? 'unshown'));
  // the same power drawn there on both sides is no change: left to the world on one side, a rival
  // of the world's own kind on the other (Adiabene, Parthia's in 113 and in 117). a side at a time,
  // as holders() asks, so the world keeps one year to hand
  const drawnA = world ? differ.map(([region]) => drawnAt(region, sA[region] ?? 'unshown', A.year, world)) : [];
  const drawnB = world ? differ.map(([region]) => drawnAt(region, sB[region] ?? 'unshown', B.year, world)) : [];
  differ.forEach(([region, count], k) => {
    if (world && drawnA[k] === drawnB[k]) return;
    territory.push({
      region,
      screen: sA[region] ?? 'unshown',
      lens: sB[region] ?? 'unshown',
      share: count / n,
      screenRuler: hA.rulers.get(region),
      lensRuler: hB.rulers.get(region),
      screenClient: clientAs(hA, hB, region),
      lensClient: clientAs(hB, hA, region),
      screenClientId: hA.clients.get(region)?.id,
      lensClientId: hB.clients.get(region)?.id,
    });
  });
  territory.sort((a, b) => b.share - a.share || a.region.localeCompare(b.region));

  const polities: LensDiff['polities'] = [];
  for (const [side, mine, theirs] of [['screen', hA.polities, hB.polities], ['lens', hB.polities, hA.polities]] as const) {
    for (const [id, p] of mine) if (!theirs.has(id)) polities.push({ id, name: p.name, kind: p.kind, family: p.family, side, share: p.count / n });
  }
  polities.sort((a, b) => b.share - a.share || a.id.localeCompare(b.id));

  const places: LensDiff['places'] = [];
  if (world) {
    const pA = placesIn(world, A.year, center, radiusKm);
    const pB = placesIn(world, B.year, center, radiusKm);
    for (const [id, p] of pA) {
      const q = pB.get(id);
      if (!q || q.name !== p.name) {
        // a new name is the later side's: what its note says happened, refounded or renamed
        const note = q ? (A.year > B.year ? p.note : q.note) : undefined;
        const how = !note ? undefined : /refound/i.test(note) ? 'refounded' : /renam/i.test(note) ? 'renamed' : undefined;
        places.push({ id, screen: p.name, lens: q?.name ?? null, rank: p.rank, kind: p.kind, km: p.km, ...(how ? { how } : {}) });
      }
    }
    for (const [id, q] of pB) if (!pA.has(id)) places.push({ id, screen: null, lens: q.name, rank: q.rank, kind: q.kind, km: q.km });
    places.sort((a, b) => a.rank - b.rank || (a.screen ?? a.lens ?? '').localeCompare(b.screen ?? b.lens ?? ''));
  }

  const works: LensDiff['works'] = [];
  if (deps.works) {
    const earlier = A.year <= B.year ? 'screen' : 'lens';
    for (const w of deps.works) {
      const a = standsHere(w, A.year, center, radiusKm);
      const b = standsHere(w, B.year, center, radiusKm);
      if (!a === !b) continue;
      const side = a ? 'screen' : 'lens';
      const here = (a ?? b)!;
      // there on the earlier side only, so what is in question is the year it ended; else the year it began
      const ended = side === earlier;
      const approx = !!(w.approx || here.approx || (ended && w.toApprox));
      works.push({ id: w.id, name: w.name, kind: w.kind, side, rank: w.rank, approx, event: w.event, km: here.km });
    }
    works.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
  }

  let known: LensDiff['known'] = null;
  if (world) {
    let kA = 0;
    let kB = 0;
    for (const p of c.samples) {
      if (world.isKnown(p as [number, number], A.year)) kA++;
      if (world.isKnown(p as [number, number], B.year)) kB++;
    }
    known = { screen: kA / n, lens: kB / n };
  }

  const recolored = moved / n;
  const layers: LensLayer[] = [];
  // a region named in the circle counts, unless the same power holds it on both sides (the corpus's color over the world's people)
  if (recolored >= 0.05 || territory.some((t) => anchorIn(t.region, center, radiusKm) && !(t.screenRuler && t.screenRuler === t.lensRuler))) layers.push('territory');
  if (places.length) layers.push('places');
  if (works.length) layers.push('works');
  if (known && Math.abs(known.screen - known.lens) >= 0.1) layers.push('known');
  const regionsIn = [...c.count].filter(([r, k]) => k / n >= COVERS || anchorIn(r, center, radiusKm)).map(([r]) => r);
  return { screen: A, lens: B, center, radiusKm, recolored, territory, polities, places, works, known, layers, regionsIn };
}

function anchorIn(region: RegionId, center: LonLat, radiusKm: number): boolean {
  const at = REGION_META[region]?.labelAnchor;
  return !!at && km(center, at) <= radiusKm;
}

interface Holders {
  at: string[];
  polities: Map<string, { name: string; kind: string; family: string; count: number }>;
  /** a rival's region, named for the world's power of the rival's kind under its label, as the globe names it */
  rulers: Map<RegionId, string>;
  /** the world's power behind each name in rulers, by id */
  rulerIds: Map<RegionId, string>;
  /** a client region, with the world's power under its label: the kingdom that was Rome's client */
  clients: Map<RegionId, { id: string; name: string }>;
}

// who is drawn at each point: the corpus where it shows a status there, else the world's power
function holders(c: Circle, state: Record<RegionId, ControlStatus>, year: number, world: LensDeps['world']): Holders {
  const at: string[] = [];
  const polities: Holders['polities'] = new Map();
  const rulers: Holders['rulers'] = new Map();
  const rulerIds: Holders['rulerIds'] = new Map();
  const clients: Holders['clients'] = new Map();
  if (world) {
    for (const r of c.count.keys()) {
      const s = state[r];
      const anchor = REGION_META[r]?.labelAnchor;
      if (!anchor) continue;
      if (s === 'client') {
        const a = world.polityAt(anchor, year);
        if (a) clients.set(r, { id: a.polity.id, name: a.phase.name ?? a.polity.name });
        continue;
      }
      if (!s?.startsWith('rival-')) continue;
      const a = world.polityAt(anchor, year);
      if (a && a.polity.family === RIVAL_FAMILY[s.slice(6) as RivalId]) {
        rulers.set(r, a.phase.name ?? a.polity.name);
        rulerIds.set(r, a.polity.id);
      }
    }
  }
  for (let k = 0; k < c.samples.length; k++) {
    const r = c.region[k];
    const s = r ? state[r] : undefined;
    const rival = s?.startsWith('rival-') ? RIVAL_FAMILY[s.slice(6) as RivalId] : null;
    if (r && SHOWN(s) && !rival) {
      at.push(`r:${r}:${s}`);
      continue;
    }
    const a = world?.polityAt(c.samples[k] as [number, number], year) ?? null;
    // a rival's ground over a power of the rival's own kind is that power, in the rival's color: the same people as the world draws there
    if (rival && (!a || a.polity.family !== rival)) {
      at.push(`r:${r}:${s}`);
      continue;
    }
    if (!a) {
      at.push('-');
      continue;
    }
    at.push(`w:${a.polity.id}`);
    const p = polities.get(a.polity.id);
    if (p) p.count++;
    else polities.set(a.polity.id, { name: a.phase.name ?? a.polity.name, kind: a.polity.kind, family: a.polity.family, count: 1 });
  }
  // a region the corpus leaves to the world is named for the power drawn over most of it in the circle
  const tally = new Map<RegionId, Map<string, number>>();
  for (let k = 0; k < c.samples.length; k++) {
    const r = c.region[k];
    if (!r || SHOWN(state[r]) || !at[k].startsWith('w:')) continue;
    const t = tally.get(r) ?? new Map<string, number>();
    t.set(at[k].slice(2), (t.get(at[k].slice(2)) ?? 0) + 1);
    tally.set(r, t);
  }
  for (const [r, t] of tally) {
    const [id] = [...t].sort((a, b) => b[1] - a[1])[0];
    const p = polities.get(id);
    if (p) {
      rulers.set(r, p.name);
      rulerIds.set(r, id);
    }
  }
  return { at, polities, rulers, rulerIds, clients };
}

/**
 * who the globe draws over a region's label in a status and a year: Rome's standing in the
 * corpus's color, a rival as its kind of power, and ground the corpus leaves to the world as the
 * kind of power the world draws there. a rival of the kind the world already drew is the same
 * people (Parthia over Adiabene, the Hellenistic kings over the Ptolemies' Egypt)
 */
function drawnAt(region: RegionId, s: ControlStatus, year: number, world: LensDeps['world']): string {
  if (s.startsWith('rival-')) return `f:${RIVAL_FAMILY[s.slice(6) as RivalId]}`;
  if (SHOWN(s)) return `r:${s}`;
  const anchor = REGION_META[region]?.labelAnchor;
  const a = anchor && world ? world.polityAt(anchor as [number, number], year) : null;
  return a ? `f:${a.polity.family}` : '-';
}

/**
 * the changes an entry made to the ground in the circle that the globe draws: a region handed from
 * the world to a rival of the world's own kind (Egypt to the Hellenistic kings under Pyrrhus's entry,
 * where the Ptolemies were already drawn) changes nothing a reader can see
 */
function changesHere(k: number, c: Circle, world: LensDeps['world']): ControlChange[] {
  const year = EVENTS[k].year;
  return timeline()
    .diffAt(k)
    .filter((d) => touched(c, d.region) && (!world || drawnAt(d.region, d.from, year, world) !== drawnAt(d.region, d.to, year, world)));
}

function placesIn(world: NonNullable<LensDeps['world']>, year: number, center: LonLat, radiusKm: number) {
  const out = new Map<string, { name: string; rank: 1 | 2 | 3; kind?: string; km: number; note?: string }>();
  for (const p of world.places(year)) {
    const d = km(center, p.place.at);
    if (d > radiusKm) continue;
    // the note on the name in use that year: why it took that name
    let note: string | undefined;
    for (const nm of p.place.names ?? []) if ((nm.from ?? -Infinity) <= year && nm.name === p.name) note = nm.note;
    out.set(p.place.id, { name: p.name, rank: p.place.rank, kind: p.place.kind, km: d, note });
  }
  return out;
}

const standsIn = (from: number, to: number | undefined, year: number) => from <= year && (to == null || year <= to);

/** the work, or the stretch of it, that stands in the circle in a year, with its nearest point to the center; null where none does */
function standsHere(w: Work, year: number, center: LonLat, radiusKm: number): { approx?: boolean; km: number } | null {
  if (w.kind === 'site') {
    const d = km(center, w.at);
    return standsIn(w.from, w.to, year) && d <= radiusKm ? { approx: w.approx, km: d } : null;
  }
  let best: { approx?: boolean; km: number } | null = null;
  for (const s of w.stretches) {
    if (!standsIn(s.from, s.to, year)) continue;
    const d = lineDistance(s.path, center);
    if (d <= radiusKm && (!best || d < best.km)) best = { approx: s.approx, km: d };
  }
  return best;
}

// how near a course passes the centre: its waypoints can be far apart (a sea crossing), so each
// leg is measured, flat about the centre, which is near enough at a few hundred km
function lineDistance(path: readonly (readonly [number, number])[], center: LonLat): number {
  const cos = Math.cos((center[1] * Math.PI) / 180);
  const xy = (p: readonly [number, number]): [number, number] => [wrapLon(p[0] - center[0]) * KM_PER_DEG * cos, (p[1] - center[1]) * KM_PER_DEG];
  let prev: [number, number] | null = null;
  let best = Infinity;
  for (const p of path) {
    const q = xy(p);
    best = Math.min(best, Math.hypot(q[0], q[1]));
    if (prev) {
      const dx = q[0] - prev[0];
      const dy = q[1] - prev[1];
      const len = dx * dx + dy * dy;
      const t = len ? Math.min(1, Math.max(0, -(prev[0] * dx + prev[1] * dy) / len)) : 0;
      best = Math.min(best, Math.hypot(prev[0] + t * dx, prev[1] + t * dy));
    }
    prev = q;
  }
  return best;
}

// ------------------------------------------------------------------ which state to open on

/**
 * how the lens's state was chosen: written for the entry by hand; the year after a city or a work
 * at the entry's own mark ended with it; the state before the entry's own change to the ground in
 * the circle; the year before the entry's own work stood at its place; before the last change to
 * that ground; about a century earlier
 */
export type LensRule = 'authored' | 'destroyed' | 'own-change' | 'built' | 'last-change-here' | 'century';

export interface LensChoice extends LensState {
  rule: LensRule;
  center: LonLat;
  radiusKm: number;
  /** an authored pair's own sentence */
  line?: string;
}

// a place or a work this near an entry's own mark, ending in the entry's years, ended with it
const FELL_KM = 15;

/**
 * the state the lens opens on for the entry at index i, compared by state index, never by year (same-
 * year entries share a year), with the rule that chose it. never a state before the map's first
 * (1000 BCE), and never the entry's own state, which would compare the map with itself.
 *
 * null in two cases, and the globe should open no comparison of its own making for either:
 * - the entry has no one place (and no pair): there is nothing to center on. the historian's rule
 *   is no default lens: open the glass with only the hint to drag it onto a land, and no year or
 *   line until it is moved there (never a glass on whatever ground is mid-screen, a century back)
 * - nothing on the map comes before it (the first entry, 1000 BCE, and the half century after it):
 *   there is no earlier state to show. offer no lens from the entry ('Nothing earlier on this map'),
 *   and never a year before the first state
 */
export function lensDefault(i: number, deps: LensDeps, radiusKm: number = LENS_KM): LensChoice | null {
  const e = EVENTS[i];
  if (!e) return null;
  const c = chooseDefault(i, e, deps, radiusKm);
  return c && c.index >= 0 && c.year >= EVENTS[0].year && !(c.index === i && c.year === e.year) ? c : null;
}

/** fit the glass to the land that changed: never for a pair (its own circle) or a work (Hadrian's Wall, not the land near it) */
export function fitsChanged(rule: LensRule): boolean {
  return rule !== 'authored' && rule !== 'built';
}

/**
 * the land that changed inside a circle, as a center and a reach: the middle of the changed regions'
 * own ground in it, by a grid over the circle, and where that middle falls in the sea between them
 * (the coasts round the eastern Mediterranean) the changed ground nearest it. null where none of
 * their ground is in the circle
 */
export function changedFit(center: LonLat, radiusKm: number, regions: readonly string[], shapes: RegionShapes): { center: LonLat; radiusKm: number } | null {
  const want = new Set(regions);
  const polys = shapesOf(shapes)
    .filter((s) => want.has(s.id))
    .flatMap((s) => s.polys.map((rings) => ({ rings, box: s.box })));
  if (!polys.length) return null;
  const onIt = (q: LonLat) =>
    polys.some(({ rings, box }) => q[0] >= box[0] && q[0] <= box[2] && q[1] >= box[1] && q[1] <= box[3] && rings.length > 0 && inRing(q, rings[0]) && !rings.slice(1).some((h) => inRing(q, h)));
  const cos = Math.max(0.05, Math.cos((center[1] * Math.PI) / 180));
  const N = 8;
  const step = radiusKm / N;
  const hit: LonLat[] = [];
  for (let dy = -N; dy <= N; dy++) {
    for (let dx = -N; dx <= N; dx++) {
      const q: LonLat = [center[0] + (dx * step) / (111.2 * cos), center[1] + (dy * step) / 111.2];
      if (km(center, q) <= radiusKm && onIt(q)) hit.push(q);
    }
  }
  if (!hit.length) return null;
  // the middle, in a flat frame about the circle's center (near enough at a few hundred km)
  let sx = 0;
  let sy = 0;
  for (const q of hit) {
    sx += q[0] - center[0];
    sy += q[1] - center[1];
  }
  let mid: LonLat = [center[0] + sx / hit.length, center[1] + sy / hit.length];
  if (!onIt(mid)) mid = hit.reduce((a, b) => (km(b, mid) < km(a, mid) ? b : a));
  const reach = hit.map((q) => km(mid, q)).sort((a, b) => a - b);
  // most of it, not the last stray corner of a big region
  const far = reach[Math.min(reach.length - 1, Math.floor(reach.length * 0.9))];
  return { center: mid, radiusKm: Math.min(1800, Math.max(260, Math.round((far * 1.1 + 100) / 10) * 10)) };
}

/**
 * the entry's own lens: the state lensDefault chooses for the entry at k, and its circle, centered on
 * the land that changed inside it and fitted to that land (an authored pair and a work keep their
 * own). the glass opens on it, and the reading's row is offered from it (lensOfferYear), so the two
 * always say the same year. i is the state on the screen beside it
 */
export function lensChoiceOf(k: number, i: number, deps: LensDeps): { state: LensState; center: LonLat; radiusKm: number; rule: LensRule; line?: string } | null {
  const c = lensDefault(k, deps);
  if (!c) return null;
  const state = { index: c.index, year: c.year };
  let center: LonLat = [c.center[0], c.center[1]];
  let radiusKm = c.radiusKm;
  if (fitsChanged(c.rule)) {
    const d = lensDiff(i, state, center, radiusKm, deps);
    const fit = changedFit(center, radiusKm, d.territory.filter((t) => t.share > 0).map((t) => t.region), deps.regions);
    if (fit) ({ center, radiusKm } = fit);
  }
  return { state, center, radiusKm, rule: c.rule, line: c.line };
}

/**
 * the year the reading's 'Compare with' row names for the entry at i: its own lens's, where something
 * inside the glass differs; null where nothing would. the reading reads it from lensOffer.gen.ts,
 * written from this by lens.test.ts: its room is kept from the first paint, the year shows once the
 * globe has its data (lensReady), and a step costs nothing for it
 */
export function lensOfferYear(i: number, deps: LensDeps): number | null {
  const c = lensChoiceOf(i, i, deps);
  return c && lensDiff(i, c.state, c.center, c.radiusKm, deps).layers.length ? c.state.year : null;
}

function chooseDefault(i: number, e: RomeEvent, deps: LensDeps, radiusKm: number): LensChoice | null {
  // a pair brings its own center, so an entry with no one place of its own can still have one
  const pair = pairOf(e.id);
  if (pair) return { ...pairLens(pair), rule: 'authored', center: pair.center, radiusKm: pair.radiusKm ?? radiusKm, line: pair.line };
  const place = eventPlace(e);
  if (!place) return null;
  const center = place.at;
  // a city or a work drawn to its last year is still on the map in the year it fell (spans are inclusive): the lens shows the year after
  const fell = fellWith(e, place, deps);
  if (fell != null) return { ...stateInYear(fell), rule: 'destroyed', center, radiusKm };
  const c = circleOf(deps.regions, center, radiusKm);
  // the map just before a change; where that is still the entry's own year, the map as the year
  // before ended: two moments of 58 BCE under one label read as no comparison at all
  const before = (k: number): LensState => {
    const s = lensState(k - 1);
    if (s.year !== e.year) return s;
    const prev = stateInYear(prevYear(e.year));
    return EVENTS[prev.index].year < e.year ? prev : s;
  };
  if (i > 0 && changesHere(i, c, deps.world).length) return { ...before(i), rule: 'own-change', center, radiusKm };
  // a quiet entry about a work at its own place: the map the year before the work stood there, so
  // the line leads with the work (Hadrian's Wall, not Britain eighty years before it)
  const built = builtWith(e, place, deps);
  if (built != null && prevYear(built) >= EVENTS[0].year) return { ...stateInYear(prevYear(built)), rule: 'built', center, radiusKm };
  const last = lastChangeIn(i, nearOf(deps.regions, center, radiusKm), deps.world);
  if (last) return { ...before(last.index), rule: 'last-change-here', center, radiusKm };
  const back = centuryBefore(i);
  return back == null ? null : { ...lensState(back), rule: 'century', center, radiusKm };
}

// the last change near a place is looked for this far in, of the circle's radius: well inside any
// glass the globe opens there, never a coast grazed at the rim (Zama's Italy from Isthmia, 450 km
// across the sea, or Narbonensis from Rome)
const NEAR = 0.6;

/** the circle the last change near a place is looked for in */
const nearOf = (regions: RegionShapes, center: LonLat, radiusKm: number) => circleOf(regions, center, Math.round(radiusKm * NEAR));

/**
 * a change that is only the map beginning to draw a land in another power's hands: the corpus turns
 * the East on with Pyrrhus (Macedon 'comes onto the map' in 280, though it was Macedon all along).
 * that is the map's own history, not a change on the ground, so it is no 'last change'. a land the
 * map first draws as Rome's (Britain in 43) is a conquest, and counts, but for the named exceptions
 */
// the exceptions, by entry and region: a first drawing as a rival's that was a conquest in that
// year (Hamilcar's Spain from 237), and first drawings as Rome's that were not (Rhodes and the
// islands stayed free allies after Pompey's East; Dalmatia was Illyricum's long before 16 BCE)
const CONQUEST_FIRST = new Set(['barcid-spain-237bce']);
const NOT_A_CONQUEST = new Set(['pompey-east-66bce:rhodes-aegean', 'danube-frontier-16bce:dalmatia']);
const mapTurnedOn = (d: ControlChange, k: number) =>
  NOT_A_CONQUEST.has(`${EVENTS[k].id}:${d.region}`) || (d.from === 'unshown' && d.to.startsWith('rival-') && !CONQUEST_FIRST.has(EVENTS[k].id));

function lastChangeIn(i: number, c: Circle, world: LensDeps['world'], withinYears = Infinity): { index: number; changes: ControlChange[] } | null {
  for (let k = i - 1; k > 0; k--) {
    // the corpus runs in year order: once one entry is too far back, every one before it is
    if (yearsBetween(EVENTS[k].year, EVENTS[i].year) > withinYears) return null;
    const changes = changesHere(k, c, world).filter((d) => !mapTurnedOn(d, k));
    if (changes.length) return { index: k, changes };
  }
  return null;
}

/**
 * how far back the reading looks for the last change near a quiet entry's place: about a century.
 * further back the change is another story (Zama, 281 years before Vesuvius, made nothing of
 * Pompeii), and the reading says nothing rather than reach that far
 */
export const LAST_CHANGE_YEARS = 100;

/**
 * the last entry before the one at i whose change the globe draws near the entry's place (an
 * authored pair's center for its entry), well inside the circle, with those changes alone: the
 * change the reading names after an entry that changes nothing. null where nothing there changed
 * in the `withinYears` before it (LAST_CHANGE_YEARS). the lens itself looks back without a bound
 * (lensDefault): pass Infinity for the change it opens before
 */
export function lastChangeHere(
  i: number,
  deps: Pick<LensDeps, 'regions' | 'world'>,
  radiusKm: number = LENS_KM,
  withinYears: number = LAST_CHANGE_YEARS
): { index: number; changes: ControlChange[] } | null {
  const e = EVENTS[i];
  if (!e) return null;
  const pair = pairOf(e.id);
  const center = pair?.center ?? eventPlace(e)?.at;
  if (!center) return null;
  return lastChangeIn(i, nearOf(deps.regions, center, pair?.radiusKm ?? radiusKm), deps.world, withinYears);
}

/** the year after an entry ended a place or a work at its own mark, or tied to it by the work; null if it ended none */
function fellWith(e: RomeEvent, place: EventPlace, deps: LensDeps): number | null {
  const end = e.yearEnd ?? e.year;
  const within = (y: number | null | undefined) => y != null && y >= e.year && y <= end;
  const atMark = (at: LonLat) => !!place.mark && km(place.at, at) <= FELL_KM;
  let last: number | null = null;
  const note = (y: number) => {
    if (last == null || y > last) last = y;
  };
  for (const w of deps.works ?? []) {
    if (w.kind === 'site') {
      if (within(w.to) && (w.event === e.id || atMark(w.at))) note(w.to!);
    } else if (w.event === e.id) {
      for (const s of w.stretches) if (within(s.to)) note(s.to!);
    }
  }
  if (deps.world && place.mark) {
    for (const p of deps.world.places(e.year)) {
      if (!atMark(p.place.at)) continue;
      for (const [, to] of p.place.spans ?? []) if (within(to)) note(to!);
    }
  }
  return last == null ? null : nextYear(last);
}

// a work this near an entry's place is the entry's own ground (a wall's nearest fort, a site's dot)
const BUILT_KM = 60;

// and this many years before the entry is still its beginning
const BUILT_YEARS = 5;

/**
 * the year an entry's own work first stood at the entry's place, where it stands in the entry's
 * year and began with it; null otherwise (a temple begun in 447 and dedicated in 438 is not on the
 * map in 447, and a lens on 439 would compare nothing)
 */
function builtWith(e: RomeEvent, place: EventPlace, deps: LensDeps): number | null {
  let first: number | null = null;
  for (const w of deps.works ?? []) {
    if (w.event !== e.id) continue;
    const here = w.kind === 'site' ? (km(place.at, w.at) <= BUILT_KM ? [{ from: w.from, to: w.to }] : []) : w.stretches.filter((s) => lineDistance(s.path, place.at) <= BUILT_KM);
    for (const s of here) {
      if (!standsIn(s.from, s.to, e.year) || yearsBetween(s.from, e.year) > BUILT_YEARS) continue;
      if (first == null || s.from < first) first = s.from;
    }
  }
  return first;
}

const nextYear = (y: number) => (y === -1 ? 1 : y + 1);
// there is no year 0: the year before 1 CE is 1 BCE
const prevYear = (y: number) => (y === 1 ? -1 : y - 1);

/** the entry nearest a century before this one, at least fifty years before it */
function centuryBefore(i: number): number | null {
  const y = EVENTS[i].year;
  const target = y > 0 && y - 100 <= 0 ? y - 101 : y - 100;
  let best = -1;
  for (let k = 0; k < i; k++) {
    const yk = EVENTS[k].year;
    if (yearsBetween(yk, y) < 50) break;
    if (best < 0 || Math.abs(yearsBetween(yk, target)) <= Math.abs(yearsBetween(EVENTS[best].year, target))) best = k;
  }
  return best < 0 ? null : best;
}

const byId = new Map(EVENTS.map((e, i) => [e.id, i]));

/** the authored pair an entry opens on, if it has one */
export function pairOf(eventId: string): LensPair | null {
  return LENS_PAIRS.find((p) => p.event === eventId) ?? null;
}

/** the state an authored pair shows in its lens: an entry's, or the map in a year */
export function pairLens(pair: LensPair): LensState {
  return typeof pair.lens === 'number' ? stateInYear(pair.lens) : lensState(byId.get(pair.lens) ?? 0);
}

// ------------------------------------------------------------------ the entries in between

// an entry placed this near a place that appears, goes or is renamed in between, in the year it does, is why
const CAUSE_KM = 25;

/**
 * the entries between the two states whose change touches the circle, oldest first, as ids: those
 * whose map change falls in a region in it, those a work that differs names as its own, and those
 * placed at a place that appears, goes or changes its name in between, in the year it does
 */
export function lensBetween(screen: number | LensState, lens: number | LensState, center: LonLat, radiusKm: number, deps: LensDeps): string[] {
  const A = asState(screen);
  const B = asState(lens);
  const [lo, hi] = A.index < B.index || (A.index === B.index && A.year <= B.year) ? [A, B] : [B, A];
  const c = circleOf(deps.regions, center, radiusKm);
  const out = new Set<number>();
  // a change the globe draws the same on both sides is no reason for what the glass shows
  for (let k = lo.index + 1; k <= hi.index; k++) if (changesHere(k, c, deps.world).length) out.add(k);
  const inRange = (k: number | undefined): k is number => k != null && k >= lo.index && k <= hi.index;
  for (const w of deps.works ?? []) {
    if (!w.event) continue;
    const k = byId.get(w.event);
    if (inRange(k) && !standsHere(w, lo.year, center, radiusKm) !== !standsHere(w, hi.year, center, radiusKm)) out.add(k);
  }
  if (deps.world) {
    // the years a place changed between the two: began, ended (gone the year after) or took a new name
    const changes: { at: LonLat; year: number }[] = [];
    const before = new Map(deps.world.places(lo.year).filter((p) => km(center, p.place.at) <= radiusKm).map((p) => [p.place.id, p]));
    const after = new Map(deps.world.places(hi.year).filter((p) => km(center, p.place.at) <= radiusKm).map((p) => [p.place.id, p]));
    for (const [id, p] of after) {
      const q = before.get(id);
      if (!q) for (const [from] of p.place.spans ?? []) if (from > lo.year && from <= hi.year) changes.push({ at: p.place.at, year: from });
      if (q && q.name !== p.name) for (const nm of p.place.names) if (nm.from != null && nm.from > lo.year && nm.from <= hi.year) changes.push({ at: p.place.at, year: nm.from });
    }
    for (const [id, q] of before) {
      if (after.has(id)) continue;
      for (const [, to] of q.place.spans ?? []) if (to != null && to >= lo.year && to < hi.year) changes.push({ at: q.place.at, year: to });
    }
    for (let k = lo.index; k <= hi.index; k++) {
      const e = EVENTS[k];
      const at = eventPlace(e)?.at;
      if (!at) continue;
      const end = e.yearEnd ?? e.year;
      if (changes.some((ch) => ch.year >= e.year - 1 && ch.year <= end + 1 && km(at, ch.at) <= CAUSE_KM)) out.add(k);
    }
  }
  // a map change at the earlier state's own entry is in both (the loop above starts after it); a
  // place or a work that changed after that entry's year may still be its doing (a city it razed)
  return [...out].sort((a, b) => a - b).map((k) => EVENTS[k].id);
}

// ------------------------------------------------------------------ the line under the lens

const NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const count = (n: number) => NUMBER[n] ?? n.toLocaleString('en-US');

function listed(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

// a name inside a sentence: 'The Pharos' reads 'the Pharos' there
const inSentence = (name: string) => name.replace(/^The /, 'the ');

const RIVAL_WORDS: Record<RivalId, string> = {
  carthage: 'Carthage',
  hellenistic: 'a Hellenistic kingdom',
  parthia: 'Parthia',
  celtic: 'Celtic peoples',
  germanic: 'Germanic peoples',
  steppe: 'peoples of the steppe',
};

/** a status after a region's name: 'Dacia as a Roman province', 'Egypt under Carthage' */
function statusWords(status: ControlStatus, many: boolean, year: number): string | null {
  switch (status) {
    case 'core':
      return 'under Rome';
    case 'provincial':
      return many ? 'as Roman provinces' : 'as a Roman province';
    case 'client':
      return many ? 'as Rome’s clients' : 'as Rome’s client';
    case 'contested':
      return 'contested';
    case 'transient':
      return 'held for a moment';
    case 'breakaway':
      return 'in a breakaway state';
    case 'lost':
      return 'lost to Rome';
    case 'unshown':
      return null;
    default: {
      const rival = status.slice(6) as RivalId;
      // the Sasanians took Parthia's seat in 224
      return `under ${rival === 'parthia' && year >= 224 ? 'Persia' : RIVAL_WORDS[rival]}`;
    }
  }
}

/** an item that says how a land stood (statusWords): 'Numidia as Rome's client', 'Gaul contested' */
const hasStatus = (item: string) => / (?:under|as) \S| (?:contested|held for a moment|in a breakaway state|lost to Rome)$/.test(item);

// a name as said, to tell 'Armenia' the region from 'Armenia' the world's kingdom
const sameName = (name: string) => name.replace(/^the /i, '').toLowerCase();

/** one thing a side has that the other has not: in words, in fewer (its first name and a count), and how much it matters */
interface Item {
  words: string;
  brief: string;
  score: number;
  /** a land or a power, then a town, then a road or a statue: what is kept where there is room for less */
  rank: 2 | 1 | 0;
  /** lands: their names, and how they stood */
  names?: readonly string[];
  how?: string;
}

/**
 * what one side has that the other has not, as phrases, the biggest difference first. `near`: only
 * the places and works close to the center, so a lens on Vesuvius does not set the Colosseum,
 * 210 km off in Rome, against Pompeii
 */
function sideWords(d: LensDiff, side: 'screen' | 'lens', near = false): Item[] {
  const year = d[side].year;
  const other = side === 'screen' ? 'lens' : 'screen';
  const items: Item[] = [];
  const add = (words: string, score: number, rank: Item['rank'], brief = words, names?: readonly string[], how?: string) => items.push({ words, brief, score, rank, names, how });
  const said = new Set<string>();
  const close = (k: number) => !near || k <= Math.max(100, d.radiusKm / 4);
  // and among those, the nearer first: what stands at the center is what the lens is about
  const far = (k: number) => (8 * k) / d.radiusKm;
  // territory: who holds each region on this side. ground the corpus leaves to the world, and a
  // rival's ground where the world draws a power of the rival's kind, is named for that power (as
  // the globe names it); the same power on both sides is no change worth a word
  const groups = new Map<ControlStatus, { ids: RegionId[]; share: number }>();
  const rulerShare = new Map<string, number>();
  // a rival's regions with no power of its kind under the label take the name its others have, if they all have one
  const rivalRulerOf = (sd: 'screen' | 'lens') => {
    const named = new Map<ControlStatus, Set<string>>();
    for (const t of d.territory) {
      const r = sd === 'screen' ? t.screenRuler : t.lensRuler;
      if (r && t[sd].startsWith('rival-')) named.set(t[sd], new Set([...(named.get(t[sd]) ?? []), r]));
    }
    return new Map([...named].filter(([, rs]) => rs.size === 1).map(([st, rs]) => [st, [...rs][0]]));
  };
  const rivalRuler = rivalRulerOf(side);
  const theirRivalRuler = rivalRulerOf(other);
  for (const t of d.territory) {
    if (t.share < COVERS && !anchorIn(t.region, d.center, d.radiusKm)) continue;
    const s = t[side];
    const ruler = (side === 'screen' ? t.screenRuler : t.lensRuler) ?? rivalRuler.get(s);
    const theirs = (side === 'screen' ? t.lensRuler : t.screenRuler) ?? theirRivalRuler.get(t[other]);
    if ((s === 'unshown' || s.startsWith('rival-')) && ruler) {
      if (ruler !== theirs) rulerShare.set(ruler, (rulerShare.get(ruler) ?? 0) + t.share);
      continue;
    }
    if (s === 'unshown') continue;
    const g = groups.get(s) ?? { ids: [], share: 0 };
    g.ids.push(t.region);
    g.share += t.share;
    groups.set(s, g);
  }
  // the regions first, so a power of the same name is not said again beside them: 'Armenia as
  // Rome's client', never 'Armenia as Rome's client and Armenia'
  for (const [status, g] of groups) {
    // named as the glass's own labels name them in that year (regionNames). a client kingdom named
    // on the other side as a power keeps that name here: 'the Ptolemaic Kingdom' inside and 'the
    // Ptolemaic Kingdom as Rome's client' outside, one state under one name, never 'Egypt' for it.
    // and once, where it held two lands (Egypt and Cyprus)
    const names = [
      ...new Set(
        g.ids.map((id) => {
          const t = d.territory.find((x) => x.region === id);
          const client = side === 'screen' ? t?.screenClient : t?.lensClient;
          return (status === 'client' && client) || regionName(id, status, REGION_META[id]?.name ?? id, year);
        })
      ),
    ];
    const words = statusWords(status, names.length > 1, year);
    if (!words) continue;
    // never a bare count: up to four by name, else the three largest and how many more
    const shown = names.length <= 4 ? names : names.slice(0, 3);
    for (const nm of shown) said.add(sameName(nm));
    const who = shown.length === names.length ? listed(shown) : `${shown.join(', ')} and ${count(names.length - shown.length)} more`;
    // (a land the map draws as Rome's too early is a last word only where there is no other)
    const early = ROMAN(status) && g.ids.every((id) => LENS_HEDGES.some((h) => h.region === id && year >= (h.from ?? -Infinity) && year < (h.truly ?? (h.to ?? Infinity) + 1)));
    add(`${who} ${words}`, 10 + g.share * 100, early ? 1 : 2, names.length > 2 ? `${names[0]} and ${count(names.length - 1)} more ${words}` : undefined, names, words);
  }
  // places before powers: a city and the power of its name are one name on a side, said once, as
  // the place ('Carthage and Pietrabbondante', never '...; Carthage' for the Carthaginian state too).
  // a new name said once, on the later side, with the old one ('Uskudama, refounded as
  // Hadrianopolis'), never as two places; then what stands only here, the best known by name
  const later = d.lens.year > d.screen.year ? 'lens' : 'screen';
  for (const p of d.places) {
    if (side !== later || !p[side] || !p[other] || !close(p.km)) continue;
    const how = p.how === 'refounded' ? 'refounded as' : p.how === 'renamed' ? 'renamed' : 'called';
    said.add(sameName(p[side]!));
    said.add(sameName(p[other]!));
    add(`${p[other]}, ${how} ${p[side]}`, 45 - p.rank * 10 - far(p.km), 1);
  }
  const only = d.places.filter((p) => p[side] && !p[other] && close(p.km) && !said.has(sameName(p[side]!))).sort((a, b) => a.rank - b.rank || a.km - b.km);
  if (only.length) {
    // never a bare count: two by name, and how many more beside them
    const noun = only.every((p) => p.kind === 'city' || p.kind === 'port' || p.kind == null) ? 'towns' : 'places';
    const named = only.length <= 3 ? only : only.slice(0, 2);
    for (const p of named) said.add(sameName(p[side]!));
    const words = only.length <= 3 ? listed(only.map((p) => p[side]!)) : listed([...named.map((p) => p[side]!), `${count(only.length - 2)} more ${noun}`]);
    add(words, Math.max(...only.map((p) => 35 - p.rank * 10 - far(p.km))) + only.length, 1, only.length > 2 ? `${only[0][side]} and ${count(only.length - 1)} more ${noun}` : undefined);
  }
  for (const [ruler, share] of rulerShare) {
    if (said.has(sameName(ruler))) continue;
    said.add(sameName(ruler));
    add(ruler, 10 + share * 100, 2);
  }
  // the world's powers drawn on this side only, unless one is already said by that name, or as a
  // client region of this side (Zama's Numidia: the client and the Kingdom of Numidia are one state)
  const clientIds = new Set(d.territory.filter((t) => t[side] === 'client').map((t) => (side === 'screen' ? t.screenClientId : t.lensClientId)));
  for (const p of d.polities) {
    if (p.side !== side || p.share < 0.05 || said.has(sameName(p.name)) || clientIds.has(p.id)) continue;
    said.add(sameName(p.name));
    add(p.name, 5 + p.share * 100, 2);
  }
  // works, the best known first, each once (a road and a wall may share no name, but a site and a place can)
  for (const w of d.works) {
    if (w.side !== side || !close(w.km) || said.has(sameName(w.name))) continue;
    said.add(sameName(w.name));
    add(inSentence(w.name), 40 - w.rank * 10 - far(w.km), 0);
  }
  // how much of the ground the Mediterranean world knew of, in words (the authored lines' 'less of
  // the land known'), and last: it says how much, not what, so it closes the list or is left out
  if (d.known && d.layers.includes('known') && d.known[side] > d.known[other]) add('more of the land known', 0, 0);
  return items.sort((a, b) => b.score - a.score);
}

/** the authored pair whose entry is on the screen, whatever the lens shows */
function screenPair(d: LensDiff): LensPair | null {
  return (
    LENS_PAIRS.find((p) => {
      const at = byId.get(p.event);
      return at === d.screen.index && d.screen.year === EVENTS[at].year;
    }) ?? null
  );
}

// how far from the center a pair's own place may sit and its line still hold: anywhere well inside the glass
const PAIR_REACH = 0.8;

/** the authored pair the lens is showing: its entry on the screen, its state in the glass, its place inside it */
function pairShown(d: LensDiff): LensPair | null {
  const p = screenPair(d);
  if (!p) return null;
  const l = pairLens(p);
  return l.index === d.lens.index && l.year === d.lens.year && km(p.center, d.center) <= d.radiusKm * PAIR_REACH ? p : null;
}

/** a pair's line, and the shorter one a small phone has room for, where it has one */
export const pairLines = (event: string): string[] => {
  const p = LENS_PAIRS.find((q) => q.event === event);
  return p ? (p.brief ? [p.line, p.brief] : [p.line]) : [];
};

/** the strip's sentence whole: 'Inside, 100 CE: the Dacians. Outside, 101 CE: Dacia as a Roman province.' */
export const lensLine = (d: LensDiff): string => lensLines(d)[0];

/**
 * the sentence for the strip under the lens, from the biggest differences, whole and then shorter and
 * shorter: a phone takes the first that fits its room, where it used to cut the end off, which is where
 * the line says what changed. each says both sides. an authored pair's own where the lens is that pair's
 */
export function lensLines(d: LensDiff): string[] {
  const pair = pairShown(d);
  if (pair) return pairLines(pair.event);
  const lensYear = formatYear(d.lens.year);
  const screenYear = formatYear(d.screen.year);
  // two entries of one year: the lens is a step back or on in it
  const lensLabel = d.lens.year !== d.screen.year ? lensYear : d.lens.index < d.screen.index ? `earlier in ${lensYear}` : `later in ${lensYear}`;
  // where no land changed hands (a city buried, a temple burned), what stands near the center
  // first, and the whole circle only where nothing near differs. where lands did, the glass may sit
  // off its subject (a phone lifts it over the strip), and every place in it is part of the story
  const near = !d.layers.includes('territory');
  let inside = sideWords(d, 'lens', near);
  let outside = sideWords(d, 'screen', near);
  if (!inside.length && !outside.length) {
    inside = sideWords(d, 'lens');
    outside = sideWords(d, 'screen');
  }
  // items that hold their own 'and' or comma are set apart by semicolons, and so is a bare name
  // beside a name with a status, so the status cannot read as both's: 'the Ptolemaic Kingdom;
  // Numidia as Rome's client', never 'the Ptolemaic Kingdom and Numidia as Rome's client'
  const list = (items: string[]) => (items.some((i) => / and |,/.test(i)) || (items.some(hasStatus) && !items.every(hasStatus)) ? items.join('; ') : listed(items));
  const lensEarlier = d.lens.index < d.screen.index || (d.lens.index === d.screen.index && d.lens.year < d.screen.year);
  if (!inside.length && !outside.length) {
    if (d.lens.year === d.screen.year) return [`Nothing on the map differs here within ${screenYear}.`];
    const [a, b] = lensEarlier ? [lensYear, screenYear] : [screenYear, lensYear];
    return [`Nothing on the map differs here between ${a} and ${b}.`];
  }
  const sentence = (ins: Item[], outs: Item[], brief: boolean, once: boolean): string => {
    const say = (x: Item) => (brief ? x.brief : x.words);
    const i = list(ins.map(say));
    const o = list(outs.map((x, k) => (once && sameLands(x, ins, k === 0)) || say(x)));
    if (!i) return `Outside, ${screenYear}: ${o}; inside, ${lensLabel}, ${lensEarlier ? 'not yet' : 'no longer'}.`;
    if (!o) return `Inside, ${lensLabel}: ${i}; outside, ${screenYear}, ${lensEarlier ? 'no longer' : 'not yet'}.`;
    return `Inside, ${lensLabel}: ${i}. Outside, ${screenYear}: ${o}.`;
  };
  const [i3, o3] = [inside.slice(0, 3), outside.slice(0, 3)];
  // what is left when a side has room for one thing: lands before towns before roads and statues, and of
  // those the biggest. where two are as big, the land the other side names too
  let last: [Item | null, Item | null] = [null, null];
  let most = -1;
  for (const i of inside.length ? inside : [null])
    for (const o of outside.length ? outside : [null]) {
      const n = ((i?.rank ?? 0) + (o?.rank ?? 0)) * 1e4 + (i?.names && o?.names?.some((x) => i.names!.includes(x)) ? 1 : 0) + (i?.score ?? 0) + (o?.score ?? 0);
      if (n > most) [most, last] = [n, [i, o]];
    }
  // and with it the next best, a land if there is one
  const two = (side: Item[], kept: Item | null) => {
    const [next] = side.filter((x) => x !== kept).sort((a, b) => Number(b.rank === 2) - Number(a.rank === 2) || b.score - a.score);
    return side.filter((x) => x === kept || x === next);
  };
  const rows = [
    [i3, o3],
    [two(inside, last[0]), two(outside, last[1])],
    last.map((x) => (x ? [x] : [])),
  ];
  const whole = sentence(i3, o3, false, false);
  // three, two and one a side, with the same lands named once; and each by its first name and a count
  const shorter = rows.flatMap(([i, o]) => [sentence(i, o, false, true), sentence(i, o, true, true)]);
  return [whole, ...new Set(shorter.filter((x) => x.length < whole.length).sort((a, b) => b.length - a.length))];
}

/**
 * lands the other side has just named, all of them and no others: 'both as Roman provinces', 'the same
 * four contested'. null for any other, and where the words could mean two groups
 */
function sameLands(x: Item, others: Item[], first: boolean): string | null {
  const n = x.names?.length ?? 0;
  const alike = others.filter((y) => y.names?.length === n);
  if (n < 2 || alike.length !== 1 || !alike[0].names!.every((name) => x.names!.includes(name))) return null;
  return `${n === 2 && first && others.length === 1 ? 'both' : `the same ${count(n)}`} ${x.how}`;
}

/**
 * what an entry in between did inside the circle, in a few words for its row under the lens:
 * 'Arabia Petraea as a Roman province' for Trajan's Dacian wars under a lens on Jerusalem, whose
 * title says nothing of it. null where the entry is there for a place or a work alone
 */
export function changedHere(id: string, center: LonLat, radiusKm: number, deps: LensDeps): string | null {
  const k = byId.get(id);
  if (k == null) return null;
  const changes = changesHere(k, circleOf(deps.regions, center, radiusKm), deps.world);
  const year = EVENTS[k].year;
  const byTo = new Map<ControlStatus, RegionId[]>();
  for (const ch of changes) byTo.set(ch.to, [...(byTo.get(ch.to) ?? []), ch.region]);
  const parts: string[] = [];
  for (const [to, ids] of byTo) {
    const words = statusWords(to, ids.length > 1, year);
    if (!words) continue;
    const names = ids.map((r) => regionName(r, to, REGION_META[r]?.name ?? r, year));
    parts.push(`${ids.length > 3 ? `${count(ids.length)} regions` : listed(names)} ${words}`);
  }
  return parts.length ? parts.slice(0, 2).join('; ') : null;
}

// ------------------------------------------------------------------ what the data cannot say

// an earliest source this far after its entry is worth a word (the reading gives every source's distance)
const LATE_SOURCE = 150;

// drawn as Rome's own: what a note on a region drawn too early is about (a client or a contest is not)
const ROMAN = (s: ControlStatus | undefined) => s === 'core' || s === 'provincial';

/**
 * the honesty notes for a lens, each a short plain sentence, derived from the difference and the
 * entries in between: the map colors whole provinces; held but not for long is hindsight; an entry
 * in between is legend or reconstruction; its earliest source was written long after; a work's
 * dates are approximate. `sourcesOf` gives an entry's sources where its era's prose has loaded
 * (lib/prose.ts peekProse); without it, or for an era not loaded, the source note is left out
 */
export function lensCaveats(d: LensDiff, between: readonly string[], sourcesOf?: (id: string) => readonly Source[] | null | undefined): string[] {
  const out: string[] = [];
  const push = (note: string) => {
    if (!out.includes(note)) out.push(note);
  };
  // where the map's own choice for the entry overstates, its pair says so: first, while the entry
  // is on the screen and the pair's ground is under the glass, unless the pair's own line is
  // showing and says it already (Dacia's hedge is no note for a glass over the Levant)
  const pair = screenPair(d);
  if (pair?.hedge && !pairShown(d) && km(pair.center, d.center) <= d.radiusKm) push(pair.hedge);
  // and a note that follows its overstatement: a region the glass shows, drawn as Rome's on either
  // side in a year the map draws it too early (Achaea from 146 to 28 BCE, on Corinth or on Athens;
  // Latium under the kings), whatever the entry; else an entry's own, on its ground
  const T = timeline();
  for (const h of LENS_HEDGES) {
    if (h.region) {
      const region = h.region;
      // a region the line names counts wherever the glass shows it; one it does not name only where
      // its label stands well inside the rim (Latium's, 560 km from Syracuse, is no note there)
      const named = d.territory.some((t) => t.region === region);
      const shown = (d.regionsIn ? d.regionsIn.includes(region) : anchorIn(region, d.center, d.radiusKm)) && (named || anchorIn(region, d.center, d.radiusKm * 0.8));
      const early = (s: LensState) => s.year >= (h.from ?? -Infinity) && s.year <= (h.to ?? Infinity) && ROMAN(T.stateAt(s.index)[region]);
      if (shown && (early(d.screen) || early(d.lens))) push(h.hedge);
      continue;
    }
    const at = h.event == null ? undefined : byId.get(h.event);
    if (at != null && h.center && at === d.screen.index && d.screen.year === EVENTS[at].year && km(h.center, d.center) <= d.radiusKm) push(h.hedge);
  }
  // a hedge that says the map's color overstates (they open 'The map ...'): then the general note
  // gives its place to the particular ones below (a line's own works dated roughly, a legend in
  // between). a hedge about something else (Bar Kokhba's sources) leaves it be
  const hedged = out.some((n) => n.startsWith('The map '));
  if (d.territory.some((t) => t.screen === 'transient' || t.lens === 'transient')) out.push('Held, but not for long is hindsight: no one at the time knew it would not last.');
  // two of each at most, legends before reconstructions, the latest sources first: a strip, not a list
  const entries = between.map((id) => EVENTS[byId.get(id) ?? -1]).filter((e): e is RomeEvent => !!e);
  const shaky = [...entries.filter((e) => e.reliability === 'legendary'), ...entries.filter((e) => e.reliability === 'reconstructed')];
  for (const e of shaky.slice(0, 2)) {
    out.push(e.reliability === 'legendary' ? `${e.title}: a legend, to be read as story, not record.` : `${e.title}: reconstructed, since the sources are thin.`);
  }
  if (sourcesOf) {
    const late = entries.map((e) => ({ e, ...lateSource(e, sourcesOf(e.id)) })).filter((x) => x.words);
    for (const { e, words } of late.sort((a, b) => b.n - a.n).slice(0, 2)) out.push(`${e.title}: the earliest source cited for it was written ${words}.`);
  }
  const rough = d.works.filter((w) => w.approx).map((w) => inSentence(w.name));
  if (rough.length) {
    const names = listed(rough.slice(0, 3));
    out.push(`${names.charAt(0).toUpperCase()}${names.slice(1)} ${rough.length === 1 ? 'is' : 'are'} dated only roughly.`);
  }
  // the general note last: the strip keeps two, and the particular ones say more
  if (!hedged && d.layers.includes('territory') && d.territory.length) out.push('The map colors whole provinces, not exact borders.');
  return out;
}

/**
 * how long after an entry its earliest dated source was written, in the reading's own words
 * ('about 350 years later') and in years, where that is more than LATE_SOURCE years; '' otherwise. the reading's
 * figure for each source (writers.ts), taken without the source's note, which only says it twice
 */
function lateSource(e: RomeEvent, sources: readonly Source[] | null | undefined): { n: number; words: string } {
  if (!sources?.length) return { n: 0, words: '' };
  let best: { n: number; words: string } | null = null;
  for (const s of sources) {
    const bare = { author: s.author, work: s.work };
    // the distance alone, counted as if the date were exact, to find the nearest source
    const plain = writtenWhen(bare, { id: e.id, year: e.year, yearEnd: e.yearEnd });
    const n = plain === 'at the time' ? 0 : plain === 'within a decade' ? 5 : Number(/^about ([\d,]+) years later$/.exec(plain)?.[1].replace(/,/g, '') ?? NaN);
    if (Number.isNaN(n)) continue;
    if (!best || n < best.n) best = { n, words: writtenWhen(bare, e) };
  }
  // an entry dated 'c.' has no distance under two centuries (timeWords), and then nothing is said
  return best && best.n > LATE_SOURCE && best.words ? best : { n: 0, words: '' };
}
