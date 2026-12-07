import { drawFigure, type Look } from '../figures/body';
import { circle, curve, oval, poly, rng as frng, smooth, strip, type P as Pt } from '../figures/geom';
import { coinShapes } from '../figures/coin';
import { dims, FOOT_POSES, posed, solve, type Body, type Pose } from '../figures/puppet';
import type { DrawOpts, KitArt, Pen, Role } from '../types';

/**
 * drawings made for Domitian's story, in the woodcut look. the device is the stone he had the
 * walls of his colonnades faced with, polished so that he could see what went on behind him
 * (Suetonius, Domitian 14): its panels can be left open, so what stands behind the wall shows in
 * them as a reflection would. with it: the emperor himself (a stylus for the flies),
 * the slabs and bare couches of the black dinner and the boys painted black (Dio 67.9), the
 * steward with the bandaged arm, the sundial of the fifth hour, the ladder the senators brought,
 * and an inscription with his name cut out. the kit finds this file by its glob.
 */

const P = (): Path2D => new Path2D();

function rect(p: Path2D, x: number, y: number, w: number, h: number): Path2D {
  p.rect(x, y, w, h);
  return p;
}

/* ------------------------------------------------------------------ letters */

// roman capitals as strokes on a grid 4 wide and 6 tall, y down
type Glyph = { readonly w: number; readonly s: readonly (readonly Pt[])[] };

const RING: Pt[] = Array.from({ length: 17 }, (_, i) => {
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
const BOWL: Pt[] = [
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
  F: { w: 3.4, s: [[[3.4, 0], [0, 0], [0, 6]], [[0, 2.9], [2.8, 2.9]]] },
  G: { w: 3.9, s: [[...C_ARC.slice(0, -1), [3.3, 5.6], [3.9, 4.9], [3.9, 3.5], [2.3, 3.5]]] },
  I: { w: 0.4, s: [[[0.2, 0], [0.2, 6]]] },
  L: { w: 3.2, s: [[[0, 0], [0, 6], [3.2, 6]]] },
  M: { w: 4.6, s: [[[0, 6], [0.35, 0], [2.3, 5.2], [4.25, 0], [4.6, 6]]] },
  N: { w: 3.9, s: [[[0, 6], [0, 0], [3.9, 6], [3.9, 0]]] },
  O: { w: 4, s: [RING] },
  P: { w: 3.6, s: [BOWL] },
  R: { w: 3.8, s: [BOWL, [[1.8, 3.1], [3.8, 6]]] },
  S: {
    w: 3.6,
    s: [[[3.5, 0.9], [2.7, 0.1], [1.6, 0], [0.6, 0.4], [0.3, 1.4], [0.8, 2.4], [2, 3], [3.1, 3.6], [3.6, 4.6], [3.3, 5.6], [2.3, 6], [1.1, 6], [0.1, 5.2]]],
  },
  T: { w: 4, s: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]] },
  V: { w: 4, s: [[[0, 0], [2, 6], [4, 0]]] },
  X: { w: 3.8, s: [[[0, 0], [3.8, 6]], [[3.8, 0], [0, 6]]] },
};

const GAP = 1.15;
const DOT = 2.2;
const SPACE = 2.4;

/** how wide a line of capitals 6 units tall measures at scale 1 */
function textWidth(text: string): number {
  let w = 0;
  for (const ch of text) w += ch === '.' ? DOT : ch === ' ' ? SPACE : (GLYPHS[ch]?.w ?? 3) + GAP;
  return Math.max(0, w - GAP);
}

/** capitals as filled strokes; a full stop is the round point cut between words */
function letters(text: string, x: number, y: number, size: number, weight = 0.6, out: Path2D = P()): Path2D {
  const k = size / 6;
  const hw = weight * k * 0.8;
  let cx = x;
  const dot = (px: number, py: number, r: number) => {
    out.moveTo(px + r, py);
    out.arc(px, py, r, 0, Math.PI * 2);
    out.closePath();
  };
  for (const ch of text) {
    if (ch === '.') {
      dot(cx + 0.9 * k, y + 3.1 * k, hw * 1.3);
      cx += DOT * k;
      continue;
    }
    if (ch === ' ') {
      cx += SPACE * k;
      continue;
    }
    const g = GLYPHS[ch];
    if (!g) {
      cx += 3 * k;
      continue;
    }
    for (const line of g.s) {
      const pts = line.map(([gx, gy]) => [cx + gx * k, y + gy * k] as Pt);
      for (let i = 0; i < pts.length; i++) {
        dot(pts[i][0], pts[i][1], hw);
        if (i === 0) continue;
        const [ax, ay] = pts[i - 1];
        const [bx, by] = pts[i];
        const len = Math.hypot(bx - ax, by - ay) || 1;
        const nx = (-(by - ay) / len) * hw;
        const ny = ((bx - ax) / len) * hw;
        // wound the same way as the dots, so overlaps fill and never cut holes
        out.moveTo(ax + nx, ay + ny);
        out.lineTo(ax - nx, ay - ny);
        out.lineTo(bx - nx, by - ny);
        out.lineTo(bx + nx, by + ny);
        out.closePath();
      }
    }
    cx += (g.w + GAP) * k;
  }
  return out;
}

/** a line of capitals centred on cx, shrunk to fit `max` units */
function centred(text: string, cx: number, y: number, size: number, max: number, weight = 0.6, out?: Path2D): { path: Path2D; x0: number; x1: number; size: number } {
  const s = Math.min(size, (max / Math.max(1, textWidth(text))) * 6);
  const w = textWidth(text) * (s / 6);
  return { path: letters(text, cx - w / 2, y + (size - s) / 2, s, weight, out), x0: cx - w / 2, x1: cx + w / 2, size: s };
}

/* ------------------------------------------------------------------ the polished wall */

/**
 * a stretch of the colonnade's inner wall: pilasters, a cornice and a plinth, and between them
 * panels of polished stone. mirror leaves the panels open, so figures set behind the wall (each
 * mirrored through its plane) show in them as reflections; behind those, a backing (part back)
 * stands for the reflected room. black is the dining room of Dio 67.9, black all over
 */
const WALL_W = 300;
const WALL: KitArt = {
  id: 'domitian-wall',
  kind: 'building',
  h: 7,
  aspect: WALL_W / 100,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { mirror: [true, false], scheme: ['pale', 'black'], part: ['wall', 'back'] },
  about:
    "Domitian's colonnade wall (Suetonius, Domitian 14): polished panels between pilasters, a cornice and a plinth. mirror leaves the panels open, so figures placed behind the wall, mirrored through its plane, show in them as reflections; part back is the reflected room behind them; scheme black is the black dining room. tiles side to side",
  draw(pen, o) {
    const black = o.v.scheme === 'black';
    const r = frng(o.seed * 31 + 7);
    const stone: Role = black ? 'dark' : 'stone';
    const face: Role = black ? 'dark' : 'marble';
    if (o.v.part === 'back') {
      // what the panels reflect: the room behind the viewer, dark in the polished stone, its
      // columns faint bands, so what stands in the light before the wall shows pale in it
      pen.part(rect(P(), 0, 0, WALL_W, 100), 'dark');
      if (black) return;
      const bands = P();
      for (let x = 18; x < WALL_W; x += 50) rect(bands, x + (r() - 0.5) * 4, 0, 11, 100);
      pen.part(bands, 'stone', { alpha: 0.35 });
      return;
    }
    const mirror = o.v.mirror !== false;
    const top = 9;
    const foot = 90;
    const pil = 10;
    const bays = 4;
    const bay = WALL_W / bays;
    // the panels first, under the frames
    for (let i = 0; i < bays; i++) {
      const x0 = i * bay + pil / 2 + 3;
      const x1 = (i + 1) * bay - pil / 2 - 3;
      const field = rect(P(), x0, top + 5, x1 - x0, foot - top - 9);
      // the polished stone: a mid tone; a mirror leaves the field open, for the backing and the
      // reflections behind the wall to show through (a half-clear fill would not: the paint's
      // outline is laid behind a whole drawing, and would fill it with ink)
      if (!mirror) pen.part(field, black ? 'dark' : 'stone');
      // the polish: long slanting gleams across each panel
      const gleam = P();
      const n = 3;
      for (let g = 0; g < n; g++) {
        const gx = x0 + (x1 - x0) * (0.12 + g * 0.3 + (r() - 0.5) * 0.08);
        const gw = 1.1 + r() * 1.6;
        poly([
          [gx, foot - 4],
          [gx + gw, foot - 4],
          [gx + gw + 16, top + 5],
          [gx + 16, top + 5],
        ], true, gleam);
      }
      const clip = field;
      pen.ctx.save();
      pen.ctx.clip(clip);
      // opaque: a half-clear part would get the paint's ink outline laid under it
      pen.part(gleam, black ? 'stone' : 'pale');
      // the stone's veins, faint
      const vein = P();
      for (let v = 0; v < 4; v++) {
        const vy = top + 10 + r() * (foot - top - 20);
        curve([
          [x0 - 2, vy],
          [x0 + (x1 - x0) * 0.3, vy + (r() - 0.5) * 10],
          [x0 + (x1 - x0) * 0.65, vy + (r() - 0.5) * 12],
          [x1 + 2, vy + (r() - 0.5) * 8],
        ], vein);
      }
      pen.line(vein, { w: 0.35, alpha: black ? 0.08 : 0.12 });
      pen.ctx.restore();
      // a thin moulded frame round the panel
      const frame = P();
      rect(frame, x0 - 2.2, top + 2.8, x1 - x0 + 4.4, foot - top - 4.6);
      frame.moveTo(x0, top + 5);
      frame.lineTo(x0, foot - 4);
      frame.lineTo(x1, foot - 4);
      frame.lineTo(x1, top + 5);
      frame.closePath();
      pen.part(frame, stone);
      pen.line(rect(P(), x0, top + 5, x1 - x0, foot - top - 9), { w: 0.5, alpha: 0.8 });
    }
    // the pilasters, fluted, with their capitals and bases
    for (let i = 0; i <= bays; i++) {
      const cx = i * bay;
      const shaft = rect(P(), cx - pil / 2, top, pil, foot - top);
      pen.part(shaft, face);
      const flutes = P();
      for (let f = 1; f < 4; f++) {
        flutes.moveTo(cx - pil / 2 + (pil * f) / 4, top + 6);
        flutes.lineTo(cx - pil / 2 + (pil * f) / 4, foot - 5);
      }
      pen.line(flutes, { w: 0.45, alpha: 0.7 });
      const cap = rect(P(), cx - pil / 2 - 2, top, pil + 4, 4.5);
      rect(cap, cx - pil / 2 - 1.5, foot - 4, pil + 3, 4);
      pen.part(cap, stone);
      pen.line(cap, { w: 0.45, alpha: 0.8 });
      pen.line(shaft, { w: 0.5, alpha: 0.9 });
    }
    // the cornice, with its dentils, and the plinth
    const cornice = rect(P(), 0, 0, WALL_W, top);
    pen.part(cornice, stone);
    const dent = P();
    for (let x = 1; x < WALL_W; x += 4.2) rect(dent, x, top - 3.4, 2.4, 3);
    pen.part(dent, 'dark', { alpha: 0.5 });
    const plinth = rect(P(), 0, foot, WALL_W, 100 - foot);
    pen.part(plinth, stone);
    const mould = P();
    mould.moveTo(0, foot + 2.5);
    mould.lineTo(WALL_W, foot + 2.5);
    mould.moveTo(0, 4);
    mould.lineTo(WALL_W, 4);
    pen.line(mould, { w: 0.5, alpha: 0.8 });
  },
};

/* ------------------------------------------------------------------ the black dinner */

/**
 * a slab cut like a gravestone, as Dio says stood by each guest with his name on it, and the
 * little lamp of a tomb before it. the name is left as marks too small to read; the stone heads
 * D M, to the spirits of the dead, as a Roman epitaph does. metal: the silver one sent home after
 */
const SLAB: KitArt = {
  id: 'domitian-slab',
  kind: 'prop',
  h: 1.1,
  aspect: 0.62,
  anchor: [0.5, 1],
  poses: { still: 1, burn: 4 },
  options: { lamp: [true, false], metal: [false, true] },
  about:
    'a slab cut like a gravestone with a guest’s name on it, and a tomb’s little lamp before it (Dio 67.9, the black dinner): a pediment, D M at its head, the name below in letters too small to read; burn moves the flame; metal makes it the silver one sent home with the gifts',
  draw(pen, o) {
    const r = frng(o.seed * 13 + 3);
    const role: Role = o.v.metal === true ? 'metal' : 'marble';
    // the stele: a pediment with corner ornaments, the shaft, a base
    const body = P();
    poly([
      [7, 98],
      [7, 22],
      [4, 22],
      [31, 4],
      [58, 22],
      [55, 22],
      [55, 98],
    ], true, body);
    pen.part(body, role);
    pen.line(body, { w: 0.7, alpha: 0.95 });
    const ped = P();
    poly([
      [11, 20],
      [31, 8.5],
      [51, 20],
    ], true, ped);
    pen.part(ped, 'dark', { alpha: 0.22 });
    pen.line(ped, { w: 0.5, alpha: 0.8 });
    const acro = P();
    circle(31, 7, 2.6, acro);
    circle(6, 20, 2.2, acro);
    circle(56, 20, 2.2, acro);
    pen.part(acro, role);
    pen.line(acro, { w: 0.45, alpha: 0.8 });
    // the field, sunk a little, and its words: D M, then the name
    const field = rect(P(), 12, 27, 38, 46);
    pen.part(field, 'dark', { alpha: 0.12 });
    pen.line(field, { w: 0.45, alpha: 0.7 });
    const ink = P();
    centred('D.M', 31, 30, 9, 30, 0.75, ink);
    // the name: two lines of capitals too small to read, a stroke for each letter
    for (let line = 0; line < 3; line++) {
      const y = 45 + line * 8.5;
      const n = line === 2 ? 5 : 7 + Math.floor(r() * 3);
      const lw = line === 2 ? 18 : 30;
      const x0 = 31 - lw / 2;
      for (let i = 0; i < n; i++) {
        const x = x0 + (i / Math.max(1, n - 1)) * lw;
        const kind = r();
        if (kind < 0.25) {
          circle(x, y + 2.6, 1.5, ink);
        } else {
          rect(ink, x - 0.55, y, 1.1, 5.2);
          if (kind > 0.6) rect(ink, x - 0.55, y, 2.6, 1.1);
        }
      }
    }
    pen.part(ink, 'dark');
    // the base step
    const base = rect(P(), 3, 92, 56, 8);
    pen.part(base, role);
    pen.line(base, { w: 0.6, alpha: 0.9 });
    if (o.v.lamp !== false) {
      // the clay lamp on the step, its nozzle toward the viewer's right, and its flame
      const lamp = P();
      smooth([
        [20, 92],
        [18, 88.5],
        [24, 86],
        [33, 86.4],
        [42, 87.2],
        [45, 88.6],
        [42, 90.6],
        [33, 92],
      ], true, lamp);
      pen.part(lamp, 'earth');
      pen.line(lamp, { w: 0.5, alpha: 0.9 });
      const f = o.frame % 4;
      const lean = [0, 1.2, -0.6, 0.8][f];
      const tall = [10, 11.5, 9.4, 10.8][f];
      const flame = P();
      smooth([
        [41.4, 86.6],
        [44.2, 84],
        [43.6 + lean, 86.6 - tall * 0.55],
        [43.2 + lean * 1.6, 86.6 - tall],
        [41.6, 86.6 - tall * 0.5],
        [40.2, 84.4],
      ], true, flame);
      pen.glow(43, 80, 16, pen.colour('fire'), 0.5);
      pen.part(flame, 'fire');
    }
  },
};

/** a bare couch, black as the floor it stands on (Dio: bare couches of the same colour) */
const COUCH: KitArt = {
  id: 'domitian-couch',
  kind: 'prop',
  h: 1.0,
  aspect: 2.3,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a bare dining couch painted black, no cushions, its high end to the left, for the black dinner (Dio 67.9); a thin lit edge along its top',
  draw(pen) {
    const W = 230;
    const frame = P();
    // the end board, the bed, the legs
    smooth([
      [8, 60, 1],
      [6, 30],
      [12, 14],
      [22, 12],
      [24, 20],
      [18, 30],
      [20, 52, 1],
    ], true, frame);
    rect(frame, 12, 50, W - 22, 14);
    for (const x of [16, W / 2 - 4, W - 26]) {
      frame.moveTo(x, 64);
      frame.lineTo(x + 9, 64);
      frame.lineTo(x + 7, 100);
      frame.lineTo(x + 2, 100);
      frame.closePath();
    }
    pen.part(frame, 'dark');
    // the lamplight along its top edge and its rail
    pen.part(strip([[14, 51], [W - 12, 51]], [1.6, 1.6]), 'pale', { alpha: 0.45 });
    pen.part(strip([[9, 46], [8, 30], [12, 18], [20, 13]], [1.4, 1.4, 1.2, 1]), 'pale', { alpha: 0.35 });
  },
};

/* ------------------------------------------------------------------ people */

type V = Readonly<Record<string, string | number | boolean>>;

/** a plain look every person here starts from */
function base(o: Partial<Look>): Look {
  return {
    build: { tall: 1, broad: 1, belly: 0.2, woman: false, child: false },
    nose: 'straight',
    old: false,
    hair: 'short',
    hairRole: 'hair',
    beard: 'none',
    head: 'none',
    headRole: 'pale',
    crest: 'none',
    crestRole: 'accent',
    crown: 'none',
    tilt: 0,
    top: 'tunic',
    topRole: 'pale',
    hem: 1.2,
    sleeves: 1,
    armour: 'none',
    armourRole: 'metal',
    beltRole: 'leather',
    drape: 'none',
    drapeRole: 'pale',
    feet: 'shoe',
    feetRole: 'leather',
    shield: 'none',
    shieldRole: 'metal',
    emblem: 'none',
    kit: { near: 'none', far: 'none' },
    standard: 'eagle',
    extras: [],
    seat: 'none',
    ...o,
  };
}

interface PersonDef {
  readonly id: string;
  readonly about: string;
  readonly h: number;
  readonly options?: Readonly<Record<string, readonly (string | number | boolean)[]>>;
  readonly poses?: Readonly<Record<string, number>>;
  readonly look: (v: V, r: () => number, pose: string) => Look;
  /** the pose to draw: the kit's own, changed as this person needs */
  readonly pose?: (name: string, frame: number, frames: number, look: Look, v: V) => Pose;
  /** drawn after the body, in its centimetres (feet at the origin) */
  readonly after?: (pen: Pen, b: Body, o: DrawOpts) => void;
  /** every part in one role (the boys painted black) */
  readonly all?: Role;
}

function personArt(def: PersonDef): KitArt {
  return {
    id: def.id,
    kind: 'figure',
    h: def.h,
    aspect: 1,
    anchor: [0.5, 1],
    poses: def.poses ?? FOOT_POSES,
    options: def.options,
    about: def.about,
    draw(pen, o) {
      const r = frng(o.seed * 7919 + def.id.length * 131 + 29);
      const look = def.look(o.v, r, o.pose);
      const d = dims(look.build);
      const frames = Math.max(1, o.frames);
      const pose = def.pose ? def.pose(o.pose, o.frame % frames, frames, look, o.v) : posed(o.pose, o.frame % frames, frames, look.kit, (r() - 0.5) * 4);
      const body = solve(pose, d);
      const ctx = pen.ctx;
      ctx.save();
      ctx.translate(50, 100);
      const k = 100 / (def.h * 100);
      ctx.scale(k, k);
      const p: Pen = def.all
        ? { ctx: pen.ctx, paint: pen.paint, u: pen.u, part: (path, _role, opt) => pen.part(path, def.all as Role, opt?.alpha !== undefined ? { alpha: opt.alpha } : undefined), line: pen.line.bind(pen), glow: pen.glow.bind(pen), colour: () => pen.colour(def.all as Role) }
        : pen;
      drawFigure(p, body, look, 1 / (pen.u * k));
      def.after?.(pen, body, o);
      ctx.restore();
    },
  };
}

/** the near arm moved: its wrist to `to` (torso centimetres, hip at the origin, y up negative) */
function withNear(p: Pose, to: Pt, c: number, grip: 'fist' | 'open' = 'fist'): Pose {
  return { ...p, arms: [{ to, c }, p.arms[1]], grips: [grip, p.grips[1]], items: [null, p.items[1]] };
}

// the stylus coming down: raised over his head, falling, the point in the table, held there.
// raised, the fist is held out before his face, so the point hangs clear of it
const STAB: readonly Pt[] = [
  [34, -94],
  [44, -66],
  [50, -40],
  [50, -37],
];

/**
 * Domitian as his coins show him: clean-shaven, the hooked nose, short hair, the laurel; in the
 * toga with its purple border, or the tunic he wore at home. stylus puts the sharpened pen in his
 * fist, point down; stab brings it down on the table (Suetonius, Domitian 3)
 */
const EMPEROR = personArt({
  id: 'domitian-emperor',
  h: 2.3,
  about:
    'Domitian as his coins show him: clean-shaven, a hooked nose, short hair and the laurel, in the toga with its purple border (dress tunic: at home); seat stool or throne for sit; stylus puts a sharpened stylus in his fist, point down, and stab brings it down on a table before him (Suetonius, Domitian 3); poised holds it raised, struck holds its point in the table',
  // poised and struck are the stab's first and third frames held, for a story to key the blow
  poses: { ...FOOT_POSES, stab: 4, poised: 1, struck: 1 },
  options: { dress: ['toga', 'tunic'], crown: ['laurel', 'none'], seat: ['none', 'stool', 'throne'], stylus: [false, true] },
  look(v) {
    const tunic = v.dress === 'tunic';
    const seat = (v.seat === 'stool' || v.seat === 'throne' ? v.seat : 'none') as Look['seat'];
    return base({
      build: { tall: 1.04, broad: 1, belly: 0.16, woman: false, child: false },
      nose: 'hooked',
      hair: 'short',
      crown: v.crown === 'none' ? 'none' : 'laurel',
      top: 'tunic',
      topRole: tunic ? 'cloth' : 'pale',
      hem: tunic ? 0.75 : 1.25,
      sleeves: 1,
      drape: tunic ? 'none' : 'toga',
      drapeRole: 'pale',
      stripe: 'accent',
      feet: 'shoe',
      feetRole: 'accent',
      kit: { near: 'none', far: tunic ? 'none' : 'toga' },
      seat,
    });
  },
  pose(name, frame, frames, look, v) {
    if (name === 'stab' || name === 'poised' || name === 'struck') {
      const sit = look.seat !== 'none';
      const p = posed(sit ? 'sit' : 'stand', 0, 1, look.kit, 0);
      const f = name === 'poised' ? 0 : name === 'struck' ? 2 : frame % STAB.length;
      return { ...withNear(p, STAB[f], 90 + f * 4), lean: p.lean + [-2, 2, 7, 7][f], head: p.head + [4, 6, 12, 12][f] };
    }
    const p = posed(name, frame, frames, look.kit, 0);
    return v.stylus === true && (name === 'stand' || name === 'sit') ? withNear(p, [20, -40], 80) : p;
  },
  after(pen, b, o) {
    if (o.v.stylus !== true && o.pose !== 'stab' && o.pose !== 'poised' && o.pose !== 'struck') return;
    // the stylus in the fist, point down: bronze, sharpened to a needle
    const [fx, fy] = b.arms[0].fist;
    const s = strip(
      [
        [fx, fy - 9],
        [fx, fy + 6],
        [fx, fy + 24],
      ],
      [3.6, 3, 0.6],
    );
    // pale, with its outline, so the thin thing reads against a dark wall
    pen.part(s, 'pale');
    pen.line(s, { w: 0.8, alpha: 1 });
  },
});

/** a boy painted black from head to foot (Dio 67.9): the whole figure in the dark role */
const SHADE = personArt({
  id: 'domitian-shade',
  h: 1.6,
  about: 'one of the boys painted black who danced round the guests at the black dinner and sat at their feet (Dio 67.9): a slim boy drawn all in the dark role, a silhouette with no line on it',
  all: 'dark',
  look(_v, r) {
    return base({
      build: { tall: 1.2 + r() * 0.08, broad: 0.92, belly: 0, woman: false, child: true },
      hair: 'curls',
      top: 'bare',
      hem: 0.25,
      sleeves: 0,
      feet: 'bare',
    });
  },
});

/**
 * Stephanus, the steward of Domitian's niece: for days before the murder he wore his left arm
 * bound up in wool as if it were hurt, with a dagger inside (Suetonius, Domitian 17). his near
 * arm here is the bound one, held to his chest; the other hand holds out the paper he brings
 */
const STEPHANUS = personArt({
  id: 'domitian-stephanus',
  h: 2.2,
  about:
    'Stephanus, the steward with his arm bound up in wool bandages, a dagger hidden in them (Suetonius, Domitian 17): a man in a tunic and short cloak, the bound forearm held across his chest, a folded paper held out in the other hand',
  look(_v, r) {
    return base({
      build: { tall: 0.98 + r() * 0.04, broad: 1.04, belly: 0.25, woman: false, child: false },
      nose: 'straight',
      hair: 'short',
      beard: 'short',
      top: 'tunic',
      topRole: 'cloth',
      hem: 0.7,
      sleeves: 1,
      belt: 'plain',
      cloak: { kind: 'back', role: 'cloak', len: 18 },
      feet: 'sandal',
      kit: { near: 'none', far: 'scroll' },
    });
  },
  pose(name, frame, frames, look) {
    const p = posed(name, frame, frames, look.kit, 0);
    if (name === 'walk' || name === 'stand' || name === 'point') return withNear(p, [16, -42], 110);
    return p;
  },
  after(pen, b) {
    // the wool wound round the forearm from the elbow to the knuckles, fat and pale
    const { elbow, wrist } = b.arms[0];
    const wrap = strip([elbow, [(elbow[0] + wrist[0]) / 2, (elbow[1] + wrist[1]) / 2], [wrist[0] + (wrist[0] - elbow[0]) * 0.18, wrist[1] + (wrist[1] - elbow[1]) * 0.18]], [11, 12.5, 10]);
    pen.part(wrap, 'pale');
    pen.line(wrap, { w: 0.9, alpha: 0.95 });
    const turns = P();
    for (let i = 1; i < 6; i++) {
      const u = i / 6;
      const x = elbow[0] + (wrist[0] - elbow[0]) * u * 1.12;
      const y = elbow[1] + (wrist[1] - elbow[1]) * u * 1.12;
      const a = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]) + Math.PI / 2 + 0.45;
      turns.moveTo(x - Math.cos(a) * 6, y - Math.sin(a) * 6);
      turns.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6);
    }
    pen.line(turns, { w: 0.7, alpha: 0.75 });
  },
});

/* ------------------------------------------------------------------ things */

/** a fly, much bigger than life so a picture can find it; fly beats its wings */
const FLY: KitArt = {
  id: 'domitian-fly',
  kind: 'animal',
  h: 0.06,
  aspect: 1.5,
  anchor: [0.5, 0.6],
  poses: { fly: 2, still: 1 },
  about: 'a house fly, drawn large enough for a picture to find it: dark body, big eyes, wings that beat in fly (Suetonius, Domitian 3)',
  draw(pen, o) {
    const up = o.pose === 'fly' && o.frame % 2 === 1;
    const wings = P();
    if (o.pose === 'fly') {
      oval(66, up ? 28 : 46, 28, 10, up ? -38 : -8, wings);
      oval(80, up ? 26 : 44, 24, 9, up ? -52 : -16, wings);
    } else {
      oval(56, 44, 34, 8, -6, wings);
    }
    pen.part(wings, 'pale', { alpha: 0.75 });
    pen.line(wings, { w: 1.2, alpha: 0.7 });
    const body = P();
    oval(70, 62, 30, 15, 4, body);
    circle(116, 56, 13, body);
    oval(98, 60, 12, 12, 0, body);
    pen.part(body, 'dark');
    const legs = P();
    for (const [x, d] of [
      [84, 8],
      [96, 4],
      [106, -2],
    ] as const) {
      legs.moveTo(x, 70);
      legs.lineTo(x - d, 92);
      legs.lineTo(x - d - 6, 98);
    }
    pen.line(legs, { w: 2.2, alpha: 1 });
  },
};

/** his writing table: wax tablets, and a row of flies he has already dealt with */
const TABLE: KitArt = {
  id: 'domitian-table',
  kind: 'prop',
  h: 0.95,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a small writing table on turned legs: open wax tablets on it, and laid out in a neat row the flies Domitian has stabbed (Suetonius, Domitian 3)',
  draw(pen) {
    const W = 150;
    const top = rect(P(), 4, 28, W - 8, 8);
    pen.part(top, 'wood');
    pen.line(top, { w: 0.7, alpha: 0.95 });
    const legs = P();
    for (const x of [14, W - 22]) {
      smooth([
        [x, 36],
        [x + 8, 36],
        [x + 6.5, 50],
        [x + 8.5, 62],
        [x + 6, 98, 1],
        [x + 2, 98, 1],
        [x - 0.5, 62],
        [x + 1.5, 50],
      ], true, legs);
    }
    pen.part(legs, 'wood');
    pen.line(legs, { w: 0.6, alpha: 0.9 });
    // the tablets, open on their hinge, at the far end: the near end is bare wood, where the
    // stylus comes down
    const tab = P();
    poly([
      [64, 28],
      [67, 21],
      [99, 21],
      [101, 28],
    ], true, tab);
    poly([
      [101, 28],
      [103, 21],
      [135, 21],
      [139, 28],
    ], true, tab);
    pen.part(tab, 'wood');
    pen.line(tab, { w: 0.5, alpha: 0.9 });
    const wax = P();
    poly([
      [69, 26.5],
      [71, 22.5],
      [97, 22.5],
      [98.5, 26.5],
    ], true, wax);
    poly([
      [103.5, 26.5],
      [105, 22.5],
      [133, 22.5],
      [135.5, 26.5],
    ], true, wax);
    pen.part(wax, 'dark', { alpha: 0.85 });
    // the flies, in a row
    const flies = P();
    for (let i = 0; i < 5; i++) {
      const x = 36 + i * 5.2;
      oval(x, 26.4, 1.9, 1.1, 0, flies);
      circle(x + 1.9, 26.2, 0.9, flies);
    }
    pen.part(flies, 'dark');
  },
};

/** a hemicycle sundial: the hollowed stone, its eleven hour lines, the gnomon's shadow on the fifth */
const SUNDIAL: KitArt = {
  id: 'domitian-sundial',
  kind: 'emblem',
  h: 1,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  options: { hour: [5, 6] },
  about:
    'a Roman sundial of the hollowed kind (a hemicycle): a block of stone cut away in a bowl, eleven lines dividing the daylight into twelve hours, the bronze gnomon, its shadow lying on the line that ends the hour given (fifth by default), that hour picked out in the accent (Suetonius, Domitian 16)',
  draw(pen, o) {
    const hour = o.v.hour === 6 ? 6 : 5;
    // the block, seen from the front, with its lion feet
    const block = P();
    poly([
      [10, 22],
      [90, 22],
      [92, 30],
      [90, 82],
      [10, 82],
      [8, 30],
    ], true, block);
    pen.part(block, 'stone');
    pen.line(block, { w: 0.8, alpha: 0.95 });
    const feet = P();
    smooth([
      [12, 82],
      [24, 82],
      [24, 92],
      [20, 95],
      [11, 95],
      [10, 90],
    ], true, feet);
    smooth([
      [76, 82],
      [88, 82],
      [90, 90],
      [89, 95],
      [80, 95],
      [76, 92],
    ], true, feet);
    pen.part(feet, 'stone');
    pen.line(feet, { w: 0.7, alpha: 0.9 });
    // the bowl cut into it
    const cx = 50;
    const cy = 30;
    const R = 34;
    const bowl = P();
    bowl.moveTo(cx - R, cy);
    bowl.arc(cx, cy, R, Math.PI, 0, true);
    bowl.closePath();
    pen.part(bowl, 'marble');
    pen.part(bowl, 'dark', { alpha: 0.12 });
    pen.line(bowl, { w: 0.8, alpha: 0.95 });
    // the hour: the wedge from line hour - 1 to line hour, in the accent
    // canvas angles run clockwise from +x with y down: the bowl hangs below the rim, the first
    // hour at the left (the morning sun throws the shadow west, onto the bowl's far side)
    const ang = (i: number) => Math.PI - (i / 12) * Math.PI;
    const wedge2 = P();
    wedge2.moveTo(cx, cy);
    for (let s = 0; s <= 8; s++) {
      const a = ang(hour - 1) + ((ang(hour) - ang(hour - 1)) * s) / 8;
      wedge2.lineTo(cx + Math.cos(a) * R * 0.96, cy + Math.sin(a) * R * 0.96);
    }
    wedge2.closePath();
    pen.part(wedge2, 'accent', { alpha: 0.85 });
    // the eleven lines
    const linesP = P();
    for (let i = 1; i < 12; i++) {
      const a = ang(i);
      linesP.moveTo(cx + Math.cos(a) * R * 0.16, cy + Math.sin(a) * R * 0.16);
      linesP.lineTo(cx + Math.cos(a) * R * 0.98, cy + Math.sin(a) * R * 0.98);
    }
    pen.line(linesP, { w: 0.7, alpha: 0.9 });
    // the gnomon's shadow, along the line that closes the hour
    const a = ang(hour);
    const sh = strip(
      [
        [cx, cy],
        [cx + Math.cos(a) * R * 0.94, cy + Math.sin(a) * R * 0.94],
      ],
      [2.6, 1.2],
    );
    pen.part(sh, 'dark');
    // the gnomon, a bronze rod over the bowl's middle
    const g = strip(
      [
        [cx - 3, cy - 1.6],
        [cx, cy],
        [cx + 1, cy + 3],
      ],
      [2.8, 2.4, 1.8],
    );
    pen.part(g, 'metal');
    pen.line(g, { w: 0.5, alpha: 0.9 });
  },
};

/** a long ladder, as the senators had brought in to pull his images down (Suetonius, Domitian 23) */
const LADDER: KitArt = {
  id: 'domitian-ladder',
  kind: 'prop',
  h: 4.6,
  aspect: 0.22,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a long wooden ladder, rails and rungs, standing upright (lean it with turn): the ladders the senators brought into the senate house to tear down his images (Suetonius, Domitian 23)',
  draw(pen) {
    const W = 22;
    const rails = P();
    rect(rails, 2, 0, 3, 100);
    rect(rails, W - 5, 0, 3, 100);
    pen.part(rails, 'wood');
    pen.line(rails, { w: 0.5, alpha: 0.9 });
    const rungs = P();
    for (let y = 5; y < 98; y += 7.4) rect(rungs, 3, y, W - 6, 1.6);
    pen.part(rungs, 'wood');
    pen.line(rungs, { w: 0.4, alpha: 0.85 });
  },
};

/* ------------------------------------------------------------------ his images */

/**
 * a gilded portrait shield, the kind hung up in a ruler's honour, with his laureate head as his
 * coins give it: the senators had his torn down in the senate house the day he died
 */
const CLIPEUS: KitArt = {
  id: 'domitian-clipeus',
  kind: 'prop',
  h: 1.4,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about: "a gilded portrait shield with Domitian's laureate head on it, as his coins show him: the shields and images the senators tore down in the senate house in 96 (Suetonius, Domitian 23); drawn in the accent, the print's gold",
  draw(pen) {
    const ctx = pen.ctx;
    const disc = circle(50, 50, 48);
    pen.part(disc, 'accent');
    pen.line(disc, { w: 1.2, alpha: 1 });
    const rim = P();
    rim.moveTo(91, 50);
    rim.arc(50, 50, 41, 0, Math.PI * 2);
    rim.closePath();
    pen.part(rim, 'dark', { alpha: 0.12 });
    pen.line(rim, { w: 0.8, alpha: 0.9 });
    const sh = coinShapes({ beard: 'none', hair: 'short', crown: 'laurel', nose: 'hooked', age: 'grown', face: 'lean', metal: 'gold' });
    ctx.save();
    ctx.translate(50, 50);
    ctx.scale(0.82, 0.82);
    ctx.translate(-50, -50);
    pen.part(sh.relief, 'accent');
    pen.part(sh.relief, 'dark', { alpha: 0.08 });
    pen.line(sh.face, { w: 1, alpha: 0.95 });
    if (sh.hair) pen.line(sh.hair, { w: 0.9, alpha: 0.85 });
    if (sh.crown) pen.line(sh.crown, { w: 0.9, alpha: 0.9 });
    pen.line(sh.lines, { w: 0.8, alpha: 0.85 });
    ctx.restore();
  },
};

/* ------------------------------------------------------------------ the inscription */

// his titles in 95 to 96: the fifteenth year of his tribune's power, the seventeenth consulship
const TITLE_LINES: readonly string[] = ['IMP.CAESARI.DIVI.VESPASIANI.F', 'DOMITIANO.AVG.GERMANICO', 'PONTIFICI.MAXIMO.TRIB.POTEST.XV', 'COS.XVII.CENSORI.PERPETVO.P.P'];

/**
 * a dedication to Domitian cut in marble, the kind set up all over the empire, and after the
 * senate's decree of 96 (Suetonius, Domitian 23) the same stone with his name hacked out of it
 */
const TITULUS: KitArt = {
  id: 'domitian-titulus',
  kind: 'prop',
  h: 1.5,
  aspect: 2.3,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { erased: [false, true] },
  about:
    'a marble dedication to Domitian in four lines of capitals (IMP CAESARI DIVI VESPASIANI F / DOMITIANO AVG GERMANICO / ...); erased hacks his name out of the second line as the senate ordered in 96, leaving a rough, pitted gap (Suetonius, Domitian 23)',
  draw(pen, o) {
    const W = 230;
    const r = frng(o.seed * 17 + 5);
    // the slab and its moulded frame
    const slab = rect(P(), 0, 0, W, 100);
    pen.part(slab, 'marble');
    pen.line(slab, { w: 0.8, alpha: 0.95 });
    const inner = rect(P(), 9, 9, W - 18, 82);
    const frame = P();
    rect(frame, 0, 0, W, 100);
    frame.moveTo(9, 91);
    frame.lineTo(W - 9, 91);
    frame.lineTo(W - 9, 9);
    frame.lineTo(9, 9);
    frame.closePath();
    pen.part(frame, 'stone', { alpha: 0.5 });
    pen.line(rect(P(), 5, 5, W - 10, 90), { w: 0.6, alpha: 0.8 });
    pen.line(inner, { w: 0.6, alpha: 0.9 });
    // weathering: a few faint stains and a crack
    const crack = P();
    curve([
      [W * 0.72, 0],
      [W * 0.7, 12],
      [W * 0.74, 22],
      [W * 0.71, 30],
    ], crack);
    pen.line(crack, { w: 0.5, alpha: 0.6 });
    // the four lines, the first two biggest, as dedications set them
    const sizes = [11, 11, 8.6, 8.6];
    const ys = [17, 35, 55, 71];
    const ink = P();
    const erased = o.v.erased === true;
    for (let i = 0; i < TITLE_LINES.length; i++) {
      const t = TITLE_LINES[i];
      if (i === 1 && erased) {
        // the name gone; the rest of the line kept where it was cut
        const full = textWidth(t);
        const s = Math.min(sizes[i], ((W - 40) / full) * 6);
        const x0 = W / 2 - (full * s) / 12;
        const nameW = textWidth('DOMITIANO.') * (s / 6);
        letters(t.slice('DOMITIANO.'.length), x0 + nameW + (s / 6) * GAP, ys[i], s, 0.46, ink);
        continue;
      }
      centred(t, W / 2, ys[i], sizes[i], W - 40, 0.46, ink);
    }
    pen.part(ink, 'dark', { alpha: 0.92 });
    if (erased) {
      const full = textWidth(TITLE_LINES[1]);
      const s = Math.min(sizes[1], ((W - 40) / full) * 6);
      const x0 = W / 2 - (full * s) / 12;
      const g = { x0: x0 - 2, x1: x0 + textWidth('DOMITIANO') * (s / 6) + 1, y: ys[1], size: s };
      // the chisel's work: a sunk, rough band, pitted and scored, deeper than the letters were
      const band = P();
      const pts: Pt[] = [];
      const n = 14;
      for (let i = 0; i <= n; i++) pts.push([g.x0 + ((g.x1 - g.x0) * i) / n, g.y - 2.2 + (r() - 0.5) * 1.6]);
      for (let i = n; i >= 0; i--) pts.push([g.x0 + ((g.x1 - g.x0) * i) / n, g.y + g.size + 2 + (r() - 0.5) * 1.6]);
      poly(pts, true, band);
      pen.part(band, 'stone');
      pen.part(band, 'dark', { alpha: 0.3 });
      const pits = P();
      for (let i = 0; i < 46; i++) {
        const x = g.x0 + r() * (g.x1 - g.x0);
        const y = g.y - 1 + r() * (g.size + 2);
        oval(x, y, 0.7 + r() * 1.3, 0.5 + r() * 0.8, r() * 180, pits);
      }
      pen.part(pits, 'dark', { alpha: 0.7 });
      const scores = P();
      for (let i = 0; i < 18; i++) {
        const x = g.x0 + r() * (g.x1 - g.x0);
        const y = g.y + r() * g.size;
        scores.moveTo(x, y);
        scores.lineTo(x + 2 + r() * 3, y + (r() - 0.5) * 3);
      }
      pen.line(scores, { w: 0.5, alpha: 0.8 });
      // a ghost of one letter the masons missed, as on many such stones
      const ghost = letters('D', g.x0 + 3, g.y, g.size, 0.3);
      pen.part(ghost, 'dark', { alpha: 0.22 });
    }
  },
};

export const ARTS: readonly KitArt[] = [WALL, SLAB, COUCH, EMPEROR, SHADE, STEPHANUS, FLY, TABLE, SUNDIAL, LADDER, CLIPEUS, TITULUS];
