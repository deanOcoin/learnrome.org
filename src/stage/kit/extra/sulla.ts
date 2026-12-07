import { circle as circleG, oval, smooth, strip, type P as Pt } from '../figures/geom';
import type { KitArt } from '../types';
import { P, circle, detail, poly, rng, seg, shade } from '../world/g';

/**
 * drawings made for Sulla's story, in the woodcut look: the whitewashed boards his lists were
 * posted on, names and all (the names are real men he proscribed), your finger running down one
 * in first person, the bezel of the ring he sealed with, the tribunal he sat on, the round book
 * boxes Aristotle's library travelled in, and his tomb with its epitaph. the kit finds this file
 * by its glob, so no shared file changes.
 */

/* ------------------------------------------------------------------ letters */

// roman capitals as strokes on a grid 4 wide and 6 tall, y down; each glyph a list of polylines
type Glyph = { readonly w: number; readonly s: readonly (readonly Pt[])[] };

const ROUND_O: Pt[] = Array.from({ length: 17 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  return [2 + Math.sin(a) * 2, 3 - Math.cos(a) * 3] as Pt;
});
const C_ARC: Pt[] = [
  [3.8, 1],
  [3, 0.12],
  [2, 0],
  [1, 0.25],
  [0.3, 1.2],
  [0, 3],
  [0.3, 4.8],
  [1, 5.75],
  [2, 6],
  [3, 5.88],
  [3.8, 5],
];
const P_BOWL: Pt[] = [
  [0, 6],
  [0, 0],
  [2.5, 0],
  [3.4, 0.6],
  [3.6, 1.6],
  [3.4, 2.5],
  [2.5, 3.1],
  [0, 3.1],
];

const GLYPHS: Readonly<Record<string, Glyph>> = {
  A: { w: 4, s: [[[0, 6], [2, 0], [4, 6]], [[0.75, 3.9], [3.25, 3.9]]] },
  B: {
    w: 3.8,
    s: [
      [[0, 0], [0, 6]],
      [[0, 0], [2.4, 0], [3.2, 0.6], [3.3, 1.6], [2.6, 2.8], [0, 2.8]],
      [[2.6, 2.8], [3.6, 3.5], [3.8, 4.7], [3.2, 5.7], [2.4, 6], [0, 6]],
    ],
  },
  C: { w: 3.8, s: [C_ARC] },
  D: { w: 4, s: [[[0, 0], [0, 6], [1.8, 6], [3.2, 5.3], [4, 3], [3.2, 0.7], [1.8, 0], [0, 0]]] },
  E: { w: 3.4, s: [[[3.4, 0], [0, 0], [0, 6], [3.4, 6]], [[0, 2.9], [2.8, 2.9]]] },
  F: { w: 3.4, s: [[[3.4, 0], [0, 0], [0, 6]], [[0, 2.9], [2.8, 2.9]]] },
  G: { w: 3.9, s: [[...C_ARC.slice(0, -1), [3.3, 5.6], [3.9, 4.9], [3.9, 3.5], [2.3, 3.5]]] },
  I: { w: 0.4, s: [[[0.2, 0], [0.2, 6]]] },
  L: { w: 3.2, s: [[[0, 0], [0, 6], [3.2, 6]]] },
  M: { w: 4.6, s: [[[0, 6], [0.35, 0], [2.3, 5.2], [4.25, 0], [4.6, 6]]] },
  N: { w: 3.9, s: [[[0, 6], [0, 0], [3.9, 6], [3.9, 0]]] },
  O: { w: 4, s: [ROUND_O] },
  P: { w: 3.6, s: [P_BOWL] },
  Q: { w: 4.2, s: [ROUND_O, [[2.3, 5.1], [4.3, 6.7]]] },
  R: { w: 3.8, s: [P_BOWL, [[1.8, 3.1], [3.8, 6]]] },
  S: {
    w: 3.6,
    s: [
      [[3.5, 0.9], [2.7, 0.1], [1.6, 0], [0.6, 0.4], [0.3, 1.4], [0.8, 2.4], [2, 3], [3.1, 3.6], [3.6, 4.6], [3.3, 5.6], [2.3, 6], [1.1, 6], [0.1, 5.2]],
    ],
  },
  T: { w: 4, s: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]] },
  V: { w: 4, s: [[[0, 0], [2, 6], [4, 0]]] },
  X: { w: 3.8, s: [[[0, 0], [3.8, 6]], [[3.8, 0], [0, 6]]] },
};

const GAP = 1.15;
const DOT = 1.7;
const SPACE = 2.4;

/** a line of capitals 6 units tall at scale 1, as it would measure */
function textWidth(text: string): number {
  let w = 0;
  for (const ch of text) w += ch === '.' ? DOT : ch === ' ' ? SPACE : (GLYPHS[ch]?.w ?? 3) + GAP;
  return Math.max(0, w - GAP);
}

/**
 * capitals as filled strokes, so they grow with the drawing and take a role's colour: the board's
 * red heading and its black names. a full stop is the round point Romans set between words
 */
function letters(text: string, x: number, y: number, size: number, weight = 0.55): Path2D {
  const k = size / 6;
  const hw = weight * k * 0.5 * 1.6;
  const p = P();
  let cx = x;
  for (const ch of text) {
    if (ch === '.') {
      circle(p, cx + 0.55 * k, y + 3.1 * k, hw * 1.25);
      cx += DOT * k;
      continue;
    }
    if (ch === ' ') {
      cx += SPACE * k;
      continue;
    }
    const g = GLYPHS[ch];
    if (!g) {
      cx += 3 * k;
      continue;
    }
    for (const line of g.s) {
      const pts = line.map(([gx, gy]) => [cx + gx * k, y + gy * k] as Pt);
      for (let i = 0; i < pts.length; i++) {
        circle(p, pts[i][0], pts[i][1], hw);
        if (i === 0) continue;
        const [ax, ay] = pts[i - 1];
        const [bx, by] = pts[i];
        const len = Math.hypot(bx - ax, by - ay) || 1;
        const nx = (-(by - ay) / len) * hw;
        const ny = ((bx - ax) / len) * hw;
        // each stroke wound the same way as the dots, so overlaps fill and never cut holes
        poly(p, [ax + nx, ay + ny, ax - nx, ay - ny, bx - nx, by - ny, bx + nx, by + ny]);
      }
    }
    cx += (g.w + GAP) * k;
  }
  return p;
}

/* ------------------------------------------------------------------ the board */

// men Sulla proscribed, as the sources name them: the consuls and generals who fought him, and
// the private men added for their money (Plutarch, Sulla 31; Appian 1.95-96; Cicero, For Roscius)
const NAMES = [
  'C.MARIVS',
  'CN.PAPIRIVS.CARBO',
  'C.NORBANVS',
  'Q.SERTORIVS',
  'L.SCIPIO',
  'C.CARRINAS',
  'L.DAMASIPPVS',
  'C.CENSORINVS',
  'M.MARIVS.GRATIDIANVS',
  'CN.DOMITIVS',
  'C.PAPIVS.MVTILVS',
  'L.FABIVS',
  'M.PLAETORIVS',
  'SEX.ROSCIVS',
  'Q.AVRELIVS',
];
// on the first person's board the finger stops at Quintus Aurelius: the left column, sixth row
const AURELIUS_SLOT = 5;
const ROWS = 8;

const BOARD_W = 140;

/** where a name sits on the board, in its units: column, row */
export function boardSlot(slot: number): { x: number; y: number; size: number } {
  const col = slot >= ROWS ? 1 : 0;
  const row = slot % ROWS;
  return { x: 13 + col * 61, y: 26.5 + row * 8.6, size: 4.4 };
}

const BOARD: KitArt = {
  id: 'sulla-board',
  kind: 'prop',
  h: 1.5,
  aspect: BOARD_W / 100,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { names: [15, 0, 4, 8, 12], heading: [true, false] },
  about:
    'a whitewashed board nailed up in the Forum with a list of the proscribed: PROSCRIPTI on a red band, then the names of men Sulla put on his lists, in black; names sets how many are written (the rest are bare whitewash). the default seed puts Q.AVRELIVS sixth in the left column',
  draw(pen, o) {
    const r = rng(o.seed, 61);
    const n = typeof o.v.names === 'number' ? Math.max(0, Math.min(NAMES.length, o.v.names)) : NAMES.length;
    // the frame of planks, and the whitewashed face inside it
    const frame = P();
    poly(frame, [0.5, 1.5, BOARD_W - 0.5, 0.5, BOARD_W, 99.5, 0, 100]);
    pen.part(frame, 'wood');
    const face = P();
    poly(face, [4, 5, BOARD_W - 4, 4.2, BOARD_W - 3.6, 96, 3.8, 96.6]);
    pen.part(face, 'pale');
    // the whitewash put on with a broad brush, and the plank joins showing through it
    const wash = P();
    for (let i = 0; i < 9; i++) {
      const y = 9 + i * 10 + r() * 4;
      seg(wash, 6 + r() * 10, y, BOARD_W - 8 - r() * 14, y + (r() - 0.5) * 2.2);
    }
    detail(pen, wash, 3, 0.35, 0.16);
    const joins = P();
    seg(joins, 4, 34, BOARD_W - 4, 33.4);
    seg(joins, 4, 66, BOARD_W - 4, 65.6);
    detail(pen, joins, 4, 0.4, 0.3);
    shade(pen, face, [4, 4, BOARD_W - 4, 97], 0.05);

    // the heading: a band of red with the word left in whitewash. thin red letters would print
    // black at a distance (the woodcut outlines every edge); a band keeps its red at any size
    if (o.v.heading !== false) {
      const band = P();
      poly(band, [9, 8.2, BOARD_W - 9, 7.6, BOARD_W - 8.6, 21.6, 9.4, 22.2]);
      pen.part(band, 'accent');
      const size = 9;
      const w = textWidth('PROSCRIPTI') * (size / 6);
      pen.part(letters('PROSCRIPTI', (BOARD_W - w) / 2, 10.4, size, 0.62), 'pale');
    }

    // the names; the default order puts Aurelius where the finger in Sulla's story finds him
    const order = NAMES.slice();
    if (o.seed !== 0) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
    } else {
      const a = order.indexOf('Q.AVRELIVS');
      order.splice(a, 1);
      order.splice(AURELIUS_SLOT, 0, 'Q.AVRELIVS');
    }
    const ink = P();
    for (let i = 0; i < Math.min(n, ROWS * 2); i++) {
      const s = boardSlot(i);
      const name = order[i % order.length];
      const fit = Math.min(s.size, (54 / Math.max(1, textWidth(name))) * 6);
      // a hand, not a printer: each line a little off level
      ink.addPath(letters(name, s.x + (r() - 0.5) * 1.2, s.y + (s.size - fit) * 0.5 + (r() - 0.5) * 0.6, fit, 0.6));
    }
    pen.part(ink, 'dark');

    // the nails it hangs by, their heads catching the light
    const nails = P();
    for (const [x, y] of [
      [2.2, 3],
      [BOARD_W - 2.2, 2.4],
      [2, 97.8],
      [BOARD_W - 2, 97.6],
      [BOARD_W / 2, 2.2],
    ] as const) {
      circle(nails, x, y, 1.6);
    }
    pen.part(nails, 'metal');
    pen.line(nails, { w: 0.4, alpha: 0.9 });
  },
};

/* ------------------------------------------------------------------ the finger, first person */

const HOLD_FINGER: KitArt = {
  id: 'sulla-hold-finger',
  kind: 'prop',
  h: 0.9,
  aspect: 1.78,
  // anchored at the fingertip: put it on the camera about 1 m ahead and it points at the same
  // place on every screen, however the view is shaped
  anchor: [88 / 178, 0.43],
  poses: { still: 1 },
  about:
    'first person at the board: your right hand raised from below, the forefinger out, running down a list of names (Sulla 31: a man finds his own). a prop for the camera, anchored at the fingertip: on the camera at [0, 0.02, -1], h 0.9',
  draw(pen) {
    // the tip sits at (88, 43): the camera moves the board under it
    const tip: Pt = [88, 43];
    const outline = (p: Path2D, w = 0.7) => pen.line(p, { w, alpha: 0.95 });
    // the forearm in a plain sleeve, rising from the bottom edge
    const sleeve = smooth([
      [112, 102],
      [111, 90],
      [114, 80],
      [123, 75.5],
      [133, 79],
      [140, 92],
      [143, 102],
    ]);
    pen.part(sleeve, 'cloth2');
    outline(sleeve);
    const folds = P();
    seg(folds, 118, 84, 120, 101);
    seg(folds, 129, 82, 134, 101);
    pen.line(folds, { w: 0.5, alpha: 0.7 });
    // the back of the hand from the wrist to the knuckles
    const back = smooth([
      [101.5, 60.5],
      [107, 56.5],
      [113, 58.5],
      [121, 66],
      [127, 74.5],
      [124.5, 80.5],
      [116.5, 81],
      [110, 76],
      [104, 68.5],
    ]);
    pen.part(back, 'skin');
    outline(back);
    // the three curled fingers below the forefinger, each a knuckle and a bent tip
    for (const [x, y, k] of [
      [103.2, 65.2, 1],
      [106.4, 69.6, 0.95],
      [110.2, 73.6, 0.88],
    ] as const) {
      const f = smooth([
        [x - 1.5, y - 3.4 * k],
        [x - 5.4 * k, y - 1.2],
        [x - 6 * k, y + 2.4 * k],
        [x - 2.6 * k, y + 4.2 * k],
        [x + 1.8, y + 2.6 * k],
        [x + 2.4, y - 0.8],
      ]);
      pen.part(f, 'skin');
      outline(f, 0.6);
    }
    // the thumb along the curled fingers
    const thumb = smooth([
      [111.5, 70.5],
      [106.5, 70.8],
      [102.5, 72.6],
      [101.6, 75],
      [104.2, 75.6],
      [109.4, 75.2],
      [115, 75.6],
    ]);
    pen.part(thumb, 'skin');
    outline(thumb, 0.6);
    // the forefinger out to the tip, its two creases and its nail
    const finger = strip([[104, 61.5], [97.6, 54], [92.4, 48], tip], [6.2, 5.6, 5, 4.4]);
    pen.part(finger, 'skin');
    outline(finger);
    const lines = P();
    seg(lines, 94.8, 51.6, 97.6, 49.4);
    seg(lines, 99.6, 57.6, 102.4, 55.2);
    seg(lines, 110.6, 62, 115.4, 66.8);
    pen.line(lines, { w: 0.5, alpha: 0.85 });
    const nail = P();
    poly(nail, [88.4, 44.8, 90.6, 42.8, 92.2, 44.6, 90.2, 46.6]);
    pen.part(nail, 'pale');
    pen.line(nail, { w: 0.4, alpha: 0.9 });
    shade(pen, back, [101, 56, 128, 82], 0.1);
  },
};

/* ------------------------------------------------------------------ the ring's bezel */

const BEZEL: KitArt = {
  id: 'sulla-bezel',
  kind: 'prop',
  h: 4,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about:
    "the bezel of Sulla's signet ring, for the camera: a dark field with an oval window rimmed in gold, so the scene behind becomes the ring's engraved stone. put it on the camera 1 m ahead at its own height (4 m: the field covers any screen, the window is about 0.6 m across) and grow it down from 3 to 1 to close in",
  draw(pen) {
    const k = 0.39;
    const rx = 19 * k;
    const ry = 14.6 * k;
    // the field, with the window cut out of it: the oval wound the other way makes the hole
    const field = P();
    field.moveTo(-2, -2);
    field.lineTo(102, -2);
    field.lineTo(102, 102);
    field.lineTo(-2, 102);
    field.closePath();
    field.moveTo(50 + rx, 50);
    field.ellipse(50, 50, rx, ry, 0, 0, Math.PI * 2, true);
    field.closePath();
    pen.part(field, 'dark');
    // the gold of the setting round the stone, and its bevel
    const rim = P();
    rim.moveTo(50 + 22.6 * k, 50);
    rim.ellipse(50, 50, 22.6 * k, 17.8 * k, 0, 0, Math.PI * 2);
    rim.closePath();
    rim.moveTo(50 + rx, 50);
    rim.ellipse(50, 50, rx, ry, 0, 0, Math.PI * 2, true);
    rim.closePath();
    pen.part(rim, 'gold');
    const bevel = P();
    bevel.addPath(oval(50, 50, 20.8 * k, 16.2 * k));
    bevel.addPath(oval(50, 50, 22.6 * k, 17.8 * k));
    pen.line(bevel, { w: 0.2, alpha: 0.8 });
    // the hoop of the ring, going away below the setting
    const hoop = P();
    hoop.moveTo(50 - 14 * k, 50 + 16 * k);
    hoop.quadraticCurveTo(50, 50 + 24 * k, 50 + 14 * k, 50 + 16 * k);
    hoop.moveTo(50 - 17 * k, 50 + 19.5 * k);
    hoop.quadraticCurveTo(50, 50 + 29 * k, 50 + 17 * k, 50 + 19.5 * k);
    pen.line(hoop, { w: 0.2, alpha: 0.5 });
  },
};

/* ------------------------------------------------------------------ the tribunal */

const DAIS: KitArt = {
  id: 'sulla-dais',
  kind: 'building',
  h: 1.3,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "a magistrate's tribunal: a platform of squared stone with two steps up its front, for the curule chair",
  draw(pen) {
    const W = 260;
    const body = P();
    poly(body, [10, 18, W - 10, 18, W - 10, 100, 10, 100]);
    pen.part(body, 'stone');
    const top = P();
    poly(top, [4, 10, W - 4, 10, W - 4, 20, 4, 20]);
    pen.part(top, 'marble');
    const steps = P();
    poly(steps, [W * 0.32, 100, W * 0.32, 72, W * 0.68, 72, W * 0.68, 100]);
    poly(steps, [W * 0.36, 72, W * 0.36, 46, W * 0.64, 46, W * 0.64, 72]);
    pen.part(steps, 'marble');
    const joints = P();
    for (let y = 38; y < 100; y += 20) seg(joints, 10, y, W - 10, y);
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 26 + ((i % 2) * 13);
      seg(joints, x, 20, x, 100);
    }
    detail(pen, joints, 6, 0.5, 0.55);
    shade(pen, body, [10, 18, W - 10, 100], 0.12);
    pen.line(steps, { w: 0.6, alpha: 0.8 });
  },
};

/* ------------------------------------------------------------------ the statue's plinth */

const PLINTH: KitArt = {
  id: 'sulla-plinth',
  kind: 'building',
  h: 2.2,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the plinth of the gilded horseman voted to Sulla in front of the Rostra (Appian 1.97): a moulded block with its dedication on a red band, SVLLAE FELICI, to Sulla the Fortunate. a rider stands on it at 0.93 of its height",
  draw(pen) {
    const W = 150;
    const block = P();
    poly(block, [4, 100, W - 4, 100, W - 6, 92, 6, 92]);
    poly(block, [12, 92, W - 12, 92, W - 12, 17, 12, 17]);
    poly(block, [6, 17, W - 6, 17, W - 4, 7, 4, 7]);
    pen.part(block, 'marble');
    const mould = P();
    seg(mould, 6, 92, W - 6, 92);
    seg(mould, 12, 86, W - 12, 86);
    seg(mould, 12, 23, W - 12, 23);
    seg(mould, 6, 17, W - 6, 17);
    pen.line(mould, { w: 0.6, alpha: 0.8 });
    shade(pen, block, [4, 7, W - 4, 100], 0.08);
    // the dedication, painted on a red band as the lists' headings are
    const band = P();
    poly(band, [22, 42, W - 22, 42, W - 22, 62, 22, 62]);
    pen.part(band, 'accent');
    const text = 'SVLLAE.FELICI';
    const size = 11;
    const w = textWidth(text) * (size / 6);
    pen.part(letters(text, (W - w) / 2, 46.5, size, 0.7), 'pale');
  },
};

/* ------------------------------------------------------------------ book boxes */

const CAPSA: KitArt = {
  id: 'sulla-capsa',
  kind: 'prop',
  h: 0.62,
  aspect: 0.86,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "a capsa, the round leather box books travelled in: rolled scrolls standing in it, their tags hanging (Aristotle's library, shipped to Rome)",
  draw(pen, o) {
    const r = rng(o.seed, 7);
    const W = 86;
    // the rolls standing up out of the box, each end a disc with its rod
    const rolls = P();
    const cores = P();
    const ends: [number, number, number][] = [];
    for (let i = 0; i < 7; i++) {
      const x = 14 + i * 9.6 + (r() - 0.5) * 2;
      const y = 14 + r() * 9 + (i % 2) * 4;
      const rr = 5.2 + r() * 1.2;
      ends.push([x, y, rr]);
      poly(rolls, [x - rr, y, x + rr, y, x + rr, 40, x - rr, 40]);
    }
    pen.part(rolls, 'pale');
    for (const [x, y, rr] of ends) {
      circleG(x, y, rr, cores);
    }
    pen.part(cores, 'pale');
    pen.line(cores, { w: 0.45, alpha: 0.85 });
    const rods = P();
    for (const [x, y] of ends) circle(rods, x, y, 1.3);
    pen.part(rods, 'dark');
    // the box: a drum of leather with a band at the lip and the foot, and a strap
    const box = P();
    poly(box, [6, 34, W - 6, 34, W - 4, 96, 4, 96]);
    pen.part(box, 'leather');
    const bands = P();
    poly(bands, [5, 33, W - 5, 33, W - 5, 40, 5, 40]);
    poly(bands, [4, 90, W - 4, 90, W - 4, 97, 4, 97]);
    pen.part(bands, 'wood');
    // the tags, the little labels that named each book, hanging over the lip
    const tags = P();
    for (let i = 0; i < 4; i++) {
      const x = 16 + i * 17 + r() * 4;
      poly(tags, [x, 40, x + 5, 40, x + 5.4, 52, x - 0.4, 52]);
    }
    pen.part(tags, 'pale');
    pen.line(tags, { w: 0.4, alpha: 0.8 });
    shade(pen, box, [4, 33, W - 4, 97], 0.18);
  },
};

/* ------------------------------------------------------------------ the tomb */

const TOMB: KitArt = {
  id: 'sulla-tomb',
  kind: 'building',
  h: 5.2,
  aspect: 0.82,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "Sulla's tomb on the Campus Martius as a monument of his day might look: an altar-shaped block on steps, bolsters on top, and a panel with his name and title over the lines of the epitaph he wrote himself (Plutarch, Sulla 38)",
  draw(pen, o) {
    const W = 82;
    const r = rng(o.seed, 3);
    const steps = P();
    poly(steps, [0, 100, W, 100, W, 94, 0, 94]);
    poly(steps, [4, 94, W - 4, 94, W - 4, 88.5, 4, 88.5]);
    pen.part(steps, 'stone');
    // the die, with its base and cornice mouldings
    const die = P();
    poly(die, [9, 88.5, W - 9, 88.5, W - 9, 30, 9, 30]);
    poly(die, [6, 88.5, W - 6, 88.5, W - 7, 83, 7, 83]);
    poly(die, [5, 30, W - 5, 30, W - 6, 24, 6, 24]);
    pen.part(die, 'marble');
    // the bolsters on top, rolled like a scroll, as on the Scipios' tombs
    const top = P();
    poly(top, [7, 24, W - 7, 24, W - 9, 16, 9, 16]);
    pen.part(top, 'marble');
    const bolsters = P();
    circle(bolsters, 13, 14, 6.2);
    circle(bolsters, W - 13, 14, 6.2);
    poly(bolsters, [13, 7.8, W - 13, 7.8, W - 13, 20.2, 13, 20.2]);
    pen.part(bolsters, 'marble');
    // the bolsters' rolled ends: a spiral, not two rings (two rings over a curve make a face)
    const scrolls = P();
    for (const cx of [13, W - 13]) {
      scrolls.moveTo(cx + 4.6, 14);
      for (let a = 0; a <= Math.PI * 4.2; a += 0.3) {
        const rr = 4.6 - a * 0.3;
        scrolls.lineTo(cx + Math.cos(a) * rr, 14 + Math.sin(a) * rr);
      }
    }
    pen.line(scrolls, { w: 0.45, alpha: 0.75 });
    const band = P();
    seg(band, 13, 9.4, W - 13, 9.4);
    seg(band, 13, 18.6, W - 13, 18.6);
    pen.line(band, { w: 0.4, alpha: 0.6 });
    // the panel, sunk in a moulded frame
    const panel = P();
    poly(panel, [15, 36, W - 15, 36, W - 15, 78, 15, 78]);
    pen.part(panel, 'pale');
    pen.line(panel, { w: 0.7, alpha: 0.9 });
    const frame = P();
    poly(frame, [13, 34, W - 13, 34, W - 13, 80, 13, 80], true);
    pen.line(frame, { w: 0.5, alpha: 0.7 });
    // his name and title
    const name = 'L.CORNELIVS.SVLLA';
    const size = Math.min(5.2, ((W - 36) / textWidth(name)) * 6);
    pen.part(letters(name, (W - textWidth(name) * (size / 6)) / 2, 40, size, 0.7), 'dark');
    const second = 'FELIX.DICTATOR';
    const s2 = Math.min(4.6, ((W - 40) / textWidth(second)) * 6);
    pen.part(letters(second, (W - textWidth(second) * (s2 / 6)) / 2, 48.5, s2, 0.7), 'dark');
    // the epitaph under it: lines of letters too small to read from where you stand
    const lines = P();
    for (let i = 0; i < 5; i++) {
      const y = 59.5 + i * 3.9;
      let x = 19.5 + r() * 1.5;
      const end = W - 19.5 - (i === 4 ? 18 : r() * 3);
      while (x < end - 1.5) {
        const w = 1.4 + r() * 4.2;
        // a word as a run of upright strokes
        for (let c = x; c < Math.min(end, x + w); c += 0.95) seg(lines, c, y, c + (r() - 0.5) * 0.3, y + 1.9);
        x += w + 1.3;
      }
    }
    pen.line(lines, { w: 0.42, alpha: 0.85 });
    const joints = P();
    seg(joints, 9, 56, 13, 56);
    seg(joints, W - 13, 56, W - 9, 56);
    seg(joints, 6, 83, W - 6, 83);
    seg(joints, 5, 30, W - 5, 30);
    detail(pen, joints, 3, 0.4, 0.6);
    shade(pen, die, [9, 24, W - 9, 89], 0.08);
  },
};

export const ARTS: readonly KitArt[] = [BOARD, HOLD_FINGER, BEZEL, DAIS, PLINTH, CAPSA, TOMB];
