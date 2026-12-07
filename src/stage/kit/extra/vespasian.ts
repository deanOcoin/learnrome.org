import type { Coin } from '../../../rulers/types';
import { coinShapes } from '../figures/coin';
import { smooth, type P as Pt } from '../figures/geom';
import type { KitArt, Pen } from '../types';
import { P, circle, poly } from '../world/g';

/**
 * drawings made for Vespasian's story, in the coin look: the legends his mint and his rivals'
 * cut round the heads and under the scenes, in the die's capitals (IVDAEA CAPTA, S C, the four
 * emperors of 69, and DIVVS when his son made him a god). the kit finds this file by its glob.
 */

/* ------------------------------------------------------------------ letters */

// roman capitals as strokes on a grid about 4 wide and 6 tall, y down, each a list of polylines,
// after the ones Sulla's boards are written in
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

// what the dies said. the reverse of 71 (Judaea taken; S C, by the senate's decree, on every
// bronze), the heads of 68 to 69 as their own mints titled them, his own of 71, and the god's
const LEGENDS: Readonly<Record<string, string>> = {
  'iudaea-capta': 'IVDAEA CAPTA',
  sc: 'S C',
  galba: 'SER GALBA IMP CAESAR AVG TR P',
  otho: 'IMP M OTHO CAESAR AVG TR P',
  vitellius: 'A VITELLIVS GERM IMP AVG TR P',
  vespasian: 'IMP CAES VESPASIAN AVG P M TR P P P COS III',
  divus: 'DIVVS AVGVSTVS VESPASIANVS',
};

/**
 * a legend round a field 100 units across, centred in the box: the letters' feet toward the
 * middle, read clockwise. a long one is spread most of the way round from the lower left, as an
 * emperor's titles ran; `split` sets the first word up the left side and the rest down the
 * right, leaving the top clear, as IVDAEA | CAPTA sits either side of the palm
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
  if (o.split) {
    const words = text.split(' ');
    const first = words[0];
    const rest = words.slice(1).join(' ');
    const gap = 0.5;
    const wide = (t: string) => ((textWidth(t) + RING_TRACK * (t.length - 1)) * k) / mid;
    at(-gap / 2 - wide(first), RING_TRACK, first);
    at(gap / 2, RING_TRACK, rest);
    return;
  }
  const w = textWidth(text) + RING_TRACK * (text.length - 1);
  const natural = (w * k) / mid;
  // titles of twenty letters or more fill about 290 degrees, the gap at the bottom
  const want = text.length >= 20 ? Math.max(natural, (290 * Math.PI) / 180) : natural;
  const gaps = Math.max(1, text.length - 1);
  const track = RING_TRACK + ((want - natural) * mid) / k / gaps;
  at(-want / 2, track, text);
}

const legend: KitArt = {
  id: 'vespasian-legend',
  kind: 'emblem',
  h: 6,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  options: { text: Object.keys(LEGENDS), shape: ['arc', 'split', 'line'] },
  about:
    "a coin's legend in the die's capitals. arc runs it clockwise round a field as wide as the box (set h to the field's diameter, the anchor is its middle), from the top or, for an emperor's long titles, most of the way round; split sets the first word up the left and the rest down the right (IVDAEA | CAPTA either side of a palm); line sets it in a row across the box's middle, for the exergue. text: iudaea-capta, sc, galba, otho, vitellius, vespasian (his titles of 71), divus",
  draw(pen, o) {
    const text = LEGENDS[String(o.v.text)] ?? LEGENDS['iudaea-capta'];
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

// the heads of 68 to 79 as the rulers list strikes them
const HEADS: Readonly<Record<string, Coin>> = {
  vespasian: { beard: 'none', hair: 'bald', crown: 'laurel', nose: 'hooked', age: 'old', face: 'round', metal: 'bronze' },
  galba: { beard: 'none', hair: 'bald', crown: 'laurel', nose: 'hooked', age: 'old', face: 'lean', metal: 'bronze' },
  otho: { beard: 'none', hair: 'curls', crown: 'none', nose: 'straight', age: 'grown', face: 'round', metal: 'bronze' },
  vitellius: { beard: 'none', hair: 'short', crown: 'laurel', nose: 'straight', age: 'grown', face: 'heavy', metal: 'bronze' },
};

/**
 * Galba as his own coins strike him, so he is not taken for Vespasian (the shared shapes give the
 * two old, bald, laurelled men nearly one profile): the great hooked nose (Suetonius, Galba 21)
 * hanging over the lip, the chin thrust out, the old man's scrawny neck with its cords and its
 * Adam's apple, the hollow cheek and the lined eye. in the shapes' own frame (coin.ts: a head unit
 * is 1.52 of the box's, the pivot at 47.4, 54), raised where they fill and struck where they line
 */
function galbaShapes(): { fill: Path2D; edge: Path2D; lines: Path2D } {
  const H = (x: number, y: number): Pt => [47.4 + x * 1.52, 54 + y * 1.52];
  const at = (pts: readonly Pt[]): Pt[] => pts.map(([x, y]) => H(x, y));
  const fill = new Path2D();
  const edge = new Path2D();
  const lines = new Path2D();
  // the nose: from the root of the brow out over a high bridge to a tip that hooks down past the
  // lip line; it covers the shared nose and its outline entirely
  const nose: Pt[] = [
    [10.5, -10.6],
    [12.9, -9.5],
    [14.9, -7],
    [15.7, -4.7],
    [14.9, -3.1],
    [13.4, -3.2],
    [12.1, -3.4],
  ];
  smooth(at([...nose, [10.9, -4.6], [10.2, -7.4]]), true, fill);
  smooth(at(nose), false, edge);
  smooth(at([[13.8, -3.9], [13, -4.7], [12.3, -4.2]]), false, lines);
  // the chin, thrust forward and down from under the lip
  const chin: Pt[] = [
    [10.7, -0.3],
    [12, 1.4],
    [12, 3.3],
    [10.6, 4.7],
    [8.5, 5.3],
  ];
  smooth(at([...chin, [7.5, 4], [8.8, 0.5]]), true, fill);
  smooth(at(chin), false, edge);
  // the Adam's apple on the throat
  const apple: Pt[] = [
    [5.3, 6.2],
    [6.9, 7.2],
    [7.1, 8.7],
    [5.7, 9.9],
  ];
  smooth(at([...apple, [4.4, 8.8], [4.4, 7.2]]), true, fill);
  smooth(at(apple), false, edge);
  // the cords of the neck under the jaw (the shared lines already hollow his cheek), a bag under
  // the eye, lines at its corner
  smooth(at([[2.2, 8.6], [3, 11.4], [4.4, 14.8]]), false, lines);
  smooth(at([[4.3, 9.6], [4.8, 11.6]]), false, lines);
  smooth(at([[6.8, -8.1], [8.1, -7.4], [9.5, -7.9]]), false, lines);
  smooth(at([[5.9, -10], [4.7, -10.5]]), false, lines);
  smooth(at([[5.9, -9.1], [4.6, -8.7]]), false, lines);
  return { fill, edge, lines };
}

const head: KitArt = {
  id: 'vespasian-head',
  kind: 'emblem',
  h: 6,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  options: { who: Object.keys(HEADS), legend: ['own', 'divus', 'none'] },
  about:
    "a coin's face for the coin look, which strikes its own flan, rim and beads: only the laureate head in relief (the rulers list's shapes, filling the ring) and its legend round it in real letters. who: vespasian, galba, otho, vitellius; legend own (their titles), divus (DIVVS AVGVSTVS VESPASIANVS) or none. set h to the field's diameter",
  draw(pen, o) {
    const asked = String(o.v.who);
    const who = asked in HEADS ? asked : 'vespasian';
    const sh = coinShapes(HEADS[who]);
    const own = who === 'galba' ? galbaShapes() : null;
    const ctx = pen.ctx;
    ctx.save();
    // the list's head fills its field; here it fills what the ring of letters leaves, as a
    // sestertius's bust does: its crown just under the legend, the truncation in the gap below
    ctx.translate(-0.5, 2);
    ctx.save();
    ctx.translate(1.2, 1.4);
    pen.part(sh.relief, 'dark', { alpha: 0.3 });
    if (own) pen.part(own.fill, 'dark', { alpha: 0.3 });
    ctx.restore();
    pen.part(sh.relief, 'gold');
    if (sh.hair) pen.part(sh.hair, 'dark', { alpha: 0.18 });
    if (sh.beard) pen.part(sh.beard, 'dark', { alpha: 0.18 });
    pen.line(sh.face, { w: 0.9, alpha: 0.9 });
    if (own) {
      // raised over the shared profile, hiding its nose and chin, then outlined as it is
      pen.part(own.fill, 'gold');
      pen.line(own.edge, { w: 0.9, alpha: 0.9 });
      pen.line(own.lines, { w: 0.7, alpha: 0.75 });
    }
    if (sh.hair) pen.line(sh.hair, { w: 0.8, alpha: 0.8 });
    if (sh.beard) pen.line(sh.beard, { w: 0.8, alpha: 0.8 });
    if (sh.crown) pen.line(sh.crown, { w: 0.8, alpha: 0.85 });
    pen.line(sh.lines, { w: 0.8, alpha: 0.8 });
    ctx.restore();
    const which = o.v.legend === 'none' ? null : o.v.legend === 'divus' ? 'divus' : who;
    if (which) ring(pen, LEGENDS[which]);
  },
};

/* ------------------------------------------------------------------ the amphitheatre */

/** a point on an ellipse round (cx, cy), at angle a from the right, y down */
const onEllipse = (cx: number, cy: number, rx: number, ry: number, a: number): Pt => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];

function ellipsePath(p: Path2D, cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = Math.PI * 2, move = true): Path2D {
  const n = 64;
  for (let i = 0; i <= n; i++) {
    const [x, y] = onEllipse(cx, cy, rx, ry, a0 + ((a1 - a0) * i) / n);
    if (i === 0 && move) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  return p;
}

const amphitheatre: KitArt = {
  id: 'vespasian-amphitheatre',
  kind: 'building',
  h: 48,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the Flavian amphitheatre as Titus's sestertius of 80 shows it, from above and in front: the outer wall's near half in three tiers of arches and the attic, the seats inside ring on ring with the crowd in them, the arena's floor in the middle",
  draw(pen) {
    const cx = 75;
    const top = 30;
    const rx = 70;
    const ry = 24;
    const wall = 44;
    const attic = wall * 0.2;
    const storey = (wall - attic) / 3;
    // the bowl: seats from the rim down to the arena, each ring a little lower than the last
    const bowl = ellipsePath(P(), cx, top, rx - 1.5, ry - 0.6);
    bowl.closePath();
    pen.part(bowl, 'stone');
    const rings = P();
    const crowd = P();
    for (let i = 1; i <= 7; i++) {
      const k = i / 8;
      const rrx = rx - 3 - k * 34;
      const rry = ry - 1.5 - k * 12;
      const cy = top + k * 7;
      ellipsePath(rings, cx, cy, rrx, rry);
      // the people in the seats, a bead every few units round the ring
      const n = Math.round(rrx * 0.9);
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2 + i * 0.37;
        const [x, y] = onEllipse(cx, cy + 1.4, rrx - 1.2, rry - 0.6, a);
        circle(crowd, x, y, 0.75);
      }
    }
    pen.part(crowd, 'cloth');
    pen.line(rings, { w: 0.45, alpha: 0.8 });
    // the arena's sand
    const arena = ellipsePath(P(), cx, top + 8.6, 31, 9.4);
    arena.closePath();
    pen.part(arena, 'earth');
    pen.line(arena, { w: 0.6 });
    // the far side's wall top, seen over the seats
    const back = ellipsePath(P(), cx, top, rx, ry, Math.PI, Math.PI * 2);
    ellipsePath(back, cx, top - 3.4, rx, ry, Math.PI * 2, Math.PI, false);
    back.closePath();
    pen.part(back, 'marble');
    // the near half of the outer wall, from its rim down to the ground
    const front = ellipsePath(P(), cx, top, rx, ry, 0, Math.PI);
    ellipsePath(front, cx, top + wall, rx, ry, Math.PI, 0, false);
    front.closePath();
    pen.part(front, 'marble');
    // the cornices between the storeys
    const lines = P();
    for (const y of [attic, attic + storey, attic + storey * 2]) ellipsePath(lines, cx, top + y, rx, ry, 0, Math.PI);
    ellipsePath(lines, cx, top, rx, ry, 0, Math.PI);
    pen.line(lines, { w: 0.6 });
    // the arches, narrowing toward the sides as the wall turns away, and the attic's windows
    const holes = P();
    const bays = 20;
    for (let j = 0; j < bays; j++) {
      const a = ((j + 0.5) / bays) * Math.PI;
      const turn = Math.sin(a);
      const x = cx + Math.cos(a) * rx;
      const w = ((Math.PI * rx) / bays) * turn * 0.56;
      if (w < 0.9) continue;
      const y0 = top + Math.sin(a) * ry;
      for (let i = 0; i < 3; i++) {
        const st = y0 + attic + i * storey;
        const sp = st + storey * 0.28 + w / 2;
        const sill = st + storey * 0.94;
        holes.moveTo(x - w / 2, sill);
        holes.lineTo(x - w / 2, sp);
        holes.arc(x, sp, w / 2, Math.PI, 0);
        holes.lineTo(x + w / 2, sill);
        holes.closePath();
      }
      if (j % 2 === 0) holes.rect(x - w * 0.3, y0 + attic * 0.34, w * 0.6, attic * 0.34);
    }
    pen.part(holes, 'dark');
  },
};

/* ------------------------------------------------------------------ Judaea mourning */

const mourner: KitArt = {
  id: 'vespasian-mourner',
  kind: 'figure',
  h: 1.55,
  aspect: 0.95,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'Judaea as the IVDAEA CAPTA coins of 71 show her: a woman seated on a heap of captured arms under the palm, veiled, bent forward, her elbow on her raised knee and her bowed head resting on her hand',
  draw(pen) {
    // the arms she sits on: a cuirass laid down and a round shield leaning against it
    const arms = smooth([[6, 99, 1], [8, 82], [18, 72], [34, 70], [44, 76], [46, 99, 1]]);
    pen.part(arms, 'metal');
    const shield = circle(P(), 20, 86, 12.5);
    pen.part(shield, 'metal');
    const boss = P();
    circle(boss, 20, 86, 4.2);
    circle(boss, 20, 86, 9.5);
    pen.line(boss, { w: 0.7 });
    // the robe from the hips over the drawn-up knee to the feet
    const robe = smooth([[30, 78], [44, 70], [60, 62], [72, 60], [78, 66], [82, 84], [86, 99, 1], [36, 99, 1], [30, 90]]);
    pen.part(robe, 'cloth');
    // the body bent forward under the veil, which falls from the head down her back
    const veil = smooth([[60, 26], [50, 28], [40, 38], [32, 54], [27, 72], [30, 84], [40, 80], [50, 62], [58, 50], [64, 40], [66, 30]]);
    pen.part(veil, 'cloak');
    // the face, bowed, and the hand it rests on
    const face = smooth([[62, 30], [69, 32], [72, 38], [70, 44], [65, 46], [60, 42], [59, 35]]);
    pen.part(face, 'skin');
    // the arm from the shoulder down to the elbow on the knee, the forearm up to the face
    const arm = smooth([[52, 44], [60, 54], [68, 62], [73, 60], [72, 50], [70, 44], [66, 42], [68, 50], [66, 56], [58, 48], [54, 40]]);
    pen.part(arm, 'cloth');
    const hand = smooth([[64, 41], [70, 40], [72, 44], [68, 47], [64, 45]]);
    pen.part(hand, 'skin');
    // the folds of the robe and the veil's edge
    const folds = P();
    smooth([[44, 78], [56, 84], [70, 90]], false, folds);
    smooth([[40, 86], [58, 92], [76, 96]], false, folds);
    smooth([[46, 36], [40, 52], [34, 70]], false, folds);
    smooth([[62, 66], [74, 78]], false, folds);
    pen.line(folds, { w: 0.8, alpha: 0.85 });
  },
};

export const ARTS: readonly KitArt[] = [legend, head, amphitheatre, mourner];
