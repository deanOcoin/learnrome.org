// compiles the authored world layer (src/data/world/regions/*.ts and horizon.ts) into
// src/data/world/generated/world.gen.json, checking it on the way. rules: docs/content/WORLD.md
//
//   npm run build:world                      validate everything and write the generated file
//   npm run build:world -- --only east-asia  validate one module on its own, write nothing

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import pc from 'polygon-clipping';
import * as topojson from 'topojson-client';
import { importBundle } from './lib/importBundle.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const worldDir = join(root, 'src/data/world');
const outFile = join(worldDir, 'generated/world.gen.json');
const notesFile = join(worldDir, 'generated/world-notes.gen.json');
const horizonEventsFile = join(worldDir, 'generated/horizon-events.gen.ts');

const MIN_YEAR = -1000;
const MAX_YEAR = 600;
const FAMILIES = new Set([
  'hellenistic', 'iranian', 'carthage', 'celtic', 'iberian', 'germanic', 'steppe', 'italic', 'balkan',
  'near-eastern', 'nile', 'african', 'arabian', 'indian', 'central-asian', 'chinese',
  'east-asian', 'americas', 'oceanic',
]);
const KINDS = new Set(['empire', 'kingdom', 'city-states', 'confederation', 'peoples']);
const PLACE_KINDS = new Set(['city', 'port', 'fort', 'sanctuary', 'site']);
// the two Roman-world place modules own this box, split at 19.5°E
const ROMAN_BOX = { lonMin: -12, lonMax: 45, latMin: 20, latMax: 62, split: 19.5 };
const BORDER_STEP = 0.2; // degrees between samples when finding a seed edge's inland run

const args = process.argv.slice(2);
const onlyAt = args.indexOf('--only');
const only = onlyAt >= 0 ? args[onlyAt + 1] : null;

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

// ---------------------------------------------------------------- loading

async function bundleImport(entry) {
  // node strips types but wants extensions, the modules are written extensionless. the bundle
  // stays in memory: written to a fixed name, two runs at once deleted each other's file
  const out = await build({ entryPoints: [entry], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  return importBundle(out.outputFiles[0].text);
}

let modules;
let zones = [];
if (only) {
  if (only === 'horizon') {
    zones = (await bundleImport(join(worldDir, 'horizon.ts'))).zones;
    modules = {};
  } else {
    const mod = await bundleImport(join(worldDir, 'regions', `${only}.ts`));
    modules = { [only]: { polities: mod.polities ?? [], places: mod.places ?? [], checks: mod.checks ?? [] } };
  }
} else {
  modules = (await bundleImport(join(worldDir, 'regions/index.ts'))).WORLD_MODULES;
  zones = (await bundleImport(join(worldDir, 'horizon.ts'))).zones;
}

// ---------------------------------------------------------------- geometry helpers

function loadLand() {
  const topo = JSON.parse(readFileSync(join(root, 'node_modules/world-atlas/land-50m.json'), 'utf8'));
  const f = topojson.feature(topo, topo.objects.land);
  const g = f.type === 'FeatureCollection' ? f.features[0].geometry : f.geometry;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  return polys.map((p) => ({ poly: p, bbox: bboxOf(p[0]) }));
}

function bboxOf(ring) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const [x, y] of ring) {
    if (x < a) a = x;
    if (y < b) b = y;
    if (x > c) c = x;
    if (y > d) d = y;
  }
  return [a, b, c, d];
}

function bboxOfRings(rings) {
  const bs = rings.map(bboxOf);
  return [
    Math.min(...bs.map((b) => b[0])),
    Math.min(...bs.map((b) => b[1])),
    Math.max(...bs.map((b) => b[2])),
    Math.max(...bs.map((b) => b[3])),
  ];
}

const bboxHit = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];

function closeRing(r) {
  const out = r.map(([x, y]) => [x, y]);
  const [fx, fy] = out[0];
  const [lx, ly] = out[out.length - 1];
  if (fx !== lx || fy !== ly) out.push([fx, fy]);
  return out;
}

function inRing(pt, ring) {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function inPolygon(pt, poly) {
  if (!inRing(pt, poly[0])) return false;
  for (let h = 1; h < poly.length; h++) if (inRing(pt, poly[h])) return false;
  return true;
}

const inMulti = (pt, mp) => mp.some((p) => inPolygon(pt, p));
// seed rings are each an outer ring with no holes
const inSeeds = (pt, rings) => rings.some((r) => inRing(pt, r));

const LAND = loadLand();
function isLand(pt) {
  for (const l of LAND) {
    const b = l.bbox;
    if (pt[0] < b[0] || pt[0] > b[2] || pt[1] < b[1] || pt[1] > b[3]) continue;
    if (inPolygon(pt, l.poly)) return true;
  }
  return false;
}

function clipToLand(rings) {
  const closed = rings.map(closeRing);
  const bb = bboxOfRings(closed);
  const candidates = LAND.filter((l) => bboxHit(l.bbox, bb)).map((l) => l.poly);
  if (!candidates.length) return [];
  const seed = pc.union(...closed.map((r) => [r]));
  return pc.intersection(seed, candidates);
}

// km², planar on a locally scaled grid, plenty for warnings
function areaKm2(mp) {
  let total = 0;
  for (const poly of mp) {
    poly.forEach((ring, ri) => {
      let a = 0;
      for (let i = 0; i < ring.length - 1; i++) {
        const k = Math.cos((((ring[i][1] + ring[i + 1][1]) / 2) * Math.PI) / 180);
        a += ring[i][0] * k * ring[i + 1][1] - ring[i + 1][0] * k * ring[i][1];
      }
      total += (ri === 0 ? 1 : -1) * Math.abs(a / 2);
    });
  }
  return Math.round(total * 111.32 * 110.57);
}

// pole of inaccessibility on a grid, refined twice. not exact, never outside the shape
function labelPoint(mp) {
  if (!mp.length) return null;
  let best = null;
  let bestArea = -1;
  for (const p of mp) {
    const a = areaKm2([p]);
    if (a > bestArea) {
      bestArea = a;
      best = p;
    }
  }
  const [x0, y0, x1, y1] = bboxOf(best[0]);
  const distToEdge = (pt) => {
    let d = Infinity;
    for (const ring of best) {
      for (let i = 0; i < ring.length - 1; i++) {
        const [ax, ay] = ring[i];
        const [bx, by] = ring[i + 1];
        const dx = bx - ax;
        const dy = by - ay;
        const len2 = dx * dx + dy * dy || 1e-12;
        const t = Math.max(0, Math.min(1, ((pt[0] - ax) * dx + (pt[1] - ay) * dy) / len2));
        d = Math.min(d, Math.hypot(pt[0] - (ax + t * dx), pt[1] - (ay + t * dy)));
      }
    }
    return d;
  };
  let cx = (x0 + x1) / 2;
  let cy = (y0 + y1) / 2;
  let w = x1 - x0;
  let h = y1 - y0;
  let top = null;
  for (let pass = 0; pass < 3; pass++) {
    const n = 14;
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= n; j++) {
        const pt = [cx - w / 2 + (w * i) / n, cy - h / 2 + (h * j) / n];
        if (!inPolygon(pt, best)) continue;
        const d = distToEdge(pt);
        if (!top || d > top.d) top = { pt, d };
      }
    }
    if (!top) break;
    [cx, cy] = top.pt;
    w /= 4;
    h /= 4;
  }
  const pt = top ? top.pt : best[0][0];
  return [round2(pt[0]), round2(pt[1])];
}

// runs of a seed edge that lie over land, i.e. the parts of the outline that are a frontier
function inlandRuns(rings) {
  const runs = [];
  for (const r of rings.map(closeRing)) {
    let run = [];
    for (let i = 0; i < r.length - 1; i++) {
      const [ax, ay] = r[i];
      const [bx, by] = r[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / BORDER_STEP));
      for (let k = 0; k < n; k++) {
        const p = [ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n];
        const q = [ax + ((bx - ax) * (k + 1)) / n, ay + ((by - ay) * (k + 1)) / n];
        const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        if (isLand(mid)) {
          if (!run.length) run.push(p);
          run.push(q);
        } else if (run.length) {
          runs.push(run);
          run = [];
        }
      }
    }
    if (run.length) runs.push(run);
  }
  // a run that wraps past the ring's start is two runs that touch, join them
  return runs.filter((r) => r.length >= 2).map(corners);
}

// the samples along one straight seed edge are collinear, and the globe densifies every line
// itself (in lon/lat, as here), so a run only needs its ends and the seed corners it turns at
function corners(run) {
  if (run.length <= 2) return run;
  const out = [run[0]];
  for (let i = 1; i < run.length - 1; i++) {
    const [ax, ay] = out[out.length - 1];
    const [bx, by] = run[i];
    const [cx, cy] = run[i + 1];
    const cross = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    const scale = Math.hypot(bx - ax, by - ay) * Math.hypot(cx - ax, cy - ay);
    if (scale > 0 && Math.abs(cross) / scale > 1e-6) out.push(run[i]);
  }
  out.push(run[run.length - 1]);
  return out;
}

const round2 = (v) => Math.round(v * 100) / 100;
const flat = (ring) => ring.flatMap(([x, y]) => [round2(x), round2(y)]);

// ---------------------------------------------------------------- validation

function checkRing(where, ring) {
  if (!Array.isArray(ring) || ring.length < 3) return err(`${where}: a ring needs at least 3 points`);
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i];
    if (!Array.isArray(p) || p.length !== 2 || !Number.isFinite(p[0]) || !Number.isFinite(p[1]))
      return err(`${where}: bad point at ${i}`);
    if (p[0] < -180 || p[0] > 180 || p[1] < -90 || p[1] > 90) return err(`${where}: point ${i} out of range ${p}`);
    if (i > 0 && Math.abs(p[0] - ring[i - 1][0]) > 180) return err(`${where}: ring crosses the antimeridian at ${i}`);
  }
}

const yearOk = (y) => Number.isInteger(y) && y !== 0 && y >= MIN_YEAR - 2000 && y <= MAX_YEAR + 1000;
const idOk = (id) => typeof id === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id);

const politySeen = new Map();
const placeSeen = new Map();
const compiledPolities = [];
const phaseGeoms = []; // { polity, phase, land: MultiPolygon, seeds: rings, outer: rings, bbox }

console.time('world');
for (const [modName, mod] of Object.entries(modules)) {
  for (const p of mod.polities) {
    const at = `${modName}/${p.id}`;
    if (!idOk(p.id)) err(`${at}: id must be kebab-case`);
    if (politySeen.has(p.id)) err(`${at}: duplicate polity id (also in ${politySeen.get(p.id)})`);
    politySeen.set(p.id, modName);
    if (!p.name) err(`${at}: no name`);
    if (!FAMILIES.has(p.family)) err(`${at}: unknown family ${p.family}`);
    if (!KINDS.has(p.kind)) err(`${at}: unknown kind ${p.kind}`);
    if (![1, 2, 3].includes(p.rank)) err(`${at}: rank must be 1, 2 or 3`);
    if (!p.summary || p.summary.length < 20) err(`${at}: summary missing or too short`);
    if (!Array.isArray(p.sources) || !p.sources.length) err(`${at}: needs at least one source`);
    if (p.knownFrom != null && !yearOk(p.knownFrom)) err(`${at}: bad knownFrom ${p.knownFrom}`);
    if (!Array.isArray(p.phases) || !p.phases.length) {
      err(`${at}: no phases`);
      continue;
    }
    const outPhases = [];
    p.phases.forEach((ph, i) => {
      const pat = `${at} phase ${i} (${ph.from}..${ph.to})`;
      if (!yearOk(ph.from) || !yearOk(ph.to)) err(`${pat}: bad years`);
      if (ph.from > ph.to) err(`${pat}: from after to`);
      if (i > 0 && ph.from <= p.phases[i - 1].to) err(`${pat}: overlaps the previous phase in time`);
      if (!Array.isArray(ph.rings) || !ph.rings.length) return err(`${pat}: no rings`);
      ph.rings.forEach((r, ri) => checkRing(`${pat} ring ${ri}`, r));
      (ph.outer ?? []).forEach((r, ri) => checkRing(`${pat} outer ${ri}`, r));
      if (ph.label && !(Array.isArray(ph.label) && ph.label.length === 2)) err(`${pat}: bad label`);
      if (ph.name != null && (typeof ph.name !== 'string' || !ph.name.trim())) err(`${pat}: empty phase name`);
      if (ph.name != null && ph.name === p.name) warn(`${pat}: phase name repeats the polity's own`);
      let land = [];
      try {
        land = clipToLand(ph.rings);
      } catch (e) {
        err(`${pat}: clipping failed, ${e.message}`);
      }
      const area = areaKm2(land);
      if (!land.length || area < 200) warn(`${pat}: almost no land after clipping (${area} km²)`);
      let outerLand = [];
      if (ph.outer?.length) {
        try {
          outerLand = clipToLand(ph.outer);
        } catch (e) {
          err(`${pat}: clipping outer failed, ${e.message}`);
        }
      }
      phaseGeoms.push({
        polity: p.id,
        phase: i,
        from: ph.from,
        to: ph.to,
        land,
        outerLand,
        seeds: ph.rings.map(closeRing),
        outer: (ph.outer ?? []).map(closeRing),
        bbox: land.length ? bboxOfRings(land.map((q) => q[0])) : bboxOfRings(ph.rings),
      });
      outPhases.push({
        from: ph.from,
        to: ph.to,
        fill: ph.rings.map((r) => flat(closeRing(r))),
        ...(ph.outer?.length ? { outer: ph.outer.map((r) => flat(closeRing(r))) } : {}),
        border: inlandRuns(ph.rings).map(flat),
        label: ph.label ? [round2(ph.label[0]), round2(ph.label[1])] : labelPoint(land) ?? [round2(ph.rings[0][0][0]), round2(ph.rings[0][0][1])],
        areaKm2: area,
        ...(ph.note ? { note: ph.note } : {}),
        ...(ph.name ? { name: ph.name } : {}),
      });
    });
    compiledPolities.push({
      id: p.id,
      name: p.name,
      ...(p.aka ? { aka: p.aka } : {}),
      family: p.family,
      kind: p.kind,
      rank: p.rank,
      ...(p.knownFrom != null ? { knownFrom: p.knownFrom } : {}),
      summary: p.summary,
      sources: p.sources,
      phases: outPhases,
    });
  }

  for (const pl of mod.places) {
    const at = `${modName}/place ${pl.id}`;
    if (!idOk(pl.id)) err(`${at}: id must be kebab-case`);
    if (placeSeen.has(pl.id)) err(`${at}: duplicate place id (also in ${placeSeen.get(pl.id)})`);
    placeSeen.set(pl.id, modName);
    if (!Array.isArray(pl.at) || pl.at.length !== 2 || Math.abs(pl.at[0]) > 180 || Math.abs(pl.at[1]) > 90)
      err(`${at}: bad coordinates`);
    if (!Array.isArray(pl.names) || !pl.names.length) err(`${at}: no names`);
    else {
      pl.names.forEach((n, i) => {
        if (!n.name) err(`${at}: name ${i} empty`);
        if (i === 0 && n.from != null && pl.spans?.length && n.from > pl.spans[0][0])
          warn(`${at}: first name starts after the place was founded`);
        if (i > 0 && (n.from == null || !yearOk(n.from))) err(`${at}: name ${i} needs a from year`);
        if (i > 1 && n.from <= pl.names[i - 1].from) err(`${at}: names out of order`);
        if (i > 0 && !n.note) warn(`${at}: rename to ${n.name} has no note`);
      });
    }
    (pl.spans ?? []).forEach((s, i) => {
      if (!Array.isArray(s) || s.length !== 2 || !yearOk(s[0]) || (s[1] != null && !yearOk(s[1])))
        return err(`${at}: bad span ${i}`);
      if (s[1] != null && s[0] > s[1]) err(`${at}: span ${i} runs backwards`);
      if (i > 0 && (pl.spans[i - 1][1] == null || s[0] <= pl.spans[i - 1][1])) err(`${at}: spans overlap`);
    });
    if (![1, 2, 3].includes(pl.rank)) err(`${at}: rank must be 1, 2 or 3`);
    if (pl.kind && !PLACE_KINDS.has(pl.kind)) err(`${at}: unknown kind ${pl.kind}`);
    const [lon, lat] = pl.at ?? [0, 0];
    const inBox = lon >= ROMAN_BOX.lonMin && lon <= ROMAN_BOX.lonMax && lat >= ROMAN_BOX.latMin && lat <= ROMAN_BOX.latMax;
    const owner = !inBox ? 'world' : lon < ROMAN_BOX.split ? 'roman-west' : 'roman-east';
    if (owner === 'world' && modName.startsWith('roman-')) warn(`${at}: lies outside the Roman place box`);
    if (owner !== 'world' && owner !== modName) warn(`${at}: belongs to ${owner} by the place split`);
  }
}

// polities active in the same year should not overlap beyond slivers. sampled, not exact
function overlapKm2(a, b) {
  const bb = [Math.max(a.bbox[0], b.bbox[0]), Math.max(a.bbox[1], b.bbox[1]), Math.min(a.bbox[2], b.bbox[2]), Math.min(a.bbox[3], b.bbox[3])];
  if (bb[0] >= bb[2] || bb[1] >= bb[3]) return 0;
  const step = 0.2;
  let hits = 0;
  let lat0 = 0;
  for (let x = bb[0] + step / 2; x < bb[2]; x += step) {
    for (let y = bb[1] + step / 2; y < bb[3]; y += step) {
      const pt = [x, y];
      if (inMulti(pt, a.land) && inMulti(pt, b.land)) {
        hits++;
        lat0 = y;
      }
    }
  }
  return Math.round(hits * step * step * 111.32 * 110.57 * Math.cos((lat0 * Math.PI) / 180));
}

for (let i = 0; i < phaseGeoms.length; i++) {
  for (let j = i + 1; j < phaseGeoms.length; j++) {
    const a = phaseGeoms[i];
    const b = phaseGeoms[j];
    if (a.polity === b.polity || a.to < b.from || b.to < a.from || !bboxHit(a.bbox, b.bbox)) continue;
    const km2 = overlapKm2(a, b);
    if (km2 > 4000) {
      const years = `${Math.max(a.from, b.from)}..${Math.min(a.to, b.to)}`;
      warn(`overlap: ${a.polity}#${a.phase} and ${b.polity}#${b.phase} share ~${km2} km² of land in ${years}`);
    }
  }
}

// checks: exactly one polity active in the year holds the point, and it's the expected one
let passed = 0;
for (const [modName, mod] of Object.entries(modules)) {
  for (const c of mod.checks) {
    const holders = new Set();
    for (const g of phaseGeoms) {
      if (c.year < g.from || c.year > g.to) continue;
      if (inSeeds(c.at, g.seeds) || inSeeds(c.at, g.outer)) holders.add(g.polity);
    }
    const got = [...holders];
    const ok = c.expect == null ? got.length === 0 : got.length === 1 && got[0] === c.expect;
    if (ok) passed++;
    else err(`check ${modName}: ${c.year} at [${c.at}] expected ${c.expect ?? 'nobody'}, got ${got.join(' + ') || 'nobody'} (${c.why})`);
  }
}

// horizon zones
for (const z of zones) {
  const at = `horizon/${z.id}`;
  if (!idOk(z.id)) err(`${at}: id must be kebab-case`);
  if (!z.name || !z.gloss) err(`${at}: needs a name and a gloss`);
  if (z.knownFrom !== null && !yearOk(z.knownFrom)) err(`${at}: bad knownFrom`);
  if (!Array.isArray(z.rings) || !z.rings.length) err(`${at}: no rings`);
  else z.rings.forEach((r, i) => checkRing(`${at} ring ${i}`, r));
}
if (zones.length) {
  let missed = 0;
  let total = 0;
  const gaps = [];
  for (let lat = -84; lat <= 84; lat += 3) {
    for (let lon = -178.5; lon < 180; lon += 3) {
      total++;
      if (!zones.some((z) => inSeeds([lon, lat], z.rings.map(closeRing)))) {
        missed++;
        if (gaps.length < 12) gaps.push(`[${lon}, ${lat}]`);
      }
    }
  }
  if (missed) warn(`horizon: ${missed} of ${total} sample points sit in no zone, e.g. ${gaps.join(' ')}`);
}

console.timeEnd('world');

// ---------------------------------------------------------------- report and write

const nPol = compiledPolities.length;
const nPhases = compiledPolities.reduce((s, p) => s + p.phases.length, 0);
const nPlaces = Object.values(modules).reduce((s, m) => s + m.places.length, 0);
console.log(`${nPol} polities, ${nPhases} phases, ${nPlaces} places, ${zones.length} horizon zones, ${passed} checks passed`);
for (const w of warnings) console.log(`  warn  ${w}`);
for (const e of errors) console.log(`  ERROR ${e}`);

if (errors.length) {
  console.log(`\n${errors.length} error(s), nothing written`);
  process.exit(1);
}

if (!only) {
  const hash = sourceHash(modules, zones);
  const places = Object.values(modules).flatMap((m) => m.places);
  // two files. the globe draws shapes and names, and that is all the first one holds. what a
  // power was, where that comes from, and the notes on phases, places and zones are read in a
  // panel or a tooltip by the few who open one: half the bytes of the whole, and nothing the
  // globe needs to draw. they go in a file of their own, fetched the first time one is wanted
  // (src/lib/worldNotes.ts), keyed by id, with a phase's note at the phase's own index
  const notes = { hash, polities: {}, places: {}, zones: {} };
  const out = {
    hash,
    polities: compiledPolities.map(({ summary, sources, phases, ...p }) => {
      const phaseNotes = phases.map((ph) => ph.note ?? '');
      notes.polities[p.id] = { summary, sources, ...(phaseNotes.some(Boolean) ? { phases: phaseNotes } : {}) };
      return { ...p, phases: phases.map(({ note: _note, ...ph }) => ph) };
    }),
    places: places.map(({ note, ...pl }) => {
      if (note) notes.places[pl.id] = note;
      return pl;
    }),
    zones: zones.map(({ gloss, how, source, ...z }) => {
      notes.zones[z.id] = { gloss, ...(how ? { how } : {}), ...(source ? { source } : {}) };
      return { ...z, rings: z.rings.map((r) => flat(closeRing(r))) };
    }),
    checks: passed,
  };
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(out));
  writeFileSync(notesFile, JSON.stringify(notes));
  const kb = (o) => (JSON.stringify(o).length / 1024).toFixed(0);
  console.log(`wrote ${outFile.replace(root + '/', '')} (${kb(out)} KB) and ${notesFile.replace(root + '/', '')} (${kb(notes)} KB)`);

  // which zones each event brings into view, by name, for the reader to say at first render.
  // small enough for first paint (world.test.ts holds it under 2,000 characters), so it is a
  // module of its own rather than a field of the world file the globe fetches later
  const { FULL_EVENTS } = await bundleImport(join(root, 'src/data/events/full.ts'));
  const { horizonEvents } = await bundleImport(join(worldDir, 'horizonEvents.ts'));
  const map = horizonEvents(FULL_EVENTS, zones);
  writeFileSync(
    horizonEventsFile,
    `// GENERATED by scripts/build-world.mjs — do not edit.
// Source of truth: src/data/world/horizon.ts and the event years in src/data/events/.
// Regenerate with: npm run build:world

/** the horizon zones that have become known by each event, by their classical names */
export const HORIZON_EVENTS: Readonly<Record<string, readonly string[]>> = ${JSON.stringify(map)};
`
  );
  const named = Object.values(map).reduce((n, v) => n + v.length, 0);
  console.log(`wrote ${horizonEventsFile.replace(root + '/', '')} (${Object.keys(map).length} events, ${named} zones)`);
}

// keep in step with src/data/world/world.test.ts
function sourceHash(mods, zs) {
  const ordered = Object.keys(mods)
    .sort()
    .map((k) => [k, mods[k].polities, mods[k].places, mods[k].checks]);
  return fnv1a(JSON.stringify([ordered, zs]));
}

function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
