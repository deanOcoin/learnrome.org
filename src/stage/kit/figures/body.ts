import type { Pen, Role } from '../types';
import { at, circle, curve, hull, limb, mix, oval, place, poly, ring, seg, smooth, strip, tp, type Bone, type P, type Q } from './geom';
import { headPt, torsoPt, type ArmJ, type Body, type Build, type Kit, type LegJ } from './puppet';

/**
 * the body and what it wears, part by part, by role. the far limbs are drawn first and veiled
 * a little darker (their clothes in the second cloth role) so a figure reads in depth in the
 * colour paints; the near limbs and the torso carry a faint edge line, which a vase painter
 * would have scratched in.
 */

export type Hair = 'short' | 'curls' | 'long' | 'bald' | 'knot' | 'bun' | 'wig' | 'tonsure' | 'none';
export type Beard = 'none' | 'stubble' | 'short' | 'full' | 'long' | 'moustache' | 'square';
export type Head =
  | 'none'
  | 'montefortino'
  | 'gallic'
  | 'ridge'
  | 'corinthian'
  | 'attic'
  | 'phrygian'
  | 'boeotian'
  | 'murmillo'
  | 'secutor'
  | 'pileus'
  | 'hood'
  | 'kidaris'
  | 'fur'
  | 'bork'
  | 'cowl'
  | 'veil'
  | 'conical'
  | 'lion';
export type Crown = 'none' | 'laurel' | 'diadem' | 'radiate' | 'crown' | 'hathor' | 'uraeus' | 'infula';
export type Crest = 'none' | 'plume' | 'transverse' | 'tall' | 'two' | 'feathers' | 'fin' | 'knob';
export type Top = 'tunic' | 'bare' | 'robe' | 'kilt' | 'exomis' | 'tribon' | 'kaftan' | 'coat' | 'dress';
export type Armour = 'none' | 'segmentata' | 'mail' | 'scale' | 'muscle' | 'linen';
export type Shield = 'none' | 'scutum' | 'scutum-oval' | 'oval' | 'round' | 'pelte' | 'small' | 'flat-oval' | 'wicker';
export type Emblem = 'none' | 'wings' | 'chi-rho' | 'gorgon' | 'star' | 'rings' | 'crescent' | 'scorpion' | 'spiral';
export type Drape = 'none' | 'toga' | 'palla' | 'loros' | 'pallium' | 'chlamys' | 'collar';
export type Standard = 'eagle' | 'signum' | 'vexillum' | 'draco' | 'labarum';

export interface Look {
  readonly build: Build;
  readonly skinPig?: string;
  readonly nose: 'straight' | 'hooked' | 'snub';
  readonly old: boolean;
  readonly hair: Hair;
  readonly hairRole: Role;
  readonly beard: Beard;
  readonly head: Head;
  readonly headRole: Role;
  readonly crest: Crest;
  readonly crestRole: Role;
  readonly crown: Crown;
  /** the cross on top of the closed crown: Byzantine, so left off for an empress of Rome */
  readonly crownCross?: boolean;
  /** how the helmet sits, degrees */
  readonly tilt: number;
  readonly top: Top;
  readonly topRole: Role;
  /** the hem: 0.5 mid-thigh, 1 the knee, 1.6 mid-calf, 2 the ankle */
  readonly hem: number;
  /** 0 none, 1 short, 2 long */
  readonly sleeves: 0 | 1 | 2;
  readonly trousers?: Role;
  readonly armour: Armour;
  readonly armourRole: Role;
  readonly pteruges?: Role;
  readonly belt?: 'cingulum' | 'sash' | 'rope' | 'plain';
  readonly beltRole: Role;
  readonly cloak?: { readonly kind: 'back' | 'cape' | 'chlamys'; readonly role: Role; readonly len: number };
  readonly drape: Drape;
  readonly drapeRole: Role;
  readonly stripe?: Role;
  readonly greaves?: Role;
  readonly feet: 'sandal' | 'boot' | 'bare' | 'shoe';
  readonly feetRole: Role;
  readonly manica?: 'near' | 'far';
  readonly shield: Shield;
  readonly shieldRole: Role;
  readonly shieldPig?: string;
  readonly emblem: Emblem;
  readonly kit: Kit;
  readonly standard: Standard;
  readonly scabbard?: 'right' | 'left';
  readonly extras: readonly string[];
  readonly seat: 'stool' | 'curule' | 'throne' | 'none';
  /** drawn without fine lines, for big crowds */
  readonly cheap?: boolean;
}

interface C {
  readonly pen: Pen;
  readonly b: Body;
  readonly L: Look;
  /** one pixel, in centimetres: thin things never get thinner than this */
  readonly px: number;
}

const LW = 1;

function colourMode(c: C): boolean {
  return c.pen.paint.mode === 'flat' || c.pen.paint.mode === 'painted';
}

/** a filled part; the far side veiled darker in the colour paints; an edge line on near parts */
function fill(c: C, path: Path2D, role: Role, o: { far?: boolean; edge?: number; pig?: string; alpha?: number } = {}): void {
  const pig = role === 'skin' ? c.L.skinPig : o.pig;
  c.pen.part(path, role, pig ? { pigment: pig, alpha: o.alpha } : o.alpha !== undefined ? { alpha: o.alpha } : undefined);
  if (o.far && colourMode(c)) c.pen.part(path, 'dark', { alpha: 0.22 });
  if (o.edge && c.pen.paint.mode !== 'line') c.pen.line(path, { w: LW, alpha: o.edge });
}

function detail(c: C, path: Path2D, alpha = 0.7, w = LW): void {
  // a crowd's people go without the fine lines: they are never seen close
  if (c.L.cheap) return;
  c.pen.line(path, { w, alpha });
}

/** a width never thinner than n pixels */
function thick(c: C, cm: number, n = 1.1): number {
  return Math.max(cm, c.px * n);
}

/* ------------------------------------------------------------------ the body */

function legBones(c: C, l: LegJ, plus = 0, upTo = 1): Bone[] {
  const w = c.b.d.s * c.b.d.w;
  const wf = c.b.d.woman ? 1.04 : 1;
  const pts: [number, P, number, number][] = [
    [0, l.hip, 8.6 * wf, 9.6 * wf],
    [0.3, mix(l.hip, l.knee, 0.3), 8 * wf, 7.6],
    [0.68, mix(l.hip, l.knee, 0.68), 6.3, 5.9],
    [1, l.knee, 5.2, 5],
    [1.14, mix(l.knee, l.ankle, 0.14), 5, 5.6],
    [1.36, mix(l.knee, l.ankle, 0.36), 4.5, 6.4],
    [1.68, mix(l.knee, l.ankle, 0.68), 3.7, 4.2],
    [2, l.ankle, 3, 3],
  ];
  return pts.filter((p) => p[0] <= upTo * 2 + 0.001).map((p) => [p[1][0], p[1][1], p[2] * w + plus, p[3] * w + plus]);
}

const FOOT: readonly Q[] = [
  [-2.6, -2.2],
  [-4.6, 2.2],
  [-5.4, 5.6],
  [-4.4, 7.5],
  [3, 7.7],
  [13, 7.7],
  [18.2, 7.2],
  [18.8, 5.4],
  [14, 3.6],
  [7, 0.6],
  [3, -2.4],
];

function foot(c: C, l: LegJ, far: boolean): void {
  const s = c.b.d.s;
  const pts = place(FOOT, l.ankle, l.foot, s);
  const path = smooth(pts);
  const L = c.L;
  if (L.feet === 'bare') {
    fill(c, path, 'skin', { far, edge: far ? 0 : 0.4 });
    return;
  }
  if (L.feet === 'sandal') {
    fill(c, path, 'skin', { far, edge: far ? 0 : 0.4 });
    const sole = smooth(place([[-5.4, 6.4], [18.8, 6.2], [18.6, 8.3, 1], [-5, 8.4, 1]], l.ankle, l.foot, s));
    fill(c, sole, L.feetRole, { far });
    const straps = new Path2D();
    for (const [a, b2] of [
      [[2.6, -1.6], [5, 7]],
      [[8, 1.4], [9.4, 7.4]],
      [[12.6, 3.4], [13.4, 7.4]],
      [[-3.4, 0.6], [3.6, -0.8]],
      [[-2.8, -2.6], [3, -3]],
    ] as const) {
      seg(tp(l.ankle, l.foot, s, a[0], a[1]), tp(l.ankle, l.foot, s, b2[0], b2[1]), straps);
    }
    c.pen.line(straps, { w: 1.4, alpha: 0.85 });
    return;
  }
  fill(c, path, L.feetRole, { far, edge: far ? 0 : 0.4 });
  if (L.feet === 'boot') {
    const shaft = limb(
      [
        [...mix(l.knee, l.ankle, 0.5), 4.4 * s, 5.6 * s],
        [...l.ankle, 3.8 * s, 3.8 * s],
      ] as unknown as Bone[],
      undefined,
      0.3,
      0.1,
    );
    fill(c, shaft, L.feetRole, { far });
  }
}

function legPart(c: C, l: LegJ, far: boolean): void {
  const L = c.L;
  if (L.trousers) {
    const p = limb(legBones(c, l, 1.4));
    fill(c, p, far ? 'cloth2' : L.trousers, { far, edge: far ? 0 : 0.45 });
    // the folds of loose trousers
    const fold = new Path2D();
    curve([mix(l.hip, l.knee, 0.45), mix(l.knee, l.ankle, 0.1), mix(l.knee, l.ankle, 0.5)], fold);
    detail(c, fold, 0.35);
  } else {
    const p = limb(legBones(c, l));
    fill(c, p, 'skin', { far, edge: far ? 0 : 0.4 });
    if (!far) {
      // the knee
      const k = tp(l.knee, -l.b, c.b.d.s, 3, -1);
      detail(c, curve([tp(k, 0, 1, 0, -2), k, tp(k, 0, 1, -1, 2)]), 0.3);
    }
  }
  if (L.greaves) {
    const g = limb(
      [
        [...mix(l.knee, l.ankle, -0.06), 5.6 * c.b.d.s, 3 * c.b.d.s],
        [...mix(l.knee, l.ankle, 0.4), 5.2 * c.b.d.s, 5.6 * c.b.d.s],
        [...mix(l.knee, l.ankle, 0.9), 3.8 * c.b.d.s, 3.6 * c.b.d.s],
      ] as unknown as Bone[],
      undefined,
      0.4,
      0.4,
    );
    fill(c, g, L.greaves, { far, edge: far ? 0 : 0.5 });
  }
  foot(c, l, far);
}

function armBones(c: C, a: ArmJ, plus = 0): Bone[] {
  const w = c.b.d.s * c.b.d.w * (c.b.d.woman ? 0.86 : 1);
  return [
    [...a.sh, 5.3 * w + plus, 5.8 * w + plus],
    [...mix(a.sh, a.elbow, 0.25), 5.2 * w + plus, 5 * w + plus],
    [...mix(a.sh, a.elbow, 0.58), 4.5 * w + plus, 4.1 * w + plus],
    [...a.elbow, 3.6 * w + plus, 3.5 * w + plus],
    [...mix(a.elbow, a.wrist, 0.28), 4 * w + plus, 3.8 * w + plus],
    [...mix(a.elbow, a.wrist, 0.62), 3.3 * w + plus, 3.1 * w + plus],
    [...a.wrist, 2.5 * w + plus, 2.5 * w + plus],
  ] as unknown as Bone[];
}

const HAND_OPEN: readonly Q[] = [
  [2.4, -0.6],
  [3.4, 3],
  [5.2, 6.4],
  [4.6, 8.6],
  [3.2, 7.6],
  [2.6, 11],
  [1.6, 15.8],
  [-0.2, 17.2],
  [-1.8, 16],
  [-2.8, 11],
  [-3, 5],
  [-2.6, -0.6],
];
const HAND_FIST: readonly Q[] = [
  [-2.6, -0.6],
  [-3.6, 3.6],
  [-3.4, 8.4],
  [-1.2, 10.6],
  [2.4, 10.4],
  [4.4, 7.6],
  [4.4, 4],
  [2.6, -0.6],
];

function hand(c: C, a: ArmJ, far: boolean): void {
  const s = c.b.d.s * (c.b.d.woman ? 0.9 : 1);
  const pts = a.grip === 'fist' || a.grip === 'point' ? HAND_FIST : HAND_OPEN;
  const p = smooth(place(pts, a.wrist, -a.c, s));
  if (a.grip === 'point') {
    strip([tp(a.wrist, -a.c, s, 3.2, 7), tp(a.wrist, -a.c, s, 3.6, 16.4)], [2.4 * s, 1.8 * s], p);
  }
  fill(c, p, 'skin', { far, edge: far ? 0 : 0.35 });
}

function armPart(c: C, a: ArmJ, far: boolean): void {
  const L = c.L;
  const bones = armBones(c, a);
  const sleeveRole: Role = far ? 'cloth2' : L.topRole;
  const p = limb(bones);
  const longSleeve = L.sleeves === 2 || L.manica === (far ? 'far' : 'near');
  fill(c, p, longSleeve ? (L.manica === (far ? 'far' : 'near') ? 'metal' : sleeveRole) : 'skin', { far, edge: far ? 0 : 0.4 });
  if (L.manica === (far ? 'far' : 'near')) {
    const bands = new Path2D();
    for (let i = 1; i < 9; i++) {
      const q = i < 5 ? mix(a.sh, a.elbow, i / 5) : mix(a.elbow, a.wrist, (i - 4) / 5);
      const ang = i < 5 ? a.a : a.b;
      seg(tp(q, -ang, 1, -5 * c.b.d.s, 0), tp(q, -ang, 1, 5 * c.b.d.s, 0), bands);
    }
    detail(c, bands, 0.6);
  }
  if (L.sleeves === 1 && L.top !== 'bare' && L.top !== 'kilt' && !(L.top === 'exomis' && !far)) {
    const sl = limb(bones.slice(0, 3).map((q) => [q[0], q[1], q[2] + 1.3, q[3] + 1.3] as Bone), undefined, 0.2, 0.6);
    fill(c, sl, sleeveRole, { far, edge: far ? 0 : 0.45 });
  }
  if (L.armour === 'segmentata' || L.armour === 'mail' || L.armour === 'scale' || L.armour === 'muscle' || L.armour === 'linen') {
    const cap = limb(bones.slice(0, L.armour === 'segmentata' ? 3 : 2).map((q) => [q[0], q[1], q[2] + 1.8, q[3] + 1.8] as Bone), undefined, 0.15, 0.7);
    if (L.armour === 'muscle' || L.armour === 'linen') {
      // pteruges on the shoulder
      const pt = new Path2D();
      const top = mix(a.sh, a.elbow, 0.05);
      for (let i = -2; i <= 2; i++) {
        const q = tp(top, -a.a, 1, i * 2.2 * c.b.d.s, 0);
        strip([q, at(q, a.a, 14 * c.b.d.s)], [2.4 * c.b.d.s, 2.2 * c.b.d.s], pt, false);
      }
      fill(c, pt, L.pteruges ?? 'leather', { far, edge: far ? 0 : 0.5 });
    } else {
      fill(c, cap, far ? 'metal' : L.armourRole, { far, edge: far ? 0 : 0.5 });
      if (L.armour === 'segmentata') {
        const bands = new Path2D();
        for (let i = 1; i < 4; i++) {
          const q = mix(a.sh, a.elbow, i * 0.15);
          seg(tp(q, -a.a, 1, -7.6 * c.b.d.s, 0), tp(q, -a.a, 1, 7.6 * c.b.d.s, 0), bands);
        }
        detail(c, bands, 0.55);
      }
    }
  }
  hand(c, a, far);
}

/* ------------------------------------------------------------------ the torso */

const TORSO_MAN: readonly Q[] = [
  [7, 6],
  [9.5, -4],
  [10.5, -15],
  [10, -25],
  [12, -35],
  [12.8, -42],
  [11, -48.5],
  [7.5, -53],
  [4.5, -55.5],
  [-3.5, -58],
  [-8.5, -53],
  [-10.5, -45],
  [-9.2, -35],
  [-7.4, -25],
  [-9.2, -14],
  [-11.8, -3],
  [-10.4, 5.5],
  [-3, 9],
];
const TORSO_WOMAN: readonly Q[] = [
  [7, 6],
  [9, -4],
  [9.6, -14],
  [8.4, -24],
  [9.8, -31],
  [13.4, -36],
  [12.4, -41],
  [9.4, -46],
  [6, -52],
  [4, -55],
  [-3.5, -57],
  [-8, -52],
  [-9.5, -44],
  [-8.4, -34],
  [-6.5, -24],
  [-9.6, -13],
  [-12.6, -3],
  [-11, 6],
  [-3, 9],
];

function torsoPts(c: C, plus = 0): Q[] {
  const base = c.b.d.woman ? TORSO_WOMAN : TORSO_MAN;
  const belly = c.b.d.belly;
  return base.map((q, i) => {
    let x = q[0];
    if (!c.b.d.woman && (i === 2 || i === 3)) x += belly * (i === 2 ? 4 : 2.6);
    const grow = plus / (c.b.d.s * c.b.d.w);
    const sx = x === 0 ? 0 : Math.sign(x) * grow;
    return torsoPt(c.b, x + sx, q[1] - (q[1] < -50 ? grow * 0.6 : 0));
  });
}

function torso(c: C): void {
  const p = smooth(torsoPts(c));
  fill(c, p, 'skin', { edge: 0.35 });
  if (c.L.top === 'bare' && c.L.armour === 'none') {
    // chest and belly, as a sculptor marks them
    const m = new Path2D();
    curve([torsoPt(c.b, 12.4, -38), torsoPt(c.b, 8, -34), torsoPt(c.b, 3, -36)], m);
    curve([torsoPt(c.b, 9.6, -22), torsoPt(c.b, 8.4, -17)], m);
    detail(c, m, 0.35);
  }
  // the neck
  const nb = torsoPt(c.b, 1, -54);
  const s = c.b.d.s * c.b.d.w;
  const neck = limb([
    [nb[0], nb[1], 5.4 * s, 6 * s],
    [c.b.pivot[0], c.b.pivot[1], 4.6 * s, 5.4 * s],
  ]);
  fill(c, neck, 'skin');
}

/** the lower body's sample points for robes: hips and legs down to the hem */
function skirtPts(c: C, hem: number, flare: number): P[] {
  const out: P[] = [];
  const s = c.b.d.s;
  for (const q of [
    [9, -20],
    [-9, -16],
    [-12, -3],
    [8, 2],
    [-10.4, 5],
  ] as const)
    out.push(torsoPt(c.b, q[0], q[1]));
  for (const l of c.b.legs) {
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * hem;
      if (t > 2) break;
      const p = t <= 1 ? mix(l.hip, l.knee, t) : mix(l.knee, l.ankle, t - 1);
      const r = (t <= 1 ? 8.4 - t * 3.2 : 5.2 - (t - 1) * 2.2) * s * c.b.d.w + flare * (t / Math.max(1, hem));
      // a long robe hangs: a leg kicked out behind (a run) pulls it only so far, not into a sail
      const q: P = hem >= 1.5 && t > 1 ? [Math.max(c.b.hip[0] - 30 * s, Math.min(c.b.hip[0] + 44 * s, p[0])), p[1]] : p;
      out.push(...ring(q, r, 10));
    }
  }
  return out;
}

/** the part of a hull above a level; robes stop at their hem */
function cut(pts: P[], maxY: number): P[] {
  return pts.map((p) => [p[0], Math.min(p[1], maxY)] as P);
}

function hemLevel(c: C, hem: number): number {
  // the hem's height: the lower of the legs at that point, or the floor for a robe
  let y = -Infinity;
  for (const l of c.b.legs) {
    const t = hem;
    const p = t <= 1 ? mix(l.hip, l.knee, t) : mix(l.knee, l.ankle, Math.min(1, t - 1));
    y = Math.max(y, p[1]);
  }
  return y;
}

function garment(c: C): void {
  const L = c.L;
  if (L.top === 'bare' && !L.trousers) return;
  const role = L.topRole;
  const long = L.hem >= 1.5;
  const flare = long ? 7 : 3;
  const pts = skirtPts(c, L.hem, flare);
  let lowY = hemLevel(c, L.hem) + (long ? 0 : 2);
  // a robe falls straight down when the figure stands
  const ground = Math.max(...c.b.legs.map((l) => l.ankle[1]));
  if (long) lowY = Math.min(ground + 2, lowY + 6);
  if (L.top === 'bare') {
    // trousers only: a short band at the hips
    const band = smooth(hull(cut(skirtPts(c, 0.25, 1), hemLevel(c, 0.25))));
    fill(c, band, L.trousers ?? 'cloth2', { edge: 0.4 });
    return;
  }
  const skirt = smooth(hull(cut(pts, lowY)));
  const top = smooth(torsoPts(c, 1.4));
  if (L.top === 'kilt') {
    fill(c, skirt, 'pale', { edge: 0.45 });
    const pleat = new Path2D();
    for (let i = 0; i < 4; i++) seg(torsoPt(c.b, -6 + i * 4, -8), mix(c.b.legs[0].hip, c.b.legs[0].knee, 0.55 + i * 0.02), pleat);
    detail(c, pleat, 0.4);
    return;
  }
  fill(c, skirt, role, { edge: 0.4 });
  if (L.top === 'exomis') {
    // fastened on the far shoulder: the near breast bare
    const cutTop = smooth(
      [
        torsoPt(c.b, 12, -22),
        torsoPt(c.b, 14, -36),
        torsoPt(c.b, 8, -49),
        torsoPt(c.b, -4, -59),
        torsoPt(c.b, -11, -50),
        torsoPt(c.b, -10.6, -30),
        torsoPt(c.b, -12.6, -10),
      ].map((p) => p as Q),
    );
    fill(c, cutTop, role, { edge: 0.4 });
  } else {
    fill(c, top, role, { edge: 0.4 });
  }
  // folds from the belt to the hem
  const folds = new Path2D();
  const nl = c.b.legs[0];
  for (let i = 0; i < 3; i++) {
    const from = torsoPt(c.b, 6 - i * 6, -12);
    const to = long ? [lerpX(nl.ankle[0], c.b.legs[1].ankle[0], 0.2 + i * 0.3) + 2, lowY - 3] as P : mix(nl.hip, nl.knee, Math.min(0.95, L.hem) - 0.05 + i * 0.01);
    curve([from, mix(from, to, 0.5), to], folds);
  }
  detail(c, folds, 0.32);
  if (L.stripe) {
    // the clavus, a band from shoulder to hem
    const cl = strip([torsoPt(c.b, 5, -55), torsoPt(c.b, 6.5, -30), torsoPt(c.b, 5, -10)], [2.4, 2.4, 2.4]);
    fill(c, cl, L.stripe);
  }
  if (L.top === 'tribon') {
    // the philosopher's cloak: frayed at the hem
    const fray = new Path2D();
    const xs = hull(cut(pts, lowY)).filter((p) => p[1] >= lowY - 0.5);
    if (xs.length > 1) {
      const x0 = Math.min(...xs.map((p) => p[0]));
      const x1 = Math.max(...xs.map((p) => p[0]));
      for (let x = x0; x < x1; x += 4) {
        seg([x, lowY], [x + 1.5, lowY + 4], fray);
      }
    }
    detail(c, fray, 0.8, 1.6);
  }
}

function lerpX(a: number, b2: number, t: number): number {
  return a + (b2 - a) * t;
}

/** body armour over the tunic */
function armour(c: C): void {
  const L = c.L;
  if (L.armour === 'none') return;
  const T = (x: number, y: number) => torsoPt(c.b, x, y);
  const role = L.armourRole;
  if (L.armour === 'segmentata') {
    const p = smooth([T(12.6, -15), T(13.4, -27), T(14.8, -38), T(15, -45), T(13, -51.4), T(9.4, -56), T(5, -58), T(-5.6, -60), T(-10.8, -55), T(-12.8, -46), T(-11.4, -35), T(-10, -25), T(-10.6, -15)]);
    fill(c, p, role, { edge: 0.6 });
    const bands = new Path2D();
    for (const y of [-19.5, -24.5, -29.5, -34.5, -39.5]) curve([T(-11, y + 0.6), T(1, y - 0.8), T(14, y + 0.4)], bands);
    curve([T(9, -56), T(4, -49), T(-4, -46), T(-10, -48)], bands);
    detail(c, bands, 0.7);
  } else if (L.armour === 'mail' || L.armour === 'scale') {
    const hem: Q[] = [];
    for (let i = 0; i <= 6; i++) hem.push(T(12 - i * 4, -1 + (i % 2) * 1.5 + Math.abs(i - 3) * -0.3));
    const p = smooth([T(12.6, -16), T(13.4, -28), T(14.6, -38), T(14.6, -45), T(12.6, -51.4), T(9, -56), T(5, -58), T(-5.4, -60), T(-10.6, -55), T(-12.6, -46), T(-11.2, -35), T(-10.6, -24), T(-12.6, -10), ...hem.reverse()]);
    fill(c, p, role, { edge: 0.6 });
    const tex = new Path2D();
    for (let y = -50; y < -2; y += 4.4) {
      for (let x = -10; x < 13; x += 4.4) {
        const q = T(x + ((y / 4.4) % 2 ? 2.2 : 0), y);
        if (L.armour === 'scale') curve([[q[0] - 1.8, q[1] - 1], [q[0], q[1] + 1.6], [q[0] + 1.8, q[1] - 1]], tex);
        else seg([q[0] - 1, q[1]], [q[0] + 1, q[1]], tex);
      }
    }
    detail(c, tex, 0.32, 0.7);
    // the doubled shoulders
    const sh = smooth([T(11, -52), T(6, -58), T(-6, -60.6), T(-12, -54), T(-11, -46.5), T(-2, -46), T(8, -45.5)]);
    fill(c, sh, role, { edge: 0.6 });
  } else {
    // a cuirass shaped like the body under it, bronze or linen
    const p = smooth([T(11.6, -6), T(12.4, -16), T(12.2, -26), T(14, -36), T(14.6, -43), T(12.8, -50), T(9, -55.6), T(5, -57.6), T(-5.4, -59.8), T(-10.6, -54.6), T(-12.4, -45), T(-10.8, -34), T(-9.4, -24), T(-11.4, -12), T(-12.4, -6)]);
    if (L.pteruges || L.armour === 'linen') {
      const pt = new Path2D();
      for (let i = 0; i < 7; i++) {
        const x = -11 + i * 3.8;
        const top = T(x, -6);
        strip([top, T(x - 0.6, 10 + (i % 2) * 2)], [3.4, 3.2], pt, false);
      }
      fill(c, pt, L.pteruges ?? 'pale', { edge: 0.55 });
    }
    fill(c, p, role, { edge: 0.6 });
    const m = new Path2D();
    if (L.armour === 'muscle') {
      curve([T(14, -38), T(9, -34.4), T(3, -36)], m);
      curve([T(11.6, -27), T(9, -24.4)], m);
      curve([T(11.2, -18), T(8.6, -16)], m);
      seg(T(10, -32), T(10.6, -10), m);
    } else {
      seg(T(-11, -45), T(13.8, -43), m);
      seg(T(-11.6, -18), T(12.4, -18), m);
    }
    detail(c, m, 0.55);
  }
  if (c.L.extras.includes('phalerae')) {
    const ph = new Path2D();
    for (const [x, y] of [
      [9, -44],
      [5, -40],
      [10, -36],
      [6, -31],
      [10.5, -27],
    ] as const)
      circle(...T(x + 3, y), 2.2 * c.b.d.s, ph);
    fill(c, ph, 'gold', { edge: 0.6 });
  }
}

function belt(c: C): void {
  const L = c.L;
  if (!L.belt) return;
  const T = (x: number, y: number) => torsoPt(c.b, x, y);
  const y = L.armour === 'segmentata' ? -15 : -16;
  const w = L.belt === 'rope' ? 1.6 : L.belt === 'sash' ? 4.4 : 3.2;
  const p = strip([T(-11.6, y + 1), T(0, y), T(12.6, y - 0.6)], [w, w, w], undefined, false);
  fill(c, p, L.beltRole, { edge: 0.6 });
  if (L.belt === 'cingulum') {
    // the apron of studded straps
    const ap = new Path2D();
    for (let i = 0; i < 4; i++) {
      const top = T(6 + i * 1.6, y + 1.5);
      strip([top, [top[0] + 1 + i * 0.4, top[1] + 22 * c.b.d.s]], [1.8, 1.6], ap, false);
    }
    fill(c, ap, 'leather', { edge: 0.4 });
    const studs = new Path2D();
    for (let i = 0; i < 4; i++) for (let k = 1; k < 5; k++) circle(...T(6.6 + i * 1.6 + k * 0.2, y + 1.5 + k * 5), 0.7, studs);
    fill(c, studs, 'metal');
  }
  if (L.belt === 'sash') {
    const tail = strip([T(10, y + 1), T(13, y + 14), T(12, y + 26)], [3, 2.6, 2]);
    fill(c, tail, L.beltRole, { edge: 0.4 });
  }
}

/** the scabbard at the hip: the gladius on the right, as the legion wore it */
function scabbard(c: C): void {
  const L = c.L;
  if (!L.scabbard) return;
  const top = torsoPt(c.b, L.scabbard === 'right' ? 3 : -4, -12);
  const a = -10 - c.b.lean * 0.5;
  const s = c.b.d.s;
  const end = at(top, a, 50 * s);
  const p = strip([top, mix(top, end, 0.5), end], [6 * s, 5.4 * s, 3.4 * s]);
  fill(c, p, 'leather', { edge: 0.6, far: L.scabbard === 'left' });
  const fit = new Path2D();
  for (const t of [0.12, 0.45, 0.96]) {
    const q = mix(top, end, t);
    strip([at(q, a + 90, 3.2 * s), at(q, a - 90, 3.2 * s)], [1.6 * s, 1.6 * s], fit, false);
  }
  fill(c, fit, 'gold');
  // the hilt above it
  const hilt = strip([at(top, a + 180, 1), at(top, a + 180, 11 * s)], [3 * s, 2.6 * s]);
  circle(...at(top, a + 180, 12 * s), 2.2 * s, hilt);
  fill(c, hilt, 'wood', { edge: 0.6 });
}

/** a cloak from the shoulders: behind the body, its edge trailing in the wind of the motion */
function cloakBack(c: C): void {
  const L = c.L;
  if (!L.cloak) return;
  const b = c.b;
  const s = b.d.s;
  const flow = b.pose.flow;
  const ph = b.pose.phase * Math.PI * 2;
  const top = torsoPt(b, -2, -58);
  const shoulderF = torsoPt(b, 6, -55);
  const back = torsoPt(b, -13, -48);
  const groundY = Math.max(...b.legs.map((l) => l.ankle[1])) + 6 * s;
  const len = L.cloak.kind === 'cape' ? 60 * s : L.cloak.kind === 'chlamys' ? 72 * s : groundY - top[1] - L.cloak.len * s;
  const hemY = top[1] + len;
  const trail = flow * 46 * s;
  const wave = Math.sin(ph * 2) * 4 * s * (0.3 + flow);
  const lift = flow * flow * 26 * s;
  const pts: Q[] = [
    shoulderF,
    top,
    back,
    [back[0] - 4 * s - trail * 0.35, mix(back, [0, hemY], 0.45)[1] - lift * 0.3],
    [back[0] - 7 * s - trail + wave, hemY - lift],
    [back[0] + 6 * s - trail * 0.7 + wave * 0.6, hemY + 3 * s - lift * 0.8],
    [b.hip[0] + 4 * s - trail * 0.3, hemY - lift * 0.2],
    [b.hip[0] + 6 * s, mix(shoulderF, [0, hemY], 0.5)[1]],
  ];
  const p = smooth(pts);
  fill(c, p, L.cloak.role, { far: true, edge: 0 });
  const folds = new Path2D();
  for (let i = 0; i < 3; i++) curve([mix(top, back, 0.3 + i * 0.25), [back[0] - 3 * s - trail * (0.4 + i * 0.2) + wave * 0.5, hemY - lift - 2]], folds);
  detail(c, folds, 0.35);
}

/** the cloak over the near shoulder, pinned with a brooch */
function cloakFront(c: C): void {
  const L = c.L;
  if (!L.cloak) return;
  const b = c.b;
  const s = b.d.s;
  const p = smooth([torsoPt(b, 9, -54), torsoPt(b, 2, -60), torsoPt(b, -9, -57), torsoPt(b, -12, -46), torsoPt(b, -6, -42), torsoPt(b, 4, -47)]);
  fill(c, p, L.cloak.role, { edge: 0.5 });
  const br = circle(...torsoPt(b, 7, -51), 2.4 * s);
  fill(c, br, 'gold', { edge: 0.6 });
}

/** the toga, the palla, the loros, the bishop's pallium: what is draped over the body */
function drape(c: C): void {
  const L = c.L;
  const b = c.b;
  const T = (x: number, y: number) => torsoPt(b, x, y);
  const s = b.d.s;
  const nl = b.legs[0];
  const fl = b.legs[1];
  const front = nl.knee[0] > fl.knee[0] ? nl : fl;
  if (L.drape === 'toga' || L.drape === 'palla') {
    // the toga: off the far shoulder, round the back to the ankles, the sinus swung across the
    // front at the knee and the balteus drawn across the chest. a palla is the same idea, shorter
    const toga = L.drape === 'toga';
    const back = nl.knee[0] < fl.knee[0] ? nl : fl;
    const low = Math.max(nl.ankle[1], fl.ankle[1]);
    const sitting = Math.abs(front.a) > 50;
    const hemBack: P = sitting ? [back.knee[0] - 6 * s, back.knee[1] + 14 * s] : [Math.max(b.hip[0] - 34 * s, Math.min(back.ankle[0], b.hip[0] - 8 * s) - 9 * s), low - (toga ? 8 : 30) * s];
    const kneeF = mix(front.hip, front.knee, toga ? 1.02 : 0.8);
    const sinus: P = [kneeF[0] + 6 * s, kneeF[1] + (toga ? 10 : 4) * s];
    const hemFront: P = sitting ? [front.knee[0] + 4 * s, front.knee[1] + 22 * s] : [mix(front.knee, front.ankle, 0.45)[0] + 5 * s, mix(front.knee, front.ankle, toga ? 0.62 : 0.2)[1]];
    const p = smooth([
      T(-3, -61),
      T(-12.6, -53),
      T(-15, -38),
      T(-14.6, -18),
      T(-14, 0),
      [hemBack[0] + 2 * s, mix(T(-14, 0), hemBack, 0.55)[1]],
      hemBack,
      [mix(hemBack, hemFront, 0.5)[0], Math.max(hemBack[1], hemFront[1]) + 2 * s],
      hemFront,
      sinus,
      [kneeF[0] + 2 * s, kneeF[1] - 10 * s],
      T(15.4, -10),
      T(15.6, -24),
      T(12, -34),
      T(5, -44),
      T(3, -52),
      T(4, -58),
    ]);
    fill(c, p, L.drapeRole, { edge: 0.55 });
    const folds = new Path2D();
    // the balteus, from under the near arm up over the far shoulder
    curve([T(12, -32), T(6, -42), T(-2, -54), T(-6, -60)], folds);
    curve([T(14, -26), T(8, -36), T(-2, -48), T(-10, -54)], folds);
    // the sinus' curve and the long folds that fall from it
    curve([T(15, -14), [kneeF[0] + 3 * s, kneeF[1] - 4 * s], sinus], folds);
    curve([T(4, -14), mix(T(4, -14), hemFront, 0.5), [hemFront[0] - 6 * s, hemFront[1] - 2 * s]], folds);
    curve([T(-8, -30), T(-10, -8), [hemBack[0] + 10 * s, hemBack[1] - 4 * s]], folds);
    curve([T(-2, -20), T(-4, 2), [mix(hemBack, hemFront, 0.4)[0], hemBack[1] - 6 * s]], folds);
    detail(c, folds, 0.45);
    if (L.stripe) {
      const band = strip([T(4, -58), T(3, -52), T(5, -44), T(12, -34), T(15.6, -24), T(15.4, -10), [kneeF[0] + 2 * s, kneeF[1] - 10 * s], sinus], [2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6]);
      fill(c, band, L.stripe);
    }
    // the umbo, the fold pulled out over the balteus
    if (toga) {
      const umbo = smooth([T(10, -26), T(15.4, -24.6), T(14.6, -17), T(9, -19)]);
      fill(c, umbo, L.drapeRole, { edge: 0.55 });
    }
  } else if (L.drape === 'chlamys') {
    // a short cloak pinned at the right shoulder, falling over the far arm in front
    const p = smooth([T(8, -55), T(14, -46), T(15, -30), T(12, -18), T(4, -12), T(-4, -24), T(-8, -44), T(-2, -58)]);
    fill(c, p, L.drapeRole, { edge: 0.55 });
    if (L.stripe) fill(c, strip([T(14, -46), T(15, -30), T(12, -18)], [3.4, 3.4, 3.4]), L.stripe);
    fill(c, circle(...T(7, -53), 2.6 * s), 'gold', { edge: 0.6 });
  } else if (L.drape === 'loros') {
    // the jewelled band: round the neck, down the front to below the knee
    const knee = mix(front.knee, front.ankle, 0.3);
    const p = strip([T(-6, -58), T(6, -56), T(13.4, -44), T(13, -28), T(12.6, -12), [knee[0] + 3 * s, knee[1]]], [7, 7, 7, 7, 7, 7], undefined, false);
    fill(c, p, 'gold', { edge: 0.6 });
    const gems = new Path2D();
    for (let i = 0; i < 9; i++) {
      const q = i < 6 ? T(12.6 + Math.sin(i) * 0.3, -46 + i * 6.4) : mix(T(12.6, -10), [knee[0] + 3 * s, knee[1]], (i - 5) / 4);
      circle(q[0], q[1], 1.2 * s, gems);
    }
    fill(c, gems, 'accent');
    const sq = new Path2D();
    for (let i = 0; i < 9; i++) {
      const q = i < 6 ? T(12.6, -43 + i * 6.4) : mix(T(12.6, -7), [knee[0] + 3 * s, knee[1]], (i - 5) / 4);
      circle(q[0], q[1], 0.7 * s, sq);
    }
    fill(c, sq, 'pale');
  } else if (L.drape === 'pallium') {
    // the bishop's stole, marked with crosses
    const knee = mix(front.knee, front.ankle, 0.2);
    const p = strip([T(-7, -57), T(5, -56), T(11.6, -40), T(12, -20), [knee[0] + 2 * s, knee[1]]], [6, 6, 6, 6, 6], undefined, false);
    fill(c, p, 'pale', { edge: 0.6 });
    const x = new Path2D();
    for (const t of [0.25, 0.55, 0.85]) {
      const q = t < 0.6 ? T(11.8, -40 + t * 40) : mix(T(12, -20), [knee[0] + 2 * s, knee[1]], (t - 0.5) * 2);
      seg([q[0] - 2, q[1]], [q[0] + 2, q[1]], x);
      seg([q[0], q[1] - 2], [q[0], q[1] + 2], x);
    }
    c.pen.line(x, { w: 1.4, alpha: 1 });
  } else if (L.drape === 'collar') {
    // the broad collar of Egypt
    const p = smooth([T(-4, -60), T(5, -58), T(12, -52), T(14, -46), T(10.4, -43.4), T(4, -46), T(-6, -52)]);
    fill(c, p, 'gold', { edge: 0.6 });
    const rows = new Path2D();
    curve([T(12, -48.6), T(6, -50.6), T(-2, -55.4)], rows);
    curve([T(13, -46), T(6, -48), T(-4, -53)], rows);
    detail(c, rows, 0.6);
  }
}

/* ------------------------------------------------------------------ the head */

function headPts(c: C): Q[] {
  const n = c.L.nose;
  const w = c.b.d.woman;
  const nose: Q[] =
    n === 'hooked'
      ? [
          [10.8, -9.4],
          [12.9, -7.8],
          [13.6, -5.2],
          [12.2, -4.2],
        ]
      : n === 'snub'
        ? [
            [10.6, -9],
            [11.9, -6.6],
            [12.9, -5.2, 1],
            [11.8, -4.4],
          ]
        : [
            [10.7, -9.2],
            [12.4, -6.8],
            [13.7, -4.9, 1],
            [12.1, -4.1],
          ];
  const chin: Q[] = w
    ? [
        [10.2, 0.4],
        [10.4, 1.6],
        [8.8, 3.2],
        [4.6, 3],
      ]
    : [
        [10.3, 0.6],
        [11, 2],
        [9.4, 3.8],
        [4.6, 3.6],
      ];
  return [
    [-5.6, 2.6],
    [-8.8, -3.5],
    [-10.2, -10],
    [-8.6, -16.8],
    [-3.5, -20.6],
    [3, -21],
    [8.2, -18],
    [10.6, -13.4],
    [11.2, -10.6],
    ...nose,
    [11.3, -3.7],
    [11.7, -2.6],
    [11, -1.7],
    [11.4, -1],
    ...chin,
    [0.8, 1.2],
  ];
}

function head(c: C): void {
  const b = c.b;
  const H = (x: number, y: number) => headPt(b, x, y);
  const pts = headPts(c).map((q) => H(q[0], q[1]));
  const p = smooth(pts);
  fill(c, p, 'skin', { edge: 0.35 });
  const fine = new Path2D();
  // the eye, the brow, the ear, the mouth
  curve([H(6.8, -9), H(8.2, -9.5), H(9.4, -8.9)], fine);
  curve([H(6.6, -11), H(8.6, -11.6), H(10.4, -11.2)], fine);
  curve([H(0.8, -11), H(-1.6, -9.6), H(-1.2, -6), H(0.6, -5)], fine);
  curve([H(9.6, -1.7), H(11, -1.6)], fine);
  if (c.L.old) {
    curve([H(9.8, -5.4), H(8.6, -2.6), H(9.2, 0.4)], fine);
    curve([H(5.6, -8), H(6.6, -6.4)], fine);
  }
  detail(c, fine, 0.75, 0.85);
  const eye = circle(...H(8.4, -9.1), 0.55);
  c.pen.part(eye, 'dark');
}

function hair(c: C): void {
  const L = c.L;
  const H = (q: Q) => headPt(c.b, q[0], q[1]);
  let pts: Q[] | null = null;
  switch (L.hair) {
    case 'short':
    case 'knot':
      pts = [
        [9, -16.6],
        [5, -21.2],
        [-1.5, -22],
        [-7.4, -19.4],
        [-10.8, -12.5],
        [-10.4, -5],
        [-8, -1.4],
        [-6.4, -4],
        [-5.4, -9.6],
        [-2.4, -12.6],
        [1.4, -14.6],
        [5.6, -15.2],
        [9, -14.2],
      ];
      break;
    case 'curls': {
      const out: Q[] = [];
      const n = 14;
      for (let i = 0; i <= n; i++) {
        const a = -0.15 * Math.PI + (i / n) * 1.25 * Math.PI;
        const r = 12.6 + (i % 2 ? 1.6 : 0);
        out.push([1 - Math.cos(a) * r * 0.95 + 0.5, -10.4 - Math.sin(a) * r]);
      }
      pts = [...out.reverse(), [-7.6, -2], [-6, -8], [-2.6, -12.4], [2, -14.6], [6, -15], [9.6, -13.6]];
      break;
    }
    case 'long':
    case 'bun':
      pts = [
        [9.2, -16],
        [4.4, -21.6],
        [-3, -22.4],
        [-9.6, -18.4],
        [-11.8, -10],
        [-11.4, 0],
        [-10.4, L.hair === 'bun' ? 2 : 9],
        [-6.4, L.hair === 'bun' ? 2 : 10],
        [-5, 1],
        [-3, -6],
        [-1.4, -12],
        [3.4, -14.8],
        [9, -14],
      ];
      break;
    case 'wig':
      pts = [
        [9.6, -15.4],
        [4.4, -21.8],
        [-4, -23],
        [-11, -18],
        [-13, -6],
        [-12.6, 6, 1],
        [-6, 6.6, 1],
        [-3.6, -3],
        [-1.2, -11],
        [3, 4.6, 1],
        [6.6, 4.6, 1],
        [5.4, -11],
        [9.6, -13],
      ];
      break;
    case 'tonsure':
      pts = [
        [-6.4, -18.4],
        [-10.6, -12.5],
        [-10.4, -5],
        [-8, -1.4],
        [-6.4, -4],
        [-5.4, -9.6],
        [-2.4, -13],
        [2, -16.6],
        [6, -17.6],
        [8.6, -16.8],
        [5, -19.4],
        [0, -19.6],
      ];
      break;
    case 'bald':
      pts = c.L.old
        ? [
            [-9.8, -13],
            [-10.4, -5],
            [-8, -1.4],
            [-6.4, -4],
            [-6.2, -9.6],
            [-3.4, -11],
          ]
        : null;
      break;
    default:
      pts = null;
  }
  if (pts) {
    const p = smooth(pts.map((q) => H(q)));
    fill(c, p, L.hairRole, { edge: 0.45 });
    const strands = new Path2D();
    curve([H([8, -16]), H([2, -18.6]), H([-5, -17])], strands);
    curve([H([6, -14.4]), H([-1, -15]), H([-7, -10])], strands);
    detail(c, strands, 0.3, 0.7);
  }
  if (L.hair === 'knot') fill(c, circle(...H([-5.6, -17.6]), 3.8), L.hairRole, { edge: 0.5 });
  if (L.hair === 'bun') fill(c, circle(...H([-11.2, -8]), 4.6), L.hairRole, { edge: 0.5 });
  // the beard
  let bp: Q[] | null = null;
  switch (L.beard) {
    case 'stubble':
    case 'short':
      bp = [
        [11, 0.4],
        [11.6, 2.6],
        [9.8, 5],
        [5, 5.2],
        [0.6, 2.2],
        [-0.6, -3.2],
        [1, -4.4],
        [3, -1.6],
        [7, 0.2],
        [8.8, -0.9],
      ];
      break;
    case 'full':
    case 'square':
      bp = [
        [11.4, -1.4],
        [12.4, 2.6],
        [L.beard === 'square' ? 12.6 : 11.4, L.beard === 'square' ? 12 : 7],
        [L.beard === 'square' ? 3 : 6, L.beard === 'square' ? 13 : 8.4],
        [0.4, 4.4],
        [-0.8, -3.6],
        [1.2, -4.6],
        [3, -1],
        [7.2, -0.8],
        [9.6, -2.4],
      ];
      break;
    case 'long':
      bp = [
        [11.4, -1.4],
        [12.8, 4],
        [12.2, 12.4],
        [8, 18],
        [3.4, 12],
        [0.2, 4],
        [-0.8, -3.6],
        [1.2, -4.6],
        [3, -1],
        [9.6, -2.4],
      ];
      break;
    default:
      bp = null;
  }
  if (bp) {
    const p = smooth(bp.map((q) => H(q)));
    fill(c, p, L.hairRole, { edge: 0.45, alpha: L.beard === 'stubble' ? 0.45 : undefined });
    if (L.beard !== 'stubble') {
      const m = smooth(
        (
          [
            [11.6, -3.8],
            [12.2, -2.6],
            [11.6, -0.6],
            [10.4, -0.8],
            [10.6, -2.4],
            [9.8, -3.4],
          ] as Q[]
        ).map((q) => H(q)),
      );
      fill(c, m, L.hairRole);
    }
  }
  if (L.beard === 'moustache') {
    const m = smooth(
      (
        [
          [11.4, -3.8],
          [12.4, -2.6],
          [12, 1.4],
          [10.8, 2.2],
          [10.6, -1.6],
          [9.4, -3.2],
        ] as Q[]
      ).map((q) => H(q)),
    );
    fill(c, m, L.hairRole, { edge: 0.4 });
  }
}

/* ------------------------------------------------------------------ helmets, hats, crowns */

function headgear(c: C): void {
  const L = c.L;
  const b = c.b;
  const turn = b.headTurn + L.tilt;
  const s = b.d.head;
  const H = (x: number, y: number): P => tp(b.pivot, turn, s, x, y);
  const shape = (pts: readonly Q[]) => smooth(pts.map((q) => (q.length > 2 ? ([...H(q[0], q[1]), q[2] as number] as Q) : H(q[0], q[1]))));
  const role = L.headRole;
  const ph = b.pose.phase * Math.PI * 2;
  const flow = b.pose.flow;
  // cheek guards hinge from the bowl over the cheek, leaving eye, nose and mouth clear
  const cheek = (x = 0) =>
    fill(
      c,
      shape([
        [2.6 + x, -11.6],
        [6.2 + x, -10.2],
        [6 + x, -3.4],
        [4 + x, 1],
        [1 + x, -0.8],
        [0.4 + x, -9.4],
      ]),
      role,
      { edge: 0.6 },
    );
  switch (L.head) {
    case 'montefortino':
      fill(c, shape([[10.4, -12.4], [9.2, -17.8], [4, -22.4], [-3, -23.4], [-9.4, -19.6], [-11.6, -12], [-12.4, -7.6], [-15, -6.8], [-14.6, -5.4], [-9.6, -6.4], [-6, -9.8], [2, -11.8], [10.2, -10.8]]), role, { edge: 0.6 });
      fill(c, circle(...H(-1, -24.6), 1.9), role, { edge: 0.6 });
      cheek();
      break;
    case 'gallic':
      fill(c, shape([[10.4, -12.6], [9.4, -17.8], [4, -22.8], [-3.4, -23.6], [-9.6, -19.8], [-11.6, -13], [-12, -8.4], [-14.6, -7], [-19.8, -4.6], [-20.8, -3], [-19.8, -2.2], [-13.4, -3.2], [-9.4, -5.2], [-6.6, -9.4], [0, -12], [6, -12.2], [10.6, -11.2]]), role, { edge: 0.6 });
      fill(c, shape([[10.6, -13.8], [13.6, -12.9], [13.4, -11.6], [10.2, -11.4]]), role, { edge: 0.6 });
      detail(c, curve([H(10, -15.4), H(2, -17.6), H(-9, -15)]), 0.6);
      cheek();
      fill(c, circle(...H(-1.4, -24), 1.6), 'gold');
      break;
    case 'ridge':
      fill(c, shape([[10.2, -12.6], [9.6, -18.4], [4, -23.4], [-3, -24], [-9.6, -20], [-11.8, -12.6], [-12.4, -6.6], [-15, -4.6], [-14, -3.4], [-9.2, -4.8], [-6, -10], [1, -12.2], [10.2, -11.4]]), role, { edge: 0.6 });
      detail(c, curve([H(10, -14), H(6, -22), H(-2, -24.6), H(-10, -19)]), 0.8, 1.6);
      fill(c, shape([[10.4, -12], [12.2, -11], [12.6, -6.6, 1], [11.6, -6.6, 1], [10.6, -10]]), role, { edge: 0.6 });
      cheek();
      break;
    case 'corinthian': {
      fill(c, shape([[12.6, -9.6], [12.2, -16.4], [7.2, -22.2], [-2, -23.8], [-9.6, -19.8], [-12.2, -11], [-11.8, -2], [-13.4, 2.8], [-8.4, 2.6], [-5, -4], [-1.2, -2.4], [1.6, 3.2], [5, 6.8], [10.2, 6.4], [11.6, 3], [12.8, -1.4], [11.6, -4.4, 1], [13.8, -5.6], [13, -8.4]]), role, { edge: 0.6 });
      const eye = shape([[4.6, -10.4], [10.8, -11], [11.8, -8.4], [6, -7.6]]);
      c.pen.part(eye, 'dark');
      detail(c, curve([H(11, -14), H(4, -15.6), H(-6, -14.6), H(-11, -9)]), 0.5);
      break;
    }
    case 'attic':
      fill(c, shape([[11, -12.4], [10, -18], [4.4, -22.6], [-3, -23.6], [-9.6, -19.8], [-11.8, -12.6], [-12.4, -6], [-14.6, -3.6], [-12.6, -2.6], [-9, -5.6], [-6.2, -10], [1.6, -12.4], [10.8, -11.2]]), role, { edge: 0.6 });
      fill(c, shape([[9.4, -14.6], [14.8, -14.2], [13.6, -12.4], [9.6, -12.6]]), 'gold', { edge: 0.6 });
      cheek(0.4);
      break;
    case 'phrygian':
      fill(c, shape([[10.6, -12.6], [11, -18.2], [10.2, -25], [12.8, -30.4], [8, -31.4], [0, -27.4], [-8.6, -21.4], [-11.8, -13.4], [-12.2, -7], [-15, -5.2], [-13.8, -4], [-9.6, -5.4], [-6.8, -9.6], [0.8, -12], [10.6, -11.4]]), role, { edge: 0.6 });
      fill(c, shape([[10.4, -14.6], [14, -13.6], [13.6, -12], [10, -12.2]]), role, { edge: 0.6 });
      cheek(0.4);
      break;
    case 'boeotian':
      fill(c, shape([[11.4, -10.4], [15, -10.6], [13.8, -12.8], [9.6, -14.2], [8.6, -20.4], [2, -24.4], [-6, -23], [-10.6, -17], [-12, -12.8], [-16, -11.4], [-15.2, -9.2], [-11, -9.6], [-8, -8.4], [-4, -11.6], [4, -12.6]]), role, { edge: 0.6 });
      detail(c, curve([H(12, -12), H(2, -13.6), H(-12, -11)]), 0.6);
      break;
    case 'murmillo':
      fill(c, shape([[13.4, -3.4], [13.8, -13.6], [10.8, -20.6], [3, -24.2], [-6, -23], [-11.6, -16], [-12.4, -10.4], [-17.4, -9.4], [-18, -7.6], [-12, -6.8], [-11, 2], [-6, 4], [2, 3.6], [7.6, 5.2], [12.4, 3.4]]), role, { edge: 0.6 });
      fill(c, shape([[17, -11.4], [16.8, -9.4], [11, -9], [6, -9.8], [-12, -11], [-18.8, -11.6], [-18.2, -13.4], [-10, -12.6], [6, -12.6]]), role, { edge: 0.6 });
      {
        const g = new Path2D();
        for (let i = 0; i < 4; i++) seg(H(9.6 + i * 0.9, -8.6), H(9.6 + i * 0.9, -2), g);
        for (let i = 0; i < 3; i++) seg(H(9.2, -7 + i * 2.2), H(13, -7 + i * 2.2), g);
        detail(c, g, 0.8, 0.8);
      }
      break;
    case 'secutor':
      fill(c, shape([[12, 2.4], [13.4, -8], [11.4, -18], [4, -24.8], [-6, -23.8], [-11.8, -16], [-12.6, -6], [-14.6, 1.8], [-9, 3.2], [-2, 4.2], [6, 5.8]]), role, { edge: 0.6 });
      c.pen.part(circle(...H(9.6, -9.4), 1.1), 'dark');
      c.pen.part(circle(...H(6.6, -9.6), 1.1), 'dark');
      break;
    case 'pileus':
      fill(c, shape([[9.8, -12.2], [9.8, -18], [8, -24], [11.2, -28.6], [8, -31], [1, -28.8], [-6, -24.4], [-10.6, -17.4], [-11.6, -9.4], [-9.4, -6.4], [-6, -10.4], [2, -13.4]]), role, { edge: 0.5 });
      break;
    case 'hood':
      fill(c, shape([[10.4, -11.6], [10, -17], [8, -23], [9.8, -27.4], [5.6, -28], [-2, -25.2], [-9.4, -19.6], [-12, -10], [-12.6, 0], [-10, 6.4], [-4, 4.4], [1, 6.8], [8.4, 5.8], [10.8, 3.6], [6, 2.4], [3, -0.4], [2, -6], [4, -10.8]]), role, { edge: 0.5 });
      break;
    case 'kidaris':
      fill(c, shape([[9.4, -14.6], [10.4, -32], [11.6, -34.8, 1], [-9.4, -34.8, 1], [-8.4, -32], [-9.6, -16], [-6, -13.4], [2, -14.4]]), role, { edge: 0.6 });
      {
        const f = new Path2D();
        for (let i = 0; i < 5; i++) seg(H(-6 + i * 3.6, -16), H(-6.6 + i * 4, -33), f);
        seg(H(-9, -19), H(9.6, -19), f);
        detail(c, f, 0.6);
      }
      break;
    case 'fur':
      fill(c, shape([[10.4, -12.4], [10.2, -16], [6, -22.6], [-2, -26.4], [-9, -22.4], [-12.6, -14], [-13, -9], [-9.4, -10.4], [-4, -13], [4, -13.6]]), role, { edge: 0.5 });
      fill(c, shape([[11.4, -11], [11.8, -15], [4, -15.8], [-8, -14.6], [-14, -11], [-13.4, -7.6], [-8, -9.4], [2, -11.6]]), 'leather', { edge: 0.5 });
      break;
    case 'bork':
      fill(c, shape([[9.4, -13.4], [11.8, -33], [6, -37], [-2, -34], [-5, -26], [-13, -21], [-20, -6], [-16, -3.6], [-10.4, -13], [-8.8, -13.6], [0, -14.4]]), role, { edge: 0.5 });
      fill(c, shape([[8.6, -15], [12.6, -15.6], [12, -22.6], [9, -20]]), 'gold', { edge: 0.6 });
      fill(c, strip([H(-9, -12.4), H(10.6, -13)], [3, 3], undefined, false), 'gold');
      break;
    case 'cowl':
      fill(c, shape([[10.6, -12], [9.6, -19], [3, -24.4], [-6, -24], [-12.6, -17], [-14, -6], [-14.6, 6], [-9, 11], [-2, 8], [-2.6, 0], [-4, -6], [-2.6, -12.6], [3, -16.6], [8.6, -15.2]]), role, { edge: 0.5 });
      break;
    case 'veil':
      fill(c, shape([[8.8, -16.4], [4, -21.6], [-4, -22.8], [-10.8, -17.8], [-13, -8], [-14.4, 4], [-13.4, 12], [-7, 11], [-4.4, 3], [-3.6, -6], [0.6, -13.6], [6, -15.6]]), role, { edge: 0.5 });
      detail(c, curve([H(6, -17), H(-4, -18.6), H(-10, -12), H(-11, 4)]), 0.35);
      break;
    case 'conical':
      fill(c, shape([[10.4, -12.4], [8, -20], [1, -31, 1], [-6, -21], [-11.6, -13], [-12.4, -7], [-9.6, -6.6], [-6.6, -10], [2, -12]]), role, { edge: 0.6 });
      fill(c, shape([[10.4, -12], [12, -11], [12.4, -6.6, 1], [11.6, -6.6, 1], [10.6, -10]]), role);
      break;
    case 'lion':
      // the lion's scalp of Herakles, as Alexander wears it on his coins
      fill(c, shape([[11.6, -12.4], [14.4, -16], [12.6, -21], [6, -25], [-2, -25.6], [-9.6, -21.6], [-12.4, -13], [-14, -2], [-16, 8], [-10.6, 9.6], [-6, 2], [-5, -8], [-1, -13], [6, -14]]), role, { edge: 0.6 });
      c.pen.part(circle(...H(8.6, -19.6), 0.9), 'dark');
      fill(c, shape([[3.6, -23.4], [4.6, -27], [1, -25.4]]), role);
      break;
    default:
      break;
  }

  // crests and plumes, which make a soldier read at forty pixels in a crowd
  const cr = L.crestRole;
  const breeze = Math.sin(ph * 2) * 1.2 + flow * 4;
  switch (L.crest) {
    case 'plume':
    case 'tall': {
      const hi = L.crest === 'tall' ? 12 : 8;
      const p = shape([[6, -22.6], [7.4, -26 - hi * 0.4], [3, -28 - hi], [-6, -28.6 - hi * 0.7], [-14 - breeze, -23 - hi * 0.4], [-19 - breeze * 1.6, -12], [-17 - breeze, -6.6], [-13, -14], [-6, -22.6], [2, -23.6]]);
      fill(c, p, cr, { edge: 0.45 });
      const hair2 = new Path2D();
      for (let i = 0; i < 5; i++) curve([H(4 - i * 3.6, -24.6), H(2 - i * 4.4 - breeze * 0.2, -27 - hi * 0.7 + i * 0.6), H(-4 - i * 3.4 - breeze, -24 - hi * 0.4 + i * 2.6)], hair2);
      detail(c, hair2, 0.35, 0.7);
      break;
    }
    case 'transverse': {
      // a centurion's crest runs ear to ear, so from the side it stands up like a fan
      const p = shape([[3.6, -22.8], [6.4, -32], [4.6, -38.4], [-1, -40.2], [-6.6, -37.6], [-7.8, -31], [-5, -23]]);
      fill(c, p, cr, { edge: 0.5 });
      const hair2 = new Path2D();
      for (let i = 0; i < 5; i++) seg(H(-4 + i * 1.8, -23.4), H(-6.6 + i * 3, -37.6), hair2);
      detail(c, hair2, 0.4, 0.7);
      break;
    }
    case 'feathers': {
      // the republic's three upright feathers, purple or black (Polybius 6.23)
      const f = new Path2D();
      for (let i = 0; i < 3; i++) {
        const root = H(-1 - i * 1.6, -24.6);
        const tip = H(-2 - i * 4 - breeze * 0.6, -60 + i * 3);
        strip([root, mix(root, tip, 0.5), tip], [1.2, 3.6, 1.4], f);
      }
      fill(c, f, cr, { edge: 0.4 });
      break;
    }
    case 'two': {
      // two tall white plumes at the sides of the helmet (Plutarch, Alexander 16)
      const f = new Path2D();
      for (let i = 0; i < 2; i++) {
        const root = H(-3 + i * 5, -20);
        const mid = H(-6 + i * 4 - breeze, -36);
        const tip = H(-12 + i * 2 - breeze * 1.6, -50 + i * 4);
        strip([root, mid, tip], [1.6, 5.6, 2], f);
      }
      fill(c, f, cr, { edge: 0.45 });
      break;
    }
    case 'fin': {
      const p = shape([[8, -20], [6, -32], [-4, -36], [-12, -30], [-14, -20], [-8, -24], [0, -24]]);
      fill(c, p, cr, { edge: 0.5 });
      break;
    }
    case 'knob':
      fill(c, circle(...H(-1, -25.4), 2.4), cr, { edge: 0.5 });
      break;
    default:
      break;
  }

  // crowns over hair or helmet
  const crown = L.crown;
  if (crown === 'laurel') {
    // the leaves lie back along the head, each overlapping the next, as on the coins
    const leaves = new Path2D();
    for (let i = 0; i < 12; i++) {
      const a = (-0.1 + (i / 11) * 0.92) * Math.PI;
      const cx = 1 - Math.cos(a) * 11.4;
      const cy = -11.4 - Math.sin(a) * 10.2;
      const tx = -Math.sin(a) * 11.4;
      const ty = Math.cos(a) * 10.2;
      const tl = Math.hypot(tx, ty) || 1;
      const ox = -Math.cos(a);
      const oy = -Math.sin(a);
      const len = 5.6;
      const q = H(cx, cy);
      const tipPt = H(cx + (tx / tl) * len + ox * 1.8, cy + (ty / tl) * len + oy * 1.8);
      const mid = H(cx + (tx / tl) * len * 0.5 + ox * 2.2, cy + (ty / tl) * len * 0.5 + oy * 2.2);
      const midIn = H(cx + (tx / tl) * len * 0.5 - ox * 0.4, cy + (ty / tl) * len * 0.5 - oy * 0.4);
      smooth([q, mid, [...tipPt, 1] as Q, midIn], true, leaves);
    }
    fill(c, leaves, 'plant', { edge: 0.4 });
    const ties = new Path2D();
    strip([H(-10.4, -9.6), H(-13.6 - breeze, -2), H(-14.4 - breeze * 1.4, 6)], [1.8, 1.6, 1.2], ties);
    strip([H(-10.4, -9.6), H(-12 - breeze, 0), H(-11.4 - breeze, 7)], [1.6, 1.4, 1.2], ties);
    fill(c, ties, 'accent');
  } else if (crown === 'diadem' || crown === 'infula') {
    const band = strip([H(10.2, -15.2), H(2, -17.6), H(-9, -14.6), H(-10.6, -11)], [2.4, 2.6, 2.6, 2.4], undefined, false);
    fill(c, band, 'pale', { edge: 0.5 });
    const ties = new Path2D();
    strip([H(-10.6, -11), H(-14 - breeze, -3), H(-14.6 - breeze * 1.4, 8)], [1.8, 1.6, 1.2], ties);
    strip([H(-10.6, -11), H(-12 - breeze, -2), H(-11 - breeze, 10)], [1.6, 1.4, 1.2], ties);
    fill(c, ties, 'pale', { edge: 0.4 });
  } else if (crown === 'radiate') {
    const r = new Path2D();
    for (let i = 0; i < 8; i++) {
      const a = (0.05 + (i / 7) * 0.8) * Math.PI;
      const base1 = H(1 - Math.cos(a) * 11, -11.4 - Math.sin(a) * 10);
      const tipPt = H(1 - Math.cos(a) * 18.6, -11.4 - Math.sin(a) * 17);
      strip([base1, tipPt], [3.4, 0.4], r, false);
    }
    strip([H(10.2, -15.2), H(2, -17.6), H(-9, -14.6), H(-10.6, -11)], [2.4, 2.6, 2.6, 2.4], r, false);
    fill(c, r, 'gold', { edge: 0.5 });
  } else if (crown === 'crown') {
    // the late emperors' jewelled crown, its strings of pearls at the temples
    const band = shape([[10.2, -13.6], [10.6, -20.4], [-9.6, -19.4], [-10.4, -12.6], [0, -14.6]]);
    fill(c, band, 'gold', { edge: 0.6 });
    const gems = new Path2D();
    for (let i = 0; i < 4; i++) circle(...H(7.6 - i * 5.2, -16.8), 1.3, gems);
    fill(c, gems, 'accent');
    const pend = new Path2D();
    for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) circle(...H(-1 - i * 2.2, -11.6 + k * 2.6), 0.85, pend);
    fill(c, pend, 'pale');
    if (L.crownCross !== false) {
      fill(c, strip([H(1, -20.4), H(1, -25.8)], [1.6, 1.6], undefined, false), 'gold');
      fill(c, strip([H(-1.6, -24), H(3.6, -24)], [1.6, 1.6], undefined, false), 'gold');
    }
  } else if (crown === 'hathor' || crown === 'uraeus') {
    // the queen's uraeus at the brow; Hathor's horns and the sun's disc above
    const band = strip([H(10.4, -15.4), H(2, -18), H(-10, -15.4)], [2.2, 2.4, 2.2], undefined, false);
    fill(c, band, 'gold', { edge: 0.5 });
    fill(c, shape([[10.4, -16], [12.6, -20.4], [11.2, -22.6], [9.6, -19.6]]), 'gold', { edge: 0.5 });
    if (crown === 'hathor') {
      fill(c, shape([[-5.6, -21.6], [6.4, -21.8], [5.4, -25.4, 1], [-4.6, -25.2, 1]]), 'gold', { edge: 0.5 });
      fill(c, circle(...H(0.4, -34.6), 8.2), 'gold', { edge: 0.6 });
      const horns = new Path2D();
      curve([H(-8, -25), H(-14, -33), H(-10.6, -43)], horns);
      curve([H(8.6, -25), H(14.6, -33), H(11.4, -43)], horns);
      c.pen.line(horns, { w: thick(c, 1.8), alpha: 1 });
    }
  }
}

/* ------------------------------------------------------------------ shields */

function shield(c: C, at0: P, turn?: number): void {
  const L = c.L;
  if (L.shield === 'none') return;
  const s = c.b.d.s;
  const lean = turn ?? c.b.lean * 0.6;
  const S = (x: number, y: number): P => tp(at0, lean, s, x, y);
  const shape = (pts: readonly Q[]) => smooth(pts.map((q) => (q.length > 2 ? ([...S(q[0], q[1]), q[2] as number] as Q) : S(q[0], q[1]))));
  const face: Role = L.shieldRole;
  const pig = L.shieldPig;
  const em = new Path2D();
  let boss: Path2D | null = null;
  let rim: Path2D | null = null;
  let body: Path2D;
  switch (L.shield) {
    case 'scutum': {
      body = shape([[-19, -53], [0, -55], [19, -53], [21.6, -30], [22, 0], [21.6, 30], [19, 53], [0, 55], [-19, 53], [-20.6, 30], [-21, 0], [-20.6, -30]]);
      rim = shape([[-21, -55.6], [0, -57.6], [21, -55.6], [23.8, -30], [24.2, 0], [23.8, 30], [21, 55.6], [0, 57.6], [-21, 55.6], [-22.8, 30], [-23.2, 0], [-22.8, -30]]);
      boss = circle(...S(0.6, 0), 7.2);
      if (L.emblem === 'wings') {
        // wings and thunderbolts, the legion's device
        for (const sy of [-1, 1]) {
          curve([S(0, 9 * sy), S(4, 20 * sy), S(-3, 28 * sy), S(2, 42 * sy)], em);
          curve([S(-4, 10 * sy), S(-15, 16 * sy), S(-16, 30 * sy)], em);
          curve([S(4, 10 * sy), S(15, 16 * sy), S(16, 30 * sy)], em);
        }
        curve([S(-8, 0), S(-17, -6), S(-18, 6)], em);
        curve([S(8, 0), S(17, -6), S(18, 6)], em);
      }
      break;
    }
    case 'scutum-oval':
      body = oval(...S(0, 0), 21 * s, 60 * s, lean);
      rim = oval(...S(0, 0), 23 * s, 62.4 * s, lean);
      boss = shape([[-3.6, -10], [3.6, -10], [5.6, 0], [3.6, 10], [-3.6, 10], [-5.6, 0]]);
      seg(S(0, -58), S(0, 58), em);
      break;
    case 'oval':
      body = oval(...S(0, 0), 29 * s, 54 * s, lean);
      rim = oval(...S(0, 0), 31.4 * s, 56.4 * s, lean);
      boss = circle(...S(0, 0), 7.4 * s);
      break;
    case 'round':
      body = oval(...S(0, 0), 36 * s, 44 * s, lean);
      rim = oval(...S(0, 0), 40 * s, 48 * s, lean);
      break;
    case 'pelte':
      body = oval(...S(0, 0), 25 * s, 30 * s, lean);
      rim = oval(...S(0, 0), 27 * s, 32 * s, lean);
      break;
    case 'small':
      body = oval(...S(0, 0), 22 * s, 28 * s, lean);
      boss = circle(...S(0, 0), 6 * s);
      break;
    case 'flat-oval':
      body = oval(...S(0, 0), 25 * s, 56 * s, lean);
      rim = oval(...S(0, 0), 26.6 * s, 57.6 * s, lean);
      boss = oval(...S(0, 0), 5 * s, 9 * s, lean);
      seg(S(0, -54), S(0, 54), em);
      break;
    case 'wicker':
      body = shape([[-20, -50, 1], [20, -50, 1], [20, 50, 1], [-20, 50, 1]]);
      for (let y = -44; y <= 44; y += 8) seg(S(-20, y), S(20, y), em);
      for (let x = -14; x <= 14; x += 7) seg(S(x, -50), S(x, 50), em);
      break;
    default:
      return;
  }
  if (rim) fill(c, rim, L.shield === 'round' || L.shield === 'pelte' ? 'gold' : 'metal', { edge: 0.6 });
  fill(c, body, face, { edge: 0.55, pig });
  // the emblems a shield is known by
  switch (L.emblem) {
    case 'chi-rho': {
      seg(S(0, -26), S(0, 26), em);
      seg(S(-18, -16), S(18, 16), em);
      seg(S(18, -16), S(-18, 16), em);
      curve([S(0, -26), S(9, -22), S(8, -13), S(0, -12)], em);
      circle(...S(0, 0), 30 * s, em);
      break;
    }
    case 'gorgon':
      circle(...S(0, -2), 12 * s, em);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        curve([S(Math.cos(a) * 12, -2 + Math.sin(a) * 12), S(Math.cos(a + 0.3) * 19, -2 + Math.sin(a + 0.3) * 19)], em);
      }
      break;
    case 'star': {
      // the sun of the Macedonian kings
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        seg(S(Math.cos(a) * 5, Math.sin(a) * 5), S(Math.cos(a) * (i % 2 ? 13 : 19), Math.sin(a) * (i % 2 ? 13 : 19)), em);
      }
      circle(...S(0, 0), 4 * s, em);
      break;
    }
    case 'rings':
      circle(...S(0, 0), 14 * s, em);
      circle(...S(0, 0), 24 * s, em);
      break;
    case 'crescent':
      curve([S(-10, -14), S(4, -4), S(4, 8), S(-10, 18)], em);
      curve([S(-10, -14), S(-1, -2), S(-1, 6), S(-10, 18)], em);
      break;
    case 'scorpion':
      curve([S(-14, 10), S(-4, 6), S(6, 8), S(12, 0), S(8, -10), S(2, -8)], em);
      seg(S(-14, 10), S(-18, 4), em);
      seg(S(-14, 10), S(-18, 16), em);
      break;
    case 'spiral':
      curve([S(0, 0), S(4, -2), S(4, 4), S(-4, 6), S(-8, -2), S(0, -10), S(12, -6), S(14, 6)], em);
      break;
    default:
      break;
  }
  detail(c, em, 0.85, 1.6);
  if (boss) fill(c, boss, 'metal', { edge: 0.7 });
}

/* ------------------------------------------------------------------ what hands hold */

function shaft(c: C, from: P, a: number, t0: number, t1: number, w: number, role: Role, edge = 0.5): void {
  const p = strip([at(from, a, t0), at(from, a, t1)], [thick(c, w), thick(c, w)], undefined, false);
  fill(c, p, role, { edge });
}

function blade(c: C, from: P, a: number, t0: number, t1: number, w: number, role: Role = 'metal', point = 8): void {
  const s = c.b.d.s;
  const pts: Q[] = [];
  const side = (t: number, k: number): P => at(at(from, a, t), a + 90, k);
  pts.push(side(t0, w / 2), side(t1 - point * s, w / 2), [...at(from, a, t1), 1] as Q, side(t1 - point * s, -w / 2), side(t0, -w / 2));
  const p = poly(pts);
  fill(c, p, role, { edge: 0.6 });
  detail(c, seg(at(from, a, t0 + 2), at(from, a, t1 - point * s * 0.8)), 0.4, 0.6);
}

/** what the near hand holds; drawn in front of everything */
function held(c: C, arm: ArmJ, which: 'near' | 'far'): void {
  const L = c.L;
  const s = c.b.d.s;
  const a = arm.item;
  const F = arm.fist;
  const kind = which === 'near' ? L.kit.near : L.kit.far;
  if (a === null) {
    if (which === 'near' && kind === 'lyre') return;
    return;
  }
  switch (kind) {
    case 'pilum':
      // about two metres: a wooden shaft, then the soft iron shank that bent on impact
      shaft(c, F, a, -44 * s, 96 * s, 3.4, 'wood');
      fill(c, circle(...at(F, a, 94 * s), 3 * s), 'metal');
      shaft(c, F, a, 94 * s, 146 * s, 1.3, 'metal', 0.4);
      blade(c, F, a, 144 * s, 156 * s, 3.2, 'metal', 8);
      break;
    case 'oar':
      shaft(c, F, a, -10 * s, 240 * s, 4.4, 'wood');
      break;
    case 'spear':
      shaft(c, F, a, -96 * s, 150 * s, 3.2, 'wood');
      blade(c, F, a, 146 * s, 178 * s, 5.4, 'metal', 14);
      shaft(c, F, a, -110 * s, -94 * s, 2.6, 'gold');
      break;
    case 'lance':
      // the xyston and the kontos: some three and a half metres
      shaft(c, F, a, -120 * s, 230 * s, 3.2, 'wood');
      blade(c, F, a, 226 * s, 252 * s, 4.6, 'metal', 12);
      shaft(c, F, a, -134 * s, -118 * s, 2.8, 'metal');
      break;
    case 'pike':
      shaft(c, F, a, -170 * s, 450 * s, 3.4, 'wood');
      blade(c, F, a, 446 * s, 476 * s, 5, 'metal', 14);
      shaft(c, F, a, -186 * s, -168 * s, 3, 'metal');
      break;
    case 'staff':
    case 'cross': {
      const groundT = 150 * s;
      shaft(c, F, a, -groundT * 0.55, 70 * s, 2.8, 'wood');
      if (kind === 'cross') {
        shaft(c, F, a, 60 * s, 92 * s, 2.6, 'gold');
        const top = at(F, a, 80 * s);
        shaft(c, top, a + 90, -9 * s, 9 * s, 2.4, 'gold');
      } else if (L.extras.includes('lituus')) {
        const top = at(F, a, 70 * s);
        const hook = new Path2D();
        curve([top, at(top, a - 20, 8 * s), at(at(top, a, 12 * s), a + 90, 6 * s), at(at(top, a, 6 * s), a + 90, 9 * s)], hook);
        c.pen.line(hook, { w: thick(c, 2.8), alpha: 1 });
      }
      break;
    }
    case 'standard':
      standard(c, F, a);
      break;
    case 'fasces': {
      // the bundle of elm rods bound with red thongs, the axe-head standing out at the top
      shaft(c, F, a, -34 * s, 80 * s, 6.4, 'wood');
      const rods = new Path2D();
      for (const k of [-1.6, 0, 1.6]) curve([at(at(F, a, -32 * s), a + 90, k * s), at(at(F, a, 78 * s), a + 90, k * s)], rods);
      detail(c, rods, 0.3, 0.5);
      for (const t of [-20, 4, 28, 52]) {
        const m = at(F, a, t * s);
        const band = strip([at(m, a + 90, -3.6 * s), at(at(m, a, 6 * s), a + 90, 3.6 * s)], [thick(c, 1.6), thick(c, 1.6)], undefined, false);
        fill(c, band, 'accent', { edge: 0.3 });
      }
      // the blade on the side away from the face
      const head = at(F, a, 70 * s);
      const axe = poly([at(head, a - 90, 2.6 * s), at(at(head, a, 6 * s), a - 90, 2.6 * s), at(at(head, a, 8.5 * s), a - 90, 12 * s), [...at(at(head, a, -2.5 * s), a - 90, 12 * s), 1] as Q]);
      fill(c, axe, 'metal', { edge: 0.6 });
      break;
    }
    case 'sceptre':
      shaft(c, F, a, -24 * s, 84 * s, 2.2, 'pale');
      fill(c, circle(...at(F, a, 86 * s), 3.6 * s), 'gold', { edge: 0.6 });
      bird(c, at(F, a, 90 * s), 7 * s);
      break;
    case 'torch': {
      shaft(c, F, a, -24 * s, 34 * s, 3.4, 'wood');
      const tip = at(F, a, 40 * s);
      const fl = flame(tip, a, 15 * s, c.b.pose.phase);
      c.pen.part(fl, 'fire');
      c.pen.glow(tip[0], tip[1], 46 * s, c.pen.colour('fire'), 0.5);
      break;
    }
    case 'lamp': {
      const top = F;
      shaft(c, top, 0, 0, 8 * s, 0.8, 'metal', 0.3);
      const box = smooth([at(top, 0, 8 * s), [top[0] + 5 * s, top[1] + 10 * s], [top[0] + 5 * s, top[1] + 20 * s], [top[0] - 5 * s, top[1] + 20 * s], [top[0] - 5 * s, top[1] + 10 * s]]);
      fill(c, box, 'metal', { edge: 0.6 });
      const fl = flame([top[0], top[1] + 18 * s], 180, 6 * s, c.b.pose.phase);
      c.pen.part(fl, 'fire');
      c.pen.glow(top[0], top[1] + 15 * s, 30 * s, c.pen.colour('fire'), 0.4);
      break;
    }
    case 'gladius':
      blade(c, F, a, 5 * s, 58 * s, 5.4, 'metal', 10);
      shaft(c, F, a, -9 * s, 5 * s, 3, 'wood');
      shaft(c, F, a, 3 * s, 6 * s, 8, 'wood');
      fill(c, circle(...at(F, a, -11 * s), 2.8 * s), 'wood');
      break;
    case 'sword':
      blade(c, F, a, 6 * s, 82 * s, 4.8, 'metal', 10);
      shaft(c, F, a, -8 * s, 6 * s, 2.6, 'wood');
      shaft(c, F, a, 4 * s, 7 * s, 12, 'metal');
      fill(c, circle(...at(F, a, -10 * s), 2.4 * s), 'metal');
      break;
    case 'falx': {
      shaft(c, F, a, -22 * s, 56 * s, 3.2, 'wood');
      const st = at(F, a, 54 * s);
      const pts: Q[] = [];
      for (let i = 0; i <= 8; i++) pts.push(at(at(st, a, i * 8 * s), a + 90, -Math.pow(i / 8, 2) * 22 * s));
      const back: Q[] = [];
      for (let i = 8; i >= 0; i--) back.push(at(at(st, a, i * 8 * s - 1), a + 90, -Math.pow(i / 8, 2) * 22 * s + 6 * s * (1 - i / 10)));
      fill(c, smooth([...pts, ...back]), 'metal', { edge: 0.6 });
      break;
    }
    case 'pick': {
      shaft(c, F, a, -20 * s, 70 * s, 3.2, 'wood');
      const h = at(F, a, 66 * s);
      fill(c, strip([at(h, a + 90, -20 * s), at(h, a + 90, 3 * s), at(at(h, a + 90, 18 * s), a, -6 * s)], [3, 4.4, 2]), 'metal', { edge: 0.6 });
      break;
    }
    case 'trident': {
      shaft(c, F, a, -60 * s, 120 * s, 3, 'wood');
      const h = at(F, a, 118 * s);
      shaft(c, h, a + 90, -8 * s, 8 * s, 2, 'metal');
      for (const k of [-7, 0, 7]) blade(c, at(h, a + 90, k * s), a, 0, (k === 0 ? 30 : 24) * s, 2.2, 'metal', 6);
      break;
    }
    case 'musket': {
      shaft(c, F, a, -30 * s, 18 * s, 6, 'wood');
      shaft(c, F, a, 16 * s, 118 * s, 2.6, 'metal');
      shaft(c, F, a, 10 * s, 70 * s, 4, 'wood');
      if (c.b.pose.phase > 0 && c.b.pose.phase < 0.4 && c.b.pose.items[0] === 92) {
        const tip = at(F, a, 124 * s);
        c.pen.part(flame(tip, a, 10 * s, 0.3), 'fire');
        c.pen.glow(tip[0], tip[1], 30 * s, c.pen.colour('fire'), 0.7);
      }
      break;
    }
    case 'vine':
      shaft(c, F, a, -16 * s, 64 * s, 2.6, 'wood');
      break;
    case 'scroll':
      fill(c, strip([at(F, a, -13 * s), at(F, a, 13 * s)], [5 * s, 5 * s], undefined, false), 'pale', { edge: 0.6 });
      fill(c, circle(...at(F, a, 13 * s), 2.4 * s), 'wood');
      break;
    case 'book': {
      const p = poly([at(at(F, a, -10 * s), a + 90, -2 * s), at(at(F, a, 12 * s), a + 90, -2 * s), at(at(F, a, 12 * s), a + 90, 16 * s), at(at(F, a, -10 * s), a + 90, 16 * s)]);
      fill(c, p, 'accent', { edge: 0.6 });
      const cr = new Path2D();
      const mid = at(at(F, a, 1 * s), a + 90, 7 * s);
      seg(at(mid, a, -6 * s), at(mid, a, 6 * s), cr);
      seg(at(mid, a + 90, -4 * s), at(mid, a + 90, 4 * s), cr);
      c.pen.line(cr, { w: 1.4 });
      break;
    }
    case 'net': {
      const p = smooth([F, [F[0] + 10 * s, F[1] + 14 * s], [F[0] + 6 * s, F[1] + 40 * s], [F[0] - 8 * s, F[1] + 44 * s], [F[0] - 9 * s, F[1] + 16 * s]]);
      fill(c, p, 'rope', { edge: 0.5, alpha: 0.85 });
      const mesh = new Path2D();
      for (let i = 1; i < 5; i++) seg([F[0] - 8 * s, F[1] + i * 9 * s], [F[0] + 8 * s, F[1] + i * 9 * s + 3], mesh);
      for (let i = -1; i < 2; i++) seg([F[0] + i * 4 * s, F[1] + 4 * s], [F[0] + i * 5 * s, F[1] + 42 * s], mesh);
      detail(c, mesh, 0.6, 0.7);
      break;
    }
    case 'lyre': {
      const base = at(F, a, -6 * s);
      const p = smooth([at(base, a + 90, -12 * s), at(base, a + 90, 12 * s), at(at(base, a, 16 * s), a + 90, 10 * s), at(at(base, a, 18 * s), a + 90, -10 * s)]);
      fill(c, p, 'wood', { edge: 0.6 });
      const arms = new Path2D();
      curve([at(at(base, a, 14 * s), a + 90, -9 * s), at(at(base, a, 30 * s), a + 90, -14 * s), at(at(base, a, 44 * s), a + 90, -9 * s)], arms);
      curve([at(at(base, a, 14 * s), a + 90, 9 * s), at(at(base, a, 30 * s), a + 90, 14 * s), at(at(base, a, 44 * s), a + 90, 9 * s)], arms);
      c.pen.line(arms, { w: thick(c, 3), alpha: 1 });
      const str = new Path2D();
      for (let i = -2; i <= 2; i++) seg(at(at(base, a, 12 * s), a + 90, i * 2.4 * s), at(at(base, a, 41 * s), a + 90, i * 2.4 * s), str);
      seg(at(at(base, a, 41 * s), a + 90, -11 * s), at(at(base, a, 41 * s), a + 90, 11 * s), str);
      detail(c, str, 0.75, 0.6);
      break;
    }
    case 'bow':
      bow(c, F, a);
      break;
    default:
      break;
  }
}

/** a recurved composite bow; the string drawn back to the near hand when it pulls */
function bow(c: C, F: P, a: number): void {
  const s = c.b.d.s;
  const near = c.b.arms[0];
  const drawn = c.L.kit.near === 'bow' && near.item !== null;
  const half = 56 * s;
  const fwd = a - 90;
  const tipA = at(at(F, a, half), fwd, -4 * s);
  const tipB = at(at(F, a, -half), fwd, -4 * s);
  const path = new Path2D();
  curve([at(tipA, fwd, 4 * s), tipA, at(at(F, a, half * 0.6), fwd, 8 * s), at(F, fwd, 6 * s), at(at(F, a, -half * 0.6), fwd, 8 * s), tipB, at(tipB, fwd, 4 * s)], path);
  c.pen.part(strip([tipA, at(at(F, a, half * 0.6), fwd, 8 * s), at(F, fwd, 6 * s), at(at(F, a, -half * 0.6), fwd, 8 * s), tipB], [1.6, 3, 3.6, 3, 1.6].map((v) => thick(c, v))), 'wood');
  const string = new Path2D();
  if (drawn) {
    string.moveTo(...tipA);
    string.lineTo(...near.fist);
    string.lineTo(...tipB);
  } else {
    seg(tipA, tipB, string);
  }
  c.pen.line(string, { w: thick(c, 0.6, 0.8), alpha: 0.9 });
  if (drawn && near.item !== null) {
    shaft(c, near.fist, angleBetween(near.fist, F), 0, 80 * s, 1.2, 'wood', 0.3);
    blade(c, near.fist, angleBetween(near.fist, F), 78 * s, 88 * s, 2.4, 'metal', 6);
  }
}

function angleBetween(p: P, q: P): number {
  return (Math.atan2(q[0] - p[0], q[1] - p[1]) * 180) / Math.PI;
}

/** a flame, licking along angle a */
export function flame(base: P, a: number, len: number, phase: number): Path2D {
  const w = Math.sin(phase * Math.PI * 6) * 0.25;
  const pts: Q[] = [
    at(base, a + 90, len * 0.32),
    at(at(base, a, len * 0.55), a + 90 + w * 40, len * 0.28),
    [...at(at(base, a, len * (1.2 + w * 0.3)), a + 90, len * (0.1 + w * 0.4)), 1] as Q,
    at(at(base, a, len * 0.6), a - 90 + w * 40, len * 0.22),
    at(at(base, a, len * 0.75), a - 90, len * 0.05),
    at(base, a - 90, len * 0.3),
    at(base, a + 180, len * 0.18),
  ];
  return smooth(pts);
}

/** a small eagle with spread wings: on a sceptre, a standard */
function bird(c: C, p: P, size: number): void {
  const k = size / 10;
  const B = (x: number, y: number): P => [p[0] + x * k, p[1] + y * k];
  const path = smooth([B(0, 0), B(-3, -4), B(-14, -12), B(-10, -4), B(-4, -2), B(-2, -8), B(2, -10), B(4, -7), B(3, -2), B(10, -6), B(16, -14), B(11, -2), B(3, 2), B(1, 6)]);
  fill(c, path, 'gold', { edge: 0.6 });
}

function standard(c: C, F: P, a: number): void {
  const s = c.b.d.s;
  const kind = c.L.standard;
  shaft(c, F, a, -90 * s, kind === 'vexillum' || kind === 'labarum' ? 130 * s : 120 * s, 3.2, 'wood');
  const top = at(F, a, 120 * s);
  const fl = c.b.pose.flow;
  const ph = c.b.pose.phase * Math.PI * 2;
  if (kind === 'eagle') {
    shaft(c, top, a + 90, -10 * s, 10 * s, 2, 'gold');
    fill(c, circle(...at(top, a, 6 * s), 4 * s), 'gold');
    bird(c, at(top, a, 14 * s), 16 * s);
  } else if (kind === 'signum') {
    const disc = new Path2D();
    for (let i = 0; i < 5; i++) circle(...at(F, a, (28 + i * 17) * s), 5.6 * s, disc);
    fill(c, disc, 'gold', { edge: 0.6 });
    fill(c, strip([at(top, a, 2 * s), at(top, a, 14 * s)], [6 * s, 1 * s], undefined, false), 'gold');
    shaft(c, at(F, a, 22 * s), a + 90, -9 * s, 9 * s, 1.8, 'gold');
  } else if (kind === 'vexillum' || kind === 'labarum') {
    const bar = at(F, a, 126 * s);
    shaft(c, bar, a + 90, -2 * s, 40 * s, 2, 'wood');
    const wave = Math.sin(ph * 2) * 3 * s;
    const corners: Q[] = [at(bar, a + 90, 2 * s), at(bar, a + 90, 38 * s), [...at(at(bar, a, -46 * s), a + 90, 40 * s + wave), 1] as Q, [...at(at(bar, a, -44 * s), a + 90, 2 * s - wave), 1] as Q];
    fill(c, poly(corners), 'accent', { edge: 0.6 });
    if (kind === 'labarum') {
      const cr = new Path2D();
      const mid = at(at(bar, a, -22 * s), a + 90, 20 * s);
      seg(at(mid, a, -14 * s), at(mid, a, 14 * s), cr);
      seg(at(mid, a + 90 + 45, -12 * s), at(mid, a + 90 + 45, 12 * s), cr);
      seg(at(mid, a + 90 - 45, -12 * s), at(mid, a + 90 - 45, 12 * s), cr);
      circle(...at(mid, a, 10 * s), 4 * s, cr);
      c.pen.line(cr, { w: 1.6 });
      fill(c, circle(...at(F, a, 140 * s), 7 * s), 'gold', { edge: 0.6 });
    } else {
      const fr = new Path2D();
      for (let i = 0; i < 6; i++) seg(at(at(bar, a, -46 * s), a + 90, 4 + i * 6 * s), at(at(bar, a, -54 * s), a + 90, 4 + i * 6 * s), fr);
      detail(c, fr, 0.8);
    }
  } else if (kind === 'draco') {
    // the late army's dragon: a bronze head, a cloth body the wind fills
    const head0 = at(top, a, 4 * s);
    fill(c, smooth([at(head0, a + 90, 6 * s), at(head0, a + 90 + 50, 16 * s), [...at(head0, a + 90 + 80, 18 * s), 1], at(head0, a - 90, 2 * s)]), 'gold', { edge: 0.6 });
    const tail: P[] = [];
    for (let i = 0; i <= 6; i++) tail.push([head0[0] - (6 + i * 10) * s * (0.5 + fl), head0[1] + Math.sin(ph * 2 + i) * 4 * s + i * 2 * s]);
    fill(c, strip(tail, [12 * s, 11 * s, 10 * s, 8 * s, 6 * s, 4 * s, 2 * s]), 'accent', { edge: 0.5 });
  }
}

/* ------------------------------------------------------------------ seats */

function seat(c: C): void {
  const L = c.L;
  if (c.b.pose.ground === 'feet' || c.b.pose.ground === 'all' || L.seat === 'none') return;
  if (c.b.pose.lean < -40) return;
  const s = c.b.d.s;
  const x = c.b.hip[0];
  const top = c.b.hip[1] + 9 * s;
  if (L.seat === 'curule') {
    // the curule chair, its legs crossed in an X
    fill(c, strip([[x - 22 * s, top], [x + 22 * s, top]], [4 * s, 4 * s], undefined, false), 'gold', { edge: 0.6 });
    const xs = new Path2D();
    curve([[x - 20 * s, top + 2], [x - 4 * s, (top + 0) / 2], [x + 20 * s, 0]], xs);
    curve([[x + 20 * s, top + 2], [x + 4 * s, (top + 0) / 2], [x - 20 * s, 0]], xs);
    c.pen.line(xs, { w: thick(c, 3.2), alpha: 1 });
  } else if (L.seat === 'throne') {
    fill(c, poly([[x - 26 * s, top - 2 * s], [x + 24 * s, top - 2 * s], [x + 24 * s, 0], [x - 26 * s, 0]]), 'gold', { edge: 0.6 });
    fill(c, poly([[x - 30 * s, top - 70 * s], [x - 22 * s, top - 70 * s], [x - 20 * s, top], [x - 30 * s, top]]), 'gold', { edge: 0.6 });
  } else {
    fill(c, poly([[x - 20 * s, top - 1 * s], [x + 20 * s, top - 1 * s], [x + 20 * s, top + 4 * s], [x - 20 * s, top + 4 * s]]), 'wood', { edge: 0.6 });
    const legs = new Path2D();
    seg([x - 17 * s, top], [x - 19 * s, 0], legs);
    seg([x + 17 * s, top], [x + 19 * s, 0], legs);
    c.pen.line(legs, { w: thick(c, 3), alpha: 1 });
  }
}

/* ------------------------------------------------------------------ the whole figure */

// what the far hand holds out in front of the body, drawn over the torso as a vase painter shows a shield
const FRONT_FAR = new Set(['shield', 'bow', 'lyre', 'net', 'scroll', 'book']);

/**
 * a whole figure. a rider is drawn in two goes round the horse: 'far-leg' first (behind the
 * horse), then 'rest'
 */
export function drawFigure(pen: Pen, b: Body, L: Look, px: number, part: 'all' | 'far-leg' | 'rest' = 'all'): void {
  const c: C = { pen, b, L, px };
  if (part === 'far-leg') {
    legPart(c, b.legs[1], true);
    return;
  }
  const [near, far] = b.arms;
  const twoHanded = L.kit.near === 'pike' || L.kit.near === 'falx' || L.kit.near === 'musket' || L.kit.near === 'oar' || (L.kit.near === 'lance' && b.pose.items[0] !== null && b.pose.items[0] < 120) || (L.kit.near === 'pick' && b.pose.items[1] === null && b.pose.grips[1] === 'fist');
  const farFront = FRONT_FAR.has(L.kit.far);

  // fallen: the shield lies on the ground behind him, out of his hand
  const down = Array.isArray(b.pose.ground) && b.lean < -40;
  seat(c);
  if (down && L.shield !== 'none') shield(c, [b.hip[0] + 40 * b.d.s, -9 * b.d.s], 84);
  cloakBack(c);
  if (L.extras.includes('quiver')) {
    const top = torsoPt(b, -12, -54);
    const bot = torsoPt(b, -4, -10);
    fill(c, strip([top, bot], [9 * b.d.s, 8 * b.d.s], undefined, false), 'leather', { far: true });
    const ar = new Path2D();
    for (let i = 0; i < 3; i++) seg(mix(top, bot, -0.02), [top[0] - 4 + i * 2, top[1] - 10 * b.d.s], ar);
    c.pen.line(ar, { w: thick(c, 1), alpha: 1 });
  }
  if (L.extras.includes('pack')) {
    // the furca: a pole over the shoulder with the soldier's kit
    const sh = torsoPt(b, -2, -60);
    const end = at(sh, -150, 60 * b.d.s);
    shaft(c, sh, -150, -14, 64 * b.d.s, 2.6, 'wood');
    fill(c, circle(...at(end, 0, 8 * b.d.s), 9 * b.d.s), 'leather', { far: true, edge: 0.4 });
    fill(c, oval(...at(end, -10, 22 * b.d.s), 7 * b.d.s, 10 * b.d.s), 'metal', { far: true, edge: 0.4 });
  }

  if (!farFront && !twoHanded) {
    if (far.item !== null) held(c, far, 'far');
    armPart(c, far, true);
  }
  if (part === 'all') legPart(c, b.legs[1], true);
  if (twoHanded) armPart(c, far, true);
  if (L.scabbard === 'left') scabbard(c);
  legPart(c, b.legs[0], false);
  torso(c);
  garment(c);
  armour(c);
  belt(c);
  drape(c);
  if (L.scabbard === 'right') scabbard(c);
  if (L.extras.includes('torc')) {
    const t = strip([torsoPt(b, -4, -60), torsoPt(b, 3, -60.4), torsoPt(b, 7, -57)], [2.6, 2.6, 2.6]);
    fill(c, t, 'gold', { edge: 0.6 });
  }
  if (L.extras.includes('woad')) {
    const w = new Path2D();
    const l = b.legs[0];
    curve([mix(l.hip, l.knee, 0.5), mix(l.hip, l.knee, 0.7), mix(l.knee, l.ankle, 0.1)], w);
    curve([torsoPt(b, 8, -40), torsoPt(b, 4, -34), torsoPt(b, 8, -28)], w);
    curve([near.elbow, mix(near.elbow, near.wrist, 0.4)], w);
    c.pen.line(w, { w: 1.6, alpha: 0.8 });
  }
  head(c);
  hair(c);
  headgear(c);
  if (L.extras.includes('pearls')) {
    const pr = new Path2D();
    for (let i = 0; i < 3; i++) circle(...headPt(b, 0.4, -4 + i * 2.4), 0.9, pr);
    fill(c, pr, 'pale');
  }
  cloakFront(c);
  if (farFront) {
    if (L.kit.far === 'shield') {
      if (!twoHanded) armPart(c, far, true);
      if (!down) shield(c, far.fist);
    } else {
      armPart(c, far, true);
      held(c, far, 'far');
    }
  } else if (L.shield !== 'none' && L.kit.far !== 'shield' && !down) {
    // a shield slung on the far side (a phalangite's, hung from the neck)
    shield(c, torsoPt(b, 15, -34));
  }
  if (L.kit.near === 'lyre' && L.kit.far !== 'lyre') held(c, near, 'near');
  if (near.item !== null && (L.kit.near === 'pike' || L.kit.near === 'lance' || L.kit.near === 'standard' || L.kit.near === 'staff' || L.kit.near === 'cross' || L.kit.near === 'trident' || L.kit.near === 'fasces')) {
    // a long shaft passes behind the near arm's hand but in front of the body
    held(c, near, 'near');
    armPart(c, near, false);
  } else {
    armPart(c, near, false);
    held(c, near, 'near');
  }
}
