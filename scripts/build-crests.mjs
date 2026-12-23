// traces the mountain crests that parted powers, for scripts/lib/bend.mjs to draw borders to: a few
// anchors by hand along each range, and between them the way that keeps to the high ground (the least
// costly path over NOAA's ETOPO1). needs the elevation grid npm run build:earth leaves in .cache
//
//   node scripts/build-crests.mjs    writes scripts/seed/lines/crests.json
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = join(root, 'scripts/seed/lines/crests.json');

const RANGES = {
  pyrenees: [[-1.75, 43.28], [-0.75, 42.87], [0.65, 42.68], [1.55, 42.58], [2.45, 42.42], [3.1, 42.46]],
  alps: [[7.55, 43.95], [7.1, 44.65], [7.05, 45.25], [6.9, 45.85], [7.65, 45.95], [8.4, 46.45], [9.3, 46.5], [10.2, 46.45], [10.75, 46.85], [12.2, 47.05], [13.4, 46.65], [14.0, 46.45]],
  apennines: [[8.1, 44.2], [9.4, 44.5], [10.4, 44.25], [11.6, 43.95], [12.2, 43.55], [13.0, 42.95], [13.5, 42.4], [14.1, 41.95], [14.6, 41.4], [15.4, 40.8], [16.0, 40.0]],
  carpathians: [[18.0, 49.3], [19.6, 49.25], [21.5, 49.35], [23.0, 48.85], [24.6, 47.9], [25.4, 46.9], [26.3, 45.8], [25.4, 45.55], [24.2, 45.6], [22.9, 45.35]],
  haemus: [[22.7, 43.3], [24.0, 42.8], [25.3, 42.75], [26.6, 42.85], [27.6, 42.75]],
  rhodope: [[23.4, 41.75], [24.4, 41.6], [25.3, 41.3]],
  pindus: [[20.9, 41.2], [21.0, 40.3], [21.2, 39.6], [21.7, 38.95]],
  dinarics: [[14.6, 45.3], [15.6, 44.6], [16.8, 43.95], [18.1, 43.4], [19.1, 42.75]],
  taurus: [[29.6, 36.7], [31.2, 37.1], [32.5, 36.85], [33.9, 37.15], [35.0, 37.7], [36.3, 38.1], [37.6, 38.05], [39.0, 38.35], [40.8, 38.55], [42.4, 38.2], [43.9, 37.75]],
  pontic: [[36.8, 40.7], [38.4, 40.55], [40.0, 40.7], [41.0, 40.85], [41.9, 41.3]],
  caucasus: [[39.8, 43.95], [41.6, 43.4], [43.0, 43.1], [44.5, 42.7], [46.0, 42.35], [47.6, 41.45], [48.8, 40.85]],
  zagros: [[44.6, 36.7], [45.6, 35.8], [46.3, 34.7], [47.6, 33.6], [49.4, 32.6], [50.9, 31.0], [52.0, 29.9], [53.6, 28.7]],
  elburz: [[48.7, 37.1], [49.7, 36.7], [51.4, 36.05], [53.0, 35.95], [55.0, 36.6]],
  atlas: [[-8.8, 30.8], [-7.4, 31.2], [-5.4, 32.3], [-3.9, 33.4], [-1.5, 34.4], [1.0, 34.9], [4.0, 35.6], [6.2, 35.5], [8.0, 35.4]],
  lebanon: [[35.6, 33.4], [35.95, 34.05], [36.15, 34.45]],
  cheviot: [[-3.3, 55.25], [-2.5, 55.35], [-2.0, 55.5]],
  cantabria: [[-7.0, 42.95], [-5.6, 43.0], [-4.6, 43.1], [-3.4, 43.05]],
  iberian: [[-3.1, 42.0], [-2.0, 41.75], [-1.6, 41.0], [-1.4, 40.3], [-1.1, 39.9]],
  morena: [[-6.4, 38.0], [-5.2, 38.35], [-3.8, 38.4], [-2.7, 38.35]],
  jura: [[6.0, 46.2], [6.7, 46.85], [7.4, 47.3]],
  vosges: [[6.95, 47.85], [7.1, 48.3], [7.35, 48.9]],
  cevennes: [[2.9, 43.55], [3.6, 44.2], [4.1, 44.7], [4.6, 45.4]],
  himalaya: [[72.5, 36.1], [74.5, 35.4], [77.0, 34.0], [79.5, 31.9], [82.5, 29.6], [85.5, 28.4], [88.2, 27.8], [92.0, 27.9], [95.0, 29.3]],
  hindukush: [[66.8, 34.6], [69.0, 35.4], [71.0, 36.2], [73.4, 36.9]],
  tianshan: [[70.8, 41.9], [74.5, 41.9], [78.0, 42.0], [81.5, 42.6], [85.5, 43.3], [89.0, 43.6]],
  qinling: [[104.5, 34.1], [107.0, 33.95], [109.8, 34.0], [112.0, 33.7]],
  westernghats: [[73.7, 19.9], [73.8, 17.6], [74.8, 14.2], [76.3, 11.2], [77.2, 9.4]],
};

const W = 21601;
const buf = readFileSync(join(root, '.cache/earth-work/etopo1.i16'));
const grid = new Int16Array(buf.buffer, buf.byteOffset, buf.byteLength / 2);
const heightAt = (lon, lat) => grid[Math.round((90 - lat) * 60) * W + Math.round((lon + 180) * 60)];
const STEP = 1 / 30; // degrees between the squares a path goes by

/** the way from one anchor to the next along the high ground; at: where the way so far has got to */
function along(from, to, at) {
  const pad = 0.55;
  const x0 = Math.min(from[0], to[0]) - pad;
  const y1 = Math.max(from[1], to[1]) + pad;
  const w = Math.round((Math.max(from[0], to[0]) + pad - x0) / STEP) + 1;
  const h = Math.round((y1 - Math.min(from[1], to[1]) + pad) / STEP) + 1;
  const height = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) height[j * w + i] = heightAt(x0 + i * STEP, y1 - j * STEP);

  // a square is judged against the country round about: ground that stands above it is cheap to walk
  const R = 9;
  const cost = new Float32Array(w * h);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      let sum = 0;
      let squares = 0;
      let n = 0;
      for (let dj = -R; dj <= R; dj += 3) {
        for (let di = -R; di <= R; di += 3) {
          if (j + dj < 0 || i + di < 0 || j + dj >= h || i + di >= w) continue;
          const v = height[(j + dj) * w + i + di];
          sum += v;
          squares += v * v;
          n++;
        }
      }
      const mean = sum / n;
      const spread = Math.sqrt(Math.max(1, squares / n - mean * mean));
      cost[j * w + i] = Math.exp((-1.5 * (height[j * w + i] - mean)) / Math.max(spread, 60)) + 0.08;
    }
  }

  const square = (p) => Math.max(0, Math.min(h - 1, Math.round((y1 - p[1]) / STEP))) * w + Math.max(0, Math.min(w - 1, Math.round((p[0] - x0) / STEP)));
  // the crest nearest an anchor, which was put down by eye
  const crestBy = (p) => {
    const c = square(p);
    let best = c;
    let least = Infinity;
    for (let dj = -5; dj <= 5; dj++) {
      for (let di = -5; di <= 5; di++) {
        const j = Math.floor(c / w) + dj;
        const i = (c % w) + di;
        if (j < 0 || i < 0 || j >= h || i >= w) continue;
        const v = Math.hypot(dj, di) * 25 - height[j * w + i];
        if (v < least) [least, best] = [v, j * w + i];
      }
    }
    return best;
  };

  // dijkstra, with the squares still to visit kept in order by a binary heap
  const start = at ? square(at) : crestBy(from);
  const goal = crestBy(to);
  const cos = Math.cos((((from[1] + to[1]) / 2) * Math.PI) / 180);
  const dist = new Float64Array(w * h).fill(Infinity);
  const prev = new Int32Array(w * h).fill(-1);
  dist[start] = 0;
  const heap = [[0, start]];
  const swap = (a, b) => ([heap[a], heap[b]] = [heap[b], heap[a]]);
  const push = (v) => {
    heap.push(v);
    for (let i = heap.length - 1; i && heap[(i - 1) >> 1][0] > heap[i][0]; i = (i - 1) >> 1) swap(i, (i - 1) >> 1);
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ; ) {
        let m = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c;
        if (m === i) break;
        swap(m, i);
        i = m;
      }
    }
    return top;
  };
  while (heap.length) {
    const [d, u] = pop();
    if (d > dist[u]) continue;
    if (u === goal) break;
    const j = Math.floor(u / w);
    const i = u % w;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        if ((!dj && !di) || j + dj < 0 || i + di < 0 || j + dj >= h || i + di >= w) continue;
        const v = (j + dj) * w + i + di;
        const nd = d + (Math.hypot(dj, di * cos) * (cost[u] + cost[v])) / 2;
        if (nd < dist[v]) {
          dist[v] = nd;
          prev[v] = u;
          push([nd, v]);
        }
      }
    }
  }
  const path = [];
  for (let u = goal; u >= 0; u = prev[u]) path.push([x0 + (u % w) * STEP, y1 - Math.floor(u / w) * STEP]);
  return path.reverse();
}

/** douglas-peucker */
function thin(pts, tol) {
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const dx = pts[b][0] - pts[a][0];
    const dy = pts[b][1] - pts[a][1];
    let far = tol;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const px = pts[i][0] - pts[a][0];
      const py = pts[i][1] - pts[a][1];
      const t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1e-9)));
      const d = Math.hypot(px - t * dx, py - t * dy);
      if (d > far) [far, at] = [d, i];
    }
    if (at > 0) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

const crests = {};
for (const [name, anchors] of Object.entries(RANGES)) {
  let line = [];
  for (let i = 1; i < anchors.length; i++) {
    line.push(...along(anchors[i - 1], anchors[i], line[line.length - 1]).slice(line.length ? 1 : 0));
  }
  // the grid's stairs, smoothed out of it twice over
  for (let pass = 0; pass < 2; pass++) {
    line = line.map((p, i) => (i === 0 || i === line.length - 1 ? p : [0, 1].map((k) => (line[i - 1][k] + 2 * p[k] + line[i + 1][k]) / 4)));
  }
  crests[name] = thin(line, 0.012).map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)]);
}
mkdirSync(dirname(outFile), { recursive: true });
const note = 'crest lines of the ranges that parted powers, along the high ground of NOAA ETOPO1 (scripts/build-crests.mjs). scripts/lib/bend.mjs draws borders to them';
writeFileSync(outFile, JSON.stringify({ note, crests }).replace(/"([a-z]+)":\[\[/g, '\n"$1":[[') + '\n');
console.log(`${Object.keys(crests).length} ranges, ${Object.values(crests).reduce((n, l) => n + l.length, 0)} points`);
