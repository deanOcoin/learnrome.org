import { smooth, strip, type P as Pt } from '../figures/geom';
import type { KitArt } from '../types';
import { P, TAU, detail, ell, poly, rng, seg } from '../world/g';

/**
 * drawings for Marcus Aurelius's story that the shared kit lacks: the inside of his leather tent
 * on the Danube, his own hand at the wax tablets he kept his notes on (first person), the rain god
 * of his column, and the stretch of the column's shaft the god is carved on.
 */

const still = { still: 1 } as const;

/* ------------------------------------------------------------------ Greek capitals */

/**
 * the capitals a Greek hand of his day wrote, as strokes in a box one letter tall (y down):
 * polylines, and ovals as [cx, cy, rx, ry]. keyed by a Latin letter (Q theta, C chi, X xi,
 * W omega, H eta, U upsilon), since the source files carry no Greek letters
 */
const GLYPHS: Readonly<Record<string, { readonly w: number; readonly lines: readonly (readonly number[])[]; readonly ovals?: readonly (readonly number[])[] }>> = {
  A: { w: 0.8, lines: [[0, 1, 0.4, 0, 0.8, 1], [0.2, 0.6, 0.6, 0.6]] },
  C: { w: 0.7, lines: [[0, 0, 0.7, 1], [0.7, 0, 0, 1]] },
  D: { w: 0.8, lines: [[0, 1, 0.4, 0, 0.8, 1, 0, 1]] },
  E: { w: 0.55, lines: [[0.55, 0, 0, 0, 0, 1, 0.55, 1], [0, 0.5, 0.42, 0.5]] },
  G: { w: 0.55, lines: [[0, 1, 0, 0, 0.55, 0]] },
  H: { w: 0.6, lines: [[0, 0, 0, 1], [0.6, 0, 0.6, 1], [0, 0.5, 0.6, 0.5]] },
  I: { w: 0.12, lines: [[0.05, 0, 0.05, 1]] },
  K: { w: 0.6, lines: [[0, 0, 0, 1], [0.55, 0, 0, 0.55], [0.18, 0.42, 0.6, 1]] },
  L: { w: 0.8, lines: [[0, 1, 0.4, 0, 0.8, 1]] },
  M: { w: 0.8, lines: [[0, 1, 0, 0, 0.4, 0.62, 0.8, 0, 0.8, 1]] },
  N: { w: 0.62, lines: [[0, 1, 0, 0, 0.62, 1, 0.62, 0]] },
  O: { w: 0.8, lines: [], ovals: [[0.4, 0.5, 0.38, 0.5]] },
  P: { w: 0.65, lines: [[0, 1, 0, 0, 0.65, 0, 0.65, 1]] },
  Q: { w: 0.8, lines: [[0.14, 0.5, 0.66, 0.5]], ovals: [[0.4, 0.5, 0.38, 0.5]] },
  R: { w: 0.55, lines: [[0, 1, 0, 0, 0.32, 0, 0.5, 0.08, 0.55, 0.25, 0.5, 0.42, 0.32, 0.5, 0, 0.5]] },
  S: { w: 0.6, lines: [[0.6, 0, 0, 0, 0.34, 0.5, 0, 1, 0.6, 1]] },
  T: { w: 0.7, lines: [[0, 0, 0.7, 0], [0.35, 0, 0.35, 1]] },
  U: { w: 0.7, lines: [[0, 0, 0.35, 0.5, 0.7, 0], [0.35, 0.5, 0.35, 1]] },
  W: { w: 0.9, lines: [[0, 1, 0.25, 1, 0.12, 0.78, 0.06, 0.5, 0.15, 0.2, 0.45, 0, 0.75, 0.2, 0.84, 0.5, 0.78, 0.78, 0.65, 1, 0.9, 1]] },
  X: { w: 0.6, lines: [[0, 0, 0.6, 0], [0.1, 0.5, 0.5, 0.5], [0, 1, 0.6, 1]] },
};

// the opening of Meditations 5.1, transliterated letter for letter: at dawn, when you get up
// unwillingly, have this ready: I am rising to do a human being's work... or was I made to lie
// under the blankets and keep warm? but this is nicer. were you born for pleasure, then: in a
// word, to be acted on, or to act? the end is Leopold's text (Perseus). the tablets hold about
// 310 letters: shorter, and the right leaf started the passage over again
const TEXT =
  'ORQROU OTAN DUSOKNWS EXEGEIRH PROCEIRON ESTW OTI EPI ANQRWPOU ERGON EGEIROMAI TI OUN ETI DUSKOLAINW EI POREUOMAI EPI TO POIEIN WN ENEKEN GEGONA KAI WN CARIN PROHGMAI EIS TON KOSMON H EPI TOUTO KATESKEUASMAI INA KATAKEIMENOS EN STRWMATIOIS EMAUTON QALPW ALLA TOUTO HDION PROS TO HDESQAI OUN GEGONAS OLWS DE SU PROS PEISIN H PROS ENERGEIAN ';

/**
 * the text laid along a line from x0 toward x1 at baseline y, letters h tall, starting at the
 * text's character `from`: each letter leans and sits a little off the line, as a hand writes.
 * returns where the text and the line got to
 */
function greek(p: Path2D, from: number, x0: number, x1: number, y: number, h: number, seed: number): { next: number; x: number } {
  const r = rng(seed, 7);
  let x = x0;
  let i = from;
  for (let guard = 0; guard < 400; guard++) {
    const ch = TEXT[i % TEXT.length];
    if (ch === ' ') {
      if (x > x0) x += 0.5 * h;
      i++;
      if (x > x1) break;
      continue;
    }
    const g = GLYPHS[ch];
    if (!g) {
      i++;
      continue;
    }
    if (x + g.w * h > x1) break;
    const lean = (r() - 0.5) * 0.14;
    const dy = (r() - 0.5) * 0.1 * h;
    const pt = (u: number, v: number): Pt => [x + u * h + (1 - v) * lean * h, y - h + v * h + dy];
    for (const l of g.lines) {
      const a = pt(l[0], l[1]);
      p.moveTo(a[0], a[1]);
      for (let k = 2; k < l.length - 1; k += 2) {
        const b = pt(l[k], l[k + 1]);
        p.lineTo(b[0], b[1]);
      }
    }
    for (const o of g.ovals ?? []) {
      const c = pt(o[0], o[1]);
      p.moveTo(c[0] + o[2] * h, c[1]);
      p.ellipse(c[0], c[1], o[2] * h, o[3] * h, 0, 0, TAU);
    }
    x += g.w * h + 0.24 * h;
    i++;
  }
  return { next: i, x };
}

/* ------------------------------------------------------------------ the tent */

/**
 * the inside of a leather tent's end wall, its door open on the night: a wall of sewn hides
 * filling the box, a gabled door in the middle with its flaps tied back. stand it a few metres
 * in front of a first-person camera and the camp shows through the door
 */
const tent: KitArt = {
  id: 'marcus-aurelius-tent',
  kind: 'building',
  h: 6,
  aspect: 2.4,
  anchor: [0.5, 1],
  poses: still,
  about:
    "the inside of the emperor's leather tent on the Danube: the end wall of sewn hides filling the view, a tall door in the middle with its flaps tied back, so the night camp shows through it",
  draw(pen) {
    // the door: a gable from the floor, 60 units across at its foot, its peak high above the view
    const D0 = 90;
    const D1 = 150;
    const APEX: Pt = [120, 6];
    const doorX = (y: number, side: -1 | 1) => (side < 0 ? D0 + (APEX[0] - D0) * ((100 - y) / (100 - APEX[1])) : D1 - (D1 - APEX[0]) * ((100 - y) / (100 - APEX[1])));
    const wall = P();
    poly(wall, [0, 0, 240, 0, 240, 100, 0, 100]);
    // the door cut the other way round, so it is a hole in the wall
    poly(wall, [D0, 100, D1, 100, APEX[0], APEX[1]]);
    pen.part(wall, 'cloth2');
    pen.ctx.save();
    pen.ctx.clip(wall);
    // the hides, each a panel a little darker or lighter, sewn edge to edge
    const r = rng(11, 3);
    for (let x = 0; x < 240; x += 15) {
      const panel = P();
      poly(panel, [x, 0, x + 15, 0, x + 15.6, 100, x - 0.4, 100]);
      pen.part(panel, 'dark', { alpha: 0.02 + r() * 0.06 });
    }
    const seams = P();
    for (let x = 0; x <= 240; x += 15) {
      seg(seams, x, 0, x + 0.6, 100);
      // the stitches along each seam
      for (let y = 2; y < 100; y += 3.2) seg(seams, x - 0.7, y, x + 1.3, y + 0.9);
    }
    detail(pen, seams, 3, 0.3, 0.7);
    // the lamp is low and near: the wall darkens upward and toward the corners
    for (let k = 0; k < 6; k++) {
      const band = P();
      poly(band, [0, 0, 240, 0, 240, 40 - k * 6, 0, 40 - k * 6]);
      pen.part(band, 'dark', { alpha: 0.045 });
    }
    for (const side of [-1, 1] as const) {
      const edge = P();
      const x0 = side < 0 ? 0 : 240;
      poly(edge, [x0, 0, x0 - side * 48, 0, x0 - side * 30, 100, x0, 100]);
      pen.part(edge, 'dark', { alpha: 0.12 });
    }
    pen.ctx.restore();
    // the hem round the door, under the flaps
    const hem = P();
    poly(hem, [D0, 100, APEX[0], APEX[1], D1, 100], false);
    pen.line(hem, { w: 0.6 });
    // the flaps, pulled out to either side and tied back, then falling to the floor: s is outward
    for (const s of [-1, 1] as const) {
      const ex = (y: number) => doorX(y, s);
      const tie: Pt = [ex(52) + s * 11, 52];
      const flap = P();
      smooth(
        [
          [ex(8), 8],
          [ex(24) + s * 2.4, 24],
          [ex(40) + s * 6.5, 40],
          [tie[0] - s * 3.2, tie[1]],
          [ex(64) + s * 6.4, 64],
          [ex(82) + s * 3.4, 82],
          [ex(100) + s * 2, 100, 1],
          [ex(100) + s * 17, 100, 1],
          [tie[0] + s * 6.5, 80],
          [tie[0] + s * 3.4, 62],
          [tie[0] + s * 2.4, tie[1] - 0.6],
          [ex(36) + s * 15, 36],
          [ex(18) + s * 9, 18],
          [ex(9) + s * 3, 9],
        ],
        true,
        flap,
      );
      pen.part(flap, 'leather');
      pen.line(flap, { w: 0.5 });
      // its folds, gathered into the tie and spreading out below it
      const folds = P();
      for (const k of [0.2, 0.45, 0.7]) {
        smooth(
          [
            [ex(12) + s * (1 + k * 10), 12 + k * 3],
            [tie[0] + s * (k * 4 - 2.4), tie[1]],
            [ex(100) + s * (3 + k * 13), 100],
          ],
          false,
          folds,
        );
      }
      pen.line(folds, { w: 0.35, alpha: 0.75 });
      // the cord round the gathered hide, to a peg in the wall
      const cord = P();
      ell(cord, tie[0], tie[1], 5, 1.4, s * 0.15);
      pen.part(cord, 'rope');
      pen.line(cord, { w: 0.3 });
      const peg = P();
      seg(peg, tie[0] + s * 4.6, tie[1] - 0.2, tie[0] + s * 12, tie[1] - 1.8);
      pen.line(peg, { w: 0.55, alpha: 0.9 });
    }
  },
};

/* ------------------------------------------------------------------ his tablets, in first person */

/**
 * first person at the camp table: a pair of wax tablets lying open, written in Greek capitals,
 * his hand with the stylus at the line, a clay lamp burning beyond. the view's middle holds the
 * lamp's flame and the nib, which is all an upright phone keeps of it
 */
const tablets: KitArt = {
  id: 'marcus-aurelius-tablets',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { write: 8, still: 1, rest: 1, out: 1 },
  about:
    'first person at his camp table on the Danube: a pair of wax tablets written in Greek capitals (the opening of Meditations 5.1), his hand with the stylus at the line, a clay lamp burning beyond; rest lays the stylus down and takes the hand away, out puts the lamp out',
  draw(pen, o) {
    const ph = o.pose === 'write' ? o.frame / Math.max(1, o.frames) : 0.45;
    const hand = o.pose === 'write' || o.pose === 'still';
    const lit = o.pose !== 'out';
    // seen from his stool: the table's far edge across the view, the tablets in perspective
    const VP: Pt = [89, 8];
    const NEAR = 97;
    const FAR = 66;
    const at = (xNear: number, y: number) => VP[0] + (xNear - VP[0]) * ((y - VP[1]) / (NEAR - VP[1]));
    const table = P();
    poly(table, [-2, 61, 180, 61, 180, 101, -2, 101]);
    pen.part(table, 'wood');
    const planks = P();
    for (let x = -120; x < 300; x += 24) seg(planks, at(x, 61), 61, x, 101);
    for (const y of [61.6, 62.4]) seg(planks, -2, y, 180, y);
    detail(pen, planks, 2.4, 0.3, 0.6);
    const grain = P();
    const gr = rng(5, 1);
    for (let k = 0; k < 26; k++) {
      const x = -60 + gr() * 300;
      const y = 64 + gr() * 34;
      seg(grain, at(x, y), y, at(x + 2 + gr() * 3, y + 3), y + 3);
    }
    detail(pen, grain, 2, 0.2, 0.45);
    // the lamp, beyond the tablets: a round clay lamp, its nozzle toward the middle of the view
    const lamp = P();
    ell(lamp, 67, 63.4, 8, 2.7);
    pen.part(lamp, 'earth');
    const side = P();
    poly(side, [59, 63.4, 59, 65.4, 75, 65.4, 75, 63.4]);
    pen.part(side, 'earth');
    pen.part(side, 'dark', { alpha: 0.25 });
    const nozzle = P();
    smooth(
      [
        [72, 62.2],
        [79.5, 61.4],
        [81.4, 62.3],
        [80.4, 64.2],
        [73, 64.8],
      ],
      true,
      nozzle,
    );
    pen.part(nozzle, 'earth');
    const top = P();
    ell(top, 66.4, 63.2, 4.6, 1.5);
    pen.part(top, 'earth');
    pen.line(top, { w: 0.3 });
    const holes = P();
    ell(holes, 66.4, 63.3, 0.9, 0.35);
    ell(holes, 80, 62.4, 0.7, 0.3);
    pen.part(holes, 'dark');
    const handle = P();
    ell(handle, 57.8, 62.6, 1.7, 1.4);
    pen.line(handle, { w: 0.6 });
    pen.line(lamp, { w: 0.35 });
    if (lit) {
      pen.glow(80.2, 55.5, 18, pen.colour('fire'), 0.45);
      // one tongue, as an oil lamp burns, nearly still and leaning a little as the air moves. the
      // kit's three-tongued fire read as a crown here once the ink outlined it
      const sway = Math.sin(ph * TAU) * 0.35;
      const tall = 8.2 + Math.sin(ph * TAU * 2) * 0.35;
      const tongue = P();
      tongue.moveTo(80.1, 62.5);
      tongue.bezierCurveTo(78.1, 62.3, 78.5, 58.6, 80.1 + sway, 62.5 - tall);
      tongue.bezierCurveTo(81.7, 58.6, 82.1, 62.3, 80.1, 62.5);
      tongue.closePath();
      pen.part(tongue, 'fire');
      const core = P();
      core.moveTo(80.1, 62.5);
      core.bezierCurveTo(79.2, 62.4, 79.4, 60.6, 80.1 + sway * 0.5, 62.5 - tall * 0.42);
      core.bezierCurveTo(80.8, 60.6, 81, 62.4, 80.1, 62.5);
      core.closePath();
      pen.part(core, 'fire', { pigment: 'flame' });
    } else {
      // the wick still smoking
      const smoke = P();
      smooth(
        [
          [80, 62],
          [80.6, 58],
          [79.4, 54],
          [81, 49],
          [80.2, 44],
          [82, 38],
        ],
        false,
        smoke,
      );
      pen.line(smoke, { w: 0.35, alpha: 0.55 });
      pen.glow(80, 62, 1.6, pen.colour('fire'), 0.7);
    }
    // the books already done, closed, stacked beyond the right-hand tablet
    for (let k = 0; k < 3; k++) {
      const y = 64.6 - k * 1.5;
      const book = P();
      poly(book, [113 + k * 0.6, y, 141 - k * 0.3, y, 142 - k * 0.3, y - 1.5, 114 + k * 0.6, y - 1.5]);
      pen.part(book, 'wood');
      pen.line(book, { w: 0.25 });
    }
    const cord = P();
    seg(cord, 127, 60, 127.4, 64.8);
    pen.line(cord, { w: 0.4 });
    // the two leaves, hinged in the middle, their wax inside a raised frame
    const leaves: [number, number][] = [
      [37, 87.2],
      [90.8, 141],
    ];
    const shadow = P();
    poly(shadow, [at(141, FAR) + 0.8, FAR + 0.8, at(143, NEAR) + 2.2, NEAR + 1.2, at(38, NEAR) + 1.6, NEAR + 1.4]);
    pen.part(shadow, 'dark', { alpha: 0.22 });
    for (const [a, b] of leaves) {
      const frame = P();
      poly(frame, [at(a, NEAR), NEAR, at(a, FAR), FAR, at(b, FAR), FAR, at(b, NEAR), NEAR]);
      pen.part(frame, 'wood');
      pen.line(frame, { w: 0.4 });
      const wax = P();
      const y0 = FAR + 2;
      const y1 = NEAR - 2.6;
      poly(wax, [at(a + 3.2, y1), y1, at(a + 3.2, y0), y0, at(b - 3.2, y0), y0, at(b - 3.2, y1), y1]);
      pen.part(wax, 'cloth2');
      pen.line(wax, { w: 0.3, alpha: 0.8 });
    }
    // the cords of the hinge
    const hinge = P();
    for (const y of [74, 88]) ell(hinge, at(89, y), y, 1.4, 0.8);
    pen.part(hinge, 'rope');
    pen.line(hinge, { w: 0.25 });
    // the writing, line by line down the left leaf and on down the right, kept clear of the leaves'
    // left edges, where the ink's hatching of the dark frame ate into the first letter
    const lineY = (i: number) => 70.4 + i * 2.95 + i * i * 0.05;
    const size = (y: number) => 1.25 + ((y - FAR) / (NEAR - FAR)) * 1.05;
    const words = P();
    let next = 0;
    for (let i = 0; i < 8; i++) {
      const y = lineY(i);
      next = greek(words, next, at(leaves[0][0] + 6.4, y), at(leaves[0][1] - 4, y), y, size(y), 20 + i).next;
    }
    // the right leaf is written down to the line the stylus is on
    const current = hand ? 4 : 5;
    let nib: Pt = [0, 0];
    for (let i = 0; i <= current; i++) {
      const y = lineY(i);
      const x0 = at(leaves[1][0] + 6.4, y);
      const x1 = at(leaves[1][1] - 4, y);
      const end = i < current ? x1 : x0 + (x1 - x0) * (hand ? 0.22 + ph * 0.5 : 0.62);
      const got = greek(words, next, x0, end, y, size(y), 40 + i);
      next = got.next;
      if (i === current) nib = [got.x + 0.3, y + 0.1];
    }
    pen.line(words, { w: 0.2, alpha: 0.85 });
    if (!hand) {
      // the stylus laid down across the right leaf
      const sty = strip(
        [
          [101, 92],
          [133, 79.5],
        ],
        [0.9, 0.6],
      );
      pen.part(strip([[101.6, 93.4], [134, 81]], [1, 0.6]), 'dark', { alpha: 0.2 });
      pen.part(sty, 'metal');
      pen.line(sty, { w: 0.3 });
      const blade = P();
      poly(blade, [133, 79.6, 137.4, 77, 138.4, 78.6, 134, 80.6]);
      pen.part(blade, 'metal');
      pen.line(blade, { w: 0.3 });
      return;
    }
    // the hand: u runs up the stylus from the nib, v across it toward the wrist; S sizes it
    const S = 1.7;
    const d: Pt = [0.74, -0.67];
    const q: Pt = [0.67, 0.74];
    const H = (u: number, v: number): [number, number] => [nib[0] + (d[0] * u + q[0] * v) * S, nib[1] + (d[1] * u + q[1] * v) * S];
    const ring = (pts: readonly (readonly [number, number])[], path: Path2D) => smooth(pts.map(([u, v]) => H(u, v)), true, path);
    // the stylus's shadow on the wax, thrown away from the lamp
    pen.part(strip([H(0.4, 0.5), H(17, 5)], [0.3, 1]), 'dark', { alpha: 0.18 });
    // the sleeve of his cloak, heavy wool, coming in from the corner
    const sleeve = P();
    ring(
      [
        [9, 17],
        [17, 13],
        [24, 18],
        [30, 34],
        [14, 52],
        [-6, 40],
        [-2, 26],
      ],
      sleeve,
    );
    pen.part(sleeve, 'cloak');
    const wool = P();
    for (const k of [0.3, 0.55, 0.8]) seg(wool, ...H(4 + k * 14, 21 - k * 2), ...H(-2 + k * 22, 44 - k * 6));
    pen.line(wool, { w: 0.35, alpha: 0.6 });
    pen.line(sleeve, { w: 0.5 });
    // the stylus: an iron point, a bronze shaft, the flat end for smoothing out a mistake
    const sty = strip([H(0, 0), H(26, 0)], [0.5, 1.1]);
    pen.part(sty, 'metal');
    pen.line(sty, { w: 0.3 });
    const blade = P();
    const b0 = H(26, -1.4);
    const b1 = H(30.5, -2.4);
    const b2 = H(30.5, 2.4);
    const b3 = H(26, 1.4);
    poly(blade, [b0[0], b0[1], b1[0], b1[1], b2[0], b2[1], b3[0], b3[1]]);
    pen.part(blade, 'metal');
    pen.line(blade, { w: 0.3 });
    // the back of the hand and the thumb, the stylus resting in the web between thumb and finger
    const back = P();
    ring(
      [
        [13, -1.4],
        [15.8, -1.6],
        [18, 0.8],
        [18.9, 4.8],
        [17.8, 9.6],
        [15.6, 14],
        [13.2, 18.6],
        [8.6, 22.4],
        [4, 20.6],
        [5, 15.6],
        [6.6, 11.6],
        [5.8, 7.2],
        [4.9, 3.6],
        [5.3, 1.3],
        [6.9, 0.9],
        [8.4, 2.8],
        [10, 4.2],
        [11.2, 2.4],
      ],
      back,
    );
    pen.part(back, 'skin');
    pen.line(back, { w: 0.5 });
    // the middle finger's tip, under the stylus by the nib
    const mid = P();
    ring(
      [
        [3.4, -1.2],
        [5.6, -1.6],
        [6.6, -3.2],
        [4.6, -4.2],
        [2.8, -3],
      ],
      mid,
    );
    pen.part(mid, 'skin');
    pen.line(mid, { w: 0.4 });
    // the forefinger along the top of the stylus, down to the nib
    const index = strip([H(14.4, -1.2), H(9.4, -1.5), H(4.2, -0.9)], [2.7 * S, 2.3 * S, 2 * S]);
    pen.part(index, 'skin');
    pen.line(index, { w: 0.5 });
    const lines = P();
    // the nail at its tip, the creases at its joints, the knuckles along the back of the hand
    const n0 = H(4.6, -1.4);
    const n1 = H(6.4, -1.6);
    lines.moveTo(n0[0], n0[1]);
    lines.quadraticCurveTo(...H(5.4, -0.2), n1[0], n1[1]);
    for (const u of [8.2, 11.4]) {
      const a = H(u, -2.6);
      const b = H(u + 0.5, -0.2);
      lines.moveTo(a[0], a[1]);
      lines.quadraticCurveTo(...H(u - 0.5, -1.4), b[0], b[1]);
    }
    for (const [u, v] of [
      [16.4, 1.2],
      [17, 4.8],
      [16.2, 8.4],
    ] as const) {
      const a = H(u - 1.2, v - 0.9);
      const c = H(u + 0.3, v);
      const e = H(u - 1, v + 1.2);
      lines.moveTo(a[0], a[1]);
      lines.quadraticCurveTo(c[0], c[1], e[0], e[1]);
    }
    // the thumb's joint, and the tendons running back toward the wrist
    smooth([H(6.4, 4.8), H(7.6, 6.6), H(7.2, 8.6)], false, lines);
    smooth([H(13.2, 3), H(11.8, 9), H(10.4, 15)], false, lines);
    smooth([H(15.4, 5.6), H(13.8, 11), H(12.2, 16.4)], false, lines);
    pen.line(lines, { w: 0.35, alpha: 0.8 });
  },
};

/* ------------------------------------------------------------------ the rain god */

/**
 * the rain god of the Column of Marcus Aurelius (the rain miracle, scene XVI): an old man with
 * great wings spread, his arms out along them, the water pouring from his arms, his wings and
 * his beard, his body below the chest nothing but falling rain. pour moves the streams
 */
const rainGod: KitArt = {
  id: 'marcus-aurelius-rain-god',
  kind: 'figure',
  h: 5,
  aspect: 1.7,
  anchor: [0.5, 1],
  poses: { pour: 4, still: 1 },
  about:
    'the rain god of the Column of Marcus Aurelius, as the rain miracle shows him: a sorrowful old man with wings spread wide and arms out along them, water streaming down from arms, wings and beard, his body below the chest dissolving into the rain; pour moves the water',
  draw(pen, o) {
    const ph = o.pose === 'pour' ? o.frame / Math.max(1, o.frames) : 0;
    const W = 170;
    const C = W / 2;
    // the cloud he rides in, heaped behind his head and shoulders
    const cloud = P();
    const cr = rng(31, 2);
    for (let k = 0; k < 13; k++) {
      const x = 30 + (k / 12) * 110 + (cr() - 0.5) * 6;
      const y = 15 + Math.abs(x - C) * 0.08 + (cr() - 0.5) * 5;
      ell(cloud, x, y, 7 + cr() * 5, 4.5 + cr() * 3);
    }
    pen.part(cloud, 'pale');
    detail(pen, cloud, 2, 0.3, 0.6);
    // the wings: where the trailing edge hangs at x units out from his middle
    const trail = (x: number) => 40 + Math.min(1, x / 70) * 16 - Math.max(0, x - 70) * 0.5;
    const lead = (x: number) => 30 - Math.sin(Math.min(1, x / 78) * Math.PI) * 18 + Math.max(0, x - 62) * 0.25;
    // the water first, behind everything: thin falling strands from the wings and the body
    const streams = P();
    const sr = rng(9, 5);
    for (let x = 10; x <= W - 10; x += 2.7) {
      const out = Math.abs(x - C);
      const y0 = out < 12 ? 44 + sr() * 4 : trail(out) - 3;
      const y1 = 100 - sr() * 9;
      const wob = 0.4 + sr() * 0.5;
      const off = sr() * TAU;
      streams.moveTo(x, y0);
      for (let y = y0; y <= y1; y += 2) streams.lineTo(x + Math.sin(y * 0.26 - ph * TAU + off) * wob, y);
    }
    pen.line(streams, { w: 0.28, alpha: 0.6 });
    for (const s of [-1, 1] as const) {
      const X = (x: number) => C + s * x;
      // the long flight feathers hanging from the wing, each its own blade, the outer ones longest
      const feathers: Path2D[] = [];
      for (let k = 11; k >= 0; k--) {
        const x = 12 + k * 6;
        const top = lead(x) + 6;
        const bot = trail(x) + (k % 2 ? 3 : 0);
        const f = P();
        smooth(
          [
            [X(x - 3.4), top],
            [X(x + 3.6), top + 1],
            [X(x + 3.2), bot - 4],
            [X(x + 1), bot, 1],
            [X(x - 2.6), bot - 5],
          ],
          true,
          f,
        );
        feathers.push(f);
      }
      for (const f of feathers) {
        pen.part(f, 'stone');
        pen.line(f, { w: 0.35 });
      }
      // the coverts: the wing's shoulder, scaled with rows of small feathers
      const shoulder = P();
      const pts: [number, number][] = [];
      for (let k = 0; k <= 12; k++) {
        const x = 8 + k * 6;
        pts.push([X(x), lead(x)]);
      }
      for (let k = 12; k >= 0; k--) {
        const x = 8 + k * 6;
        pts.push([X(x), lead(x) + 9 + Math.sin(k * 1.3) * 1.2]);
      }
      smooth(pts, true, shoulder);
      pen.part(shoulder, 'stone');
      pen.line(shoulder, { w: 0.4 });
      const scales = P();
      for (const row of [3, 6.5]) {
        for (let k = 0; k < 11; k++) {
          const x = 12 + k * 6.4;
          const y = lead(x) + row;
          scales.moveTo(X(x - 3), y - 0.6);
          scales.quadraticCurveTo(X(x), y + 2.2, X(x + 3), y - 0.6);
        }
      }
      detail(pen, scales, 2.4, 0.3, 0.8);
      // the arm along the top of the wing, and the open hand with the water falling from it
      const arm = strip(
        [
          [X(10), 31],
          [X(30), lead(30) + 1.5],
          [X(52), lead(52) + 1],
        ],
        [7, 5, 3.8],
      );
      pen.part(arm, 'skin');
      pen.line(arm, { w: 0.45 });
      const hy = lead(56);
      const hand = P();
      smooth(
        [
          [X(51), hy - 1.4],
          [X(56), hy - 1.2],
          [X(59.5), hy + 1.2],
          [X(60), hy + 5.4],
          [X(57.6), hy + 4.4],
          [X(56.4), hy + 6.6],
          [X(54.4), hy + 4.6],
          [X(52.8), hy + 5.8],
          [X(51.2), hy + 3.4],
        ],
        true,
        hand,
      );
      pen.part(hand, 'skin');
      pen.line(hand, { w: 0.4 });
      const drip = P();
      for (let k = 0; k < 4; k++) {
        const x = X(52.6 + k * 2);
        drip.moveTo(x, hy + 6);
        for (let y = hy + 6; y < 99; y += 2.2) drip.lineTo(x + Math.sin(y * 0.3 - ph * TAU + k) * 0.5, y);
      }
      pen.line(drip, { w: 0.32, alpha: 0.75 });
    }
    // the body: shoulders and chest, fading below into the rain
    const body = P();
    smooth(
      [
        [C - 15, 31, 1],
        [C - 9, 27.4],
        [C, 26.8],
        [C + 9, 27.4],
        [C + 15, 31, 1],
        [C + 11.5, 40],
        [C + 8, 48],
        [C, 50],
        [C - 8, 48],
        [C - 11.5, 40],
      ],
      true,
      body,
    );
    pen.part(body, 'skin');
    pen.line(body, { w: 0.45 });
    const chest = P();
    smooth([[C - 9.5, 36], [C - 4, 38.5], [C, 37.5]], false, chest);
    smooth([[C + 9.5, 36], [C + 4, 38.5], [C, 37.5]], false, chest);
    pen.line(chest, { w: 0.35, alpha: 0.7 });
    // his hair, long and wet, falling to the shoulders, and the long beard running into the water
    const hair = P();
    smooth(
      [
        [C - 8, 11],
        [C - 3.4, 6.6],
        [C + 3.4, 6.6],
        [C + 8, 11],
        [C + 10.4, 21],
        [C + 12, 31],
        [C + 7.4, 30],
        [C + 5.8, 22],
        [C - 5.8, 22],
        [C - 7.4, 30],
        [C - 12, 31],
        [C - 10.4, 21],
      ],
      true,
      hair,
    );
    pen.part(hair, 'stone');
    pen.line(hair, { w: 0.4 });
    const face = P();
    ell(face, C, 16.6, 5.8, 7.4);
    pen.part(face, 'skin');
    pen.line(face, { w: 0.45 });
    const beard = P();
    smooth(
      [
        [C - 5.8, 18],
        [C - 3, 23],
        [C + 3, 23],
        [C + 5.8, 18],
        [C + 6.8, 27],
        [C + 4, 38],
        [C, 44],
        [C - 4, 38],
        [C - 6.8, 27],
      ],
      true,
      beard,
    );
    pen.part(beard, 'stone');
    pen.line(beard, { w: 0.4 });
    const strands = P();
    for (let k = -4; k <= 4; k++) {
      smooth(
        [
          [C + k * 1.3, 22.6],
          [C + k * 1.45 + Math.sin(k) * 0.6, 31],
          [C + k * 0.95, 40],
        ],
        false,
        strands,
      );
    }
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) smooth([[C + s * (6.6 + k * 1), 12], [C + s * (8.4 + k * 1), 21], [C + s * (8.8 + k * 0.9), 29]], false, strands);
    pen.line(strands, { w: 0.3, alpha: 0.75 });
    // the face of the carving: heavy brows drawn down, eyes in shadow, the nose, the mouth lost in beard
    const features = P();
    smooth([[C - 4.6, 14.4], [C - 2.4, 13.2], [C - 0.6, 14.6]], false, features);
    smooth([[C + 4.6, 14.4], [C + 2.4, 13.2], [C + 0.6, 14.6]], false, features);
    seg(features, C, 14.8, C - 0.4, 19.6);
    seg(features, C - 1.3, 19.8, C + 0.9, 19.8);
    smooth([[C - 2, 21.6], [C, 21.2], [C + 2, 21.6]], false, features);
    pen.line(features, { w: 0.45 });
    const eyes = P();
    ell(eyes, C - 2.5, 16, 1.3, 0.7);
    ell(eyes, C + 2.5, 16, 1.3, 0.7);
    pen.part(eyes, 'dark', { alpha: 0.75 });
  },
};

/* ------------------------------------------------------------------ the column's shaft */

/**
 * a stretch of the column's shaft, face on, as a backdrop for its carvings: the marble drums,
 * the ledges of the spiral band running across (each band a third of the box), and the shaft
 * turning away into shadow at both sides. figures stand on the ledge two thirds of the way down
 */
const shaft: KitArt = {
  id: 'marcus-aurelius-shaft',
  kind: 'building',
  h: 16,
  aspect: 1.15,
  anchor: [0.5, 1],
  poses: still,
  about:
    "a stretch of the shaft of Marcus Aurelius's column, face on, as a backdrop for its carvings: marble drums, the spiral band's ledges crossing it a third of the way apart, the shaft turning into shadow at both sides; a carving's figures stand on the lower ledge",
  draw(pen) {
    const W = 115;
    const stone = P();
    poly(stone, [0, 0, W, 0, W, 100, 0, 100]);
    pen.part(stone, 'marble');
    // the drums the shaft is built of, their joints faint across the carving
    const joints = P();
    for (const y of [18, 51, 84]) seg(joints, 0, y, W, y + 0.4);
    detail(pen, joints, 3, 0.25, 0.4);
    // the band's ledges: a lip, and its shadow under it
    for (const y of [33.3, 66.7]) {
      const lip = P();
      poly(lip, [0, y - 1.2, W, y - 1.9, W, y + 0.2, 0, y + 0.9]);
      pen.part(lip, 'stone');
      pen.line(lip, { w: 0.35 });
      const under = P();
      poly(under, [0, y + 0.9, W, y + 0.2, W, y + 1.6, 0, y + 2.3]);
      pen.part(under, 'dark', { alpha: 0.45 });
    }
    // the curve of the shaft: darker as it turns away at either side
    for (let k = 0; k < 7; k++) {
      const w = 5 + k * 3.2;
      for (const s of [0, 1]) {
        const band = P();
        const x0 = s ? W - w : 0;
        poly(band, [x0, 0, x0 + w, 0, x0 + w, 100, x0, 100]);
        pen.part(band, 'dark', { alpha: 0.06 });
      }
    }
  },
};

/* ------------------------------------------------------------------ the boy on the floor */

/**
 * the boy who would be a philosopher, asleep on the floor on a hide, rolled in his rough Greek
 * cloak, his head on his arm (Historia Augusta, Marcus 2.6; Meditations 1.6)
 */
const sleeper: KitArt = {
  id: 'marcus-aurelius-sleeper',
  kind: 'figure',
  h: 0.62,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: still,
  about:
    'the boy Marcus asleep on the floor on a hide, rolled in a rough philosopher\'s cloak, knees drawn up a little, his head on his arm and one bare foot showing (Historia Augusta, Marcus 2.6)',
  draw(pen) {
    // the hide spread under him, its edge ragged, a leg of it trailing
    const hide = P();
    smooth(
      [
        [14, 92],
        [40, 86, 1],
        [120, 85],
        [214, 86, 1],
        [244, 92],
        [252, 99, 1],
        [8, 99, 1],
      ],
      true,
      hide,
    );
    pen.part(hide, 'beast');
    pen.line(hide, { w: 0.5 });
    const fur = P();
    for (let x = 20; x < 246; x += 4.4) seg(fur, x, 93 + Math.sin(x) * 1.2, x + 1.6, 98);
    detail(pen, fur, 4.4, 0.35, 0.6);
    // the cloak over him, a long mound from shoulder to the drawn-up knees
    const cloak = P();
    smooth(
      [
        [62, 88, 1],
        [66, 66],
        [84, 50],
        [118, 46],
        [150, 52],
        [176, 44],
        [204, 52],
        [214, 72],
        [208, 88, 1],
      ],
      true,
      cloak,
    );
    pen.part(cloak, 'cloth2');
    pen.line(cloak, { w: 0.55 });
    const folds = P();
    smooth([[88, 56], [104, 70], [112, 86]], false, folds);
    smooth([[124, 50], [136, 66], [140, 86]], false, folds);
    smooth([[160, 52], [166, 68], [170, 86]], false, folds);
    smooth([[186, 50], [192, 66], [196, 84]], false, folds);
    smooth([[70, 70], [90, 66], [110, 58]], false, folds);
    pen.line(folds, { w: 0.35, alpha: 0.75 });
    // a bare foot showing past the hem
    const foot = P();
    smooth(
      [
        [206, 80],
        [222, 79],
        [230, 83],
        [229, 88],
        [208, 88],
      ],
      true,
      foot,
    );
    pen.part(foot, 'skin');
    pen.line(foot, { w: 0.45 });
    // the arm under his head, and the head: a boy's profile, eyes shut, curls
    const arm = strip(
      [
        [70, 86],
        [46, 84],
        [30, 80],
      ],
      [9, 8, 7],
    );
    pen.part(arm, 'skin');
    pen.line(arm, { w: 0.45 });
    const head = P();
    smooth(
      [
        [36, 58],
        [50, 52],
        [64, 56],
        [70, 68],
        [66, 78],
        [56, 80],
        [44, 80],
        [36, 74],
        [33, 66],
      ],
      true,
      head,
    );
    pen.part(head, 'skin');
    pen.line(head, { w: 0.5 });
    const hair = P();
    for (const [x, y, r] of [
      [40, 58, 5],
      [48, 54, 5.4],
      [57, 55, 5],
      [64, 61, 4.6],
      [66, 69, 4],
      [36, 64, 4.4],
    ] as const)
      ell(hair, x, y, r, r * 0.9);
    pen.part(hair, 'hair');
    pen.line(hair, { w: 0.4 });
    const face = P();
    // the shut eye, the nose, the mouth, on the side of the face turned to us
    smooth([[40, 70], [43, 71.4], [46, 70]], false, face);
    seg(face, 35, 72, 33.4, 75.6);
    seg(face, 33.4, 75.6, 36, 76.4);
    seg(face, 37, 78.6, 40, 78.2);
    pen.line(face, { w: 0.45 });
  },
};

/* ------------------------------------------------------------------ a helmet in the rain, in first person */

/**
 * first person in the ranks when the storm breaks (Cassius Dio 72.10): your helmet held upside
 * down in both hands to catch the rain, the water in it rising and ringed with drops. fill moves
 * the rings; dry is the empty helmet
 */
const helmet: KitArt = {
  id: 'marcus-aurelius-helmet',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { fill: 8, dry: 1 },
  about:
    'first person in the ranks as the rain breaks over the thirsting army (Cassius Dio 72.10): a legionary helmet held upside down in both hands, the neck guard flaring on the far side and the cheek pieces hanging loose, rain ringing the water inside; dry shows it empty',
  draw(pen, o) {
    const wet = o.pose === 'fill';
    const ph = wet ? o.frame / Math.max(1, o.frames) : 0;
    const C = 89;
    // high enough in the view that a phone's captions leave it clear
    const RIM_Y = 64;
    const RX = 27;
    const RY = 10.5;
    // the bowl's outside below the near rim, iron, with its ridges
    const bowl = P();
    bowl.moveTo(C - RX, RIM_Y);
    bowl.bezierCurveTo(C - RX, RIM_Y + 22, C + RX, RIM_Y + 22, C + RX, RIM_Y);
    bowl.closePath();
    pen.part(bowl, 'metal');
    pen.line(bowl, { w: 0.5 });
    const ridges = P();
    for (const k of [0.35, 0.62]) {
      ridges.moveTo(C - RX * (1 - k * 0.3), RIM_Y + 3 + k * 6);
      ridges.bezierCurveTo(C - RX * 0.6, RIM_Y + 8 + k * 12, C + RX * 0.6, RIM_Y + 8 + k * 12, C + RX * (1 - k * 0.3), RIM_Y + 3 + k * 6);
    }
    pen.line(ridges, { w: 0.35, alpha: 0.8 });
    // the neck guard, flaring out on the far side of the rim
    const guard = P();
    smooth(
      [
        [C - RX + 2, RIM_Y - 3, 1],
        [C - RX - 6, RIM_Y - 9],
        [C, RIM_Y - 15],
        [C + RX + 6, RIM_Y - 9],
        [C + RX - 2, RIM_Y - 3, 1],
        [C, RIM_Y - 9],
      ],
      true,
      guard,
    );
    pen.part(guard, 'metal');
    pen.line(guard, { w: 0.45 });
    const rivets = P();
    for (const x of [-16, -6, 6, 16]) ell(rivets, C + x, RIM_Y - 10.4 + Math.abs(x) * 0.12, 0.7, 0.5);
    pen.part(rivets, 'dark', { alpha: 0.7 });
    // the inside: dark at its far wall, the rain water lying in it
    const inside = P();
    ell(inside, C, RIM_Y, RX, RY);
    pen.part(inside, 'dark', { alpha: 0.55 });
    pen.line(inside, { w: 0.55 });
    if (wet) {
      const water = P();
      ell(water, C, RIM_Y + 2.4, RX - 4, RY - 3.2);
      pen.part(water, 'water');
      pen.line(water, { w: 0.3, alpha: 0.6 });
      // rings where the drops fall, each spreading and fading through the cycle
      const rings = P();
      const r = rng(23, 4);
      for (let k = 0; k < 6; k++) {
        const x = C + (r() - 0.5) * (RX - 9) * 1.6;
        const y = RIM_Y + 2.4 + (r() - 0.5) * (RY - 5) * 1.4;
        const age = (ph + k / 6) % 1;
        const rr = 0.8 + age * 4.6;
        rings.moveTo(x + rr, y);
        rings.ellipse(x, y, rr, rr * 0.38, 0, 0, TAU);
      }
      pen.line(rings, { w: 0.3, alpha: 0.8 });
    }
    // the brow ridge along the near rim
    const brow = P();
    brow.moveTo(C - RX + 3, RIM_Y + 4);
    brow.bezierCurveTo(C - RX * 0.5, RIM_Y + 12, C + RX * 0.5, RIM_Y + 12, C + RX - 3, RIM_Y + 4);
    pen.line(brow, { w: 0.6 });
    // the knob on the crown, underneath now, and the cheek pieces hanging loose from their hinges:
    // without them the upturned helmet read as a bowl
    const knob = P();
    ell(knob, C, RIM_Y + 17.4, 2.4, 1.5);
    pen.part(knob, 'metal');
    pen.line(knob, { w: 0.4 });
    for (const s of [-1, 1] as const) {
      const X = (x: number) => C + s * x;
      // hung from the near rim's outside edge, so they cover the bowl and never the water
      const Y = (y: number) => RIM_Y + 2.6 + y;
      const cheek = P();
      smooth(
        [
          [X(12.6), Y(7.4), 1],
          [X(21.6), Y(5.6), 1],
          [X(23.4), Y(13)],
          [X(21.4), Y(20.4)],
          [X(16.8), Y(22.6)],
          [X(13.4), Y(19)],
          [X(12.4), Y(12.6)],
        ],
        true,
        cheek,
      );
      pen.part(cheek, 'metal');
      pen.line(cheek, { w: 0.45 });
      // the raised rim round its edge, and the hinge it hangs from
      const lip = P();
      smooth(
        [
          [X(14.2), Y(9.4)],
          [X(20.6), Y(8.2)],
          [X(21.6), Y(13.6)],
          [X(19.8), Y(19)],
          [X(16.4), Y(20.6)],
        ],
        false,
        lip,
      );
      pen.line(lip, { w: 0.3, alpha: 0.7 });
      const hinge = P();
      ell(hinge, X(17), Y(6.8), 1.6, 0.8);
      pen.part(hinge, 'dark', { alpha: 0.6 });
    }
    // the hands either side, fingers curled over the rim; the forearms running off the view
    for (const s of [-1, 1] as const) {
      const X = (x: number) => C + s * x;
      const sleeve = strip(
        [
          [X(RX + 44), 110],
          [X(RX + 31), 95],
        ],
        [24, 19],
      );
      const arm = strip(
        [
          [X(RX + 35), 104],
          [X(RX + 20), 88],
          [X(RX + 8), RIM_Y + 8],
        ],
        [13, 11.5, 10.5],
      );
      pen.part(arm, 'skin');
      pen.line(arm, { w: 0.5 });
      const hand = P();
      smooth(
        [
          [X(RX + 12), RIM_Y + 11],
          [X(RX + 12.6), RIM_Y + 2],
          [X(RX + 8), RIM_Y - 3.6],
          [X(RX + 2), RIM_Y - 4.6],
          [X(RX - 3.2), RIM_Y - 3],
          [X(RX - 3.6), RIM_Y - 0.4],
          [X(RX - 1), RIM_Y + 1.4],
          [X(RX + 1.4), RIM_Y + 6],
          [X(RX + 3.6), RIM_Y + 11.6],
        ],
        true,
        hand,
      );
      pen.part(hand, 'skin');
      pen.line(hand, { w: 0.5 });
      // the fingers' tips over the rim, and the knuckles
      const fingers = P();
      for (let k = 0; k < 3; k++) {
        const x = RX - 2.4 + k * 2.6;
        fingers.moveTo(X(x), RIM_Y - 3.4 + k * 0.4);
        fingers.quadraticCurveTo(X(x + 1), RIM_Y - 1.4, X(x + 0.4), RIM_Y + 0.8);
      }
      for (let k = 0; k < 3; k++) {
        const y = RIM_Y + 1 + k * 3;
        fingers.moveTo(X(RX + 8.6), y);
        fingers.quadraticCurveTo(X(RX + 11), y + 1.4, X(RX + 9), y + 2.8);
      }
      pen.line(fingers, { w: 0.4, alpha: 0.85 });
      // the sleeve of his tunic, wet through
      pen.part(sleeve, 'cloth');
      pen.line(sleeve, { w: 0.45 });
      const wetFolds = P();
      for (const k of [0.3, 0.6]) seg(wetFolds, X(RX + 26 + k * 14), 96 + k * 4, X(RX + 36 + k * 12), 108);
      pen.line(wetFolds, { w: 0.35, alpha: 0.7 });
    }
  },
};

/* ------------------------------------------------------------------ the palace treasures */

/**
 * the palace's treasures laid out for the auction in Trajan's forum (Historia Augusta, Marcus
 * 17.4): gold cups on tall stems, a crystal bowl, a flagon and a jewel box on a trestle table, and
 * his wife's silk robe hung over its front, purple with a gold border
 */
const treasures: KitArt = {
  id: 'marcus-aurelius-treasures',
  kind: 'prop',
  h: 1.45,
  aspect: 2,
  anchor: [0.5, 1],
  poses: still,
  about:
    "the palace treasures laid out for Marcus's auction in Trajan's forum: gold cups on tall stems, a crystal bowl, a flagon and a jewel box on a trestle table, a purple silk robe with a gold border hung over its front",
  draw(pen) {
    // the trestles and the board
    const legs = P();
    for (const x of [34, 166]) {
      poly(legs, [x - 12, 100, x - 9, 100, x + 1.5, 60, x - 1.5, 60]);
      poly(legs, [x + 12, 100, x + 9, 100, x - 1.5, 60, x + 1.5, 60]);
    }
    pen.part(legs, 'wood');
    pen.line(legs, { w: 0.4 });
    const board = P();
    poly(board, [14, 55, 186, 55, 186, 61, 14, 61]);
    pen.part(board, 'wood');
    pen.line(board, { w: 0.45 });
    // the cups, a flagon, a crystal bowl and a jewel box along the board
    const cup = (x: number, y: number, s: number) => {
      const c = P();
      ell(c, x, y - 0.8 * s, 5.5 * s, 1.4 * s);
      poly(c, [x - 1 * s, y - 1.5 * s, x + 1 * s, y - 1.5 * s, x + 0.8 * s, y - 9.5 * s, x - 0.8 * s, y - 9.5 * s]);
      ell(c, x, y - 6 * s, 1.8 * s, 1 * s);
      c.moveTo(x - 8 * s, y - 21 * s);
      c.bezierCurveTo(x - 7.6 * s, y - 12.5 * s, x - 3 * s, y - 9 * s, x, y - 9 * s);
      c.bezierCurveTo(x + 3 * s, y - 9 * s, x + 7.6 * s, y - 12.5 * s, x + 8 * s, y - 21 * s);
      c.closePath();
      pen.part(c, 'gold');
      pen.line(c, { w: 0.4 });
      const lip = P();
      ell(lip, x, y - 21 * s, 8 * s, 1.6 * s);
      pen.part(lip, 'gold');
      pen.part(lip, 'dark', { alpha: 0.3 });
      pen.line(lip, { w: 0.35 });
      const handles = P();
      for (const d of [-1, 1]) {
        handles.moveTo(x + d * 7.5 * s, y - 18.5 * s);
        handles.bezierCurveTo(x + d * 13 * s, y - 19.5 * s, x + d * 12.4 * s, y - 12.6 * s, x + d * 5.2 * s, y - 12.8 * s);
      }
      pen.line(handles, { w: 1.1 * s });
    };
    cup(40, 55, 1);
    cup(156, 55, 0.82);
    const flagon = P();
    ell(flagon, 70, 47.5, 5.6, 6.6);
    poly(flagon, [68.4, 42, 71.6, 42, 71.2, 35, 68.8, 35]);
    ell(flagon, 70, 34.4, 3.2, 1.4);
    ell(flagon, 70, 54.4, 3.4, 1);
    pen.part(flagon, 'metal');
    pen.line(flagon, { w: 0.4 });
    const grip = P();
    grip.moveTo(74.6, 45);
    grip.bezierCurveTo(78.4, 41, 76, 35, 71.2, 35.6);
    pen.line(grip, { w: 0.9 });
    const bowl = P();
    bowl.moveTo(86, 44.5);
    bowl.bezierCurveTo(87, 52, 95, 54.6, 100, 54.6);
    bowl.bezierCurveTo(105, 54.6, 113, 52, 114, 44.5);
    bowl.closePath();
    pen.part(bowl, 'pale');
    pen.line(bowl, { w: 0.35 });
    const rim = P();
    ell(rim, 100, 44.5, 14, 2.4);
    pen.part(rim, 'pale');
    pen.line(rim, { w: 0.35 });
    // crystal: the light caught in it as a few bright cuts
    const glints = P();
    seg(glints, 90.5, 46.6, 92.6, 51.4);
    seg(glints, 95, 47, 95.8, 52.6);
    seg(glints, 108.4, 47, 107, 51.6);
    pen.line(glints, { w: 0.3, alpha: 0.75 });
    const box = P();
    poly(box, [120, 55, 137, 55, 137, 47.5, 120, 47.5]);
    poly(box, [119, 47.5, 138, 47.5, 136, 43.4, 121, 43.4]);
    pen.part(box, 'wood');
    pen.line(box, { w: 0.4 });
    const straps = P();
    for (const x of [122.5, 134.5]) poly(straps, [x - 1, 55, x + 1, 55, x + 1, 43.6, x - 1, 43.6]);
    pen.part(straps, 'gold');
    const gems = P();
    ell(gems, 128.5, 51.2, 1.7, 1.2);
    ell(gems, 128.5, 45.6, 1.2, 0.8);
    pen.part(gems, 'accent');
    pen.line(gems, { w: 0.25 });
    // the robe over the board's front, falling in folds, its border worked in gold
    const robe = P();
    smooth(
      [
        [56, 54.4, 1],
        [144, 54.4, 1],
        [147, 70],
        [150, 86],
        [146, 93, 1],
        [132, 90],
        [118, 94],
        [102, 89],
        [86, 94],
        [70, 90],
        [54, 93, 1],
        [51, 84],
        [53.4, 68],
      ],
      true,
      robe,
    );
    pen.part(robe, 'cloth', { pigment: 'tyrian' });
    pen.line(robe, { w: 0.45 });
    const border = strip(
      [
        [54.6, 89.4],
        [70, 86.6],
        [86, 90.4],
        [102, 85.6],
        [118, 90.4],
        [132, 86.6],
        [146, 89.4],
      ],
      [3.4],
    );
    pen.part(border, 'gold');
    pen.line(border, { w: 0.3, alpha: 0.8 });
    const folds = P();
    for (const [x, d] of [
      [70, -1.6],
      [86, 1.4],
      [102, -1.2],
      [118, 1.6],
      [132, -1],
    ] as const)
      smooth([[x + d * 0.5, 56.4], [x + d * 2, 72], [x, 87]], false, folds);
    pen.line(folds, { w: 0.3, alpha: 0.7 });
  },
};

/* ------------------------------------------------------------------ a village beyond the river */

/**
 * a village of the Quadi on the far bank, as his column carves them: round huts of wattle under
 * domed thatch, a fence of stakes. stand a fire behind it and it burns, as the column's do
 */
const huts: KitArt = {
  id: 'marcus-aurelius-huts',
  kind: 'building',
  h: 6,
  aspect: 3,
  anchor: [0.5, 1],
  poses: still,
  about:
    'a village of the Quadi beyond the Danube as the Column of Marcus Aurelius carves them: three round huts of woven wattle under domed thatch, a door dark in each, a fence of stakes between',
  draw(pen) {
    // the fence first, behind the huts
    const fence = P();
    for (let x = 6; x < 296; x += 4.2) poly(fence, [x, 100, x + 1.6, 100, x + 1.2, 80, x + 0.8, 77.5, x + 0.4, 80]);
    seg(fence, 4, 86, 296, 86);
    pen.part(fence, 'wood');
    pen.line(fence, { w: 0.35, alpha: 0.8 });
    for (const [cx, w, wall, top] of [
      [62, 70, 64, 22],
      [154, 92, 58, 8],
      [246, 64, 66, 28],
    ] as const) {
      const x0 = cx - w / 2;
      const x1 = cx + w / 2;
      // the wall of woven wattle, and the door
      const wallP = P();
      poly(wallP, [x0, 100, x0, wall, x1, wall, x1, 100]);
      pen.part(wallP, 'earth');
      pen.line(wallP, { w: 0.45 });
      const weave = P();
      for (let y = wall + 4; y < 99; y += 4.4) seg(weave, x0 + 1, y, x1 - 1, y + 0.6);
      for (let x = x0 + 6; x < x1 - 2; x += 7) seg(weave, x, wall + 1, x + 0.4, 99);
      detail(pen, weave, 3, 0.3, 0.6);
      const door = P();
      poly(door, [cx - w * 0.1, 100, cx - w * 0.1, wall + (100 - wall) * 0.3, cx + w * 0.1, wall + (100 - wall) * 0.3, cx + w * 0.1, 100]);
      pen.part(door, 'dark', { alpha: 0.85 });
      // the domed thatch, hanging over the wall
      const roof = P();
      roof.moveTo(x0 - 5, wall + 3);
      roof.bezierCurveTo(x0 - 4, top + (wall - top) * 0.25, cx - w * 0.3, top, cx, top);
      roof.bezierCurveTo(cx + w * 0.3, top, x1 + 4, top + (wall - top) * 0.25, x1 + 5, wall + 3);
      roof.closePath();
      pen.part(roof, 'plant');
      pen.line(roof, { w: 0.5 });
      const thatch = P();
      for (let k = -3; k <= 3; k++) {
        const bx = cx + k * (w / 7);
        thatch.moveTo(cx + k * 1.4, top + 2);
        thatch.quadraticCurveTo(cx + k * (w / 9), top + (wall - top) * 0.4, bx, wall + 2);
      }
      detail(pen, thatch, 3, 0.3, 0.7);
    }
  },
};

export const ARTS: readonly KitArt[] = [tent, tablets, rainGod, shaft, sleeper, helmet, treasures, huts];

