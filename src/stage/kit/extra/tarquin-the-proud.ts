import { drawFigure, type Look } from '../figures/body';
import { circle, oval, poly, rng as frng, smooth, strip } from '../figures/geom';
import { dims, FOOT_POSES, posed, solve, type Body } from '../figures/puppet';
import type { KitArt, Pen, Role } from '../types';
import { P as path, place, shade } from '../world/g';

/**
 * drawings for the story of Tarquin the Proud, told as an Etruscan tomb painting at Tarquinii:
 * the painted wall itself (dancers, a lyre player, leopards in the gable, the striped dado), and
 * the people of the story painted as those tombs paint people, the men red-brown and the women
 * pale. then what the legend needs and the kit lacks: the Sibyl's books, the poppies at Gabii,
 * Lucretia's loom, Tullia's carriage and the gate of an archaic Latin town.
 */

/* ------------------------------------------------------------------ the people */

// the tomb painters' convention: men in a red-brown earth, women in a pale one
const MAN_SKIN = 'red-ochre';
const WOMAN_SKIN = 'tessera-cream';

const MAN_AS = ['noble', 'king', 'old', 'prince', 'worker', 'driver', 'consul', 'lictor', 'musician', 'dancer'] as const;
const WOMAN_AS = ['lady', 'queen', 'old', 'maid', 'dancer'] as const;

type Rnd = () => number;
const pick = <T>(r: Rnd, xs: readonly T[]): T => xs[Math.floor(r() * xs.length) % xs.length];

function base(r: Rnd, o: Partial<Look>): Look {
  return {
    build: { tall: 0.96 + r() * 0.08, broad: 0.95 + r() * 0.1, belly: r() * 0.3, woman: false, child: false },
    skinPig: MAN_SKIN,
    nose: pick(r, ['straight', 'hooked', 'straight'] as const),
    old: false,
    hair: 'short',
    hairRole: 'dark',
    beard: 'none',
    head: 'none',
    headRole: 'metal',
    crest: 'none',
    crestRole: 'accent',
    crown: 'none',
    tilt: 0,
    top: 'tunic',
    topRole: 'pale',
    hem: 1,
    sleeves: 1,
    armour: 'none',
    armourRole: 'metal',
    beltRole: 'leather',
    drape: 'none',
    drapeRole: 'cloak',
    feet: 'shoe',
    feetRole: 'accent',
    shield: 'none',
    shieldRole: 'accent',
    emblem: 'none',
    kit: { near: 'none', far: 'none' },
    standard: 'eagle',
    extras: [],
    seat: 'none',
    ...o,
  };
}

/** a man as the tomb painters drew him, by his part in the story */
function manLook(as: string, r: Rnd, seat: Look['seat'], knife: boolean, stick: boolean): Look {
  const l = manLook0(as, r, seat, knife);
  // a stick in the near hand, for the king in his garden at Gabii's news: the puppet swings a
  // stick of this length (the centurion's vine) from high to low in its fight pose
  return stick ? { ...l, kit: { near: 'vine', far: l.kit.far } } : l;
}

function manLook0(as: string, r: Rnd, seat: Look['seat'], knife: boolean): Look {
  const drapeRole = pick(r, ['cloak', 'water', 'cloth2', 'accent'] as const);
  switch (as) {
    case 'king':
      // the long pointed beard and long hair of an Etruscan lord, a diadem, the purple mantle
      return base(r, { build: { tall: 1.04, broad: 1.08, belly: 0.25, woman: false, child: false }, nose: 'hooked', hair: 'long', beard: 'long', crown: 'diadem', top: 'robe', topRole: 'cloth2', hem: 2, sleeves: 1, drape: 'pallium', drapeRole: 'accent', feetRole: 'accent', seat, kit: { near: knife ? 'sword' : 'sceptre', far: 'none' } });
    case 'old':
      return base(r, { build: { tall: 0.97, broad: 0.94, belly: 0.3, woman: false, child: false }, old: true, hair: 'bald', hairRole: 'pale', beard: 'long', crown: 'diadem', top: 'robe', topRole: 'pale', hem: 2, drape: 'pallium', drapeRole: 'water', seat, kit: { near: 'staff', far: 'none' } });
    case 'prince':
      return base(r, { hair: 'curls', beard: 'none', top: 'tunic', topRole: 'pale', hem: 0.85, drape: 'chlamys', drapeRole: 'accent', feet: 'boot', feetRole: 'leather', seat, kit: { near: knife ? 'sword' : 'spear', far: 'none' } });
    case 'worker':
      return base(r, { build: { tall: 0.97 + r() * 0.06, broad: 1.05, belly: 0.1, woman: false, child: false }, hair: pick(r, ['short', 'curls'] as const), beard: pick(r, ['none', 'short', 'stubble'] as const), top: 'exomis', topRole: pick(r, ['pale', 'cloth2'] as const), hem: 0.6, feet: 'bare', seat, kit: { near: 'pick', far: 'none' } });
    case 'driver':
      return base(r, { hair: 'short', beard: 'short', top: 'tunic', topRole: 'cloth2', hem: 0.7, belt: 'plain', feet: 'bare', seat, kit: { near: 'staff', far: 'none' } });
    case 'consul':
      // the toga with the purple border, the royal dress the consuls kept
      return base(r, { hair: 'short', beard: pick(r, ['short', 'full'] as const), top: 'tunic', topRole: 'pale', hem: 1.2, drape: 'toga', drapeRole: 'pale', stripe: 'accent', feetRole: 'accent', seat, kit: { near: 'none', far: 'toga' } });
    case 'lictor':
      return base(r, { hair: 'short', beard: pick(r, ['none', 'short'] as const), top: 'tunic', topRole: 'accent', hem: 0.8, belt: 'plain', feetRole: 'leather', seat, kit: { near: 'none', far: 'none' } });
    case 'musician':
      return base(r, { hair: 'long', beard: 'none', top: 'robe', topRole: 'pale', hem: 1.8, drape: 'pallium', drapeRole: 'water', feetRole: 'accent', seat, kit: { near: 'lyre', far: 'none' } });
    case 'dancer':
      return base(r, { hair: 'short', beard: pick(r, ['none', 'long'] as const), top: 'bare', topRole: 'pale', hem: 0.5, drape: 'chlamys', drapeRole, feet: 'bare', seat, kit: { near: 'none', far: 'none' } });
    default:
      // a Roman noble of the story: tunic and mantle; Brutus draws the knife
      return base(r, { hair: pick(r, ['short', 'curls'] as const), beard: pick(r, ['short', 'full', 'none'] as const), top: 'tunic', topRole: pick(r, ['pale', 'cloth2'] as const), hem: 1.1, drape: 'pallium', drapeRole, feetRole: pick(r, ['accent', 'leather'] as const), seat, kit: { near: knife ? 'sword' : 'none', far: 'none' } });
  }
}

/** a woman as the tomb painters drew her: pale, in a long robe and a bright mantle */
function womanLook(as: string, r: Rnd, seat: Look['seat']): Look {
  const w = { tall: 0.93 + r() * 0.06, broad: 0.92, belly: 0.05, woman: true, child: false };
  const common: Partial<Look> = { build: w, skinPig: WOMAN_SKIN, nose: 'straight', hair: 'bun', hairRole: 'dark', top: 'robe', hem: 2, sleeves: 1, drape: 'palla', feet: 'shoe', feetRole: 'accent', seat };
  switch (as) {
    case 'queen':
      return base(r, { ...common, hair: 'long', crown: 'diadem', topRole: 'cloth2', drapeRole: 'accent', extras: ['pearls'], kit: { near: 'none', far: 'none' } });
    case 'old':
      // the Sibyl: an old stranger, veiled to the brow in a dark mantle
      return base(r, { ...common, build: { ...w, tall: 0.88, belly: 0.15 }, old: true, nose: 'hooked', hair: 'long', hairRole: 'pale', head: 'veil', headRole: 'dark', topRole: 'earth', drapeRole: 'dark', kit: { near: 'staff', far: 'none' } });
    case 'maid':
      return base(r, { ...common, topRole: pick(r, ['pale', 'cloth2'] as const), drape: 'none', kit: { near: 'none', far: 'none' } });
    case 'dancer':
      return base(r, { ...common, hair: 'long', topRole: pick(r, ['pale', 'water'] as const), drapeRole: pick(r, ['accent', 'cloak'] as const), kit: { near: 'none', far: 'none' } });
    default:
      // a Roman lady: Lucretia, the princes' wives
      return base(r, { ...common, head: r() > 0.5 ? 'veil' : 'none', headRole: 'pale', topRole: pick(r, ['pale', 'cloth2'] as const), drapeRole: pick(r, ['accent', 'water', 'cloak'] as const), kit: { near: 'none', far: 'none' } });
  }
}

/** the bundle of rods and the axe, carried upright in the near hand, rising above the head */
function fasces(pen: Pen, b: Body): void {
  const F = b.arms[0].fist;
  const s = b.d.s;
  const x = F[0];
  const top = F[1] - 92 * s;
  const bot = F[1] + 24 * s;
  const rods = path();
  rods.roundRect(x - 4.2 * s, top, 8.4 * s, bot - top, 2.5 * s);
  pen.part(rods, 'wood');
  const lines = path();
  for (const dx of [-1.6, 0.6, 2.6]) {
    lines.moveTo(x + dx * s, top + 2 * s);
    lines.lineTo(x + dx * s, bot - 2 * s);
  }
  pen.line(lines, { w: 0.6, alpha: 0.5 });
  for (const k of [0.2, 0.5, 0.8]) {
    const band = path();
    band.rect(x - 4.6 * s, top + (bot - top) * k - 1.4 * s, 9.2 * s, 2.8 * s);
    pen.part(band, 'accent');
  }
  // the axe head stands out of the bundle near its top
  const axe = smooth([
    [x + 3.5 * s, top + 6 * s],
    [x + 13 * s, top + 1 * s],
    [x + 15 * s, top + 9 * s],
    [x + 13 * s, top + 17 * s],
    [x + 3.5 * s, top + 12 * s],
  ]);
  pen.part(axe, 'metal');
  pen.line(axe, { w: 0.8, alpha: 0.7 });
}

function personArt(id: string, h: number, about: string, woman: boolean): KitArt {
  const aspect = 1;
  return {
    id,
    kind: 'figure',
    h,
    aspect,
    anchor: [0.5, 1],
    poses: FOOT_POSES,
    options: woman ? { as: WOMAN_AS, seat: ['none', 'stool', 'throne'] } : { as: MAN_AS, seat: ['none', 'stool', 'throne', 'curule'], knife: [false, true], stick: [false, true] },
    about,
    draw(pen, o) {
      const r = frng(o.seed * 7919 + (woman ? 311 : 173));
      const as = typeof o.v.as === 'string' ? o.v.as : woman ? 'lady' : 'noble';
      const seat = (o.v.seat === 'stool' || o.v.seat === 'throne' || o.v.seat === 'curule' ? o.v.seat : 'none') as Look['seat'];
      const look = woman ? womanLook(as, r, seat) : manLook(as, r, seat, o.v.knife === true, o.v.stick === true);
      const pose = o.pose === 'work' ? 'fight' : o.pose;
      const frames = Math.max(1, o.frames);
      let p = posed(pose, o.frame % frames, frames, look.kit, (r() - 0.5) * 4);
      // Brutus's oath: the shared raise holds a sword's hilt before the face, which hides it;
      // he holds the knife up out in front of him instead, the forearm upright, his face clear
      if (!woman && o.v.knife === true && pose === 'raise') p = { ...p, arms: [{ a: 112, b: 168, c: 176 }, p.arms[1]], items: [178, p.items[1]] };
      // a lictor holds the fasces upright out before him, as a standard is held, so the rods and
      // the axe stand clear above his head instead of lying flat against his tunic
      if (!woman && as === 'lictor') p = { ...p, arms: [{ to: [22, -30], c: 90 }, p.arms[1]], grips: ['fist', p.grips[1]] };
      const body = solve(p, dims(look.build));
      const ctx = pen.ctx;
      ctx.save();
      ctx.translate(0.5 * aspect * 100, 100);
      const k = 100 / (h * 100);
      ctx.scale(k, k);
      drawFigure(pen, body, look, 1 / (pen.u * k));
      if (!woman && as === 'lictor') fasces(pen, body);
      ctx.restore();
    },
  };
}

const MAN = personArt(
  'tarquin-the-proud-man',
  2.25,
  'a man of archaic Rome painted as the Tarquinia tombs paint men, in red-brown: noble, king (long beard, diadem), old (Servius), prince, worker, driver, consul, lictor (the fasces), musician, dancer',
  false,
);
const WOMAN = personArt('tarquin-the-proud-woman', 2.15, 'a woman painted as the Tarquinia tombs paint women, pale: lady (Lucretia), queen (Tullia), old (the Sibyl, veiled), maid, dancer', true);

/* ------------------------------------------------------------------ the painted tomb */

/** a leopard in the gable, painted flat with dark spots, facing right; feet on y */
function leopard(pen: Pen, x: number, y: number, s: number, face: 1 | -1, r: Rnd): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * s, s);
  const body = smooth([
    [-30, -14],
    [-16, -19],
    [4, -18],
    [18, -20],
    [26, -25],
    [33, -24],
    [37, -19],
    [34, -14],
    [27, -12],
    [24, -6],
    [26, 0],
    [21, 0],
    [17, -8],
    [6, -8],
    [-12, -8],
    [-18, -2],
    [-14, 0],
    [-20, 0],
    [-26, -6],
    [-30, -9],
  ]);
  pen.part(body, 'beast2');
  // the tail curls up behind, as the painters liked it
  const tail = strip(
    [
      [-29, -12],
      [-38, -16],
      [-42, -26],
      [-37, -34],
      [-31, -31],
    ],
    [3, 2.6, 2.2, 1.8, 1.4],
  );
  pen.part(tail, 'beast2');
  const spots = path();
  for (let i = 0; i < 16; i++) circle(-24 + r() * 46, -16 + r() * 8, 1.1 + r() * 0.9, spots);
  pen.part(spots, 'dark', { alpha: 0.85 });
  // the open mouth and the eye
  const jaw = path();
  jaw.moveTo(37, -19);
  jaw.lineTo(31, -18.2);
  pen.line(jaw, { w: 0.9, alpha: 0.9 });
  pen.part(circle(30.5, -22, 1.1), 'dark');
  pen.line(body, { w: 0.9, alpha: 0.85 });
  pen.line(tail, { w: 0.7, alpha: 0.7 });
  ctx.restore();
}

/** one of the slender trees the painters set between the figures, hung with a ribbon */
function sapling(pen: Pen, x: number, foot: number, top: number, r: Rnd): void {
  const sway = (r() - 0.5) * 7;
  const at = (t: number): [number, number] => [x + Math.sin(t * 2.6 + sway) * 1.6 + sway * 0.3 * t, foot - (foot - top) * t];
  const trunk = path();
  trunk.moveTo(...at(0));
  for (let i = 1; i <= 12; i++) trunk.lineTo(...at(i / 12));
  pen.line(trunk, { w: 1.4, alpha: 1 });
  // sprigs up the trunk: a short twig with slim leaves along it, pointing up and out
  const twigs = path();
  const leaves = path();
  for (let i = 0; i < 8; i++) {
    const t = 0.26 + (i / 8) * 0.72;
    const [bx, by] = at(t);
    const side = i % 2 ? 1 : -1;
    const tx = bx + side * (5 + r() * 2.5);
    const ty = by - 3.5 - r() * 2.5;
    twigs.moveTo(bx, by);
    twigs.lineTo(tx, ty);
    const along = Math.atan2(ty - by, tx - bx);
    for (const [k, off] of [
      [0.42, 1],
      [0.7, -1],
      [1.02, 0],
    ] as const) {
      const px = bx + (tx - bx) * k + Math.cos(along + Math.PI / 2) * off * 1.1;
      const py = by + (ty - by) * k + Math.sin(along + Math.PI / 2) * off * 1.1;
      oval(px, py, 2.3, 0.8, along + off * 0.55, leaves);
    }
  }
  pen.line(twigs, { w: 0.6, alpha: 0.9 });
  pen.part(leaves, 'plant');
  pen.line(leaves, { w: 0.3, alpha: 0.55 });
  // a red ribbon tied round the trunk, its ends hanging
  const [rx, ry] = at(0.42);
  const rib = strip(
    [
      [rx, ry],
      [rx + 3.4, ry + 3],
      [rx + 2.4, ry + 8],
    ],
    [1.2, 0.9, 0.7],
  );
  pen.part(rib, 'accent');
}

/** a banqueter on the couch, on the left elbow, a cup held out; (x, y) the hip on the cushion */
function reclined(pen: Pen, x: number, y: number, s: number, woman: boolean, face: 1 | -1, r: Rnd): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * s, s);
  const skin = woman ? WOMAN_SKIN : MAN_SKIN;
  // the mantle over the legs, stretched along the couch
  const legs = smooth([
    [-2, -5.5],
    [10, -6.5],
    [22, -5],
    [25, -2.6],
    [23, 0],
    [4, 0.4],
    [-4, 0],
  ]);
  pen.part(legs, woman ? 'cloth2' : pick(r, ['cloak', 'water', 'accent'] as const));
  pen.line(legs, { w: 0.5, alpha: 0.7 });
  // the cushion under the elbow
  const pillow = smooth([
    [-15, -1],
    [-14, -6],
    [-7, -7],
    [-5, -2],
    [-8, 0.4],
  ]);
  pen.part(pillow, 'cloth2');
  pen.line(pillow, { w: 0.4, alpha: 0.6 });
  // the body upright from the hip, the near arm down to the elbow on the pillow
  const torso = smooth([
    [-5, -1],
    [-7.5, -11],
    [-6.6, -16.5],
    [-1.4, -17],
    [1.6, -11],
    [2.4, -2],
  ]);
  pen.part(torso, 'skin', { pigment: woman ? undefined : skin });
  if (woman) pen.part(torso, 'pale');
  pen.line(torso, { w: 0.5, alpha: 0.7 });
  const elbow = strip(
    [
      [-5.6, -15],
      [-9.5, -6],
      [-4.6, -5.6],
    ],
    [2.2, 1.8, 1.6],
  );
  pen.part(elbow, 'skin', { pigment: skin });
  // the far arm held out with a shallow cup
  const arm = strip(
    [
      [-2, -15],
      [3.4, -12.5],
      [8, -15.2],
    ],
    [2.1, 1.8, 1.5],
  );
  pen.part(arm, 'skin', { pigment: skin });
  const cup = path();
  cup.moveTo(6.4, -16.4);
  cup.quadraticCurveTo(9, -14.4, 11.6, -16.4);
  cup.closePath();
  cup.rect(8.6, -16.4, 0.8, 2.2);
  pen.part(cup, 'earth');
  // the head: a large eye, the hair, a beard for some of the men
  const head = smooth([
    [-6.8, -18],
    [-6.6, -22.4],
    [-3.4, -24.2],
    [-0.2, -22.6],
    [0.8, -20.6],
    [-0.4, -19.8],
    [-1.6, -17.4],
  ]);
  pen.part(head, 'skin', { pigment: skin });
  pen.line(head, { w: 0.5, alpha: 0.8 });
  const hair = smooth(
    woman
      ? [
          [-7.6, -18],
          [-7.4, -23.6],
          [-4.4, -26.6],
          [-0.6, -24.2],
          [-3.6, -23.2],
          [-5.6, -19],
        ]
      : [
          [-7.2, -19],
          [-7, -23.6],
          [-3.6, -25.2],
          [-0.6, -23.4],
          [-4, -22.6],
          [-5.4, -19.6],
        ],
  );
  pen.part(hair, 'dark');
  if (!woman && r() > 0.45) pen.part(smooth([[-1.2, -19], [0.4, -18.4], [-0.8, -15.6], [-2.6, -16.6]]), 'dark');
  pen.part(circle(-1.6, -21.4, 0.45), 'dark');
  ctx.restore();
}

const TOMB_W = 260;
const WALLS = ['dancers', 'feast', 'room', 'ceiling', 'beams'] as const;

const TOMB: KitArt = {
  id: 'tarquin-the-proud-tomb',
  kind: 'building',
  h: 5.2,
  aspect: TOMB_W / 100,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { wall: WALLS },
  about: 'a painted wall of an Etruscan tomb at Tarquinii: leopards in the gable, red-brown men and pale women dancing between slender trees to the lyre, or feasting on their couches; room is a plain painted wall of a house, with a door; ceiling (the tomb\'s chequered roof) and beams (a house\'s) hang over a wall, darkening as they recede',
  draw(pen, o) {
    const r = frng(o.seed * 4111 + 7);
    const kind = WALLS.includes(o.v.wall as (typeof WALLS)[number]) ? (o.v.wall as (typeof WALLS)[number]) : 'dancers';
    const W = TOMB_W;
    const band = (y: number, h: number, role: Role, x0 = 0, x1 = W) => {
      const b = path();
      b.rect(x0, y, x1 - x0, h);
      pen.part(b, role);
    };
    const G = 86;
    if (kind === 'ceiling' || kind === 'beams') {
      // the roof over the wall, seen from below as it recedes: rows shrink and darken toward the top
      const field = path();
      field.rect(0, 0, W, 100);
      pen.part(field, kind === 'ceiling' ? 'pale' : 'stone');
      const marks = path();
      let y = 100;
      let rh = kind === 'ceiling' ? 8 : 7;
      let row = 0;
      while (y > 0) {
        const y0 = Math.max(0, y - rh);
        if (kind === 'ceiling') {
          const n = 16;
          for (let i = 0; i < n; i++) if ((i + row) % 2 === 0) marks.rect((i / n) * W, y0, W / n, y - y0);
        } else {
          marks.rect(0, y0, W, (y - y0) * 0.42);
        }
        y = y0;
        // the rows shrink as they recede, but never below a line's width, so the loop ends
        rh = Math.max(1.6, rh * 0.86);
        row++;
      }
      pen.part(marks, kind === 'ceiling' ? 'accent' : 'wood', { alpha: 0.92 });
      if (kind === 'ceiling') {
        // the ridge beam painted down the middle
        const beam = path();
        poly(
          [
            [W / 2 - 7, 100],
            [W / 2 + 7, 100],
            [W / 2 + 2, 0],
            [W / 2 - 2, 0],
          ],
          true,
          beam,
        );
        pen.part(beam, 'earth');
      }
      // smoke and distance: darker the further up
      for (let i = 0; i < 9; i++) {
        const d = path();
        d.rect(0, 0, W, 100 - i * 11);
        pen.part(d, 'dark', { alpha: 0.075 });
      }
      return;
    }
    if (kind === 'room') {
      // a house wall: plaster with a red band at the top, the dado below, and a door on the right
      const wall = path();
      wall.rect(0, 14, W, 86);
      pen.part(wall, 'pale');
      band(14, 4, 'earth');
      band(18, 1, 'dark');
      band(19, 1.4, 'water');
      // a painted garland hung in loops under the band
      const garland = path();
      for (let i = 0; i < 9; i++) {
        const x0 = 8 + i * 27;
        garland.moveTo(x0, 22);
        garland.quadraticCurveTo(x0 + 13.5, 34, x0 + 27, 22);
      }
      pen.line(garland, { w: 1.4, alpha: 0.8 });
      const buds = path();
      for (let i = 0; i < 9; i++) circle(8 + i * 27 + 13.5, 28.6, 1.6, buds);
      pen.part(buds, 'accent');
      const door = path();
      door.rect(206, 40, 26, G - 40);
      pen.part(door, 'dark');
      const frame = strip(
        [
          [204, G],
          [204, 38],
          [234, 38],
          [234, G],
        ],
        [2.4, 2.4, 2.4, 2.4],
        undefined,
        false,
      );
      pen.part(frame, 'wood');
      band(G, 1, 'dark');
      band(G + 1, 6.5, 'earth');
      band(G + 7.5, 1, 'dark');
      band(G + 8.5, 5.5, 'cloth2');
      return;
    }
    // the rock the chamber is cut from, round the painted wall
    const rock = path();
    rock.rect(0, 0, W, 100);
    pen.part(rock, 'stone');
    // the plaster ground of the wall and its gable
    const wall = path();
    poly(
      [
        [0, 30],
        [W / 2, 5],
        [W, 30],
        [W, 100],
        [0, 100],
      ],
      true,
      wall,
    );
    pen.part(wall, 'pale');
    // the ceiling's checks either side of the gable
    const checks = path();
    const n = 14;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 3; j++) {
        if ((i + j) % 2) continue;
        checks.rect((i / n) * W, j * 2.6, W / n, 2.6);
      }
    }
    pen.part(checks, 'accent', { alpha: 0.9 });
    // the gable's frame: a red band along the rake, and the post in the middle
    const rake = strip(
      [
        [0, 31],
        [W / 2, 6],
        [W, 31],
      ],
      [2.6, 2.6, 2.6],
      undefined,
      false,
    );
    pen.part(rake, 'accent');
    const post = path();
    post.rect(W / 2 - 2.2, 6, 4.4, 26);
    pen.part(post, 'accent');
    // two leopards face each other across the post
    leopard(pen, W / 2 - 34, 29.5, 0.62, 1, r);
    leopard(pen, W / 2 + 34, 29.5, 0.62, -1, r);
    // the bands under the gable: red, dark, blue
    band(31, 2.2, 'accent');
    band(33.2, 1, 'dark');
    band(34.2, 1.6, 'water');
    if (kind === 'dancers') {
      const FIG = 50;
      const cast: { x: number; art: KitArt; as: string; pose: string; frame: number; face: 1 | -1; seed: number }[] = [
        { x: 22, art: MAN, as: 'musician', pose: 'stand', frame: 0, face: 1, seed: 3 },
        { x: 62, art: WOMAN, as: 'dancer', pose: 'cheer', frame: 1, face: 1, seed: 5 },
        { x: 106, art: MAN, as: 'dancer', pose: 'cheer', frame: 3, face: -1, seed: 8 },
        { x: 150, art: WOMAN, as: 'dancer', pose: 'cheer', frame: 2, face: 1, seed: 11 },
        { x: 194, art: MAN, as: 'dancer', pose: 'run', frame: 2, face: 1, seed: 13 },
        { x: 238, art: MAN, as: 'musician', pose: 'stand', frame: 0, face: -1, seed: 17 },
      ];
      for (const c of cast) place(pen, c.art, { x: c.x, y: G, h: FIG, face: c.face, v: { as: c.as }, seed: c.seed, pose: c.pose, frame: c.frame }, o);
      for (const tx of [42, 84, 128, 172, 216]) sapling(pen, tx + (r() - 0.5) * 4, G, 42 + r() * 6, r);
    } else {
      // couples on their couches, as on the banquet walls, a tree between each couch
      for (const [cx, face] of [
        [50, 1],
        [130, 1],
        [210, -1],
      ] as const) {
        const legs = path();
        for (const dx of [-27, 24]) poly([[cx + dx, G - 9], [cx + dx + 1, G], [cx + dx + 3.5, G], [cx + dx + 3, G - 9]], true, legs);
        pen.part(legs, 'wood');
        const couch = path();
        couch.rect(cx - 31, G - 12.5, 62, 4);
        pen.part(couch, 'wood');
        const mattress = path();
        mattress.roundRect(cx - 31, G - 16, 62, 4, 1.8);
        pen.part(mattress, 'water');
        const stripes = path();
        for (let i = 0; i < 8; i++) stripes.rect(cx - 28 + i * 7.6, G - 16, 1.4, 4);
        pen.part(stripes, 'pale', { alpha: 0.7 });
        pen.line(couch, { w: 0.5, alpha: 0.6 });
        // the man nearer the couch's head, the woman beside him
        reclined(pen, cx - face * 13, G - 16, 1.0, false, face, r);
        reclined(pen, cx + face * 9, G - 16, 0.94, true, face, r);
      }
      for (const tx of [90, 170]) sapling(pen, tx, G, 44, r);
    }
    // the ground line, and the dado: a dark line, a broad red band, a dark line, ochre
    band(G, 1, 'dark');
    band(G + 1, 6.5, 'earth');
    band(G + 7.5, 1, 'dark');
    band(G + 8.5, 5.5, 'cloth2');
    pen.line(wall, { w: 0.6, alpha: 0.5 });
  },
};

/* ------------------------------------------------------------------ the temple of Jupiter */

const TEMPLE: KitArt = {
  id: 'tarquin-the-proud-temple',
  kind: 'building',
  h: 13,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { built: ['done', 'rising'] },
  about: 'the temple of Jupiter on the Capitol as the Etruscans built it: a high podium with steps at the front, six wide-spaced plain columns, a low roof with deep eaves, painted terracotta along its edges and a clay four-horse chariot on the ridge; rising shows it going up in scaffolding',
  draw(pen, o) {
    const W = 160;
    const done = o.v.built !== 'rising';
    // the podium and its steps
    const podium = path();
    podium.rect(14, 74, W - 28, 26);
    pen.part(podium, 'stone');
    const steps = path();
    for (let i = 0; i < 6; i++) steps.rect(52 - i * 1.2, 74 + i * 4.4, 56 + i * 2.4, 4.4);
    pen.part(steps, 'marble');
    pen.line(steps, { w: 0.4, alpha: 0.5 });
    const course = path();
    for (const y of [80, 87, 94]) {
      course.moveTo(14, y);
      course.lineTo(50, y);
      course.moveTo(110, y);
      course.lineTo(W - 14, y);
    }
    pen.line(course, { w: 0.4, alpha: 0.4 });
    pen.line(podium, { w: 0.6, alpha: 0.7 });
    // six plain columns, spaced wide, the middle gap widest
    const cols = [22, 44, 66, 94, 116, 138];
    const tops = done ? cols.map(() => 34) : [44, 34, 58, 64, 40, 52];
    cols.forEach((cx, i) => {
      const c = path();
      c.moveTo(cx - 4.2, 74);
      c.lineTo(cx - 3.4, tops[i]);
      c.lineTo(cx + 3.4, tops[i]);
      c.lineTo(cx + 4.2, 74);
      c.closePath();
      if (done || tops[i] === 34) c.rect(cx - 5.4, tops[i] - 2.6, 10.8, 2.6);
      pen.part(c, 'pale');
      pen.line(c, { w: 0.5, alpha: 0.7 });
    });
    // the dark inside of the porch, between the columns
    if (done) {
      const cella = path();
      cella.rect(28, 40, 104, 34);
      pen.part(cella, 'dark', { alpha: 0.35 });
    }
    if (done) {
      // the beam over the columns, faced with painted clay plaques
      const beam = path();
      beam.rect(10, 26, W - 20, 6);
      pen.part(beam, 'earth');
      const plaques = path();
      for (let i = 0; i < 20; i++) plaques.rect(12 + i * 6.8, 27.2, 3.4, 3.6);
      pen.part(plaques, 'cloth2');
      // the low wide roof, its eaves standing far out past the columns
      const roof = path();
      poly(
        [
          [2, 26],
          [W / 2, 9],
          [W - 2, 26],
        ],
        true,
        roof,
      );
      pen.part(roof, 'earth');
      const pedi = path();
      poly(
        [
          [16, 24.4],
          [W / 2, 12.6],
          [W - 16, 24.4],
        ],
        true,
        pedi,
      );
      pen.part(pedi, 'accent');
      pen.line(roof, { w: 0.6, alpha: 0.8 });
      // the antefixes along the eaves, and figures at the corners
      const ante = path();
      for (let i = 0; i < 6; i++) {
        circle(4 + i * 4.6, 26 - i * 0.2, 1.4, ante);
        circle(W - 4 - i * 4.6, 26 - i * 0.2, 1.4, ante);
      }
      pen.part(ante, 'cloth2');
      // the clay chariot of Jupiter on the ridge: four horses and the god
      const quad = path();
      for (let i = 0; i < 4; i++) {
        const hx = W / 2 - 4 + i * 2.2;
        quad.rect(hx, 3.6 - i * 0.3, 1.2, 5.4);
        quad.moveTo(hx + 1.2, 4 - i * 0.3);
        quad.lineTo(hx + 4.6, 1.4 - i * 0.3);
        quad.lineTo(hx + 3.4, 4.6 - i * 0.3);
        quad.closePath();
      }
      quad.rect(W / 2 - 9, 2, 3, 7);
      circle(W / 2 - 7.5, 1.4, 1.5, quad);
      pen.part(quad, 'earth');
      pen.line(quad, { w: 0.4, alpha: 0.7 });
      const acro = path();
      for (const x of [6, W - 6]) {
        acro.rect(x - 1.6, 18, 3.2, 7);
        circle(x, 16.6, 1.8, acro);
      }
      pen.part(acro, 'earth');
    } else {
      // scaffolding: poles lashed together, a beam hoisted on a rope
      const poles = path();
      for (const x of [14, 34, 56, 80, 104, 126, 148]) poles.rect(x - 0.8, 18, 1.6, 56);
      for (const y of [34, 52]) poles.rect(10, y, W - 20, 1.4);
      pen.part(poles, 'wood');
      const rope = path();
      rope.moveTo(80, 18);
      rope.lineTo(80, 40);
      pen.line(rope, { w: 0.6, alpha: 0.9 });
      const block = path();
      block.rect(72, 40, 16, 5);
      pen.part(block, 'stone');
      pen.line(block, { w: 0.5, alpha: 0.7 });
      const top = path();
      top.rect(76, 15, 8, 3);
      pen.part(top, 'wood');
    }
  },
};

/* ------------------------------------------------------------------ the Sibyl's books */

const BOOKS: KitArt = {
  id: 'tarquin-the-proud-books',
  kind: 'prop',
  h: 0.62,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { n: [9, 6, 3] },
  about: "the Sibyl's books, rolls tied with red cords, piled on a low stand: nine, six or three of them",
  draw(pen, o) {
    const n = o.v.n === 6 || o.v.n === 3 ? o.v.n : 9;
    const rows = n === 9 ? [4, 3, 2] : n === 6 ? [3, 2, 1] : [2, 1];
    const W = 150;
    // the low stand
    const stand = path();
    stand.rect(18, 70, W - 36, 6);
    poly(
      [
        [26, 76],
        [24, 100],
        [30, 100],
        [32, 76],
      ],
      true,
      stand,
    );
    poly(
      [
        [W - 32, 76],
        [W - 30, 100],
        [W - 24, 100],
        [W - 26, 76],
      ],
      true,
      stand,
    );
    pen.part(stand, 'wood');
    pen.line(stand, { w: 0.8, alpha: 0.7 });
    const R = 11;
    rows.forEach((count, row) => {
      const y = 70 - R - row * R * 1.75;
      const x0 = W / 2 - ((count - 1) * R * 2.05) / 2;
      for (let i = 0; i < count; i++) {
        const x = x0 + i * R * 2.05;
        // a roll seen end on: the wound edge, its core, and a cord round it
        const roll = circle(x, y, R);
        pen.part(roll, 'sail');
        const turns = path();
        for (const k of [0.72, 0.46]) circle(x, y, R * k, turns);
        pen.line(turns, { w: 0.6, alpha: 0.45 });
        pen.part(circle(x, y, R * 0.2), 'wood');
        const cord = strip(
          [
            [x - R * 0.95, y + 2],
            [x, y + R * 0.15 + 2],
            [x + R * 0.95, y + 2],
          ],
          [1.5, 1.5, 1.5],
        );
        pen.part(cord, 'accent');
        pen.line(roll, { w: 0.9, alpha: 0.8 });
      }
    });
  },
};

/* ------------------------------------------------------------------ the poppies */

const POPPIES: KitArt = {
  id: 'tarquin-the-proud-poppies',
  kind: 'nature',
  h: 1.3,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  options: { cut: [false, true] },
  about: 'a clump of tall red poppies in a garden; cut has the tallest heads struck off, as Tarquin did at Gabii (Livy 1.54)',
  draw(pen, o) {
    const r = frng(o.seed * 613 + 29);
    const cut = o.v.cut === true;
    const W = 150;
    const sway = o.pose === 'sway' ? Math.sin((o.frame / Math.max(1, o.frames)) * Math.PI * 2) * 2.5 : 0;
    const stems: { x: number; top: number; lean: number }[] = [];
    for (let i = 0; i < 9; i++) stems.push({ x: 18 + (i / 8) * (W - 36) + (r() - 0.5) * 10, top: 12 + r() * 46, lean: (r() - 0.5) * 14 });
    // the tallest three lose their heads when cut
    const tallest = [...stems].sort((a, b) => a.top - b.top).slice(0, 3);
    // the leaves at the foot
    const leaves = path();
    for (let i = 0; i < 12; i++) {
      const x = 14 + r() * (W - 28);
      const a = (r() - 0.5) * 1.6;
      oval(x + Math.sin(a) * 6, 92 - r() * 8, 9, 2.6, a - 0.6, leaves);
    }
    pen.part(leaves, 'plant');
    pen.line(leaves, { w: 0.4, alpha: 0.5 });
    for (const s of stems) {
      const lopped = cut && tallest.includes(s);
      const tx = s.x + s.lean + sway * (1 - s.top / 100);
      const ty = lopped ? s.top + 12 : s.top;
      const stem = path();
      stem.moveTo(s.x, 100);
      stem.quadraticCurveTo(s.x + s.lean * 0.2, (100 + ty) / 2, tx, ty);
      pen.line(stem, { w: 1.5, alpha: 1 });
      if (lopped) continue;
      // a cup of four red petals round a dark heart, its seed head above
      const cup = smooth([
        [tx - 8, ty - 1],
        [tx - 7, ty - 8],
        [tx - 2, ty - 10],
        [tx + 2, ty - 9],
        [tx + 7, ty - 10],
        [tx + 9, ty - 3],
        [tx + 4, ty + 3],
        [tx - 4, ty + 3],
      ]);
      pen.part(cup, 'accent');
      pen.line(cup, { w: 0.7, alpha: 0.7 });
      pen.part(oval(tx, ty - 6.5, 2.6, 1.6), 'dark');
    }
    if (cut) {
      // the struck heads, lying in the bed
      const fallen = path();
      for (let i = 0; i < 3; i++) oval(30 + i * 36 + r() * 10, 94 - r() * 3, 5, 3, r() * 2, fallen);
      pen.part(fallen, 'accent');
      pen.line(fallen, { w: 0.6, alpha: 0.6 });
    }
  },
};

/* ------------------------------------------------------------------ Lucretia's loom */

const LOOM: KitArt = {
  id: 'tarquin-the-proud-loom',
  kind: 'prop',
  h: 2.2,
  aspect: 0.9,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'an upright loom of the kind Roman women wove at, its warp hung with clay weights, a red-bordered cloth half woven on the beam',
  draw(pen) {
    const W = 90;
    const wood = path();
    // two uprights leaning back a little, the cloth beam across the top, the shed bar lower down
    poly(
      [
        [8, 100],
        [14, 2],
        [19, 2],
        [14, 100],
      ],
      true,
      wood,
    );
    poly(
      [
        [W - 14, 100],
        [W - 19, 2],
        [W - 14, 2],
        [W - 8, 100],
      ],
      true,
      wood,
    );
    wood.rect(8, 6, W - 16, 5);
    wood.rect(12, 58, W - 24, 2.4);
    pen.part(wood, 'wood');
    pen.line(wood, { w: 0.7, alpha: 0.7 });
    // the woven cloth rolled down from the beam, with its red band
    const cloth = path();
    cloth.rect(17, 11, W - 34, 30);
    pen.part(cloth, 'pale');
    const stripe = path();
    stripe.rect(17, 33, W - 34, 4);
    pen.part(stripe, 'accent');
    pen.line(cloth, { w: 0.6, alpha: 0.6 });
    // the warp threads hanging to the weights
    const warp = path();
    for (let i = 0; i <= 22; i++) {
      const x = 19 + (i / 22) * (W - 38);
      warp.moveTo(x, 41);
      warp.lineTo(x + (i % 2 ? 0.6 : -0.6), 86);
    }
    pen.line(warp, { w: 0.35, alpha: 0.55 });
    const weights = path();
    for (let i = 0; i < 8; i++) {
      const x = 22 + i * ((W - 44) / 7);
      poly(
        [
          [x - 2, 84],
          [x + 2, 84],
          [x + 3.4, 93],
          [x - 3.4, 93],
        ],
        true,
        weights,
      );
    }
    pen.part(weights, 'earth');
    pen.line(weights, { w: 0.5, alpha: 0.6 });
  },
};

/* ------------------------------------------------------------------ Tullia's carriage */

const CARRIAGE: KitArt = {
  id: 'tarquin-the-proud-carriage',
  kind: 'prop',
  h: 2.6,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1, roll: 4 },
  about: "Tullia's carpentum: a covered two-wheeled carriage, its painted box under an arched hood on posts, the shafts running forward to the team",
  draw(pen, o) {
    const W = 150;
    const turn = o.pose === 'roll' ? (o.frame / Math.max(1, o.frames)) * (Math.PI / 2) : 0;
    const cx = 62;
    const cy = 78;
    const R = 21;
    // the far wheel, a little behind and higher
    const wheel = (x: number, y: number, far: boolean) => {
      const rim = circle(x, y, R);
      const inner = circle(x, y, R - 3.2);
      pen.part(rim, 'wood');
      pen.part(inner, far ? 'dark' : 'stone', { alpha: far ? 0.5 : 0.25 });
      const spokes = path();
      for (let i = 0; i < 8; i++) {
        const a = turn + (i * Math.PI) / 4;
        spokes.moveTo(x, y);
        spokes.lineTo(x + Math.cos(a) * (R - 2), y + Math.sin(a) * (R - 2));
      }
      pen.line(spokes, { w: 1.6, alpha: 1 });
      pen.part(circle(x, y, 3.2), 'metal');
      pen.line(rim, { w: 0.8, alpha: 0.8 });
    };
    wheel(cx + 7, cy - 3, true);
    // the shafts forward to the team
    const shafts = strip(
      [
        [cx + 10, cy - 14],
        [W - 4, cy - 26],
      ],
      [2.4, 1.8],
      undefined,
      false,
    );
    pen.part(shafts, 'wood');
    // the box, painted, and the hood on its posts
    const box = path();
    box.roundRect(cx - 34, cy - 34, 68, 22, 3);
    pen.part(box, 'wood');
    const panel = path();
    panel.rect(cx - 30, cy - 31, 60, 7);
    pen.part(panel, 'accent');
    const zig = path();
    for (let i = 0; i < 10; i++) {
      zig.moveTo(cx - 29 + i * 6, cy - 21);
      zig.lineTo(cx - 26 + i * 6, cy - 16);
      zig.lineTo(cx - 23 + i * 6, cy - 21);
    }
    pen.line(zig, { w: 0.6, alpha: 0.7 });
    pen.line(box, { w: 0.8, alpha: 0.8 });
    const posts = path();
    for (const x of [cx - 32, cx + 30]) posts.rect(x, cy - 76, 2.6, 43);
    pen.part(posts, 'wood');
    const hood = smooth(
      [
        [cx - 36, cy - 72],
        [cx - 28, cy - 84],
        [cx, cy - 89],
        [cx + 28, cy - 84],
        [cx + 36, cy - 72],
        [cx + 36, cy - 68],
        [cx - 36, cy - 68],
      ],
      true,
    );
    pen.part(hood, 'cloak');
    const fringe = path();
    for (let i = 0; i < 12; i++) fringe.rect(cx - 35 + i * 6, cy - 68, 2.4, 4);
    pen.part(fringe, 'cloth2');
    pen.line(hood, { w: 0.8, alpha: 0.8 });
    wheel(cx, cy, false);
  },
};

/* ------------------------------------------------------------------ Gabii's gate */

// the shared kit's gate is the empire's Porta Appia; Gabii's is a sixth-century Latin town's:
// big squared tufa blocks, plain square towers, a square opening under a timber lintel, and
// timber breastworks under tiled roofs on top
const GATE: KitArt = {
  id: 'tarquin-the-proud-gate',
  kind: 'building',
  h: 9,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "the gate of an archaic Latin town (Gabii): walls of big squared tufa blocks, two plain square towers with timber galleries under tiled roofs, a square opening under a timber lintel, the doors standing open",
  draw(pen, o) {
    const W = 150;
    const cx = W / 2;
    // big blocks laid in courses, each course's joints set between the last one's
    const blocks = (x0: number, x1: number, y0: number, y1: number, bw: number, bh: number) => {
      const j = path();
      for (let c = 0; y1 - c * bh > y0 + 0.5; c++) {
        const bot = y1 - c * bh;
        const top = Math.max(y0, bot - bh);
        if (top > y0) {
          j.moveTo(x0, top);
          j.lineTo(x1, top);
        }
        for (let x = x0 + (c % 2 ? bw / 2 : bw); x < x1 - 1; x += bw) {
          j.moveTo(x, top);
          j.lineTo(x, bot);
        }
      }
      pen.line(j, { w: 0.4, alpha: 0.45 });
    };
    // the curtain between the towers, its wall-walk behind a breastwork of planks
    const curtain = path();
    curtain.rect(44, 36, 62, 64);
    pen.part(curtain, 'stone');
    blocks(44, 106, 36, 100, 12, 7);
    const planks = path();
    planks.rect(44, 29, 62, 7);
    pen.part(planks, 'wood');
    const pj = path();
    for (let x = 48.5; x < 106; x += 4.5) {
      pj.moveTo(x, 29);
      pj.lineTo(x, 36);
    }
    pen.line(pj, { w: 0.35, alpha: 0.5 });
    pen.line(planks, { w: 0.5, alpha: 0.7 });
    // the opening, square-headed under a great beam, the doors folded back inside it
    const op = path();
    op.rect(cx - 11, 58, 22, 42);
    pen.part(op, 'dark', { alpha: 0.92 });
    const doors = path();
    doors.rect(cx - 11, 58, 4.4, 42);
    doors.rect(cx + 6.6, 58, 4.4, 42);
    pen.part(doors, 'wood');
    const studs = path();
    for (const x of [cx - 8.8, cx + 8.8]) for (let y = 62; y < 98; y += 6) circle(x, y, 0.55, studs);
    pen.part(studs, 'metal');
    pen.line(doors, { w: 0.4, alpha: 0.6 });
    const lintel = path();
    lintel.rect(cx - 15, 53, 30, 5.4);
    pen.part(lintel, 'wood');
    pen.line(lintel, { w: 0.5, alpha: 0.7 });
    // two plain square towers, each with a timber gallery under a tiled roof
    for (const tx of [33, W - 33]) {
      const t = path();
      t.rect(tx - 14, 24, 28, 76);
      pen.part(t, 'stone');
      blocks(tx - 14, tx + 14, 24, 100, 9.4, 7);
      const s = path();
      s.rect(o.light > 0 ? tx - 14 : tx + 6, 24, 8, 76);
      shade(pen, s, [tx - 14, 24, tx + 14, 100], 0.2);
      pen.line(t, { w: 0.5, alpha: 0.6 });
      const gal = path();
      gal.rect(tx - 15, 14, 30, 10);
      pen.part(gal, 'wood');
      const slits = path();
      for (let k = -2; k <= 2; k++) slits.rect(tx + k * 5.6 - 1.2, 16, 2.4, 6);
      pen.part(slits, 'dark', { alpha: 0.85 });
      pen.line(gal, { w: 0.5, alpha: 0.7 });
      const roof = path();
      poly(
        [
          [tx - 18, 14.5],
          [tx - 11, 6],
          [tx + 11, 6],
          [tx + 18, 14.5],
        ],
        true,
        roof,
      );
      pen.part(roof, 'earth');
      const courses = path();
      for (const y of [8.8, 11.6]) {
        courses.moveTo(tx - 13 - (y - 6) * 0.6, y);
        courses.lineTo(tx + 13 + (y - 6) * 0.6, y);
      }
      pen.line(courses, { w: 0.35, alpha: 0.5 });
      pen.line(roof, { w: 0.5, alpha: 0.75 });
    }
  },
};

export const ARTS: readonly KitArt[] = [MAN, WOMAN, TOMB, TEMPLE, BOOKS, POPPIES, LOOM, CARRIAGE, GATE];
