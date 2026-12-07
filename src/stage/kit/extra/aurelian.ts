import type { Coin } from '../../../rulers/types';
import { coinShapes } from '../figures/coin';
import { smooth, type P as Pt } from '../figures/geom';
import type { KitArt, Pen } from '../types';
import { P, circle, ell, poly } from '../world/g';

/**
 * drawings made for Aurelian's story, in the coin look: the legends of his radiates and of his
 * rivals' (Tetricus in Gaul, Vaballathus and Zenobia in the east) in the die's capitals, the heads
 * they put on them, the hand on the hilt his soldiers named him for, and the gold chain of the
 * triumph as the Historia Augusta tells it. the kit finds this file by its glob.
 */

/* ------------------------------------------------------------------ letters */

// roman capitals as strokes on a grid about 4 wide and 6 tall, y down, each a list of polylines,
// after the ones Vespasian's dies are cut in, with the X of XXI and the Z of Zenobia added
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
  F: { w: 3.3, s: [[[3.3, 0], [0, 0], [0, 6]], [[0, 2.9], [2.7, 2.9]]] },
  G: { w: 3.9, s: [[...C_ARC.slice(0, -1), [3.3, 5.6], [3.9, 4.9], [3.9, 3.5], [2.3, 3.5]]] },
  H: { w: 3.7, s: [[[0, 0], [0, 6]], [[3.7, 0], [3.7, 6]], [[0, 2.9], [3.7, 2.9]]] },
  // the I given room either side, so IV never strikes as an N
  I: { w: 1.4, s: [[[0.7, 0], [0.7, 6]]] },
  L: { w: 3.2, s: [[[0, 0], [0, 6], [3.2, 6]]] },
  M: { w: 4.6, s: [[[0, 6], [0.35, 0], [2.3, 5.2], [4.25, 0], [4.6, 6]]] },
  N: { w: 3.9, s: [[[0, 6], [0, 0], [3.9, 6], [3.9, 0]]] },
  O: { w: 4, s: [ROUND_O] },
  P: { w: 3.6, s: [P_BOWL] },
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
  Z: { w: 3.6, s: [[[0.1, 0], [3.5, 0], [0, 6], [3.6, 6]]] },
};

const GAP = 1.3;
const SPACE = 2.6;
// round a coin's edge the letters stand a little further apart, or the struck strokes run together
const RING_TRACK = 0.7;

function textWidth(text: string): number {
  let w = 0;
  for (const ch of text) w += ch === ' ' ? SPACE : (GLYPHS[ch]?.w ?? 3) + GAP;
  return Math.max(0, w - GAP);
}

/**
 * capitals as filled strokes, each point of a glyph put through `place` (glyph units in, drawing
 * units out), so the same letters run along a straight line or round a coin's edge
 */
function letters(text: string, weight: number, place: (x: number, y: number) => Pt, track = 0): Path2D {
  const p = P();
  let cx = 0;
  for (const ch of text) {
    if (ch === ' ') {
      cx += SPACE + track;
      continue;
    }
    const g = GLYPHS[ch];
    if (!g) {
      cx += 3;
      continue;
    }
    for (const line of g.s) {
      // long strokes cut into short ones, so a stroke round an arc bends with it
      const pts: Pt[] = [];
      line.forEach(([gx, gy], i) => {
        if (i > 0) {
          const [ax, ay] = line[i - 1];
          const n = Math.max(1, Math.ceil(Math.hypot(gx - ax, gy - ay) / 1.2));
          for (let j = 1; j < n; j++) pts.push(place(cx + ax + ((gx - ax) * j) / n, ay + ((gy - ay) * j) / n));
        }
        pts.push(place(cx + gx, gy));
      });
      for (let i = 0; i < pts.length; i++) {
        circle(p, pts[i][0], pts[i][1], weight);
        if (i === 0) continue;
        const [ax, ay] = pts[i - 1];
        const [bx, by] = pts[i];
        const len = Math.hypot(bx - ax, by - ay) || 1;
        const nx = (-(by - ay) / len) * weight;
        const ny = ((bx - ax) / len) * weight;
        // wound as the dots are, so overlaps fill and never cut holes
        poly(p, [ax + nx, ay + ny, ax - nx, ay - ny, bx - nx, by - ny, bx + nx, by + ny]);
      }
    }
    cx += g.w + GAP + track;
  }
  return p;
}

/* ------------------------------------------------------------------ legends */

// what the dies said. his own head (IMP C AVRELIANVS AVG), the reverses of the restorer, the sun
// and the soldiers' concord, the mark of the reformed coin (XXI), the god and lord of Serdica's
// mint, and the rivals: Tetricus at Trier, and at Antioch the boy Vaballathus with his titles
// (vir clarissimus, rex, imperator, dux Romanorum) and his mother as Augusta in 272
const LEGENDS: Readonly<Record<string, string>> = {
  aurelian: 'IMP C AVRELIANVS AVG',
  restitutor: 'RESTITVTOR ORBIS',
  soli: 'SOLI INVICTO',
  oriens: 'ORIENS AVG',
  concordia: 'CONCORDIA MILITVM',
  xxi: 'XXI',
  deo: 'DEO ET DOMINO NATO AVRELIANO AVG',
  tetricus: 'IMP C TETRICVS P F AVG',
  vabalathus: 'VABALATHVS V C R IM D R',
  zenobia: 'S ZENOBIA AVG',
  divo: 'DIVO AVRELIANO',
};

/**
 * a legend round a field 100 units across, centred in the box: the letters' feet toward the
 * middle, read clockwise. a long one is spread most of the way round from the lower left, as an
 * emperor's titles ran; `split` sets the first word up the left side and the rest down the
 * right, leaving the top clear for a figure's head
 */
function ring(pen: Pen, text: string, o: { readonly r?: number; readonly size?: number; readonly split?: boolean } = {}): void {
  const r = o.r ?? 46;
  const size = o.size ?? 7.2;
  const k = size / 6;
  const mid = r - size / 2;
  const at = (start: number, track: number, t: string) =>
    pen.part(
      letters(
        t,
        0.6,
        (x, y) => {
          const a = start + (x * k) / mid;
          const rho = r - y * k;
          return [50 + Math.sin(a) * rho, 50 - Math.cos(a) * rho];
        },
        track,
      ),
      'metal',
    );
  const wide = (t: string) => ((textWidth(t) + RING_TRACK * (t.length - 1)) * k) / mid;
  if (o.split) {
    const words = text.split(' ');
    const first = words[0];
    const rest = words.slice(1).join(' ');
    const gap = 0.55;
    at(-gap / 2 - wide(first), RING_TRACK, first);
    at(gap / 2, RING_TRACK, rest);
    return;
  }
  const natural = wide(text);
  // titles of twenty letters or more fill about 290 degrees, the gap at the bottom; a shorter
  // legend is spaced out round the upper part of the field, as the dies of the 270s cut them,
  // rather than bunched at the top
  const span = text.length >= 20 ? 290 : text.length >= 10 ? 236 : natural;
  const want = Math.max(natural, (span * Math.PI) / 180);
  const gaps = Math.max(1, text.length - 1);
  const track = RING_TRACK + ((want - natural) * mid) / k / gaps;
  at(-want / 2, track, text);
}

const legend: KitArt = {
  id: 'aurelian-legend',
  kind: 'emblem',
  h: 6,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  options: { text: Object.keys(LEGENDS), shape: ['arc', 'split', 'line'] },
  about:
    "a coin's legend in the die's capitals, for Aurelian's radiates and his rivals'. arc runs it clockwise round a field as wide as the box (set h to the field's diameter, the anchor is its middle), from the top or, for twenty letters or more, most of the way round; split sets the first word up the left and the rest down the right; line sets it in a row across the box's middle, for the exergue. text: aurelian, restitutor, soli, oriens, concordia, xxi, deo (Serdica's god and lord), tetricus, vabalathus, zenobia, divo",
  draw(pen, o) {
    const text = LEGENDS[String(o.v.text)] ?? LEGENDS.aurelian;
    if (o.v.shape === 'line') {
      // a row of letters up to 22 units tall across the box's middle
      const w = textWidth(text);
      const k = Math.min(22 / 6, 92 / Math.max(w, 1));
      const x0 = 50 - (w * k) / 2;
      const y0 = 50 - 3 * k;
      pen.part(
        letters(text, 0.62, (x, y) => [x0 + x * k, y0 + y * k]),
        'metal',
      );
      return;
    }
    ring(pen, text, { split: o.v.shape === 'split' });
  },
};

/* ------------------------------------------------------------------ heads */

// the heads of 270 to 274 as the mints struck them: his own radiate head, bristle-bearded, as the
// rulers list draws it; Tetricus radiate and full-bearded; the boy king laurelled; the queen
// diademed, her hair in its knot
const HEADS: Readonly<Record<string, Coin>> = {
  aurelian: { beard: 'stubble', hair: 'short', crown: 'radiate', nose: 'straight', age: 'grown', face: 'lean', metal: 'bronze' },
  tetricus: { beard: 'full', hair: 'short', crown: 'radiate', nose: 'straight', age: 'grown', face: 'round', metal: 'bronze' },
  vabalathus: { beard: 'none', hair: 'short', crown: 'laurel', nose: 'straight', age: 'young', face: 'round', metal: 'bronze' },
  zenobia: { beard: 'none', hair: 'bun', crown: 'diadem', nose: 'straight', age: 'grown', face: 'lean', woman: true, metal: 'bronze' },
};

/**
 * the bust under the head, as the radiates strike it, in the head's own units (the neck's foot at
 * about y 69, between x 35 and 59): the emperors draped and cuirassed, the cloak on the far
 * shoulder pinned with a brooch and the scales of the cuirass on the chest; the queen draped, on
 * the crescent moon the Augustae stood on
 */
function bust(pen: Pen, who: string): void {
  const woman = who === 'zenobia';
  if (woman) {
    const moon = smooth([[20, 74], [30, 88], [50, 94], [70, 88], [80, 74], [72, 84], [50, 89], [28, 84]]);
    pen.part(moon, 'metal');
    pen.line(moon, { w: 0.7, alpha: 0.7 });
  }
  const shape = smooth([[37, 62], [30, 70], [26.5, 78], [29, 85, 1], [50, 87.6], [71, 85, 1], [72.5, 77], [66, 70], [57, 64]]);
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(1.2, 1.4);
  pen.part(shape, 'dark', { alpha: 0.3 });
  ctx.restore();
  pen.part(shape, 'cloth');
  pen.line(shape, { w: 0.8, alpha: 0.8 });
  const folds = P();
  if (woman) {
    // the palla's folds falling from the far shoulder across the breast
    smooth([[31, 72], [42, 79], [58, 80], [68, 76]], false, folds);
    smooth([[29, 79], [44, 85], [62, 84]], false, folds);
    smooth([[40, 68], [48, 74], [62, 73]], false, folds);
    pen.line(folds, { w: 0.75, alpha: 0.75 });
    return;
  }
  // the cloak over the far shoulder and its folds, the brooch that pins it
  smooth([[45, 66], [41, 74], [43, 86]], false, folds);
  smooth([[33, 69], [34, 78], [36, 86]], false, folds);
  smooth([[39, 67], [37, 76], [39, 86]], false, folds);
  pen.line(folds, { w: 0.75, alpha: 0.8 });
  const brooch = circle(P(), 44.5, 69.5, 2.4);
  pen.part(brooch, 'metal');
  pen.line(brooch, { w: 0.6, alpha: 0.8 });
  // the scales of the cuirass on the chest
  const scales = P();
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 5; i++) {
      const x = 50 + i * 4.2 + (row % 2) * 2.1;
      const y = 71 + row * 3.8;
      if (x > 69 - row * 0.6) continue;
      scales.moveTo(x - 2, y);
      scales.quadraticCurveTo(x, y + 3, x + 2, y);
    }
  pen.line(scales, { w: 0.6, alpha: 0.7 });
}

const head: KitArt = {
  id: 'aurelian-head',
  kind: 'emblem',
  h: 6,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  options: { who: Object.keys(HEADS), legend: ['own', 'deo', 'divo', 'none'] },
  about:
    "a coin's face for the coin look, which strikes its own flan, rim and beads: only the head in relief, filling the ring, and its legend round it in real letters. who: aurelian (radiate), tetricus (radiate, bearded), vabalathus (laurelled), zenobia (diademed); legend own (their titles), deo (Serdica's DEO ET DOMINO NATO AVRELIANO AVG), divo (the god's coin after his death) or none. set h to the field's diameter",
  draw(pen, o) {
    const asked = String(o.v.who);
    const who = asked in HEADS ? asked : 'aurelian';
    const sh = coinShapes(HEADS[who]);
    const ctx = pen.ctx;
    ctx.save();
    // the list's head fills its field; here it fills what the ring of letters leaves, as an
    // antoninianus's bust does: its rays just under the legend, the truncation in the gap below
    ctx.translate(-0.5, 2.6);
    bust(pen, who);
    ctx.save();
    ctx.translate(1.2, 1.4);
    pen.part(sh.relief, 'dark', { alpha: 0.3 });
    ctx.restore();
    pen.part(sh.relief, 'gold');
    if (sh.hair) pen.part(sh.hair, 'dark', { alpha: 0.18 });
    if (sh.beard) pen.part(sh.beard, 'dark', { alpha: 0.2 });
    pen.line(sh.face, { w: 0.9, alpha: 0.9 });
    if (sh.hair) pen.line(sh.hair, { w: 0.8, alpha: 0.8 });
    if (sh.beard) pen.line(sh.beard, { w: 0.8, alpha: 0.8 });
    if (sh.crown) pen.line(sh.crown, { w: 0.8, alpha: 0.85 });
    pen.line(sh.lines, { w: 0.8, alpha: 0.8 });
    ctx.restore();
    if (o.v.legend === 'none') return;
    const own = who === 'aurelian' && (o.v.legend === 'deo' || o.v.legend === 'divo') ? String(o.v.legend) : who;
    ring(pen, LEGENDS[own]);
  },
};

/* ------------------------------------------------------------------ hand on hilt */

const hilt: KitArt = {
  id: 'aurelian-hilt',
  kind: 'emblem',
  h: 6,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about:
    "Aurelian's nickname among the soldiers, manu ad ferrum, hand on hilt (Historia Augusta, Aurelian 6.2), as a die might cut it, a device standing alone in the field like the clasped hands of a concord coin: a right fist closed on the grip of a long cavalry sword, the thumb along the top, the forearm coming in from the right with the cuff of the sleeve, the sword in its scabbard hanging below. fills a coin's field",
  draw(pen) {
    // the sword in its scabbard, upright and leaning a little back, from the guard to the chape
    const scab = smooth([[36.5, 52, 1], [47.5, 52, 1], [44.5, 90], [40.5, 94, 1], [35.5, 90]]);
    pen.part(scab, 'leather');
    pen.line(scab, { w: 0.7, alpha: 0.8 });
    const fittings = P();
    poly(fittings, [36, 52, 48, 52, 47.6, 57, 36.3, 57]);
    poly(fittings, [36.6, 66, 46.6, 66, 46.3, 69.4, 36.8, 69.4]);
    poly(fittings, [36.6, 85, 44.4, 85, 40.6, 95]);
    pen.part(fittings, 'metal');
    pen.line(fittings, { w: 0.6, alpha: 0.7 });
    pen.line(smooth([[42, 58], [41.2, 84]], false), { w: 0.6, alpha: 0.6 });
    // the guard, a broad plate, and the pommel, the round knob a cavalry sword ends in
    const guard = smooth([[30, 46.5], [42, 45], [54, 46.5], [54.5, 50.5], [42, 52], [29.5, 50.5]]);
    pen.part(guard, 'metal');
    pen.line(guard, { w: 0.7, alpha: 0.8 });
    const pommel = smooth([[34.5, 16], [42, 12.6], [49.5, 16], [48.5, 21], [42, 22.6], [35.5, 21]]);
    pen.part(pommel, 'metal');
    pen.line(pommel, { w: 0.7, alpha: 0.8 });
    pen.line(smooth([[37.5, 17.2], [42, 15.6], [46.5, 17.2]], false), { w: 0.6, alpha: 0.6 });
    // the forearm in its sleeve, coming in from the right, the cuff at the wrist
    const arm = smooth([[60, 25], [74, 22], [90, 20.5], [93, 26], [93.5, 36], [90, 42], [74, 42.5], [60, 41]]);
    pen.part(arm, 'cloth');
    pen.line(arm, { w: 0.8, alpha: 0.8 });
    const creases = P();
    smooth([[70, 27], [78, 30], [88, 27.5]], false, creases);
    smooth([[72, 37], [80, 34], [89, 36.5]], false, creases);
    pen.line(creases, { w: 0.6, alpha: 0.6 });
    const cuff = smooth([[58, 23.5], [64, 22.8], [65.4, 32], [64.4, 42.6], [58.4, 42.8], [57.2, 33]]);
    pen.part(cuff, 'metal');
    pen.line(cuff, { w: 0.7, alpha: 0.8 });
    // the back of the hand from the wrist to the knuckles
    const hand = smooth([[58, 25], [52, 23.6], [46, 24.4], [44, 33], [45.4, 42], [52, 43.4], [58, 42]]);
    pen.part(hand, 'skin');
    // four fingers curled round the grip, stacked one above the next, their ends rounded
    const fingers = P();
    const rows = [25.2, 29.9, 34.6, 39.3];
    for (const y of rows) {
      smooth([[47.5, y - 0.2], [38, y - 0.5], [33.6, y + 0.9], [33.2, y + 2.4], [34.6, y + 4], [38.5, y + 4.4], [47.5, y + 4.3]], true, fingers);
    }
    pen.part(fingers, 'skin');
    const knuckles = P();
    for (const y of rows) {
      smooth([[48, y], [38.6, y - 0.1], [34.2, y + 1.4]], false, knuckles);
      smooth([[49.5, y + 0.6], [51.2, y + 2.3], [49.6, y + 4.1]], false, knuckles);
    }
    pen.line(knuckles, { w: 0.75, alpha: 0.85 });
    // the thumb laid along the top, its tip toward the pommel
    const thumb = smooth([[58, 26.4], [50, 22.6], [42, 21.4], [37.4, 22.4], [38, 25], [44, 25.4], [52, 27.6]]);
    pen.part(thumb, 'skin');
    pen.line(thumb, { w: 0.75, alpha: 0.85 });
    pen.line(hand, { w: 0.8, alpha: 0.8 });
    // the grip's foot showing under the fist, wound with wire
    const grip = poly(P(), [38.6, 43.8, 45.4, 43.8, 45.6, 45.4, 38.4, 45.4]);
    pen.part(grip, 'wood');
  },
};

/* ------------------------------------------------------------------ the wall and its gate */

const gate: KitArt = {
  id: 'aurelian-gate',
  kind: 'building',
  h: 12,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { unfinished: [true, false] },
  about:
    "Aurelian's wall at one of its gates, as the Porta Appia stood when new, for the coin look (the kit's walls are drawn in one stone and go flat in it): two round-fronted towers with two rows of arched windows and battlements either side of the arch and its gallery, the brick curtain running out both ways with a square tower on each stretch. unfinished leaves the right-hand stretch half built, its top stepped and a scaffold of poles against it",
  draw(pen, o) {
    const W = 260;
    const unfinished = o.v.unfinished !== false;
    const faces = P();
    const shade = P();
    const holes = P();
    const lines = P();
    const merlons = (x0: number, x1: number, y: number, p: Path2D) => {
      for (let x = x0; x + 3.4 <= x1; x += 6.2) p.rect(x, y - 3.6, 3.4, 3.6);
    };
    // the curtain, left; and right, finished or still rising in steps
    faces.rect(0, 50, 92, 50);
    merlons(0.6, 92, 50, faces);
    if (unfinished) {
      poly(faces, [168, 100, 168, 58, 196, 58, 196, 66, 222, 66, 222, 76, 246, 76, 246, 84, W, 84, W, 100]);
    } else {
      faces.rect(168, 50, W - 168, 50);
      merlons(168.6, W, 50, faces);
    }
    // a square tower on each stretch
    const tower = (x: number, top: number) => {
      faces.rect(x, top, 18, 100 - top);
      merlons(x + 0.5, x + 18, top, faces);
      shade.rect(x + 14.5, top, 3.5, 100 - top);
      holes.moveTo(x + 6, top + 14);
      holes.arc(x + 9, top + 14, 3, Math.PI, 0);
      holes.lineTo(x + 12, top + 21);
      holes.lineTo(x + 6, top + 21);
      holes.closePath();
    };
    tower(30, 38);
    if (!unfinished) tower(212, 38);
    // the gate's middle block, its arch and the gallery of windows over it
    faces.rect(112, 32, 36, 68);
    merlons(112.5, 148, 32, faces);
    holes.moveTo(121, 100);
    holes.lineTo(121, 70);
    holes.arc(130, 70, 9, Math.PI, 0);
    holes.lineTo(139, 100);
    holes.closePath();
    for (let i = 0; i < 4; i++) {
      const x = 115.5 + i * 8;
      holes.moveTo(x, 50);
      holes.lineTo(x, 44);
      holes.arc(x + 2.5, 44, 2.5, Math.PI, 0);
      holes.lineTo(x + 5, 50);
      holes.closePath();
    }
    // the two round-fronted towers: lit on the left of each curve, shaded on the right
    for (const x of [86, 146]) {
      faces.rect(x, 22, 28, 78);
      merlons(x + 0.4, x + 28, 22, faces);
      shade.rect(x + 19, 22, 9, 78);
      for (const y of [36, 58]) {
        for (const dx of [6, 15]) {
          holes.moveTo(x + dx, y + 8);
          holes.lineTo(x + dx, y + 3);
          holes.arc(x + dx + 3, y + 3, 3, Math.PI, 0);
          holes.lineTo(x + dx + 6, y + 8);
          holes.closePath();
        }
      }
      // the curve's courses bow a little, as a round face seen straight on
      for (let y = 26; y < 100; y += 5) {
        lines.moveTo(x, y);
        lines.quadraticCurveTo(x + 14, y + 1.4, x + 28, y);
      }
    }
    // the brick courses of the curtain and the gate
    for (let y = 54; y < 100; y += 4.5) {
      lines.moveTo(0, y);
      lines.lineTo(86, y);
      lines.moveTo(174, y);
      lines.lineTo(unfinished ? (y < 66 ? 196 : y < 76 ? 222 : y < 84 ? 246 : W) : W, y);
    }
    for (let y = 36; y < 100; y += 4.5) {
      lines.moveTo(114, y);
      lines.lineTo(146, y);
    }
    pen.part(faces, 'marble');
    pen.part(shade, 'stone', { alpha: 0.55 });
    pen.part(holes, 'dark');
    pen.line(lines, { w: 0.35, alpha: 0.45 });
    // the scaffold of poles and ledgers against the half-built stretch
    if (unfinished) {
      const poles = P();
      for (const x of [200, 214, 228, 242, 254]) poles.rect(x, 52, 1.2, 48);
      for (const y of [56, 70]) poles.rect(196, y, 60, 1.1);
      pen.part(poles, 'wood');
      pen.line(poles, { w: 0.4, alpha: 0.6 });
    }
  },
};

/* ------------------------------------------------------------------ the chain */

const chain: KitArt = {
  id: 'aurelian-chain',
  kind: 'prop',
  h: 0.4,
  aspect: 4,
  anchor: [0, 0.1],
  poses: { still: 1 },
  about:
    'a gold chain hanging slack between two hands, as the Historia Augusta chains Zenobia in the triumph (Thirty Tyrants 30.26): its links alternately flat and edge on along the curve, from the anchor at the top left to the top right of a box four times as wide as it is tall. set h so the width spans the gap between the hands',
  draw(pen) {
    // few links and heavy ones: at the size a figure's hands set, finer links strike as a thread
    const n = 13;
    const pts: Pt[] = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      // a catenary's sag, near enough a parabola at this slack
      pts.push([10 + u * 380, 16 + 56 * 4 * u * (1 - u)]);
    }
    const links = P();
    const holes = P();
    const edges = P();
    for (let i = 0; i < n; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      const cx = (ax + bx) / 2;
      const cy = (ay + by) / 2;
      const rot = Math.atan2(by - ay, bx - ax);
      const len = Math.hypot(bx - ax, by - ay) * 0.62;
      if (i % 2 === 0) {
        // a flat link: an oval ring, its hole sunk
        ell(links, cx, cy, len, len * 0.62, rot);
        ell(holes, cx, cy, len * 0.58, len * 0.24, rot);
      } else {
        // an edge-on link: a short thick bar
        ell(edges, cx, cy, len * 1.08, len * 0.3, rot);
      }
    }
    pen.part(links, 'gold');
    pen.part(holes, 'dark', { alpha: 0.8 });
    pen.part(edges, 'gold');
    pen.line(edges, { w: 0.9, alpha: 0.6 });
  },
};

export const ARTS: readonly KitArt[] = [legend, head, hilt, gate, chain];
