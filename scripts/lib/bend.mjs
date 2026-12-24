// bends the hand-drawn borders to the land. the seeds (scripts/seed, src/data/world/regions) are
// straight lines between a few corners, which is what is known: roughly where one power's land gave
// way to another's. drawn as they stand over a real planet they read as a survey's, and wrong beside
// it: the Danube frontier ran thirty kilometres from the Danube. so each border is moved to the
// nearest river, crest or frontier wall it was plainly meant for, and wanders a little everywhere
// else, as a border nobody surveyed did.
//
// a point's place depends on the point alone, never on whose border it is on. two powers that shared
// an edge still share it to within the thinning, wherever their corners fall (the very same points
// where they share the corners too), and no gap opens that the eye can find. and a border is
// never moved as far as the nearest named place, so every city stays on the side it was drawn on, nor
// as far as the nearest shore: a line drawn just off a coast says whose coast it is, and carried
// ashore it gave Dover to Gaul and took the color off half of Euboea

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import * as topojson from 'topojson-client';
import { importBundle } from './importBundle.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const D2R = Math.PI / 180;

// degrees of latitude throughout: longitudes are scaled by the cosine of theirs
const SNAP = 0.62; // a border further than this from a river or a crest is left alone by it
const LOCK = 0.5; // the share of that within which it lies right on it
const ENDS = 1.1; // a river draws borders to it less and less over its last stretch, never to its tip
const CLEAR = 0.8; // the share of the way to the nearest named place, or to the shore, a border may move
const MARGIN = 0.035; // and short of that by this much, more than thinning and rounding can add
const STEP = 0.03; // how finely an edge is followed
const KEEP = 0.006; // how far (about 650 m) thinning may take a point off the line again
const KEEP_FAR = 0.016; // and beyond the old world, which nobody looks at as closely
const NEAR = [-15, 12, 64, 62]; // west, south, east, north
// three waves of wander: how long, and how far to each side at the most (a third of it is usual)
const WANDER = [
  [2.4, 0.42],
  [0.95, 0.15],
  [0.36, 0.05],
];

// the regions of Italy are a tenth the size of Gaul's: there a border is moved, and wanders, half as
// far, or the Apennine crest would take a third of Samnium. eases out over a degree round the box
const ITALY = [9.5, 37.8, 18.2, 44];
function reachAt(lon, lat) {
  const out = Math.max(ITALY[0] - lon, lon - ITALY[2], ITALY[1] - lat, lat - ITALY[3], 0);
  return 0.5 + 0.5 * smooth(out);
}

// ---------------------------------------------------------------- a smooth random field on the sphere

function hash(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a, b, t) => a + (b - a) * t;

/** value noise, -1 to 1 */
function noise(x, y, z) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const k = Math.floor(z);
  const u = ease(x - i);
  const v = ease(y - j);
  const w = ease(z - k);
  const c = (a, b, d) => hash(i + a, j + b, k + d);
  return (
    mix(mix(mix(c(0, 0, 0), c(1, 0, 0), u), mix(c(0, 1, 0), c(1, 1, 0), u), v), mix(mix(c(0, 0, 1), c(1, 0, 1), u), mix(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1
  );
}

/** how far a point wanders, [east, north] in degrees of latitude */
function wander(lon, lat) {
  const c = Math.cos(lat * D2R);
  const x = c * Math.sin(lon * D2R);
  const y = Math.sin(lat * D2R);
  const z = c * Math.cos(lon * D2R);
  let e = 0;
  let n = 0;
  WANDER.forEach(([length, reach], i) => {
    const f = 1 / (length * D2R);
    const o = 31.7 * (i + 1);
    e += reach * noise(x * f + o, y * f, z * f);
    n += reach * noise(x * f, y * f + o, z * f + 7.3);
  });
  return [e, n];
}

// ---------------------------------------------------------------- lines and places, by degree square

function grid(size) {
  const cells = new Map();
  const key = (i, j) => i * 4096 + j;
  return {
    add(lon, lat, v) {
      const k = key(Math.floor(lon / size), Math.floor(lat / size));
      const c = cells.get(k);
      if (c) c.push(v);
      else cells.set(k, [v]);
    },
    /** everything in the squares within reach of a point (in degrees of latitude) */
    near(lon, lat, reach, fn) {
      const rx = reach / Math.max(0.2, Math.cos(lat * D2R));
      for (let i = Math.floor((lon - rx) / size); i <= Math.floor((lon + rx) / size); i++) {
        for (let j = Math.floor((lat - reach) / size); j <= Math.floor((lat + reach) / size); j++) {
          const c = cells.get(key(i, j));
          if (c) for (const v of c) fn(v);
        }
      }
    },
  };
}

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/**
 * lines: polylines [[lon, lat], ...] a border is drawn to (rivers, crests). places: [lon, lat] of
 * every named place. shores: the coasts, as closed rings. returns the bend: [lon, lat] -> [lon, lat]
 */
export function makeBend(lines, places, shores = []) {
  const segs = grid(0.5);
  for (const line of lines) {
    // how far along the line each corner is, for the weakening towards its ends
    const at = [0];
    for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot((line[i][0] - line[i - 1][0]) * Math.cos(line[i][1] * D2R), line[i][1] - line[i - 1][1]));
    const whole = at[at.length - 1];
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1];
      const [bx, by] = line[i];
      const s = { ax, ay, bx, by, a: at[i - 1], b: at[i], whole, firm: line.firm };
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.4));
      const seen = new Set();
      for (let k = 0; k <= n; k++) {
        const x = ax + ((bx - ax) * k) / n;
        const y = ay + ((by - ay) * k) / n;
        const id = `${Math.floor(x / 0.5)},${Math.floor(y / 0.5)}`;
        if (!seen.has(id)) segs.add(x, y, s);
        seen.add(id);
      }
    }
  }
  const towns = grid(1);
  for (const p of places) towns.add(p[0], p[1], p);
  const coast = grid(1);
  for (const ring of shores) {
    for (let i = 1; i < ring.length; i++) {
      const [ax, ay] = ring[i - 1];
      const [bx, by] = ring[i];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let k = 0; k < n; k++) {
        const s = [ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n, ax + ((bx - ax) * (k + 1)) / n, ay + ((by - ay) * (k + 1)) / n];
        coast.add((s[0] + s[2]) / 2, (s[1] + s[3]) / 2, s);
      }
    }
  }

  return function bend([lon, lat]) {
    const cos = Math.max(0.2, Math.cos(lat * D2R));
    const reach = reachAt(lon, lat);
    const snap = SNAP * reach;
    // to the nearest line in reach
    let best = Infinity;
    let qx = 0;
    let qy = 0;
    let pull = 0;
    segs.near(lon, lat, snap, (s) => {
      const ax = (s.ax - lon) * cos;
      const ay = s.ay - lat;
      const dx = (s.bx - s.ax) * cos;
      const dy = s.by - s.ay;
      const len2 = dx * dx + dy * dy || 1e-12;
      const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2));
      const x = ax + t * dx;
      const y = ay + t * dy;
      const d = Math.hypot(x, y);
      if (d >= best) return;
      best = d;
      qx = x;
      qy = y;
      const along = s.a + (s.b - s.a) * t;
      pull = s.firm ? 1 : smooth(Math.min(along, s.whole - along) / ENDS);
    });
    const hold = best < snap ? pull * (1 - smooth((best / snap - LOCK) / (1 - LOCK))) : 0;
    const [we, wn] = wander(lon, lat).map((v) => v * reach);
    let e = qx * hold + we * (1 - hold);
    let n = qy * hold + wn * (1 - hold);
    // never as far as a named place, or a shore
    let room = Infinity;
    towns.near(lon, lat, 1, (p) => {
      room = Math.min(room, Math.hypot((p[0] - lon) * cos, p[1] - lat));
    });
    coast.near(lon, lat, 1.5, (s) => {
      const ax = (s[0] - lon) * cos;
      const ay = s[1] - lat;
      const dx = (s[2] - s[0]) * cos;
      const dy = s[3] - s[1];
      const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1e-12)));
      room = Math.min(room, Math.hypot(ax + t * dx, ay + t * dy));
    });
    const len = Math.hypot(e, n);
    const most = Math.max(0, room * CLEAR - MARGIN);
    if (len > most) {
      e *= most / len;
      n *= most / len;
    }
    return [lon + e / cos, Math.max(-89.9, Math.min(89.9, lat + n))];
  };
}

// ---------------------------------------------------------------- edges and rings

// douglas-peucker, in degrees of latitude
function thin(pts, tol) {
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const cos = Math.cos(pts[a][1] * D2R);
    const dx = (pts[b][0] - pts[a][0]) * cos;
    const dy = pts[b][1] - pts[a][1];
    const len2 = dx * dx + dy * dy || 1e-12;
    let far = tol;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const px = (pts[i][0] - pts[a][0]) * cos;
      const py = pts[i][1] - pts[a][1];
      const t = Math.max(0, Math.min(1, (px * dx + py * dy) / len2));
      const d = Math.hypot(px - t * dx, py - t * dy);
      if (d > far) {
        far = d;
        at = i;
      }
    }
    if (at > 0) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

/**
 * an edge between two corners, bent and thinned. worked out once for each pair of corners, always
 * from the same end, so the two powers either side of it get the very same points
 */
export function makeEdges(bend, round) {
  const made = new Map();
  const r = ([x, y]) => [Math.round(x * round) / round, Math.round(y * round) / round];
  return function edge(a, b) {
    const flip = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]);
    const [p, q] = flip ? [b, a] : [a, b];
    const key = `${p[0]},${p[1]},${q[0]},${q[1]}`;
    let line = made.get(key);
    if (!line) {
      const n = Math.max(1, Math.ceil(Math.hypot((q[0] - p[0]) * Math.cos(p[1] * D2R), q[1] - p[1]) / STEP));
      const pts = [];
      for (let i = 0; i <= n; i++) pts.push(bend([p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n]));
      const near = p[0] >= NEAR[0] && p[0] <= NEAR[2] && p[1] >= NEAR[1] && p[1] <= NEAR[3];
      line = thin(pts, near ? KEEP : KEEP_FAR).map(r);
      // rounding can lay two points on one another
      line = line.filter((v, i) => i === 0 || v[0] !== line[i - 1][0] || v[1] !== line[i - 1][1]);
      made.set(key, line);
    }
    return flip ? [...line].reverse() : line;
  };
}

/**
 * a closed ring without its slivers: where a strip of land was narrower than the bend, both its sides
 * can end on one river, and the ring runs out along it and back. drawn, that is a frontier over a
 * frontier. any stretch that leaves a point and comes back within some ten kilometers of it, holding
 * next to no ground on the way (Moesia up the Danube between Pannonia and Dacia), is cut off there
 */
export function trimSlivers(ring, near = 0.14, thin = 0.07) {
  let pts = ring.slice(0, -1);
  for (let again = true; again && pts.length > 8; ) {
    again = false;
    for (let i = 0; i < pts.length && !again; i++) {
      let area = 0;
      let way = 0;
      const at = (k) => pts[(i + k) % pts.length];
      const [x0, y0] = pts[i];
      const cos = Math.cos(y0 * D2R);
      let cut = 0;
      for (let k = 1; k < Math.min(90, pts.length - 4); k++) {
        const [ax, ay] = at(k - 1);
        const [bx, by] = at(k);
        area += ((ax - x0) * (by - y0) - (bx - x0) * (ay - y0)) * cos;
        way += Math.hypot((bx - ax) * cos, by - ay);
        if (k > 1 && way > 0.25 && Math.hypot((bx - x0) * cos, by - y0) < near && Math.abs(area) / way < thin) cut = k;
      }
      if (cut > 1) {
        pts = Array.from({ length: pts.length - cut + 1 }, (_, k) => at((cut + k) % pts.length));
        again = true;
      }
    }
  }
  return [...pts, pts[0]];
}

/** a closed ring (first point repeated last) with every edge bent */
export function bendRing(ring, edge) {
  const out = [];
  for (let i = 0; i < ring.length - 1; i++) {
    const line = edge(ring[i], ring[i + 1]);
    for (let k = 0; k < line.length - 1; k++) out.push(line[k]);
  }
  out.push(out[0]);
  return out;
}

// the walls that were a frontier: the map draws them, and Rome's land ends where they stand
const WALLS = ['hadrians-wall', 'antonine-wall', 'upper-german-raetian-limes'];

async function bundled(entry) {
  const out = await build({ entryPoints: [join(root, entry)], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  return importBundle(out.outputFiles[0].text);
}

// regions drawn as they are: a strip up both banks of a river, whose two long sides would both be
// drawn to the river between them
const AS_DRAWN = new Set(['middle-euphrates']);

/** every named place of the world layer, and where each power's and each region's own name is written */
async function namedPlaces() {
  const { WORLD_MODULES } = await bundled('src/data/world/regions/index.ts');
  const regions = readdirSync(join(root, 'scripts/seed'))
    .filter((f) => f.endsWith('.json'))
    .flatMap((f) => JSON.parse(readFileSync(join(root, 'scripts/seed', f), 'utf8')).regions);
  const names = regions.map((r) => r.labelAnchor);
  // and cities the world layer does not name that a bend put in the next province: Poetovio, Celeia,
  // Emona and Neviodunum, Antioch of Pisidia, Philomelium and Amorium
  names.push([15.87, 46.42], [15.27, 46.23], [14.51, 46.05], [15.49, 45.92], [31.19, 38.31], [31.42, 38.35], [31.29, 39.02]);
  // a border is never carried over a point here, so points along an outline hold it where it is.
  // the Astures' and Cantabri's edge with the plain, on the lower Esla and the Cea and under the
  // hills: the Douro and the crest behind them each drew it off their own towns (Lancia, Amaya). and
  // the pass of O Cebreiro, last, between them and the Gallaeci
  names.push([-6.05, 41.5], [-5.95, 41.63], [-5.8, 41.78], [-5.66, 41.95], [-5.42, 41.97], [-5.2, 42.2], [-5.08, 42.45], [-4.95, 42.7], [-4.6, 42.7], [-4.3, 42.65], [-4.08, 42.57], [-7.05, 42.72]);
  for (const r of regions) {
    if (!AS_DRAWN.has(r.id)) continue;
    for (const ring of r.rings) {
      ring.forEach(([x, y], i) => {
        const [u, v] = ring[(i + 1) % ring.length];
        for (let t = 0; t < 1; t += 0.1) names.push([x + (u - x) * t, y + (v - y) * t]);
      });
    }
  }
  for (const m of Object.values(WORLD_MODULES)) {
    names.push(...m.places.map((p) => p.at), ...m.polities.flatMap((p) => p.phases.map((ph) => ph.label).filter(Boolean)));
  }
  return names;
}

/** the coasts the regions are clipped to (Natural Earth 1:50m) */
function shores() {
  const topo = JSON.parse(readFileSync(join(root, 'node_modules/world-atlas/land-50m.json'), 'utf8'));
  const f = topojson.feature(topo, topo.objects.land);
  return (f.type === 'FeatureCollection' ? f.features : [f]).flatMap((x) => (x.geometry.type === 'Polygon' ? [x.geometry.coordinates] : x.geometry.coordinates)).flat();
}

/** the bend every map file is built with: the rivers the globe draws, the crests, the walls, the named places and the coasts */
export async function theBend() {
  const rivers = JSON.parse(readFileSync(join(root, 'src/data/terrain/generated/rivers.gen.json'), 'utf8')).rivers;
  const crests = JSON.parse(readFileSync(join(root, 'scripts/seed/lines/crests.json'), 'utf8')).crests;
  const lines = [];
  for (const parts of Object.values(rivers)) for (const steps of parts) {
    // a first point and the steps from it, in thousandths of a degree (build-rivers.mjs)
    const line = [];
    let x = 0;
    let y = 0;
    for (let i = 0; i < steps.length; i += 2) line.push([(x += steps[i]) / 1000, (y += steps[i + 1]) / 1000]);
    lines.push(line);
  }
  for (const c of Object.values(crests)) lines.push(c);
  const { WALLS: works } = await bundled('src/data/works/walls.ts');
  // a wall was the border from one end to the other: its pull does not fade as a river's does towards
  // its source (Hadrian's Wall is shorter than the fade, and the border wandered 15 km off it)
  for (const id of WALLS) lines.push(Object.assign(works.find((w) => w.id === id).stretches.flatMap((s) => s.path), { firm: true }));
  return makeBend(lines, await namedPlaces(), shores());
}
