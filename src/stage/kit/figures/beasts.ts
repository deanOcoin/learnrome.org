import type { Paint, Pen, Role } from '../types';
import { coatsOf } from './coats';
import { angleTo, at, circle, clamp, curve, dist, limb, mix, oval, place, poly, smooth, strip, tp, type Bone, type P, type Q } from './geom';

/**
 * four-legged beasts on one rig: a body that pitches and bobs, a neck and head that swing,
 * and legs that find their feet. each foot follows a path (planted, sliding back under the
 * body, then lifted and carried forward), and its two upper bones reach it the way that
 * beast's joints fold: a horse's knee forward, its hock back. that is what makes a walk read
 * as weight carried rather than legs waved.
 */

export interface LegDef {
  /** where the leg hangs from, body frame */
  readonly root: P;
  readonly upper: number;
  readonly lower: number;
  /** fetlock to the ground */
  readonly pastern: number;
  /** the middle joint folds forward (-1, a horse's knee) or back (1, a hock) */
  readonly bend: 1 | -1;
  /** radii: root, the middle joint, the fetlock, the foot */
  readonly r: readonly [number, number, number, number];
  readonly foot: 'hoof' | 'paw' | 'pad' | 'cloven';
  /** where the foot rests under the body, body frame x */
  readonly restX: number;
  readonly front: boolean;
}

export interface Gait {
  /** the part of the cycle a foot is down */
  readonly duty: number;
  readonly stride: number;
  readonly lift: number;
  /** phase offsets: near hind, near fore, far hind, far fore */
  readonly offsets: readonly [number, number, number, number];
  readonly bob: number;
  readonly pitch: number;
}

export interface BeastPose {
  /** body pitch, degrees (positive tips the nose down) about the body's centre, and a lift */
  readonly pitch: number;
  readonly bob: number;
  /** the neck's and head's turns, degrees, positive down */
  readonly neck: number;
  readonly head: number;
  /** each leg's foot (world) and the pastern's angle: near hind, near fore, far hind, far fore */
  readonly feet: readonly { readonly at: P; readonly pa: number }[];
  /** 0 to 1: tail and mane in the wind */
  readonly flow: number;
  readonly phase: number;
}

export interface BeastBody {
  readonly centre: P;
  readonly legs: readonly [LegDef, LegDef, LegDef, LegDef];
}

/** the body frame turned and lifted for a pose */
export function bodyXf(B: BeastBody, pose: BeastPose): (p: P) => P {
  const c = B.centre;
  return (p: P) => {
    const q = tp(c, pose.pitch, 1, p[0] - c[0], p[1] - c[1]);
    return [q[0], q[1] - pose.bob];
  };
}

/** the foot paths of a gait at a phase */
export function gaitPose(B: BeastBody, g: Gait, ph: number, o: { neck?: number; head?: number; flow?: number } = {}): BeastPose {
  const feet = B.legs.map((l, i) => {
    const p = (((ph + g.offsets[i]) % 1) + 1) % 1;
    let x: number;
    let y: number;
    let pa: number;
    const hoofy = l.foot === 'hoof' || l.foot === 'cloven';
    if (p < g.duty) {
      const u = p / g.duty;
      x = l.restX + g.stride / 2 - g.stride * u;
      y = 0;
      // the heel lifts as the foot leaves the ground
      pa = (hoofy ? 30 : 10) + Math.max(0, u - 0.7) * (hoofy ? 120 : 140);
    } else {
      const u = (p - g.duty) / (1 - g.duty);
      const e = u * u * (3 - 2 * u);
      x = l.restX - g.stride / 2 + g.stride * e;
      y = -g.lift * Math.sin(Math.PI * u) * (l.front ? 1 : 0.85);
      pa = hoofy ? lerpA(66, -10, Math.min(1, u * 1.3)) * (l.front ? 1 : 0.8) + (u > 0.8 ? (u - 0.8) * 150 : 0) : 30 - Math.sin(Math.PI * u) * 50;
    }
    return { at: [x, y] as P, pa };
  });
  return {
    pitch: Math.sin(ph * Math.PI * 2 * (g.duty < 0.45 ? 1 : 2) + 0.4) * g.pitch,
    bob: (g.duty < 0.45 ? Math.sin(ph * Math.PI * 2 - 1.2) : Math.cos(ph * Math.PI * 4)) * g.bob,
    neck: (o.neck ?? 0) + Math.sin(ph * Math.PI * 2 * (g.duty < 0.45 ? 1 : 2)) * (g.duty < 0.45 ? 7 : 3),
    head: (o.head ?? 0) + Math.sin(ph * Math.PI * 2 * (g.duty < 0.45 ? 1 : 2) + 1) * 3,
    feet,
    flow: o.flow ?? (g.duty < 0.45 ? 0.9 : 0.2),
    phase: ph,
  };
}

function lerpA(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** standing square, a little weight on the near fore */
export function standPose(B: BeastBody, o: { neck?: number; head?: number } = {}): BeastPose {
  return {
    pitch: 0,
    bob: 0,
    neck: o.neck ?? 0,
    head: o.head ?? 0,
    feet: B.legs.map((l, i) => ({ at: [l.restX + [4, 6, -4, -2][i], 0] as P, pa: l.foot === 'hoof' || l.foot === 'cloven' ? 30 : 10 })),
    flow: 0.05,
    phase: 0,
  };
}

/** a leg's joints: root, middle, fetlock, foot */
export function legJoints(l: LegDef, root: P, foot: P, pa: number): [P, P, P, P] {
  const fet = at(foot, pa + 180, l.pastern);
  const d = clamp(dist(root, fet), Math.abs(l.upper - l.lower) + 0.5, (l.upper + l.lower) * 0.998);
  const a0 = angleTo(root, fet);
  const cosA = (l.upper * l.upper + d * d - l.lower * l.lower) / (2 * l.upper * d);
  const alpha = (Math.acos(clamp(cosA, -1, 1)) * 180) / Math.PI;
  const ua = a0 - l.bend * alpha;
  const mid = at(root, ua, l.upper);
  // when the foot cannot be reached the leg hangs straight toward it
  const fet2 = dist(root, fet) > l.upper + l.lower ? at(mid, angleTo(mid, fet), l.lower) : fet;
  const foot2 = at(fet2, pa, l.pastern);
  return [root, mid, fet2, foot2];
}

/** a leg drawn as one smooth shape, with its hoof or paw */
export function drawLeg(pen: Pen, l: LegDef, j: [P, P, P, P], role: Role, footRole: Role, far: boolean, scale = 1, pig?: string): void {
  const [root, mid, fet, foot] = j;
  const [r0, r1, r2, r3] = l.r.map((v) => v * scale);
  const bones: Bone[] = [
    [...root, r0, r0 * 0.9],
    [...mix(root, mid, 0.45), r0 * 0.72, r0 * 0.6],
    [...mid, r1 * 1.05, r1],
    [...mix(mid, fet, 0.5), r2 * 0.95, r2 * 0.85],
    [...fet, r2 * 1.12, r2 * 1.12],
  ] as unknown as Bone[];
  const p = limb(bones, undefined, 0.5, 0.2);
  const pastern = strip([fet, foot], [r2 * 1.8, r3 * 1.5]);
  const o = pig ? { pigment: pig } : undefined;
  pen.part(p, role, o);
  pen.part(pastern, l.foot === 'hoof' ? footRole : role, l.foot === 'hoof' ? undefined : o);
  const pa = angleTo(fet, foot);
  let f: Path2D;
  if (l.foot === 'hoof' || l.foot === 'cloven') {
    f = smooth(place([[-r3 * 1.1, -2 * scale], [r3 * 1.2, -2.6 * scale], [r3 * 1.9, r3 * 1.6, 1], [-r3 * 1.3, r3 * 1.6, 1]], foot, -pa * 0.25));
  } else if (l.foot === 'pad') {
    f = oval(foot[0], foot[1] - r3 * 0.2, r3 * 1.5, r3 * 0.8);
  } else {
    f = smooth(place([[-r3, -r3 * 0.6], [r3 * 1.8, -r3 * 0.3], [r3 * 2.4, r3 * 0.6, 1], [-r3 * 1.2, r3 * 0.7, 1]], foot, 0));
  }
  // a pad or a paw is the same skin as the leg (a dark paw reads as a shoe); a hoof is darker
  const soft = l.foot === 'pad' || l.foot === 'paw';
  pen.part(f, soft ? role : footRole, soft ? o : undefined);
  if (l.foot === 'paw') {
    // the toes, and the claws just showing
    const toes = new Path2D();
    for (const k of [0.35, 0.9]) curve([[foot[0] + r3 * k * 1.6, foot[1] - r3 * 0.5], [foot[0] + r3 * k * 1.7, foot[1] + r3 * 0.5]], toes);
    pen.line(toes, { w: 0.7 * scale, alpha: 0.55 });
    pen.part(oval(foot[0] + r3 * 2.3, foot[1] + r3 * 0.45, r3 * 0.32, r3 * 0.2), footRole, { alpha: 0.8 });
  }
  if (far && (pen.paint.mode === 'flat' || pen.paint.mode === 'painted')) {
    pen.part(p, 'dark', { alpha: 0.24 });
    pen.part(pastern, 'dark', { alpha: 0.24 });
    pen.part(f, 'dark', { alpha: 0.24 });
  }
  if (!far && pen.paint.mode !== 'line') {
    pen.line(p, { w: 1, alpha: 0.4 });
  }
}

/* ------------------------------------------------------------------ the horse */

export const HORSE: BeastBody = {
  centre: [0, -120],
  legs: [
    { root: [-44, -100], upper: 46, lower: 37, pastern: 17, bend: 1, r: [15, 5.4, 3.6, 4.6], foot: 'hoof', restX: -48, front: false },
    { root: [48, -96], upper: 42, lower: 32, pastern: 17, bend: -1, r: [10, 5, 3.6, 4.6], foot: 'hoof', restX: 52, front: true },
    { root: [-44, -100], upper: 46, lower: 37, pastern: 17, bend: 1, r: [15, 5.4, 3.6, 4.6], foot: 'hoof', restX: -48, front: false },
    { root: [48, -96], upper: 42, lower: 32, pastern: 17, bend: -1, r: [10, 5, 3.6, 4.6], foot: 'hoof', restX: 52, front: true },
  ],
};

export const HORSE_WALK: Gait = { duty: 0.62, stride: 74, lift: 14, offsets: [0, 0.25, 0.5, 0.75], bob: 2.2, pitch: 1.2 };
// the transverse gallop: hind, hind, fore, fore, then all four gathered in the air
export const HORSE_GALLOP: Gait = { duty: 0.32, stride: 150, lift: 30, offsets: [0.9, 0.6, 0, 0.7], bob: 7, pitch: 5 };

const HORSE_BODY: readonly Q[] = [
  [36, -152],
  [14, -144],
  [-12, -146],
  [-38, -151],
  [-60, -144],
  [-71, -130],
  [-72, -114],
  [-64, -100],
  [-52, -92],
  [-34, -90],
  [-10, -84],
  [18, -84],
  [40, -86],
  [54, -92],
  [68, -102],
  [75, -116],
  [77, -128],
  [70, -140],
  [56, -150],
];
const NECK_PIVOT: P = [56, -140];
const HORSE_NECK: readonly Q[] = [
  [-28, -6],
  [-12, -26],
  [6, -44],
  [24, -58],
  [36, -60],
  [46, -46],
  [42, -28],
  [36, -12],
  [32, 2],
  [24, 12],
  [-6, 14],
];
/** where the head hangs, neck frame */
const POLL: P = [34, -58];
const HORSE_HEAD: readonly Q[] = [
  [-7, -2],
  [7, -2],
  [18, 9],
  [29, 26],
  [37, 40],
  [42.6, 50],
  [43, 57],
  [39.4, 62.6],
  [33, 63.6],
  [27, 61],
  [20, 58.6],
  [12, 54],
  [1, 47],
  [-9, 39],
  [-15, 27],
  [-14, 10],
];

export interface HorseLook {
  readonly coat: Role;
  readonly coatPig?: string;
  readonly points: Role;
  readonly pointsPig?: string;
  /** a coat in nature's fixed colours, which a look with a palette of its own redraws (coats.ts) */
  readonly fixed?: 'black' | 'white' | 'grey';
  /** a white star on the forehead (Bucephalus) */
  readonly star?: boolean;
  /** tack: a saddle cloth and a bridle */
  readonly tack?: { readonly cloth: Role; readonly clothPig?: string; readonly saddle: boolean; readonly fringe?: boolean };
  /** Incitatus' jewelled collar */
  readonly collar?: boolean;
  /** scale barding, for a cataphract's horse */
  readonly armour?: boolean;
  /** a plume on the headstall */
  readonly plume?: Role;
}

export interface HorseDrawn {
  /** body frame to world */
  readonly xf: (p: P) => P;
  /** where the reins meet the mouth */
  readonly bit: P;
  readonly withers: P;
  /** the rider's seat, world */
  readonly seat: P;
}

/** the parts of a horse the rider sits between: draw the far side, the body, then the near side */
export function drawHorse(pen: Pen, pose: BeastPose, look: HorseLook, layer: 'far' | 'body' | 'near', s = 1): HorseDrawn {
  const H = inPaint(pen.paint, look);
  const B = HORSE;
  const xf0 = bodyXf(B, pose);
  const xf = (p: P): P => {
    const q = xf0(p);
    return [q[0] * s, q[1] * s];
  };
  const coat = (path: Path2D, o?: { alpha?: number }) => pen.part(path, H.coat, H.coatPig ? { pigment: H.coatPig, alpha: o?.alpha } : o);
  const pts = (path: Path2D, o?: { alpha?: number }) => pen.part(path, H.points, H.pointsPig ? { pigment: H.pointsPig, alpha: o?.alpha } : o);
  const neckTurn = pose.neck - pose.pitch * 0;
  const neckXf = (p: Q): P => {
    const q = tp(NECK_PIVOT, neckTurn, 1, p[0], p[1]);
    return xf(q);
  };
  const pollBody = tp(NECK_PIVOT, neckTurn, 1, POLL[0], POLL[1]);
  const headXf = (p: Q): P => xf(tp(pollBody, neckTurn + pose.head, 1, p[0], p[1]));
  const bit = headXf([31, 57]);
  const seat = xf([10, -150]);
  const withers = xf([36, -152]);
  const ph = pose.phase * Math.PI * 2;

  const legJ = (i: number): [P, P, P, P] => {
    const l = B.legs[i];
    const root = xf(l.root);
    const f = pose.feet[i];
    const ls: LegDef = { ...l, upper: l.upper * s, lower: l.lower * s, pastern: l.pastern * s };
    return legJoints(ls, root, [f.at[0] * s, f.at[1] * s], f.pa);
  };

  if (layer === 'far') {
    // the tail hangs behind everything; then the far legs
    const root = xf([-62, -142]);
    const fl = pose.flow;
    const sway = Math.sin(ph * 2) * 4 * s;
    const tail: P[] = [root, [root[0] - (8 + fl * 26) * s, root[1] + (16 - fl * 8) * s], [root[0] - (12 + fl * 52) * s + sway, root[1] + (40 - fl * 26) * s], [root[0] - (12 + fl * 72) * s + sway * 1.6, root[1] + (66 - fl * 44) * s]];
    pts(strip(tail, [8 * s, 13 * s, 12 * s, 5 * s]));
    for (const i of [2, 3]) drawLeg(pen, B.legs[i], legJ(i), H.coat, 'dark', true, s, H.coatPig);
    return { xf, bit, withers, seat };
  }
  if (layer === 'body') {
    const body = smooth(HORSE_BODY.map((q) => xf([q[0], q[1]])));
    const neck = smooth(HORSE_NECK.map((q) => neckXf(q)));
    const head = smooth(HORSE_HEAD.map((q) => headXf(q)));
    coat(body);
    coat(neck);
    if (H.armour) {
      // scales over chest and flanks
      const bard = smooth([xf([40, -148]), xf([74, -128]), xf([72, -100]), xf([44, -84]), xf([-20, -82]), xf([-66, -96]), xf([-72, -126]), xf([-56, -146]), xf([-10, -146])]);
      pen.part(bard, 'metal');
      const sc = new Path2D();
      for (let y = -140; y < -88; y += 7)
        for (let x = -64; x < 70; x += 7) {
          const q = xf([x + ((y / 7) % 2 ? 3.5 : 0), y]);
          curve([[q[0] - 3 * s, q[1] - 1.5 * s], [q[0], q[1] + 2.4 * s], [q[0] + 3 * s, q[1] - 1.5 * s]], sc);
        }
      pen.line(sc, { w: 0.8, alpha: 0.45 });
    }
    // the near ear behind the head's line, the far ear first
    const ear = (dx: number) => smooth([headXf([-1 + dx, 1]), headXf([0 + dx, -12.5]), headXf([-6 + dx, -3])].map((q) => q as Q));
    coat(ear(-3));
    coat(head);
    // the mane
    const mane: P[] = [];
    const maneW: number[] = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const q = neckXf([lerpA(32, -22, t) - 2, lerpA(-58, -8, t) - 2]);
      mane.push([q[0] - pose.flow * 4 * s * t, q[1] + Math.sin(ph * 2 + i) * pose.flow * 2 * s]);
      maneW.push((5 + Math.sin(t * Math.PI) * 6) * s);
    }
    pts(strip(mane, maneW));
    const forelock = strip([headXf([0, -2]), headXf([8, 8 + pose.flow * -4])], [6 * s, 2 * s]);
    pts(forelock);
    coat(ear(1));
    // eye, nostril, jaw, a muscle line or two
    const fine = new Path2D();
    curve([headXf([-6, 22]), headXf([4, 32]), headXf([12, 42])], fine);
    curve([headXf([35, 50]), headXf([38, 53])], fine);
    curve([xf([60, -128]), xf([50, -112]), xf([52, -98])], fine);
    curve([xf([-40, -142]), xf([-56, -128]), xf([-58, -108])], fine);
    pen.line(fine, { w: 1, alpha: 0.45 });
    pen.part(circle(...headXf([10, 15]), 2.4 * s), 'dark');
    if (H.star) {
      // the white star on the forehead
      const st = new Path2D();
      const c0: Q = [10.5, 6];
      const pts: Q[] = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rr = i % 2 ? 1.6 : 4.4;
        pts.push([c0[0] + Math.cos(a) * rr, c0[1] + Math.sin(a) * rr]);
      }
      poly(pts.map((q) => headXf(q)), true, st);
      pen.part(st, 'pale');
    }
    if (H.collar) {
      const c = strip([neckXf([-14, -16]), neckXf([4, 2]), neckXf([14, 10])], [7 * s, 7 * s, 7 * s], undefined, false);
      pen.part(c, 'gold');
      const gems = new Path2D();
      for (let i = 0; i < 4; i++) circle(...neckXf(mixQ([-14, -16], [14, 10], (i + 0.5) / 4)), 1.8 * s, gems);
      pen.part(gems, 'accent');
    }
    // tack: bridle, cloth and saddle
    if (H.tack) {
      const br = new Path2D();
      curve([headXf([-2, 4]), headXf([4, 22]), headXf([14, 38]), headXf([26, 48])], br);
      curve([headXf([20, 36]), headXf([30, 32])], br);
      curve([headXf([4, 6]), headXf([12, 4])], br);
      pen.line(br, { w: 1.8, alpha: 0.9 });
      const cloth = smooth([xf([30, -150]), xf([34, -118]), xf([24, -106]), xf([-22, -106]), xf([-30, -118]), xf([-26, -147]), xf([2, -144])]);
      pen.part(cloth, H.tack.cloth, H.tack.clothPig ? { pigment: H.tack.clothPig } : undefined);
      pen.line(cloth, { w: 1, alpha: 0.5 });
      if (H.tack.fringe) {
        const fr = new Path2D();
        for (let i = 0; i <= 10; i++) {
          const q = mix(xf([24, -106]), xf([-22, -106]), i / 10);
          fr.moveTo(...q);
          fr.lineTo(q[0], q[1] + 5 * s);
        }
        pen.line(fr, { w: 1.6, alpha: 0.9 });
        pen.part(strip([xf([24, -106]), xf([-22, -106])], [3 * s, 3 * s], undefined, false), 'gold');
      }
      if (H.tack.saddle) {
        const sad = smooth([xf([26, -152]), xf([30, -160]), xf([22, -152]), xf([-12, -149]), xf([-22, -158]), xf([-24, -148]), xf([-16, -138]), xf([18, -138])]);
        pen.part(sad, 'leather');
        pen.line(sad, { w: 1, alpha: 0.5 });
      }
      // the breast strap with its disc
      const bs = new Path2D();
      curve([xf([30, -148]), xf([62, -128]), xf([74, -118])], bs);
      pen.line(bs, { w: 2.2, alpha: 0.85 });
      pen.part(circle(...xf([66, -124]), 3 * s), 'gold');
    }
    if (H.plume) pen.part(strip([headXf([-4, -2]), headXf([-6, -16]), headXf([-14, -26 + pose.flow * 6])], [3 * s, 6 * s, 2 * s]), H.plume);
    if (pen.paint.mode !== 'line') {
      pen.line(body, { w: 1, alpha: 0.35 });
      pen.line(head, { w: 1, alpha: 0.4 });
    }
    return { xf, bit, withers, seat };
  }
  for (const i of [0, 1]) drawLeg(pen, B.legs[i], legJ(i), H.coat, 'dark', false, s, H.coatPig);
  return { xf, bit, withers, seat };
}

/** a fixed coat in the paint's own colours, where the look has a palette of its own */
function inPaint(paint: Paint, H: HorseLook): HorseLook {
  const own = H.fixed ? coatsOf(paint)?.[H.fixed] : undefined;
  return own ? { ...H, coat: own.coat, coatPig: undefined, points: own.points, pointsPig: undefined } : H;
}

function mixQ(a: P, b: P, t: number): Q {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/** the horse's poses: stand, walk 8, gallop 8, rear 4 */
export function horsePose(name: string, frame: number, frames: number): BeastPose {
  const ph = frames > 0 ? frame / frames : 0;
  if (name === 'walk') return gaitPose(HORSE, HORSE_WALK, ph, { neck: 4 });
  if (name === 'gallop') {
    // forehand high as the hind feet land, low on the fore, the whole horse highest in the air
    const g = gaitPose(HORSE, HORSE_GALLOP, ph, { neck: 14, head: -4, flow: 0.9 });
    return { ...g, pitch: -Math.cos((ph - 0.05) * Math.PI * 2) * 5, bob: Math.sin((ph - 0.6) * Math.PI * 2) * 7, neck: 14 + Math.cos((ph - 0.1) * Math.PI * 2) * 7 };
  }
  if (name === 'rear') {
    // up on the hind legs, forelegs pawing, the neck flung up
    const k = [0.55, 0.85, 1, 0.8][frame] ?? 1;
    const up = 38 * k;
    const pivot: P = [-44, -12];
    const rot = (p: P) => tp(pivot, -up, 1, p[0] - pivot[0], p[1] - pivot[1]);
    const feet = HORSE.legs.map((l, i) => {
      if (!l.front) return { at: [l.restX + (i === 0 ? 10 : -2), 0] as P, pa: 34 };
      const root = rot(l.root);
      const paw = Math.sin((frame / 4) * Math.PI * 2 + (i === 1 ? 0 : 1.6));
      return { at: [root[0] + 26 + paw * 12, root[1] + 52 - paw * 10] as P, pa: -30 + paw * 20 };
    });
    return { pitch: -up, bob: 0, neck: -16 * k, head: -6 * k, feet, flow: 0.5, phase: ph };
  }
  return standPose(HORSE, { neck: 0, head: 0 });
}

/* ------------------------------------------------------------------ other beasts, drawn by outline */

export interface BeastDef {
  readonly body: BeastBody;
  readonly outline: readonly Q[];
  readonly neckPivot: P;
  readonly neck: readonly Q[];
  readonly poll: P;
  readonly head: readonly Q[];
  readonly role: Role;
  readonly tail?: { readonly root: P; readonly len: number; readonly w: readonly number[]; readonly up?: number; readonly tuft?: boolean };
  readonly eye: P;
}

/** a beast drawn whole: far legs, body, neck, head, near legs */
export function drawBeast(pen: Pen, D: BeastDef, pose: BeastPose, extra?: { afterBody?: (xf: (p: P) => P, headXf: (p: Q) => P) => void; pig?: string; edge?: boolean }): { xf: (p: P) => P; headXf: (p: Q) => P } {
  const xf = bodyXf(D.body, pose);
  const neckXf = (p: Q): P => xf(tp(D.neckPivot, pose.neck, 1, p[0], p[1]));
  const pollBody = tp(D.neckPivot, pose.neck, 1, D.poll[0], D.poll[1]);
  const headXf = (p: Q): P => xf(tp(pollBody, pose.neck + pose.head, 1, p[0], p[1]));
  const part = (p: Path2D) => pen.part(p, D.role, extra?.pig ? { pigment: extra.pig } : undefined);
  const legJ = (i: number) => {
    const l = D.body.legs[i];
    const f = pose.feet[i];
    return legJoints(l, xf(l.root), f.at, f.pa);
  };
  if (D.tail) {
    const t = D.tail;
    const root = xf(t.root);
    const fl = pose.flow;
    const up = t.up ?? 0;
    const sway = Math.sin(pose.phase * Math.PI * 4) * 3;
    const pts: P[] = [];
    for (let i = 0; i < t.w.length; i++) {
      const u = i / (t.w.length - 1);
      const a = -20 - up * u - fl * 50 * u;
      const q = at(root, a, t.len * u);
      pts.push([q[0] + sway * u, q[1]]);
    }
    part(strip(pts, t.w));
    if (t.tuft) pen.part(oval(...pts[pts.length - 1], t.w[0] * 0.9, t.w[0] * 1.3), 'dark');
  }
  for (const i of [2, 3]) drawLeg(pen, D.body.legs[i], legJ(i), D.role, 'dark', true, 1, extra?.pig);
  const body = smooth(D.outline.map((q) => xf([q[0], q[1]])));
  part(body);
  part(smooth(D.neck.map((q) => neckXf(q))));
  const head = smooth(D.head.map((q) => headXf(q)));
  part(head);
  pen.part(circle(...headXf(D.eye), 1.8), 'dark');
  if (extra?.edge !== false && pen.paint.mode !== 'line') {
    pen.line(body, { w: 1, alpha: 0.35 });
    pen.line(head, { w: 1, alpha: 0.35 });
  }
  extra?.afterBody?.(xf, headXf);
  for (const i of [0, 1]) drawLeg(pen, D.body.legs[i], legJ(i), D.role, 'dark', false, 1, extra?.pig);
  return { xf, headXf };
}

export function neckHead(D: BeastDef, pose: BeastPose): { xf: (p: P) => P; headXf: (p: Q) => P; neckXf: (p: Q) => P } {
  const xf = bodyXf(D.body, pose);
  const neckXf = (p: Q): P => xf(tp(D.neckPivot, pose.neck, 1, p[0], p[1]));
  const pollBody = tp(D.neckPivot, pose.neck, 1, D.poll[0], D.poll[1]);
  const headXf = (p: Q): P => xf(tp(pollBody, pose.neck + pose.head, 1, p[0], p[1]));
  return { xf, headXf, neckXf };
}

