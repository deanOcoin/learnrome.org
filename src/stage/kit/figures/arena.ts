import type { KitArt, Pen } from '../types';
import { drawBeast, gaitPose, neckHead, standPose, type BeastBody, type BeastDef, type BeastPose, type Gait, type LegDef } from './beasts';
import { circle, curve, mix, oval, poly, smooth, strip, type P, type Q } from './geom';

/**
 * the beasts of the sacrifice and the arena, drawn for their silhouettes: the lion's mane over
 * his shoulders and his heavy forequarters, the bull's hump and dewlap and forward horns, the
 * goat's arched horns and beard, and Commodus's ostrich, which runs (Herodian 1.15.5 says he shot
 * their heads off with crescent-headed arrows and they ran on; beheaded draws that, cleanly).
 */

/**
 * a drawing in centimetres from its anchor, scaled into the box. lift raises it by the depth of
 * a hoof or a paw, which the rig draws below the foot's point, so it stands on the ground line
 * rather than in it; k shrinks a beast whose horns would leave the box
 */
function inBox(pen: Pen, h: number, aspect: number, draw: () => void, lift = 0, k = 1): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(0.5 * aspect * 100, 100);
  ctx.scale(k / h, k / h);
  ctx.translate(0, -lift);
  draw();
  ctx.restore();
}

function leg(root: P, upper: number, lower: number, pastern: number, front: boolean, r: readonly [number, number, number, number], foot: LegDef['foot'], restX: number): LegDef {
  return { root, upper, lower, pastern, bend: front ? -1 : 1, r, foot, restX, front };
}

/** a closed outline made shaggy: a point pushed out between each pair, as tufts of hair */
function shaggy(pts: readonly P[], amp: number, centre: P): Q[] {
  const out: Q[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const m = mix(a, b, 0.5);
    const dx = m[0] - centre[0];
    const dy = m[1] - centre[1];
    const l = Math.hypot(dx, dy) || 1;
    out.push([a[0], a[1]]);
    out.push([m[0] + (dx / l) * amp * (i % 2 ? 0.7 : 1), m[1] + (dy / l) * amp * (i % 2 ? 0.7 : 1), 1]);
  }
  return out;
}

function run(g: Gait): Gait {
  return { ...g, duty: 0.34, stride: g.stride * 2, lift: g.lift * 2, offsets: [0.9, 0.55, 0, 0.65], bob: g.bob * 2.5, pitch: 4 };
}

/* ------------------------------------------------------------------ the lion */

const LION_BODY: BeastBody = {
  centre: [0, -76],
  legs: [
    leg([-52, -66], 33, 30, 9, false, [17, 7, 5, 6.6], 'paw', -56),
    leg([50, -68], 31, 30, 8, true, [16, 7.6, 5.8, 7.2], 'paw', 54),
    leg([-52, -66], 33, 30, 9, false, [17, 7, 5, 6.6], 'paw', -56),
    leg([50, -68], 31, 30, 8, true, [16, 7.6, 5.8, 7.2], 'paw', 54),
  ],
};

const LION: BeastDef = {
  body: LION_BODY,
  // a level back, the deep chest and the tucked flank of a cat
  outline: [
    [62, -106],
    [30, -100],
    [0, -96],
    [-30, -97],
    [-58, -100],
    [-74, -94],
    [-80, -80],
    [-74, -62],
    [-58, -52],
    [-36, -56],
    [-12, -52],
    [16, -48],
    [44, -44],
    [62, -48],
    [74, -62],
    [78, -84],
    [72, -100],
  ],
  neckPivot: [62, -92],
  neck: [
    [-14, -14],
    [8, -24],
    [22, -22],
    [26, -4],
    [18, 14],
    [-8, 16],
  ],
  poll: [18, -20],
  head: [
    [-6, -4],
    [4, -10],
    [16, -10],
    [28, -6],
    [37, 2],
    [39, 12],
    [35, 20],
    [24, 23],
    [12, 21],
    [0, 14],
  ],
  role: 'beast2',
  tail: { root: [-78, -92], len: 86, w: [7, 5, 4, 3.4], up: -26, tuft: true },
  eye: [20, -1],
};

const LION_WALK: Gait = { duty: 0.6, stride: 72, lift: 14, offsets: [0, 0.25, 0.5, 0.75], bob: 2, pitch: 1 };

function lionDraw(pen: Pen, pose: BeastPose, roar: number): void {
  const D: BeastDef = roar > 0 ? { ...LION, body: LION.body } : LION;
  drawBeast(pen, D, pose, {
    afterBody: (_xf, headXf) => {
      const { neckXf } = neckHead(D, pose);
      // the mane: over the head's back, the neck and the shoulders, down to the chest
      const ring: P[] = [
        [12, -40],
        [-4, -38],
        [-20, -28],
        [-28, -10],
        [-26, 8],
        [-18, 26],
        [-6, 40],
        [10, 46],
        [24, 42],
        [32, 28],
        [36, 10],
        [34, -10],
        [26, -30],
      ];
      const mane = shaggy(ring, 7, [8, 4]).map((q) => [...neckXf(q), q.length > 2 ? 1 : 0] as const).map((q) => (q[2] ? ([q[0], q[1], 1] as Q) : ([q[0], q[1]] as Q)));
      const mp = smooth(mane);
      pen.part(mp, 'hair');
      if (pen.paint.mode !== 'line') {
        const locks = new Path2D();
        for (let i = 0; i < 6; i++) curve([neckXf([20 - i * 7, -30 + i * 6]), neckXf([10 - i * 7, -14 + i * 7]), neckXf([6 - i * 6, 4 + i * 7])], locks);
        pen.line(locks, { w: 1.2, alpha: 0.45 });
      } else pen.line(mp, { w: 0.6, alpha: 0.5 });
      // the face over the mane: a broad muzzle, the nose, the ruff round the cheeks
      const face = smooth(LION.head.map((q) => headXf(q)));
      pen.part(face, 'beast2');
      pen.part(smooth([headXf([2, -10]), headXf([-4, -18]), headXf([6, -16]), headXf([8, -9])]), 'beast2');
      pen.part(smooth([headXf([33, 2]), headXf([39, 4]), headXf([40, 9]), headXf([35, 10])]), 'dark');
      pen.part(circle(...headXf([21, -1]), 2), 'dark');
      const brow = curve([headXf([16, -4]), headXf([21, -5]), headXf([27, -2])]);
      pen.line(brow, { w: 1, alpha: 0.6 });
      if (roar > 0) {
        // the jaw drops: a dark mouth and the fangs
        const m = smooth([headXf([36, 13]), headXf([24, 14 + roar * 4]), headXf([20, 18 + roar * 6]), headXf([30, 24 + roar * 8]), headXf([38, 20 + roar * 4])]);
        pen.part(m, 'dark');
        pen.part(poly([headXf([34, 13]), headXf([35, 18]), headXf([32, 14])]), 'pale');
        pen.part(poly([headXf([30, 23 + roar * 7]), headXf([31, 18 + roar * 7]), headXf([28, 22 + roar * 7])]), 'pale');
      } else pen.line(curve([headXf([37, 14]), headXf([30, 17]), headXf([24, 17])]), { w: 1, alpha: 0.6 });
      pen.line(curve([headXf([30, 9]), headXf([24, 12]), headXf([18, 16])]), { w: 0.8, alpha: 0.4 });
    },
  });
}

export const LION_ART: KitArt = {
  id: 'lion',
  kind: 'animal',
  h: 1.6,
  aspect: 1.8,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8, roar: 1, run: 8 },
  about: 'a lion: the mane over his shoulders, heavy forequarters, the tufted tail; walk, run (a charge in the arena), roar opens the jaw',
  draw(pen, o) {
    inBox(pen, 1.6, 1.8, () => {
      const ph = o.frames > 0 ? o.frame / o.frames : 0;
      const pose =
        o.pose === 'walk'
          ? gaitPose(LION_BODY, LION_WALK, ph, { flow: 0.2 })
          : o.pose === 'run'
            ? gaitPose(LION_BODY, run(LION_WALK), ph, { flow: 0.8, neck: 6 })
            : standPose(LION_BODY, { neck: o.pose === 'roar' ? -14 : 0, head: o.pose === 'roar' ? -12 : 0 });
      lionDraw(pen, pose, o.pose === 'roar' ? 1 : 0);
    }, 5.5);
  },
};

/* ------------------------------------------------------------------ the bull */

const BULL_BODY: BeastBody = {
  centre: [0, -112],
  legs: [
    leg([-62, -86], 36, 34, 13, false, [21, 8, 5.6, 7], 'cloven', -64),
    leg([62, -88], 36, 34, 12, true, [20, 8.6, 6, 7.4], 'cloven', 64),
    leg([-62, -86], 36, 34, 13, false, [21, 8, 5.6, 7], 'cloven', -64),
    leg([62, -88], 36, 34, 12, true, [20, 8.6, 6, 7.4], 'cloven', 64),
  ],
};

const BULL: BeastDef = {
  body: BULL_BODY,
  // the hump of muscle over the shoulders, a straight back to the square rump, a deep barrel
  outline: [
    [70, -162],
    [44, -152],
    [10, -142],
    [-30, -140],
    [-64, -144],
    [-82, -140],
    [-90, -122],
    [-88, -98],
    [-78, -82],
    [-56, -78],
    [-28, -76],
    [4, -72],
    [36, -70],
    [62, -74],
    [82, -86],
    [92, -108],
    [94, -134],
    [86, -154],
  ],
  neckPivot: [84, -128],
  neck: [
    [-14, -34],
    [8, -30],
    [24, -16],
    [30, 6],
    [24, 24],
    [8, 30],
    [-10, 22],
  ],
  poll: [24, -18],
  head: [
    [-6, -6],
    [8, -8],
    [20, 0],
    [29, 16],
    [34, 30],
    [33, 39],
    [24, 42],
    [12, 36],
    [2, 22],
    [-8, 8],
  ],
  role: 'beast',
  tail: { root: [-86, -136], len: 84, w: [5, 4, 3.4, 3], up: -12, tuft: true },
  eye: [12, 6],
};

const BULL_WALK: Gait = { duty: 0.64, stride: 72, lift: 12, offsets: [0, 0.25, 0.5, 0.75], bob: 2, pitch: 1 };

function bullDraw(pen: Pen, pose: BeastPose, o: { garland: boolean }): void {
  drawBeast(pen, BULL, pose, {
    afterBody: (xf, headXf) => {
      const { neckXf } = neckHead(BULL, pose);
      // the dewlap hanging in folds from the throat to the brisket
      const dew = smooth([neckXf([10, 18]), neckXf([20, 30]), xf([96, -88]), xf([84, -70]), xf([70, -66]), neckXf([-6, 30])]);
      pen.part(dew, 'beast');
      if (pen.paint.mode !== 'line') pen.line(curve([neckXf([16, 24]), xf([88, -84]), xf([74, -70])]), { w: 1, alpha: 0.4 });
      // the head again over the dewlap, the horns forward and up, the ear under them
      const head = smooth(BULL.head.map((q) => headXf(q)));
      pen.part(head, 'beast');
      pen.part(smooth([headXf([24, 30]), headXf([34, 31]), headXf([34, 40]), headXf([25, 42])]), 'dark', { alpha: 0.5 });
      pen.part(circle(...headXf([12, 6]), 2), 'dark');
      for (const [dx, far] of [
        [-3, true],
        [0, false],
      ] as const) {
        const horn = strip([headXf([2 + dx, -2]), headXf([4 + dx, -14]), headXf([14 + dx, -22]), headXf([24 + dx, -20])], [7, 5, 3, 1]);
        pen.part(horn, 'pale');
        if (far && (pen.paint.mode === 'flat' || pen.paint.mode === 'painted')) pen.part(horn, 'dark', { alpha: 0.25 });
      }
      pen.part(smooth([headXf([-2, 6]), headXf([-16, 2]), headXf([-18, 8]), headXf([-4, 12])]), 'beast');
      pen.line(head, { w: 1, alpha: 0.35 });
      if (o.garland) {
        // dressed for sacrifice: the woollen band (infula) on the brow, a garland at the neck
        pen.part(strip([headXf([-2, -2]), headXf([10, -4]), headXf([18, 4])], [4, 4, 4]), 'pale');
        pen.part(strip([headXf([14, 2]), headXf([18, 14]), headXf([16, 24])], [2, 2, 1.4]), 'accent');
        const g = new Path2D();
        for (let i = 0; i < 7; i++) {
          const q = mix(neckXf([-4, -26]), neckXf([22, 22]), i / 6);
          oval(q[0], q[1], 4, 3, i * 40, g);
        }
        pen.part(g, 'plant');
      }
    },
  });
}

export const BULL_ART: KitArt = {
  id: 'bull',
  kind: 'animal',
  h: 2,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8, run: 8 },
  options: { garland: [false, true] },
  about: 'a bull, heavy in the shoulder: the hump, the dewlap, horns forward; garland dresses him for the sacrifice (the woollen band and flowers); run charges, head down',
  draw(pen, o) {
    inBox(pen, 2, 1.6, () => {
      const ph = o.frames > 0 ? o.frame / o.frames : 0;
      const pose =
        o.pose === 'walk'
          ? gaitPose(BULL_BODY, BULL_WALK, ph, { flow: 0.2 })
          : o.pose === 'run'
            ? gaitPose(BULL_BODY, { ...run(BULL_WALK), stride: 120, lift: 22 }, ph, { flow: 0.7, neck: 14, head: 10 })
            : standPose(BULL_BODY);
      bullDraw(pen, pose, { garland: o.v.garland === true });
    }, 8.5);
  },
};

/* ------------------------------------------------------------------ the goat */

const GOAT_BODY: BeastBody = {
  centre: [0, -58],
  legs: [
    leg([-30, -46], 22, 20, 7, false, [9, 3.2, 2.4, 3], 'cloven', -32),
    leg([28, -48], 21, 21, 7, true, [8.6, 3.4, 2.6, 3], 'cloven', 30),
    leg([-30, -46], 22, 20, 7, false, [9, 3.2, 2.4, 3], 'cloven', -32),
    leg([28, -48], 21, 21, 7, true, [8.6, 3.4, 2.6, 3], 'cloven', 30),
  ],
};

const GOAT: BeastDef = {
  body: GOAT_BODY,
  // a straight back rising a little to the hips
  outline: [
    [34, -78],
    [12, -74],
    [-16, -74],
    [-34, -76],
    [-42, -68],
    [-42, -54],
    [-34, -44],
    [-20, -42],
    [-6, -38],
    [8, -40],
    [22, -40],
    [34, -46],
    [40, -60],
  ],
  neckPivot: [32, -68],
  neck: [
    [-8, -10],
    [6, -24],
    [16, -26],
    [19, -14],
    [12, 6],
    [-6, 6],
  ],
  poll: [14, -25],
  head: [
    [-4, -3],
    [6, -6],
    [14, -2],
    [21, 8],
    [21, 13],
    [15, 14],
    [7, 10],
    [-1, 6],
  ],
  role: 'beast2',
  tail: { root: [-40, -73], len: 11, w: [4.4, 3, 1.4], up: 110 },
  eye: [7, 1],
};

const GOAT_WALK: Gait = { duty: 0.5, stride: 38, lift: 10, offsets: [0, 0.5, 0.5, 0], bob: 1.5, pitch: 1 };

export const GOAT_ART: KitArt = {
  id: 'goat',
  kind: 'animal',
  h: 1.1,
  aspect: 1.3,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8, run: 8 },
  about: 'a goat: the horns swept back in an arc, the beard, the little upturned tail; run bounds',
  draw(pen, o) {
    inBox(pen, 1.1, 1.3, () => {
      const ph = o.frames > 0 ? o.frame / o.frames : 0;
      const pose = o.pose === 'walk' ? gaitPose(GOAT_BODY, GOAT_WALK, ph, { flow: 0.2 }) : o.pose === 'run' ? gaitPose(GOAT_BODY, run(GOAT_WALK), ph, { flow: 0.6 }) : standPose(GOAT_BODY);
      drawBeast(pen, GOAT, pose, {
        afterBody: (_xf, headXf) => {
          // the horns arch back over the neck; the beard hangs from the chin; the ear sticks out
          for (const [dx, far] of [
            [-2.4, true],
            [0, false],
          ] as const) {
            const horn = strip([headXf([2 + dx, -4]), headXf([0 + dx, -14]), headXf([-8 + dx, -22]), headXf([-18 + dx, -22]), headXf([-24 + dx, -16])], [4.4, 3.6, 2.8, 1.8, 0.6]);
            pen.part(horn, 'dark');
            if (far && (pen.paint.mode === 'flat' || pen.paint.mode === 'painted')) pen.part(horn, 'pale', { alpha: 0.12 });
          }
          if (pen.paint.mode !== 'line') {
            const rings = new Path2D();
            for (let i = 0; i < 4; i++) curve([headXf([1 - i * 4, -9 - i * 3]), headXf([-2 - i * 4, -8 - i * 3])], rings);
            pen.line(rings, { w: 0.6, alpha: 0.5 });
          }
          pen.part(strip([headXf([15, 13]), headXf([14, 20]), headXf([12, 26])], [4, 2.6, 0.8]), 'dark');
          pen.part(smooth([headXf([-1, 2]), headXf([-10, 4]), headXf([-13, 8]), headXf([-2, 7])]), 'beast2');
          pen.part(circle(...headXf([7, 1]), 1.4), 'dark');
        },
      });
    }, 4.5, 0.88);
  },
};

/* ------------------------------------------------------------------ the ostrich */

const OST = { hipY: -122, thigh: 64, shank: 60 };

/** the bird's leg: hip, the joint that bends back, the foot; the big toe forward */
function ostrichLeg(pen: Pen, hip: P, foot: P, toe: number, far: boolean): void {
  const dx = foot[0] - hip[0];
  const dy = foot[1] - hip[1];
  const d0 = Math.hypot(dx, dy) || 1;
  const A = OST.thigh;
  const B = OST.shank;
  const d = Math.min(Math.max(d0, Math.abs(A - B) + 1), A + B - 0.5);
  const ux = dx / d0;
  const uy = dy / d0;
  const ca = (A * A + d * d - B * B) / (2 * A * d);
  const sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  // the joint behind the line from hip to foot, as a bird's ankle bends
  const along: P = [hip[0] + ux * ca * A, hip[1] + uy * ca * A];
  const j1: P = [along[0] - uy * sa * A, along[1] + ux * sa * A];
  const j2: P = [along[0] + uy * sa * A, along[1] - ux * sa * A];
  const J = j1[0] < j2[0] ? j1 : j2;
  const jf = Math.hypot(foot[0] - J[0], foot[1] - J[1]) || 1;
  // a foot out of reach: the shank points at it
  const F: P = d0 > A + B ? [J[0] + ((foot[0] - J[0]) / jf) * B, J[1] + ((foot[1] - J[1]) / jf) * B] : foot;
  const thigh = strip([hip, mix(hip, J, 0.45), J], [22, 13, 7]);
  const shank = strip([J, mix(J, F, 0.5), F], [7, 5, 5.4]);
  const a = (toe * Math.PI) / 180;
  const tip: P = [F[0] + Math.cos(a) * 17, F[1] + Math.sin(a) * 17];
  const toes = strip([F, mix(F, tip, 0.6), tip], [6.4, 5, 3]);
  const small = strip([F, [F[0] + Math.cos(a + 0.5) * 9, F[1] + Math.sin(a + 0.5) * 9]], [4, 2.4]);
  for (const p of [thigh, shank, toes, small]) {
    pen.part(p, 'skin');
    if (far && (pen.paint.mode === 'flat' || pen.paint.mode === 'painted')) pen.part(p, 'dark', { alpha: 0.28 });
  }
  if (!far && pen.paint.mode !== 'line') pen.line(thigh, { w: 1, alpha: 0.35 });
}

export const OSTRICH_ART: KitArt = {
  id: 'ostrich',
  kind: 'animal',
  h: 2.7,
  aspect: 1,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8, run: 8 },
  options: { beheaded: [false, true] },
  about:
    "an ostrich, as Commodus shot them in the arena (Herodian 1.15.5; Cassius Dio 73.21 saw him wave one's head at the senators): the black plumes and white wing and tail plumes, the long bare neck and legs; run sprints, neck out and wings spread; beheaded drops the head cleanly, as Herodian says they ran on without one",
  draw(pen, o) {
    inBox(pen, 2.7, 1, () => {
      const ph = o.frames > 0 ? o.frame / o.frames : 0;
      const isRun = o.pose === 'run';
      const isWalk = o.pose === 'walk';
      const headless = o.v.beheaded === true;
      const duty = isRun ? 0.42 : 0.62;
      const stride = isRun ? 150 : 74;
      const lift = isRun ? 58 : 26;
      // the body rides lowest as a foot takes the weight
      const bob = isRun ? Math.abs(Math.cos(ph * Math.PI * 2)) * 7 - 3 : isWalk ? Math.abs(Math.cos(ph * Math.PI * 2)) * 3 : 0;
      const tilt = isRun ? 8 : isWalk ? 3 : 0;
      const C: P = [0, -142 + bob];
      const body = (x: number, y: number): P => {
        const a = (tilt * Math.PI) / 180;
        return [C[0] + x * Math.cos(a) - y * Math.sin(a), C[1] + x * Math.sin(a) + y * Math.cos(a)];
      };
      const hip = body(4, 18);
      const feet: [P, number][] = [];
      for (const off of [0.5, 0]) {
        const p = (((ph + off) % 1) + 1) % 1;
        if (o.pose === 'stand') {
          feet.push([[hip[0] + (off ? -12 : 14), 0], 0]);
          continue;
        }
        if (p < duty) {
          const u = p / duty;
          feet.push([[hip[0] + stride / 2 - stride * u, 0], 0]);
        } else {
          const u = (p - duty) / (1 - duty);
          const e = u * u * (3 - 2 * u);
          feet.push([[hip[0] - stride / 2 + stride * e, -Math.sin(u * Math.PI) * lift], 30 + Math.sin(u * Math.PI) * 50]);
        }
      }
      ostrichLeg(pen, hip, feet[0][0], feet[0][1], true);
      // the far wing lifted when it runs, for balance
      const spread = isRun ? 0.6 + Math.sin(ph * Math.PI * 4) * 0.15 : isWalk ? 0.12 : 0;
      if (spread > 0) {
        const fw = smooth([body(26, -20), body(0, -30 - spread * 26), body(-30, -30 - spread * 34), body(-56, -16 - spread * 30), body(-40, -6)]);
        pen.part(fw, 'hair');
        if (pen.paint.mode === 'flat' || pen.paint.mode === 'painted') pen.part(fw, 'dark', { alpha: 0.25 });
        pen.part(smooth([body(-40, -10 - spread * 20), body(-58, -18 - spread * 30), body(-70, -10 - spread * 32), body(-56, -2 - spread * 16)]), 'pale');
      }
      // the neck: upright when it stands, out in front when it runs
      const base = body(40, -18);
      const sway = Math.sin(ph * Math.PI * 2) * (isRun ? 3 : isWalk ? 4 : 0);
      const head: P = isRun ? [base[0] + 64 + sway, base[1] - 74] : isWalk ? [base[0] + 22 + sway, base[1] - 96] : [base[0] + 12, base[1] - 100];
      const mid: P = isRun ? [base[0] + 30, base[1] - 46] : [base[0] + 18 + sway * 0.5, base[1] - 52];
      const tail = smooth([body(-52, -14), body(-80, -26), body(-96, -12), body(-90, 6), body(-70, 12), body(-54, 8)]);
      pen.part(tail, 'pale');
      // the plumage: a plump oval, the back high
      const plum = smooth([body(50, -6), body(36, -24), body(6, -34), body(-26, -32), body(-54, -20), body(-64, -2), body(-56, 14), body(-30, 24), body(4, 27), body(32, 22), body(50, 8)]);
      pen.part(plum, 'hair');
      if (pen.paint.mode !== 'line') {
        const fe = new Path2D();
        for (let i = 0; i < 5; i++) curve([body(20 - i * 15, -18), body(10 - i * 15, -4), body(4 - i * 15, 12)], fe);
        pen.line(fe, { w: 1.2, alpha: 0.4 });
      } else pen.line(plum, { w: 0.6, alpha: 0.4 });
      // the near wing folded on the side, its white plumes at the tip
      const lift2 = spread * 14;
      const wingP = smooth([body(30, -14), body(4, -22 - lift2), body(-30, -20 - lift2), body(-52, -6 - lift2), body(-36, 8), body(0, 10)]);
      pen.part(wingP, 'hair');
      pen.part(smooth([body(-34, 0 - lift2), body(-56, -4 - lift2), body(-74, 6 - lift2 * 0.8), body(-58, 16 - lift2 * 0.4), body(-36, 12)]), 'pale');
      if (pen.paint.mode !== 'line') {
        const pl = new Path2D();
        for (let i = 0; i < 4; i++) curve([body(-40 - i * 6, 2 - lift2), body(-52 - i * 6, 10 - lift2 * 0.6)], pl);
        pen.line(pl, { w: 0.8, alpha: 0.5 });
      }
      if (headless) {
        // cut clean a third of the way up, as Herodian tells it; nothing more is drawn
        const end = mix(base, mid, 0.85);
        pen.part(strip([base, mix(base, end, 0.5), end], [15, 10, 8.6], undefined, false), 'skin');
      } else {
        pen.part(strip([base, mid, mix(mid, head, 0.6), head], [15, 9, 6.6, 6]), 'skin');
        const hx = head[0];
        const hy = head[1];
        const look = isRun ? 0.35 : 0;
        pen.part(oval(hx + 2, hy - 1, 8, 6, look * 20), 'skin');
        pen.part(poly([[hx + 7, hy - 3 + look * 2], [hx + 21, hy + 1 + look * 6], [hx + 20, hy + 4 + look * 6], [hx + 7, hy + 3]]), 'skin');
        pen.part(circle(hx + 3, hy - 2.4, 2.2), 'dark');
        if (pen.paint.mode !== 'line') pen.line(curve([[hx + 7, hy + 0.6], [hx + 19, hy + 2.6 + look * 6]]), { w: 0.6, alpha: 0.5 });
      }
      ostrichLeg(pen, hip, feet[1][0], feet[1][1], false);
    }, 3.5);
  },
};
