// bends each seed polygon (scripts/seed/*.json) to the rivers and crests (lib/bend.mjs), clips it to
// Natural Earth land, carves it around regions already placed in PRIORITY order, and emits
// regions.json + regionMeta.ts.
//
//   npm run build:regions                       write the three files
//   node scripts/build-regions.mjs --check      write nothing, exit 1 if a file on disk differs

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as topojson from 'topojson-client';
import pc from 'polygon-clipping';
import { bendRing, makeEdges, theBend, trimSlivers } from './lib/bend.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SEED_DIR = join(__dirname, 'seed');
const OUT_GEO = join(ROOT, 'src', 'data', 'regions.json');
const OUT_META = join(ROOT, 'src', 'data', 'regionMeta.ts');
const OUT_GLOBE = join(ROOT, 'src', 'data', 'regions-globe.json');

// with --check nothing is written: each file on disk is compared with what the seeds make.
// src/data/regions.test.ts runs it, so a hand edit, or a seed changed without a rebuild,
// fails the tests the way a stale corpus or world file does
const CHECK = process.argv.includes('--check');
const stale = [];
// writes or compares, and answers with the size in bytes for the log
function emit(path, text) {
  if (!CHECK) writeFileSync(path, text);
  else {
    let onDisk = null;
    try {
      onDisk = readFileSync(path, 'utf8');
    } catch {
      // a missing file is a stale one
    }
    if (onDisk !== text) stale.push(path.replace(ROOT + '/', ''));
  }
  return Buffer.byteLength(text);
}
const did = CHECK ? 'checked' : 'wrote';

// Atlantic to eastern Iran, Sahara/Yemen to northern Britain
const BBOX = { lonMin: -12, latMin: 10, lonMax: 64, latMax: 62 };
// degrees (~3 km), applied to the land before clipping so every region shares one coast
const SIMPLIFY_TOLERANCE = 0.03;
// square degrees, anything smaller is a sliver
const MIN_RING_AREA = 0.02;
const ROUND = 1000; // 3 decimal places ≈ 100 m: at 1 km a bent border went up in steps close in

// fine to coarse: earlier regions keep their authored boundary, later ones are carved around them
const PRIORITY = [
  // magna-graecia first so it keeps its coastal strip
  'magna-graecia', 'liguria', 'umbria', 'picenum', 'latium', 'campania',
  'samnium', 'apulia', 'lucania-bruttium', 'etruria', 'venetia', 'cisalpina',
  'sicilia', 'sardinia-corsica',
  // small islands
  'baleares', 'creta', 'cyprus', 'rhodes-aegean',
  // balkans, small first
  'illyricum-north', 'epirus',
  // east, small before large. the three around Nisibis go before osroene and assyria, which are
  // drawn generously and carved round them: the middle Euphrates (Dura, Circesium), the land Jovian
  // gave up in 363 (Nisibis, Singara) and Corduene beyond the Tigris
  'judaea', 'middle-euphrates', 'mesopotamia-north', 'corduene', 'osroene', 'assyria', 'cilicia', 'lycia-pamphylia', 'asia',
  'bithynia-pontus', 'galatia', 'cappadocia', 'syria', 'armenia',
  'arabia-petraea', 'mesopotamia', 'caucasus', 'media', 'persis',
  // north-west
  'agri-decumates', 'germania-inferior', 'germania-superior',
  'gallia-narbonensis', 'gallia-belgica', 'gallia-lugdunensis',
  'gallia-aquitania', 'britannia-north', 'britannia-south', 'caledonia',
  'hibernia',
  // danube and the large balkan regions
  'raetia', 'noricum', 'pannonia', 'dalmatia', 'moesia', 'dacia', 'macedonia',
  'thracia', 'achaea',
  // africa
  'aegyptus', 'cyrenaica', 'africa-proconsularis', 'numidia',
  'mauretania-caesariensis', 'mauretania-tingitana',
  // interior last, it overlaps the other Iberian seeds freely
  'hispania-baetica', 'lusitania', 'hispania-tarraconensis', 'hispania-interior',
  // coarse peripheries, carved around everything else
  'aethiopia-nubia', 'arabia-felix', 'hunnic-heartland', 'parthia-core',
  'germania-magna', 'pontic-steppe',
];

// Natural Earth 1:50m land (public domain) from the world-atlas package
function loadLand() {
  const path = join(ROOT, 'node_modules', 'world-atlas', 'land-50m.json');
  const topo = JSON.parse(readFileSync(path, 'utf8'));
  const feature = topojson.feature(topo, topo.objects.land);
  const geom = feature.type === 'FeatureCollection' ? feature.features[0].geometry : feature.geometry;
  return geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
}

function bboxPolygon() {
  const { lonMin, latMin, lonMax, latMax } = BBOX;
  return [[[
    [lonMin, latMin], [lonMax, latMin], [lonMax, latMax], [lonMin, latMax], [lonMin, latMin],
  ]]];
}

// Douglas-Peucker on a closed ring, first == last kept
function simplifyRing(ring, tol) {
  if (ring.length <= 4) return ring;
  const keep = new Array(ring.length).fill(false);
  keep[0] = keep[ring.length - 1] = true;
  const stack = [[0, ring.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let maxD = 0;
    let maxI = -1;
    const [ax, ay] = ring[a];
    const [bx, by] = ring[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = ring[i];
      let d;
      if (len2 === 0) {
        d = Math.hypot(px - ax, py - ay);
      } else {
        const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
        d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
      }
      if (d > maxD) {
        maxD = d;
        maxI = i;
      }
    }
    if (maxD > tol) {
      keep[maxI] = true;
      stack.push([a, maxI], [maxI, b]);
    }
  }
  const out = ring.filter((_, i) => keep[i]);
  return out.length >= 4 ? out : ring;
}

function simplifyMultiPolygon(mp, tol) {
  const out = [];
  for (const poly of mp) {
    const rings = poly
      .map((r) => simplifyRing(r, tol))
      .filter((r) => r.length >= 4 && Math.abs(ringArea(r)) >= MIN_RING_AREA / 4);
    if (rings.length) out.push(rings);
  }
  return out;
}

function ringArea(ring) {
  let a = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return a / 2;
}

// keep: gaps closed into this region (closeGaps, below). a closed gap can join its region only at a
// corner and so stand as a polygon of its own, under the size kept otherwise; dropping it left the
// gap gold in the tint and empty to a press
function cleanMultiPolygon(mp, keep = []) {
  const out = [];
  for (const poly of mp) {
    if (!poly.length) continue;
    if (Math.abs(ringArea(poly[0])) < MIN_RING_AREA && !keep.some((g) => pc.intersection([poly], g).length)) continue;
    const rings = [poly[0], ...poly.slice(1).filter((r) => Math.abs(ringArea(r)) > MIN_RING_AREA / 2)];
    out.push(
      rings.map((r, ri) => {
        // d3-geo wants exterior rings clockwise (negative planar area) and holes counterclockwise,
        // the opposite of RFC 7946 which polygon-clipping emits. wrong winding renders as the whole world minus the region
        const a = ringArea(r);
        const wantNegative = ri === 0;
        const oriented = (wantNegative ? a > 0 : a < 0) ? [...r].reverse() : r;
        return oriented.map(([x, y]) => [Math.round(x * ROUND) / ROUND, Math.round(y * ROUND) / ROUND]);
      })
    );
  }
  return out;
}

const edge = makeEdges(await theBend(), ROUND);
function seedToMultiPolygon(rings) {
  // every seed ring is its own outer ring, no holes, closed here if the author didn't
  return rings.map((r) => {
    const ring = [...r];
    const [fx, fy] = ring[0];
    const [lx, ly] = ring[ring.length - 1];
    if (fx !== lx || fy !== ly) ring.push([fx, fy]);
    return [bendRing(ring, edge)];
  });
}

console.time('total');
console.time('land');
const landRaw = loadLand();
const landClipped = pc.intersection(landRaw, bboxPolygon());
const land = simplifyMultiPolygon(landClipped, SIMPLIFY_TOLERANCE);
console.timeEnd('land');
console.log(`land polygons: ${land.length}, points: ${countPoints(land)}`);

const seeds = new Map();
for (const f of readdirSync(SEED_DIR).filter((f) => f.endsWith('.json'))) {
  const data = JSON.parse(readFileSync(join(SEED_DIR, f), 'utf8'));
  for (const r of data.regions) {
    if (seeds.has(r.id)) throw new Error(`duplicate seed region: ${r.id} (in ${f})`);
    seeds.set(r.id, r);
  }
}

const missing = PRIORITY.filter((id) => !seeds.has(id));
const extra = [...seeds.keys()].filter((id) => !PRIORITY.includes(id));
if (missing.length) console.warn(`MISSING seeds: ${missing.join(', ')}`);
if (extra.length) console.warn(`UNKNOWN seed ids (not in priority list): ${extra.join(', ')}`);

const features = [];
const meta = [];
// each region before it is cleaned, for closing the gaps between them (closeGaps, below)
const rawFills = new Map();
const rawGeoms = new Map();
let placedUnion = null;
// the globe tints fills only where its own high-resolution imagery says there's land, so it wants
// the same partition without the coarse coastline: each seed carved by the seeds placed before it
const fills = {};
let placedSeeds = null;
const bboxMP = bboxPolygon();

for (const id of PRIORITY) {
  const seed = seeds.get(id);
  if (!seed) continue;
  const seedMP = seedToMultiPolygon(seed.rings);
  // polygon-clipping occasionally trips over near-coincident edges; snapping both operands to a
  // fine grid and trying again is enough to get it through
  const snap = (mp, k) => mp.map((poly) => poly.map((r) => r.map(([x, y]) => [Math.round(x * k) / k, Math.round(y * k) / k])));
  for (const k of [0, 1e5, 1e4, 1e3]) {
    try {
      const a = k ? snap(seedMP, k) : seedMP;
      const placed = placedSeeds && k ? snap(placedSeeds, k) : placedSeeds;
      let fill = pc.intersection(a, bboxMP);
      if (k) fill = snap(fill, k);
      if (placed && fill.length) fill = pc.difference(fill, placed);
      if (k) fill = snap(fill, k);
      // what a trim leaves over is free for the regions placed after, or closed as a crack at the end
      fill = fill.map((poly) => [trimSlivers(poly[0]), ...poly.slice(1)]).filter((poly) => poly[0].length > 3);
      placedSeeds = placed ? pc.union(placed, fill) : fill;
      rawFills.set(id, fill);
      fills[id] = cleanMultiPolygon(fill);
      break;
    } catch (err) {
      if (k === 1e3) console.error(`FAILED carving fill ${id}: ${err.message}`);
    }
  }
  let geom;
  try {
    geom = pc.intersection(rawFills.get(id), land);
  } catch (err) {
    console.error(`FAILED clipping ${id}: ${err.message}`);
    continue;
  }
  rawGeoms.set(id, geom);
  geom = cleanMultiPolygon(geom);
  if (!geom.length) {
    console.warn(`EMPTY after clip: ${id} — seed may be all sea or fully covered by higher-priority regions`);
    continue;
  }
  try {
    placedUnion = placedUnion ? pc.union(placedUnion, geom) : geom;
  } catch (err) {
    console.warn(`union failed after ${id} (continuing without adding): ${err.message}`);
  }
  features.push({
    type: 'Feature',
    id,
    properties: {},
    geometry: { type: 'MultiPolygon', coordinates: geom },
  });
  meta.push({
    id,
    name: seed.name,
    modernHint: seed.modernHint,
    labelAnchor: seed.labelAnchor,
    labelMinZoom: seed.labelMinZoom ?? 1,
  });
}

// the seeds are drawn by hand and do not always meet. where they leave a gap wholly inside the
// regions (a hole in their union), the globe showed bare land in the middle of a province: on the
// Apennines in the Sabine country, by Beneventum, in Carniola. a gap is closed only where it is
// named here, with the region history gives it, and the same in the tint and in the regions a
// press finds, so no border runs through gold. any other gap stays open: the sea between Spain
// and Africa or Ireland and Britain, and the wedge from Lake Geneva into the Valais, which lay in
// two provinces (Genava in Narbonensis, the Vallis Poenina with Raetia) and wants its seeds redrawn
const GAP_OWNER = [
  { at: [3.98, 45.23], id: 'gallia-aquitania' }, // the Arverni's hills, Aquitania from Augustus
  { at: [4.95, 47.98], id: 'germania-superior' }, // the Lingones' land by Langres, Germania Superior's from Domitian
  { at: [13.12, 42.68], id: 'samnium' }, // Sabine too, by Falacrinae north-west of Amiternum
  { at: [14.88, 45.89], id: 'pannonia' }, // Lower Carniola, Neviodunum's country
  { at: [15.51, 46.01], id: 'pannonia' }, // and the rest of it, up the Savus
  { at: [15.27, 41.0], id: 'samnium' }, // the Hirpini by Beneventum and Aeclanum, Samnites
];
const GAP_NEAR = 0.35;
// which named gaps closed, by their place in GAP_OWNER, on land and in the fills
const gapsClosed = { land: new Set(), fills: new Set() };
function closeGaps(parts, union, clip, what, within = null) {
  const changed = new Map();
  for (const poly of union ?? []) {
    for (const hole of poly.slice(1)) {
      const cx = hole.reduce((t, p) => t + p[0], 0) / hole.length;
      const cy = hole.reduce((t, p) => t + p[1], 0) / hole.length;
      // the nearest named point, not the first within reach: two can stand close together
      let named = null;
      for (const g of GAP_OWNER) {
        const d = Math.hypot(g.at[0] - cx, g.at[1] - cy);
        if (d <= GAP_NEAR && (!named || d < Math.hypot(named.at[0] - cx, named.at[1] - cy))) named = g;
      }
      if (!named || !parts.has(named.id)) continue;
      try {
        let gap = [[hole]];
        if (clip) gap = pc.intersection(gap, clip);
        if (within) gap = within.has(named.id) ? pc.intersection(gap, pc.union(...within.get(named.id))) : [];
        if (!gap.length) continue;
        parts.set(named.id, pc.union(parts.get(named.id), gap));
        gapsClosed[clip ? 'land' : 'fills'].add(GAP_OWNER.indexOf(named));
        changed.set(named.id, [...(changed.get(named.id) ?? []), gap]);
      } catch (err) {
        console.warn(`could not close the gap by ${named.id}: ${err.message}`);
      }
    }
  }
  console.log(`closed the named gaps between ${what}: ${[...changed.keys()].join(', ') || 'none'}`);
  return changed;
}
const fillGaps = closeGaps(rawFills, placedSeeds, null, 'the globe\'s fills');
for (const [id, gaps] of fillGaps) fills[id] = cleanMultiPolygon(rawFills.get(id), gaps);
// on land a gap is closed only where the fills closed it too. the land's own holes run on along
// the cracks between seeds (from the Hirpini's gap a crack reached into Lucania), and a crack given
// to Samnium on land was bare in the tint; left open, it is too narrow to see in either
const landGaps = closeGaps(rawGeoms, placedUnion, land, 'the regions on land', fillGaps);
for (const [id, gaps] of landGaps) {
  const f = features.find((x) => x.id === id);
  if (f) f.geometry.coordinates = cleanMultiPolygon(rawGeoms.get(id), gaps);
}
// a crack: a gap too small to be anyone's country (under some 700 km2), left where two bent borders
// part and meet again. it goes to the region it lies longest beside, in the tint and on land alike
const CRACK = 0.08;
{
  let all = null;
  for (const id of PRIORITY) if (fills[id]?.length) all = all ? pc.union(all, fills[id]) : fills[id];
  let closed = 0;
  for (const poly of all) {
    for (const hole of poly.slice(1)) {
      if (Math.abs(ringArea(hole)) > CRACK) continue;
      let owner = null;
      let most = 0;
      for (const [id, mp] of Object.entries(fills)) {
        const mine = new Set(mp.flat().flatMap((r) => r.map((p) => `${p[0]},${p[1]}`)));
        let beside = 0;
        for (let i = 0; i < hole.length - 1; i++) {
          if (mine.has(`${hole[i][0]},${hole[i][1]}`) && mine.has(`${hole[i + 1][0]},${hole[i + 1][1]}`)) beside += Math.hypot(hole[i + 1][0] - hole[i][0], hole[i + 1][1] - hole[i][1]);
        }
        if (beside > most) [owner, most] = [id, beside];
      }
      const f = features.find((x) => x.id === owner);
      if (!f) continue;
      const crack = [[hole]];
      const onLand = pc.intersection(crack, land);
      fills[owner] = cleanMultiPolygon(pc.union(fills[owner], crack));
      if (onLand.length) f.geometry.coordinates = cleanMultiPolygon(pc.union(f.geometry.coordinates, onLand));
      closed++;
    }
  }
  console.log(`closed ${closed} cracks between bent borders`);
}

// the tint and a press must agree on every closed gap, both ways: what a press finds the region's
// there is in its fill, and its fill there on land is what a press finds. a sliver narrower than
// the rounding (about a kilometer) can go from one side and not the other, and does not count
const mpArea = (mp) => mp.reduce((t, poly) => t + Math.abs(ringArea(poly[0])) - poly.slice(1).reduce((h, r) => h + Math.abs(ringArea(r)), 0), 0);
// all three on the grid the files are written to: a raw gap's edge a hair off the rounded one it runs
// along sent polygon-clipping round for ever
const toGrid = (mp) => mp.map((poly) => poly.map((r) => r.map(([x, y]) => [Math.round(x * ROUND) / ROUND, Math.round(y * ROUND) / ROUND])));
const disagree = (raw, mine, other) => {
  const gap = toGrid(raw);
  const all = mpArea(gap);
  const off = mpArea(pc.difference(pc.intersection(mine, gap), other));
  return off > Math.max(all / 100, 0.001) ? `${off.toFixed(4)} of ${all.toFixed(4)} sq deg` : '';
};
const landOf = (id) => features.find((x) => x.id === id)?.geometry.coordinates ?? [];
for (const [id, gaps] of landGaps) {
  for (const gap of gaps) {
    const off = disagree(gap, landOf(id), fills[id] ?? []);
    if (off) { console.error(`GAP closed on land but not in the tint: ${id}, ${off}`); process.exitCode = 1; }
  }
}
for (const [id, gaps] of fillGaps) {
  for (const gap of gaps) {
    const onLand = pc.intersection(gap, land);
    if (!onLand.length) continue;
    const off = disagree(onLand, fills[id] ?? [], landOf(id));
    if (off) { console.error(`GAP closed in the tint but not on land: ${id}, ${off}`); process.exitCode = 1; }
  }
}
GAP_OWNER.forEach((g, i) => {
  if (!gapsClosed.land.has(i) || !gapsClosed.fills.has(i)) console.warn(`the named gap by ${g.id} at ${g.at} did not close on land and in the tint: is it still there?`);
});

function countPoints(mp) {
  return mp.reduce((s, p) => s + p.reduce((t, r) => t + r.length, 0), 0);
}

const fc = { type: 'FeatureCollection', features };
const geoBytes = emit(OUT_GEO, JSON.stringify(fc));

// inland borders: every stretch of a region's edge with another region on the far side, once
// per pair, so the globe can style each border by the two statuses it separates
function inPoly(pt, poly) {
  const ring = (r) => {
    let inside = false;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i];
      const [xj, yj] = r[j];
      if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  if (!ring(poly[0])) return false;
  for (let h = 1; h < poly.length; h++) if (ring(poly[h])) return false;
  return true;
}
const boxes = features.map((f) => {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const poly of f.geometry.coordinates) for (const [x, y] of poly[0]) {
    a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
  }
  return [a, b, c, d];
});
function regionAt(pt, skip) {
  for (let i = 0; i < features.length; i++) {
    if (i === skip) continue;
    const bb = boxes[i];
    if (pt[0] < bb[0] || pt[0] > bb[2] || pt[1] < bb[1] || pt[1] > bb[3]) continue;
    if (features[i].geometry.coordinates.some((poly) => inPoly(pt, poly))) return i;
  }
  return -1;
}
const arcs = [];
features.forEach((f, fi) => {
  for (const poly of f.geometry.coordinates) {
    for (const ring of poly) {
      let run = null;
      const flush = () => {
        if (run && run.pts.length > 1 && f.id < features[run.other].id) {
          arcs.push({ a: f.id, b: features[run.other].id, line: run.pts.flat() });
        }
        run = null;
      };
      for (let i = 0; i < ring.length - 1; i++) {
        const [x0, y0] = ring[i];
        const [x1, y1] = ring[i + 1];
        const len = Math.hypot(x1 - x0, y1 - y0) || 1;
        // a step either side of the segment's middle: which region is out there?
        const nx = -(y1 - y0) / len;
        const ny = (x1 - x0) / len;
        const m = [(x0 + x1) / 2, (y0 + y1) / 2];
        let other = regionAt([m[0] + nx * 0.008, m[1] + ny * 0.008], fi);
        if (other < 0) other = regionAt([m[0] - nx * 0.008, m[1] - ny * 0.008], fi);
        if (other < 0) {
          flush();
          continue;
        }
        if (!run || run.other !== other) {
          flush();
          run = { other, pts: [[x0, y0]] };
        }
        run.pts.push([x1, y1]);
      }
      flush();
    }
  }
});
const globeBytes = emit(OUT_GLOBE, JSON.stringify({ fills, arcs }));
console.log(`${did} regions-globe.json: ${Object.keys(fills).length} fills, ${arcs.length} border arcs (${(globeBytes / 1024).toFixed(1)} KB)`);

const metaTs = `// GENERATED by scripts/build-regions.mjs — do not edit by hand.
import type { RegionId, RegionMeta } from '../types';

export const REGION_META: Partial<Record<RegionId, RegionMeta>> = {
${meta
  .map(
    (m) =>
      `  '${m.id}': { id: '${m.id}', name: ${JSON.stringify(m.name)}, modernHint: ${JSON.stringify(m.modernHint)}, labelAnchor: [${m.labelAnchor[0]}, ${m.labelAnchor[1]}], labelMinZoom: ${m.labelMinZoom} },`
  )
  .join('\n')}
};
`;
emit(OUT_META, metaTs);

const kb = (geoBytes / 1024).toFixed(1);
console.log(`\n${did} ${features.length} regions → regions.json (${kb} KB), regionMeta.ts`);
for (const f of features) {
  const pts = countPoints(f.geometry.coordinates);
  if (pts > 800) console.log(`  large: ${f.id} — ${pts} pts`);
}
console.timeEnd('total');

if (stale.length) {
  console.error(`\nnot what scripts/seed makes: ${stale.join(', ')}. run npm run build:regions and commit the result`);
  process.exit(1);
}
