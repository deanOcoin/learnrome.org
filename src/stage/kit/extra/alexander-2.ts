import { drawFigure, type Look } from '../figures/body';
import { curve, rng, smooth, strip, type P } from '../figures/geom';
import { riderLook } from '../figures/people';
import { dims, headPt, posed, solve, type Body } from '../figures/puppet';
import type { KitArt, Pen, Role } from '../types';
import { PLACES } from '../world/places';

/**
 * drawings only the second half of Alexander's story needs (acts 3 and 4): the prow of a boat
 * crossing the Hydaspes at night, held; the ladder up the wall of the Malli town; the red cloak he
 * laid over Darius; the dead laid out (Darius, Hephaestion, and Alexander as Octavian saw him),
 * arms at their sides where the kit's lying pose throws one up; and Babylon's Ishtar Gate as a
 * red-figure painter would draw it, in the clay. the shared cast is in alexander.ts.
 */

type V = Readonly<Record<string, string | number | boolean>>;

/** draw in centimetres from the box's anchor, y up negative, for a box h metres tall */
function inCm(pen: Pen, h: number, aspect: number, anchor: readonly [number, number], draw: (px: number) => void): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(anchor[0] * aspect * 100, anchor[1] * 100);
  ctx.scale(1 / h, 1 / h);
  draw(h / pen.u);
  ctx.restore();
}

/* ------------------------------------------------------------------ the boat's prow, held */

const W = 178;
// straight ahead: the middle of the frame, on the horizon
const VP: P = [W / 2, 50];
// the lens the held frame is drawn for (the scene's 52 degrees): units of the box per metre at 1 m
const F = 50 / Math.tan((26 * Math.PI) / 180);

/** a point of the boat, metres from your eye: x right, y down, z ahead */
const pt = (x: number, y: number, z: number): P => [VP[0] + (x / z) * F, VP[1] + (y / z) * F];

// the bow narrowing to the stem 3 m ahead of you; you crouch at it, its gunwale 0.6 m under your eye
const STEM = 3;
const halfAt = (z: number): number => 1 * Math.max(0, Math.min(1, (STEM - z) / 1.8)) ** 0.75;
const sheerAt = (z: number): number => 0.6 - 0.1 * Math.max(0, (z - 1.2) / (STEM - 1.2));

/** a fist round something, from below the frame: the knuckles, the thumb over them, the sleeve */
function fist(pen: Pen, c: P, s: number, turn: number): void {
  const S = (x: number, y: number): P => [c[0] + (x * Math.cos(turn) - y * Math.sin(turn)) * s, c[1] + (x * Math.sin(turn) + y * Math.cos(turn)) * s];
  pen.part(strip([S(1, 40), S(0, 6)], [15 * s, 11.5 * s], undefined, false), 'cloth2');
  const hand = smooth([S(-7.4, 3), S(-8.2, -4), S(-6, -9), S(0, -10.4), S(6.4, -9.4), S(8.6, -4), S(7.6, 3), S(0, 5)]);
  pen.part(hand, 'skin');
  // the fingers curled over in a row, then the thumb laid across them: short ticks over a curve
  // read as a face on a bun
  const k = new Path2D();
  for (let i = 0; i < 3; i++) curve([S(-4.4 + i * 4.2, -10), S(-4.2 + i * 4.1, -4.8)], k);
  curve([S(-7.8, -5.2), S(-3, -6.6), S(2.4, -6.8), S(8.2, -5.2)], k);
  pen.line(k, { w: 0.45, alpha: 0.55 });
  pen.line(hand, { w: 0.5, alpha: 0.5 });
  const thumb = smooth([S(-7.8, 0.8), S(-6.2, -3.6), S(-1, -4.8), S(3.8, -4), S(4.6, -2), S(0, -0.6), S(-5.2, 1.8)]);
  pen.part(thumb, 'skin');
  pen.line(thumb, { w: 0.45, alpha: 0.55 });
}

/** a Macedonian officer kneeling, spear up and shield on his arm, drawn as one dark shape at `feet`, z metres off */
function officer(pen: Pen, feet: P, z: number): void {
  const look = riderLook(rng(75), {
    tilt: 0,
    nose: 'straight',
    extras: [],
    build: { tall: 1, broad: 1.04, belly: 0, woman: false, child: false },
    head: 'phrygian',
    crest: 'plume',
    armour: 'linen',
    shield: 'round',
    emblem: 'none',
    cloak: { kind: 'chlamys', role: 'cloth2', len: 50 },
    kit: { near: 'spear', far: 'shield', shieldOut: 27 },
  });
  const body = solve(posed('kneel', 0, 1, look.kit), dims(look.build));
  // units of the held box per centimetre at that distance
  const s = F / (z * 100);
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(feet[0], feet[1]);
  ctx.scale(s, s);
  const dark: Pen = { ...pen, part: (path, _role, o) => pen.part(path, 'dark', o?.alpha !== undefined ? { alpha: o.alpha } : undefined), line: () => undefined };
  drawFigure(dark, body, look, 1 / (s * pen.u));
  ctx.restore();
}

const HOLD_PROW: KitArt = {
  id: 'alexander-2-bow',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'first person at the prow of a thirty-oared boat crossing the Hydaspes in the night storm (Arrian 5.12-13): the wet gunwales closing on the stem post ahead of you, the deck awash, one of his officers crouched at the bow with spear and shield, your hand gripping the rail; the rowers are behind you. it rocks with the boat rig',
  draw(pen) {
    const zs = [0.9, 1.1, 1.35, 1.6, 1.9, 2.2, 2.5, 2.75, STEM];
    const left = zs.map((z) => pt(-halfAt(z), sheerAt(z), z));
    const right = zs.map((z) => pt(halfAt(z), sheerAt(z), z));
    const foot = pt(0, sheerAt(STEM), STEM);
    // the inside of the bow below the gunwales, down past the bottom of the frame
    const inside = smooth([[-40, 140, 1], ...left, ...[...right].reverse(), [W + 40, 140, 1]], true);
    pen.part(inside, 'wood');
    pen.part(inside, 'dark', { alpha: 0.35 });
    // the strakes of the hull's inside running forward to the stem
    const strakes = new Path2D();
    for (const f of [0.18, 0.36, 0.56]) {
      for (const side of [-1, 1] as const) curve(zs.slice(0, -1).map((z) => pt(side * halfAt(z) * (1 - f * 0.5), sheerAt(z) + f, z)).concat([[foot[0], foot[1] + f * 30]]), strakes);
    }
    pen.line(strakes, { w: 0.5, alpha: 0.4 });
    // water washing in the bilge, catching what light there is
    const wash = smooth([pt(-0.5, 1.05, 1.5), pt(0.1, 1.1, 1.4), pt(0.55, 1.02, 1.6), pt(0.26, 0.96, 2.1), pt(-0.24, 0.98, 2)]);
    pen.part(wash, 'water', { alpha: 0.5 });
    // the gunwales, broad beside you and narrowing to the stem, rain beading along their tops
    for (const side of [left, right]) {
      const rail = [...side, foot];
      pen.part(strip(rail, rail.map((_, i) => Math.max(1.4, 8.4 - i * 0.8)), undefined, false), 'wood');
      pen.part(strip(rail.map((p, i) => [p[0], p[1] - Math.max(0.6, 3 - i * 0.3)] as P), rail.map((_, i) => Math.max(0.35, 1.8 - i * 0.16)), undefined, false), 'pale', { alpha: 0.45 });
    }
    // the stem post rising at the bow and curling back at its head, as Greek ships carried it
    const top = pt(0, -0.42, STEM + 0.2);
    const post = smooth([
      [foot[0] - 4.2, foot[1] + 2.4],
      [foot[0] - 3.4, top[1] + 18],
      [top[0] - 3, top[1] + 6],
      [top[0] - 1.6, top[1] - 1.6],
      [top[0] + 2.6, top[1] - 5.2],
      [top[0] + 7.6, top[1] - 3.8],
      [top[0] + 9.2, top[1] + 0.6],
      [top[0] + 7.4, top[1] + 4.4],
      [top[0] + 4.2, top[1] + 4.4],
      [top[0] + 3, top[1] + 2.4],
      [top[0] + 2.6, top[1] + 6.4],
      [foot[0] + 3.2, top[1] + 18],
      [foot[0] + 4.2, foot[1] + 2.4],
    ]);
    pen.part(post, 'wood');
    pen.line(post, { w: 0.5, alpha: 0.5 });
    // the volute's spiral, and a rope made fast round the post
    const eye = new Path2D();
    curve([[top[0] + 2.4, top[1] - 1.2], [top[0] + 5.6, top[1] - 2.6], [top[0] + 7.4, top[1] + 0.4], [top[0] + 5.4, top[1] + 2.4], [top[0] + 4.4, top[1] + 0.6]], eye);
    pen.line(eye, { w: 0.7, alpha: 0.75 });
    pen.part(strip([[foot[0] - 3.6, foot[1] - 8], [foot[0] + 3.6, foot[1] - 9]], [1.8, 1.8]), 'rope');
    pen.part(strip([[foot[0] + 3.2, foot[1] - 8.4], [foot[0] + 14, foot[1] + 2], right[4]], [1.2, 1.1, 1], undefined, false), 'rope');
    // one of his officers crouched at the bow, black against the storm (Ptolemy, Perdiccas and
    // Lysimachus crossed in his boat, Arrian 5.13.1): he scales with the prow, as a figure fixed to
    // the view would not on a phone
    officer(pen, pt(0.36, 1.05, 2.85), 2.85);
    // your hand on the right gunwale
    fist(pen, pt(halfAt(1.75) - 0.02, sheerAt(1.75) - 0.02, 1.75), 1.15, -0.42);
  },
};

/* ------------------------------------------------------------------ the ladder */

const LADDER: KitArt = {
  id: 'alexander-2-ladder',
  kind: 'prop',
  h: 6.6,
  aspect: 0.1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a siege ladder of rough poles, seen from the front as it leans on a wall, its rungs lashed on with rope (the Malli town, Arrian 6.9)',
  draw(pen) {
    const w = 10;
    // two rails, a little closer at the top
    const rails = new Path2D();
    strip([[1.6, 100], [2.2, 0]], [1.4, 1.1], rails);
    strip([[w - 1.6, 100], [w - 2.2, 0]], [1.4, 1.1], rails);
    pen.part(rails, 'wood');
    // the rungs, a hand's breadth thick, lashed at each end
    const rungs = new Path2D();
    const ties = new Path2D();
    for (let y = 96; y > 2; y -= 4.6) {
      const inset = 1.6 + (100 - y) * 0.006;
      rungs.rect(inset - 0.2, y - 0.45, w - 2 * inset + 0.4, 0.9);
      ties.rect(inset - 0.7, y - 0.8, 1.2, 1.6);
      ties.rect(w - inset - 0.5, y - 0.8, 1.2, 1.6);
    }
    pen.part(rungs, 'wood');
    pen.part(ties, 'rope');
    pen.line(rails, { w: 0.25, alpha: 0.5 });
  },
};

/* ------------------------------------------------------------------ the cloak over Darius */

const CLOAK: KitArt = {
  id: 'alexander-2-cloak',
  kind: 'prop',
  h: 0.5,
  aspect: 4.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "Alexander's red cloak laid over a body, the folds falling over its edges; drawn in the accent, the added red of red-figure (Plutarch, Alexander 43.5)",
  draw(pen) {
    // the cloth over the shape beneath it: the shoulders at the left, the feet at the right
    const cloth = smooth(
      [
        [8, 96, 1],
        [12, 60],
        [34, 30],
        [70, 22],
        [100, 34],
        [160, 30],
        [240, 26],
        [300, 30],
        [350, 38],
        [392, 30],
        [418, 44],
        [432, 70],
        [434, 96, 1],
        [380, 90],
        [330, 98],
        [260, 92],
        [190, 99],
        [120, 92],
        [60, 98],
      ],
      true,
    );
    pen.part(cloth, 'accent');
    // folds hanging from the ridge, and the border along the hem
    const folds = new Path2D();
    for (const [x0, y0, x1, y1] of [
      [60, 30, 48, 92],
      [110, 36, 116, 90],
      [170, 32, 160, 94],
      [228, 28, 236, 90],
      [290, 32, 282, 94],
      [350, 40, 360, 88],
      [400, 36, 410, 82],
    ] as const)
      curve([[x0, y0], [(x0 + x1) / 2 + 4, (y0 + y1) / 2], [x1, y1]], folds);
    pen.line(folds, { w: 1.6, alpha: 0.7 });
    const hem = new Path2D();
    curve([[10, 88], [60, 91], [120, 85], [190, 92], [260, 85], [330, 91], [380, 83], [432, 89]], hem);
    pen.line(hem, { w: 2.4, alpha: 0.85 });
    pen.line(cloth, { w: 1.2, alpha: 0.8 });
  },
};

/* ------------------------------------------------------------------ the dead, laid out */

const WHO = ['darius', 'hephaestion', 'alexander'] as const;
type Who = (typeof WHO)[number];

/** the looks of the shared cast (alexander.ts), for the three who are laid out in this half */
function laidLook(who: Who, seed: number): Look {
  const r = rng(seed * 7919 + 613);
  const still = { tilt: 0, nose: 'straight' as const, extras: [] };
  if (who === 'darius')
    return riderLook(r, {
      ...still,
      build: { tall: 1.04, broad: 1.04, belly: 0.1, woman: false, child: false },
      head: 'kidaris',
      headRole: 'gold',
      hair: 'long',
      beard: 'square',
      top: 'robe',
      topRole: 'accent',
      hem: 2,
      sleeves: 2,
      belt: 'sash',
      beltRole: 'gold',
      feet: 'shoe',
      feetRole: 'gold',
    });
  if (who === 'hephaestion')
    return riderLook(r, {
      ...still,
      build: { tall: 1.07, broad: 1, belly: 0, woman: false, child: false },
      hair: 'curls',
      top: 'tunic',
      topRole: 'cloth',
      hem: 0.6,
      cloak: { kind: 'chlamys', role: 'cloth2', len: 62 },
      belt: 'plain',
    });
  // Alexander in the white tunic and diadem of his last years
  return riderLook(r, {
    ...still,
    build: { tall: 0.96, broad: 1.01, belly: 0, woman: false, child: false },
    hair: 'long',
    crown: 'diadem',
    headRole: 'gold',
    top: 'tunic',
    topRole: 'pale',
    stripe: 'accent',
    hem: 0.95,
    sleeves: 2,
    belt: 'sash',
    beltRole: 'accent',
    cloak: { kind: 'chlamys', role: 'accent', len: 60 },
  });
}

/** the lock of hair swept up from his brow, as alexander.ts draws it */
function anastole(pen: Pen, b: Body): void {
  const H = (x: number, y: number): P => headPt(b, x, y);
  const lock = smooth([H(2.6, -19.6), H(5.4, -24.6), H(9.6, -25.2), H(11.6, -22.4), H(10.4, -18.6), H(8.6, -16.4), H(6.8, -17.6), H(4.6, -16.8)]);
  pen.part(lock, 'hair');
  pen.line(lock, { w: 0.6, alpha: 0.6 });
}

const LAID: KitArt = {
  id: 'alexander-2-laid',
  kind: 'figure',
  h: 2.6,
  aspect: 1,
  anchor: [0.5, 1],
  poses: { lie: 1 },
  options: { who: WHO },
  about:
    "one of the dead laid out on his back, arms at his sides, head to the left: Darius in his robe and tall crown (who darius), Hephaestion (hephaestion), or Alexander in the white tunic and diadem of his last years (alexander); the kit's own lying pose throws an arm up",
  draw(pen, o) {
    const v: V = o.v;
    const who: Who = (WHO as readonly string[]).includes(String(v.who)) ? (v.who as Who) : 'darius';
    const look = laidLook(who, o.seed);
    const p0 = posed('lie', 0, 1, look.kit);
    // arm angles are given as if he stood and turned with the torso: about 0 lays them along his sides
    const p = { ...p0, arms: [{ a: -1, b: 3 }, { a: 2, b: 6 }] as typeof p0.arms, grips: ['open', 'open'] as typeof p0.grips };
    const body = solve(p, dims(look.build));
    inCm(pen, 2.6, 1, [0.5, 1], (px) => {
      drawFigure(pen, body, look, px);
      if (who === 'alexander') anastole(pen, body);
    });
  },
};

/* ------------------------------------------------------------------ Babylon's gate, in the clay */

// the kit's gate is glazed blue with yellow beasts; a red-figure painter has only his clay and
// glaze, so the walls take the darker wash and the beasts the light clay
const ISHTAR = PLACES.find((a) => a.id === 'ishtar-gate');
const CLAY: Partial<Record<Role, Role>> = { stone: 'cloak', gold: 'gold' };
const ISHTAR_CLAY: KitArt | null = ISHTAR
  ? {
      ...ISHTAR,
      id: 'alexander-2-ishtar',
      about: "Babylon's Ishtar Gate as a red-figure painter would draw it: the kit's gate with its glazed blue and yellow left in the clay, the walls in the darker wash and the beasts in the light clay",
      draw(pen, o) {
        const clay: Pen = { ...pen, part: (path, role, opt) => pen.part(path, CLAY[role] ?? role, opt?.alpha !== undefined ? { alpha: opt.alpha } : undefined) };
        ISHTAR.draw(clay, o);
      },
    }
  : null;

export const ARTS: readonly KitArt[] = [HOLD_PROW, LADDER, CLOAK, LAID, ...(ISHTAR_CLAY ? [ISHTAR_CLAY] : [])];
