import type { KitArt, Pen } from '../types';
import { circle, curve, mix, oval, poly, smooth, strip, type P, type Q } from './geom';
import { flame } from './body';

/**
 * what a first-person viewer holds, drawn as seen from the eyes and fixed to the view: the box
 * is the frame at 16:9, anchored at its bottom centre, drawn in its own units (178 by 100).
 * in a gait, frame 0 has the horse's head at the top of its nod (a hoof leaving the ground);
 * the camera rig should dip a quarter stride later.
 */

const W = 178;

/**
 * a fist seen from behind, round something held across it: the back of the hand, the four fingers
 * rolled over the grip as four rounded ends in a row, the thumb along the side nearer the middle.
 * thumb 1 puts it on the fist's right (a left hand), -1 on its left (a right hand). no short
 * strokes on a round shape: two ticks and a curve under them read as a smiling face. exported so a
 * story's own held drawings can take the same hand
 */
export function fist(pen: Pen, c: P, s: number, turn: number, sleeve: 'cloth' | 'metal' | 'skin' = 'cloth', thumb: 1 | -1 = -1): void {
  const ca = Math.cos(turn);
  const sa = Math.sin(turn);
  const S = (x: number, y: number): P => [c[0] + (x * ca - y * sa) * s, c[1] + (x * sa + y * ca) * s];
  // x toward the thumb's side
  const T = (x: number, y: number): P => S(x * thumb, y);
  // the forearm from below the frame
  pen.part(strip([S(0, 40), S(0, 4)], [16 * s, 12 * s], undefined, false), sleeve === 'skin' ? 'skin' : sleeve === 'metal' ? 'metal' : 'cloth2');
  // the fingers over the grip, little finger to index, each its own rounded end past the knuckles
  const fingers = new Path2D();
  const xs = [-5.6, -1.9, 1.9, 5.5];
  const ends = [-10.4, -12, -12.2, -11.4];
  for (let i = 0; i < 4; i++) strip([T(xs[i], -3), T(xs[i] + 0.15 * thumb, ends[i])], [3.9 * s, 3.6 * s], fingers);
  pen.part(fingers, 'skin');
  pen.line(fingers, { w: 0.5, alpha: 0.6 });
  // the back of the hand over their roots, wrist to knuckles
  const back = smooth([T(-6.4, 4.6), T(-7.8, -0.6), T(-7.4, -5.4), T(-3.6, -7), T(0, -7.4), T(3.8, -7.1), T(7.3, -5.6), T(7.6, -0.6), T(6.4, 4.6), T(0, 5.6)]);
  pen.part(back, 'skin');
  pen.line(back, { w: 0.5, alpha: 0.55 });
  // the thumb, from the heel of the hand up the side and over the first finger
  const th = strip([T(6.6, 3), T(8.4, -2.4), T(6.8, -7.2), T(3.6, -9.4)], [4.6 * s, 4.4 * s, 3.8 * s, 3.2 * s]);
  pen.part(th, 'skin');
  pen.line(th, { w: 0.5, alpha: 0.65 });
}

const HOLD_REINS: KitArt = {
  id: 'hold-reins',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { walk: 8, gallop: 8, stand: 1 },
  about: "first person in the saddle: the horse's neck, mane and ears ahead, your hands on the reins; it nods with the gait",
  draw(pen, o) {
    const ph = o.frames > 0 ? o.frame / o.frames : 0;
    const gallop = o.pose === 'gallop';
    const amp = o.pose === 'stand' ? 0 : gallop ? 1 : 0.4;
    // the head nods twice a walking stride, once a galloping one
    const nod = Math.sin(ph * Math.PI * 2 * (gallop ? 1 : 2) - Math.PI / 2) * 4 * amp;
    const sway = Math.sin(ph * Math.PI * 2) * 2 * amp;
    const top: P = [W / 2 + sway, 40 + nod];
    // the neck from the withers to the poll: broad at our knees, narrowing as it runs away
    const neck = smooth([
      [W / 2 - 48, 104],
      [W / 2 - 40, 90],
      [top[0] - 24, top[1] + 34],
      [top[0] - 14, top[1] + 12],
      [top[0] - 9, top[1]],
      [top[0] + 9, top[1]],
      [top[0] + 14, top[1] + 12],
      [top[0] + 24, top[1] + 34],
      [W / 2 + 40, 90],
      [W / 2 + 48, 104],
    ]);
    pen.part(neck, 'beast');
    // the neck in the round: its far side in shade, the crest catching the light
    const shadeSide = smooth([
      [W / 2 - 48, 104],
      [W / 2 - 40, 90],
      [top[0] - 24, top[1] + 34],
      [top[0] - 14, top[1] + 12],
      [top[0] - 9, top[1] + 2],
      [top[0] - 4, top[1] + 14],
      [top[0] - 12, top[1] + 40],
      [W / 2 - 24, 104],
    ]);
    if (pen.paint.mode === 'flat' || pen.paint.mode === 'painted') {
      pen.part(shadeSide, 'dark', { alpha: 0.22 });
      const crest = smooth([[top[0] - 2, top[1] + 4], [top[0] + 3, top[1] + 4], [top[0] + 6, top[1] + 40], [W / 2 + 8, 104], [W / 2 - 4, 104], [top[0], top[1] + 40]]);
      pen.part(crest, 'pale', { alpha: 0.12 });
    }
    // the crest's light and the shoulder muscles
    const fine = new Path2D();
    curve([[W / 2 - 28, 100], [top[0] - 18, top[1] + 40], [top[0] - 12, top[1] + 22]], fine);
    curve([[W / 2 + 26, 100], [top[0] + 16, top[1] + 40], [top[0] + 10, top[1] + 22]], fine);
    pen.line(fine, { w: 0.6, alpha: 0.3 });
    if (pen.paint.mode !== 'line') pen.line(neck, { w: 0.6, alpha: 0.4 });
    // the ears: long, pricked forward at a walk, laid back at the gallop
    const back = gallop ? 0.55 : 0;
    const flick = Math.sin(ph * Math.PI * 4) * 1.2 * amp;
    for (const side of [-1, 1]) {
      const base: P = [top[0] + side * 6.5, top[1] + 1];
      const tip: P = [base[0] + side * (1.5 + back * 6) + flick * side, base[1] - 17 + back * 7];
      const ear = smooth([[base[0] - side * 3.6, base[1] + 2], [base[0] - side * 3, base[1] - 7], [...tip, 1] as Q, [base[0] + side * 3.4, base[1] - 6], [base[0] + side * 3.6, base[1] + 1]]);
      pen.part(ear, 'beast');
      const inner = smooth([[base[0] - side * 1.4, base[1] - 1], [tip[0] - side * 0.6, tip[1] + 5], [base[0] + side * 1.6, base[1] - 2]]);
      pen.part(inner, 'dark', { alpha: 0.45 });
      if (pen.paint.mode !== 'line') pen.line(ear, { w: 0.5, alpha: 0.5 });
    }
    // the headstall behind the ears, and a lock of forelock blown between them
    pen.part(strip([[top[0] - 10, top[1] + 4], [top[0], top[1] + 2], [top[0] + 10, top[1] + 4]], [2.2, 2.2, 2.2], undefined, false), 'leather');
    pen.part(strip([[top[0] - 1, top[1] + 1], [top[0] + 1 + sway * 0.4, top[1] - 7]], [4, 1.4]), 'dark');
    // the mane falls to the right in locks; at the gallop they lift and stream back at us
    const locks = new Path2D();
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const root: P = [top[0] + 4 + t * 30, top[1] + 2 + t * 58];
      const len = 8 + t * 12 + (i % 3) * 2;
      const wave = Math.sin(ph * Math.PI * (gallop ? 8 : 4) + i * 1.7) * (gallop ? 4 : 1.5) * amp;
      const lift = gallop ? 4 + Math.sin(ph * Math.PI * 2 + i) * 3 : 0;
      const tip: P = [root[0] + len * 0.8 + wave, root[1] + len * 0.55 - lift];
      const mid: P = [(root[0] + tip[0]) / 2 + 1.5, (root[1] + tip[1]) / 2 + 2 - lift * 0.4];
      strip([root, mid, tip], [5 + t * 3, 4 + t * 2, 1.2], locks);
    }
    pen.part(locks, 'dark');
    const strands = new Path2D();
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      const q: P = [top[0] + 6 + t * 30, top[1] + 4 + t * 58];
      curve([q, [q[0] + 4, q[1] + 2], [q[0] + 8 + (gallop ? 3 : 0), q[1] + 7]], strands);
    }
    pen.line(strands, { w: 0.5, alpha: 0.5 });
    // the cheek straps of the bridle running down past the ears
    const straps = new Path2D();
    curve([[top[0] - 10, top[1] + 4], [top[0] - 12, top[1] + 10], [top[0] - 11, top[1] + 16]], straps);
    curve([[top[0] + 10, top[1] + 4], [top[0] + 12, top[1] + 10], [top[0] + 11, top[1] + 16]], straps);
    pen.line(straps, { w: 1.1, alpha: 0.9 });
    // the reins from the bit, out of sight below the head, to the hands
    const hl: P = [W / 2 - 32 + sway * 0.6, 92 + nod * 0.3];
    const hr: P = [W / 2 + 32 + sway * 0.6, 92 + nod * 0.3];
    // the reins: leather straps from the bit, below the head, back to the hands
    for (const [side, hand] of [
      [-1, hl],
      [1, hr],
    ] as const) {
      const bit: P = [top[0] + side * 10, top[1] + 12];
      const sag: P = [top[0] + side * 24, top[1] + 34 + nod];
      pen.part(strip([bit, sag, hand], [1.4, 2, 2.4]), 'leather');
    }
    fist(pen, hl, 1, 0.25, 'cloth', 1);
    fist(pen, hr, 1, -0.25, 'cloth', -1);
  },
};

const HOLD_SWORD: KitArt = {
  id: 'hold-sword',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { still: 1, walk: 8, swing: 4 },
  about: 'first person: your right hand on a drawn sword, the blade raised before you; swing cuts',
  draw(pen, o) {
    const ph = o.frames > 0 ? o.frame / o.frames : 0;
    const walk = o.pose === 'walk' ? Math.sin(ph * Math.PI * 4) * 2 : 0;
    const k = o.pose === 'swing' ? [0, -0.6, 1, 0.4][o.frame] ?? 0 : 0;
    const hand: P = [W * 0.72 - k * 30, 88 + walk - k * 6];
    const a = -1.15 - k * 0.5;
    const tip: P = [hand[0] + Math.cos(a) * 74, hand[1] + Math.sin(a) * 74];
    const side: P = [Math.cos(a + Math.PI / 2) * 3.4, Math.sin(a + Math.PI / 2) * 3.4];
    const guard = mix(hand, tip, 0.1);
    const blade = poly([
      [guard[0] + side[0], guard[1] + side[1]],
      [mix(guard, tip, 0.85)[0] + side[0] * 0.9, mix(guard, tip, 0.85)[1] + side[1] * 0.9],
      [...tip, 1] as Q,
      [mix(guard, tip, 0.85)[0] - side[0] * 0.9, mix(guard, tip, 0.85)[1] - side[1] * 0.9],
      [guard[0] - side[0], guard[1] - side[1]],
    ]);
    pen.part(blade, 'metal');
    pen.line(curve([mix(guard, tip, 0.05), mix(guard, tip, 0.8)]), { w: 0.5, alpha: 0.6 });
    pen.part(strip([[guard[0] - side[0] * 2.6, guard[1] - side[1] * 2.6], [guard[0] + side[0] * 2.6, guard[1] + side[1] * 2.6]], [4, 4], undefined, false), 'gold');
    fist(pen, hand, 1.3, a + Math.PI / 2, 'cloth');
    if (k > 0.8) pen.glow(tip[0], tip[1], 10, pen.colour('pale'), 0.4);
  },
};

const HOLD_PEN: KitArt = {
  id: 'hold-pen',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { write: 8, still: 1 },
  about: 'first person at night: your hand writing on a page by lamplight (Marcus at his Meditations, Caesar at his Commentaries)',
  draw(pen, o) {
    const ph = o.frames > 0 ? o.frame / o.frames : 0;
    const writing = o.pose === 'write';
    // the page in perspective
    const page = poly([
      [24, 100],
      [44, 46],
      [140, 46],
      [164, 100],
    ]);
    pen.part(page, 'pale');
    pen.line(page, { w: 0.6, alpha: 0.6 });
    // lines already written, and the one the pen is on
    const lines = new Path2D();
    const done = 4;
    for (let i = 0; i < 7; i++) {
      const y = 52 + i * 6.8;
      const x0 = 46 - (y - 46) * 0.37 + 6;
      const x1 = 138 + (y - 46) * 0.44 - 6;
      if (i < done) {
        for (let x = x0; x < x1 - 4; x += 5 + ((i * 7 + x) % 3)) {
          lines.moveTo(x, y);
          lines.lineTo(x + 3 + ((x * 13) % 2), y - 0.6);
        }
      } else if (i === done) {
        const end = x0 + (x1 - x0) * (writing ? 0.25 + ph * 0.5 : 0.5);
        for (let x = x0; x < end; x += 5) {
          lines.moveTo(x, y);
          lines.lineTo(x + 3, y - 0.6);
        }
      }
    }
    pen.line(lines, { w: 0.8, alpha: 0.85 });
    // the lamp at the left, its flame trembling
    const lamp = smooth([[10, 60], [26, 58], [34, 62], [26, 68], [12, 68]]);
    pen.part(lamp, 'stone');
    const fl = flame([31, 58], 180, 7, ph);
    pen.part(fl, 'fire');
    pen.glow(31, 54, 60 + Math.sin(ph * Math.PI * 6) * 3, pen.colour('fire'), 0.35);
    // the hand and the reed pen
    const y = 52 + done * 6.8;
    const nib: P = [46 - (y - 46) * 0.37 + 6 + (138 + (y - 46) * 0.44 - 12 - (46 - (y - 46) * 0.37 + 6)) * (writing ? 0.25 + ph * 0.5 : 0.5), y - 1 + (writing ? Math.sin(ph * Math.PI * 16) * 0.8 : 0)];
    const penTop: P = [nib[0] + 20, nib[1] - 30];
    pen.part(strip([nib, penTop], [1.2, 2]), 'wood');
    // the hand from the right, over its own shadow on the page (a pale hand on a pale page was a
    // blank blob in the print looks): the sleeve, the last two fingers curled under, the back of the
    // hand, then the three that hold the reed, the middle under it, the index along it, the thumb
    const H = (x: number, y: number): P => [nib[0] + x, nib[1] + y];
    pen.part(smooth([H(8, 3), H(22, -1), H(38, 9), H(42, 24), H(30, 28), H(14, 19)]), 'dark', { alpha: 0.16 });
    pen.part(strip([H(24, 14), H(46, 104 - nib[1])], [16, 22], undefined, false), 'cloth2');
    const curled = new Path2D();
    strip([H(23, 8), H(17, 11), H(12.5, 8.5)], [5.2, 4.8, 4.2], curled);
    strip([H(27, 12), H(21.5, 15.5), H(17, 13.5)], [4.8, 4.4, 3.8], curled);
    pen.part(curled, 'skin');
    pen.line(curled, { w: 0.6, alpha: 0.75 });
    const back = smooth([H(10, -6), H(16, -12.5), H(25, -11), H(31.5, -2), H(32, 10), H(26, 15.5), H(18, 9), H(12, 2)]);
    pen.part(back, 'skin');
    pen.line(back, { w: 0.6, alpha: 0.75 });
    const middle = strip([H(14, -1.5), H(8.5, 1.2), H(4.6, 1)], [4.2, 3.8, 3.2]);
    pen.part(middle, 'skin');
    pen.line(middle, { w: 0.55, alpha: 0.75 });
    const index = strip([H(17, -10.5), H(10, -7), H(5.4, -3.2)], [4.4, 3.8, 3.2]);
    pen.part(index, 'skin');
    pen.line(index, { w: 0.55, alpha: 0.75 });
    const thumb = strip([H(13, -15), H(7.6, -13), H(3.4, -8.6)], [5, 4.2, 3.4]);
    pen.part(thumb, 'skin');
    pen.line(thumb, { w: 0.55, alpha: 0.75 });
  },
};

const HOLD_SCROLL: KitArt = {
  id: 'hold-scroll',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { still: 1, read: 4 },
  about: 'first person: an open scroll held in both hands, its columns of writing before you; read rolls it on',
  draw(pen, o) {
    const shift = o.pose === 'read' ? (o.frame / Math.max(1, o.frames)) * 8 : 0;
    const l: P = [40, 74];
    const r: P = [138, 74];
    const sheet = poly([
      [l[0], l[1] - 26],
      [r[0], r[1] - 26],
      [r[0], r[1] + 22],
      [l[0], l[1] + 22],
    ]);
    pen.part(sheet, 'pale');
    const cols = new Path2D();
    for (let c = 0; c < 3; c++) {
      const x0 = l[0] + 8 + c * 32 - (shift % 32);
      if (x0 < l[0] + 2 || x0 > r[0] - 26) continue;
      for (let i = 0; i < 9; i++) {
        const y = l[1] - 20 + i * 4.6;
        cols.moveTo(x0, y);
        cols.lineTo(x0 + 22 - ((i * 5 + c) % 4), y);
      }
    }
    pen.line(cols, { w: 0.7, alpha: 0.8 });
    for (const [p, side] of [
      [l, -1],
      [r, 1],
    ] as const) {
      const roll = poly([
        [p[0] - 5, p[1] - 30],
        [p[0] + 5, p[1] - 30],
        [p[0] + 5, p[1] + 26],
        [p[0] - 5, p[1] + 26],
      ]);
      pen.part(roll, 'pale');
      pen.line(roll, { w: 0.5, alpha: 0.6 });
      pen.part(oval(p[0], p[1] - 31, 3, 2), 'wood');
      pen.part(oval(p[0], p[1] + 27, 3, 2), 'wood');
      fist(pen, [p[0] + side * 2, p[1] + 14], 1.15, side * 0.2, 'cloth', side === -1 ? 1 : -1);
    }
  },
};

const HOLD_TORCH: KitArt = {
  id: 'hold-torch',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { flicker: 6, walk: 8 },
  about: 'first person: a torch held up in your right hand, its flame moving, its light on everything near',
  draw(pen, o) {
    const ph = o.frames > 0 ? o.frame / o.frames : 0;
    const bob = o.pose === 'walk' ? Math.sin(ph * Math.PI * 4) * 2 : 0;
    const hand: P = [W * 0.74, 80 + bob];
    const top: P = [hand[0] - 8, hand[1] - 40];
    pen.glow(top[0], top[1] - 6, 90, pen.colour('fire'), 0.4);
    const foot: P = [hand[0] + 3, hand[1] + 16];
    pen.part(strip([foot, top], [6, 7]), 'wood');
    // a line of grain along the shaft, so it reads as a stick of wood and not a pale rod
    const grain = new Path2D();
    curve([mix(foot, top, 0.35), mix(foot, top, 0.6), mix(foot, top, 0.82)].map(([x, y]) => [x + 0.8, y] as P), grain);
    pen.line(grain, { w: 0.4, alpha: 0.4 });
    const head = strip([[top[0] - 0.6, top[1] + 6], [top[0] - 1.6, top[1] - 2]], [9, 9], undefined, false);
    pen.part(head, 'rope');
    // the rag bound round the head in turns
    const turns = new Path2D();
    for (let i = 0; i < 3; i++) {
      const y = top[1] + 4.2 - i * 2.6;
      const x = top[0] - 0.8 - i * 0.35;
      curve([[x - 4.2, y + 0.6], [x, y - 0.5], [x + 4.2, y + 0.4]], turns);
    }
    pen.line(turns, { w: 0.7, alpha: 0.7 });
    pen.part(flame([top[0] - 1.6, top[1] - 2], 180 - 10 + Math.sin(ph * Math.PI * 2) * 8, 18, ph), 'fire');
    pen.part(flame([top[0] - 1, top[1] - 3], 180 + Math.sin(ph * Math.PI * 2 + 1) * 10, 10, ph + 0.3), 'fire');
    pen.glow(top[0], top[1] - 10, 26, pen.colour('fire'), 0.9);
    torchGrip(pen, hand, 1.3, Math.atan2(top[0] - foot[0], foot[1] - top[1]));
  },
};

/**
 * the right hand round the torch's shaft, the shaft upright through it (turn leans it with the
 * shaft): the four fingers wrapped across it, one band each from the index at the top to the
 * little finger, their tips curled round on the near side, the thumb over the index, the back of
 * the hand and the wrist on the far side and the sleeve below. the fist seen from behind, its
 * fingers standing in a row along the shaft, read as a pale mitten in the woodcut
 */
function torchGrip(pen: Pen, c: P, s: number, turn: number): void {
  const ca = Math.cos(turn);
  const sa = Math.sin(turn);
  const S = (x: number, y: number): P => [c[0] + (x * ca - y * sa) * s, c[1] + (x * sa + y * ca) * s];
  // the forearm from below the frame, in its sleeve, coming up from the right
  pen.part(strip([S(12, 40), S(6, 7)], [15 * s, 12 * s], undefined, false), 'cloth2');
  // the back of the hand behind the shaft, wrist to knuckles
  const back = smooth([S(0, -9.4), S(6.6, -9), S(10.4, -3.4), S(10.6, 4), S(8, 9.4), S(2, 9.8)]);
  pen.part(back, 'skin');
  pen.line(back, { w: 0.6, alpha: 0.75 });
  // the fingers across the shaft: a band each, the little finger shorter, their tips rounded
  const fingers = new Path2D();
  const rows = [-6.6, -2.2, 2.2, 6.3];
  const tips = [-8.2, -8.8, -8.4, -6.8];
  rows.forEach((y, i) => strip([S(7.6, y), S(tips[i], y + 0.5)], [(i === 3 ? 3.7 : 4.3) * s], fingers));
  pen.part(fingers, 'skin');
  pen.line(fingers, { w: 0.75, alpha: 0.85 });
  // the knuckles where each finger bends round the shaft's near edge
  const bends = new Path2D();
  rows.forEach((y, i) => curve([S(-3.4, y - 1.6), S(-4.6, y + 0.2), S(-3.6, y + (i === 3 ? 1.5 : 1.9))], bends));
  pen.line(bends, { w: 0.55, alpha: 0.6 });
  // the thumb, from the heel of the hand across the index finger, its tip on the shaft
  const th = strip([S(6.4, -1.4), S(2.4, -8.2), S(-2.6, -10.6)], [5 * s, 4.4 * s, 3.8 * s]);
  pen.part(th, 'skin');
  pen.line(th, { w: 0.75, alpha: 0.85 });
}

const HOLD_SHIELD: KitArt = {
  id: 'hold-shield',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { still: 1, walk: 8, brace: 4 },
  about: "first person in the line: the inside of your shield at the left edge, your hand on its grip; brace pushes it forward",
  draw(pen, o) {
    const ph = o.frames > 0 ? o.frame / o.frames : 0;
    const bob = o.pose === 'walk' ? Math.sin(ph * Math.PI * 4) * 2 : 0;
    const push = o.pose === 'brace' ? [0, 6, 10, 4][o.frame] ?? 0 : 0;
    const x = 52 + push;
    const board = smooth([[-12, 4 + bob], [x - 10, -2 + bob], [x + 4, 24 + bob], [x + 7, 62 + bob], [x, 104], [-12, 104]]);
    pen.part(board, 'wood');
    if (pen.paint.mode === 'flat' || pen.paint.mode === 'painted') pen.part(board, 'dark', { alpha: 0.25 });
    const rim = new Path2D();
    curve([[-12, 4 + bob], [x - 10, -2 + bob], [x + 4, 24 + bob], [x + 7, 62 + bob], [x, 104]], rim);
    pen.line(rim, { w: 3.4, alpha: 0.9 });
    const planks = new Path2D();
    for (let i = 1; i < 5; i++) curve([[-12, 4 + i * 20 + bob], [x * 0.6, 2 + i * 20 + bob], [x + 5, 6 + i * 20 + bob]], planks);
    pen.line(planks, { w: 0.6, alpha: 0.4 });
    // the grip across the back of the boss, and the left fist on it, the forearm up from below
    const grip: P = [x * 0.55, 60 + bob];
    pen.part(strip([[grip[0] - 12, grip[1]], [grip[0] + 12, grip[1]]], [5, 5], undefined, false), 'leather');
    fist(pen, [grip[0] + 2, grip[1] + 4], 1.25, 0.35, 'metal', 1);
    pen.part(circle(x - 4, 10 + bob, 2), 'metal');
    pen.part(circle(x + 2, 90, 2), 'metal');
  },
};

export const HOLDS: readonly KitArt[] = [HOLD_REINS, HOLD_SWORD, HOLD_PEN, HOLD_SCROLL, HOLD_TORCH, HOLD_SHIELD];
