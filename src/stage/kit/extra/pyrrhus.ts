import { drawFigure, type Look } from '../figures/body';
import { circle, curve, rng as frng, smooth, strip, type P } from '../figures/geom';
import { dims, FOOT_POSES, headPt, posed, solve, type ArmSpec, type Body, type Pose } from '../figures/puppet';
import type { DrawOpts, KitArt, Pen, Role } from '../types';
import { P as path } from '../world/g';

/**
 * drawings for Pyrrhus's story, which the shared kit doesn't have: the king in the helmet that
 * told everyone who he was (a tall crest and a goat's horns, Plutarch, Pyrrhus 11), the old
 * woman of Argos with her roof tile, the tile itself, the tile in her own hands in first person,
 * the curtain the elephant hid behind for Fabricius, and a grave stele for the street he fell in.
 * the tile is drawn in the accent role, so on the vase it is the one thing in added red.
 */

type V = Readonly<Record<string, string | number | boolean>>;

/** a plain look every person here starts from */
function base(o: Partial<Look>): Look {
  return {
    build: { tall: 1, broad: 1, belly: 0.15, woman: false, child: false },
    nose: 'straight',
    old: false,
    hair: 'short',
    hairRole: 'hair',
    beard: 'none',
    head: 'none',
    headRole: 'metal',
    crest: 'none',
    crestRole: 'accent',
    crown: 'none',
    tilt: 0,
    top: 'tunic',
    topRole: 'cloth',
    hem: 0.6,
    sleeves: 1,
    armour: 'none',
    armourRole: 'metal',
    beltRole: 'leather',
    drape: 'none',
    drapeRole: 'cloth',
    feet: 'sandal',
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
  readonly poses: Readonly<Record<string, number>>;
  readonly options?: Readonly<Record<string, readonly (string | number | boolean)[]>>;
  readonly look: (v: V, r: () => number, pose: string) => Look;
  /** the pose itself, when the puppet's own poses don't have it (undefined: the puppet's) */
  readonly pose?: (name: string, frame: number, frames: number, look: Look) => Pose | undefined;
  /** drawn after the body, in its centimetres (feet at the origin) */
  readonly after?: (pen: Pen, b: Body, o: DrawOpts, look: Look) => void;
  /** her skin in added white, as a black-figure painter gives every woman's */
  readonly pale?: boolean;
}

/** the same pen, with skin laid in the pale role (added white on a vase; the paint decides) */
function paleSkin(pen: Pen): Pen {
  return { ...pen, part: (path, role, o) => pen.part(path, role === 'skin' ? 'pale' : role, o) };
}

function personArt(def: PersonDef): KitArt {
  return {
    id: def.id,
    kind: 'figure',
    h: def.h,
    aspect: 1,
    anchor: [0.5, 1],
    poses: def.poses,
    options: def.options,
    about: def.about,
    draw(pen, o) {
      const r = frng(o.seed * 7919 + def.id.length * 131 + 43);
      const look = def.look(o.v, r, o.pose);
      const d = dims(look.build);
      const frames = Math.max(1, o.frames);
      const p = def.pose?.(o.pose, o.frame % frames, frames, look) ?? posed(o.pose, o.frame % frames, frames, look.kit, (r() - 0.5) * 4);
      const body = solve(p, d);
      const ctx = pen.ctx;
      ctx.save();
      ctx.translate(50, 100);
      const k = 100 / (def.h * 100);
      ctx.scale(k, k);
      drawFigure(def.pale ? paleSkin(pen) : pen, body, look, 1 / (pen.u * k));
      def.after?.(pen, body, o, look);
      ctx.restore();
    },
  };
}

/* ------------------------------------------------------------------ the king */

/** one goat's horn on the helmet, in the head's frame: up from the bowl and swept back */
function horn(pen: Pen, b: Body, dx: number, dy: number, role: Role): void {
  const H = (x: number, y: number): P => headPt(b, x + dx, y + dy);
  // forward of the plume and over it, so the two read apart: black horns, a red crest
  const pts: P[] = [H(5, -15), H(12, -22), H(17, -32), H(17.4, -43), H(12.4, -51.6), H(4.6, -55), H(-3, -53.4)];
  const p = strip(pts, [6.4, 5.8, 5, 4.2, 3.2, 2, 0.6]);
  pen.part(p, role);
  // the ridges across a goat's horn
  const ridges = path();
  for (let i = 1; i < 6; i++) {
    const a = pts[i];
    const q = pts[i + 1];
    const nx = -(q[1] - a[1]);
    const ny = q[0] - a[0];
    const n = Math.hypot(nx, ny) || 1;
    const w = [5.8, 5, 4.2, 3.2, 2][i - 1] * 0.45;
    curve(
      [
        [a[0] + (nx / n) * w, a[1] + (ny / n) * w],
        [a[0] - (nx / n) * w, a[1] - (ny / n) * w],
      ],
      ridges,
    );
  }
  pen.line(ridges, { w: 0.8, alpha: 0.8 });
}

const DRESS = ['armour', 'robe'] as const;

const KING = personArt({
  id: 'pyrrhus-king',
  h: 2.5,
  poses: { ...FOOT_POSES, stunned: 1 },
  about:
    "Pyrrhus of Epirus: a short beard and a hooked nose as his coins show him, a muscled cuirass and a cloak, and the helmet everyone knew him by, its tall crest and a goat's horns (Plutarch, Pyrrhus 11); helmet false bares his head, dress robe puts him in a long robe and mantle for the table, shield gives him the round shield; stunned has him sunk to one knee, a hand to his head and the other on the ground, his spear dropped, as he was after the tile (Plutarch, Pyrrhus 34)",
  options: { helmet: [true, false], dress: DRESS, shield: [false, true] },
  look(v) {
    const robe = v.dress === 'robe';
    const helmet = v.helmet !== false && !robe;
    const shield = v.shield === true && !robe;
    return base({
      build: { tall: 1.05, broad: 1.06, belly: 0.05, woman: false, child: false },
      nose: 'hooked',
      hair: 'curls',
      beard: 'short',
      head: helmet ? 'attic' : 'none',
      headRole: 'gold',
      crest: helmet ? 'plume' : 'none',
      crestRole: 'accent',
      top: robe ? 'robe' : 'tunic',
      topRole: robe ? 'cloth' : 'accent',
      hem: robe ? 2 : 0.45,
      sleeves: robe ? 1 : 0,
      armour: robe ? 'none' : 'muscle',
      armourRole: 'gold',
      pteruges: robe ? undefined : 'pale',
      greaves: robe ? undefined : 'gold',
      cloak: robe ? undefined : { kind: 'chlamys', role: 'cloak', len: 0.9 },
      drape: robe ? 'pallium' : 'none',
      drapeRole: 'cloth2',
      feet: robe ? 'shoe' : 'sandal',
      shield: shield ? 'round' : 'none',
      shieldRole: 'gold',
      emblem: shield ? 'star' : 'none',
      kit: robe ? { near: 'none', far: 'none' } : { near: 'spear', far: shield ? 'shield' : 'none', shieldOut: 27 },
      seat: robe ? 'stool' : 'none',
    });
  },
  pose(name, frame, frames, look) {
    if (name !== 'stunned') return undefined;
    // sunk on one knee and bowed forward, one hand to the back of his head and the other down on
    // the ground to hold himself up: the spear is gone from his hand
    const p = posed('kneel', frame, frames, look.kit, 0);
    return { ...p, lean: 24, neck: 22, head: 16, arms: [{ world: [44, -4], bend: 1 }, { to: [2, -74], bend: 1 }], grips: ['flat', 'open'], items: [null, null] };
  },
  after(pen, b, _o, look) {
    if (look.head !== 'attic') return;
    // the far horn a little back and up, then the near one over it
    horn(pen, b, -2.6, 0.8, 'dark');
    horn(pen, b, 0, 0, 'metal');
  },
});

/* ------------------------------------------------------------------ the tile */

/**
 * a curved roof tile in profile, as a slab with a raised edge: centre c, length len, the angle of
 * its length in degrees. drawn in the accent role
 */
function tileSide(pen: Pen, c: P, len: number, deg: number, thick: number): void {
  const a = (deg * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const nx = -uy;
  const ny = ux;
  const at = (s: number, t: number): P => [c[0] + ux * s + nx * t, c[1] + uy * s + ny * t];
  const sag = len * 0.06;
  const half = len / 2;
  // the top edge bows up a little (the tile's curve), the underside follows it
  const top: P[] = [at(-half, -thick / 2), at(-half * 0.5, -thick / 2 - sag * 0.75), at(0, -thick / 2 - sag), at(half * 0.5, -thick / 2 - sag * 0.75), at(half, -thick / 2)];
  const bot: P[] = [at(half, thick / 2), at(half * 0.5, thick / 2 - sag * 0.75), at(0, thick / 2 - sag), at(-half * 0.5, thick / 2 - sag * 0.75), at(-half, thick / 2)];
  const p = smooth([...top, ...bot]);
  pen.part(p, 'accent');
  // the raised rim along its length, and the potter's cut at the ends
  const lines = path();
  curve([at(-half * 0.92, -thick * 0.1), at(0, -thick * 0.1 - sag), at(half * 0.92, -thick * 0.1)], lines);
  curve([at(-half * 0.8, thick * 0.22), at(-half * 0.8, -thick * 0.3 - sag * 0.6)], lines);
  curve([at(half * 0.8, thick * 0.22), at(half * 0.8, -thick * 0.3 - sag * 0.6)], lines);
  pen.line(lines, { w: Math.max(0.5, thick * 0.08), alpha: 0.7 });
}

const TILE: KitArt = {
  id: 'pyrrhus-tile',
  kind: 'prop',
  h: 0.36,
  aspect: 2,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about: "the roof tile the old woman of Argos threw (Plutarch, Pyrrhus 34): a curved clay tile seen from the side, in the accent colour (added red on a vase); its anchor is its middle, so it can turn as it falls",
  draw(pen) {
    tileSide(pen, [100, 52], 176, 0, 26);
  },
};

/* ------------------------------------------------------------------ the women of Argos */

/** their arms for each pose, in the torso's frame (hip at the origin, the shoulder at 1.5, -50) */
const WOMAN_ARMS: Readonly<Record<string, { arms: readonly [ArmSpec, ArmSpec]; lean: number }>> = {
  stand: { arms: [{ to: [19, -32], bend: 1 }, { to: [15, -30], bend: 1 }], lean: 2 },
  lift: { arms: [{ to: [9, -104], bend: 0.6 }, { to: [1, -103], bend: 0.6 }], lean: -6 },
  throw: { arms: [{ to: [44, -70], bend: 0.3 }, { to: [40, -74], bend: 0.3 }], lean: 14 },
  // both hands to the head, as the mourners round a bier do on every vase that shows a laying-out
  mourn: { arms: [{ to: [11, -80], bend: 1 }, { to: [4, -83], bend: 1 }], lean: 4 },
  // watching the street: a hand up at her brow
  watch: { arms: [{ to: [12, -72], bend: 1 }, { to: [16, -28], bend: 1 }], lean: 3 },
};

const WOMAN = personArt({
  id: 'pyrrhus-woman',
  h: 2.2,
  pale: true,
  poses: { stand: 1, lift: 1, throw: 1, mourn: 1, watch: 1 },
  options: { old: [false, true], tile: [false, true], veil: [true, false] },
  about:
    "a woman of Argos as a black-figure painter draws her, her face and hands in added white, in a long robe and mantle: old true is the old woman of Plutarch, Pyrrhus 34, and tile true puts the roof tile in her hands (stand holds it at her breast, lift raises it over her head, throw has let it go); mourn raises both hands to her head, as mourners at a laying-out do, watch shades her eyes",
  look(v, r) {
    const old = v.old === true;
    return base({
      build: { tall: old ? 0.94 : 0.97, broad: old ? 0.98 : 0.92, belly: old ? 0.35 : 0.15, woman: true, child: false },
      old,
      nose: r() > 0.5 ? 'hooked' : 'straight',
      hair: 'bun',
      head: v.veil === false ? 'none' : 'veil',
      headRole: 'cloth2',
      top: 'robe',
      topRole: 'cloth',
      hem: 2,
      sleeves: 2,
      drape: 'palla',
      drapeRole: 'cloth2',
      feet: 'shoe',
    });
  },
  pose(name, frame, frames, look) {
    const spec = WOMAN_ARMS[name] ?? WOMAN_ARMS.stand;
    const p = posed('stand', frame, frames, look.kit, 0);
    return { ...p, lean: spec.lean, arms: spec.arms, grips: ['fist', 'fist'], items: [null, null] };
  },
  after(pen, b, o) {
    if (o.v.tile !== true || (o.pose !== 'stand' && o.pose !== 'lift')) return;
    const [a, c] = [b.arms[0].fist, b.arms[1].fist];
    const mid: P = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - 4];
    // held across her hands, a little longer than her shoulders are wide
    tileSide(pen, mid, 64, o.pose === 'lift' ? -8 : -4, 13);
  },
});

/* ------------------------------------------------------------------ Antigonus */

/**
 * Antigonus Gonatas, king of Macedon, who was shown the head of Pyrrhus and "covering his face
 * with his cloak burst into tears" (Plutarch, Pyrrhus 34). a man, so in the black glaze, with the
 * white diadem a king wears; grieve bows his head into the crook of his raised arm, the cloak's
 * edge hanging from that hand over his face
 */
const ANTIGONUS = personArt({
  id: 'pyrrhus-antigonus',
  h: 2.5,
  poses: { stand: 1, walk: 8, kneel: 1, grieve: 1 },
  about:
    'Antigonus Gonatas, king of Macedon, as a black-figure painter draws a king: a diadem, a full beard, a cuirass and a long cloak; grieve bows his head and draws the cloak over his face with his raised arm, as he did over the head of Pyrrhus (Plutarch, Pyrrhus 34)',
  look() {
    return base({
      build: { tall: 1.03, broad: 1.04, belly: 0.12, woman: false, child: false },
      nose: 'straight',
      hair: 'curls',
      beard: 'full',
      crown: 'diadem',
      top: 'tunic',
      hem: 0.5,
      sleeves: 0,
      armour: 'muscle',
      pteruges: 'cloth2',
      cloak: { kind: 'chlamys', role: 'cloak', len: 1.1 },
      feet: 'sandal',
    });
  },
  pose(name, frame, frames, look) {
    if (name !== 'grieve') return undefined;
    const p = posed('stand', frame, frames, look.kit, 0);
    // the near forearm up across his eyes, the far hand gathering the cloak at his chest
    return { ...p, lean: 8, neck: 20, head: 18, arms: [{ to: [20, -70], bend: 1 }, { to: [12, -40], bend: 1 }], grips: ['fist', 'fist'], items: [null, null] };
  },
  after(pen, b, o) {
    if (o.pose !== 'grieve') return;
    // the cloak's edge drawn up in the raised hand and falling over his face and chest
    const f = b.arms[0].fist;
    const fold = smooth([[f[0] + 4, f[1] - 3], [f[0] - 6, f[1] - 2], [f[0] - 13, f[1] + 10], [f[0] - 11, f[1] + 30], [f[0] - 2, f[1] + 34], [f[0] + 5, f[1] + 18]]);
    pen.part(fold, 'cloak');
    const l = path();
    curve([[f[0] - 4, f[1] + 1], [f[0] - 9, f[1] + 14], [f[0] - 7, f[1] + 29]], l);
    curve([[f[0] + 1, f[1] + 2], [f[0] - 2, f[1] + 16], [f[0] + 1, f[1] + 26]], l);
    pen.line(l, { w: 0.8, alpha: 0.85 });
  },
});

/* ------------------------------------------------------------------ in her hands */

const W = 178;

/** a line painted in the glaze over added white, where a scratched line would not show */
function glazeLine(pen: Pen, path: Path2D, w: number, alpha = 0.85): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = pen.colour('dark');
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(path);
  ctx.restore();
}

/**
 * an old woman's hand seen from behind, as your own are, in added white as a painter gives a
 * woman's skin, its lines painted on in glaze: `at` is where it holds (the tile's edge), side 1
 * the right hand. drawn in the hand's own frame, the right one's, and mirrored for the left: the
 * sleeve comes up from the lower corner, the fingers curl over the edge toward the middle and the
 * thumb stays outside. open: let go, the fingers spread
 */
function hand(pen: Pen, at: P, side: -1 | 1, open: boolean, s = 1): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(at[0], at[1]);
  ctx.scale(side * s, s);
  // the sleeve, and its border in added red on the vase
  pen.part(strip([[34, 62], [9, 14]], [19, 13], undefined, false), 'cloth');
  pen.part(strip([[13.4, 21.6], [9.6, 14.2]], [14.6, 13.4], undefined, false), 'cloth2');
  const lines = path();
  if (open) {
    pen.part(smooth([[1, 3], [3.6, -5], [10, -7.6], [15.6, -4.6], [16.4, 5], [11.4, 11.6], [4, 11]]), 'pale');
    // the fingers reaching on, a little apart and a little curled, the moment the weight has left
    // them: seen from behind and pointing away, so short, with a crease at each middle joint
    const tips: readonly P[] = [[-1.8, -15.4], [3, -18], [8.6, -18.2], [13.8, -15.6]];
    tips.forEach((tip, i) => {
      const base: P = [3.6 + i * 3.5, -5.2 + Math.abs(i - 1.5) * 0.7];
      const mid: P = [base[0] * 0.45 + tip[0] * 0.55, (base[1] + tip[1]) / 2 - 0.5];
      const finger = strip([base, mid, tip], [3.9, 3.3, 2.5]);
      pen.part(finger, 'pale');
      lines.addPath(finger);
      curve([[mid[0] - 1.3, mid[1] + 0.5], [mid[0], mid[1] - 0.2], [mid[0] + 1.3, mid[1] + 0.5]], lines);
    });
    const thumb = strip([[13.4, 4], [18.4, -0.4], [20.4, -5]], [4.2, 3.5, 2.7]);
    pen.part(thumb, 'pale');
    lines.addPath(thumb);
  } else {
    // the back of the hand below the edge, the fingers bent over it, the thumb outside
    pen.part(smooth([[0, 1], [6, -3.4], [13, -2.4], [16.4, 4], [14, 11.6], [7, 13.6], [1.4, 9]]), 'pale');
    for (let i = 0; i < 4; i++) {
      const y = -2.6 + i * 3.3;
      pen.part(strip([[4, y + 1], [-0.6, y - 0.6], [-5.4, y + 0.6]], [3.6, 3.4, 3]), 'pale');
      if (i > 0) curve([[3.6, y - 0.6], [-0.4, y - 2.2], [-5, y - 1.2]], lines);
    }
    pen.part(strip([[14, 8], [17.6, 15], [15.6, 20]], [4.6, 4, 3.2]), 'pale');
    // where the bent fingers meet the back of the hand
    curve([[3.4, -1.6], [3.8, 9.2]], lines);
  }
  glazeLine(pen, lines, 0.55, 0.7);
  ctx.restore();
}

/** a curved tile seen end on, from behind: an arch with its hollow under it */
function tileEnd(pen: Pen, cx: number, cy: number, w: number, h: number): void {
  const half = w / 2;
  const t = h * 0.22;
  // the tile, and the shadowed hollow under its arch
  const shape = smooth([[cx - half, cy + h * 0.5], [cx - half * 0.98, cy - h * 0.05], [cx - half * 0.7, cy - h * 0.42], [cx, cy - h * 0.56], [cx + half * 0.7, cy - h * 0.42], [cx + half * 0.98, cy - h * 0.05], [cx + half, cy + h * 0.5], [cx + half - t, cy + h * 0.5], [cx + half * 0.98 - t, cy + t * 0.2], [cx + half * 0.66, cy - h * 0.42 + t], [cx, cy - h * 0.56 + t], [cx - half * 0.66, cy - h * 0.42 + t], [cx - half * 0.98 + t, cy + t * 0.2], [cx - half + t, cy + h * 0.5]]);
  pen.part(shape, 'accent');
  // its length going away from you: the top's curve again, smaller, behind
  const back = smooth([[cx - half * 0.86, cy + h * 0.1], [cx - half * 0.6, cy - h * 0.62], [cx, cy - h * 0.8], [cx + half * 0.6, cy - h * 0.62], [cx + half * 0.86, cy + h * 0.1], [cx + half * 0.7, cy - h * 0.28], [cx, cy - h * 0.5], [cx - half * 0.7, cy - h * 0.28]]);
  pen.part(back, 'accent', { alpha: 0.92 });
  const l = path();
  curve([[cx - half * 0.86, cy + h * 0.1], [cx - half * 0.7, cy - h * 0.28], [cx, cy - h * 0.5], [cx + half * 0.7, cy - h * 0.28], [cx + half * 0.86, cy + h * 0.1]], l);
  curve([[cx - half * 0.7, cy - h * 0.42], [cx - half * 0.6, cy - h * 0.62]], l);
  curve([[cx + half * 0.7, cy - h * 0.42], [cx + half * 0.6, cy - h * 0.62]], l);
  pen.line(l, { w: 0.7, alpha: 0.75 });
}

/** the eave of her roof along the foot of the view: cover tiles ending in palmette antefixes */
function eave(pen: Pen): void {
  const y0 = 93;
  const roof = path();
  roof.rect(-4, y0, W + 8, 12);
  pen.part(roof, 'earth');
  const n = 9;
  const ante = path();
  const lines = path();
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * W;
    // a palmette: a fan of leaves over a pair of scrolls
    ante.addPath(smooth([[x - 7, y0 + 2], [x - 8, y0 - 4], [x - 6.5, y0 - 9], [x - 3, y0 - 12.4], [x, y0 - 13.4], [x + 3, y0 - 12.4], [x + 6.5, y0 - 9], [x + 8, y0 - 4], [x + 7, y0 + 2]]));
    for (let j = -3; j <= 3; j++) curve([[x + j * 0.9, y0 - 1], [x + j * 2.1, y0 - 10.6 + Math.abs(j) * 0.9]], lines);
    circle(x - 3.2, y0 - 0.6, 1.4, lines);
    circle(x + 3.2, y0 - 0.6, 1.4, lines);
  }
  pen.part(ante, 'earth');
  curve([[-4, y0 + 2.4], [W + 4, y0 + 2.4]], lines);
  pen.line(lines, { w: 0.55, alpha: 0.75 });
}

const HOLD_TILE: KitArt = {
  id: 'pyrrhus-hold-tile',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { hold: 1, lift: 1, thrown: 1 },
  about:
    "first person on a roof in Argos, 272 BCE: the eave's palmette tiles along the foot of the view and a curved roof tile in two old hands (Plutarch, Pyrrhus 34); lift raises it to throw, thrown has let it go, the hands open",
  draw(pen, o) {
    const cx = W / 2;
    eave(pen);
    if (o.pose === 'thrown') {
      hand(pen, [cx - 25, 86], -1, true, 0.8);
      hand(pen, [cx + 25, 85], 1, true, 0.8);
      return;
    }
    const lift = o.pose === 'lift';
    const cy = lift ? 52 : 79;
    const w = lift ? 54 : 50;
    const h = lift ? 25 : 23;
    tileEnd(pen, cx, cy, w, h);
    hand(pen, [cx - w / 2, cy + 1], -1, false, 1.1);
    hand(pen, [cx + w / 2, cy + 1], 1, false, 1.1);
  },
};

/* ------------------------------------------------------------------ a house of Argos */

const HOUSE: KitArt = {
  id: 'pyrrhus-house',
  kind: 'building',
  h: 5.8,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "a house of Argos as a black-figure painter draws a building, as on the fountain-house vases: the wall left in the bare clay with its courses of squared stone painted in, black corner posts, door and high window, a low tiled roof with palmette antefixes along its eave; a woman stands on its roof at 0.86 of its height, a third of the way along",
  draw(pen) {
    const w = 150;
    const ctx = pen.ctx;
    // the wall in the bare clay, so the black figures in the street read against it as they do
    // against the ground of the vase; it still hides what stands behind it
    ctx.save();
    ctx.fillStyle = pen.paint.paper;
    ctx.fillRect(6, 25, w - 12, 75);
    ctx.restore();
    // the roof: a low gable over the eaves, its rows of tiles scratched in
    const roof = path();
    roof.moveTo(-1, 23);
    roof.lineTo(w * 0.5, 9);
    roof.lineTo(w + 1, 23);
    roof.lineTo(w + 1, 27.4);
    roof.lineTo(-1, 27.4);
    roof.closePath();
    pen.part(roof, 'stone');
    const l = path();
    for (let i = 1; i < 13; i++) {
      const x = (i / 13) * w;
      const top = 23 - 14 * (1 - Math.abs(x - w * 0.5) / (w * 0.5));
      curve([[x, top + 1.2], [x, 25]], l);
    }
    // the eave's antefixes, each a little fan
    const ante = path();
    for (let i = 0; i <= 12; i++) {
      const x = 2 + (i / 12) * (w - 4);
      ante.addPath(smooth([[x - 3.2, 24], [x - 3.4, 20.6], [x - 1.6, 18.4], [x, 17.8], [x + 1.6, 18.4], [x + 3.4, 20.6], [x + 3.2, 24]]));
      curve([[x, 23.6], [x, 19.4]], l);
    }
    pen.part(ante, 'stone');
    curve([[-1, 26.6], [w + 1, 26.6]], l);
    pen.line(l, { w: 0.6, alpha: 0.75 });
    // the corner posts and the footing, in the glaze
    const frame = path();
    frame.rect(6, 27, 8, 73);
    frame.rect(w - 14, 27, 8, 73);
    frame.rect(4, 95, w - 8, 5);
    pen.part(frame, 'stone');
    // the courses of squared stone painted on the clay, every other joint offset
    const courses = path();
    for (let r = 0; r < 8; r++) {
      const y = 34 + r * 7.8;
      curve([[14, y], [w - 14, y]], courses);
      for (let x = 22 + (r % 2) * 9; x < w - 16; x += 18) curve([[x, y - 7.8], [x, y]], courses);
    }
    glazeLine(pen, courses, 0.55, 0.8);
    // the door, its frame and lintel, and a small window up under the eave
    const door = path();
    door.rect(w * 0.6, 56, 17, 39);
    door.rect(w * 0.6 - 3, 52, 23, 4);
    door.rect(w * 0.27, 35, 9, 7.4);
    pen.part(door, 'dark');
    const dl = path();
    curve([[w * 0.6 + 8.5, 58], [w * 0.6 + 8.5, 94]], dl);
    circle(w * 0.6 + 6, 76, 0.9, dl);
    circle(w * 0.6 + 11, 76, 0.9, dl);
    pen.line(dl, { w: 0.6, alpha: 0.75 });
  },
};

/* ------------------------------------------------------------------ the curtain */

const CURTAIN: KitArt = {
  id: 'pyrrhus-curtain',
  kind: 'prop',
  h: 5.4,
  aspect: 0.62,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about:
    "one leaf of the hanging in Pyrrhus's tent that hid an elephant from Fabricius (Plutarch, Pyrrhus 20), as a black-figure painter draws cloth: the clay under a wash of thinned glaze with its folds painted in, gathered on a pole, a dark border at the hem with squares in added red; hang two, one facing each way, and draw them apart",
  draw(pen, o) {
    const w = 62;
    const sway = o.pose === 'sway' ? Math.sin(((o.frame % 4) / 4) * Math.PI * 2) * 1.2 : 0;
    const ctx = pen.ctx;
    const folds = 6;
    // the hem scallops between the folds, as heavy cloth hangs
    const hem: P[] = [];
    for (let i = folds; i >= 0; i--) {
      const x = (i / folds) * w + sway;
      hem.push([x, 98.6]);
      if (i > 0) hem.push([x - w / folds / 2, 96.4]);
    }
    const cloth = smooth([[0, 7], [w * 0.5, 8], [w, 7], [w + 0.6 + sway * 0.6, 52], ...hem, [-0.6 + sway * 0.4, 52]]);
    // the cloth in the clay under a wash of thinned glaze, as painters did a hanging: darker than
    // the ground, so it reads as a cloth, and still light enough for a black figure before it
    ctx.save();
    ctx.fillStyle = pen.paint.paper;
    ctx.fill(cloth);
    ctx.globalAlpha *= 0.3;
    ctx.fillStyle = pen.colour('dark');
    ctx.fill(cloth);
    ctx.restore();
    // its folds, falling from the gathers to the scallops of the hem, fine and a little wavy
    const lines = path();
    for (let i = 1; i < folds; i++) {
      const x = (i / folds) * w;
      const bow = (i % 2 === 1 ? 1.6 : -1.3) + sway * 0.5;
      curve([[x, 9], [x + bow, 38], [x - bow * 0.5 + sway * 0.6, 68], [x + sway, 96.4]], lines);
    }
    glazeLine(pen, lines, 0.7, 0.8);
    glazeLine(pen, cloth, 1.5, 1);
    // the border near the hem: a dark band with squares in added red
    const band = path();
    curve([[0.4 + sway * 0.5, 84], [w + 0.4 + sway, 84]], band);
    glazeLine(pen, band, 5, 1);
    const squares = path();
    for (let i = 0; i < 8; i++) squares.rect(3.4 + i * 7.4 + sway * 0.8, 82.6, 2.8, 2.8);
    pen.part(squares, 'accent');
    // the pole, the gathered heading and its rings
    const pole = path();
    pole.rect(-2, 2, w + 4, 2.8);
    pole.rect(-0.4, 5, w + 0.8, 3.4);
    pen.part(pole, 'wood');
    const rings = path();
    for (let i = 0; i <= folds; i++) circle((i / folds) * w, 4.4, 1.6, rings);
    pen.part(rings, 'gold');
  },
};

/* ------------------------------------------------------------------ a grave stele */

const STELE: KitArt = {
  id: 'pyrrhus-stele',
  kind: 'prop',
  h: 2.6,
  aspect: 0.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'a Greek grave stele on its base, crowned with a palmette: the tomb of Licymnius at Argos, beside which Pyrrhus fell (Plutarch, Pyrrhus 34)',
  draw(pen) {
    const cx = 25;
    const slab = path();
    slab.moveTo(cx - 13, 92);
    slab.lineTo(cx - 11, 26);
    slab.lineTo(cx + 11, 26);
    slab.lineTo(cx + 13, 92);
    slab.closePath();
    pen.part(slab, 'stone');
    const foot = path();
    foot.rect(cx - 19, 90, 38, 10);
    pen.part(foot, 'stone');
    // the palmette on top: a fan of leaves over two scrolls
    const palm = smooth([[cx - 12, 27], [cx - 14, 18], [cx - 10, 9], [cx - 4, 3.4], [cx, 2], [cx + 4, 3.4], [cx + 10, 9], [cx + 14, 18], [cx + 12, 27]]);
    pen.part(palm, 'stone');
    const l = path();
    for (let j = -4; j <= 4; j++) curve([[cx + j * 1.1, 25], [cx + j * 2.6, 6 + Math.abs(j) * 1.6]], l);
    circle(cx - 6, 25, 2.2, l);
    circle(cx + 6, 25, 2.2, l);
    curve([[cx - 11.4, 34], [cx + 11.4, 34]], l);
    curve([[cx - 12.4, 84], [cx + 12.4, 84]], l);
    curve([[cx - 19, 90], [cx + 19, 90]], l);
    pen.line(l, { w: 0.7, alpha: 0.8 });
    // a name cut in the stone, too small to read
    const name = path();
    for (let i = 0; i < 3; i++) curve([[cx - 7, 40 + i * 4.4], [cx + 7, 40 + i * 4.4]], name);
    pen.line(name, { w: 0.5, alpha: 0.45 });
  },
};

export const ARTS: readonly KitArt[] = [KING, ANTIGONUS, WOMAN, TILE, HOLD_TILE, HOUSE, CURTAIN, STELE];
