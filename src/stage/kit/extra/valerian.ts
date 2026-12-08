import { horseLook } from '../figures/animals';
import { drawHorse, horsePose, type BeastPose, type HorseLook } from '../figures/beasts';
import { drawFigure, type Look } from '../figures/body';
import { circle, curve, mix, poly, rng as frng, smooth, strip, type P as Pt } from '../figures/geom';
import { riderLook } from '../figures/people';
import { dims, headPt, posed, reach, solve, torsoPt, type ArmSpec, type Body, type Limb, type Pose } from '../figures/puppet';
import type { DrawOpts, KitArt, Pen } from '../types';
import { opt, rng } from '../world/g';

/**
 * drawings for Valerian's story, told from the Persian side as Shapur I told it in stone: the
 * king on his horse in the Sasanian crown (the crenellated band, the silk-wrapped globe of hair
 * above it, the ribbons flying), the triumph group of the relief at Naqsh-e Rustam with the
 * Roman held by the wrist and another kneeling, the cliff of the royal tombs, the tower that
 * carries Shapur's inscription, Lactantius's footstool, and the grip on the wrist seen from
 * inside it.
 */

const TAU = Math.PI * 2;

/** a drawing in centimetres, feet at the anchor, y up negative */
function inCm(pen: Pen, h: number, aspect: number, anchor: readonly [number, number], draw: (px: number) => void): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(anchor[0] * aspect * 100, anchor[1] * 100);
  ctx.scale(1 / h, 1 / h);
  draw(h / pen.u);
  ctx.restore();
}

const leg = (a: number, b: number, c: number): Limb => ({ a, b, c });

/* ------------------------------------------------------------------ the king */

/** Shapur as his reliefs and coins show him: big, bearded, in a fitted coat and wide trousers */
function kingLook(): Look {
  return riderLook(frng(4127), {
    build: { tall: 1.08, broad: 1.12, belly: 0.12, woman: false, child: false },
    nose: 'hooked',
    hair: 'curls',
    beard: 'full',
    head: 'none',
    crown: 'none',
    top: 'kaftan',
    topRole: 'cloth',
    hem: 0.95,
    sleeves: 2,
    trousers: 'cloth2',
    belt: 'sash',
    beltRole: 'gold',
    feet: 'shoe',
    feetRole: 'leather',
    cloak: { kind: 'cape', role: 'accent', len: 58 },
    kit: { near: 'none', far: 'none' },
  });
}

/**
 * the Sasanian crown on a solved body: a band with stepped merlons, the globe of hair wrapped in
 * silk above it, the diadem's two ribbons streaming back, and the hair gathered in a ball at the
 * nape. head units: the pivot at the origin, the face toward +x, the crown of the head at -24
 */
function crown(pen: Pen, b: Body, ph: number, flow: number): void {
  const H = (x: number, y: number): Pt => headPt(b, x, y);
  const k = b.d.head;
  // the ribbons behind everything, rippling
  for (let i = 0; i < 2; i++) {
    const pts: Pt[] = [];
    const ws: number[] = [];
    for (let j = 0; j <= 7; j++) {
      const u = j / 7;
      const wave = Math.sin(ph * TAU + u * 6.5 + i * 2.1) * (2 + u * 6) * (0.6 + flow);
      pts.push(H(-9 - u * (40 + i * 10), -20 + u * (6 + i * 14) + wave));
      ws.push((5.6 - u * 1.4) * k);
    }
    pen.part(strip(pts, ws), 'accent');
    const edge = new Path2D();
    curve(pts, edge);
    pen.line(edge, { w: 0.5, alpha: 0.35 });
  }
  // the hair in a great ball at the nape
  const nape = H(-9.5, -3);
  pen.part(circle(nape[0], nape[1], 9 * k), 'hair');
  const curls = new Path2D();
  for (let i = 0; i < 5; i++) {
    const c = H(-13 + (i % 3) * 4, -7 + Math.floor(i / 3) * 6);
    curls.moveTo(c[0] + 2.2 * k, c[1]);
    curls.arc(c[0], c[1], 2.2 * k, 0, TAU);
  }
  pen.line(curls, { w: 0.5, alpha: 0.55 });
  // the band
  const band = poly([H(-10, -17.5), H(10.5, -17.5), H(10, -25.5), H(-9.5, -25.5)]);
  pen.part(band, 'gold');
  pen.line(poly([H(-10, -21.5), H(10.4, -21.5)], false), { w: 0.6, alpha: 0.6 });
  // the stepped merlons along its top
  for (const x of [-7.5, -0.5, 6.5]) {
    const m = poly([H(x - 2.6, -25.3), H(x + 2.6, -25.3), H(x + 2.6, -28.4), H(x + 1.3, -28.4), H(x + 1.3, -30.4), H(x - 1.3, -30.4), H(x - 1.3, -28.4), H(x - 2.6, -28.4)]);
    pen.part(m, 'gold');
  }
  // the stalk and the globe
  pen.part(poly([H(-2.6, -25), H(2.6, -25), H(3.4, -31.5), H(-3.4, -31.5)]), 'cloth2');
  const g = H(0, -40.5);
  const globe = circle(g[0], g[1], 10 * k);
  pen.part(globe, 'cloth2');
  const folds = new Path2D();
  curve([H(-8.5, -36), H(0, -33.2), H(8.5, -36)], folds);
  curve([H(-9.6, -41.5), H(0, -38.6), H(9.6, -41.5)], folds);
  curve([H(-7.8, -46.6), H(0, -44.6), H(7.8, -46.6)], folds);
  pen.line(folds, { w: 0.6, alpha: 0.5 });
  if (pen.paint.mode !== 'line') pen.line(globe, { w: 0.6, alpha: 0.45 });
  // a pearl earring, and the beard tied at its point
  const ear = H(-1.5, -6);
  pen.part(circle(ear[0], ear[1] + 3.4 * k, 1.5 * k), 'pale');
}

/** the king's long sword, hung from the belt and slanting back, his far hand on its hilt */
function sword(pen: Pen, b: Body): void {
  const hilt = torsoPt(b, 8, -4);
  const tip = [hilt[0] - 46 * b.d.s, hilt[1] + 40 * b.d.s] as Pt;
  pen.part(strip([hilt, tip], [4.6, 3.6]), 'leather');
  pen.part(strip([[hilt[0] + 2, hilt[1] - 6], [hilt[0] - 1, hilt[1] + 2]], [2.4, 2.4]), 'gold');
}

/** the royal horse: tasselled harness, a saddle cloth, the tail tied up in a ribbon */
const KING_HORSE: HorseLook = { ...horseLook({ colour: 'grey' }), tack: { cloth: 'cloth2', saddle: true, fringe: true } };

/** the great tassels that hang from a Sasanian king's harness, at the chest and the rump */
function tassels(pen: Pen, seat: Pt, withers: Pt, ph: number): void {
  const sway = Math.sin(ph * TAU) * 1.5;
  const hang = (top: Pt, len: number) => {
    const end: Pt = [top[0] + sway, top[1] + len];
    pen.line(poly([top, end], false), { w: 1.4, alpha: 0.9 });
    pen.part(circle(end[0], end[1] + 7, 8), 'accent');
    pen.part(poly([[end[0] - 6, end[1] + 11], [end[0] + 6, end[1] + 11], [end[0] + 4 + sway, end[1] + 24], [end[0] - 4 + sway, end[1] + 24]]), 'accent');
  };
  hang([withers[0] + 44, withers[1] + 34], 14);
  hang([seat[0] - 70, seat[1] + 10], 16);
}

type KingHand = 'reins' | 'wrist' | 'raise';

/** the king seated on his horse; hips at the seat, legs down its sides */
function kingPose(name: string, frame: number, frames: number, seat: Pt, s: number, pitch: number, hand: KingHand, reins: Pt, grip: Pt): Pose {
  const ph = frames > 0 ? frame / frames : 0;
  const thigh = 62 + pitch * 0.6;
  let near: ArmSpec = { world: reins, c: 100 };
  const far: ArmSpec = { to: [12, -2], c: 40 };
  if (hand === 'wrist') near = { world: grip, c: 92, bend: 1 };
  if (hand === 'raise') near = { a: 128, b: 150, c: 150 };
  return {
    lean: (name === 'walk' ? 3 : 0) + pitch * 0.3,
    neck: -2,
    head: -4,
    legs: [leg(thigh, thigh - 76, 24), leg(thigh - 4, thigh - 80, 24)],
    arms: [near, far],
    grips: [hand === 'raise' ? 'open' : 'fist', 'fist'],
    items: [null, null],
    ground: [seat[0] / s, seat[1] / s],
    lift: 0,
    flow: name === 'walk' ? 0.3 : 0.12,
    phase: ph,
  };
}

/** where the king's hand meets the wrist he holds, from his seat (centimetres) */
const GRIP: Pt = [56, -12];

/** the king and his horse, drawn at the origin; returns where the grip and the seat are */
function drawKing(pen: Pen, o: DrawOpts, hand: KingHand, px: number): { body: Body; grip: Pt; seat: Pt } {
  const hp: BeastPose = horsePose(o.pose === 'walk' ? 'walk' : 'stand', o.frame, o.frames);
  const hd = drawHorse(pen, hp, KING_HORSE, 'far');
  const look = kingLook();
  const d = dims(look.build);
  const reins = mix(hd.bit, hd.withers, 0.62);
  const seat: Pt = [hd.seat[0], hd.seat[1] + 4];
  const grip: Pt = [seat[0] + GRIP[0], seat[1] + GRIP[1]];
  const body = solve(kingPose(o.pose, o.frame, o.frames, seat, d.s, hp.pitch, hand, [reins[0] - 6, reins[1] - 4], grip), d);
  const ph = o.frames > 0 ? o.frame / o.frames : 0;
  drawFigure(pen, body, look, px, 'far-leg');
  drawHorse(pen, hp, KING_HORSE, 'body');
  if (hand !== 'wrist') {
    const rp = new Path2D();
    rp.moveTo(...hd.bit);
    rp.quadraticCurveTo((hd.bit[0] + body.arms[0].wrist[0]) / 2, Math.max(hd.bit[1], body.arms[0].wrist[1]) + 6, ...body.arms[0].wrist);
    pen.line(rp, { w: Math.max(1.4, px * 1.1), alpha: 0.95 });
  }
  crownBehind(pen, body, ph);
  drawFigure(pen, body, look, px, 'rest');
  sword(pen, body);
  crown(pen, body, ph, o.pose === 'walk' ? 0.8 : 0.4);
  drawHorse(pen, hp, KING_HORSE, 'near');
  tassels(pen, hd.seat, hd.withers, ph);
  return { body, grip: body.arms[0].wrist, seat };
}

/** nothing yet behind the body: the ribbons are drawn with the crown, over the cape */
function crownBehind(_pen: Pen, _b: Body, _ph: number): void {}

/* ------------------------------------------------------------------ Romans before him */

/** a Roman emperor of the 250s as the relief shows him: cuirass, cloak, a wreath, short beard */
function romanLook(old: boolean): Look {
  return riderLook(frng(old ? 977 : 541), {
    build: { tall: 1, broad: 1, belly: 0.15, woman: false, child: false },
    nose: 'straight',
    old,
    hair: 'short',
    beard: 'short',
    crown: 'laurel',
    top: 'tunic',
    topRole: 'cloth',
    hem: 0.8,
    sleeves: 1,
    armour: 'muscle',
    armourRole: 'metal',
    pteruges: 'pale',
    cloak: { kind: 'back', role: 'accent', len: 74 },
    feet: 'boot',
    kit: { near: 'none', far: 'none' },
  });
}

/** draws a body solved at x, facing left (toward the king); target points are in the drawing's frame */
function facingLeft(pen: Pen, x: number, draw: (toLocal: (p: Pt) => Pt) => void): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(-1, 1);
  draw((p) => [x - p[0], p[1]]);
  ctx.restore();
}

/** Valerian standing, his wrist held up in the king's grip */
function heldRoman(pen: Pen, x: number, grip: Pt, px: number): void {
  facingLeft(pen, x, (local) => {
    const look = romanLook(true);
    const d = dims(look.build);
    const base = posed('stand', 0, 1, look.kit, 0);
    const pose: Pose = { ...base, lean: -4, head: -16, arms: [{ world: local(grip), c: 150, bend: -1 }, { to: [4, -4], c: 20 }], grips: ['open', 'fist'] };
    drawFigure(pen, solve(pose, d), look, px);
  });
}

/** Philip on one knee before the horse, his hands held out to the king */
function kneelingRoman(pen: Pen, x: number, px: number): void {
  facingLeft(pen, x, () => {
    const look = romanLook(false);
    const d = dims(look.build);
    const base = posed('kneel', 0, 1, look.kit, 0);
    const pose: Pose = { ...base, lean: 10, head: -14, arms: [{ a: 96, b: 112, c: 120 }, { a: 84, b: 100, c: 110 }], grips: ['open', 'open'] };
    drawFigure(pen, solve(pose, d), look, px);
  });
}

/* ------------------------------------------------------------------ the arts */

const SHAPUR: KitArt = {
  id: 'valerian-shapur',
  kind: 'rider',
  h: 3.9,
  aspect: 1.15,
  anchor: [0.48, 1],
  poses: { stand: 1, walk: 8 },
  options: { hand: ['reins', 'wrist', 'raise'] },
  about:
    "Shapur I on horseback as his reliefs show him: the crenellated crown under the silk-wrapped globe of hair, the ribbons flying, a fitted coat and wide trousers, the long sword, the horse hung with great tassels; hand reins, held out to grip a wrist (the relief's gesture), or raised",
  draw(pen, o) {
    const hand = opt(o, 'hand', ['reins', 'wrist', 'raise'] as const);
    inCm(pen, 3.9, 1.15, [0.48, 1], (px) => {
      drawKing(pen, o, hand, px);
    });
  },
};

const TRIUMPH: KitArt = {
  id: 'valerian-triumph',
  kind: 'rider',
  h: 3.9,
  aspect: 1.95,
  anchor: [0.3, 1],
  poses: { still: 1 },
  options: { philip: [true, false] },
  about:
    "the triumph of Shapur as the relief at Naqsh-e Rustam carves it: the king on his horse holds a standing Roman emperor, Valerian, by the wrist, while another, Philip, kneels before the horse with his hands held out; philip false leaves Valerian alone",
  draw(pen, o) {
    inCm(pen, 3.9, 1.95, [0.3, 1], (px) => {
      const { grip } = drawKing(pen, { ...o, pose: 'stand', frame: 0, frames: 1 }, 'wrist', px);
      // a step clear of the horse's head, so his face and the king's horse don't run together
      heldRoman(pen, grip[0] + 70, grip, px);
      if (o.v.philip !== false) kneelingRoman(pen, grip[0] + 162, px);
    });
  },
};

/**
 * Lactantius's story: the king mounting his horse from the bent back of the old emperor. the
 * horse stands; the Roman is down on his hands and knees by its flank; the king, on foot, has one
 * foot on his back and a hand on the saddle
 */
const FOOTSTOOL: KitArt = {
  id: 'valerian-footstool',
  kind: 'rider',
  h: 3.9,
  aspect: 1.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the story Lactantius tells: Shapur in the saddle, his near foot planted on the back of Valerian, down on his hands and knees by the horse's side as the king's step",
  draw(pen) {
    inCm(pen, 3.9, 1.2, [0.5, 1], (px) => {
      const hp: BeastPose = horsePose('stand', 0, 1);
      const hd = drawHorse(pen, hp, KING_HORSE, 'far');
      const look = kingLook();
      const d = dims(look.build);
      const reins = mix(hd.bit, hd.withers, 0.62);
      const seat: Pt = [hd.seat[0], hd.seat[1] + 4];
      // the Roman on his hands and knees under the stirrup, facing the horse's head
      const rl = romanLook(true);
      const rd = dims(rl.build);
      const rx = seat[0] - 26;
      const roman: Pose = {
        lean: 76,
        neck: 8,
        head: 14,
        legs: [leg(2, -88, 40), leg(8, -84, 40)],
        arms: [{ world: [rx + 62, -3], c: 92 }, { world: [rx + 70, -2], c: 92 }],
        grips: ['flat', 'flat'],
        items: [null, null],
        ground: [rx / rd.s, -56 / rd.s],
        lift: 0,
        flow: 0,
        phase: 0,
      };
      const rb = solve(roman, rd);
      const step = torsoPt(rb, 0, -30);
      const base = kingPose('stand', 0, 1, seat, d.s, hp.pitch, 'reins', [reins[0] - 6, reins[1] - 4], seat);
      const [na, nb] = reach(seat, [step[0] + 6, step[1] - 9], d.thigh, d.shin, -1);
      const body = solve({ ...base, legs: [leg(na, nb, 0), base.legs[1]], head: 6, neck: 4 }, d);
      drawFigure(pen, body, look, px, 'far-leg');
      drawHorse(pen, hp, KING_HORSE, 'body');
      drawHorse(pen, hp, KING_HORSE, 'near');
      tassels(pen, hd.seat, hd.withers, 0.2);
      const rp = new Path2D();
      rp.moveTo(...hd.bit);
      rp.quadraticCurveTo((hd.bit[0] + body.arms[0].wrist[0]) / 2, Math.max(hd.bit[1], body.arms[0].wrist[1]) + 6, ...body.arms[0].wrist);
      pen.line(rp, { w: Math.max(1.4, px * 1.1), alpha: 0.95 });
      drawFigure(pen, rb, rl, px);
      drawFigure(pen, body, look, px, 'rest');
      sword(pen, body);
      crown(pen, body, 0.3, 0.4);
    });
  },
};

/**
 * first person, at the grip, and the whole of it in one drawing: the king above you on his horse,
 * leaning out, his hand shut round your wrist, and your own forearm coming up to it from the foot
 * of the view. the king was a figure in the scene and only your arm was held, and the two never
 * met: what is held is fixed to the view, the scene is not, so his hand stood beside your wrist on
 * a desktop and above it on a phone, and your hand hid his horse's head. drawn together they meet
 * on every screen. an upright phone sees the middle two thirds of the box: the king, the grip and
 * the horse's head are all inside it
 */
const HOLD_WRIST: KitArt = {
  id: 'valerian-hold-wrist',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "first person, the capture: Shapur close above you on his horse, his near hand shut round your wrist, and your own forearm raised to it from the foot of the view, the hand open (the gesture of his reliefs, seen by the man he holds). a whole frame: the scene behind needs no king",
  draw(pen, o) {
    const ctx = pen.ctx;
    // box units to one of the king's centimetres: he is taller than the box, the horse cut at the knee
    const K = 0.46;
    const FOOT: Pt = [72, 132];
    ctx.save();
    ctx.translate(FOOT[0], FOOT[1]);
    ctx.scale(K, K);
    const king = drawKing(pen, { ...o, pose: 'stand', frame: 0, frames: 1 }, 'wrist', 1 / (K * pen.u));
    ctx.restore();
    // his wrist, and yours a hand's breadth past it
    const G: Pt = [FOOT[0] + king.grip[0] * K, FOOT[1] + king.grip[1] * K];
    const W: Pt = [G[0] + 6.4, G[1] - 1.6];
    // your forearm: narrow at the wrist and wide at the foot of the view, as an arm held out from
    // the eye is; the cloak hangs from it below the elbow
    const M: Pt = [W[0] + 8, W[1] + 20];
    const E: Pt = [W[0] + 25, 108];
    const arm = strip([W, M, E], [4.3, 8.4, 17]);
    pen.part(arm, 'skin');
    pen.line(arm, { w: 0.7, alpha: 0.9 });
    const muscle = new Path2D();
    curve([[W[0] + 1.2, W[1] + 5], [M[0] - 1.4, M[1] - 2], [M[0] + 4, M[1] + 9]], muscle);
    pen.line(muscle, { w: 0.4, alpha: 0.4 });
    const cloak = smooth([
      [M[0] - 3.5, M[1] + 9],
      [M[0] + 5, M[1] + 5.5],
      [M[0] + 13.5, M[1] + 10],
      [E[0] + 16, 108],
      [E[0] - 15, 108],
    ]);
    pen.part(cloak, 'accent');
    pen.line(cloak, { w: 0.7, alpha: 0.9 });
    const hem = new Path2D();
    curve([[M[0] - 3, M[1] + 9.6], [M[0] + 5, M[1] + 6.6], [M[0] + 13, M[1] + 10.6]], hem);
    curve([[M[0] + 2, M[1] + 12], [M[0] + 4, 100], [M[0] + 5, 108]], hem);
    curve([[M[0] + 9, M[1] + 13], [M[0] + 14, 100], [M[0] + 17, 108]], hem);
    pen.line(hem, { w: 0.6, alpha: 0.6 });

    // your hand above his grip, open and slack: the back of it, four fingers, the thumb toward him
    ctx.save();
    ctx.translate(W[0], W[1]);
    ctx.rotate(-0.75);
    ctx.scale(0.29, 0.29);
    const back = smooth([[-7.6, 3], [-9.8, -9], [-9.6, -19], [-5, -21.6], [4, -21.8], [9, -19], [9.6, -9], [7.6, 3]]);
    pen.part(back, 'skin');
    pen.line(back, { w: 1.6, alpha: 0.6 });
    // the fingers as one shape, each tip its own, parted by a line from each notch (a line round
    // every finger read as a bundle)
    const xs = [-6.9, -2.3, 2.3, 6.9];
    const tips = [-40, -43.5, -41.5, -36];
    const notch = (i: number): Pt => [(xs[i] + xs[i + 1]) / 2, Math.max(tips[i], tips[i + 1]) + 3.6];
    const fingers = smooth([
      [-9.2, -17],
      [-9.4, -31],
      [-8.8, tips[0] + 2.2],
      [xs[0], tips[0]],
      notch(0),
      [xs[1], tips[1]],
      notch(1),
      [xs[2], tips[2]],
      notch(2),
      [xs[3], tips[3]],
      [8.9, tips[3] + 2.4],
      [9.2, -26],
      [9.2, -17],
    ]);
    pen.part(fingers, 'skin');
    pen.line(fingers, { w: 1.7, alpha: 0.75 });
    const parts = new Path2D();
    [0, 1, 2].forEach((i) => {
      const [x, y] = notch(i);
      curve([[x, y], [x + 0.2, y + 7], [x + 0.3, y + 15]], parts);
    });
    pen.line(parts, { w: 1.4, alpha: 0.65 });
    const th = strip([[-8, -5], [-14.5, -14], [-18.5, -22]], [6.2, 5.2, 4.4]);
    pen.part(th, 'skin');
    pen.line(th, { w: 1.7, alpha: 0.75 });
    ctx.restore();

    // his hand over your wrist: along your arm (u) and across it (v, toward him negative)
    const len = Math.hypot(M[0] - W[0], M[1] - W[1]);
    const a: Pt = [(M[0] - W[0]) / len, (M[1] - W[1]) / len];
    const n: Pt = [a[1], -a[0]];
    const at = (u: number, v: number): Pt => [W[0] + a[0] * u + n[0] * v, W[1] + a[1] * u + n[1] * v];
    // the gold cuff of his sleeve, across his own wrist
    const el = king.body.arms[0].elbow;
    const elbow: Pt = [FOOT[0] + el[0] * K, FOOT[1] + el[1] * K];
    const cuff = strip([mix(G, elbow, 0.3), mix(G, elbow, 0.06)], [5.2, 4.8], undefined, false);
    pen.part(cuff, 'gold');
    pen.line(cuff, { w: 0.45, alpha: 0.7 });
    // the back of his hand, on his side of your wrist
    const palm = smooth([at(-1.2, -2), at(-1.6, -5.4), at(1.6, -7.6), at(5.6, -7), at(7.4, -4.2), at(7, -1.8)]);
    pen.part(palm, 'skin');
    pen.line(palm, { w: 0.5, alpha: 0.7 });
    // his four fingers shut across it, and the thumb round under them
    for (let i = 0; i < 4; i++) {
      const u = -0.3 + i * 1.8;
      const f = strip([at(u + 0.3, -3), at(u, 0.2), at(u + 0.5, 2.7)], [2, 1.9, 1.6]);
      pen.part(f, 'skin');
      pen.line(f, { w: 0.45, alpha: 0.85 });
    }
    const thumb = strip([at(6.6, -4.4), at(7.9, -1), at(7.3, 2)], [2.2, 2, 1.6]);
    pen.part(thumb, 'skin');
    pen.line(thumb, { w: 0.45, alpha: 0.85 });
  },
};

/**
 * the cliff of Naqsh-e Rustam: a wall of rock with four royal tombs cut high in it, each a cross
 * with a pillared porch in its arm, and below them the smooth panels where the Sasanian kings
 * carved their reliefs. wide, to stand behind a scene
 */
const CLIFF: KitArt = {
  id: 'valerian-cliff',
  kind: 'nature',
  h: 64,
  aspect: 3.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "the cliff of Naqsh-e Rustam in Persis: a long wall of layered rock, the four cross-shaped tombs of the Achaemenid kings cut high in it, and the smooth panels of the Sasanian reliefs below them",
  draw(pen, o) {
    const W = 340;
    const r = rng(o.seed, 7);
    // the rock's top, ragged and lower at the ends
    const top: number[] = [];
    for (let i = 0; i <= 34; i++) {
      const x = (i / 34) * W;
      const end = Math.min(x, W - x) / W;
      // the mountain falls away at either end of the face, so it reads as a cliff, not a wall
      const fall = Math.max(0, 1 - end / 0.09);
      top.push(x, 8 + (0.5 - Math.min(0.5, end * 2.6)) * 30 + r() * 4 + Math.sin(i * 1.3) * 1.6 + fall * fall * 52);
    }
    const rock = new Path2D();
    rock.moveTo(0, 100);
    for (let i = 0; i < top.length; i += 2) rock.lineTo(top[i], top[i + 1]);
    rock.lineTo(W, 100);
    rock.closePath();
    pen.part(rock, 'stone');
    // the strata and the cracks, only where there is rock above them (the ends fall away)
    const topAt = (x: number): number => {
      const i = Math.max(0, Math.min(33, Math.floor((x / W) * 34)));
      const u = (x / W) * 34 - i;
      return top[i * 2 + 1] * (1 - u) + top[i * 2 + 3] * u;
    };
    const strata = new Path2D();
    for (let j = 0; j < 9; j++) {
      const y = 22 + j * 8.6 + r() * 2;
      let open = false;
      for (let x = 0; x <= W; x += 8.5) {
        const yy = y + Math.sin(x * 0.05 + j) * 1.1 + (r() - 0.5) * 0.8;
        const inside = topAt(x) < yy - 1.5;
        if (inside && open) strata.lineTo(x, yy);
        else if (inside) strata.moveTo(x, yy);
        open = inside;
      }
    }
    for (let j = 0; j < 22; j++) {
      const x = r() * W;
      const y = 20 + r() * 60;
      if (topAt(x) > y - 2) continue;
      strata.moveTo(x, y);
      strata.lineTo(x + (r() - 0.5) * 3, y + 4 + r() * 10);
    }
    pen.line(strata, { w: 0.35, alpha: 0.45 });
    // the four tombs, high up, each a cross: the porch's four columns in the cross-arm, a door
    const tombs = [44, 122, 214, 292];
    for (const cx of tombs) {
      const y0 = 22;
      const cross = poly([
        [cx - 7, y0],
        [cx + 7, y0],
        [cx + 7, y0 + 9],
        [cx + 22, y0 + 9],
        [cx + 22, y0 + 23],
        [cx + 7, y0 + 23],
        [cx + 7, y0 + 36],
        [cx - 7, y0 + 36],
        [cx - 7, y0 + 23],
        [cx - 22, y0 + 23],
        [cx - 22, y0 + 9],
        [cx - 7, y0 + 9],
      ]);
      pen.part(cross, 'dark', { alpha: 0.55 });
      pen.line(cross, { w: 0.6, alpha: 0.8 });
      const cols = new Path2D();
      for (let c = 0; c < 4; c++) {
        const x = cx - 15 + c * 10;
        cols.moveTo(x, y0 + 11.5);
        cols.lineTo(x, y0 + 22);
      }
      pen.line(cols, { w: 1.4, alpha: 0.8 });
      pen.part(poly([[cx - 2.4, y0 + 22.5], [cx + 2.4, y0 + 22.5], [cx + 2.4, y0 + 17], [cx - 2.4, y0 + 17]]), 'dark');
      // the upper arm: the king on his platform before a fire altar
      const up = new Path2D();
      up.moveTo(cx - 4, y0 + 7);
      up.lineTo(cx + 4, y0 + 7);
      up.moveTo(cx - 2, y0 + 7);
      up.lineTo(cx - 2, y0 + 3);
      up.moveTo(cx + 3, y0 + 7);
      up.lineTo(cx + 3, y0 + 4.5);
      pen.line(up, { w: 0.7, alpha: 0.6 });
    }
    // below the tombs, the smoothed panels of the Sasanian reliefs, cut back into the rock
    for (const [x, w] of [[86, 30], [166, 40], [256, 26]] as const) {
      const p = poly([[x, 66], [x + w, 66], [x + w, 92], [x, 92]]);
      pen.part(p, 'pale', { alpha: 0.35 });
      pen.line(p, { w: 0.6, alpha: 0.7 });
    }
    // fallen blocks and scree along the foot
    const scree = new Path2D();
    for (let i = 0; i < 26; i++) {
      const x = r() * W;
      const w = 3 + r() * 6;
      scree.moveTo(x, 100);
      scree.lineTo(x + w * 0.3, 100 - 2 - r() * 3);
      scree.lineTo(x + w, 100);
      scree.closePath();
    }
    pen.part(scree, 'stone');
    pen.line(scree, { w: 0.35, alpha: 0.5 });
  },
};

/**
 * the Kaaba of Zoroaster: the square stone tower that faces the cliff, with blind windows of dark
 * stone, a door high up reached by a stair, and on its walls Shapur's inscription in three languages
 */
const KAABA: KitArt = {
  id: 'valerian-kaaba',
  kind: 'building',
  h: 13,
  aspect: 0.86,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "the Kaaba of Zoroaster at Naqsh-e Rustam: a square tower of pale stone blocks with blind windows of dark stone, a stair to the door high up, and the lines of Shapur's inscription on its lower walls",
  draw(pen) {
    const W = 86;
    const L = 10;
    const R = W - 10;
    const tower = poly([[L, 100], [R, 100], [R, 14], [R + 2, 14], [R + 2, 8], [L - 2, 8], [L - 2, 14], [L, 14]]);
    pen.part(tower, 'stone');
    // the courses of the blocks
    const courses = new Path2D();
    for (let y = 16; y < 100; y += 5.4) {
      courses.moveTo(L, y);
      courses.lineTo(R, y);
      const off = ((y / 5.4) | 0) % 2 ? 0 : 6;
      for (let x = L + off; x < R; x += 12) {
        courses.moveTo(x, y);
        courses.lineTo(x, y + 5.4);
      }
    }
    pen.line(courses, { w: 0.3, alpha: 0.4 });
    // the dentils of the cornice
    const dent = new Path2D();
    for (let x = L; x < R; x += 3) {
      dent.moveTo(x, 10);
      dent.lineTo(x, 13);
    }
    pen.line(dent, { w: 0.9, alpha: 0.6 });
    // blind windows in dark stone, two rows of three, and the door
    for (const y of [20, 40]) {
      for (const x of [20, 37, 54]) {
        const wdw = poly([[x, y], [x + 11, y], [x + 11, y + 13], [x, y + 13]]);
        pen.part(wdw, 'dark', { alpha: 0.8 });
      }
    }
    const door = poly([[37, 58], [48, 58], [48, 76], [37, 76]]);
    pen.part(door, 'dark');
    // the stair up to it
    const stair = poly([[30, 100], [56, 100], [50, 77], [36, 77]]);
    pen.part(stair, 'stone');
    const steps = new Path2D();
    for (let i = 0; i < 9; i++) {
      const y = 79 + i * 2.5;
      steps.moveTo(36 - i * 0.7, y);
      steps.lineTo(50 + i * 0.7, y);
    }
    pen.line(steps, { w: 0.4, alpha: 0.6 });
    // the inscription: long lines of small writing on the lower wall either side of the stair
    const text = new Path2D();
    const r = frng(61);
    for (let j = 0; j < 9; j++) {
      const y = 80 + j * 2.2;
      for (const [x0, x1] of [[L + 2, 28], [58, R - 2]] as const) {
        let x = x0;
        while (x < x1) {
          const w = 0.8 + r() * 2.4;
          text.moveTo(x, y);
          text.lineTo(Math.min(x1, x + w), y + (r() - 0.5) * 0.3);
          x += w + 0.6 + r() * 0.8;
        }
      }
    }
    pen.line(text, { w: 0.45, alpha: 0.7 });
  },
};

export const ARTS: readonly KitArt[] = [SHAPUR, TRIUMPH, FOOTSTOOL, HOLD_WRIST, CLIFF, KAABA];
