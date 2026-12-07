import { angleTo, at, clamp, cyc, dist, keyed, lerp, tp, type P } from './geom';

/**
 * the puppet: a skeleton in profile, poses as joint angles, cycles as keyed poses.
 *
 * the figure faces right, so its right side is toward us: the near arm is the right (the sword
 * arm), the far arm the left (the shield arm). sizes are for a man of 180 cm (seven and a half
 * heads); a build scales them. legs take world angles, arms and held things take angles
 * relative to the torso, so they lean with it. a pose either stands on the ground (the lowest
 * point of the feet, or of feet and knees, touches y = 0) or puts its hips where it says.
 */

export interface Build {
  /** 1 is 180 cm */
  readonly tall: number;
  /** limb and torso width */
  readonly broad: number;
  /** 0 lean to 1 stout */
  readonly belly: number;
  readonly woman: boolean;
  readonly child: boolean;
}

export interface Dims {
  /** length scale */
  readonly s: number;
  /** width scale */
  readonly w: number;
  readonly thigh: number;
  readonly shin: number;
  readonly upper: number;
  readonly fore: number;
  /** the head's own scale (a child's head is big for its body) */
  readonly head: number;
  readonly belly: number;
  readonly woman: boolean;
  readonly child: boolean;
}

export function dims(b: Build): Dims {
  const s = b.tall * (b.child ? 0.66 : b.woman ? 0.93 : 1);
  return {
    s,
    w: b.broad * (b.woman ? 0.9 : 1),
    thigh: 44 * s,
    shin: 42 * s,
    upper: 30 * s,
    fore: 25 * s,
    head: b.tall * (b.child ? 0.86 : b.woman ? 0.95 : 1),
    belly: b.belly,
    woman: b.woman,
    child: b.child,
  };
}

/** a limb's angles: upper segment, lower segment, and the hand or foot */
export interface Limb {
  readonly a: number;
  readonly b: number;
  readonly c: number;
}

/** an arm by angles, or by where its wrist should be (torso frame, man-sized centimetres) */
export type ArmSpec =
  | { readonly a: number; readonly b: number; readonly c?: number }
  | { readonly to: P; readonly c?: number; readonly bend?: number }
  | { readonly world: P; readonly c?: number; readonly bend?: number };

export type Grip = 'open' | 'fist' | 'point' | 'flat';

export interface Pose {
  /** the torso's tilt, degrees, forward positive */
  readonly lean: number;
  /** the neck's and head's tilt on top of the lean, forward (chin down) positive */
  readonly neck: number;
  readonly head: number;
  /** near, far: thigh, shin, foot (world angles; the foot's is its turn, toes down positive) */
  readonly legs: readonly [Limb, Limb];
  /** near, far */
  readonly arms: readonly [ArmSpec, ArmSpec];
  readonly grips: readonly [Grip, Grip];
  /** the angle of what each hand holds (relative to the torso), null for nothing */
  readonly items: readonly [number | null, number | null];
  /** 'feet': the feet touch the ground; 'all': knees too; or the hips where they are */
  readonly ground: 'feet' | 'all' | P;
  /** centimetres above the ground: a run's flight, a cheer's hop */
  readonly lift: number;
  /** how far loose cloth trails back, 0 still to 1 a gallop's wind */
  readonly flow: number;
  /** the cycle's phase, for ripples in cloth and plumes */
  readonly phase: number;
}

export interface LegJ {
  readonly hip: P;
  readonly knee: P;
  readonly ankle: P;
  readonly a: number;
  readonly b: number;
  readonly foot: number;
}

export interface ArmJ {
  readonly sh: P;
  readonly elbow: P;
  readonly wrist: P;
  readonly a: number;
  readonly b: number;
  /** the hand's world angle */
  readonly c: number;
  readonly grip: Grip;
  /** where the hand holds things */
  readonly fist: P;
  /** the world angle of what it holds, null for nothing */
  readonly item: number | null;
}

export interface Body {
  readonly d: Dims;
  readonly pose: Pose;
  readonly hip: P;
  readonly lean: number;
  readonly neckBase: P;
  readonly neckTurn: number;
  readonly pivot: P;
  readonly headTurn: number;
  readonly legs: readonly [LegJ, LegJ];
  readonly arms: readonly [ArmJ, ArmJ];
}

/** a point of the torso's frame (man-sized centimetres, hip joint at the origin) in the world */
export function torsoPt(b: Body, x: number, y: number): P {
  return tp(b.hip, b.lean, 1, x * b.d.s * b.d.w, y * b.d.s);
}

/** a point of the head's frame (pivot at the origin, face toward +x) in the world */
export function headPt(b: Body, x: number, y: number): P {
  return tp(b.pivot, b.headTurn, b.d.head, x, y);
}

/** the shoulder joint, torso frame */
export const SHOULDER: P = [1.5, -50];
const NECK_BASE: P = [1, -56];

/** shoulder and elbow angles that put the wrist at target; bend 1 keeps the elbow low and out */
export function reach(sh: P, target: P, U: number, F: number, bend = 1): [number, number] {
  const d = clamp(dist(sh, target), Math.abs(U - F) + 0.01, (U + F) * 0.999);
  const a0 = angleTo(sh, target);
  const cosA = (U * U + d * d - F * F) / (2 * U * d);
  const alpha = (Math.acos(clamp(cosA, -1, 1)) * 180) / Math.PI;
  const ua = a0 - bend * alpha;
  const elbow = at(sh, ua, U);
  return [ua, angleTo(elbow, target)];
}

const FOOT_SOLE: readonly P[] = [
  [-4.6, 7.4],
  [2, 7.6],
  [13, 7.6],
  [18.4, 6.6],
];

function footPoints(ankle: P, turn: number, s: number): P[] {
  return FOOT_SOLE.map((p) => tp(ankle, turn, s, p[0], p[1]));
}

/** solve a pose: where every joint is */
export function solve(pose: Pose, d: Dims): Body {
  const legsAt = (hip: P) =>
    pose.legs.map((l) => {
      const knee = at(hip, l.a, d.thigh);
      const ankle = at(knee, l.b, d.shin);
      return { hip, knee, ankle, a: l.a, b: l.b, foot: l.c };
    });
  let hip: P = [0, 0];
  if (pose.ground === 'feet' || pose.ground === 'all') {
    const legs = legsAt([0, 0]);
    let low = -Infinity;
    for (const l of legs) {
      for (const p of footPoints(l.ankle, l.foot, d.s)) low = Math.max(low, p[1]);
      if (pose.ground === 'all') {
        low = Math.max(low, l.knee[1] + 5.2 * d.s * d.w);
        low = Math.max(low, l.ankle[1] + 3.2 * d.s);
      }
    }
    hip = [0, -low - pose.lift];
  } else {
    hip = [pose.ground[0] * d.s, pose.ground[1] * d.s - pose.lift];
  }
  const legs = legsAt(hip) as unknown as [LegJ, LegJ];
  const lean = pose.lean;
  const partial: Body = {
    d,
    pose,
    hip,
    lean,
    neckBase: [0, 0],
    neckTurn: 0,
    pivot: [0, 0],
    headTurn: 0,
    legs,
    arms: [] as unknown as [ArmJ, ArmJ],
  };
  const neckBase = torsoPt(partial, NECK_BASE[0], NECK_BASE[1]);
  const neckTurn = lean + pose.neck;
  const pivot = tp(neckBase, neckTurn, d.s * (d.child ? 0.8 : 1), 1.6, -9);
  const headTurn = neckTurn + pose.head;
  const sh = torsoPt(partial, SHOULDER[0], SHOULDER[1]);
  const arms = pose.arms.map((spec, i) => {
    let a: number;
    let b: number;
    if ('to' in spec || 'world' in spec) {
      const target = 'to' in spec ? torsoPt(partial, spec.to[0], spec.to[1]) : spec.world;
      [a, b] = reach(sh, target, d.upper, d.fore, spec.bend ?? 1);
    } else {
      a = spec.a - lean;
      b = spec.b - lean;
    }
    const elbow = at(sh, a, d.upper);
    const wrist = at(elbow, b, d.fore);
    const c = spec.c === undefined ? b : spec.c - lean;
    const grip = pose.grips[i];
    const fist = at(wrist, c, (grip === 'open' || grip === 'flat' ? 7 : 5) * d.s);
    const it = pose.items[i];
    return { sh, elbow, wrist, a, b, c, grip, fist, item: it === null ? null : it - lean };
  }) as unknown as [ArmJ, ArmJ];
  return { ...partial, neckBase, neckTurn, pivot, headTurn, arms };
}

/* ------------------------------------------------------------------ cycles and poses */

// walking, from gait studies by eye: phase 0 is the near heel striking the ground
const WALK = {
  thigh: [22, 16, 6, -4, -12, -6, 14, 23],
  knee: [3, 14, 7, 3, 14, 50, 58, 22],
  foot: [-13, 0, 0, 2, 10, 26, 6, -10],
};
// the legion's step: longer, the knee lifted higher, under a load
const MARCH = {
  thigh: [26, 18, 6, -6, -15, -8, 18, 28],
  knee: [4, 18, 8, 4, 16, 56, 66, 26],
  foot: [-15, 0, 0, 3, 12, 28, 6, -12],
};
const RUN = {
  thigh: [30, 14, -10, -26, -16, 16, 44, 44],
  knee: [20, 36, 24, 46, 96, 108, 70, 32],
  foot: [-4, 0, 22, 40, 26, 8, -6, -10],
  lift: [0, 0, 2.5, 6.5, 0, 0, 2.5, 6.5],
};

/** what a figure's hands do, which decides its arms in each pose */
export type Carry =
  | 'none'
  | 'pilum'
  | 'spear'
  | 'pike'
  | 'sword'
  | 'gladius'
  | 'falx'
  | 'bow'
  | 'staff'
  | 'sceptre'
  | 'standard'
  | 'torch'
  | 'scroll'
  | 'lyre'
  | 'trident'
  | 'musket'
  | 'lamp'
  | 'pick'
  | 'cross'
  | 'vine'
  | 'oar'
  | 'lance'
  | 'fasces';

export type FarCarry = 'none' | 'shield' | 'toga' | 'bow' | 'net' | 'scroll' | 'lyre' | 'hip' | 'book';

export interface Kit {
  readonly near: Carry;
  readonly far: FarCarry;
  /** shields stand off the body by this much (big ones further) */
  readonly shieldOut?: number;
}

const leg = (a: number, kneeFlex: number, c: number): Limb => ({ a, b: a - kneeFlex, c });

function gaitLegs(t: { thigh: readonly number[]; knee: readonly number[]; foot: readonly number[] }, ph: number, amp = 1): [Limb, Limb] {
  const one = (p: number) => leg(cyc(t.thigh, p) * amp, cyc(t.knee, p) * lerp(1, amp, 0.6), cyc(t.foot, p));
  return [one(ph), one(ph + 0.5)];
}

const STAND: [Limb, Limb] = [leg(3, 2, 0), leg(-4, 1, 0)];

/** the poses a figure on foot has, with their frame counts */
export const FOOT_POSES = {
  stand: 1,
  walk: 8,
  march: 8,
  run: 8,
  fight: 4,
  raise: 1,
  point: 1,
  kneel: 1,
  fall: 4,
  lie: 1,
  sit: 1,
  cheer: 4,
} as const;

interface Base {
  lean: number;
  neck: number;
  head: number;
  legs: [Limb, Limb];
  ground: Pose['ground'];
  lift: number;
  flow: number;
}

function base(pose: string, ph: number, f: number, stance: number): Base {
  switch (pose) {
    case 'walk':
      return { lean: 3 + Math.sin(ph * Math.PI * 4) * 0.8, neck: 2, head: -4, legs: gaitLegs(WALK, ph), ground: 'feet', lift: 0, flow: 0.25 };
    case 'march':
      return { lean: 6 + Math.sin(ph * Math.PI * 4 + 0.6) * 1.4, neck: 0, head: -6, legs: gaitLegs(MARCH, ph), ground: 'feet', lift: 0, flow: 0.3 };
    case 'run':
      return { lean: 14 + Math.sin(ph * Math.PI * 4) * 1.5, neck: -4, head: -10, legs: gaitLegs(RUN, ph), ground: 'feet', lift: cyc(RUN.lift, ph), flow: 0.8 };
    case 'fight': {
      const k = [0, 0.4, 1, 0.55][f] ?? 0;
      return {
        lean: lerp(8, 18, k),
        neck: 0,
        head: -8 - k * 6,
        legs: [leg(lerp(-14, -24, k), lerp(14, 6, k), lerp(4, 14, k)), leg(lerp(22, 32, k), lerp(16, 22, k), lerp(-2, 2, k))],
        ground: 'feet',
        lift: 0,
        flow: 0.3 + k * 0.3,
      };
    }
    case 'raise':
      return { lean: -3, neck: -2, head: -6, legs: [leg(6, 3, 0), leg(-6, 1, 0)], ground: 'feet', lift: 0, flow: 0.05 };
    case 'point':
      return { lean: 4, neck: 0, head: -4, legs: [leg(12, 4, 0), leg(-8, 2, 0)], ground: 'feet', lift: 0, flow: 0.1 };
    case 'kneel':
      return { lean: 6, neck: 4, head: 2, legs: [leg(-2, 92, 62), leg(84, 82, 0)], ground: 'all', lift: 0, flow: 0 };
    case 'fall': {
      const legs: [Limb, Limb][] = [
        [leg(4, 26, 4), leg(-14, 18, 10)],
        [leg(34, 98, 30), leg(8, 70, 30)],
        [leg(110, 70, 0), leg(100, 50, -10)],
        [leg(86, 4, -80), leg(104, 34, -60)],
      ];
      const hips: P[] = [
        [0, 0],
        [0, 0],
        [-10, -24],
        [4, -11],
      ];
      return {
        lean: keyed([-14, -26, -62, -87], f),
        neck: keyed([-10, 10, 14, 4], f),
        head: keyed([-14, 8, 6, 0], f),
        legs: legs[Math.min(3, Math.max(0, Math.round(f)))],
        ground: f < 2 ? 'all' : hips[Math.min(3, Math.round(f))],
        lift: 0,
        flow: 0.2,
      };
    }
    case 'lie':
      return { lean: -87, neck: 2, head: 4, legs: [leg(86, 4, -82), leg(104, 34, -60)], ground: [4, -11], lift: 0, flow: 0 };
    case 'sit':
      return { lean: -2, neck: 2, head: -2, legs: [leg(84, 80, 0), leg(76, 82, 0)], ground: [-28, -54], lift: 0, flow: 0 };
    case 'cheer': {
      const hop = [0, 3, 5, 1][f] ?? 0;
      return { lean: -5, neck: -6, head: -10, legs: [leg(6 + hop, 4 + hop * 2, hop * 2), leg(-6, 2 + hop, hop * 2)], ground: 'feet', lift: hop, flow: 0.1 };
    }
    case 'row': {
      const lean = Math.cos(ph * Math.PI * 2) * 18 + 4;
      return { lean, neck: -lean * 0.3, head: 0, legs: [leg(76 - lean * 0.4, 70, -6), leg(70 - lean * 0.4, 74, -6)], ground: [-26, -42], lift: 0, flow: 0 };
    }
    default:
      return { lean: 1, neck: 0, head: -2, legs: [leg(STAND[0].a + stance, 2, 0), leg(STAND[1].a - stance, 1, 0)], ground: 'feet', lift: 0, flow: 0.05 };
  }
}

const HANG: ArmSpec = { a: 4, b: 12 };
// lying on his back, the arms along his sides
const LIE_NEAR: ArmSpec = { a: -1, b: 3 };
const LIE_FAR: ArmSpec = { a: 2, b: 6 };

/** a free arm swinging in a gait: the near arm swings against the near leg */
function swing(pose: string, ph: number, near: boolean): ArmSpec {
  const p = ph + (near ? 0.5 : 0);
  if (pose === 'run') {
    const a = Math.sin(p * Math.PI * 2) * 40 + 6;
    return { a, b: a + 88 };
  }
  if (pose === 'walk' || pose === 'march' || pose === 'row') {
    const a = Math.sin(p * Math.PI * 2 - Math.PI / 2) * (pose === 'march' ? 22 : 17);
    return { a, b: a + 10 + Math.max(0, a) * 0.9 };
  }
  return HANG;
}

function gaitSway(pose: string, ph: number): number {
  return pose === 'walk' || pose === 'march' || pose === 'run' ? Math.sin(ph * Math.PI * 2) : 0;
}

/**
 * a whole pose for a figure: the body's base pose for the name and the arms for what it
 * carries. ph is the cycle's phase (frame / frames), f the frame
 */
export function posed(name: string, frame: number, frames: number, kit: Kit, stance = 0): Pose {
  const ph = frames > 0 ? frame / frames : 0;
  const f = frame;
  const b = base(name, ph, f, stance);
  const g = gaitSway(name, ph);
  let near: ArmSpec = swing(name, ph, true);
  let far: ArmSpec = swing(name, ph, false);
  let grips: [Grip, Grip] = ['open', 'open'];
  let items: [number | null, number | null] = [null, null];
  const moving = name === 'walk' || name === 'march' || name === 'run';

  // the far hand first: a shield, a bow, the toga's folds
  switch (kit.far) {
    case 'shield': {
      // the shield stands off in front so the face shows over its rim
      const out = kit.shieldOut ?? 26;
      far = name === 'fight' ? { to: [out + [4, 6, 12, 8][f], -16 + [0, -2, -4, -2][f]], c: 90 } : { to: [out + g * 1.5, -11], c: 90 };
      if (name === 'run') far = { to: [out + 2, -18], c: 90 };
      grips = [grips[0], 'fist'];
      break;
    }
    case 'toga':
      far = { to: [12, -24], c: 70 };
      grips = [grips[0], 'fist'];
      break;
    case 'hip':
      far = { to: [-6, -14], c: -10 };
      break;
    case 'scroll':
    case 'book':
      far = { to: [20, -30], c: 80 };
      grips = [grips[0], 'fist'];
      items = [items[0], kit.far === 'scroll' ? 100 : 90];
      break;
    case 'lyre':
      // the lyre held out from the body, below the face
      far = { to: [24, -26], c: 140 };
      grips = [grips[0], 'fist'];
      items = [items[0], 150];
      break;
    case 'net':
      far = name === 'fight' ? { to: [[18, 8, 30, 22][f], [-30, -44, -40, -28][f]], c: 80 } : { to: [14 + g * 2, -16], c: 40 };
      grips = [grips[0], 'fist'];
      items = [items[0], 0];
      break;
    case 'bow':
      far = { to: [10 + g * 2, -14], c: 20 };
      grips = [grips[0], 'fist'];
      items = [items[0], 182];
      break;
    default:
      break;
  }

  // then the near hand, which may take the far one with it (two-handed things)
  switch (kit.near) {
    case 'pilum':
    case 'spear':
    case 'standard':
    case 'staff':
    case 'cross':
    case 'fasces': {
      grips = ['fist', grips[1]];
      if (name === 'fight' && kit.near !== 'staff' && kit.near !== 'cross' && kit.near !== 'standard' && kit.near !== 'fasces') {
        // overhand, from above the shoulder
        const to: P[] = [
          [-4, -62],
          [-16, -64],
          [34, -58],
          [14, -60],
        ];
        near = { to: to[f], c: 200, bend: -1 };
        items = [[100, 104, 98, 100][f], items[1]];
      } else if (name === 'run' && kit.near !== 'standard' && kit.near !== 'cross' && kit.near !== 'fasces') {
        near = { to: [16, -34], c: 100 };
        items = [112, items[1]];
      } else if (name === 'raise' && kit.near === 'standard') {
        near = { to: [16, -64], c: 170 };
        items = [176, items[1]];
      } else if (kit.near === 'fasces') {
        // the lictor's rods ride against the shoulder, the hand at the chest, leaning back
        const bob = moving ? Math.sin(ph * Math.PI * 2) * 1.5 : 0;
        near = { to: [3 + bob, -40], c: 120 };
        items = [203, items[1]];
      } else {
        const bob = moving ? Math.sin(ph * Math.PI * 2) * 2 : 0;
        near = { to: [(kit.far === 'shield' ? 9 : 16) + bob, kit.near === 'staff' || kit.near === 'cross' ? -30 : -22], c: 90 };
        items = [kit.near === 'staff' ? 172 : 177, items[1]];
      }
      break;
    }
    case 'pike': {
      grips = ['fist', 'fist'];
      if (name === 'fight' || name === 'run') {
        const push = name === 'fight' ? [0, -6, 10, 4][f] : 0;
        const it = name === 'run' ? 94 : 92;
        const n: P = [-6 + push, -24];
        near = { to: n, c: 90 };
        const fx = n[0] + Math.sin((it * Math.PI) / 180) * 70;
        const fy = n[1] + Math.cos((it * Math.PI) / 180) * 70;
        far = { to: [fx, fy], c: 90, bend: 1 };
        items = [it, null];
      } else {
        near = { to: [14, -28], c: 90 };
        items = [178, null];
      }
      break;
    }
    case 'gladius':
    case 'sword': {
      grips = ['fist', grips[1]];
      if (name === 'fight') {
        if (kit.near === 'gladius') {
          const to: P[] = [
            [14, -26],
            [0, -30],
            [52, -34],
            [30, -30],
          ];
          near = { to: to[f], c: 90 };
          items = [[94, 100, 90, 94][f], items[1]];
        } else {
          const to: P[] = [
            [-6, -74],
            [-16, -66],
            [36, -36],
            [22, -10],
          ];
          near = { to: to[f], c: 180, bend: -1 };
          items = [[204, 236, 118, 40][f], items[1]];
        }
      } else if (name === 'raise') {
        // high and forward, the hilt above the brow: held before the face, a short blade was lost
        // against the helmet and over the rim of a shield on the far arm (Commodus as a secutor).
        // the blade leans back over the head: straight up from there its point ran out of the top
        // of the box and the raster cut it off, and leaning forward it ran along whatever the other
        // hand raises (the ostrich's head)
        near = { a: 104, b: 158, c: 196 };
        items = [206, items[1]];
      } else if (name === 'run') {
        near = { to: [14, -30], c: 110 };
        items = [130, items[1]];
      } else {
        near = { to: [12 + g * 3, -12], c: 40 };
        items = [kit.near === 'gladius' ? 50 : 36, items[1]];
      }
      break;
    }
    case 'falx':
    case 'pick': {
      grips = ['fist', 'fist'];
      if (name === 'fight') {
        const to: P[] = [
          [-4, -76],
          [-14, -68],
          [34, -34],
          [24, -8],
        ];
        const it = [206, 238, 118, 44][f];
        near = { to: to[f], c: 180, bend: -1 };
        const back = 16;
        const fx = to[f][0] - Math.sin((it * Math.PI) / 180) * back;
        const fy = to[f][1] - Math.cos((it * Math.PI) / 180) * back;
        far = { to: [fx, fy], c: 180, bend: -1 };
        items = [it, null];
      } else {
        // on the shoulder, blade behind
        near = { to: [10, -44], c: 160 };
        items = [kit.near === 'pick' ? 212 : 200, null];
        grips = ['fist', grips[1]];
      }
      break;
    }
    case 'bow': {
      if (name === 'fight') {
        // nock, draw, loose, recover: the bow in the far hand at arm's length
        const farTo: P[] = [
          [36, -44],
          [42, -50],
          [42, -50],
          [34, -44],
        ];
        const nearTo: P[] = [
          [26, -44],
          [2, -58],
          [-10, -56],
          [14, -40],
        ];
        far = { to: farTo[f], c: 90 };
        near = { to: nearTo[f], c: 110 };
        grips = ['fist', 'fist'];
        items = [f < 2 ? 90 : null, 180];
      }
      break;
    }
    case 'sceptre':
    case 'torch':
    case 'lamp': {
      grips = ['fist', grips[1]];
      if (kit.near === 'torch') {
        near = name === 'raise' ? { to: [12, -78], c: 175 } : { to: [18, -40 - (moving ? g * 2 : 0)], c: 150 };
        items = [176, items[1]];
      } else if (kit.near === 'lamp') {
        near = { to: [30, -44], c: 100 };
        items = [0, items[1]];
      } else {
        near = name === 'raise' ? { to: [10, -72], c: 175 } : { to: [16, -30], c: 120 };
        items = [name === 'raise' ? 178 : 168, items[1]];
      }
      break;
    }
    case 'scroll':
      grips = ['fist', grips[1]];
      near = name === 'raise' ? { to: [22, -64], c: 140 } : { to: [18, -28], c: 100 };
      items = [118, items[1]];
      break;
    case 'lyre':
      grips = ['open', grips[1]];
      near = { to: [20 + (name === 'fight' ? f * 2 : g * 2), -36], c: 60 };
      break;
    case 'trident': {
      grips = ['fist', grips[1]];
      if (name === 'fight') {
        const to: P[] = [
          [18, -30],
          [4, -32],
          [48, -40],
          [30, -34],
        ];
        near = { to: to[f], c: 90 };
        items = [[96, 98, 92, 94][f], items[1]];
      } else {
        near = { to: [14, -24], c: 90 };
        items = [174, items[1]];
      }
      break;
    }
    case 'musket': {
      grips = ['fist', 'fist'];
      if (name === 'fight') {
        // aim, fire, the kick, lowered to load
        const n: P[] = [
          [6, -58],
          [4, -59],
          [-2, -60],
          [10, -32],
        ];
        const it = [92, 92, 86, 150][f];
        near = { to: n[f], c: 100 };
        const fx = n[f][0] + Math.sin((it * Math.PI) / 180) * 42;
        const fy = n[f][1] + Math.cos((it * Math.PI) / 180) * 42;
        far = { to: [fx, fy], c: 90 };
        items = [it, null];
      } else {
        near = { to: [12, -20], c: 90 };
        items = [176, null];
        grips = ['fist', grips[1]];
      }
      break;
    }
    case 'oar': {
      // both hands on the loom, pulled to the chest and pushed away
      const k = Math.cos(ph * Math.PI * 2);
      const to: P = [22 + k * 16, -30 - (1 - k) * 2];
      near = { to, c: 90 };
      far = { to: [to[0] + 6, to[1] + 1], c: 90 };
      grips = ['fist', 'fist'];
      items = [52 + k * 10 + (name === 'row' ? 0 : 8), null];
      break;
    }
    case 'vine':
      grips = ['fist', grips[1]];
      near = name === 'fight' ? { to: [[10, -12, 40, 26][f], [-50, -66, -40, -30][f]], c: 150, bend: -1 } : { to: [14, -22], c: 90 };
      items = [name === 'fight' ? [150, 200, 100, 70][f] : 160, items[1]];
      break;
    default:
      break;
  }

  // the poses that take the arms whatever is held
  if (name === 'raise' && kit.near === 'none') {
    // the orator's arm, forward and up, as Augustus raises his at Prima Porta
    near = { a: 116, b: 134, c: 146 };
  }
  if (name === 'point') {
    near = { to: [56, -60], c: 92 };
    grips = ['point', grips[1]];
    items = [null, items[1]];
  }
  if (name === 'cheer') {
    const w = [0, 1, 0, -1][f] ?? 0;
    near = { a: 156 + w * 10, b: 172 + w * 14, c: 175 };
    if (kit.far === 'none' || kit.far === 'hip') far = { a: 146 - w * 8, b: 162 - w * 12, c: 170 };
    grips = ['open', kit.far === 'none' || kit.far === 'hip' ? 'open' : grips[1]];
    items = [null, items[1]];
  }
  if (name === 'kneel') {
    near = kit.near === 'none' ? { to: [24, -24], c: 120 } : near;
    if (kit.far === 'none' || kit.far === 'hip') far = { to: [26, -30], c: 130 };
  }
  if (name === 'fall') {
    // the last frame lands as lie lies, so the cut from fall to lie doesn't move an arm
    const flail: ArmSpec[] = [
      { a: 130, b: 160 },
      { a: 110, b: 150 },
      { a: -40, b: -10 },
      LIE_NEAR,
    ];
    const i = Math.min(3, Math.round(f));
    near = flail[i];
    far = i === 3 ? LIE_FAR : { a: [60, 40, 10][i], b: [90, 60, 40][i] };
    grips = ['open', 'open'];
    items = [null, null];
  }
  if (name === 'lie') {
    // arms are given as if he stood, turning with the torso, so about nought lays them along his
    // sides toward his feet. the far arm thrown straight up read as a wave over the dead, and the
    // near one sank under the ground line
    near = LIE_NEAR;
    far = LIE_FAR;
    grips = ['open', 'open'];
    items = [null, null];
  }
  if (name === 'sit') {
    if (kit.near === 'none') near = { to: [30, -12], c: 100 };
    if (kit.far === 'none' || kit.far === 'hip') far = { to: [28, -10], c: 100 };
  }

  return {
    lean: b.lean,
    neck: b.neck,
    head: b.head,
    legs: b.legs,
    arms: [near, far],
    grips,
    items,
    ground: b.ground,
    lift: b.lift,
    flow: b.flow,
    phase: ph,
  };
}
