import REGIONS from '../../../data/regions.json';
import type { KitArt, Pen } from '../types';

/**
 * drawings for Diocletian's story, told on an architect's sheets: the empire surveyed province by
 * province (the app's own map, regions.json) and then redrawn, cut in four, its provinces halved
 * and gathered into dioceses; the boar a Druid woman told him to kill; his palace by the sea at
 * Split, in elevation and in plan, a camp laid out in four quarters; and an old man's hands round a
 * cabbage. every one drawn as a sheet is drawn: hidden or proposed lines dashed, sizes ticked off.
 */

const still = { still: 1 } as const;
const TAU = Math.PI * 2;

type Pt = readonly [number, number];

function poly(pts: readonly Pt[], close = true, p = new Path2D()): Path2D {
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  if (close) p.closePath();
  return p;
}

function seg(p: Path2D, x0: number, y0: number, x1: number, y1: number): Path2D {
  p.moveTo(x0, y0);
  p.lineTo(x1, y1);
  return p;
}

function circle(x: number, y: number, r: number, p = new Path2D()): Path2D {
  p.moveTo(x + r, y);
  p.arc(x, y, r, 0, TAU);
  p.closePath();
  return p;
}

function rect(x: number, y: number, w: number, h: number, p = new Path2D()): Path2D {
  p.rect(x, y, w, h);
  return p;
}

/** a polyline cut into dashes, as a draughtsman draws what is proposed or hidden */
function dashed(pts: readonly Pt[], dash: number, gap: number, p = new Path2D()): Path2D {
  let on = true;
  let left = dash;
  for (let i = 1; i < pts.length; i++) {
    let [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    let len = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / (len || 1);
    const uy = (y1 - y0) / (len || 1);
    while (len > 1e-9) {
      const step = Math.min(left, len);
      const nx = x0 + ux * step;
      const ny = y0 + uy * step;
      if (on) {
        p.moveTo(x0, y0);
        p.lineTo(nx, ny);
      }
      x0 = nx;
      y0 = ny;
      len -= step;
      left -= step;
      if (left <= 1e-6) {
        on = !on;
        left = on ? dash : gap;
      }
    }
  }
  return p;
}

/** fill with the sheet's own paper and no outline: hides what is under it in a line paint */
function blank(pen: Pen, path: Path2D): void {
  if (!pen.paint.paper) return;
  pen.ctx.save();
  pen.ctx.fillStyle = pen.paint.paper;
  pen.ctx.fill(path);
  pen.ctx.restore();
}

/** a stroke of a given width in units, in ink, outside pen.line's thinning */
function heavy(pen: Pen, path: Path2D, w: number, alpha = 1): void {
  pen.ctx.save();
  pen.ctx.globalAlpha *= alpha;
  pen.ctx.strokeStyle = pen.paint.mode === 'silhouette' ? pen.paint.body : pen.paint.ink;
  pen.ctx.lineWidth = w;
  pen.ctx.lineJoin = 'round';
  pen.ctx.lineCap = 'round';
  pen.ctx.stroke(path);
  pen.ctx.restore();
}

/** a small cross with a gap at its heart, where a compass was set */
function centreMark(pen: Pen, x: number, y: number, s = 2.2): void {
  const p = new Path2D();
  seg(p, x - s, y, x - s * 0.3, y);
  seg(p, x + s * 0.3, y, x + s, y);
  seg(p, x, y - s, x, y - s * 0.3);
  seg(p, x, y + s * 0.3, x, y + s);
  pen.line(p, { w: 0.3, alpha: 0.8 });
}

/* ------------------------------------------------------------------ the empire surveyed */

// the dioceses of the Verona List, about 314, as the app's regions fall into them. regions left out
// lie beyond the frontier in 293 (Dacia and the Agri Decumates were given up in the crisis)
const DIOCESE: Readonly<Record<string, string>> = {
  'britannia-north': 'britanniae',
  'britannia-south': 'britanniae',
  'gallia-belgica': 'galliae',
  'germania-inferior': 'galliae',
  'germania-superior': 'galliae',
  'gallia-lugdunensis': 'galliae',
  'gallia-narbonensis': 'viennensis',
  'gallia-aquitania': 'viennensis',
  'hispania-tarraconensis': 'hispaniae',
  'hispania-interior': 'hispaniae',
  'asturia-gallaecia': 'hispaniae',
  'hispania-baetica': 'hispaniae',
  lusitania: 'hispaniae',
  baleares: 'hispaniae',
  'mauretania-tingitana': 'hispaniae',
  'mauretania-caesariensis': 'africa',
  numidia: 'africa',
  'africa-proconsularis': 'africa',
  'magna-graecia': 'italia',
  liguria: 'italia',
  umbria: 'italia',
  picenum: 'italia',
  latium: 'italia',
  campania: 'italia',
  samnium: 'italia',
  apulia: 'italia',
  'lucania-bruttium': 'italia',
  etruria: 'italia',
  venetia: 'italia',
  cisalpina: 'italia',
  sicilia: 'italia',
  'sardinia-corsica': 'italia',
  raetia: 'italia',
  noricum: 'pannoniae',
  pannonia: 'pannoniae',
  dalmatia: 'pannoniae',
  'illyricum-north': 'pannoniae',
  moesia: 'moesiae',
  macedonia: 'moesiae',
  achaea: 'moesiae',
  epirus: 'moesiae',
  creta: 'moesiae',
  thracia: 'thracia',
  asia: 'asiana',
  'lycia-pamphylia': 'asiana',
  'rhodes-aegean': 'asiana',
  'bithynia-pontus': 'pontica',
  galatia: 'pontica',
  cappadocia: 'pontica',
  cilicia: 'oriens',
  syria: 'oriens',
  commagene: 'oriens',
  judaea: 'oriens',
  'arabia-petraea': 'oriens',
  osroene: 'oriens',
  // Galerius's peace of 298 left Rome the north and the Khabur; Babylonia was never his
  'mesopotamia-north': 'oriens',
  'middle-euphrates': 'oriens',
  cyprus: 'oriens',
  aegyptus: 'oriens',
  cyrenaica: 'oriens',
};

// how each diocese is hatched on the redrawn survey: 1 one way, -1 the other, 0 left plain
const HATCH: Readonly<Record<string, number>> = {
  britanniae: 1,
  galliae: 0,
  viennensis: -1,
  hispaniae: 1,
  africa: -1,
  italia: 1,
  pannoniae: -1,
  moesiae: 0,
  thracia: 1,
  asiana: 0,
  pontica: -1,
  oriens: 1,
};

// Italy before him was no province: it paid no land tax and had no governor
const ITALY = new Set(['magna-graecia', 'liguria', 'umbria', 'picenum', 'latium', 'campania', 'samnium', 'apulia', 'lucania-bruttium', 'etruria', 'venetia', 'cisalpina']);

// the frame of the survey: lon and lat, drawn on a plate carree squeezed by the cosine at 40 north
const LON0 = -11;
const LON1 = 45;
const LAT0 = 24;
const LAT1 = 57;
const KX = Math.cos((40 * Math.PI) / 180);
const MAP_H = 100;
const SC = MAP_H / (LAT1 - LAT0);
const MAP_W = (LON1 - LON0) * KX * SC;
const MAP_ASPECT = MAP_W / MAP_H;

/** a place on the survey, lon and lat to units */
function mapAt(lon: number, lat: number): Pt {
  return [(lon - LON0) * KX * SC, (LAT1 - lat) * SC];
}

type Ring = readonly (readonly number[])[];
interface Region {
  readonly id: string;
  readonly rings: readonly Ring[];
}

const REGION_LIST: readonly Region[] = (REGIONS as { features: readonly { id: string; geometry: { type: string; coordinates: unknown } }[] }).features.map((f) => {
  const g = f.geometry;
  const polys = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates) as readonly (readonly Ring[])[];
  // the outer ring of each part; the survey has no lakes
  return { id: f.id, rings: polys.map((p) => p[0]) };
});

function regionPath(r: Region, p = new Path2D()): Path2D {
  for (const ring of r.rings) poly(ring.map(([lon, lat]) => mapAt(lon, lat)), true, p);
  return p;
}

/** a region's middle by its outline's points and its extent, for the cut lines through it */
function extentOf(r: Region): { cx: number; cy: number; w: number; h: number; n: number } {
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  let sx = 0;
  let sy = 0;
  let n = 0;
  // the biggest part only: an island off a coast would drag the middle into the sea
  let best: Ring = r.rings[0];
  for (const ring of r.rings) if (ring.length > best.length) best = ring;
  for (const [lon, lat] of best) {
    const [x, y] = mapAt(lon, lat);
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
    sx += x;
    sy += y;
    n++;
  }
  return { cx: sx / n, cy: sy / n, w: x1 - x0, h: y1 - y0, n };
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

/** the new boundaries cut across a province: one through its middle, two across a big one */
function cutsOf(r: Region): Path2D {
  const e = extentOf(r);
  const p = new Path2D();
  const big = e.w * e.h > 260;
  const along = e.w >= e.h;
  // across the long way, a little off square, as a boundary follows a river or a ridge
  const tilt = (hash(r.id) - 0.5) * 0.7;
  const n = big ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const f = n === 1 ? 0 : i === 0 ? -0.2 : 0.2;
    const cx = e.cx + (along ? e.w * f : 0);
    const cy = e.cy + (along ? 0 : e.h * f);
    const L = Math.max(e.w, e.h) * 1.5 + 4;
    const dx = along ? Math.sin(tilt) : Math.cos(tilt);
    const dy = along ? Math.cos(tilt) : Math.sin(tilt);
    dashed([[cx - dx * L, cy - dy * L], [cx + dx * L, cy + dy * L]], 1.1, 0.7, p);
  }
  return p;
}

function drawSurvey(pen: Pen, layer: string): void {
  const roman = REGION_LIST.filter((r) => DIOCESE[r.id]);
  const beyond = REGION_LIST.filter((r) => !DIOCESE[r.id]);
  const { ctx } = pen;
  ctx.save();
  // the survey's frame: the sheet's margin, clipped to it
  const frame = rect(0, 0, MAP_W, MAP_H);
  ctx.clip(frame);
  // a graticule every five degrees, faint
  const grat = new Path2D();
  for (let lon = -10; lon <= LON1; lon += 5) {
    const [x] = mapAt(lon, 0);
    seg(grat, x, 0, x, MAP_H);
  }
  for (let lat = 25; lat <= LAT1; lat += 5) {
    const [, y] = mapAt(0, lat);
    seg(grat, 0, y, MAP_W, y);
  }
  pen.line(grat, { w: 0.18, alpha: 0.35 });
  // the lands beyond the frontier, their outlines dashed and faint
  for (const r of beyond) {
    const path = regionPath(r);
    blank(pen, path);
    pen.line(path, { w: 0.25, alpha: 0.35 });
  }
  if (layer === 'dioceses') {
    // a diocese's outline is a broad stroke round each of its provinces, whose own paper then
    // covers the inner half: what is left is the edge of the whole, half on either side
    const groups = new Map<string, Region[]>();
    for (const r of roman) groups.set(DIOCESE[r.id], [...(groups.get(DIOCESE[r.id]) ?? []), r]);
    for (const [d, rs] of groups) {
      const p = new Path2D();
      for (const r of rs) regionPath(r, p);
      heavy(pen, p, 1.6);
      blank(pen, p);
      // each diocese hatched one of three ways, as a planner tells zones apart; no two that
      // share a border alike
      const way = HATCH[d] ?? 0;
      if (way) {
        const h = new Path2D();
        for (let x = -MAP_H; x < MAP_W + MAP_H; x += 2.1) seg(h, x, 0, x + way * MAP_H, MAP_H);
        ctx.save();
        ctx.clip(p);
        pen.line(h, { w: 0.22, alpha: 0.42 });
        ctx.restore();
      }
    }
  } else {
    for (const r of roman) blank(pen, regionPath(r));
  }
  // the provinces, Italy one land until he makes it provinces like the rest
  const italy = new Path2D();
  for (const r of roman) {
    if (ITALY.has(r.id) && layer === 'old') {
      regionPath(r, italy);
      continue;
    }
    pen.line(regionPath(r), { w: 0.45 });
  }
  if (layer === 'old') {
    heavy(pen, italy, 0.9);
    blank(pen, italy);
  }
  if (layer !== 'old') {
    // the new lines: each province cut, clipped to its own outline
    for (const r of roman) {
      if (ITALY.has(r.id)) continue;
      const path = regionPath(r);
      ctx.save();
      ctx.clip(path);
      pen.line(cutsOf(r), { w: 0.35, alpha: 0.9 });
      ctx.restore();
    }
  }
  ctx.restore();
  // the survey's border, ruled twice, and a north point in the empty north-east
  pen.line(frame, { w: 0.6 });
  const [nx, ny] = mapAt(41.5, 54.4);
  const north = poly([[nx, ny - 4.2], [nx + 1.4, ny + 1], [nx, ny - 0.2], [nx - 1.4, ny + 1]]);
  pen.line(north, { w: 0.35 });
  pen.line(seg(new Path2D(), nx, ny - 6, nx, ny - 4.6), { w: 0.3 });
}

/** the two lines of 286 and 293 across the survey, and the four quarters' centres */
function drawQuarters(pen: Pen, part: string): void {
  const [vx] = mapAt(18.5, 0);
  // the line of 293 steps where the quarters part: the Pyrenees, then the Alps, so Milan (Maximian's)
  // falls south of it and Gaul north; past the line of 286 it drops to keep Sirmium (Galerius's) north
  const [, yPyr] = mapAt(0, 43.2);
  const [, yAlps] = mapAt(0, 46);
  const [, yEast] = mapAt(0, 43.5);
  const [xAlps] = mapAt(6.6, 0);
  const p = new Path2D();
  if (part !== 'h') {
    dashed([[vx, 1], [vx, MAP_H - 1]], 3.2, 1.2, p);
    // the long and short dashes of a centre line
    for (let y = 3.6; y < MAP_H - 2; y += 4.4) seg(p, vx, y, vx, y + 0.5);
  }
  if (part !== 'v') {
    const steps: Pt[] = [[1, yPyr], [xAlps, yPyr], [xAlps, yAlps], [vx, yAlps], [vx, yEast], [MAP_W - 1, yEast]];
    dashed(steps, 3.2, 1.2, p);
    for (let i = 1; i < steps.length; i++) {
      const [x0, y0] = steps[i - 1];
      const [x1, y1] = steps[i];
      if (y0 !== y1) continue;
      for (let x = Math.min(x0, x1) + 3.6; x < Math.max(x0, x1) - 2; x += 4.4) seg(p, x, y0, x + 0.5, y0);
    }
  }
  pen.line(p, { w: 0.55 });
  if (part === 'both') centreMark(pen, vx, (yAlps + yEast) / 2, 3.4);
}

const survey: KitArt = {
  id: 'diocletian-map',
  kind: 'prop',
  h: 10,
  aspect: MAP_ASPECT,
  anchor: [0.5, 1],
  poses: still,
  options: { layer: ['old', 'new', 'dioceses', 'quarters'], part: ['both', 'v', 'h'] },
  about:
    "the empire surveyed on a sheet, Britain to Egypt, from the app's own map: the provinces as he found them, Italy still one land (old); every province cut in two, or three if large, and Italy made provinces too (new); the same gathered into twelve dioceses by broad lines (dioceses); or only the two dashed centre lines that cut the survey in four, the line of 286 (v), of 293 (h) or both (quarters)",
  draw(pen, o) {
    const layer = String(o.v.layer ?? 'old');
    if (layer === 'quarters') drawQuarters(pen, String(o.v.part ?? 'both'));
    else drawSurvey(pen, layer);
  },
};

/* ------------------------------------------------------------------ the boar */

const boar: KitArt = {
  id: 'diocletian-boar',
  kind: 'animal',
  h: 1.05,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { stand: 1, run: 4 },
  about: "a wild boar, aper in Latin: the high bristled back, the long snout and its tusks, short legs; stands, or runs flat out",
  draw(pen, o) {
    const run = o.pose === 'run';
    const ph = (o.frame / Math.max(1, o.frames)) * TAU;
    const lift = run ? Math.sin(ph) * 2.2 : 0;
    const Y = (y: number) => y - lift;
    // the legs first, the far pair behind the body
    const leg = (x: number, y: number, a: number, far: boolean) => {
      const len = 25;
      const kx = x + Math.sin(a) * len * 0.5;
      const ky = y + Math.cos(a) * len * 0.5;
      const fx = kx + Math.sin(a * 0.4) * len * 0.5;
      const fy = Math.min(97, ky + Math.cos(a * 0.4) * len * 0.5);
      const l = new Path2D();
      l.moveTo(x - 3.2, y);
      l.lineTo(kx - 2, ky);
      l.lineTo(fx - 1.6, fy - 2);
      l.lineTo(fx + 2.4, fy);
      l.lineTo(fx + 1.2, fy - 2.6);
      l.lineTo(kx + 1.8, ky);
      l.lineTo(x + 3.4, y);
      l.closePath();
      pen.part(l, far ? 'beast2' : 'beast');
    };
    const sw = (k: number) => (run ? Math.sin(ph + k) * 0.75 : 0);
    leg(42, Y(66), sw(Math.PI) + 0.08, true);
    leg(94, Y(72), sw(0) - 0.05, true);
    // the body: massive at the shoulder, falling away to a narrow rump
    const body = new Path2D();
    body.moveTo(24, Y(56));
    body.bezierCurveTo(24, Y(46), 32, Y(40), 46, Y(38));
    body.bezierCurveTo(60, Y(35), 68, Y(22), 82, Y(18));
    body.bezierCurveTo(94, Y(16), 104, Y(26), 110, Y(36));
    body.bezierCurveTo(118, Y(46), 128, Y(55), 137, Y(60));
    // the snout's flat disc
    body.lineTo(139, Y(67));
    body.bezierCurveTo(132, Y(70), 124, Y(70), 116, Y(71));
    body.bezierCurveTo(110, Y(73), 106, Y(79), 98, Y(81));
    body.bezierCurveTo(84, Y(83), 66, Y(78), 50, Y(74));
    body.bezierCurveTo(38, Y(72), 28, Y(68), 24, Y(56));
    body.closePath();
    pen.part(body, 'beast');
    leg(50, Y(68), sw(0), false);
    leg(101, Y(74), sw(Math.PI) - 0.05, false);
    // the crest of bristles along the spine, longest over the shoulders
    const bristle = new Path2D();
    for (let i = 0; i < 26; i++) {
      const u = i / 25;
      const x = 34 + u * 72;
      // the back line as drawn above, near enough
      const y = x < 82 ? 38 - ((x - 34) / 48) ** 1.4 * 20 : 18 + ((x - 82) / 24) ** 1.3 * 14;
      const long = 2.2 + Math.sin(Math.min(1, u * 1.4) * Math.PI) * 3.2;
      seg(bristle, x, Y(y + 0.8), x - 1.6 - u, Y(y - long));
    }
    pen.line(bristle, { w: 0.55 });
    // the coat: short strokes laid back along the flank, a fringe on the belly and the jowl
    const coat = new Path2D();
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 9 - r; i++) {
        const x = 46 + i * 7 + r * 5 + (r % 2) * 3;
        const y = 44 + r * 8 - (x > 80 ? (x - 80) * 0.25 : 0);
        seg(coat, x, Y(y), x - 3.2, Y(y + 1.6));
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = 50 + i * 3.6;
      const y = i < 12 ? 75 + i * 0.5 : 81;
      seg(coat, x, Y(y), x - 1, Y(y + 2.6));
    }
    pen.line(coat, { w: 0.32, alpha: 0.7 });
    // ear, eye, the snout's rings and the tusks curling up
    const ear = poly([[96, Y(27)], [101, Y(16)], [104, Y(30)]]);
    pen.part(ear, 'beast2');
    pen.part(circle(116, Y(46), 1.3), 'dark');
    const snout = new Path2D();
    snout.moveTo(136, Y(61));
    snout.bezierCurveTo(139, Y(62), 140, Y(65), 138, Y(67));
    seg(snout, 125, Y(54), 124, Y(62));
    pen.line(snout, { w: 0.4 });
    const tusk = new Path2D();
    tusk.moveTo(124, Y(68));
    tusk.bezierCurveTo(127, Y(66), 128, Y(61), 125, Y(57));
    tusk.bezierCurveTo(124, Y(61), 123, Y(65), 120, Y(68));
    tusk.closePath();
    pen.part(tusk, 'pale');
    // the tail with its tuft
    const tail = new Path2D();
    tail.moveTo(25, Y(50));
    tail.bezierCurveTo(18, Y(52), 17, Y(58), 15, Y(62));
    pen.line(tail, { w: 0.8 });
    const tuft = new Path2D();
    for (const a of [-0.5, 0, 0.5]) seg(tuft, 15, Y(62), 15 + Math.sin(a) * 3, Y(66));
    pen.line(tuft, { w: 0.4 });
  },
};

/* ------------------------------------------------------------------ the palace at Split */

/**
 * the palace's plan, north up: a walled rectangle some 215 metres long and 180 wide, with square
 * towers at the corners and along the walls, octagonal towers at the three land gates, the sea
 * front on the south. two streets cross it, as in an army camp, and cut it in four: soldiers and servants in the
 * northern two, in the southern two his mausoleum and a temple either side of the colonnaded
 * court, and his rooms along the sea. with town, the houses that filled it after Salona fell
 */
const plan: KitArt = {
  id: 'diocletian-plan',
  kind: 'building',
  h: 24,
  aspect: 1.12,
  anchor: [0.5, 0.5],
  poses: still,
  options: { town: [false, true] },
  about:
    'his palace at Split in plan, as an architect draws it: the walled rectangle, towers, the three land gates and the sea gate, the two streets crossing it in four quarters, the mausoleum and the temple either side of the court, his rooms along the sea; with town, the medieval houses that filled it',
  draw(pen, o) {
    // the whole plan drawn a little smaller and lower in its box, so its north towers stand clear
    // of the sheet's top border rather than touching it
    pen.ctx.save();
    pen.ctx.translate(56, 54);
    pen.ctx.scale(0.86, 0.86);
    pen.ctx.translate(-56, -54);
    drawPlan(pen, o);
    pen.ctx.restore();
  },
};

function drawPlan(pen: Pen, o: { readonly v: Readonly<Record<string, string | number | boolean>> }): void {
  {
    const town = o.v.town === true;
    // the rectangle: its east wall 215 m, the north 175 and the south 182, so the long side runs
    // north to south, upright on the sheet. 1 unit is about 2.4 m
    const x0 = 18.5;
    const x1 = 93.5;
    const y0 = 5;
    const y1 = 95;
    const mx = (x0 + x1) / 2;
    const my = y0 + (y1 - y0) * 0.44;
    const wall = 2.2;
    const outer = rect(x0, y0, x1 - x0, y1 - y0);
    const inner = rect(x0 + wall, y0 + wall, x1 - x0 - wall * 2, y1 - y0 - wall * 2);
    // the wall itself, hatched as a cut wall is
    const cutWall = new Path2D();
    cutWall.addPath(outer);
    cutWall.addPath(inner);
    pen.ctx.save();
    pen.part(outer, 'stone');
    blank(pen, inner);
    pen.line(inner, { w: 0.6 });
    const hatch = new Path2D();
    for (let x = x0 - 100; x < x1 + 100; x += 1.4) seg(hatch, x, y1, x + 100, y1 - 100);
    pen.ctx.clip(cutWall, 'evenodd');
    pen.line(hatch, { w: 0.22, alpha: 0.8 });
    pen.ctx.restore();
    // the towers: square at the corners and along the walls, octagons by the land gates
    const towers = new Path2D();
    const sq = (x: number, y: number, s = 6.4) => rect(x - s / 2, y - s / 2, s, s, towers);
    for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]] as const) sq(x, y, 8);
    for (const f of [0.25, 0.75]) {
      sq(x0 + (x1 - x0) * f, y0, 5.6);
      sq(x0, y0 + (y1 - y0) * 0.3 + (f - 0.25) * 0, 5.6);
      sq(x1, y0 + (y1 - y0) * 0.3, 5.6);
    }
    sq(x0, y0 + (y1 - y0) * 0.68, 5.6);
    sq(x1, y0 + (y1 - y0) * 0.68, 5.6);
    pen.part(towers, 'stone');
    const oct = (x: number, y: number, r: number) => {
      const pts: Pt[] = Array.from({ length: 8 }, (_, i) => [x + Math.cos((i + 0.5) * (TAU / 8)) * r, y + Math.sin((i + 0.5) * (TAU / 8)) * r] as const);
      return poly(pts);
    };
    const gates = new Path2D();
    for (const d of [-3.6, 3.6]) {
      gates.addPath(oct(mx + d, y0, 2.6));
      gates.addPath(oct(x0, my + d, 2.6));
      gates.addPath(oct(x1, my + d, 2.6));
    }
    pen.part(gates, 'stone');
    // the two streets, colonnaded, crossing where the camp's would: dashed lines of columns
    const streets = new Path2D();
    const cols = new Path2D();
    const cw = 3.4;
    for (const s of [-cw, cw]) {
      seg(streets, mx + s, y0 + wall, mx + s, my - cw);
      seg(streets, x0 + wall, my + s, x1 - wall, my + s);
    }
    for (let y = y0 + 4; y < my - cw; y += 3) for (const s of [-cw + 0.8, cw - 0.8]) circle(mx + s, y, 0.45, cols);
    for (let x = x0 + 4; x < x1 - 3; x += 3) for (const s of [-cw + 0.8, cw - 0.8]) if (Math.abs(x - mx) > cw + 1) circle(x, my + s, 0.45, cols);
    pen.line(streets, { w: 0.5 });
    pen.part(cols, 'stone');
    // south of the crossing: the colonnaded court, the mausoleum to the east, the temple to the west
    const court = rect(mx - cw, my + cw, cw * 2, 16);
    pen.line(court, { w: 0.45 });
    const cc = new Path2D();
    for (let y = my + cw + 2; y < my + cw + 15; y += 2.6) for (const s of [-cw + 0.7, cw - 0.7]) circle(mx + s, y, 0.5, cc);
    pen.part(cc, 'stone');
    const mausoleum = oct(mx + 16, my + 13, 7.4);
    pen.part(mausoleum, 'marble');
    pen.line(circle(mx + 16, my + 13, 4.6), { w: 0.45 });
    pen.line(oct(mx + 16, my + 13, 9.6), { w: 0.3, alpha: 0.7 });
    const temple = rect(mx - 22, my + 8, 8, 13);
    pen.part(temple, 'marble');
    pen.line(rect(mx - 20.6, my + 10.6, 5.2, 8.6), { w: 0.35 });
    pen.line(circle(mx - 18, my + 6, 2.6), { w: 0.3, alpha: 0.7 });
    // his rooms along the sea: halls and the long gallery over the water
    const rooms = new Path2D();
    for (let x = x0 + wall; x < x1 - wall - 1; x += 8.4) rect(x, y1 - 14, 8.4, 11.8, rooms);
    rect(mx - 6, y1 - 20, 12, 17.8, rooms);
    pen.line(rooms, { w: 0.4 });
    const gallery = new Path2D();
    for (let x = x0 + 4; x < x1 - 3; x += 1.9) circle(x, y1 - wall - 0.9, 0.32, gallery);
    pen.part(gallery, 'stone');
    // the quarters' centres, where the streets were set out
    centreMark(pen, mx, my, 3);
    if (!town) {
      // the northern quarters: barracks and stores, drawn as ranges of rooms
      const ranges = new Path2D();
      for (const side of [-1, 1]) {
        const xa = side < 0 ? x0 + wall + 2 : mx + cw + 2;
        const xb = side < 0 ? mx - cw - 2 : x1 - wall - 2;
        for (let y = y0 + wall + 3; y < my - cw - 6; y += 9) {
          rect(xa, y, xb - xa, 6, ranges);
          for (let x = xa + 4; x < xb - 1; x += 4) seg(ranges, x, y, x, y + 6);
        }
      }
      pen.line(ranges, { w: 0.3, alpha: 0.85 });
    } else {
      // the town that grew inside: houses packed into every quarter, streets wandering between
      const houses = new Path2D();
      let s = 7;
      const rnd = () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
      };
      for (let y = y0 + wall + 1.5; y < y1 - wall - 2; y += 4.2 + rnd() * 1.4) {
        for (let x = x0 + wall + 1.5; x < x1 - wall - 2; x += 3.4 + rnd() * 2.2) {
          const inStreet = Math.abs(x - mx) < cw + 0.6 || Math.abs(y - my) < cw + 0.6;
          const inBig = Math.hypot(x - mx - 16, y - my - 13) < 10 || (x > mx - 23 && x < mx - 13 && y > my + 6 && y < my + 22);
          if (inStreet || inBig || rnd() < 0.12) continue;
          rect(x, y, 2.6 + rnd() * 1.2, 3.2 + rnd() * 1, houses);
        }
      }
      pen.part(houses, 'wood');
    }
  }
}

/**
 * the sea front: the south wall rising out of the water, plain below with the small sea gate in
 * its middle, and above it the long gallery of arches between half-columns, opening in three
 * loggias, with a square tower at each end
 */
const seafront: KitArt = {
  id: 'diocletian-seafront',
  kind: 'building',
  h: 30,
  aspect: 4.4,
  anchor: [0.5, 1],
  poses: still,
  about: "his palace's front on the sea at Split: the plain wall and the little sea gate, the gallery of arches above with its three loggias, a tower at either end, the water lapping below",
  draw(pen) {
    const W = 440;
    const G = 96;
    const tw = 26;
    const top = 34;
    // the towers
    const towers = new Path2D();
    rect(4, 8, tw, G - 8, towers);
    rect(W - 4 - tw, 8, tw, G - 8, towers);
    pen.part(towers, 'stone');
    const tl = new Path2D();
    for (const x of [4, W - 4 - tw]) {
      for (let y = 16; y < G; y += 6) seg(tl, x, y, x + tw, y);
      rect(x + tw / 2 - 3, 20, 6, 10, tl);
      rect(x + tw / 2 - 3, 50, 6, 10, tl);
    }
    pen.line(tl, { w: 0.3, alpha: 0.7 });
    // the wall between
    const wall = rect(4 + tw, top, W - 8 - tw * 2, G - top);
    pen.part(wall, 'stone');
    const courses = new Path2D();
    for (let y = 66; y < G; y += 4.2) seg(courses, 4 + tw, y, W - 4 - tw, y);
    pen.line(courses, { w: 0.22, alpha: 0.6 });
    // the gallery of arches, the half-columns between, and three loggias taller and wider
    const arches = new Path2D();
    const cols = new Path2D();
    const a0 = 4 + tw + 4;
    const a1 = W - 4 - tw - 4;
    const n = 42;
    const step = (a1 - a0) / n;
    for (let i = 0; i < n; i++) {
      const x = a0 + i * step;
      const loggia = i === 3 || i === 20 || i === 21 || i === 38;
      const w = step * 0.62;
      const yTop = loggia ? top + 6 : top + 11;
      const yBot = top + 28;
      const cx = x + step / 2;
      arches.moveTo(cx - w / 2, yBot);
      arches.lineTo(cx - w / 2, yTop + w / 2);
      arches.arc(cx, yTop + w / 2, w / 2, Math.PI, 0);
      arches.lineTo(cx + w / 2, yBot);
      rect(x - 0.7, top + 8, 1.4, 22, cols);
    }
    pen.part(arches, 'dark');
    pen.part(cols, 'marble');
    const cornice = new Path2D();
    seg(cornice, 4 + tw, top + 4, W - 4 - tw, top + 4);
    seg(cornice, 4 + tw, top + 30, W - 4 - tw, top + 30);
    seg(cornice, 4 + tw, top + 32, W - 4 - tw, top + 32);
    pen.line(cornice, { w: 0.45 });
    // the small sea gate in the middle, where boats came to the door
    const gate = new Path2D();
    gate.moveTo(W / 2 - 5, G);
    gate.lineTo(W / 2 - 5, 80);
    gate.arc(W / 2, 80, 5, Math.PI, 0);
    gate.lineTo(W / 2 + 5, G);
    pen.part(gate, 'dark');
    // the water along the foot
    const water = new Path2D();
    for (let i = 0; i < 3; i++) {
      const y = G + 0.6 + i * 1.4;
      for (let x = 0; x < W; x += 9) {
        water.moveTo(x + i * 3, y);
        water.bezierCurveTo(x + 2 + i * 3, y - 0.8, x + 4 + i * 3, y + 0.8, x + 6 + i * 3, y);
      }
    }
    pen.line(water, { w: 0.3, alpha: 0.8 });
  },
};

/* ------------------------------------------------------------------ the cabbage in his hands */

/**
 * first person in the garden: an old man's two hands round a cabbage just lifted, held below the
 * view, the soil still on the roots
 */
const holdCabbage: KitArt = {
  id: 'diocletian-hold-cabbage',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: still,
  about: "first person in the garden at Split: an old man's hands lifting a cabbage just pulled, its loose outer leaves spread over his fingers, earth on the roots",
  draw(pen) {
    const W = 178;
    const cx = W / 2;
    // high enough that the hands and the clod clear the caption band at the foot of the frame (at
    // 60 the roots still crossed the first caption as it faded in)
    const cy = 56;
    const R = 15;
    // drawn a little larger than the sums below, round the cabbage's heart
    pen.ctx.save();
    pen.ctx.translate(cx, cy);
    pen.ctx.scale(1.12, 1.12);
    pen.ctx.translate(-cx, -cy);
    // the roots and the clod of earth under it
    const clod = new Path2D();
    clod.moveTo(cx - 10, cy + 12);
    clod.bezierCurveTo(cx - 9, cy + 21, cx + 8, cy + 22, cx + 11, cy + 12);
    clod.closePath();
    pen.part(clod, 'earth');
    const roots = new Path2D();
    for (const [dx, l] of [[-6, 6.5], [-2, 9], [2, 8], [6, 6]] as const) {
      roots.moveTo(cx + dx, cy + 19);
      roots.bezierCurveTo(cx + dx - 1.2, cy + 19 + l * 0.4, cx + dx + 1.2, cy + 19 + l * 0.7, cx + dx - 0.4, cy + 19 + l);
    }
    pen.line(roots, { w: 0.45 });
    // the loose outer leaves, broad round lobes crinkled at the edge, each with its rib and veins
    const leaf = (a: number, r: number, wide: number) => {
      const base: Pt = [cx + Math.cos(a) * R * 0.25, cy + 5 + Math.sin(a) * 2];
      const tip: Pt = [cx + Math.cos(a) * r * 1.6, cy + 4 + Math.sin(a) * r * 0.85];
      const mx = (base[0] + tip[0]) / 2;
      const my = (base[1] + tip[1]) / 2;
      const len = Math.hypot(tip[0] - base[0], tip[1] - base[1]);
      const rot = Math.atan2(tip[1] - base[1], tip[0] - base[0]);
      const p = new Path2D();
      p.ellipse(mx, my, len * 0.55, len * wide, rot, 0, TAU);
      pen.part(p, 'plant');
      const edge = new Path2D();
      for (let i = 0; i <= 10; i++) {
        const t = -Math.PI * 0.55 + (i / 10) * Math.PI * 1.1;
        const ex = mx + Math.cos(rot) * Math.cos(t) * len * 0.55 - Math.sin(rot) * Math.sin(t) * len * wide;
        const ey = my + Math.sin(rot) * Math.cos(t) * len * 0.55 + Math.cos(rot) * Math.sin(t) * len * wide;
        edge.moveTo(ex, ey);
        edge.lineTo(ex - (ex - mx) * 0.12, ey - (ey - my) * 0.12);
      }
      pen.line(edge, { w: 0.3, alpha: 0.7 });
      const ribs = new Path2D();
      seg(ribs, base[0], base[1], tip[0] - Math.cos(rot) * len * 0.06, tip[1] - Math.sin(rot) * len * 0.06);
      for (let i = 1; i < 5; i++) {
        const t = i / 5.4;
        const x = base[0] + (tip[0] - base[0]) * t;
        const y = base[1] + (tip[1] - base[1]) * t;
        for (const k of [-1, 1]) seg(ribs, x, y, x + Math.cos(rot + k * 0.75) * len * 0.3 * (1 - t * 0.6), y + Math.sin(rot + k * 0.75) * len * 0.3 * (1 - t * 0.6));
      }
      pen.line(ribs, { w: 0.35, alpha: 0.85 });
    };
    // behind first: the leaves that fall back and away to either side, then the two in front
    for (const a of [Math.PI * 1.12, Math.PI * 1.88, Math.PI * 1.32, Math.PI * 1.68]) leaf(a, 22, 0.36);
    for (const a of [Math.PI * 0.9, Math.PI * 0.1]) leaf(a, 20, 0.34);
    // the tight head, its leaves wrapped round one another
    pen.part(circle(cx, cy, R), 'plant');
    const wrap = new Path2D();
    wrap.moveTo(cx - R * 0.96, cy + R * 0.2);
    wrap.bezierCurveTo(cx - R * 0.7, cy - R * 0.9, cx + R * 0.5, cy - R * 1.0, cx + R * 0.92, cy - R * 0.3);
    wrap.moveTo(cx - R * 0.8, cy + R * 0.55);
    wrap.bezierCurveTo(cx - R * 0.4, cy - R * 0.3, cx + R * 0.4, cy - R * 0.45, cx + R * 0.86, cy + R * 0.42);
    wrap.moveTo(cx - R * 0.2, cy - R * 0.98);
    wrap.bezierCurveTo(cx - R * 0.05, cy - R * 0.5, cx + R * 0.1, cy - R * 0.15, cx + R * 0.05, cy + R * 0.3);
    pen.line(wrap, { w: 0.5 });
    // the veins fanning up from where the stem was
    const veins = new Path2D();
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI / 2 + (i - 2) * 0.42;
      veins.moveTo(cx, cy + R * 0.85);
      veins.quadraticCurveTo(cx + Math.cos(ang) * R * 0.3, cy + R * 0.85 + Math.sin(ang) * R * 0.6, cx + Math.cos(ang) * R * 0.62, cy + R * 0.85 + Math.sin(ang) * R * 1.05);
    }
    pen.line(veins, { w: 0.28, alpha: 0.6 });
    // the hands either side, coming in from the bottom corners: sleeve, palm under the leaves,
    // the thumb over them, four old fingers curled round from below
    for (const side of [-1, 1] as const) {
      const S = (dx: number, dy: number): Pt => [cx + side * dx, cy + dy];
      const sleeve = poly([S(58, 40), S(46, 18), S(34, 20), S(38, 40)]);
      pen.part(sleeve, 'cloth');
      // four fingers curled in under the head from the palm's inner edge, drawn first so the palm
      // covers their roots: a hand, not a mitten
      for (let i = 0; i < 4; i++) {
        const [ax, ay] = S(25 - i * 0.7, 13.6 + i * 2.7);
        const [bx, by] = S(17.4 - i * 0.2, 15.4 + i * 2.5);
        const len = Math.hypot(bx - ax, by - ay);
        const f = new Path2D();
        f.ellipse((ax + bx) / 2, (ay + by) / 2, len / 2 + 0.9, 1.32 - i * 0.05, Math.atan2(by - ay, bx - ax), 0, TAU);
        pen.part(f, 'skin');
        const joint = new Path2D();
        const t = 0.62;
        const jx = ax + (bx - ax) * t;
        const jy = ay + (by - ay) * t;
        joint.moveTo(jx - (by - ay) * 0.16, jy + (bx - ax) * 0.16);
        joint.lineTo(jx + (by - ay) * 0.16, jy - (bx - ax) * 0.16);
        pen.line(joint, { w: 0.28, alpha: 0.7 });
      }
      const hand = new Path2D();
      hand.moveTo(...S(46, 19));
      hand.bezierCurveTo(...S(40, 12), ...S(32, 8), ...S(25, 9));
      hand.bezierCurveTo(...S(20, 10), ...S(18, 15), ...S(21, 19));
      hand.bezierCurveTo(...S(25, 24), ...S(31, 25), ...S(36, 22));
      hand.closePath();
      pen.part(hand, 'skin');
      // the thumb laid over the outer leaves
      const thumb = new Path2D();
      thumb.moveTo(...S(31, 9));
      thumb.bezierCurveTo(...S(28, 3), ...S(23, 0), ...S(19.5, 0.6));
      thumb.bezierCurveTo(...S(17.5, 1.4), ...S(18, 4), ...S(20.5, 5));
      thumb.bezierCurveTo(...S(24, 6.5), ...S(26.5, 9), ...S(27, 11));
      thumb.closePath();
      pen.part(thumb, 'skin');
      const lines = new Path2D();
      // knuckles, the creases of a long life, a vein on the back of the hand
      for (let i = 0; i < 3; i++) {
        const [x, y] = S(22 + i * 0.8, 12 + i * 3);
        lines.moveTo(x, y);
        lines.lineTo(...S(25 + i * 0.8, 12.6 + i * 3));
      }
      lines.moveTo(...S(40, 16));
      lines.bezierCurveTo(...S(36, 14), ...S(33, 17), ...S(29, 15));
      const [nx, ny] = S(19.2, 1.6);
      lines.moveTo(nx, ny);
      lines.lineTo(...S(21, 3.2));
      pen.line(lines, { w: 0.35, alpha: 0.75 });
    }
    pen.ctx.restore();
  },
};

/* ------------------------------------------------------------------ a dimension */

/**
 * an architect's dimension, stood upright beside what it measures: the line, the slashed ticks at
 * its ends and the short extension lines out to the thing, the gap in the middle where a figure
 * would be written. no figure: the joke is that anyone measured a cabbage at all
 */
const measure: KitArt = {
  id: 'diocletian-measure',
  kind: 'prop',
  h: 1,
  aspect: 0.3,
  anchor: [0.5, 1],
  poses: still,
  about: "an architect's dimension line stood upright, ticked at both ends with extension lines, its middle left open for the figure",
  draw(pen) {
    const x = 15;
    const p = new Path2D();
    seg(p, x, 2, x, 44);
    seg(p, x, 56, x, 98);
    for (const y of [2, 98]) {
      seg(p, x - 3.4, y + 3.4, x + 3.4, y - 3.4);
      seg(p, x + 1, y, x - 13, y);
    }
    pen.line(p, { w: 1.3 });
    const gap = new Path2D();
    gap.ellipse(x, 50, 3.4, 4.6, 0, 0, TAU);
    pen.line(gap, { w: 0.5, alpha: 0.7 });
  },
};

/* ------------------------------------------------------------------ the inn's counter */

/**
 * a wine bar's counter, as the inns of Pompeii have them: masonry faced with odd pieces of marble,
 * a slab on top with the mouths of the great jars sunk into it, a jug and two cups standing by
 */
const counter: KitArt = {
  id: 'diocletian-counter',
  kind: 'prop',
  h: 1.15,
  aspect: 2.2,
  anchor: [0.5, 1],
  poses: still,
  about: "an inn's counter in elevation, as at Pompeii: masonry faced with scraps of marble, the top slab with three great jars sunk into it, a jug and two cups on it",
  draw(pen) {
    const body = rect(12, 40, 196, 58);
    pen.part(body, 'stone');
    // the facing: irregular scraps of marble, as the bars of Pompeii are faced
    const scraps = new Path2D();
    let x = 14;
    let i = 0;
    while (x < 204) {
      const w = 9 + ((i * 37) % 11);
      const y0 = 44 + ((i * 13) % 7);
      const y1 = 70 + ((i * 29) % 13);
      poly([[x, y0], [Math.min(204, x + w), y0 + ((i * 7) % 5) - 2], [Math.min(204, x + w - 1), y1], [x + 1, y1 + ((i * 11) % 6) - 3]], true, scraps);
      x += w + 2.5;
      i++;
    }
    pen.line(scraps, { w: 0.35, alpha: 0.65 });
    const plinth = new Path2D();
    seg(plinth, 12, 88, 208, 88);
    pen.line(plinth, { w: 0.4, alpha: 0.8 });
    // the top slab and the jars' mouths sunk in it
    const top = rect(6, 33, 208, 7);
    pen.part(top, 'marble');
    for (const cx of [48, 104, 160]) {
      const rim = new Path2D();
      rim.ellipse(cx, 33.5, 17, 3.2, 0, 0, TAU);
      pen.part(rim, 'earth');
      const lip = new Path2D();
      lip.ellipse(cx, 33.5, 13, 2.2, 0, 0, TAU);
      pen.line(lip, { w: 0.35 });
    }
    // a jug and two cups at the far end
    const jug = new Path2D();
    jug.moveTo(186, 33);
    jug.bezierCurveTo(176, 30, 177, 18, 183, 14);
    jug.lineTo(182, 8);
    jug.lineTo(190, 8);
    jug.lineTo(189, 14);
    jug.bezierCurveTo(195, 18, 196, 30, 186, 33);
    jug.closePath();
    pen.part(jug, 'earth');
    const handle = new Path2D();
    handle.moveTo(190, 11);
    handle.bezierCurveTo(198, 11, 198, 22, 192, 24);
    pen.line(handle, { w: 0.7 });
    for (const cx of [200, 208]) {
      const cup = poly([[cx - 3.4, 26], [cx + 3.4, 26], [cx + 2.2, 33], [cx - 2.2, 33]]);
      pen.part(cup, 'earth');
    }
  },
};

/* ------------------------------------------------------------------ the edict's slab */

/**
 * a marble slab set up in a forum to carry a long law: a moulded base, a broad face inside a raised
 * border, a plain cornice. the words are cut into it by the res-gestae effect, so the face is left
 * smooth; a few chips and veins say it is stone
 */
const slab: KitArt = {
  id: 'diocletian-slab',
  kind: 'prop',
  h: 4.6,
  aspect: 1.05,
  anchor: [0.5, 1],
  poses: still,
  about: 'a tall marble slab on a moulded base under a plain cornice, its face smooth inside a raised border, for a law cut in stone',
  draw(pen) {
    const W = 105;
    // the base, stepped
    pen.part(rect(6, 90, W - 12, 8), 'marble');
    pen.part(rect(10, 85, W - 20, 5), 'marble');
    // the slab and its border
    const face = rect(12, 12, W - 24, 73);
    pen.part(face, 'marble');
    pen.line(rect(16, 16, W - 32, 65), { w: 0.55 });
    // the cornice
    pen.part(rect(8, 6, W - 16, 6), 'marble');
    pen.part(rect(11, 3, W - 22, 3), 'marble');
    // veins in the stone and a chipped corner low on the left
    const veins = new Path2D();
    veins.moveTo(20, 70);
    veins.bezierCurveTo(32, 66, 38, 74, 52, 69);
    veins.moveTo(70, 22);
    veins.bezierCurveTo(78, 28, 82, 24, 88, 31);
    pen.line(veins, { w: 0.25, alpha: 0.45 });
    const chip = poly([[12, 79], [17, 85], [12, 85]]);
    blank(pen, chip);
    pen.line(poly([[12, 79], [17, 85]], false), { w: 0.4 });
  },
};

export const ARTS: readonly KitArt[] = [survey, boar, plan, seafront, holdCabbage, measure, counter, slab];
