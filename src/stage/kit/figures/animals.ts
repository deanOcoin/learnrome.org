import type { KitArt, Pen, Role } from '../types';
import {
  drawBeast,
  drawHorse,
  gaitPose,
  horsePose,
  standPose,
  type BeastBody,
  type BeastDef,
  type BeastPose,
  type Gait,
  type HorseLook,
} from './beasts';
import { at, circle, curve, mix, oval, poly, smooth, strip, tp, type P, type Q } from './geom';

/**
 * the animals: the horse on its own (Incitatus among them), the elephant, the camel, and the
 * beasts and birds the stories need: the she-wolf with the twins, the eagle, the hen called
 * Roma, Commodus' ostrich, the asp, the Capitol's geese.
 */

type V = Readonly<Record<string, string | number | boolean>>;

/** a drawing in centimetres from its anchor, scaled into the box */
function inBox(pen: Pen, h: number, aspect: number, anchor: readonly [number, number], draw: () => void): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(anchor[0] * aspect * 100, anchor[1] * 100);
  const k = 1 / h;
  ctx.scale(k, k);
  draw();
  ctx.restore();
}

export function horseLook(v: V): HorseLook {
  const colour = typeof v.colour === 'string' ? v.colour : 'bay';
  const coat: Pick<HorseLook, 'coat' | 'coatPig' | 'points' | 'pointsPig'> =
    colour === 'black'
      ? { coat: 'beast', coatPig: 'horse-black', points: 'dark', pointsPig: 'black-glaze' }
      : colour === 'white'
        ? { coat: 'pale', coatPig: 'linen', points: 'pale', pointsPig: 'marble-shadow' }
        : colour === 'grey'
          ? { coat: 'beast', coatPig: 'marble-shadow', points: 'dark', pointsPig: 'ash' }
          : { coat: 'beast', points: 'dark' };
  if (v.dressed === 'consul') return { ...coat, tack: { cloth: 'accent', clothPig: 'imperial-purple', saddle: false, fringe: true }, collar: true };
  return coat;
}

const HORSE_ART: KitArt = {
  id: 'horse',
  kind: 'animal',
  h: 3.1,
  aspect: 1.2,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8, gallop: 8, rear: 4 },
  options: { colour: ['bay', 'black', 'white', 'grey'], dressed: ['none', 'consul'], tack: [false, true] },
  about: "a horse: bay, black, white or grey; dressed as a consul is Caligula's Incitatus, in purple with a jewelled collar",
  draw(pen, o) {
    inBox(pen, 3.1, 1.2, [0.5, 1], () => {
      const pose = horsePose(o.pose, o.frame, o.frames);
      let look = horseLook(o.v);
      if (o.v.tack === true && !look.tack) look = { ...look, tack: { cloth: 'cloth', saddle: true } };
      drawHorse(pen, pose, look, 'far');
      drawHorse(pen, pose, look, 'body');
      drawHorse(pen, pose, look, 'near');
    });
  },
};

/* ------------------------------------------------------------------ elephant */

const ELEPHANT: BeastBody = {
  centre: [0, -180],
  legs: [
    { root: [-58, -150], upper: 72, lower: 58, pastern: 12, bend: 1, r: [30, 19, 17, 19], foot: 'pad', restX: -60, front: false },
    { root: [56, -150], upper: 70, lower: 58, pastern: 12, bend: -1, r: [26, 18, 17, 19], foot: 'pad', restX: 60, front: true },
    { root: [-58, -150], upper: 72, lower: 58, pastern: 12, bend: 1, r: [30, 19, 17, 19], foot: 'pad', restX: -60, front: false },
    { root: [56, -150], upper: 70, lower: 58, pastern: 12, bend: -1, r: [26, 18, 17, 19], foot: 'pad', restX: 60, front: true },
  ],
};
const ELEPHANT_WALK: Gait = { duty: 0.7, stride: 84, lift: 18, offsets: [0, 0.25, 0.5, 0.75], bob: 2.6, pitch: 0.8 };

export interface ElephantDrawn {
  readonly xf: (p: P) => P;
  /** the top of the back, where a tower or a rider sits */
  readonly back: P;
  /** the neck, where the mahout sits */
  readonly neck: P;
}

// the charge: an elephant cannot gallop, but its fast amble covers the ground
const ELEPHANT_CHARGE: Gait = { duty: 0.56, stride: 150, lift: 30, offsets: [0, 0.25, 0.5, 0.75], bob: 5, pitch: 1.6 };

export function elephantPose(name: string, frame: number, frames: number): BeastPose {
  const ph = frames > 0 ? frame / frames : 0;
  if (name === 'walk') return gaitPose(ELEPHANT, ELEPHANT_WALK, ph, { flow: 0.1 });
  if (name === 'gallop') return gaitPose(ELEPHANT, ELEPHANT_CHARGE, ph, { flow: 0.4, neck: -4 });
  if (name === 'trumpet') {
    const k = [0.4, 1, 1, 0.7][frame] ?? 1;
    return { ...standPose(ELEPHANT), neck: -10 * k, head: -8 * k, phase: ph, flow: k };
  }
  return standPose(ELEPHANT);
}

/** an elephant: african (big ears, a dip in the back) or indian (small ears, a domed back) */
export function drawElephant(pen: Pen, pose: BeastPose, kind: 'african' | 'indian', trumpet: boolean, pig?: string): ElephantDrawn {
  const big = kind === 'african';
  const outline: Q[] = big
    ? [[96, -226], [70, -258], [30, -262], [0, -252], [-40, -258], [-74, -244], [-94, -214], [-98, -178], [-90, -148], [-60, -128], [0, -122], [50, -128], [86, -150], [100, -186]]
    : [[96, -230], [70, -262], [30, -272], [-6, -270], [-46, -258], [-80, -236], [-96, -204], [-96, -170], [-86, -146], [-56, -128], [0, -122], [50, -128], [86, -150], [100, -186]];
  const ph = pose.phase * Math.PI * 2;
  const sway = Math.sin(ph) * 6;
  const def: BeastDef = {
    body: ELEPHANT,
    outline,
    neckPivot: [86, -200],
    neck: [[-10, -40], [20, -50], [30, -10], [20, 30], [-10, 30]],
    poll: [22, -54],
    head: big
      ? [[-8, 0], [6, -12], [26, -10], [42, 8], [48, 30], [44, 46], [30, 52], [16, 50], [0, 40], [-10, 22]]
      : [[-10, 2], [2, -20], [18, -24], [30, -18], [42, 4], [48, 30], [44, 46], [30, 52], [16, 50], [0, 40], [-10, 22]],
    role: 'beast',
    tail: { root: [-94, -214], len: 70, w: [6, 4, 3, 2], up: -40, tuft: true },
    eye: [30, 14],
  };
  const r = drawBeast(pen, def, pose, {
    pig: pig ?? 'elephant',
    afterBody: (_xf, headXf) => {
      // the trunk: hanging and swaying, or raised to trumpet
      const pts: P[] = [];
      const n = 7;
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        if (trumpet) {
          const a = 160 - u * 120 * pose.flow;
          pts.push(at(headXf([44, 40]), a, 150 * u));
        } else {
          pts.push(headXf([46 + Math.sin(u * 3 + ph) * u * 10 + sway * u, 40 + u * 170 - Math.pow(u, 3) * 30]));
        }
      }
      if (!trumpet) pts[n] = [pts[n][0] + 14, pts[n][1] - 6];
      pen.part(strip(pts, [30, 24, 18, 14, 11, 9, 7, 5]), 'beast', { pigment: pig ?? 'elephant' });
      const rings = new Path2D();
      for (let i = 1; i < n; i++) {
        const q = pts[i];
        rings.moveTo(q[0] - 5, q[1]);
        rings.lineTo(q[0] + 5, q[1] + 1);
      }
      pen.line(rings, { w: 1, alpha: 0.35 });
      // tusks
      const tusk = strip([headXf([38, 44]), headXf([54, 66]), headXf([74, 64])], [7, 6, 2]);
      pen.part(tusk, 'pale');
      // the ear
      const ear = big
        ? smooth([headXf([4, -4]), headXf([-30, -14]), headXf([-50, 20]), headXf([-40, 80]), headXf([-14, 96]), headXf([0, 60]), headXf([10, 20])])
        : smooth([headXf([4, 0]), headXf([-16, -6]), headXf([-24, 24]), headXf([-14, 54]), headXf([2, 50]), headXf([8, 20])]);
      pen.part(ear, 'beast', { pigment: pig ?? 'elephant' });
      if (pen.paint.mode !== 'line') pen.line(ear, { w: 1, alpha: 0.5 });
      if (pen.paint.mode === 'flat' || pen.paint.mode === 'painted') pen.part(ear, 'dark', { alpha: 0.12 });
      const wr = new Path2D();
      curve([headXf([-20, 10]), headXf([-30, 40]), headXf([-22, 70])], wr);
      pen.line(wr, { w: 1, alpha: 0.35 });
    },
  });
  return { xf: r.xf, back: r.xf(big ? [10, -258] : [6, -270]), neck: r.xf([78, -250]) };
}

const ELEPHANT_ART: KitArt = {
  id: 'elephant',
  kind: 'animal',
  h: 4.2,
  aspect: 1.15,
  anchor: [0.48, 1],
  poses: { stand: 1, walk: 8, trumpet: 4 },
  options: { kind: ['african', 'indian'] },
  about: 'an elephant: the small-eared indian or the big-eared african; walk, and trumpet with the trunk raised',
  draw(pen, o) {
    inBox(pen, 4.2, 1.15, [0.48, 1], () => {
      drawElephant(pen, elephantPose(o.pose, o.frame, o.frames), o.v.kind === 'indian' ? 'indian' : 'african', o.pose === 'trumpet');
    });
  },
};

/* ------------------------------------------------------------------ camel */

const CAMEL: BeastBody = {
  centre: [0, -150],
  legs: [
    { root: [-46, -118], upper: 56, lower: 50, pastern: 12, bend: 1, r: [16, 6, 5, 7], foot: 'pad', restX: -50, front: false },
    { root: [40, -112], upper: 52, lower: 48, pastern: 12, bend: -1, r: [12, 6, 5, 7], foot: 'pad', restX: 46, front: true },
    { root: [-46, -118], upper: 56, lower: 50, pastern: 12, bend: 1, r: [16, 6, 5, 7], foot: 'pad', restX: -50, front: false },
    { root: [40, -112], upper: 52, lower: 48, pastern: 12, bend: -1, r: [12, 6, 5, 7], foot: 'pad', restX: 46, front: true },
  ],
};
// the camel paces: both legs of a side move together
const CAMEL_WALK: Gait = { duty: 0.6, stride: 96, lift: 16, offsets: [0, 0.04, 0.5, 0.54], bob: 3, pitch: 1 };

export const CAMEL_DEF: BeastDef = {
  body: CAMEL,
  outline: [[46, -160], [20, -176], [0, -212], [-20, -216], [-42, -186], [-58, -168], [-66, -148], [-62, -124], [-40, -110], [0, -106], [34, -110], [50, -124], [54, -142]],
  neckPivot: [46, -150],
  neck: [[-8, -16], [16, -6], [40, 4], [56, -4], [66, -34], [72, -50], [80, -48], [78, -26], [64, 12], [40, 22], [16, 14], [-4, 10]],
  poll: [74, -52],
  head: [[-6, -2], [8, -6], [22, -2], [32, 4], [34, 10], [28, 14], [12, 12], [0, 10], [-6, 6]],
  role: 'beast2',
  tail: { root: [-64, -150], len: 46, w: [5, 4, 3], up: -30, tuft: true },
  eye: [8, 0],
};

const CAMEL_GALLOP: Gait = { duty: 0.36, stride: 170, lift: 30, offsets: [0.9, 0.6, 0, 0.7], bob: 6, pitch: 3 };

export function camelPose(name: string, frame: number, frames: number): BeastPose {
  const ph = frames > 0 ? frame / frames : 0;
  if (name === 'walk') return gaitPose(CAMEL, CAMEL_WALK, ph, { flow: 0.15 });
  if (name === 'gallop') return gaitPose(CAMEL, CAMEL_GALLOP, ph, { flow: 0.7, neck: 10 });
  return standPose(CAMEL);
}

const CAMEL_ART: KitArt = {
  id: 'camel',
  kind: 'animal',
  h: 2.6,
  aspect: 1.2,
  anchor: [0.46, 1],
  poses: { stand: 1, walk: 8 },
  about: 'a dromedary, pacing',
  draw(pen, o) {
    inBox(pen, 2.6, 1.2, [0.46, 1], () => {
      drawBeast(pen, CAMEL_DEF, camelPose(o.pose, o.frame, o.frames), {
        afterBody: (_xf, headXf) => {
          const ear = smooth([headXf([0, -4]), headXf([-2, -10]), headXf([-5, -3])]);
          pen.part(ear, 'beast2');
        },
      });
    });
  },
};

/* ------------------------------------------------------------------ dog, wolf, lion, bull, goat, sheep */

function smallBody(scale: number, o: { hipY: number; shY: number; len: number; upper: number; lower: number; pastern: number; r: readonly [number, number, number, number]; foot: 'paw' | 'cloven' }): BeastBody {
  const s = scale;
  const leg = (front: boolean) => ({
    root: [front ? o.len * 0.36 * s : -o.len * 0.36 * s, (front ? -o.shY : -o.hipY) * s] as P,
    upper: o.upper * s,
    lower: o.lower * s,
    pastern: o.pastern * s,
    bend: (front ? -1 : 1) as 1 | -1,
    r: o.r.map((v) => v * s) as unknown as readonly [number, number, number, number],
    foot: o.foot,
    restX: (front ? o.len * 0.38 : -o.len * 0.4) * s,
    front,
  });
  return { centre: [0, -o.shY * 1.2 * s], legs: [leg(false), leg(true), leg(false), leg(true)] };
}

const scaleQ = (pts: readonly Q[], s: number): Q[] => pts.map((q) => (q.length > 2 ? [q[0] * s, q[1] * s, q[2] as number] : [q[0] * s, q[1] * s]));

const DOG_BODY = smallBody(1, { hipY: 34, shY: 34, len: 70, upper: 18, lower: 16, pastern: 6, r: [8, 3.6, 3, 3.6], foot: 'paw' });
const DOG: BeastDef = {
  body: DOG_BODY,
  // a deep chest and a tucked belly: a hound, not a calf
  outline: [[30, -58], [6, -55], [-22, -56], [-36, -51], [-37, -42], [-28, -38], [-10, -40], [10, -34], [28, -33], [37, -44]],
  neckPivot: [28, -50],
  neck: [[-8, -8], [6, -14], [16, -15], [20, -6], [12, 6], [-4, 6]],
  poll: [16, -14],
  head: [[-5, -4], [3, -7], [10, -6], [14, -2], [25, 1], [26.4, 4.4], [24, 7], [13, 7.6], [2, 7], [-4, 3]],
  role: 'leather',
  tail: { root: [-36, -54], len: 30, w: [5, 4, 1.6], up: 70 },
  eye: [10, -2.6],
};

function wolfDef(s: number): BeastDef {
  return {
    body: smallBody(s, { hipY: 36, shY: 38, len: 76, upper: 20, lower: 18, pastern: 6, r: [9, 3.8, 3.2, 3.8], foot: 'paw' }),
    outline: scaleQ([[32, -66], [10, -63], [-20, -61], [-38, -56], [-41, -44], [-30, -38], [-10, -40], [12, -36], [30, -36], [39, -50]], s),
    neckPivot: [30 * s, -55 * s],
    neck: scaleQ([[-10, -10], [8, -15], [18, -16], [23, -6], [16, 10], [-6, 10]], s),
    poll: [18 * s, -15 * s],
    head: scaleQ([[-5, -4], [3, -7], [10, -6], [14, -2], [26, 1], [27.6, 4.6], [25, 8], [13, 9], [2, 8], [-5, 4]], s),
    role: 'beast2',
    tail: { root: [-38 * s, -58 * s], len: 42 * s, w: [7 * s, 10 * s, 9 * s, 3 * s], up: -12 },
    eye: [10 * s, -2.6 * s],
  };
}

const LION: BeastDef = {
  body: smallBody(1, { hipY: 56, shY: 60, len: 150, upper: 32, lower: 28, pastern: 8, r: [14, 6, 4.4, 6], foot: 'paw' }),
  outline: [[58, -100], [20, -94], [-30, -94], [-66, -92], [-80, -76], [-74, -56], [-50, -48], [0, -50], [40, -52], [62, -64], [70, -84]],
  neckPivot: [56, -86],
  neck: [[-14, -14], [8, -26], [22, -24], [26, -6], [18, 14], [-8, 16]],
  poll: [20, -26],
  head: [[-6, -2], [8, -8], [22, -4], [34, 6], [34, 16], [24, 22], [8, 20], [-4, 12]],
  role: 'beast2',
  tail: { root: [-78, -88], len: 80, w: [6, 5, 4, 3], up: 20, tuft: true },
  eye: [16, 2],
};

const BULL: BeastDef = {
  body: smallBody(1, { hipY: 80, shY: 84, len: 170, upper: 36, lower: 32, pastern: 12, r: [20, 7, 5, 7], foot: 'cloven' }),
  outline: [[70, -150], [30, -146], [-20, -140], [-68, -142], [-84, -126], [-82, -96], [-70, -78], [-30, -74], [20, -74], [56, -80], [74, -100], [80, -128]],
  neckPivot: [68, -126],
  neck: [[-14, -20], [10, -24], [26, -12], [30, 8], [22, 30], [0, 34], [-10, 20]],
  poll: [26, -16],
  head: [[-6, -4], [10, -6], [22, 6], [30, 24], [30, 34], [20, 38], [8, 30], [-2, 16]],
  role: 'beast',
  tail: { root: [-82, -134], len: 70, w: [5, 4, 3], up: -60, tuft: true },
  eye: [12, 6],
};

const GOAT: BeastDef = {
  body: smallBody(1, { hipY: 44, shY: 46, len: 80, upper: 22, lower: 20, pastern: 7, r: [9, 3.2, 2.4, 3], foot: 'cloven' }),
  outline: [[34, -76], [10, -72], [-20, -72], [-38, -70], [-42, -56], [-34, -44], [0, -42], [26, -44], [38, -54], [40, -68]],
  neckPivot: [32, -66],
  neck: [[-8, -10], [6, -22], [16, -24], [18, -12], [10, 6], [-6, 6]],
  poll: [14, -24],
  head: [[-4, -2], [6, -4], [14, 2], [20, 10], [16, 14], [8, 12], [0, 8]],
  role: 'beast2',
  tail: { root: [-40, -70], len: 10, w: [4, 2], up: 80 },
  eye: [6, 2],
};

const SHEEP: BeastDef = {
  body: smallBody(1, { hipY: 42, shY: 42, len: 84, upper: 20, lower: 18, pastern: 6, r: [8, 3, 2.2, 2.8], foot: 'cloven' }),
  outline: (() => {
    // a fleece: a bumpy outline
    const out: Q[] = [];
    const n = 22;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = 1 + (i % 2 ? 0.06 : 0);
      out.push([Math.cos(a) * 46 * rr, -60 + Math.sin(a) * 22 * rr]);
    }
    return out;
  })(),
  neckPivot: [36, -64],
  neck: [[-8, -10], [4, -18], [12, -18], [14, -8], [8, 6], [-6, 6]],
  poll: [10, -18],
  head: [[-4, -2], [4, -4], [12, 2], [16, 10], [12, 14], [4, 12], [-2, 8]],
  role: 'pale',
  tail: { root: [-44, -62], len: 12, w: [6, 4], up: -50 },
  eye: [6, 2],
};

const TROT: Gait = { duty: 0.5, stride: 40, lift: 10, offsets: [0, 0.5, 0.5, 0], bob: 1.5, pitch: 1 };

function beastArt(id: string, about: string, D: BeastDef, h: number, aspect: number, gait: Gait, extra?: (pen: Pen, xf: (p: P) => P, headXf: (p: Q) => P, o: { pose: string; frame: number; v: V }) => void, opts?: KitArt['options'], poses?: Record<string, number>): KitArt {
  return {
    id,
    kind: 'animal',
    h,
    aspect,
    anchor: [0.5, 1],
    poses: poses ?? { stand: 1, walk: 8 },
    options: opts,
    about,
    draw(pen, o) {
      inBox(pen, h, aspect, [0.5, 1], () => {
        const ph = o.frames > 0 ? o.frame / o.frames : 0;
        const pose = o.pose === 'walk' ? gaitPose(D.body, gait, ph, { flow: 0.2 }) : o.pose === 'run' ? gaitPose(D.body, { ...gait, duty: 0.34, stride: gait.stride * 2, lift: gait.lift * 2, offsets: [0.9, 0.55, 0, 0.65], bob: gait.bob * 2.5, pitch: 4 }, ph, { flow: 0.8 }) : standPose(D.body, { neck: o.pose === 'roar' ? -12 : 0, head: o.pose === 'roar' ? -10 : 0 });
        drawBeast(pen, D, pose, { afterBody: (xf, headXf) => extra?.(pen, xf, headXf, o) });
      });
    },
  };
}

const ear = (pen: Pen, headXf: (p: Q) => P, role: Role, pts: readonly Q[]) => pen.part(smooth(pts.map((q) => headXf(q))), role);

const DOG_ART = beastArt('dog', 'a hound, trotting or running', DOG, 0.9, 1.3, TROT, (pen, _xf, headXf) => ear(pen, headXf, 'leather', [[-3, -4], [1, -15], [5, -5]]), undefined, { stand: 1, walk: 8, run: 8 });

const WOLF = wolfDef(1.1);
const WOLF_ART: KitArt = {
  id: 'wolf',
  kind: 'animal',
  h: 1.2,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8, run: 8 },
  options: { twins: [false, true] },
  about: 'a wolf; with twins, the she-wolf standing over Romulus and Remus as they suckle, as the story goes',
  draw(pen, o) {
    inBox(pen, 1.2, 1.5, [0.5, 1], () => {
      const ph = o.frames > 0 ? o.frame / o.frames : 0;
      const twins = o.v.twins === true;
      const pose = twins || o.pose === 'stand' ? standPose(WOLF.body, { neck: twins ? 10 : 0, head: twins ? -24 : 0 }) : gaitPose(WOLF.body, o.pose === 'run' ? { ...TROT, duty: 0.34, stride: 90, lift: 20, offsets: [0.9, 0.55, 0, 0.65], bob: 4, pitch: 4 } : { ...TROT, stride: 48 }, ph, { flow: o.pose === 'run' ? 0.8 : 0.2 });
      drawBeast(pen, WOLF, pose, {
        afterBody: (xf, headXf) => {
          ear(pen, headXf, 'beast2', [[-3, -4], [1, -16], [6, -5]]);
          if (twins) {
            // teats along the belly, and the ruff of the Capitoline bronze
            const t = new Path2D();
            for (let i = 0; i < 4; i++) circle(...xf([-12 + i * 9, -34]), 1.6, t);
            pen.part(t, 'beast2');
            const ruff = new Path2D();
            for (let i = 0; i < 5; i++) curve([xf([26 - i * 2, -64 + i * 3]), xf([20 - i * 2, -58 + i * 3]), xf([24 - i * 2, -54 + i * 3])], ruff);
            pen.line(ruff, { w: 1, alpha: 0.6 });
          }
        },
      });
      if (twins) {
        // the two boys beneath her, reaching up
        twin(pen, [-14, 0], 1, Math.sin(ph * Math.PI * 2) * 2);
        twin(pen, [18, 0], -1, Math.cos(ph * Math.PI * 2) * 2);
      }
    });
  },
};

/** a small boy sitting and reaching up, for the she-wolf */
function twin(pen: Pen, base: P, faceDir: 1 | -1, wiggle: number): void {
  const k = 1.35;
  const S = (x: number, y: number): P => [base[0] + x * faceDir * k, base[1] + y * k];
  // sitting: the legs out in front, the back straight, the head tipped up to her
  const legs = strip([S(-4, -3), S(6, -3), S(11, -1)], [6, 5, 4]);
  pen.part(legs, 'skin');
  const body = smooth([S(-7, -1), S(-8, -9), S(-6, -16), S(-1, -18.4), S(4, -15), S(5, -7), S(3, -1)]);
  pen.part(body, 'skin');
  pen.part(circle(...S(0, -23.6), 5.4), 'skin');
  pen.part(smooth([S(-5, -25), S(-1, -29.4), S(5, -27.6), S(3, -24.6), S(-2, -24)]), 'hair');
  // one arm reaching up
  pen.part(strip([S(2, -15), S(6 + wiggle * 0.4, -22), S(7 + wiggle * 0.6, -29)], [3, 2.6, 2.2]), 'skin');
  if (pen.paint.mode !== 'line') {
    pen.line(body, { w: 0.6, alpha: 0.5 });
    pen.line(legs, { w: 0.6, alpha: 0.5 });
  }
}

const LION_ART = beastArt(
  'lion',
  'a lion with his mane; roar lifts the head',
  LION,
  1.6,
  1.8,
  { duty: 0.6, stride: 70, lift: 14, offsets: [0, 0.25, 0.5, 0.75], bob: 2, pitch: 1 },
  (pen, _xf, headXf, o) => {
    const mane: Q[] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rr = 26 + (i % 2 ? 7 : 0);
      mane.push([6 + Math.cos(a) * rr * 0.8, 10 + Math.sin(a) * rr]);
    }
    pen.part(smooth(mane.map((q) => headXf(q))), 'hair');
    pen.part(smooth(LION.head.map((q) => headXf(q))), 'beast2');
    pen.part(circle(...headXf([16, 2]), 1.8), 'dark');
    if (o.pose === 'roar') pen.part(smooth([headXf([24, 12]), headXf([34, 16]), headXf([22, 22])]), 'dark');
    else pen.line(curve([headXf([26, 15]), headXf([34, 16])]), { w: 1, alpha: 0.6 });
  },
  undefined,
  { stand: 1, walk: 8, roar: 1 },
);

const BULL_ART = beastArt(
  'bull',
  'a bull, horned and heavy; for sacrifice and for the arena',
  BULL,
  2,
  1.6,
  { duty: 0.64, stride: 70, lift: 12, offsets: [0, 0.25, 0.5, 0.75], bob: 2, pitch: 1 },
  (pen, _xf, headXf) => {
    pen.part(strip([headXf([2, -2]), headXf([-6, -14]), headXf([6, -24])], [6, 4, 1.4]), 'pale');
    ear(pen, headXf, 'beast', [[-2, 4], [-14, 4], [-4, 10]]);
  },
);

const GOAT_ART = beastArt(
  'goat',
  'a goat, horns swept back, bearded',
  GOAT,
  1.1,
  1.3,
  TROT,
  (pen, _xf, headXf) => {
    pen.part(strip([headXf([0, -2]), headXf([-6, -14]), headXf([-14, -16])], [4, 3, 1]), 'dark');
    pen.part(strip([headXf([12, 12]), headXf([12, 20])], [3, 1]), 'dark');
    ear(pen, headXf, 'beast2', [[-2, 2], [-10, 6], [-2, 6]]);
  },
);

const SHEEP_ART = beastArt('sheep', 'a sheep in its fleece', SHEEP, 1, 1.3, TROT, (pen, _xf, headXf) => {
  pen.part(smooth(SHEEP.head.map((q) => headXf(q))), 'dark');
  ear(pen, headXf, 'dark', [[-2, 2], [-10, 4], [-2, 6]]);
});

/* ------------------------------------------------------------------ birds and the asp */

/** a bird's wing in side view: up, level or down by the beat; the eagle's spread primaries at its tip */
function wing(beat: number, root: P, span: number, chord: number, near: boolean, fingers = 0): Path2D {
  const a = -100 + beat * 75; // angle of the leading edge from the root: up when negative
  const tip = at(root, a + 180, span);
  const mid = at(root, a + 180 + 8, span * 0.55);
  const back = (q: P, k: number): P => [q[0] - chord * k, q[1] + (near ? 2 : -2)];
  const path = smooth([root, mid, tip, [...back(tip, 0.2), 1] as Q, back(mid, 0.9), [root[0] - chord, root[1] + 2]]);
  for (let i = 0; i < fingers; i++) {
    // the primaries spread like fingers past the wing's end
    const base = mix(tip, back(tip, 0.2), (i + 0.5) / fingers);
    const out = at(base, a + 180 + 6 - i * 9, span * 0.16);
    strip([base, out], [chord * 0.12, chord * 0.04], path);
  }
  return path;
}

const EAGLE_ART: KitArt = {
  id: 'eagle',
  kind: 'animal',
  h: 2.2,
  aspect: 1.3,
  anchor: [0.5, 1],
  poses: { perch: 1, fly: 6 },
  about: "an eagle, Jupiter's bird and the legions': perched, or flying with its great wings beating",
  draw(pen, o) {
    inBox(pen, 2.2, 1.3, [0.5, 1], () => {
      if (o.pose === 'fly') {
        const beat = Math.cos((o.frame / Math.max(1, o.frames)) * Math.PI * 2);
        const y = -104 + beat * 6;
        const far = wing(beat, [-6, y - 6], 92, 30, false, 5);
        pen.part(far, 'beast');
        if (pen.paint.mode === 'flat' || pen.paint.mode === 'painted') pen.part(far, 'dark', { alpha: 0.25 });
        // the tail fanned behind
        pen.part(smooth([[-50, y - 4], [-74, y - 9], [-78, y + 2], [-72, y + 10], [-50, y + 6]]), 'beast');
        const body = smooth([[34, y - 8], [24, y - 12], [0, y - 10], [-30, y - 5], [-54, y - 3], [-56, y + 5], [-30, y + 8], [0, y + 8], [24, y + 4]]);
        pen.part(body, 'beast');
        pen.part(smooth([[24, y - 12], [38, y - 13], [46, y - 8], [42, y - 4], [30, y - 2]]), 'pale');
        pen.part(poly([[44, y - 10], [52, y - 7], [44, y - 3]]), 'gold');
        pen.part(circle(36, y - 9, 1.3), 'dark');
        // talons tucked under
        pen.part(strip([[6, y + 7], [0, y + 14]], [4, 2.6]), 'gold');
        const near = wing(beat * 0.95, [4, y - 6], 100, 34, true, 5);
        pen.part(near, 'beast');
        const fe = new Path2D();
        const tip = at([4, y - 6], -100 + beat * 0.95 * 75 + 180, 100);
        for (let i = 1; i < 5; i++) {
          const q = mix([4, y - 6], tip, 0.4 + i * 0.1);
          fe.moveTo(...q);
          fe.lineTo(q[0] - 14, q[1] + 2);
        }
        pen.line(fe, { w: 1, alpha: 0.6 });
        if (pen.paint.mode !== 'line') pen.line(near, { w: 0.8, alpha: 0.4 });
        return;
      }
      // perched on a rock, wings folded, looking out
      pen.part(smooth([[-40, 0], [-34, -16], [-6, -22], [30, -20], [44, -8], [46, 0]]), 'stone');
      const body = smooth([[10, -84], [2, -76], [-10, -54], [-16, -36], [-30, -18], [-26, -14], [-8, -24], [8, -24], [16, -40], [18, -62], [16, -78]]);
      pen.part(body, 'beast');
      pen.part(smooth([[2, -76], [8, -88], [20, -90], [28, -84], [24, -76], [12, -72]]), 'pale');
      pen.part(poly([[26, -88], [34, -84], [27, -79]]), 'gold');
      pen.part(circle(18, -84, 1.4), 'dark');
      const wingp = smooth([[4, -70], [-8, -56], [-22, -28], [-34, -10], [-18, -22], [8, -42], [12, -62]]);
      pen.part(wingp, 'beast');
      pen.line(wingp, { w: 1, alpha: 0.5 });
      pen.part(strip([[4, -26], [4, -20]], [4, 3]), 'gold');
      pen.part(strip([[10, -26], [12, -20]], [4, 3]), 'gold');
    });
  },
};

const HEN_ART: KitArt = {
  id: 'chicken',
  kind: 'animal',
  h: 0.6,
  aspect: 1.2,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8, peck: 4 },
  about: 'a hen: the one Honorius called Roma (Procopius, Wars 3.2), or the sacred chickens the generals consulted',
  draw(pen, o) {
    inBox(pen, 0.6, 1.2, [0.5, 1], () => {
      const ph = o.frames > 0 ? o.frame / o.frames : 0;
      const step = o.pose === 'walk' ? Math.sin(ph * Math.PI * 2) : 0;
      const peck = o.pose === 'peck' ? [0, 0.8, 1, 0.4][o.frame] ?? 0 : 0;
      const bob = Math.abs(step) * 1.5;
      const legs = new Path2D();
      legs.moveTo(-2, -12 - bob);
      legs.lineTo(-2 + step * 5, 0);
      legs.moveTo(3, -12 - bob);
      legs.lineTo(3 - step * 5, 0);
      pen.line(legs, { w: 1.6, alpha: 1 });
      const body = smooth([[-18, -30 - bob], [-14, -20 - bob], [-4, -12 - bob], [8, -12 - bob], [14, -20 - bob], [12, -28 - bob], [0, -30 - bob], [-12, -36 - bob], [-22, -40 - bob]]);
      pen.part(body, 'beast2');
      const hx = 12 + peck * 6;
      const hy = -34 - bob + peck * 22;
      pen.part(strip([[8, -26 - bob], [hx, hy]], [8, 6]), 'beast2');
      pen.part(circle(hx, hy, 4.4), 'beast2');
      pen.part(smooth([[hx - 2, hy - 4], [hx, hy - 8], [hx + 2, hy - 6], [hx + 3, hy - 9], [hx + 4, hy - 4]]), 'accent');
      pen.part(smooth([[hx + 3, hy + 2], [hx + 4, hy + 6], [hx + 2, hy + 5]]), 'accent');
      pen.part(poly([[hx + 4, hy - 1], [hx + 9, hy + 0.5], [hx + 4, hy + 2]]), 'gold');
      pen.part(circle(hx + 1.6, hy - 1, 0.8), 'dark');
      const w = smooth([[-12, -30 - bob], [2, -26 - bob], [8, -20 - bob], [-6, -18 - bob]]);
      pen.part(w, 'beast2');
      pen.line(w, { w: 0.8, alpha: 0.6 });
    });
  },
};

const OSTRICH_ART: KitArt = {
  id: 'ostrich',
  kind: 'animal',
  h: 2.7,
  aspect: 1,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8, run: 8 },
  about: "an ostrich, as Commodus shot them in the arena (Cassius Dio 73.21)",
  draw(pen, o) {
    inBox(pen, 2.7, 1, [0.5, 1], () => {
      const ph = o.frames > 0 ? o.frame / o.frames : 0;
      const run = o.pose === 'run';
      const amp = o.pose === 'stand' ? 0 : run ? 34 : 18;
      const lean = run ? 18 : 6;
      const bob = Math.abs(Math.sin(ph * Math.PI * 2)) * (run ? 8 : 3);
      const hip: P = [0, -104 - bob];
      for (const [i, far] of [
        [0.5, true],
        [0, false],
      ] as const) {
        const a = Math.sin((ph + i) * Math.PI * 2) * amp;
        const lift = Math.max(0, -Math.cos((ph + i) * Math.PI * 2)) * (run ? 50 : 26);
        const knee = at(hip, a + 30, 40);
        const foot: P = [hip[0] + Math.sin((a * Math.PI) / 180) * 70, -lift * 0.5];
        const p = strip([hip, knee, [foot[0] - 4, foot[1] - 8], foot], [12, 6, 4, 4]);
        pen.part(p, 'skin');
        if (far && (pen.paint.mode === 'flat' || pen.paint.mode === 'painted')) pen.part(p, 'dark', { alpha: 0.25 });
        pen.part(strip([foot, [foot[0] + 12, foot[1]]], [5, 3]), 'skin');
      }
      const body = smooth(
        (
          [
            [34, -146],
            [10, -150],
            [-30, -140],
            [-58, -128],
            [-66, -112],
            [-50, -100],
            [-10, -94],
            [24, -104],
            [36, -124],
          ] as Q[]
        ).map((q) => tp([0, -120], lean * 0.3, 1, q[0], q[1] + 120 - bob)),
      );
      pen.part(body, 'dark');
      pen.part(smooth([[-60, -126 - bob], [-80, -132 - bob], [-74, -114 - bob], [-58, -108 - bob]]), 'pale');
      const neckBase: P = [28, -140 - bob];
      const head = at(neckBase, 160 + lean, 96);
      pen.part(strip([neckBase, mix(neckBase, head, 0.5), head], [12, 7, 6]), 'skin');
      pen.part(oval(head[0] + 3, head[1], 7, 5), 'skin');
      pen.part(poly([[head[0] + 8, head[1] - 2], [head[0] + 18, head[1] + 1], [head[0] + 8, head[1] + 3]]), 'skin');
      pen.part(circle(head[0] + 4, head[1] - 1.6, 1.4), 'dark');
    });
  },
};

const SNAKE_ART: KitArt = {
  id: 'snake',
  kind: 'animal',
  h: 0.6,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 6, strike: 4 },
  about: "the asp, the Egyptian cobra with its hood spread: Cleopatra's death, as the story goes (Plutarch, Antony 86 doubts it)",
  draw(pen, o) {
    inBox(pen, 0.6, 1.6, [0.5, 1], () => {
      const ph = o.frames > 0 ? o.frame / o.frames : 0;
      const sw = o.pose === 'sway' ? Math.sin(ph * Math.PI * 2) * 5 : 0;
      const st = o.pose === 'strike' ? [0, 0.5, 1, 0.3][o.frame] ?? 0 : 0;
      // the coils on the ground, then the raised body and the hood
      const coil = new Path2D();
      oval(-12, -5, 24, 5, 0, coil);
      oval(-8, -9, 18, 4.4, 0, coil);
      pen.part(coil, 'beast2');
      pen.line(curve([[-30, -6], [-12, -10], [8, -6]]), { w: 0.8, alpha: 0.5 });
      const neck: P[] = [
        [4, -8],
        [10 + sw * 0.3, -22],
        [8 + sw + st * 14, -34 + st * 6],
        [12 + sw + st * 26, -42 + st * 10],
      ];
      pen.part(strip(neck, [7, 6, 5, 4.6]), 'beast2');
      const h = neck[3];
      const hood = smooth([[h[0] - 6, h[1] + 8], [h[0] - 7, h[1] - 2], [h[0] - 2, h[1] - 8], [h[0] + 3, h[1] - 4], [h[0] + 4, h[1] + 8]]);
      pen.part(hood, 'beast2');
      pen.line(hood, { w: 0.8, alpha: 0.5 });
      pen.part(smooth([[h[0] - 2, h[1] - 8], [h[0] + 6, h[1] - 9], [h[0] + 9, h[1] - 6], [h[0] + 2, h[1] - 4]]), 'beast2');
      pen.part(circle(h[0] + 3, h[1] - 7.4, 0.8), 'dark');
      if (st > 0.6) pen.line(curve([[h[0] + 9, h[1] - 6], [h[0] + 13, h[1] - 5], [h[0] + 14, h[1] - 3]]), { w: 0.6, alpha: 1 });
    });
  },
};

/** one goose: walking, or honking with neck up and wings out */
function goose(pen: Pen, base: P, s: number, ph: number, honk: number, far: boolean): void {
  const step = Math.sin(ph * Math.PI * 2);
  const S = (x: number, y: number): P => [base[0] + x * s, base[1] + y * s];
  const legs = new Path2D();
  legs.moveTo(...S(-2, -14));
  legs.lineTo(...S(-2 + step * 4, 0));
  legs.moveTo(...S(3, -14));
  legs.lineTo(...S(3 - step * 4, 0));
  pen.line(legs, { w: 1.6 * s, alpha: 1 });
  const body = smooth([S(-24, -26), S(-14, -14), S(6, -14), S(14, -22), S(10, -30), S(-10, -32)]);
  pen.part(body, 'pale');
  const neckTop = S(14 + honk * 2, -54 - honk * 10);
  pen.part(strip([S(8, -26), S(14, -38), neckTop], [9 * s, 6 * s, 5 * s]), 'pale');
  pen.part(circle(...neckTop, 4.4 * s), 'pale');
  pen.part(poly([[neckTop[0] + 3 * s, neckTop[1] - 1.6 * s], [neckTop[0] + 11 * s, neckTop[1] + (honk ? -1 : 1) * s], [neckTop[0] + 3 * s, neckTop[1] + 2 * s]]), 'gold');
  pen.part(circle(neckTop[0] + 1.4 * s, neckTop[1] - 1.4 * s, 0.8 * s), 'dark');
  if (honk > 0) pen.part(wing(0.2 - honk * 0.6, S(-2, -28), 34 * s, 14 * s, true), 'pale');
  else pen.part(smooth([S(-16, -28), S(0, -26), S(6, -20), S(-12, -18)]), 'pale');
  if (pen.paint.mode !== 'line') pen.line(body, { w: 0.8, alpha: 0.5 });
  if (far && (pen.paint.mode === 'flat' || pen.paint.mode === 'painted')) pen.part(body, 'dark', { alpha: 0.18 });
}

const GEESE_ART: KitArt = {
  id: 'geese',
  kind: 'animal',
  h: 1,
  aspect: 1.7,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8, honk: 4 },
  about: "Juno's sacred geese, three of them, whose honking woke the Capitol's defenders in 390 BCE (Livy 5.47)",
  draw(pen, o) {
    inBox(pen, 1, 1.7, [0.5, 1], () => {
      const ph = o.frames > 0 ? o.frame / o.frames : 0;
      const honk = o.pose === 'honk' ? [0.4, 1, 0.8, 1][o.frame] ?? 1 : 0;
      const walk = o.pose === 'walk';
      goose(pen, [-40, -6], 0.9, walk ? ph + 0.3 : 0, honk * 0.8, true);
      goose(pen, [30, -2], 0.95, walk ? ph + 0.6 : 0, honk, true);
      goose(pen, [-4, 0], 1.05, walk ? ph : 0, honk, false);
    });
  },
};

const BIRDS_ART: KitArt = {
  id: 'birds',
  kind: 'animal',
  h: 2,
  aspect: 2,
  anchor: [0.5, 1],
  poses: { fly: 6, still: 1 },
  about: 'a small flock in flight, each bird on its own beat (the augurs watched them)',
  draw(pen, o) {
    inBox(pen, 2, 2, [0.5, 1], () => {
      const ph = o.frames > 0 ? o.frame / o.frames : 0;
      const flock: readonly [number, number, number][] = [
        [-120, -150, 0],
        [-70, -120, 0.3],
        [-20, -160, 0.55],
        [40, -110, 0.15],
        [90, -150, 0.7],
        [140, -125, 0.4],
        [-150, -90, 0.85],
      ];
      for (const [x, y, off] of flock) {
        const beat = o.pose === 'fly' ? Math.cos((ph + off) * Math.PI * 2) : 0.6;
        const yy = y + beat * 4;
        const p = new Path2D();
        const span = 16;
        const lift = -beat * 10;
        p.moveTo(x - span, yy + lift);
        p.quadraticCurveTo(x - span * 0.4, yy - 4 + lift * 0.4, x, yy);
        p.quadraticCurveTo(x + span * 0.4, yy - 4 + lift * 0.4, x + span, yy + lift);
        p.quadraticCurveTo(x + span * 0.4, yy - 1 + lift * 0.4, x, yy + 3);
        p.quadraticCurveTo(x - span * 0.4, yy - 1 + lift * 0.4, x - span, yy + lift);
        p.closePath();
        pen.part(p, 'dark');
      }
    });
  },
};

export const ANIMALS: readonly KitArt[] = [
  HORSE_ART,
  ELEPHANT_ART,
  CAMEL_ART,
  DOG_ART,
  WOLF_ART,
  EAGLE_ART,
  HEN_ART,
  OSTRICH_ART,
  LION_ART,
  BULL_ART,
  GOAT_ART,
  SHEEP_ART,
  SNAKE_ART,
  GEESE_ART,
  BIRDS_ART,
];

