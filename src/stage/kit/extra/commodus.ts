import { drawBeast, gaitPose, neckHead, standPose, type BeastBody, type BeastDef, type Gait, type LegDef } from '../figures/beasts';
import { drawFigure, type Look } from '../figures/body';
import { circle, curve, mix, oval, poly, rng as frng, smooth, strip, type P } from '../figures/geom';
import { dims, FOOT_POSES, headPt, posed, solve, torsoPt, type Body, type Pose } from '../figures/puppet';
import type { KitArt, Pen, Role } from '../types';
import { opt } from '../world/g';

/**
 * drawings for Commodus's story, which the shared kit doesn't have: the emperor himself (as
 * Hercules in the lion's skin with the club, in the tunic he hunted in, as a left-handed secutor,
 * in armour on the Danube, and in bronze on the colossus), the wrestler Narcissus, a bear for
 * the first day of the games, the walkway he shot from, the gilded chair that held the skin and
 * club when he wasn't in them, the tiers of the amphitheatre as a backdrop, Dio's hand with the
 * laurel leaves he chewed to keep from laughing, and the bath of the last night.
 */

/** draw in centimetres from the box's anchor (feet at [0, 0], y down), for a box h metres tall */
function inCm(pen: Pen, h: number, aspect: number, draw: (px: number) => void, anchorX = 0.5): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(anchorX * aspect * 100, 100);
  ctx.scale(1 / h, 1 / h);
  draw(h / pen.u);
  ctx.restore();
}

/**
 * every part in bronze: the colossus, its pelt, its club. the man is gilded and the lion's skin
 * left a darker bronze, so his face reads under the scalp (all one gold, it read as a beast's head)
 */
function bronzePen(pen: Pen): Pen {
  const tone = (role: Role): Role => (role === 'dark' ? 'dark' : role === 'beast2' || role === 'beast' || role === 'hair' ? 'leather' : 'gold');
  return {
    ctx: pen.ctx,
    paint: pen.paint,
    u: pen.u,
    colour: (r, pig) => pen.colour(r, pig),
    part: (p, role, o) => pen.part(p, tone(role), o?.alpha !== undefined ? { alpha: o.alpha } : undefined),
    line: (p, o) => pen.line(p, o),
    glow: (x, y, r, c, a) => pen.glow(x, y, r, c, a),
  };
}

/* ------------------------------------------------------------------ the emperor */

const DRESS = ['lion', 'tunic', 'secutor', 'armour', 'athlete', 'bronze'] as const;
const HOLDS = ['club', 'bow', 'ostrich', 'cup', 'wand', 'none'] as const;
type Dress = (typeof DRESS)[number];
type Holds = (typeof HOLDS)[number];

function base(o: Partial<Look>): Look {
  return {
    build: { tall: 1.02, broad: 1.08, belly: 0.08, woman: false, child: false },
    nose: 'straight',
    old: false,
    hair: 'curls',
    hairRole: 'hair',
    beard: 'short',
    head: 'none',
    headRole: 'metal',
    crest: 'none',
    crestRole: 'accent',
    crown: 'none',
    tilt: 0,
    top: 'tunic',
    topRole: 'cloth',
    hem: 0.55,
    sleeves: 1,
    armour: 'none',
    armourRole: 'metal',
    beltRole: 'leather',
    drape: 'none',
    drapeRole: 'cloth',
    feet: 'bare',
    feetRole: 'leather',
    shield: 'none',
    shieldRole: 'accent',
    emblem: 'none',
    kit: { near: 'none', far: 'none' },
    standard: 'eagle',
    extras: [],
    seat: 'stool',
    ...o,
  };
}

function look(dress: Dress, holds: Holds): Look {
  const kit: Look['kit'] = holds === 'bow' ? { near: 'bow', far: 'bow' } : holds === 'ostrich' ? { near: 'gladius', far: 'none' } : { near: 'none', far: 'none' };
  switch (dress) {
    case 'tunic':
      // Dio: in the arena he wore only a tunic, and went barefoot (73.17.4)
      return base({ top: 'tunic', topRole: 'cloth', sleeves: 1, hem: 0.5, belt: 'plain', beltRole: 'gold', kit });
    case 'secutor':
      // the shield on his right arm and the sword in his left: drawn facing left, the near hand is his left
      return base({
        head: 'secutor',
        headRole: 'gold',
        top: 'kilt',
        sleeves: 0,
        belt: 'plain',
        beltRole: 'gold',
        manica: 'near',
        greaves: 'gold',
        shield: 'scutum',
        shieldRole: 'accent',
        kit: { near: 'gladius', far: 'shield', shieldOut: 27 },
      });
    case 'armour':
      return base({
        build: { tall: 1, broad: 1, belly: 0, woman: false, child: false },
        beard: 'stubble',
        armour: 'muscle',
        armourRole: 'gold',
        pteruges: 'pale',
        cloak: { kind: 'back', role: 'accent', len: 26 },
        feet: 'boot',
        topRole: 'cloak',
        kit: { near: 'none', far: 'hip' },
      });
    case 'athlete':
      // a wrestler: broad, bearded, stripped to the loincloth
      return base({ build: { tall: 1.04, broad: 1.3, belly: 0.2, woman: false, child: false }, hair: 'short', beard: 'full', top: 'kilt', topRole: 'cloth2', sleeves: 0 });
    default:
      // Hercules: the lion's scalp over his head, its pelt down his back, a short tunic, the club
      return base({ head: 'lion', headRole: 'beast2', top: 'tunic', topRole: 'cloth', sleeves: 0, hem: 0.5, belt: 'plain', beltRole: 'gold', cloak: { kind: 'back', role: 'beast2', len: 36 }, kit });
  }
}

/** the club in the near hand: up over the shoulder at rest, overhead raised, swung in a fight */
function clubPose(p: Pose, pose: string, frame: number): Pose {
  const f = frame % 4;
  if (pose === 'raise') return { ...p, arms: [{ to: [8, -78], c: 175 }, p.arms[1]], grips: ['fist', p.grips[1]], items: [188, p.items[1]] };
  if (pose === 'fight') {
    const to: P[] = [
      [-6, -74],
      [-16, -66],
      [36, -36],
      [22, -10],
    ];
    return { ...p, arms: [{ to: to[f], c: 180, bend: -1 }, p.arms[1]], grips: ['fist', p.grips[1]], items: [[204, 236, 118, 40][f], p.items[1]] };
  }
  if (pose === 'sit' || pose === 'lie' || pose === 'fall' || pose === 'kneel') return p;
  // at rest the club is carried up and forward from the hip, clear of his face
  return { ...p, arms: [{ to: [15, -18], c: 100 }, p.arms[1]], grips: ['fist', p.grips[1]], items: [142, p.items[1]] };
}

/** Hercules's club: knotted, thickening to its head, from the fist along the world angle a */
function club(pen: Pen, fist: P, a: number): void {
  const D = Math.PI / 180;
  const along = (d: number, side = 0): P => [fist[0] + Math.sin(a * D) * d + Math.cos(a * D) * side, fist[1] + Math.cos(a * D) * d - Math.sin(a * D) * side];
  const body = strip([along(-8), along(10), along(34), along(58), along(78)], [3.4, 3.8, 5, 6.6, 7.4]);
  pen.part(body, 'wood');
  const knots = new Path2D();
  for (const [d, s] of [
    [22, 1],
    [40, -1],
    [52, 1],
    [66, -1],
    [72, 1],
  ] as const)
    circle(...along(d, s * (3 + d * 0.05)), 2 + d * 0.02, knots);
  pen.part(knots, 'wood');
  pen.part(knots, 'dark', { alpha: 0.25 });
  if (pen.paint.mode !== 'line') pen.line(body, { w: 0.8, alpha: 0.6 });
}

/** the ostrich's head held up by the neck: no more than the bird's head and a length of neck */
function ostrichHead(pen: Pen, fist: P): void {
  const [x, y] = fist;
  // drawn larger than life, as a mosaic makes what matters larger, so it reads across the arena
  const neck = strip([[x - 1, y + 14], [x, y], [x + 4, y - 20], [x + 13, y - 40]], [5.4, 5, 4.6, 4.2]);
  pen.part(neck, 'skin');
  const head = oval(x + 19, y - 47, 10.4, 7.6, -0.35);
  pen.part(head, 'beast');
  pen.part(poly([[x + 25, y - 53], [x + 43, y - 47], [x + 27, y - 41.6]]), 'gold');
  pen.part(circle(x + 20.6, y - 50, 2.2), 'dark');
  if (pen.paint.mode !== 'line') pen.line(head, { w: 0.6, alpha: 0.6 });
}

/** a wine cup at the lips */
function cup(pen: Pen, fist: P): void {
  const c = smooth([[fist[0] - 5, fist[1] - 9], [fist[0] + 5, fist[1] - 9], [fist[0] + 4, fist[1] - 2], [fist[0] + 1, fist[1]], [fist[0] - 3, fist[1] - 1], [fist[0] - 5, fist[1] - 5]]);
  pen.part(c, 'gold');
  pen.part(strip([[fist[0], fist[1]], [fist[0], fist[1] + 4]], [1.6, 1.4]), 'gold');
  if (pen.paint.mode !== 'line') pen.line(c, { w: 0.5, alpha: 0.6 });
}

/** a thin training wand along the world angle a */
function wand(pen: Pen, fist: P, a: number): void {
  const D = Math.PI / 180;
  const end: P = [fist[0] + Math.sin(a * D) * 70, fist[1] + Math.cos(a * D) * 70];
  const back: P = [fist[0] - Math.sin(a * D) * 6, fist[1] - Math.cos(a * D) * 6];
  pen.part(strip([back, end], [2, 1.4]), 'wood');
}

/** the pelt's forepaws knotted on his chest, as the bust in the Capitoline has them */
function paws(pen: Pen, b: Body): void {
  const k = torsoPt(b, 7, -47);
  const p1 = smooth([[k[0] - 3, k[1] - 4], [k[0] + 5, k[1] - 3], [k[0] + 7, k[1] + 3], [k[0] + 1, k[1] + 6], [k[0] - 4, k[1] + 2]]);
  pen.part(p1, 'beast2');
  pen.part(oval(k[0] + 6, k[1] + 7, 3.4, 2.4, 0.4), 'beast2');
  if (pen.paint.mode !== 'line') pen.line(p1, { w: 0.6, alpha: 0.6 });
}

/** the lion's upper jaw over his brow and its ear, so the scalp reads as a lion's at a distance */
function lionMask(pen: Pen, b: Body): void {
  const H = (x: number, y: number): P => headPt(b, x, y);
  const jaw = smooth([H(4, -24), H(14, -24.6), H(21, -21.6), H(22.4, -17.6), H(16, -15.6), H(8, -17)]);
  pen.part(jaw, 'beast2');
  pen.part(circle(...H(21.6, -20.4), 1.4), 'dark');
  pen.part(smooth([H(-4, -26), H(-1, -30.6), H(3, -26.6)]), 'beast2');
  if (pen.paint.mode !== 'line') pen.line(jaw, { w: 0.6, alpha: 0.6 });
}

/** a plinth under the colossus, in the box below its feet */
function plinth(pen: Pen, w: number, h: number): void {
  const p = poly([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]);
  pen.part(p, 'stone');
  pen.part(poly([[-w / 2 - 6, 0], [w / 2 + 6, 0], [w / 2 + 6, 8], [-w / 2 - 6, 8]]), 'marble');
  pen.part(poly([[-w / 2 - 6, h - 8], [w / 2 + 6, h - 8], [w / 2 + 6, h], [-w / 2 - 6, h]]), 'marble');
  if (pen.paint.mode !== 'line') pen.line(p, { w: 1, alpha: 0.5 });
}

const COMMODUS: KitArt = {
  id: 'commodus-emperor',
  kind: 'figure',
  h: 2.4,
  aspect: 1,
  anchor: [0.5, 1],
  poses: FOOT_POSES,
  options: { dress: DRESS, holds: HOLDS },
  about:
    "Commodus: as Hercules in the lion's scalp and pelt with the club (Herodian 1.14.8), in the plain tunic he fought beasts in (Dio 73.17.4), as a left-handed secutor (face him left), in armour on the Danube, or in bronze on its plinth (the colossus, Dio 73.22.3); athlete draws the wrestler Narcissus. holds: club, bow (fight shoots), ostrich (the head in his far hand, the sword raised in raise), cup (at his lips), wand (a training wand, for the athlete too)",
  draw(pen, o) {
    const dress = opt(o, 'dress', DRESS);
    const holds = opt(o, 'holds', HOLDS);
    const L = look(dress, dress === 'athlete' && holds !== 'wand' ? 'none' : holds);
    const r = frng(o.seed * 7919 + 4111);
    const d = dims(L.build);
    const frames = Math.max(1, o.frames);
    let p = posed(o.pose, o.frame % frames, frames, L.kit, (r() - 0.5) * 3);
    if (holds === 'club' && dress !== 'secutor' && dress !== 'athlete') p = clubPose(p, o.pose, o.frame);
    if (holds === 'ostrich' && dress !== 'athlete') p = { ...p, arms: [p.arms[0], { to: [40, -56], c: 160 }], grips: [p.grips[0], 'fist'], items: [p.items[0], null] };
    // a cup held up to drink from; a training wand held out
    if (holds === 'cup') p = { ...p, arms: [{ to: [14, -58], c: 150 }, p.arms[1]], grips: ['fist', p.grips[1]], items: [null, p.items[1]] };
    if (holds === 'wand') p = { ...p, arms: [{ to: [20, -26], c: 95 }, p.arms[1]], grips: ['fist', p.grips[1]], items: [120, p.items[1]] };
    const body = solve(p, d);
    const statue = dress === 'bronze';
    const P2 = statue ? bronzePen(pen) : pen;
    inCm(pen, 2.4, 1, (px) => {
      if (statue) {
        // the colossus stands on a plinth an eighth of its height; the man is drawn above it
        plinth(pen, 120, 30);
        pen.ctx.translate(0, -30);
        pen.ctx.scale(0.86, 0.86);
      }
      drawFigure(P2, body, statue ? { ...L, head: 'lion' } : L, px);
      if (L.head === 'lion' || statue) {
        paws(P2, body);
        lionMask(P2, body);
      }
      if (holds === 'club' && dress !== 'secutor' && dress !== 'athlete' && body.arms[0].item !== null) club(P2, body.arms[0].fist, body.arms[0].item);
      if (holds === 'ostrich' && dress !== 'athlete') ostrichHead(P2, body.arms[1].fist);
      if (holds === 'cup') cup(P2, body.arms[0].fist);
      if (holds === 'wand' && body.arms[0].item !== null) wand(P2, body.arms[0].fist, body.arms[0].item);
    });
  },
};

/* ------------------------------------------------------------------ a bear */

function leg(root: P, upper: number, lower: number, pastern: number, front: boolean, rr: readonly [number, number, number, number], restX: number): LegDef {
  return { root, upper, lower, pastern, bend: front ? -1 : 1, r: rr, foot: 'paw', restX, front };
}

const BEAR_BODY: BeastBody = {
  centre: [0, -68],
  legs: [
    leg([-46, -62], 28, 25, 8, false, [19, 10, 8, 8.6], -50),
    leg([42, -64], 27, 27, 7, true, [18, 10, 8, 9], 46),
    leg([-46, -62], 28, 25, 8, false, [19, 10, 8, 8.6], -50),
    leg([42, -64], 27, 27, 7, true, [18, 10, 8, 9], 46),
  ],
};

const BEAR: BeastDef = {
  body: BEAR_BODY,
  // the hump over the shoulders, the round rump, a deep shaggy belly
  outline: [
    [58, -98],
    [42, -112],
    [18, -110],
    [-12, -104],
    [-40, -102],
    [-62, -94],
    [-74, -78],
    [-70, -56],
    [-52, -44],
    [-24, -40],
    [8, -38],
    [36, -42],
    [58, -50],
    [68, -68],
    [66, -88],
  ],
  neckPivot: [56, -84],
  neck: [
    [-16, -18],
    [8, -20],
    [20, -12],
    [24, 4],
    [16, 18],
    [-12, 20],
  ],
  poll: [16, -8],
  head: [
    [-6, -10],
    [6, -15],
    [18, -11],
    [28, -3],
    [37, 3],
    [38, 10],
    [31, 14],
    [16, 15],
    [2, 11],
    [-6, 2],
  ],
  role: 'beast',
  tail: { root: [-72, -88], len: 9, w: [5, 3], up: -24 },
  eye: [17, -2],
};

const BEAR_WALK: Gait = { duty: 0.62, stride: 54, lift: 12, offsets: [0, 0.25, 0.5, 0.75], bob: 2.6, pitch: 1.2 };
const BEAR_RUN: Gait = { duty: 0.36, stride: 104, lift: 24, offsets: [0.9, 0.55, 0, 0.65], bob: 6, pitch: 4 };

const COMMODUS_BEAR: KitArt = {
  id: 'commodus-bear',
  kind: 'animal',
  h: 1.4,
  aspect: 1.9,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8, run: 8 },
  about: 'a brown bear of the arena (Dio counts a hundred on the first day of the games of 192): the hump over the shoulders, the low heavy head, the round ears',
  draw(pen, o) {
    const ph = o.frames > 0 ? o.frame / o.frames : 0;
    inCm(pen, 1.4, 1.9, () => {
      const pose = o.pose === 'walk' ? gaitPose(BEAR_BODY, BEAR_WALK, ph, { neck: 10, flow: 0.1 }) : o.pose === 'run' ? gaitPose(BEAR_BODY, BEAR_RUN, ph, { neck: 6, flow: 0.4 }) : standPose(BEAR_BODY, { neck: 12 });
      drawBeast(pen, BEAR, pose, {
        afterBody: (_xf, headXf) => {
          const { neckXf } = neckHead(BEAR, pose);
          // the shaggy ruff over the shoulders
          const ruff = smooth([neckXf([-22, -16]), neckXf([0, -24]), neckXf([16, -16]), neckXf([20, 6]), neckXf([6, 22]), neckXf([-18, 20])]);
          pen.part(ruff, 'beast');
          // round ears, the muzzle a shade paler, the black nose
          pen.part(circle(...headXf([3, -13]), 4.6), 'beast');
          pen.part(circle(...headXf([3, -13]), 2.2), 'dark', { alpha: 0.5 });
          pen.part(smooth([headXf([24, -2]), headXf([37, 3]), headXf([38, 10]), headXf([30, 13]), headXf([22, 9])]), 'beast2');
          pen.part(circle(...headXf([37, 5]), 2.6), 'dark');
          pen.part(circle(...headXf([17, -2]), 1.6), 'dark');
          if (pen.paint.mode !== 'line') {
            const fur = new Path2D();
            for (let i = 0; i < 6; i++) curve([[-50 + i * 16, -96 + (i % 2) * 4], [-46 + i * 16, -86], [-50 + i * 16, -76]], fur);
            pen.line(fur, { w: 1, alpha: 0.35 });
          }
        },
      });
    });
  },
};

/* ------------------------------------------------------------------ the walkway */

const WALKWAY: KitArt = {
  id: 'commodus-walkway',
  kind: 'building',
  h: 7,
  aspect: 5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'the walkway built across the arena for the games of 192 (Dio 73.18.1): a timber deck on posts, braced, with a railing, 35 m long, the deck at 4.6 m; he shot down at the beasts from it',
  draw(pen) {
    inCm(pen, 7, 5, () => {
      const W = 1750;
      const deck = -460;
      // posts and braces under the deck
      const posts = new Path2D();
      const braces = new Path2D();
      let bay = 0;
      for (let x = -W / 2 + 40; x <= W / 2 - 40; x += 335, bay++) {
        poly([[x - 12, 0], [x + 12, 0], [x + 12, deck], [x - 12, deck]], true, posts);
        // braced only in the end bays, so the beasts under it show
        if ((bay === 0 || x + 335 > W / 2 - 380) && x + 335 <= W / 2 - 40) {
          strip([[x, -40], [x + 335, deck + 30]], [6], braces);
          strip([[x + 335, -40], [x, deck + 30]], [6], braces);
        }
      }
      pen.part(braces, 'wood');
      pen.part(braces, 'dark', { alpha: 0.3 });
      pen.part(posts, 'wood');
      // the deck's beam, its boards' ends showing
      const beam = poly([[-W / 2, deck - 6], [W / 2, deck - 6], [W / 2, deck + 34], [-W / 2, deck + 34]]);
      pen.part(beam, 'wood');
      pen.part(poly([[-W / 2, deck + 18], [W / 2, deck + 18], [W / 2, deck + 34], [-W / 2, deck + 34]]), 'dark', { alpha: 0.35 });
      // the railing, a gilded top rail on balusters, hung with a red cloth along its middle
      const rail = new Path2D();
      for (let x = -W / 2 + 10; x <= W / 2 - 10; x += 34) poly([[x - 3, deck - 6], [x + 3, deck - 6], [x + 3, deck - 96], [x - 3, deck - 96]], true, rail);
      pen.part(rail, 'wood');
      pen.part(poly([[-W / 2, deck - 92], [W / 2, deck - 92], [W / 2, deck - 104], [-W / 2, deck - 104]]), 'gold');
      pen.part(poly([[-W / 2 + 320, deck - 6], [W / 2 - 320, deck - 6], [W / 2 - 330, deck - 62], [-W / 2 + 330, deck - 62]]), 'accent');
      const swag = new Path2D();
      for (let x = -W / 2 + 330; x < W / 2 - 330; x += 120) curve([[x, deck - 62], [x + 60, deck - 44], [x + 120, deck - 62]], swag);
      pen.line(swag, { w: 2, alpha: 0.6 });
      if (pen.paint.mode !== 'line') pen.line(beam, { w: 1.4, alpha: 0.6 });
    });
  },
};

/* ------------------------------------------------------------------ the gilded chair */

const CHAIR: KitArt = {
  id: 'commodus-chair',
  kind: 'prop',
  h: 1.9,
  aspect: 1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "the gilded chair in the amphitheatre with Hercules's lion skin laid over it and his club against it, set there whether he was present or not (Dio 73.17.4)",
  draw(pen) {
    inCm(pen, 1.9, 1, () => {
      // the chair: a high back, lion-footed legs, a red cushion
      const legs = new Path2D();
      strip([[-46, 0], [-40, -30], [-42, -52]], [7, 6, 6], legs);
      strip([[40, 0], [34, -30], [36, -52]], [7, 6, 6], legs);
      pen.part(legs, 'gold');
      pen.part(poly([[-60, -52], [52, -52], [50, -64], [-58, -64]]), 'gold');
      pen.part(poly([[-58, -64], [50, -64], [48, -74], [-56, -74]]), 'accent');
      const back = smooth([[-60, -60], [-66, -120, 1], [-62, -168], [-50, -176], [-40, -168], [-44, -120], [-46, -64]]);
      pen.part(back, 'gold');
      // the pelt over the back and the seat: the lion's head on top, the paws hanging
      const pelt = smooth([[-70, -150], [-58, -176], [-34, -180], [-26, -160], [-30, -120], [-6, -80], [30, -78], [44, -66], [40, -36], [30, -40], [24, -60], [-20, -62], [-48, -70], [-62, -40], [-74, -44], [-70, -96]]);
      pen.part(pelt, 'beast2');
      pen.part(smooth([[-58, -178], [-44, -190], [-24, -186], [-14, -172], [-22, -160], [-40, -158], [-56, -164]]), 'beast2');
      pen.part(circle(-28, -176, 2.2), 'dark');
      const mane = new Path2D();
      for (let i = 0; i < 6; i++) curve([[-60 + i * 4, -170 + i * 10], [-68 + i * 3, -150 + i * 10], [-62 + i * 2, -130 + i * 10]], mane);
      pen.line(mane, { w: 1.2, alpha: 0.5 });
      pen.part(oval(36, -34, 6, 4), 'beast2');
      pen.part(oval(-70, -42, 6, 4), 'beast2');
      if (pen.paint.mode !== 'line') pen.line(pelt, { w: 1, alpha: 0.6 });
      // the club leaning on the chair's side
      club(pen, [56, -2], 196);
    });
  },
};

/* ------------------------------------------------------------------ the amphitheatre's seats */

const CAVEA: KitArt = {
  id: 'commodus-cavea',
  kind: 'building',
  h: 34,
  aspect: 4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { box: [true, false], shade: [false, true] },
  about:
    "the far side of the amphitheatre seen from the arena, as a backdrop 136 m wide: the podium wall with the senators' row along it, three tiers of seats full of people, the colonnade at the top and the awning's masts; box draws the emperor's box in the middle; shade puts the tiers in the awning's shadow, so a figure in front of them stands out",
  draw(pen, o) {
    const r = frng(o.seed * 131 + 7);
    inCm(pen, 34, 4, () => {
      const W = 13600;
      const L = -W / 2;
      const R = W / 2;
      // tiers: [bottom, top] in cm above the sand
      const tiers: readonly (readonly [number, number])[] = [
        [520, 1140],
        [1240, 1900],
        [2000, 2560],
      ];
      // the whole mass of the seats, in marble shadow
      pen.part(poly([[L, 0], [R, 0], [R, -3400], [L, -3400]]), 'stone');
      // the colonnade at the top: a wall with columns and the awning's masts above it
      pen.part(poly([[L, -2620], [R, -2620], [R, -3060], [L, -3060]]), 'marble');
      const cols = new Path2D();
      for (let x = L + 60; x < R; x += 300) poly([[x - 26, -2640], [x + 26, -2640], [x + 26, -3010], [x - 26, -3010]], true, cols);
      pen.part(cols, 'pale');
      pen.part(poly([[L, -3010], [R, -3010], [R, -3060], [L, -3060]]), 'stone');
      const masts = new Path2D();
      for (let x = L + 210; x < R; x += 600) poly([[x - 10, -3060], [x + 10, -3060], [x + 8, -3400], [x - 8, -3400]], true, masts);
      pen.part(masts, 'wood');
      // the awning, run out over the seats in red and white bands
      const band = (i: number) => poly([[L + i * 680, -3400], [L + (i + 1) * 680, -3400], [L + (i + 1) * 680 + 120, -3290], [L + i * 680 + 120, -3290]]);
      for (let i = 0; i < 20; i++) pen.part(band(i), i % 2 ? 'pale' : 'accent');
      // each tier: rows of seated people in their colours, a walkway wall under it, the dark mouths of the stairs
      tiers.forEach(([lo, hi], ti) => {
        pen.part(poly([[L, -lo + 30], [R, -lo + 30], [R, -lo - 90], [L, -lo - 90]]), 'marble');
        const rows = Math.round((hi - lo - 90) / 80);
        for (let k = 0; k < rows; k++) {
          const y = -lo - 90 - k * 80;
          pen.part(poly([[L, y], [R, y], [R, y - 14], [L, y - 14]]), 'marble', { alpha: 0.6 });
          // people: a run of cloaks and heads, a gap now and then
          const bodies = new Path2D();
          const heads = new Path2D();
          const red = new Path2D();
          const dark = new Path2D();
          const pale = new Path2D();
          for (let x = L + 20 + r() * 30; x < R - 20; x += 46 + r() * 22) {
            if (r() < 0.08) continue;
            const c = r();
            const p = poly([[x - 18, y - 14], [x + 18, y - 14], [x + 14, y - 58], [x - 14, y - 58]]);
            if (c < 0.42) bodies.addPath(p);
            else if (c < 0.62) pale.addPath(p);
            else if (c < 0.8) red.addPath(p);
            else dark.addPath(p);
            circle(x, y - 68, 11, heads);
          }
          pen.part(bodies, ti === 0 ? 'cloth' : 'cloth2');
          pen.part(pale, 'pale');
          pen.part(red, 'accent');
          pen.part(dark, 'cloak');
          pen.part(heads, 'skin');
        }
        const mouths = new Path2D();
        for (let x = L + 900 + ti * 450; x < R - 300; x += 2100) {
          // the stairs' mouths, kept clear of the emperor's box
          if (Math.abs(x) < 900) continue;
          const top = -lo - 150;
          poly([[x - 40, -lo - 30], [x + 40, -lo - 30], [x + 40, top], [x, top - 40], [x - 40, top]], true, mouths);
        }
        pen.part(mouths, 'dark', { alpha: 0.6 });
      });
      // the awning's shadow over the tiers: a quieter, darker ground behind whoever stands in front
      // (grey first, then a little dark: dark alone turned the mixed colours olive, and the laurel got lost in it)
      if (o.v.shade === true) {
        const shadow = poly([[L, -440], [R, -440], [R, -3290], [L, -3290]]);
        pen.part(shadow, 'stone', { alpha: 0.5 });
        pen.part(shadow, 'dark', { alpha: 0.2 });
      }
      // the podium wall, faced in marble, with its bronze grille on top. the joints of its slabs, a
      // moulding and the shadow at its foot keep it apart from the sand, the same pale stone in a mosaic
      pen.part(poly([[L, 0], [R, 0], [R, -420], [L, -420]]), 'marble');
      const joints = new Path2D();
      for (let x = L + 150; x < R; x += 300) poly([[x - 7, -36], [x + 7, -36], [x + 7, -390], [x - 7, -390]], true, joints);
      pen.part(joints, 'stone', { alpha: 0.8 });
      pen.part(poly([[L, -150], [R, -150], [R, -175], [L, -175]]), 'stone', { alpha: 0.6 });
      pen.part(poly([[L, 0], [R, 0], [R, -36], [L, -36]]), 'dark', { alpha: 0.4 });
      pen.part(poly([[L, -390], [R, -390], [R, -420], [L, -420]]), 'stone');
      const grille = new Path2D();
      for (let x = L + 15; x < R; x += 40) poly([[x - 3, -420], [x + 3, -420], [x + 3, -520], [x - 3, -520]], true, grille);
      pen.part(grille, 'gold');
      pen.part(poly([[L, -512], [R, -512], [R, -528], [L, -528]]), 'gold');
      // the senators' row behind the grille, in white, and their broad purple stripes
      const toga = new Path2D();
      const stripe = new Path2D();
      const sh = new Path2D();
      for (let x = L + 40; x < R - 40; x += 70 + r() * 16) {
        poly([[x - 26, -430], [x + 26, -430], [x + 20, -540], [x - 20, -540]], true, toga);
        poly([[x - 4, -440], [x + 4, -440], [x + 4, -530], [x - 4, -530]], true, stripe);
        circle(x, -556, 14, sh);
      }
      pen.part(toga, 'cloth');
      pen.part(stripe, 'cloak', { alpha: 0.8 });
      pen.part(sh, 'skin');
      if (o.v.box !== false) {
        // the emperor's box: columns and a red canopy, jutting out from the podium in the middle
        pen.part(poly([[-520, 0], [520, 0], [520, -560], [-520, -560]]), 'marble');
        // its front jointed like the podium's, a bronze band across it
        const bp = new Path2D();
        for (const x of [-330, 330]) poly([[x - 7, -36], [x + 7, -36], [x + 7, -540], [x - 7, -540]], true, bp);
        pen.part(bp, 'stone', { alpha: 0.8 });
        pen.part(poly([[-300, -300], [300, -300], [300, -340], [-300, -340]]), 'gold');
        pen.part(poly([[-520, 0], [520, 0], [520, -36], [-520, -36]]), 'dark', { alpha: 0.4 });
        const bc = new Path2D();
        for (const x of [-480, -160, 160, 480]) poly([[x - 26, -560], [x + 26, -560], [x + 26, -940], [x - 26, -940]], true, bc);
        pen.part(bc, 'pale');
        pen.part(poly([[-580, -940], [580, -940], [520, -1060], [-520, -1060]]), 'accent');
        pen.part(poly([[-560, -540], [560, -540], [560, -580], [-560, -580]]), 'gold');
      }
    });
  },
};

/* ------------------------------------------------------------------ the podium's parapet */

const PARAPET: KitArt = {
  id: 'commodus-parapet',
  kind: 'building',
  h: 1.3,
  aspect: 12,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "the parapet in front of the senators' seats on the podium, seen from those seats: a marble ledge on a low wall with its bronze grille, 15.6 m long",
  draw(pen) {
    inCm(pen, 1.3, 12, () => {
      const W = 1560;
      const L = -W / 2;
      const R = W / 2;
      const grille = new Path2D();
      for (let x = L + 8; x < R; x += 22) poly([[x - 2.4, -62], [x + 2.4, -62], [x + 2.4, -118], [x - 2.4, -118]], true, grille);
      const diag = new Path2D();
      for (let x = L; x < R; x += 44) {
        strip([[x, -66], [x + 44, -114]], [2], diag);
        strip([[x + 44, -66], [x, -114]], [2], diag);
      }
      pen.part(diag, 'gold');
      pen.part(grille, 'gold');
      pen.part(poly([[L, -114], [R, -114], [R, -130], [L, -130]]), 'gold');
      const wall = poly([[L, 0], [R, 0], [R, -62], [L, -62]]);
      pen.part(wall, 'marble');
      pen.part(poly([[L, -54], [R, -54], [R, -66], [L, -66]]), 'stone');
      if (pen.paint.mode !== 'line') pen.line(wall, { w: 1, alpha: 0.5 });
    });
  },
};

/* ------------------------------------------------------------------ Dio's hand */

const LAUREL_HAND: KitArt = {
  id: 'commodus-laurel-hand',
  kind: 'prop',
  // 82 cm tall, 84.5 wide: room over the hand for the sprig held up
  h: 0.82,
  aspect: 1.03,
  anchor: [0.5, 1],
  poses: { still: 1, chew: 4 },
  about: "first person in a senator's seat: his hand from the white toga, thumb and forefinger pinching a sprig of laurel from his garland (Dio 73.21.2) held up and to the left, to put on the camera and raise into the bottom of the view; chew trembles it",
  draw(pen, o) {
    const ph = o.frames > 0 ? o.frame / o.frames : 0;
    const shake = o.pose === 'chew' ? Math.sin(ph * Math.PI * 2) * 1.2 : 0;
    inCm(pen, 0.82, 1.03, () => {
      // the forearm rising from the bottom right in the toga's fold
      pen.part(strip([[34, 4], [20, -22], [9, -34 + shake]], [24, 20, 16]), 'cloth');
      const folds = new Path2D();
      curve([[40, -2], [27, -20], [18, -29]], folds);
      curve([[22, 2], [13, -16]], folds);
      pen.line(folds, { w: 0.6, alpha: 0.5 });
      // the hand from its thumb side: the last three fingers curled into the palm, the thumb and
      // the forefinger reaching up and out to pinch the sprig's stem between their tips. a mosaic
      // sets each finger in two or three stones, so they are drawn broad, with dark joins between
      // the hand and the sprig a little down and right in the box, so the leaves stay inside it
      const s = shake;
      const at = (x: number, y: number): P => [x + 3, y + 6 + s];
      const hand = smooth([at(8, -37), at(10, -44), at(7, -51), at(1, -55), at(-5, -53), at(-7.5, -47), at(-5, -41), at(1, -37.5)]);
      pen.part(hand, 'skin');
      // the curled fingers, one above the other down the front of the fist
      const curled = new Path2D();
      oval(...at(-6.3, -48.6), 3.1, 2.3, -20, curled);
      oval(...at(-5.6, -44.6), 3, 2.2, -12, curled);
      oval(...at(-4, -40.9), 2.7, 2, -6, curled);
      pen.part(curled, 'skin');
      // the forefinger, crooked up under the stem, and the thumb along the top to meet it
      const fore = strip([at(-4.4, -51.6), at(-9, -55.6), at(-12.4, -59.6)], [3.6, 3.1, 2.6]);
      pen.part(fore, 'skin');
      const thumb = strip([at(5.6, -49.6), at(-1.6, -56.4), at(-10.6, -61.4)], [4.4, 3.6, 2.8]);
      pen.part(thumb, 'skin');
      const nail = new Path2D();
      oval(...at(-8.8, -61.2), 1.6, 1, -30, nail);
      pen.part(nail, 'pale');
      if (pen.paint.mode !== 'line') {
        pen.line(hand, { w: 0.6, alpha: 0.7 });
        pen.line(curled, { w: 0.6, alpha: 0.7 });
        pen.line(fore, { w: 0.6, alpha: 0.7 });
        pen.line(thumb, { w: 0.6, alpha: 0.7 });
      }
      // the sprig, from between the two tips up and out to the left: laurel's leaves are long and narrow
      // (four or five times as long as wide), alternate along the stem and pointing on toward its tip,
      // a midrib down each
      const t0: P = at(-11.6, -60.6);
      const t1: P = [-24, -70 + s * 1.6];
      pen.part(strip([t0, mix(t0, t1, 0.5), t1], [1.6, 1.3, 0.9]), 'wood');
      const leaves = new Path2D();
      const ribs = new Path2D();
      const leaf = (base: P, a: number, len: number) => {
        const D = Math.PI / 180;
        const dir: P = [Math.cos(a * D), Math.sin(a * D)];
        const tip: P = [base[0] + dir[0] * len, base[1] + dir[1] * len];
        const side = (k: number): P => [-dir[1] * len * k, dir[0] * len * k];
        const at4 = mix(base, tip, 0.38);
        const at7 = mix(base, tip, 0.72);
        const a1 = side(0.12);
        const a2 = side(0.08);
        smooth([base, [at4[0] + a1[0], at4[1] + a1[1]], [at7[0] + a2[0], at7[1] + a2[1]], [tip[0], tip[1], 1], [at7[0] - a2[0], at7[1] - a2[1]], [at4[0] - a1[0], at4[1] - a1[1]]], true, leaves);
        curve([base, mix(base, tip, 0.92)], ribs);
      };
      // the stem rises at about 225 degrees (up and to the left): the leaves leave it 35 to 45
      // degrees either side of that, in turn
      for (let i = 0; i < 6; i++) {
        const b = mix(t0, t1, 0.12 + i * 0.15);
        const up = i % 2 === 0;
        leaf(b, 225 + (up ? 40 : -38) - i * 1.5, 13 + (i % 3) * 1.6);
      }
      leaf(t1, 228, 12);
      pen.part(leaves, 'plant');
      pen.line(leaves, { w: 0.5, alpha: 0.55 });
      pen.line(ribs, { w: 0.4, alpha: 0.6 });
    });
  },
};

/* ------------------------------------------------------------------ the bath */

const BATH: KitArt = {
  id: 'commodus-bath',
  kind: 'building',
  h: 9,
  aspect: 2.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a bath in the palace at night, as a backdrop 21.6 m wide: a vaulted hall, its apse and niches, a window with stars in it, a marble basin with steps down into the water',
  draw(pen) {
    inCm(pen, 9, 2.4, () => {
      const W = 2160;
      const L = -W / 2;
      const R = W / 2;
      // the hall's back wall and its vault
      // walls painted red, as a rich house's were, under a white cornice
      pen.part(poly([[L, 0], [R, 0], [R, -900], [L, -900]]), 'accent');
      pen.part(poly([[L, -740], [R, -740], [R, -900], [L, -900]]), 'dark', { alpha: 0.45 });
      pen.part(poly([[L, -700], [R, -700], [R, -740], [L, -740]]), 'marble');
      // the apse in the middle, its half-dome, and a window high in it
      const apse = new Path2D();
      apse.moveTo(-360, -160);
      apse.lineTo(-360, -560);
      apse.arc(0, -560, 360, Math.PI, 0);
      apse.lineTo(360, -160);
      apse.closePath();
      pen.part(apse, 'marble');
      pen.part(apse, 'dark', { alpha: 0.12 });
      const win = new Path2D();
      win.moveTo(-60, -560);
      win.lineTo(-60, -660);
      win.arc(0, -660, 60, Math.PI, 0);
      win.lineTo(60, -560);
      win.closePath();
      pen.part(win, 'dark', { alpha: 0.95 });
      // the night outside it, a few stars: where the camera turns at the end
      const stars = new Path2D();
      // big enough to keep a stone each when the mosaic sets them
      for (const [x, y, rr] of [
        [-28, -690, 11],
        [26, -668, 9],
        [-4, -620, 10],
        [30, -594, 8],
        [-34, -588, 8],
      ] as const)
        circle(x, y, rr, stars);
      pen.part(stars, 'pale');
      // niches either side, each with a statue's shape in shadow
      for (const x of [-760, -560, 560, 760]) {
        const n = new Path2D();
        n.moveTo(x - 60, -200);
        n.lineTo(x - 60, -480);
        n.arc(x, -480, 60, Math.PI, 0);
        n.lineTo(x + 60, -200);
        n.closePath();
        pen.part(n, 'dark', { alpha: 0.55 });
        pen.part(smooth([[x - 16, -210], [x - 18, -380], [x - 10, -420], [x, -440], [x + 10, -420], [x + 18, -380], [x + 16, -210]]), 'marble', { alpha: 0.7 });
      }
      // pilasters between
      const pil = new Path2D();
      for (const x of [-960, -660, -420, 420, 660, 960]) poly([[x - 26, -160], [x + 26, -160], [x + 26, -700], [x - 26, -700]], true, pil);
      pen.part(pil, 'marble');
      // the basin: its rim, the steps down and the water
      pen.part(poly([[L, -160], [R, -160], [R, 0], [L, 0]]), 'marble');
      pen.part(poly([[L + 60, -130], [R - 60, -130], [R - 60, -20], [L + 60, -20]]), 'water');
      const steps = new Path2D();
      for (let i = 0; i < 3; i++) poly([[-300 + i * 40, -130 + i * 30], [300 - i * 40, -130 + i * 30], [300 - i * 40, -118 + i * 30], [-300 + i * 40, -118 + i * 30]], true, steps);
      pen.part(steps, 'marble', { alpha: 0.8 });
      const ripple = new Path2D();
      for (let i = 0; i < 9; i++) curve([[L + 140 + i * 220, -70 + (i % 2) * 20], [L + 200 + i * 220, -76 + (i % 2) * 20], [L + 260 + i * 220, -70 + (i % 2) * 20]], ripple);
      pen.line(ripple, { w: 1.2, alpha: 0.5 });
    });
  },
};

export const ARTS: readonly KitArt[] = [COMMODUS, COMMODUS_BEAR, WALKWAY, CHAIR, CAVEA, PARAPET, LAUREL_HAND, BATH];

