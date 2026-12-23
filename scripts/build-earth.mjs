// builds the globe's imagery tiles in public/earth/ from public-domain sources:
//   NASA Blue Marble Next Generation, July 2004 (surface colour, 2 km global, 500 m for the old world)
//   NOAA ETOPO1 (elevation and bathymetry), NOAA ETOPO 2022 (the same at 450 m, for the old world),
//   Natural Earth 10m (coastlines, lakes, reservoirs, rivers)
// bash scripts/fetch-earth-sources.sh first, then: npm run build:earth
//
// tiles are geographic (plate carrée): level L has 2^(L+1) x 2^L tiles of 512 px.
//   c/L/x/y.webp  colour, RGB
//   t/L/x/y.webp  terrain, grayscale 512x768: east slope 256² | north slope 256², water mask 512² below.
//                 in a box marked slope 512 (the old world, close in) the slopes are 512² each and the
//                 tile is 512x1536: east slope, north slope, water mask, one above the other
//
// modern reservoirs are painted out, since the app's world is two thousand years old:
// Lake Nasser sits on the Roman frontier at the First Cataract, Lake Assad on the Euphrates.

import { existsSync, mkdirSync, openSync, readFileSync, readSync, writeFileSync, writeSync, closeSync, statSync, createWriteStream } from 'node:fs';
import { dirname, join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import * as topojson from 'topojson-client';

sharp.cache(false);
sharp.concurrency(2);

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const SRC = join(root, '.cache/earth-src');
const WORK = join(root, '.cache/earth-work');
const OUT = join(root, 'public/earth');
mkdirSync(WORK, { recursive: true });

const TILE = 512;
const SLOPE = 256;
const SLOPE_K = 20; // slope encoding: byte = 128 + 255/pi * atan(slope * K)
const SLOPE_Q = 42; // webp quality of the 512² slopes: past it a tile grows and the relief looks the same
const GLOBAL_MAX = 4;
// the old world gets 500 m imagery, and relief to match it: an entry's own view is about a
// kilometre a css pixel, and slopes at 256 a tile stood six device pixels wide there on a phone.
// boxes are in degrees, snapped out to whole tiles. a box at a level the whole planet has replaces
// those tiles with its own
const OLD_WORLD = { lonMin: -20, lonMax: 70, latMin: 5, latMax: 62 };
const ROMAN_WORLD = { lonMin: -12, lonMax: 59, latMin: 20, latMax: 58 };
const BOXES = {
  color: [
    { level: 5, ...OLD_WORLD },
    { level: 6, ...ROMAN_WORLD },
  ],
  terrain: [
    { level: 4, slope: 512, ...OLD_WORLD },
    { level: 5, slope: 512, ...OLD_WORLD },
    { level: 6, slope: 512, ...ROMAN_WORLD },
  ],
};
// the ETOPO 2022 files are 15 degrees square, named by their north-west corner
const FINE = { lonMin: -15, lonMax: 60, latMin: 15, latMax: 60, ppd: 240 };

const args = process.argv.slice(2);
const onlyLevel = args.includes('--level') ? Number(args[args.indexOf('--level') + 1]) : null;
const onlyKind = args.includes('--kind') ? args[args.indexOf('--kind') + 1] : null; // c or t
const onlyBoxes = args.includes('--boxes');
const skipExisting = args.includes('--resume');
const onlyDammed = args.includes('--dammed'); // the tiles the lakes of DAMMED touch, and no picture unpacked that they don't need

// natural lakes that Natural Earth files as reservoirs because a dam regulates them
const NATURAL = new Set([
  'Lake Zaysan', "Lake Il'Men'", 'Lake Kovdozero', 'Lake Imandra', 'Ondozero', 'Koitere', 'Rikkavesi',
  'Oulujärvi', 'Kemijärvi', 'Umbozero Lake', 'Akkajaure', 'Stora Lulevatten', 'Mjøsa', 'Southern Indian Lake',
  'Cedar Lake', 'Lac Seul', 'Lake Abitibi', 'Lac Saint-Jean', 'Lake Chelan', 'Upper Arrow Lake',
  'Lower Arrow Lake', 'Ozero Kubenskoye', 'Lake Pukaki', 'Lake Manapouri', 'Lake Te Anau', 'Lake Hawea',
  'Lake Coleridge', 'Lake Waikaremoana', 'Lake Monowai', 'Lake Habbaniyah', 'Umfreville Lake', 'Sipiwesk Lac',
  'Lake Péribonca', 'Paduskoye More',
]);

// and lakes it calls natural that are not two thousand years old. the floods of the Euphrates have been
// let into the Razazah hollow since 1969, and those of the Jaxartes spilled out into Aydar the same
// year; Buendia it ranks too small to go
const MODERN = new Set(['Lake Razazah', 'Aydar Ko\u2018l', 'Embalse de Buend\u00eda']);
// four more it has no name for, each by a spot in it: Mangla (beside the battle on the Hydaspes) and
// Pong in the Punjab, Kaniv on the Dnieper, Valdecanas on the Tagus
const NAMELESS = [[73.7, 33.2], [76.05, 32], [31.5, 49.9], [-5.5, 39.85]];

// the dammed water of the dry countries, [lon, lat, how far round it lies] in degrees. the polygons are
// smaller than the water in the picture, and some lakes have none: a dark rim was left, and smeared
// over the whole hollow as squares. on open ground nothing dry is as dark or as blue-green as water, so
// every such spot inside goes. woods are as dark, and so are old lakes: a circle keeps off both (a wide
// one over Keban took the woods under the Munzur range, and Lake Hazar at the head of the Tigris)
const DAMMED = [
  [42.35, 34.3, 0.45], [43.3, 34.1, 0.52], [43.65, 32.75, 0.45], [45, 34.15, 0.25], [44.53, 34.62, 0.18],
  [42.75, 36.75, 0.35], [44.95, 36.1, 0.22], [45.72, 35.1, 0.15],
  [38.2, 36.1, 0.55], [38.13, 36.62, 0.33], [38.6, 37.6, 0.65], [37.9, 37.2, 0.22], [38.6, 38.4, 0.5],
  [38.85, 38.87, 0.27], [39.35, 38.83, 0.24], [39.66, 38.76, 0.215],
  [40.79, 36.3, 0.16], [40.62, 36.59, 0.07], [48.12, 32.5, 0.2], [48.47, 32.66, 0.15],
  [33.62, 39.16, 0.17], [33.87, 39, 0.13],
  [46.75, 40.92, 0.35], [32.3, 22.6, 1.3], [30.9, 21.3, 0.65], [30.9, 23.2, 0.75],
  [66.35, 40.95, 0.45], [67.2, 40.8, 0.5], [68, 40.95, 0.3],
];
const isWater = (r, g, b) => (r < 55 && r + g + b < 225) || (g > r + 22 && b > r - 24);

// ---------------------------------------------------------------- raw sources

class Raw {
  constructor(path, width, height, channels, bytes = 1) {
    Object.assign(this, { path, width, height, channels, bytes });
    this.fd = openSync(path, 'r');
    this.row = width * channels * bytes;
  }
  // rows y0..y0+h-1, columns x0..x0+w-1 with longitude wrap, latitude clamped
  read(x0, y0, w, h) {
    const out = Buffer.alloc(w * h * this.channels * this.bytes);
    const px = this.channels * this.bytes;
    for (let j = 0; j < h; j++) {
      const y = Math.min(this.height - 1, Math.max(0, y0 + j));
      let x = x0;
      let written = 0;
      while (written < w) {
        const xs = ((x % this.width) + this.width) % this.width;
        const run = Math.min(w - written, this.width - xs);
        readSync(this.fd, out, (j * w + written) * px, run * px, y * this.row + xs * px);
        written += run;
        x += run;
      }
    }
    return out;
  }
  close() {
    closeSync(this.fd);
  }
}

async function jpegToRaw(name) {
  const jpg = join(SRC, name);
  const raw = join(WORK, name.replace(/\.jpg$/, '.rgb'));
  const meta = await sharp(jpg, { limitInputPixels: false }).metadata();
  if (!existsSync(raw) || statSync(raw).size !== meta.width * meta.height * 3) {
    console.log(`decoding ${name} (${meta.width}x${meta.height})`);
    // streamed, the 500 m tiles are 1.4 GB each once decoded
    await pipeline(sharp(jpg, { limitInputPixels: false }).removeAlpha().raw(), createWriteStream(raw));
  }
  return { raw, width: meta.width, height: meta.height };
}

async function etopoToRaw() {
  const raw = join(WORK, 'etopo1.i16');
  const W = 21601;
  const H = 10801;
  if (!existsSync(raw) || statSync(raw).size !== W * H * 2) {
    console.log('decoding ETOPO1');
    const { fromFile } = await import('geotiff');
    const tif = await fromFile(join(SRC, 'ETOPO1_Ice_g_geotiff.tif'));
    const img = await tif.getImage();
    const [band] = await img.readRasters();
    writeFileSync(raw, Buffer.from(band.buffer, band.byteOffset, band.byteLength));
  }
  const buf = readFileSync(raw);
  return { data: new Int16Array(buf.buffer, buf.byteOffset, W * H), W, H };
}

// the 15 files as one grid of whole metres. cell-registered: sample (i, j) sits at the middle of its cell
async function etopo2022ToRaw() {
  const raw = join(WORK, 'etopo2022.i16');
  const W = (FINE.lonMax - FINE.lonMin) * FINE.ppd;
  const H = (FINE.latMax - FINE.latMin) * FINE.ppd;
  if (!existsSync(raw) || statSync(raw).size !== W * H * 2) {
    console.log('decoding ETOPO 2022');
    const { fromFile } = await import('geotiff');
    const all = new Int16Array(W * H);
    const N = 15 * FINE.ppd;
    for (let lat = FINE.latMax; lat > FINE.latMin; lat -= 15) {
      for (let lon = FINE.lonMin; lon < FINE.lonMax; lon += 15) {
        const name = `N${lat}${lon < 0 ? 'W' : 'E'}${String(Math.abs(lon)).padStart(3, '0')}`;
        const img = await (await fromFile(join(SRC, 'etopo2022', `ETOPO_2022_v1_15s_${name}_surface.tif`))).getImage();
        if (img.getWidth() !== N || img.getHeight() !== N) throw new Error(`${name}: ${img.getWidth()}x${img.getHeight()}, expected ${N}`);
        const [band] = await img.readRasters();
        const x0 = (lon - FINE.lonMin) * FINE.ppd;
        const y0 = (FINE.latMax - lat) * FINE.ppd;
        for (let y = 0; y < N; y++) {
          for (let x = 0; x < N; x++) all[(y0 + y) * W + x0 + x] = Math.round(band[y * N + x]);
        }
      }
    }
    writeFileSync(raw, Buffer.from(all.buffer));
  }
  const buf = readFileSync(raw);
  return { data: new Int16Array(buf.buffer, buf.byteOffset, W * H), W, H };
}

// the fine grid and two halvings of it: past that ETOPO1's own pyramid is as good
function finePyramid({ data, W, H }) {
  const levels = [{ data, W, H, step: 1 / FINE.ppd }];
  while (levels.length < 3) {
    const p = levels[levels.length - 1];
    const w = p.W >> 1;
    const h = p.H >> 1;
    const d = new Float32Array(w * h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = 2 * j * p.W + 2 * i;
        d[j * w + i] = (p.data[a] + p.data[a + 1] + p.data[a + p.W] + p.data[a + p.W + 1]) / 4;
      }
    }
    levels.push({ data: d, W: w, H: h, step: p.step * 2 });
  }
  return levels;
}

/** elevation from the fine grid, or null where it has none */
function sampleFine(levels, lon, lat, footprintDeg) {
  let L = 0;
  while (L < levels.length - 1 && levels[L + 1].step <= footprintDeg) L++;
  const { data, W, H, step } = levels[L];
  const fx = (lon - FINE.lonMin) / step - 0.5;
  const fy = (FINE.latMax - lat) / step - 0.5;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  if (x0 < 0 || y0 < 0 || x0 > W - 2 || y0 > H - 2) return null;
  const tx = fx - x0;
  const ty = fy - y0;
  const o = y0 * W + x0;
  return (data[o] * (1 - tx) + data[o + 1] * tx) * (1 - ty) + (data[o + W] * (1 - tx) + data[o + W + 1] * tx) * ty;
}

// ETOPO is grid-registered: sample (i, j) sits at lon -180 + i/60, lat 90 - j/60.
// a box-filtered pyramid stops low levels aliasing into noise
function etopoPyramid(base) {
  const levels = [{ data: Float32Array.from(base.data), W: base.W, H: base.H, step: 1 / 60 }];
  while (levels.length < 7) {
    const p = levels[levels.length - 1];
    const W = Math.ceil(p.W / 2);
    const H = Math.ceil(p.H / 2);
    const d = new Float32Array(W * H);
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        let s = 0;
        let n = 0;
        for (let dj = 0; dj < 2; dj++) {
          for (let di = 0; di < 2; di++) {
            const y = 2 * j + dj;
            const x = 2 * i + di;
            if (x < p.W && y < p.H) {
              s += p.data[y * p.W + x];
              n++;
            }
          }
        }
        d[j * W + i] = s / n;
      }
    }
    levels.push({ data: d, W, H, step: p.step * 2 });
  }
  return levels;
}

function sampleElev(levels, lon, lat, footprintDeg) {
  let L = 0;
  while (L < levels.length - 1 && levels[L + 1].step <= footprintDeg) L++;
  const { data, W, H, step } = levels[L];
  const fx = (lon + 180) / step;
  const fy = (90 - lat) / step;
  const x0 = Math.floor(fx);
  const y0 = Math.max(0, Math.min(H - 2, Math.floor(fy)));
  const tx = fx - x0;
  const ty = Math.max(0, Math.min(1, fy - y0));
  const xa = ((x0 % (W - 1)) + (W - 1)) % (W - 1);
  const xb = xa + 1;
  const v00 = data[y0 * W + xa];
  const v10 = data[y0 * W + xb];
  const v01 = data[(y0 + 1) * W + xa];
  const v11 = data[(y0 + 1) * W + xb];
  return (v00 * (1 - tx) + v10 * tx) * (1 - ty) + (v01 * (1 - tx) + v11 * tx) * ty;
}

// ---------------------------------------------------------------- vectors

function loadLand() {
  const topo = JSON.parse(readFileSync(join(root, 'node_modules/world-atlas/land-10m.json'), 'utf8'));
  const f = topojson.feature(topo, topo.objects.land);
  const g = f.type === 'FeatureCollection' ? f.features[0].geometry : f.geometry;
  return toPolys(g);
}

function toPolys(g) {
  if (!g) return [];
  if (g.type === 'Polygon') return [withBox(g.coordinates)];
  if (g.type === 'MultiPolygon') return g.coordinates.map(withBox);
  return [];
}

function withBox(poly) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const [x, y] of poly[0]) {
    if (x < a) a = x;
    if (y < b) b = y;
    if (x > c) c = x;
    if (y > d) d = y;
  }
  return { rings: poly, box: [a, b, c, d] };
}

function loadLakes() {
  const fc = JSON.parse(readFileSync(join(SRC, 'ne_10m_lakes.geojson'), 'utf8'));
  const keep = [];
  const removed = [];
  for (const f of fc.features) {
    const p = f.properties;
    const isRes = /reservoir/i.test(p.featurecla ?? '');
    const gone = isRes && !NATURAL.has(p.name) && (p.scalerank ?? 9) <= 7;
    for (const q of toPolys(f.geometry)) {
      const modern = p.name ? MODERN.has(p.name) : NAMELESS.some(([x, y]) => boxHit(q.box, x, y, x, y));
      (modern || gone ? removed : keep).push({ ...q, name: p.name, modern });
    }
  }
  // ahead of the polygons, so that they are filled from banks already dry
  const wet = DAMMED.map(([lon, lat, r]) => {
    const ring = Array.from({ length: 49 }, (_, i) => [lon + (r * Math.cos((i * Math.PI) / 24)) / Math.cos((lat * Math.PI) / 180), lat + r * Math.sin((i * Math.PI) / 24)]);
    return { ...withBox([ring]), name: 'dammed', wet: true };
  });
  // and a polygon that lies in one is filled as smoothly, or it paints its squares back over the ground
  for (const p of removed) p.smooth = p.modern || DAMMED.some(([lon, lat, r]) => boxHit(p.box, lon - r, lat - r, lon + r, lat + r));
  return { keep, removed: [...wet, ...removed] };
}

function loadRivers() {
  const fc = JSON.parse(readFileSync(join(SRC, 'ne_10m_rivers_lake_centerlines.geojson'), 'utf8'));
  const lines = [];
  for (const f of fc.features) {
    const g = f.geometry;
    if (!g) continue;
    const parts = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
    lines.push(...parts);
  }
  return lines;
}

// even-odd scanline coverage with exact horizontal and ss-sampled vertical antialiasing.
// project maps [lon, lat] to output pixel space
function rasterize(polys, W, H, project, ss = 4) {
  const cov = new Float32Array(W * H);
  const edges = [];
  for (const p of polys) {
    for (const raw of p.rings) {
      // rings that cross the antimeridian jump from 180 to -180, which a planar fill reads as
      // an edge across the whole world. unwrap them and draw them once per wrap instead
      const ring = unwrap(raw);
      const shifts = ring.wraps ? [-360, 0, 360] : [0];
      for (const s of shifts) {
        for (let i = 0; i < ring.length - 1; i++) {
          const [x0, y0] = project([ring[i][0] + s, ring[i][1]]);
          const [x1, y1] = project([ring[i + 1][0] + s, ring[i + 1][1]]);
          if (y0 === y1) continue;
          edges.push(y0 < y1 ? [x0, y0, x1, y1] : [x1, y1, x0, y0]);
        }
      }
    }
  }
  edges.sort((a, b) => a[1] - b[1]);
  let next = 0;
  let active = [];
  const xs = [];
  for (let sy = 0; sy < H * ss; sy++) {
    const y = (sy + 0.5) / ss;
    while (next < edges.length && edges[next][1] <= y) active.push(edges[next++]);
    active = active.filter((e) => e[3] > y);
    if (!active.length) continue;
    xs.length = 0;
    for (const e of active) if (e[1] <= y) xs.push(e[0] + ((y - e[1]) / (e[3] - e[1])) * (e[2] - e[0]));
    xs.sort((a, b) => a - b);
    const row = Math.floor(sy / ss) * W;
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.max(0, xs[k]);
      const b = Math.min(W, xs[k + 1]);
      if (b <= a) continue;
      const ia = Math.floor(a);
      const ib = Math.floor(b);
      if (ia === ib) {
        cov[row + ia] += (b - a) / ss;
        continue;
      }
      cov[row + ia] += (ia + 1 - a) / ss;
      for (let x = ia + 1; x < ib && x < W; x++) cov[row + x] += 1 / ss;
      if (ib < W) cov[row + ib] += (b - ib) / ss;
    }
  }
  for (let i = 0; i < cov.length; i++) if (cov[i] > 1) cov[i] = 1;
  return cov;
}

function unwrap(ring) {
  const out = [];
  let off = 0;
  let wraps = false;
  for (let i = 0; i < ring.length; i++) {
    let lon = ring[i][0] + off;
    if (i > 0) {
      const prev = out[i - 1][0];
      if (lon - prev > 180) {
        off -= 360;
        lon -= 360;
        wraps = true;
      } else if (prev - lon > 180) {
        off += 360;
        lon += 360;
        wraps = true;
      }
    }
    out.push([lon, ring[i][1]]);
  }
  // a ring that goes all the way round (Antarctica) closes through the pole
  if (off !== 0) {
    const pole = out.reduce((s, p) => s + p[1], 0) / out.length < 0 ? -90 : 90;
    const last = out[out.length - 1];
    out.push([last[0], pole], [out[0][0], pole], out[0]);
  }
  out.wraps = wraps;
  return out;
}

const boxHit = (box, lonMin, latMin, lonMax, latMax) => box[0] <= lonMax && box[2] >= lonMin && box[1] <= latMax && box[3] >= latMin;

// ---------------------------------------------------------------- colour

function hex(h) {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}
// depth (m) -> sea colour. shelves read as shallow turquoise, the abyss near-black navy,
// tuned to sit under the app's slate chrome rather than a holiday brochure
const SEA = [
  [0, hex('#2c6d86')],
  [20, hex('#26607d')],
  [80, hex('#205574')],
  [200, hex('#1a4a6b')],
  [1000, hex('#143d5f')],
  [3000, hex('#0f3153')],
  [5000, hex('#0b2746')],
  [8000, hex('#081d39')],
];
const LAKE = hex('#1d4a63');

function seaColour(depth) {
  const d = Math.max(0, depth);
  for (let i = 1; i < SEA.length; i++) {
    if (d <= SEA[i][0]) {
      const t = (d - SEA[i - 1][0]) / (SEA[i][0] - SEA[i - 1][0]);
      const a = SEA[i - 1][1];
      const b = SEA[i][1];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
  }
  return SEA[SEA.length - 1][1];
}

// ---------------------------------------------------------------- reservoirs

// push-pull: fill the holes from the banks, coarse to fine, so a drowned valley gets back
// the colour of the land around it
function pushPull(img, mask, w, h, smooth) {
  const levels = [{ c: new Float32Array(w * h * 3), wt: new Float32Array(w * h), w, h }];
  for (let i = 0; i < w * h; i++) {
    const k = mask[i] ? 0 : 1;
    levels[0].wt[i] = k;
    for (let c = 0; c < 3; c++) levels[0].c[i * 3 + c] = img[i * 3 + c] * k;
  }
  while (levels[levels.length - 1].w > 1 || levels[levels.length - 1].h > 1) {
    const p = levels[levels.length - 1];
    const nw = Math.max(1, Math.ceil(p.w / 2));
    const nh = Math.max(1, Math.ceil(p.h / 2));
    const c = new Float32Array(nw * nh * 3);
    const wt = new Float32Array(nw * nh);
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < p.w; x++) {
        const s = y * p.w + x;
        const d = (y >> 1) * nw + (x >> 1);
        wt[d] += p.wt[s];
        for (let k = 0; k < 3; k++) c[d * 3 + k] += p.c[s * 3 + k];
      }
    }
    levels.push({ c, wt, w: nw, h: nh });
  }
  for (let L = levels.length - 2; L >= 0; L--) {
    const p = levels[L];
    const q = levels[L + 1];
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < p.w; x++) {
        const s = y * p.w + x;
        if (p.wt[s] >= 1) continue;
        // smooth: between the four coarser ones around it. from the one it lies in alone, a lake as big as
        // Tharthar filled with squares
        const u = smooth ? Math.max(0, Math.min(q.w - 1, (x - 0.5) / 2)) : x >> 1;
        const v = smooth ? Math.max(0, Math.min(q.h - 1, (y - 0.5) / 2)) : y >> 1;
        const x0 = Math.floor(u);
        const y0 = Math.floor(v);
        const missing = 1 - p.wt[s];
        for (const [i, j, share] of [[x0, y0, (1 - u + x0) * (1 - v + y0)], [x0 + 1, y0, (u - x0) * (1 - v + y0)], [x0, y0 + 1, (1 - u + x0) * (v - y0)], [x0 + 1, y0 + 1, (u - x0) * (v - y0)]]) {
          if (share <= 0) continue;
          const d = j * q.w + i;
          const qw = q.wt[d] || 1e-6;
          for (let k = 0; k < 3; k++) p.c[s * 3 + k] += (q.c[d * 3 + k] / qw) * missing * share;
        }
        p.wt[s] = 1;
      }
    }
  }
  for (let i = 0; i < w * h; i++) {
    if (!mask[i]) continue;
    for (let c = 0; c < 3; c++) img[i * 3 + c] = Math.max(0, Math.min(255, Math.round(levels[0].c[i * 3 + c] / (levels[0].wt[i] || 1))));
  }
}

function drawLine(img, w, h, pts, rgb, width) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1;
    for (let k = 0; k <= n; k++) {
      const x = x0 + ((x1 - x0) * k) / n;
      const y = y0 + ((y1 - y0) * k) / n;
      for (let dy = -width; dy <= width; dy++) {
        for (let dx = -width; dx <= width; dx++) {
          const px = Math.round(x + dx * 0.5);
          const py = Math.round(y + dy * 0.5);
          if (px < 0 || py < 0 || px >= w || py >= h) continue;
          const o = (py * w + px) * 3;
          for (let c = 0; c < 3; c++) img[o + c] = Math.round(img[o + c] * 0.35 + rgb[c] * 0.65);
        }
      }
    }
  }
}

// paints the removed reservoirs out of one raw source, in place, once
function cleanReservoirs(src, srcLon0, srcLat0, ppd, removed, rivers, tag) {
  const marker = src.raw + '.clean';
  if (existsSync(marker)) return;
  const fd = openSync(src.raw, 'r+');
  const lon1 = srcLon0 + src.width / ppd;
  const lat1 = srcLat0 - src.height / ppd;
  let n = 0;
  for (const r of removed) {
    const [a, b, c, d] = r.box;
    if (c < srcLon0 || a > lon1 || d < lat1 || b > srcLat0) continue;
    const margin = 0.15;
    const x0 = Math.max(0, Math.floor((a - margin - srcLon0) * ppd));
    const x1 = Math.min(src.width, Math.ceil((c + margin - srcLon0) * ppd));
    const y0 = Math.max(0, Math.floor((srcLat0 - (d + margin)) * ppd));
    const y1 = Math.min(src.height, Math.ceil((srcLat0 - (b - margin)) * ppd));
    const w = x1 - x0;
    const h = y1 - y0;
    if (w < 2 || h < 2) continue;
    const project = ([lon, lat]) => [(lon - srcLon0) * ppd - x0, (srcLat0 - lat) * ppd - y0];
    const cov = rasterize([r], w, h, project, 2);
    const row = src.width * 3;
    const img = Buffer.alloc(w * h * 3);
    for (let y = 0; y < h; y++) readSync(fd, img, y * w * 3, w * 3, (y0 + y) * row + x0 * 3);
    // two pixels of shore go too, the dark rim of the old waterline would otherwise remain
    const mask = new Uint8Array(w * h);
    const grow = Math.max(2, Math.round(ppd / 120));
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const o = y * w + x;
        if (cov[o] <= 0.05 || (r.wet && !isWater(img[o * 3], img[o * 3 + 1], img[o * 3 + 2]))) continue;
        for (let dy = -grow; dy <= grow; dy++) {
          for (let dx = -grow; dx <= grow; dx++) {
            const yy = y + dy;
            const xx = x + dx;
            if (xx >= 0 && yy >= 0 && xx < w && yy < h) mask[yy * w + xx] = 1;
          }
        }
      }
    }
    pushPull(img, mask, w, h, r.wet || r.smooth);
    // the river that was drowned comes back as a thin strip of riverside green
    const strip = hex('#4d5a35');
    for (const line of rivers) {
      const inBox = line.some(([lon, lat]) => lon >= a && lon <= c && lat >= b && lat <= d);
      if (!inBox) continue;
      const pts = line.map(project);
      const clipped = [];
      let run = [];
      for (const p of pts) {
        const px = Math.round(p[0]);
        const py = Math.round(p[1]);
        const inside = px >= 0 && py >= 0 && px < w && py < h && mask[py * w + px];
        if (inside) run.push(p);
        else if (run.length) {
          clipped.push(run);
          run = [];
        }
      }
      if (run.length) clipped.push(run);
      for (const r2 of clipped) if (r2.length > 1) drawLine(img, w, h, r2, strip, Math.max(1, Math.round(ppd / 240)));
    }
    for (let y = 0; y < h; y++) {
      const off = (y0 + y) * row + x0 * 3;
      writeSync(fd, img, y * w * 3, w * 3, off);
    }
    n++;
  }
  closeSync(fd);
  writeFileSync(marker, `${n} reservoirs\n`);
  console.log(`${tag}: painted out ${n} reservoirs`);
}

// ---------------------------------------------------------------- tiles

function tileBounds(L, x, y) {
  const cols = 2 ** (L + 1);
  const rows = 2 ** L;
  const dLon = 360 / cols;
  const dLat = 180 / rows;
  return { lon0: -180 + x * dLon, lon1: -180 + (x + 1) * dLon, lat0: 90 - y * dLat, lat1: 90 - (y + 1) * dLat, deg: dLon };
}

function tilesFor(L, box) {
  const cols = 2 ** (L + 1);
  const rows = 2 ** L;
  if (!box) {
    const all = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) all.push([x, y]);
    return all;
  }
  const d = 360 / cols;
  const x0 = Math.floor((box.lonMin + 180) / d);
  const x1 = Math.ceil((box.lonMax + 180) / d) - 1;
  const y0 = Math.floor((90 - box.latMax) / d);
  const y1 = Math.ceil((90 - box.latMin) / d) - 1;
  const out = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push([x, y]);
  return { tiles: out, x0, x1, y0, y1 };
}

async function main() {
  console.time('earth');
  const land = loadLand();
  const { keep: lakes, removed } = loadLakes();
  const rivers = loadRivers();
  console.log(`land polygons ${land.length}, lakes ${lakes.length}, reservoirs painted out ${removed.length}`);

  const manifest = { version: 1, tile: TILE, slope: SLOPE, slopeK: SLOPE_K, color: { global: GLOBAL_MAX, boxes: [] }, terrain: { global: GLOBAL_MAX, boxes: [] } };
  const jobs = [];
  const boxed = new Set();
  for (const kind of ['color', 'terrain']) {
    for (const box of BOXES[kind]) {
      const r = tilesFor(box.level, box);
      manifest[kind].boxes.push({ level: box.level, x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1, ...(box.slope ? { slope: box.slope } : {}) });
      const k = kind === 'color' ? 'c' : 't';
      for (const [x, y] of r.tiles) {
        jobs.push([k, box.level, x, y, box.slope]);
        boxed.add(`${k}/${box.level}/${x}/${y}`);
      }
    }
  }
  if (!onlyBoxes) {
    for (let L = 0; L <= GLOBAL_MAX; L++) {
      for (const [x, y] of tilesFor(L)) for (const k of ['c', 't']) if (!boxed.has(`${k}/${L}/${x}/${y}`)) jobs.push([k, L, x, y]);
    }
  }
  // a lake taken off the map changes the relief too, where it was water
  const spots = removed.filter((r) => r.wet || r.modern);
  const touches = ([k, L, x, y]) => {
    const b = tileBounds(L, x, y);
    return spots.some((r) => (k === 'c' || r.modern) && boxHit(r.box, b.lon0, b.lat1, b.lon1, b.lat0));
  };
  const todo = jobs.filter((j) => (onlyLevel == null || j[1] === onlyLevel) && (!onlyKind || j[0] === onlyKind) && (!onlyDammed || touches(j)));
  const glob = await jpegToRaw('world.200407.3x21600x10800.jpg');
  // the half west of Greenwich is 1.4 GB once unpacked: only where a tile asks for it
  const west = todo.some(([k, L, x, y]) => k === 'c' && L > GLOBAL_MAX && tileBounds(L, x, y).lon0 < 0);
  const b1 = west ? await jpegToRaw('world.200407.3x21600x21600.B1.jpg') : null;
  const c1 = await jpegToRaw('world.200407.3x21600x21600.C1.jpg');
  cleanReservoirs(glob, -180, 90, 60, removed, rivers, 'global');
  if (b1) cleanReservoirs(b1, -90, 90, 240, removed, rivers, 'B1');
  cleanReservoirs(c1, 0, 90, 240, removed, rivers, 'C1');
  const rawGlobal = new Raw(glob.raw, glob.width, glob.height, 3);
  const rawB1 = b1 && new Raw(b1.raw, b1.width, b1.height, 3);
  const rawC1 = new Raw(c1.raw, c1.width, c1.height, 3);

  const etopo = etopoPyramid(await etopoToRaw());
  const fine = finePyramid(await etopo2022ToRaw());
  // the fine grid where it reaches and a tile is finer than ETOPO1's own samples. only the land: its
  // sea floor carries the tracks of the ships that sounded it, and the smoother one compresses better
  const elevAt = (lon, lat, px) => {
    const f = px < 1 / 60 ? sampleFine(fine, lon, lat, px) : null;
    if (f === null) return sampleElev(etopo, lon, lat, px);
    if (f >= 0) return f;
    const k = Math.min(1, -f / 40);
    return f * (1 - k) + Math.min(0, sampleElev(etopo, lon, lat, 1 / 30)) * k;
  };

  // colour source for a tile: the 500 m mosaic where it covers, else the global image
  async function colourFor(b) {
    const fine = b.deg <= 5.625 + 1e-9 && b.lat1 >= 0 && b.lon0 >= -90 && b.lon1 <= 90;
    if (fine) {
      const ppd = 240;
      const w = Math.round(b.deg * ppd);
      const parts = [];
      // a tile can straddle the B1/C1 seam at 0°
      for (const [raw, lonStart] of [[rawB1, -90], [rawC1, 0]]) {
        const a = Math.max(b.lon0, lonStart);
        const c = Math.min(b.lon1, lonStart + 90);
        if (c <= a) continue;
        const x0 = Math.round((a - lonStart) * ppd);
        const pw = Math.round((c - a) * ppd);
        const y0 = Math.round((90 - b.lat0) * ppd);
        parts.push({ buf: raw.read(x0, y0, pw, w), pw, at: Math.round((a - b.lon0) * ppd) });
      }
      const buf = Buffer.alloc(w * w * 3);
      for (const p of parts) {
        for (let y = 0; y < w; y++) p.buf.copy(buf, (y * w + p.at) * 3, y * p.pw * 3, (y + 1) * p.pw * 3);
      }
      return sharp(buf, { raw: { width: w, height: w, channels: 3 } }).resize(TILE, TILE, { kernel: 'lanczos3' }).raw().toBuffer();
    }
    const ppd = 60;
    const w = Math.round(b.deg * ppd);
    const x0 = Math.round((b.lon0 + 180) * ppd);
    const y0 = Math.round((90 - b.lat0) * ppd);
    const buf = rawGlobal.read(x0, y0, w, w);
    return sharp(buf, { raw: { width: w, height: w, channels: 3 } }).resize(TILE, TILE, { kernel: 'lanczos3' }).raw().toBuffer();
  }

  function masks(b, size) {
    const ppd = size / b.deg;
    const project = ([lon, lat]) => [(lon - b.lon0) * ppd, (b.lat0 - lat) * ppd];
    const pad = b.deg * 0.02;
    const hitLand = land.filter((p) => boxHit(p.box, b.lon0 - pad, b.lat1 - pad, b.lon1 + pad, b.lat0 + pad));
    const hitLakes = lakes.filter((p) => boxHit(p.box, b.lon0 - pad, b.lat1 - pad, b.lon1 + pad, b.lat0 + pad));
    const landCov = rasterize(hitLand, size, size, project, 4);
    const lakeCov = hitLakes.length ? rasterize(hitLakes, size, size, project, 4) : new Float32Array(size * size);
    return { landCov, lakeCov };
  }

  async function colourTile(L, x, y) {
    const file = join(OUT, 'c', String(L), String(x), `${y}.webp`);
    if (skipExisting && existsSync(file)) return;
    const b = tileBounds(L, x, y);
    const img = await colourFor(b);
    const { landCov, lakeCov } = masks(b, TILE);
    const px = b.deg / TILE;
    for (let j = 0; j < TILE; j++) {
      const lat = b.lat0 - (j + 0.5) * px;
      for (let i = 0; i < TILE; i++) {
        const k = j * TILE + i;
        const landF = Math.max(0, landCov[k] - lakeCov[k]);
        if (landF >= 0.999) continue;
        const o = k * 3;
        const r = img[o];
        const g = img[o + 1];
        const bl = img[o + 2];
        // ice shelves and sea ice are water to Natural Earth but white in the imagery: keep them
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * bl;
        const sat = Math.max(r, g, bl) - Math.min(r, g, bl);
        if (lum > 140 && sat < 60) continue;
        const lon = b.lon0 + (i + 0.5) * px;
        const lakeF = Math.min(1 - landF, lakeCov[k]);
        const seaF = 1 - landF - lakeF;
        const depth = -sampleElev(etopo, lon, lat, px);
        const s = seaColour(depth);
        for (let c = 0; c < 3; c++) img[o + c] = Math.round(img[o + c] * landF + s[c] * seaF + LAKE[c] * lakeF);
      }
    }
    mkdirSync(dirname(file), { recursive: true });
    await sharp(img, { raw: { width: TILE, height: TILE, channels: 3 } }).webp({ quality: 80, effort: 5, smartSubsample: true }).toFile(file);
  }

  async function terrainTile(L, x, y, S = SLOPE) {
    const file = join(OUT, 't', String(L), String(x), `${y}.webp`);
    if (skipExisting && existsSync(file)) return;
    const b = tileBounds(L, x, y);
    // where the north slope starts, and the mask: beside and below at 256, one above the other at 512
    const stacked = S === TILE;
    const northAt = stacked ? S * TILE : S;
    const maskAt = (stacked ? 2 * S : S) * TILE;
    const out = Buffer.alloc(maskAt + TILE * TILE);
    const px = b.deg / S;
    // elevation on a (S+2)² grid of pixel centres, one ring outside the tile for the derivative
    const N = S + 2;
    const z = new Float32Array(N * N);
    for (let j = 0; j < N; j++) {
      const lat = b.lat0 - (j - 0.5) * px;
      for (let i = 0; i < N; i++) {
        const lon = b.lon0 + (i - 0.5) * px;
        z[j * N + i] = elevAt(lon, Math.max(-89.99, Math.min(89.99, lat)), px);
      }
    }
    const quiet = (s) => (stacked ? Math.sign(s) * Math.max(0, Math.abs(s) - 0.0015) : s);
    const enc = (s) => Math.max(0, Math.min(255, Math.round(127.5 + (255 / Math.PI) * Math.atan(s * SLOPE_K))));
    for (let j = 0; j < S; j++) {
      const lat = b.lat0 - (j + 0.5) * px;
      const dx = px * 111320 * Math.max(0.01, Math.cos((lat * Math.PI) / 180));
      const dy = px * 110574;
      for (let i = 0; i < S; i++) {
        const c = (j + 1) * N + (i + 1);
        // the sea floor is drawn at a fraction of land relief, so halve it here: smoother
        // tiles that compress far better. the shader doubles it back
        const sea = z[c] < 0 ? 0.5 : 1;
        // a slope under a third of a percent is the survey's noise on a plain, and costs as much as a hill
        const sx = quiet(((z[c + 1] - z[c - 1]) / (2 * dx)) * sea);
        const sy = quiet(((z[c - N] - z[c + N]) / (2 * dy)) * sea);
        out[j * TILE + i] = enc(sx);
        out[northAt + j * TILE + i] = enc(sy);
      }
    }
    const { landCov, lakeCov } = masks(b, TILE);
    for (let k = 0; k < TILE * TILE; k++) {
      const water = 1 - Math.max(0, landCov[k] - lakeCov[k]);
      out[maskAt + k] = Math.round(water * 255);
    }
    mkdirSync(dirname(file), { recursive: true });
    await sharp(out, { raw: { width: TILE, height: out.length / TILE, channels: 1 } }).webp({ quality: stacked ? SLOPE_Q : 74, effort: 6 }).toFile(file);
  }

  console.log(`${todo.length} tiles to build`);
  let done = 0;
  const workers = 4;
  let cursor = 0;
  await Promise.all(
    Array.from({ length: workers }, async () => {
      while (cursor < todo.length) {
        const [k, L, x, y, slope] = todo[cursor++];
        if (k === 'c') await colourTile(L, x, y);
        else await terrainTile(L, x, y, slope);
        if (++done % 100 === 0) console.log(`  ${done}/${todo.length}`);
      }
    })
  );
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  rawGlobal.close();
  rawB1?.close();
  rawC1.close();
  console.timeEnd('earth');
}

await main();
