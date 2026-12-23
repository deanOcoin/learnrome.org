// draws the courses of the rivers authored in src/data/terrain/rivers.ts: takes the lines Natural
// Earth files under each river's names, joins them end to end, thins them and writes
// src/data/terrain/generated/rivers.gen.json. the source is one of the files
// scripts/fetch-earth-sources.sh downloads and pins by sha-256
//
//   npm run build:rivers                     write the generated file
//   node scripts/build-rivers.mjs --check    write nothing, exit 1 if the file on disk differs

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { importBundle } from './lib/importBundle.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const srcFile = join(root, '.cache/earth-src/ne_10m_rivers_lake_centerlines.geojson');
const outFile = join(root, 'src/data/terrain/generated/rivers.gen.json');
const rel = (p) => p.replace(root + '/', '');

const SOURCE = 'Natural Earth 10m rivers and lake centerlines 5.1.2';
const TOLERANCE = 0.004; // degrees, about 400 m: what douglas-peucker may move a line by
const MEET = 0.015; // degrees: two pieces of one river can end a kilometer apart in the file

// where a name alone takes too much, or nothing at all. each row: the river's id, the name its
// lines carry in the file (null for lines with no name), a box [west, south, east, north], and
// whether those lines are kept only inside it or only outside it
const TRIM = [
  // the file runs the Mur down to the Danube and hangs the Drava on it: below Legrad it is the Drava
  ['dravus', 'Mur', [16.87, 45, 19.5, 46.32], 'inside'],
  // the Tisza above Szeged has no name in the file. the east edge leaves out the Viseu, which
  // comes with it, and the last 50 km to the source
  ['pathissus', null, [19.9, 46.2, 24.16, 48.6], 'inside'],
  // the file carries the name on down the Dead Sea and beyond it
  ['iordanes', 'Jordan', [35, 31.76, 36.5, 34], 'inside'],
  // above Osmaneli the file's line follows the Goksu, a tributary from the west
  ['sangarius', 'Sakarya', [29.98, 40.3, 31, 41.3], 'inside'],
  // above the Akhurian's mouth the file's line is the Akhurian
  ['araxes', 'Aras', [43.6, 38.5, 49, 40.11], 'inside'],
  // a stream out of Lake Cildir that runs to the Akhurian carries the Kura's name
  ['cyrus', 'Kura', [43.2, 40.7, 43.6, 41], 'outside'],
];

// where the file has no line at all for a reach the story needs: drawn through the places the
// river passed, and joined to the file's own line where they meet
const BY_HAND = [
  // the Roman Rhine below Wijk bij Duurstede: by Fectio, Traiectum (Utrecht), Laurium (Woerden),
  // Albaniana (Alphen) and Matilo (Leiden) to the sea at Lugdunum of the Batavians (Katwijk).
  // the file follows the Lek, which took the river's water only in the Middle Ages
  ['rhenus', [[5.331, 51.963], [5.17, 52.06], [5.12, 52.09], [4.88, 52.09], [4.66, 52.13], [4.49, 52.16], [4.4, 52.2]]],
  // the Grand Rhone, the main arm, stops in the file 28 km short of the sea: on by Salin-de-Giraud
  // to its mouth below Port-Saint-Louis
  ['rhodanus', [[4.695, 43.579], [4.72, 43.5], [4.735, 43.415], [4.805, 43.385], [4.85, 43.33]]],
];

const CHECK = process.argv.includes('--check');

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!existsSync(srcFile)) fail(`${rel(srcFile)} is not here. run: bash scripts/fetch-earth-sources.sh`);
const features = JSON.parse(readFileSync(srcFile, 'utf8')).features;

// node strips types but wants extensions, and the module is written without them
const bundle = await build({ entryPoints: [join(root, 'src/data/terrain/rivers.ts')], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const { RIVERS } = await importBundle(bundle.outputFiles[0].text);

const near = (p, q) => Math.abs(p[0] - q[0]) <= MEET && Math.abs(p[1] - q[1]) <= MEET;
const last = (line) => line[line.length - 1];

// the runs of a line that lie inside a box, or outside it
function runs(line, [w, s, e, n], where) {
  const out = [[]];
  for (const p of line) {
    const within = p[0] >= w && p[0] <= e && p[1] >= s && p[1] <= n;
    if (within === (where === 'inside')) last(out).push(p);
    else if (last(out).length) out.push([]);
  }
  return out;
}

// two pieces that share an end become one line. where three meet (a braid, a delta) the first
// two in the file's order join and the third stays a line of its own: all of it is drawn either way
function joinEnds(lines) {
  const out = lines.slice();
  for (let i = 0; i < out.length; i++) {
    for (let j = i + 1; j < out.length; j++) {
      const a = out[i];
      const b = out[j];
      let one = null;
      if (near(last(a), b[0])) one = a.concat(b.slice(1));
      else if (near(last(a), last(b))) one = a.concat(b.slice(0, -1).reverse());
      else if (near(a[0], last(b))) one = b.concat(a.slice(1));
      else if (near(a[0], b[0])) one = b.slice(1).reverse().concat(a);
      if (!one) continue;
      out[i] = one;
      out.splice(j, 1);
      j = i; // the longer line has new ends: look at every other piece again
    }
  }
  return out;
}

// douglas-peucker, keeping the points that stand further than tol from the line through their neighbours
function thin(line, tol) {
  const keep = new Uint8Array(line.length);
  keep[0] = keep[line.length - 1] = 1;
  const spans = [[0, line.length - 1]];
  while (spans.length) {
    const [a, b] = spans.pop();
    const [ax, ay] = line[a];
    const dx = line[b][0] - ax;
    const dy = line[b][1] - ay;
    const len2 = dx * dx + dy * dy;
    let far = -1;
    let most = tol;
    for (let i = a + 1; i < b; i++) {
      const px = line[i][0] - ax;
      const py = line[i][1] - ay;
      const t = len2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / len2)) : 0;
      const d = Math.hypot(px - t * dx, py - t * dy);
      if (d > most) {
        most = d;
        far = i;
      }
    }
    if (far > 0) {
      keep[far] = 1;
      spans.push([a, far], [far, b]);
    }
  }
  return line.filter((_, i) => keep[i]);
}

const round3 = (v) => Math.round(v * 1000) / 1000;

// flat [lon, lat, lon, lat, ...] at three decimals, without the repeats rounding makes
function flat(line) {
  const out = [];
  for (const [x, y] of line) {
    const rx = round3(x);
    const ry = round3(y);
    if (out.length && out[out.length - 2] === rx && out[out.length - 1] === ry) continue;
    out.push(rx, ry);
  }
  return out;
}

const rivers = {};
let total = 0;
for (const r of RIVERS) {
  const names = new Set(r.source);
  const trims = TRIM.filter((row) => row[0] === r.id);
  const pieces = [];
  for (const f of features) {
    const p = f.properties;
    const trim = trims.find((row) => row[1] === (p.name ?? null));
    const named = [p.name, p.name_en, p.name_alt].some((n) => names.has(n));
    if (!named && !(trim && p.name == null)) continue;
    for (const line of f.geometry.coordinates) pieces.push(...(trim ? runs(line, trim[2], trim[3]) : [line]));
  }
  for (const [id, line] of BY_HAND) if (id === r.id) pieces.push(line);
  // the file has specks, a few points that begin and end in one place: nothing to draw, and
  // one in the way keeps two real pieces from joining
  const real = pieces.filter((l) => l.length > 1 && !l.every((p) => near(p, l[0])));
  if (!real.length) fail(`${r.id}: nothing in ${rel(srcFile)} is named ${r.source.join(' or ')}`);
  const lines = joinEnds(real)
    .map((l) => flat(thin(l, TOLERANCE)))
    .filter((l) => l.length >= 4)
    .sort((a, b) => b.length - a.length);
  rivers[r.id] = lines;
  const points = lines.reduce((n, l) => n + l.length / 2, 0);
  total += points;
  console.log(`  ${r.id.padEnd(16)} ${String(lines.length).padStart(2)} ${lines.length === 1 ? 'line ' : 'lines'} ${String(points).padStart(5)} points`);
}

// each line as its first point and the steps from it, in whole thousandths of a degree: the same
// courses in half the bytes. src/data/terrain/index.ts puts them back
const steps = (line) => line.map((v, i) => Math.round(v * 1000) - (i > 1 ? Math.round(line[i - 2] * 1000) : 0));

// a river to a row, in the authored order, so a change to one is a change to one line of the file
const rows = Object.entries(rivers).map(([id, lines]) => `${JSON.stringify(id)}:${JSON.stringify(lines.map(steps))}`);
const text = `{"source":${JSON.stringify(SOURCE)},"rivers":{\n${rows.join(',\n')}\n}}\n`;
const bytes = Buffer.byteLength(text);
const size = `${rows.length} rivers, ${total} points, ${bytes} bytes (${(bytes / 1024).toFixed(0)} KB)`;

if (CHECK) {
  // a missing file is a stale one
  const onDisk = existsSync(outFile) ? readFileSync(outFile, 'utf8') : null;
  if (onDisk !== text) fail(`${rel(outFile)} is not what the source and src/data/terrain/rivers.ts make. run: npm run build:rivers`);
  console.log(`checked ${rel(outFile)}: ${size}`);
} else {
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, text);
  console.log(`wrote ${rel(outFile)}: ${size}`);
}
