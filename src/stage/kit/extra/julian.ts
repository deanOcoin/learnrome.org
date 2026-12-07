import type { KitArt, Pen } from '../types';
import { blob, circle, ell, opt, P, poly, rng, seg } from '../world/g';

/**
 * drawings for Julian's story, told on his own written pages: a column of his Greek in a book
 * hand (made of strokes, so no Greek letter is written in this file), the author himself in
 * profile with the philosopher's beard Antioch laughed at, and the soldier's neck chain the army
 * crowned him with at Paris.
 */

/* ------------------------------------------------------------------ the writing */

// a round book hand, one letter in a box a unit high (y down, the line's foot at 1). each is a
// recipe of strokes; the mix is weighted toward the round letters a Greek page is full of
type Glyph = (p: Path2D, x: number, y: number, s: number) => void;

const L = (p: Path2D, pts: readonly number[], x: number, y: number, s: number) => {
  p.moveTo(x + pts[0] * s, y + pts[1] * s);
  for (let i = 2; i < pts.length - 1; i += 2) p.lineTo(x + pts[i] * s, y + pts[i + 1] * s);
};
const ring = (p: Path2D, cx: number, cy: number, rx: number, ry: number) => {
  p.moveTo(cx + rx, cy);
  p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
};
const arcC = (p: Path2D, cx: number, cy: number, r: number) => {
  p.moveTo(cx + r * Math.cos(-0.3 * Math.PI), cy + r * Math.sin(-0.3 * Math.PI));
  p.arc(cx, cy, r, -0.3 * Math.PI, 0.3 * Math.PI, true);
};

const GLYPHS: readonly [Glyph, number][] = [
  // round o
  [(p, x, y, s) => ring(p, x + 0.5 * s, y + 0.52 * s, 0.4 * s, 0.46 * s), 9],
  // the moon-shaped s
  [(p, x, y, s) => arcC(p, x + 0.56 * s, y + 0.52 * s, 0.44 * s), 7],
  // e: the moon with a bar
  [
    (p, x, y, s) => {
      arcC(p, x + 0.56 * s, y + 0.52 * s, 0.44 * s);
      L(p, [0.18, 0.52, 0.62, 0.52], x, y, s);
    },
    9,
  ],
  // i
  [(p, x, y, s) => L(p, [0.5, 0.02, 0.5, 1], x, y, s), 8],
  // n
  [(p, x, y, s) => L(p, [0.14, 1, 0.14, 0.02, 0.86, 1, 0.86, 0.02], x, y, s), 8],
  // a
  [
    (p, x, y, s) => {
      L(p, [0.08, 1, 0.5, 0.02, 0.92, 1], x, y, s);
      L(p, [0.3, 0.64, 0.7, 0.64], x, y, s);
    },
    9,
  ],
  // t
  [
    (p, x, y, s) => {
      L(p, [0.04, 0.04, 0.96, 0.04], x, y, s);
      L(p, [0.5, 0.04, 0.5, 1], x, y, s);
    },
    7,
  ],
  // h
  [
    (p, x, y, s) => {
      L(p, [0.14, 0.02, 0.14, 1], x, y, s);
      L(p, [0.86, 0.02, 0.86, 1], x, y, s);
      L(p, [0.14, 0.5, 0.86, 0.5], x, y, s);
    },
    5,
  ],
  // r, its stem dropping below the line
  [
    (p, x, y, s) => {
      L(p, [0.22, 1.3, 0.22, 0.04], x, y, s);
      p.moveTo(x + 0.22 * s, y + 0.04 * s);
      p.bezierCurveTo(x + 1.0 * s, y + 0.0 * s, x + 0.95 * s, y + 0.58 * s, x + 0.22 * s, y + 0.55 * s);
    },
    5,
  ],
  // m
  [(p, x, y, s) => L(p, [0.06, 1, 0.18, 0.02, 0.5, 0.7, 0.82, 0.02, 0.94, 1], x, y, s), 4],
  // u
  [
    (p, x, y, s) => {
      L(p, [0.06, 0.02, 0.5, 0.5, 0.94, 0.02], x, y, s);
      L(p, [0.5, 0.5, 0.5, 1], x, y, s);
    },
    5,
  ],
  // k
  [
    (p, x, y, s) => {
      L(p, [0.14, 0.02, 0.14, 1], x, y, s);
      L(p, [0.86, 0.02, 0.16, 0.55, 0.86, 1], x, y, s);
    },
    4,
  ],
  // l
  [(p, x, y, s) => L(p, [0.08, 1, 0.5, 0.02, 0.92, 1], x, y, s), 3],
  // d
  [(p, x, y, s) => L(p, [0.08, 1, 0.5, 0.02, 0.92, 1, 0.08, 1], x, y, s), 2],
  // the round w
  [
    (p, x, y, s) => {
      p.moveTo(x + 0.04 * s, y + 0.16 * s);
      p.bezierCurveTo(x + 0.02 * s, y + 0.9 * s, x + 0.44 * s, y + 1.08 * s, x + 0.5 * s, y + 0.46 * s);
      p.bezierCurveTo(x + 0.56 * s, y + 1.08 * s, x + 0.98 * s, y + 0.9 * s, x + 0.96 * s, y + 0.16 * s);
    },
    4,
  ],
  // p
  [
    (p, x, y, s) => {
      L(p, [0.04, 0.04, 0.96, 0.04], x, y, s);
      L(p, [0.2, 0.04, 0.2, 1], x, y, s);
      L(p, [0.8, 0.04, 0.8, 1], x, y, s);
    },
    4,
  ],
  // f, its stem tall
  [
    (p, x, y, s) => {
      ring(p, x + 0.5 * s, y + 0.5 * s, 0.34 * s, 0.3 * s);
      L(p, [0.5, -0.3, 0.5, 1.3], x, y, s);
    },
    1,
  ],
  // th
  [
    (p, x, y, s) => {
      ring(p, x + 0.5 * s, y + 0.52 * s, 0.4 * s, 0.46 * s);
      L(p, [0.16, 0.52, 0.84, 0.52], x, y, s);
    },
    2,
  ],
  // g
  [(p, x, y, s) => L(p, [0.2, 1, 0.2, 0.04, 0.86, 0.04], x, y, s), 2],
  // ch
  [
    (p, x, y, s) => {
      L(p, [0.1, 0.04, 0.9, 1], x, y, s);
      L(p, [0.9, 0.04, 0.1, 1], x, y, s);
    },
    2,
  ],
];
const WEIGHT = GLYPHS.reduce((a, g) => a + g[1], 0);

function pick(r: () => number): Glyph {
  let w = r() * WEIGHT;
  for (const [g, n] of GLYPHS) {
    w -= n;
    if (w <= 0) return g;
  }
  return GLYPHS[0][0];
}

/**
 * lines of writing filling a box, the letters run together as a scribe wrote them, the right
 * edge kept nearly straight. `s` is the letter's height; every so often a stop high on the line
 * and, at the start of a new paragraph, the short stroke under the line that marked it
 */
function writing(pen: Pen, x0: number, y0: number, x1: number, y1: number, s: number, r: () => number, ruled = false): void {
  const p = P();
  const lead = s * 1.85;
  const rows = Math.max(1, Math.floor((y1 - y0) / lead));
  for (let row = 0; row < rows; row++) {
    const y = y0 + row * lead + (r() - 0.5) * s * 0.08;
    const end = x1 - r() * s * 0.6;
    // a short last line now and then, where a paragraph ends
    const stop = r() < 0.1 ? x0 + (x1 - x0) * (0.3 + r() * 0.4) : end;
    let x = x0 + (r() - 0.5) * s * 0.1;
    while (x + s * 0.95 < stop) {
      const w = s * (0.82 + r() * 0.22);
      pick(r)(p, x, y, w * 0.98);
      x += w + s * 0.16;
      if (r() < 0.03) {
        // a high stop
        circle(p, x + s * 0.06, y + s * 0.08, s * 0.05);
        x += s * 0.3;
      }
    }
    if (stop < end && row + 1 < rows) seg(p, x0 - s * 0.2, y + s * 1.42, x0 + s * 1.4, y + s * 1.42);
  }
  pen.line(p, { w: s * 0.1 });
  if (ruled) {
    // the faint lines the scribe ruled with a lead disc, under the writing
    const rl = P();
    for (let row = 0; row < rows; row++) seg(rl, x0 - s * 0.4, y0 + row * lead + s, x1 + s * 0.4, y0 + row * lead + s);
    pen.line(rl, { w: s * 0.04, alpha: 0.25 });
  }
}

const SHAPES = ['column', 'letter'] as const;

/**
 * Julian's own Greek, written out: a column of a book roll, or a short letter with its greeting
 * set apart. strokes only, so the look's ink and the sheet's fibres do the rest
 */
const SCRIPT: KitArt = {
  id: 'julian-script',
  kind: 'prop',
  h: 2,
  aspect: 0.62,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { shape: SHAPES },
  about:
    "Julian's Greek written out in a round book hand, made of strokes (no letter can be read): a column of a roll (0.62 wide to 1 tall) or a short letter with its greeting apart. flat; let several seeds stand side by side",
  draw(pen, o) {
    const shape = opt(o, 'shape', SHAPES);
    const r = rng(o.seed, 61);
    const W = 62;
    if (shape === 'letter') {
      // the greeting on its own line, then the body, then the farewell apart at the foot
      writing(pen, 6, 6, W * 0.7, 10, 3.2, r);
      writing(pen, 4, 16, W - 4, 82, 3.0, r, true);
      writing(pen, W * 0.36, 88, W - 6, 94, 3.2, r);
      return;
    }
    writing(pen, 3, 3, W - 3, 98, 2.8, r, true);
  },
};

/* ------------------------------------------------------------------ the author */

/** a closed outline through points, each side bowed outward in a bump: hair's curling edge */
function scallop(pts: readonly number[][], bump: number): Path2D {
  const n = pts.length;
  const cx = pts.reduce((a, q) => a + q[0], 0) / n;
  const cy = pts.reduce((a, q) => a + q[1], 0) / n;
  const p = P();
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const d = Math.hypot(mx - cx, my - cy) || 1;
    p.quadraticCurveTo(mx + ((mx - cx) / d) * bump, my + ((my - cy) / d) * bump, b[0], b[1]);
  }
  p.closePath();
  return p;
}

/** whether a point lies inside a polygon */
function inside(pts: readonly number[][], x: number, y: number): boolean {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/**
 * the curls in a mass of hair, each a little crescent in a lighter wash, set on a loose grid
 * inside the outline so they fill it evenly without clotting
 */
function curls(pen: Pen, pts: readonly number[][], step: number, w: number, r: () => number): void {
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  const c = P();
  for (let y = Math.min(...ys) + step * 0.6; y < Math.max(...ys); y += step * 0.86) {
    for (let x = Math.min(...xs) + ((y / step) % 2) * step * 0.5; x < Math.max(...xs); x += step) {
      const jx = x + (r() - 0.5) * step * 0.5;
      const jy = y + (r() - 0.5) * step * 0.4;
      if (!inside(pts, jx, jy)) continue;
      const rad = step * (0.34 + r() * 0.16);
      const a0 = Math.PI * (0.05 + r() * 0.5);
      const a1 = a0 + Math.PI * (0.9 + r() * 0.5);
      c.moveTo(jx + Math.cos(a0) * rad, jy + Math.sin(a0) * rad);
      c.arc(jx, jy, rad, a0, a1);
      c.arc(jx, jy, rad - w * 0.5, a1, a0, true);
      c.closePath();
    }
  }
  pen.part(c, 'earth', { alpha: 0.85 });
}

const BEARDS = ['long', 'trim'] as const;

/**
 * the author in profile, as his bronze coins show him: the pearl diadem, the straight nose, the
 * long philosopher's beard of curls, a cloak pinned at the shoulder. the beard is a thicket of
 * locks with the sheet showing between them, room for what his satire says lives in it
 */
const HEAD: KitArt = {
  id: 'julian-head',
  kind: 'figure',
  h: 2.4,
  aspect: 0.92,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { beard: BEARDS },
  about:
    "Julian's head and shoulders in profile, as his coins show him: pearl diadem, straight nose, the long philosopher's beard drawn as a thicket of curls (or trim, the young student's), a cloak pinned at the shoulder. a portrait for a page, 2.4 m to the box",
  draw(pen, o) {
    const long = opt(o, 'beard', BEARDS) === 'long';
    const r = rng(o.seed, 7);
    // the cloak over the shoulders, pinned on the far one
    const cloak = P();
    blob(cloak, [2, 100, 4, 86, 12, 76, 28, 69, 44, 67, 58, 69, 74, 72, 86, 80, 92, 92, 92, 100]);
    pen.part(cloak, 'cloak');
    const folds = P();
    for (const [a, b, c, d] of [
      [18, 78, 12, 99],
      [30, 73, 26, 99],
      [44, 72, 46, 99],
      [64, 75, 70, 99],
      [78, 80, 84, 99],
    ])
      seg(folds, a, b, c, d);
    pen.line(folds, { w: 0.45, alpha: 0.7 });
    // the neck
    const neck = P();
    poly(neck, [42, 50, 60, 52, 63, 72, 40, 72]);
    pen.part(neck, 'skin');
    // the head: the skull, the brow, the straight nose, the lips
    const head = P();
    head.moveTo(33, 44);
    head.bezierCurveTo(24, 34, 26, 12, 44, 7);
    head.bezierCurveTo(58, 4, 68, 11, 69, 22);
    head.lineTo(71, 26);
    head.lineTo(78, 38.5);
    head.lineTo(73.5, 40.5);
    head.lineTo(74, 43.5);
    head.lineTo(71.5, 45);
    head.lineTo(72.5, 48);
    head.lineTo(66, 56);
    head.lineTo(44, 56);
    head.closePath();
    pen.part(head, 'skin');
    pen.line(head, { w: 0.6 });
    // the hair, short and curly, from the brow over the crown to the nape
    const crown: number[][] = [
      [67, 16],
      [63, 8.5],
      [55, 4.6],
      [45, 5],
      [36, 9],
      [29.5, 17],
      [27, 27],
      [28.5, 37],
      [32, 46],
      [38, 47.5],
      [43, 46.5],
      [46.5, 39],
      [50.5, 31],
      [56, 25],
      [62, 20.5],
    ];
    const hair = scallop(crown, 1.5);
    pen.part(hair, 'hair');
    curls(pen, crown, 2.1, 0.75, r);
    // the ear, in front of the hair
    const ear = P();
    blob(ear, [50.5, 31, 54, 30.5, 55, 35, 53.5, 40, 50.5, 39.5, 49.5, 35]);
    pen.part(ear, 'skin');
    pen.line(ear, { w: 0.45 });
    // the eye, and the brow over it
    const eye = P();
    eye.moveTo(62, 26.5);
    eye.quadraticCurveTo(65, 24.6, 67.6, 26.6);
    eye.quadraticCurveTo(65, 27.8, 62, 26.5);
    pen.line(eye, { w: 0.55 });
    const pupil = P();
    circle(pupil, 66, 26.4, 0.75);
    pen.part(pupil, 'dark');
    const brow = P();
    brow.moveTo(60.5, 23.2);
    brow.quadraticCurveTo(65, 21, 69.5, 23.4);
    pen.line(brow, { w: 0.8 });
    // the diadem: a band of pearls round the head, its ties fluttering at the back
    const band = P();
    band.moveTo(67.5, 15.5);
    band.bezierCurveTo(58, 12, 40, 18, 29.5, 30);
    band.lineTo(31, 33.5);
    band.bezierCurveTo(41, 22.5, 58, 16.5, 68.2, 19);
    band.closePath();
    pen.part(band, 'gold');
    pen.line(band, { w: 0.4 });
    const pearls = P();
    for (let i = 0; i <= 9; i++) {
      const t = i / 9;
      const x = 67.6 + (30.3 - 67.6) * t + Math.sin(t * Math.PI) * -1.5;
      const y = 17.2 + (31.6 - 17.2) * t - Math.sin(t * Math.PI) * 2.6;
      circle(pearls, x, y, 1.05);
    }
    pen.part(pearls, 'pale');
    pen.line(pearls, { w: 0.3 });
    const ties = P();
    ties.moveTo(30.5, 31.5);
    ties.bezierCurveTo(24, 36, 26, 44, 18, 50);
    ties.lineTo(20, 51.5);
    ties.bezierCurveTo(28, 45, 27, 38, 32, 33);
    ties.closePath();
    ties.moveTo(30, 32.5);
    ties.bezierCurveTo(25, 40, 29, 47, 24, 56);
    ties.lineTo(26.2, 56.5);
    ties.bezierCurveTo(31, 47, 27.5, 40, 31.5, 33.5);
    ties.closePath();
    pen.part(ties, 'gold');
    pen.line(ties, { w: 0.35 });
    // the beard: a mass of curls from the cheek and under the lip down to a point on the chest (or
    // trimmed close), its edge curling, the curls picked out in a lighter wash
    const k = long ? 1 : 0.42;
    const by = (y: number) => 46 + (y - 46) * k;
    const shape: number[][] = [
      [52.5, 31.5],
      [56.5, 39],
      [62.5, 44],
      [67, 46.8],
      [72.5, 48.6],
      [76, by(56)],
      [77, by(64)],
      [75.5, by(72)],
      [72.5, by(80)],
      [68, by(87)],
      [62.5, by(93)],
      [57.5, by(88)],
      [52.5, by(81)],
      [48.5, by(72)],
      [46.2, by(63)],
      [45.6, by(55)],
      [46.6, 48],
      [49, 40],
    ];
    const beard = scallop(shape, long ? 2.2 : 1.6);
    pen.part(beard, 'hair');
    curls(pen, shape, long ? 2.6 : 2.2, 0.9, r);
    // the moustache over the lip, joining the beard
    const tash = P();
    tash.moveTo(66.5, 42.6);
    tash.bezierCurveTo(70, 40.8, 73.4, 41.8, 75.2, 44.8);
    tash.bezierCurveTo(72.2, 44.2, 69.4, 45.2, 66.5, 47);
    tash.closePath();
    pen.part(tash, 'hair');
    // the lips showing between moustache and beard
    const lip = P();
    lip.moveTo(71.2, 45.4);
    lip.quadraticCurveTo(73, 45.6, 73.4, 46.6);
    lip.quadraticCurveTo(72, 47.4, 70.6, 47);
    lip.closePath();
    pen.part(lip, 'skin');
    // the brooch that pins the cloak
    const brooch = P();
    circle(brooch, 33, 79, 3);
    pen.part(brooch, 'gold');
    pen.line(brooch, { w: 0.4 });
  },
};

/* ------------------------------------------------------------------ the neck chain */

/**
 * first person on the shield at Paris: the gold neck chain a standard-bearer took off and set on
 * Julian's head, held up in his fist from below. pinned by the ring's middle: put it on the
 * camera, rising from under the view up and out of it over the top, a metre ahead
 */
const TORQUE: KitArt = {
  id: 'julian-torque',
  kind: 'prop',
  h: 1,
  aspect: 1.4,
  // pinned by the ring's middle, so it stays where it is put on a narrow screen too
  anchor: [0.5, 0.4],
  poses: { still: 1 },
  about:
    "first person: a soldier's gold neck chain (a torque), twisted, open at the front with knobbed ends, held up in a fist and forearm rising from the bottom of the box. on the camera, raised up through the view and out over its top",
  draw(pen, o) {
    const r = rng(o.seed, 13);
    // the arm, from the bottom edge up to the fist under the ring
    const arm = P();
    arm.moveTo(58, 101);
    arm.bezierCurveTo(60, 88, 63, 76, 66, 64);
    arm.lineTo(80, 66);
    arm.bezierCurveTo(78, 80, 76, 92, 76, 101);
    arm.closePath();
    pen.part(arm, 'skin');
    pen.line(arm, { w: 0.6 });
    // the sleeve of his tunic at the bottom
    const sleeve = P();
    poly(sleeve, [55, 101, 57.5, 90, 77.5, 91, 78, 101]);
    pen.part(sleeve, 'cloth');
    pen.line(sleeve, { w: 0.5 });
    // the ring: a twisted band in an ellipse seen from below, open at the front
    const outer = { cx: 70, cy: 40, rx: 52, ry: 20 };
    const band = P();
    const a0 = 0.62 * Math.PI;
    const a1 = 2.38 * Math.PI;
    const steps = 64;
    const th = 4.2;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      const x = outer.cx + Math.cos(a) * outer.rx;
      const y = outer.cy + Math.sin(a) * outer.ry - th;
      if (i === 0) band.moveTo(x, y);
      else band.lineTo(x, y);
    }
    for (let i = steps; i >= 0; i--) {
      const a = a0 + ((a1 - a0) * i) / steps;
      band.lineTo(outer.cx + Math.cos(a) * (outer.rx - 1.5), outer.cy + Math.sin(a) * (outer.ry - 1) + th);
    }
    band.closePath();
    pen.part(band, 'gold');
    pen.line(band, { w: 0.6 });
    // the twist of its strands
    const twist = P();
    for (let i = 1; i < steps; i += 2) {
      const a = a0 + ((a1 - a0) * i) / steps;
      const x = outer.cx + Math.cos(a) * (outer.rx - 0.7);
      const y = outer.cy + Math.sin(a) * (outer.ry - 0.5);
      seg(twist, x - 1.6, y - th + 0.4, x + 1.6, y + th - 0.4);
    }
    pen.line(twist, { w: 0.45, alpha: 0.8 });
    // the knobbed ends at the opening
    const knobs = P();
    for (const a of [a0, a1]) ell(knobs, outer.cx + Math.cos(a) * outer.rx, outer.cy + Math.sin(a) * outer.ry, 4.2, 5, r() * 0.3);
    pen.part(knobs, 'gold');
    pen.line(knobs, { w: 0.5 });
    // the fist round the ring's near side
    const fist = P();
    blob(fist, [62, 66, 61, 58, 65, 52, 73, 51, 81, 54, 83, 61, 80, 67, 70, 68]);
    pen.part(fist, 'skin');
    pen.line(fist, { w: 0.6 });
    const knuck = P();
    for (let k = 0; k < 4; k++) seg(knuck, 65 + k * 4.4, 54, 66 + k * 4.4, 60);
    pen.line(knuck, { w: 0.45, alpha: 0.8 });
  },
};

/**
 * first person on the shield: the near half of the big oval infantry shield he stands on, seen
 * from above, its front rim curving across the foot of the view and the soldiers' hands gripping
 * it from below. on the camera, risen into the bottom of the view as he is lifted
 */
const SHIELD: KitArt = {
  id: 'julian-shield',
  kind: 'prop',
  h: 1.3,
  aspect: 2,
  // pinned by its rim: on a narrow screen a drawing on the camera shrinks to keep its share of
  // the width, and pinned so its rim stays where it is put, at the foot of the view
  anchor: [0.5, 0.1],
  poses: { still: 1 },
  about:
    "first person: the oval infantry shield Julian was lifted on, seen from above as he stands on it, its rim curving across the top of the box and soldiers' hands gripping it; the painted face fills the box below. pinned by the rim (anchor at its top), so put it on the camera with y where the rim should be, about -0.3 a metre and a bit ahead",
  draw(pen, o) {
    const r = rng(o.seed, 19);
    const cx = 100;
    const cy = 190;
    // the face of the shield: a tall oval seen from above, its centre far below the box
    const face = P();
    ell(face, cx, cy, 110, 172);
    pen.part(face, 'accent');
    const rings = P();
    ell(rings, cx, cy, 92, 150);
    ell(rings, cx, cy, 58, 104);
    pen.line(rings, { w: 1.1, alpha: 0.7 });
    const boss = P();
    ell(boss, cx, 92, 20, 9);
    pen.part(boss, 'metal');
    pen.line(boss, { w: 0.8 });
    // the rim, a band of bronze round it
    const rim = P();
    rim.moveTo(cx - 116, cy);
    rim.ellipse(cx, cy, 116, 180, 0, Math.PI, 2 * Math.PI);
    rim.lineTo(cx + 108, cy);
    rim.ellipse(cx, cy, 108, 170, 0, 2 * Math.PI, Math.PI, true);
    rim.closePath();
    pen.part(rim, 'metal');
    pen.line(rim, { w: 0.9 });
    // the hands that hold it up, fingers curled over the rim from the far side
    for (const [a, s0] of [
      [-2.45, 1.1],
      [-1.95, 1],
      [-1.2, 1.05],
      [-0.7, 1.1],
    ]) {
      const x = cx + Math.cos(a) * 112;
      const y = cy + Math.sin(a) * 175;
      const hand = P();
      blob(hand, [x - 8 * s0, y + 3, x - 7 * s0, y - 6 * s0, x, y - 8 * s0, x + 7 * s0, y - 6 * s0, x + 8 * s0, y + 3, x, y + 6]);
      pen.part(hand, 'skin');
      pen.line(hand, { w: 0.7 });
      const fingers = P();
      for (let f = -1; f <= 2; f++) seg(fingers, x + f * 3.4 * s0 - 1.7, y - 6 * s0, x + f * 3.4 * s0 - 1.7 + (r() - 0.5), y + 1);
      pen.line(fingers, { w: 0.6, alpha: 0.85 });
    }
  },
};

/* ------------------------------------------------------------------ the goose */

/**
 * the one goose the priest of Apollo brought from his own house to the god's feast at Daphne, the
 * city's whole offering (Misopogon 362a-b): a fat white farmyard goose, waddling or honking
 */
const GOOSE: KitArt = {
  id: 'julian-goose',
  kind: 'animal',
  h: 0.8,
  aspect: 1.1,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 4, honk: 2 },
  about: 'one white farmyard goose, the whole offering at Daphne: stands, waddles or honks with its neck stretched up',
  draw(pen, o) {
    const walk = o.pose === 'walk';
    const honk = o.pose === 'honk' && o.frame % 2 === 1;
    const sway = walk ? Math.sin((o.frame / o.frames) * Math.PI * 2) : 0;
    // the legs and feet under the body
    const legs = P();
    for (const [x, d] of [
      [48, sway],
      [58, -sway],
    ]) {
      poly(legs, [x - 1.2, 80, x + 1.2, 80, x + 1.2 + d * 3, 96, x - 1.2 + d * 3, 96]);
      poly(legs, [x - 5 + d * 3, 96, x + 6 + d * 3, 96, x + 4 + d * 3, 100, x - 6 + d * 3, 100]);
    }
    pen.part(legs, 'accent');
    // the body, tail up behind, breast full in front
    const body = P();
    body.moveTo(18, 58);
    body.bezierCurveTo(26, 52, 40, 52, 56, 56);
    body.bezierCurveTo(70, 59, 78, 66, 76, 74);
    body.bezierCurveTo(72, 84, 52, 86, 38, 82);
    body.bezierCurveTo(26, 78, 18, 70, 12, 56);
    body.closePath();
    pen.part(body, 'pale');
    pen.line(body, { w: 0.9 });
    // the neck and head, stretched up to honk
    const nx = honk ? 82 : 78;
    const ny = honk ? 8 : 20;
    const neck = P();
    neck.moveTo(62, 60);
    neck.bezierCurveTo(70, 50, nx - 8, ny + 22, nx - 6, ny + 6);
    neck.bezierCurveTo(nx - 4, ny - 2, nx + 6, ny - 3, nx + 7, ny + 4);
    neck.bezierCurveTo(nx + 4, ny + 10, nx + 2, ny + 30, 74, 64);
    neck.closePath();
    pen.part(neck, 'pale');
    pen.line(neck, { w: 0.9 });
    // the bill, open when it honks
    const bill = P();
    if (honk) poly(bill, [nx + 6, ny + 1, nx + 18, ny - 6, nx + 9, ny + 3, nx + 17, ny + 6, nx + 6, ny + 5]);
    else poly(bill, [nx + 6, ny + 1, nx + 17, ny + 4, nx + 6, ny + 6]);
    pen.part(bill, 'accent');
    pen.line(bill, { w: 0.6 });
    const eye = P();
    circle(eye, nx + 1.5, ny + 1.5, 1.2);
    pen.part(eye, 'dark');
    // the folded wing
    const wing = P();
    wing.moveTo(28, 62);
    wing.bezierCurveTo(40, 58, 56, 60, 62, 68);
    wing.bezierCurveTo(50, 72, 38, 72, 28, 62);
    wing.closePath();
    pen.line(wing, { w: 0.7 });
  },
};

export const ARTS: readonly KitArt[] = [SCRIPT, HEAD, TORQUE, SHIELD, GOOSE];
