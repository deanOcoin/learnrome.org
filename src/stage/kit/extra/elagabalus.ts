import { drawFigure, type Look } from '../figures/body';
import { circle, curve, oval, poly, rng as frng, smooth, strip, type P } from '../figures/geom';
import { type Body, dims, FOOT_POSES, headPt, posed, solve } from '../figures/puppet';
import type { KitArt, Pen } from '../types';
import { detail, opt, shade } from '../world/g';

/**
 * drawings for Elagabalus's story, which the shared kit doesn't have: the boy priest of Emesa in
 * the purple and gold Herodian describes, the black stone of his god on its gilded base or its
 * car, the full-length portrait of him he sent ahead to hang in the senate house, and the view
 * of a priest running backwards before his god, the horses' heads right in front of him.
 */

const colourful = (pen: Pen) => pen.paint.mode === 'flat' || pen.paint.mode === 'painted';

/** draw in centimetres from the box's anchor (feet at [0, 0], y down), for a box h metres tall */
function inCm(pen: Pen, h: number, aspect: number, draw: (px: number) => void, anchorX = 0.5): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(anchorX * aspect * 100, 100);
  ctx.scale(1 / h, 1 / h);
  draw(h / pen.u);
  ctx.restore();
}

/* ------------------------------------------------------------------ the priest */

/**
 * Herodian 5.3.6 and 5.5.4: a long-sleeved robe of purple and gold to the feet, the legs covered
 * in the same, a crown of many-coloured stones; necklaces and bracelets
 */
const PRIEST: Look = {
  build: { tall: 0.95, broad: 0.9, belly: 0, woman: false, child: false },
  nose: 'straight',
  old: false,
  hair: 'curls',
  hairRole: 'hair',
  beard: 'none',
  head: 'none',
  headRole: 'gold',
  crest: 'none',
  crestRole: 'accent',
  // his own crown is drawn over the curls below: the shared one is the Christian emperors', with
  // its cross on top and strings of pearls at the temples
  crown: 'none',
  tilt: 0,
  top: 'robe',
  topRole: 'accent',
  hem: 2,
  sleeves: 2,
  trousers: 'gold',
  armour: 'none',
  armourRole: 'metal',
  belt: 'sash',
  beltRole: 'gold',
  drape: 'none',
  drapeRole: 'cloth',
  stripe: 'gold',
  feet: 'shoe',
  feetRole: 'gold',
  shield: 'none',
  shieldRole: 'accent',
  emblem: 'none',
  kit: { near: 'none', far: 'none' },
  standard: 'eagle',
  extras: [],
  seat: 'throne',
};

/**
 * a senator made to serve at his altars: Herodian's long-sleeved robe to the feet in the
 * Phoenician way, white with one purple stripe down the middle, and linen shoes (5.5.10)
 */
function senatorLook(seed: number): Look {
  const r = frng(seed * 389 + 7);
  return {
    ...PRIEST,
    build: { tall: 0.98 + r() * 0.06, broad: 1 + r() * 0.12, belly: 0.1 + r() * 0.25, woman: false, child: false },
    old: r() > 0.4,
    hair: r() > 0.5 ? 'short' : 'bald',
    beard: r() > 0.5 ? 'short' : 'none',
    crown: 'none',
    topRole: 'pale',
    trousers: undefined,
    belt: undefined,
    stripe: 'accent',
    feetRole: 'pale',
    extras: [],
  };
}

/**
 * Herodian's crown of many-coloured stones (5.3.6): a gold band over the curls, set with gems,
 * rising in points, in the head's own frame (face toward +x)
 */
function jewelledCrown(pen: Pen, b: Body): void {
  const H = (x: number, y: number): P => headPt(b, x, y);
  const band = poly(
    (
      [
        [10.4, -13.4],
        [10.9, -19],
        [10, -23.2],
        [7.4, -19.8],
        [4.6, -23.8],
        [1.6, -20],
        [-1.4, -23.6],
        [-4.4, -19.6],
        [-7, -22.6],
        [-9.6, -18.6],
        [-10.4, -12.6],
        [0, -14.6],
      ] as const
    ).map(([x, y]) => H(x, y)),
  );
  pen.part(band, 'gold');
  if (pen.paint.mode !== 'line') pen.line(band, { w: 1, alpha: 0.6 });
  // the stones along the band, blue and purple by turns, and a pearl on each point
  const blue = new Path2D();
  const purple = new Path2D();
  [7.4, 2.6, -2.2, -7].forEach((x, i) => circle(...H(x, -16.8), 1.4, i % 2 ? purple : blue));
  pen.part(blue, 'water');
  pen.part(purple, 'accent');
  const pearls = new Path2D();
  for (const [x, y] of [[10, -23.2], [4.6, -23.8], [-1.4, -23.6], [-7, -22.6]] as const) circle(...H(x, y), 0.9, pearls);
  pen.part(pearls, 'pale');
}

/** the boy (or a senator in his service), in centimetres from his feet */
function priest(pen: Pen, pose: string, frame: number, frames: number, seed: number, px: number, as: 'priest' | 'senator' = 'priest', reins = false): void {
  const r = frng(seed * 7919 + 2203);
  const L = as === 'senator' ? senatorLook(seed) : PRIEST;
  const d = dims(L.build);
  const free = posed(pose, frame % Math.max(1, frames), Math.max(1, frames), L.kit, (r() - 0.5) * 3);
  // leading the god's team: both fists held out before him at his chest whatever his legs do, and
  // a rein from each up to a horse's bit a metre in front of him, where the drawing's box ends
  const p = reins ? { ...free, arms: [{ world: [43, -109] as P }, { world: [38, -116] as P }] as const, grips: ['fist', 'fist'] as const } : free;
  const b = solve(p, d);
  const rein = (hand: P, bit: P, sag: number) => pen.part(strip([hand, [(hand[0] + bit[0]) / 2, (hand[1] + bit[1]) / 2 + sag], bit], [1.5, 1.4, 1.3]), 'leather');
  if (reins) rein(b.arms[1].wrist, [REIN_BIT[0] + 2, REIN_BIT[1] - 5], 7);
  drawFigure(pen, b, L, px);
  if (as === 'priest') jewelledCrown(pen, b);
  if (reins) rein(b.arms[0].wrist, REIN_BIT, 10);
}

/** where the near horse's bit is from his feet when he leads the team, centimetres (x ahead of him) */
const REIN_BIT: P = [97, -150];

const AS = ['priest', 'senator'] as const;

const PRIEST_ART: KitArt = {
  id: 'elagabalus-priest',
  kind: 'figure',
  h: 2.4,
  aspect: 1,
  anchor: [0.5, 1],
  poses: FOOT_POSES,
  options: { as: AS, reins: [false, true] },
  about:
    'Elagabalus as the priest of Emesa, about fourteen: the long-sleeved robe of purple and gold to his feet, gold trousers and shoes, a jewelled crown, pearls (Herodian 5.3.6, 5.5.4); cheer is his dance at the altars. as senator: one of the senators he made stand at his altars in a long white robe with a purple stripe (Herodian 5.5.10). reins: his fists out before him on two reins that run up to a horse’s bit a metre ahead (stand a horse there), as he led the god’s team (Herodian 5.6.7)',
  draw(pen, o) {
    const as = opt(o, 'as', AS);
    inCm(pen, 2.4, 1, (px) => priest(pen, o.pose, o.frame, o.frames, o.seed, px, as, o.v.reins === true));
  },
};

/* ------------------------------------------------------------------ the stone */

/** the stone itself, a cone rounded at its foot, from x0 to x1 at its base y, its tip at top */
function stone(pen: Pen, cx: number, base: number, w: number, h: number): void {
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const top = base - h;
  const body = smooth([
    [x0 + w * 0.06, base],
    [x0, base - h * 0.16],
    [x0 + w * 0.08, base - h * 0.42],
    [cx - w * 0.2, base - h * 0.78],
    [cx - w * 0.05, top + h * 0.02],
    [cx + w * 0.06, top + h * 0.03],
    [cx + w * 0.22, base - h * 0.76],
    [x1 - w * 0.07, base - h * 0.42],
    [x1, base - h * 0.15],
    [x1 - w * 0.06, base],
  ]);
  pen.part(body, 'dark', { pigment: 'black-glaze' });
  // Herodian's small knobs and markings on it, which the faithful read as an image of the sun
  const knobs = new Path2D();
  const r = frng(31);
  for (let i = 0; i < 9; i++) {
    const y = base - h * (0.18 + r() * 0.55);
    const span = (w / 2) * (1 - (base - y) / h) * 0.8;
    circle(cx + (r() - 0.5) * 2 * span, y, w * (0.018 + r() * 0.014), knobs);
  }
  pen.part(knobs, 'dark', { pigment: 'glaze-sheen' });
  const marks = new Path2D();
  curve([[cx - w * 0.16, base - h * 0.5], [cx - w * 0.02, base - h * 0.56], [cx + w * 0.14, base - h * 0.48]], marks);
  curve([[cx - w * 0.24, base - h * 0.3], [cx, base - h * 0.36], [cx + w * 0.22, base - h * 0.28]], marks);
  pen.line(marks, { w: 0.5, alpha: 0.35 });
  // the shine of the footlights on the polished rock, down its lit flank
  if (colourful(pen)) {
    const sheen = smooth([
      [cx + w * 0.04, top + h * 0.06],
      [cx + w * 0.16, base - h * 0.74],
      [x1 - w * 0.12, base - h * 0.4],
      [x1 - w * 0.1, base - h * 0.12],
      [x1 - w * 0.2, base - h * 0.14],
      [cx + w * 0.18, base - h * 0.5],
    ]);
    pen.part(sheen, 'pale', { alpha: 0.07 });
  }
  pen.line(body, { w: 0.6, alpha: 0.5 });
}

/** an eagle perched with its wings half open, as the coins show one on the stone */
function eagle(pen: Pen, cx: number, y: number, s: number): void {
  const wings = smooth([
    [cx - 15 * s, y - 2 * s],
    [cx - 10 * s, y - 12 * s],
    [cx - 3 * s, y - 9 * s],
    [cx, y - 4 * s],
    [cx + 3 * s, y - 9 * s],
    [cx + 10 * s, y - 12 * s],
    [cx + 15 * s, y - 2 * s],
    [cx + 5 * s, y + 2 * s],
    [cx - 5 * s, y + 2 * s],
  ]);
  pen.part(wings, 'gold');
  const body = oval(cx, y + 1 * s, 3.6 * s, 6 * s);
  pen.part(body, 'gold');
  const head = circle(cx, y - 6.5 * s, 2.4 * s);
  pen.part(head, 'gold');
  const feathers = new Path2D();
  for (const side of [-1, 1]) for (let k = 0; k < 4; k++) curve([[cx + side * (4 + k * 2.6) * s, y - (3 + k) * s], [cx + side * (6 + k * 2.6) * s, y + 0.5 * s]], feathers);
  pen.line(feathers, { w: 0.4, alpha: 0.6 });
  pen.line(wings, { w: 0.5, alpha: 0.5 });
}

/** a gilded parasol on its pole, open */
function parasol(pen: Pen, x: number, foot: number, top: number, r: number): void {
  pen.part(strip([[x, foot], [x, top + r * 0.2]], [1.4, 1.1]), 'gold');
  const canopy = smooth([
    [x - r, top + r * 0.42],
    [x - r * 0.7, top + r * 0.1],
    [x, top - r * 0.12],
    [x + r * 0.7, top + r * 0.1],
    [x + r, top + r * 0.42],
    [x + r * 0.5, top + r * 0.34],
    [x, top + r * 0.42],
    [x - r * 0.5, top + r * 0.34],
  ]);
  pen.part(canopy, 'accent');
  const ribs = new Path2D();
  for (const f of [-1, -0.5, 0, 0.5, 1]) curve([[x, top - r * 0.1], [x + f * r * 0.98, top + r * 0.4]], ribs);
  pen.line(ribs, { w: 0.5, alpha: 0.5 });
  const fringe = new Path2D();
  for (let k = -8; k <= 8; k++) circle(x + (k / 8) * r * 0.96, top + r * 0.44 - Math.abs(k / 8) * r * 0.02, r * 0.035, fringe);
  pen.part(fringe, 'gold');
}

const BASES = ['plinth', 'car'] as const;

const STONE_ART: KitArt = {
  id: 'elagabalus-stone',
  kind: 'prop',
  h: 3.2,
  aspect: 1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { base: BASES, eagle: [false, true] },
  about:
    "the god Elagabal of Emesa: a black stone, round at the foot and pointed at the top, with small knobs on it (Herodian 5.3.5), on a gilded plinth, or seen from the front on the gilded car it rode in, with parasols as on his coins; eagle perches the coins' eagle on its foot",
  draw(pen, o) {
    const base = opt(o, 'base', BASES);
    const cx = 50;
    if (base === 'plinth') {
      // a low stepped plinth sheathed in gold, the stone standing on it
      const step = poly([[18, 100], [82, 100], [80, 92], [20, 92]]);
      pen.part(step, 'gold');
      const block = poly([[24, 92], [76, 92], [74, 74], [26, 74]]);
      pen.part(block, 'gold');
      const cap = poly([[21, 74], [79, 74], [78, 70], [22, 70]]);
      pen.part(cap, 'gold');
      const studs = new Path2D();
      for (let x = 30; x <= 70; x += 8) circle(x, 83, 2, studs);
      pen.part(studs, 'accent');
      detail(pen, studs, 6, 0.4, 0.6);
      shade(pen, block, [24, 74, 76, 92], 0.25);
      pen.line(block, { w: 0.5, alpha: 0.5 });
      stone(pen, cx, 70, 40, 62);
      if (o.v.eagle === true) eagle(pen, cx, 62, 0.9);
      return;
    }
    // the car seen head on: a gilded box on two wheels whose rims face us
    for (const side of [-1, 1]) {
      const wheel = oval(cx + side * 33, 84, 4.2, 15);
      pen.part(wheel, 'gold');
      pen.part(oval(cx + side * 33, 84, 2.1, 12), 'dark', { alpha: 0.55 });
    }
    const box = poly([[22, 92], [78, 92], [80, 62], [20, 62]]);
    pen.part(box, 'gold');
    const panel = poly([[27, 88], [73, 88], [74, 67], [26, 67]]);
    pen.part(panel, 'accent');
    const discs = new Path2D();
    for (let k = 0; k < 5; k++) circle(32 + k * 9, 77.5, 3.2, discs);
    pen.part(discs, 'gold');
    const gems = new Path2D();
    for (let k = 0; k < 5; k++) circle(32 + k * 9, 77.5, 1.3, gems);
    // the gems in the discs: the cool colour against the gold
    pen.part(gems, 'water');
    shade(pen, box, [20, 62, 80, 92], 0.2);
    pen.line(box, { w: 0.6, alpha: 0.5 });
    parasol(pen, 16, 64, 22, 13);
    parasol(pen, 84, 64, 22, 13);
    stone(pen, cx, 63, 34, 56);
    if (o.v.eagle === true) eagle(pen, cx, 58, 0.8);
  },
};

/* ------------------------------------------------------------------ the portrait */

const PORTRAIT_ART: KitArt = {
  id: 'elagabalus-portrait',
  kind: 'prop',
  h: 3.4,
  aspect: 0.62,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'the full-length painting of himself in his priest\'s robes that he sent ahead to Rome, to hang high in the senate house over the statue of Victory (Herodian 5.5.6-7): the boy at an altar, in a gilt frame',
  draw(pen) {
    const W = 62;
    // the gilt frame and the painted field inside it
    const frame = poly([[0, 0], [W, 0], [W, 100], [0, 100]]);
    pen.part(frame, 'gold');
    const field = poly([[5, 4.4], [W - 5, 4.4], [W - 5, 95.6], [5, 95.6]]);
    pen.part(field, 'dark', { pigment: 'wine' });
    // a painted niche of sky behind him, and a burning altar at his side
    // a round-headed niche, straight-sided and square at the foot, inside the painted field
    const niche = new Path2D();
    niche.moveTo(11, 92);
    niche.lineTo(11, 30);
    niche.arc(W / 2, 30, W / 2 - 11, Math.PI, 0);
    niche.lineTo(W - 11, 92);
    niche.closePath();
    // painted in the Roman blue, so the boy's purple stands out against it
    pen.part(niche, 'water', { pigment: 'egyptian-blue' });
    // his god's sun, painted in the niche over the altar
    const rays = new Path2D();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      poly([[42 + Math.cos(a) * 5.4, 30 + Math.sin(a) * 5.4], [42 + Math.cos(a + 0.13) * 9.4, 30 + Math.sin(a + 0.13) * 9.4], [42 + Math.cos(a + 0.26) * 5.4, 30 + Math.sin(a + 0.26) * 5.4]], true, rays);
    }
    pen.part(rays, 'gold');
    pen.part(circle(42, 30, 5.6), 'gold');
    const altar = poly([[38, 92], [50, 92], [49, 76], [39, 76]]);
    pen.part(altar, 'marble');
    pen.part(smooth([[39, 76], [41, 69], [44, 72], [46, 66], [48, 74], [49, 76]]), 'fire');
    pen.line(altar, { w: 0.4, alpha: 0.5 });
    // the boy, painted standing in his robes, a little turned toward the altar
    const ctx = pen.ctx;
    ctx.save();
    ctx.translate(23, 93);
    const k = 0.47;
    ctx.scale(k, k);
    priest(pen, 'stand', 0, 1, 7, 1 / (pen.u * k));
    ctx.restore();
    // the frame's mouldings
    const moulding = new Path2D();
    poly([[2.4, 2], [W - 2.4, 2], [W - 2.4, 98], [2.4, 98]], true, moulding);
    poly([[5, 4.4], [W - 5, 4.4], [W - 5, 95.6], [5, 95.6]], true, moulding);
    pen.line(moulding, { w: 0.6, alpha: 0.6 });
    shade(pen, frame, [0, 0, W, 100], 0.12);
  },
};

/* ------------------------------------------------------------------ first person: running backwards */

const HW = 178;

/** a white horse's head and chest from the front, its poll at (cx, y0), s its scale */
function horseFront(pen: Pen, cx: number, y0: number, s: number, near: boolean, dark: number): void {
  const coat = { pigment: 'linen' } as const;
  // the chest and neck behind the head, broad, falling away below the frame
  const chest = smooth([
    [cx - 13 * s, 112],
    [cx - 12.5 * s, y0 + 30 * s],
    [cx - 8 * s, y0 + 12 * s],
    [cx + 8 * s, y0 + 12 * s],
    [cx + 12.5 * s, y0 + 30 * s],
    [cx + 13 * s, 112],
  ]);
  pen.part(chest, 'pale', coat);
  if (colourful(pen)) pen.part(chest, 'dark', { alpha: 0.18 + dark });
  // the collar of the harness across the chest, gold, hung with discs
  const collar = strip(
    [
      [cx - 12.6 * s, y0 + 38 * s],
      [cx, y0 + 43 * s],
      [cx + 12.6 * s, y0 + 38 * s],
    ],
    [4.2 * s],
  );
  pen.part(collar, 'gold');
  const bosses = new Path2D();
  for (const f of [-0.66, 0, 0.66]) circle(cx + f * 12 * s, y0 + (42.4 - Math.abs(f) * 4) * s, 1.8 * s, bosses);
  pen.part(bosses, 'water');
  // the ears, pricked toward the god behind us
  for (const side of [-1, 1]) {
    const ear = smooth([
      [cx + side * 3 * s, y0 + 1 * s],
      [cx + side * 5.2 * s, y0 - 9 * s],
      [cx + side * 6.4 * s, y0 - 1 * s],
    ]);
    pen.part(ear, 'pale', coat);
    pen.part(smooth([[cx + side * 4.2 * s, y0 - 0.5 * s], [cx + side * 5.2 * s, y0 - 6.5 * s], [cx + side * 5.8 * s, y0 - 0.5 * s]]), 'dark', { alpha: 0.35 });
  }
  // the long face: broad at the eyes, narrowing to the muzzle
  const face = smooth([
    [cx - 5.5 * s, y0],
    [cx - 8.4 * s, y0 + 7 * s],
    [cx - 7.4 * s, y0 + 14 * s],
    [cx - 4.8 * s, y0 + 25 * s],
    [cx - 5.4 * s, y0 + 31 * s],
    [cx, y0 + 34 * s],
    [cx + 5.4 * s, y0 + 31 * s],
    [cx + 4.8 * s, y0 + 25 * s],
    [cx + 7.4 * s, y0 + 14 * s],
    [cx + 8.4 * s, y0 + 7 * s],
    [cx + 5.5 * s, y0],
  ]);
  pen.part(face, 'pale', coat);
  if (colourful(pen)) {
    // the far cheek in shade, the muzzle a little grey
    pen.part(smooth([[cx + 1 * s, y0 + 1 * s], [cx + 8.4 * s, y0 + 7 * s], [cx + 7.4 * s, y0 + 14 * s], [cx + 4.8 * s, y0 + 25 * s], [cx + 5.4 * s, y0 + 31 * s], [cx + 2 * s, y0 + 33 * s], [cx + 2.6 * s, y0 + 14 * s]]), 'dark', { alpha: 0.16 + dark });
    pen.part(oval(cx, y0 + 30 * s, 5 * s, 4 * s), 'pale', { pigment: 'marble-shadow', alpha: 0.7 });
  }
  // the forelock, the eyes on either side, the nostrils
  pen.part(smooth([[cx - 2.4 * s, y0 - 0.5 * s], [cx + 2.6 * s, y0 - 1 * s], [cx + 1.6 * s, y0 + 6 * s], [cx - 0.4 * s, y0 + 8 * s], [cx - 1.8 * s, y0 + 5 * s]]), 'pale', { pigment: 'marble-shadow' });
  const eyes = new Path2D();
  oval(cx - 7.2 * s, y0 + 10 * s, 1.1 * s, 1.7 * s, 0, eyes);
  oval(cx + 7.2 * s, y0 + 10 * s, 1.1 * s, 1.7 * s, 0, eyes);
  oval(cx - 2.6 * s, y0 + 31 * s, 1.2 * s, 1.8 * s, -0.3, eyes);
  oval(cx + 2.6 * s, y0 + 31 * s, 1.2 * s, 1.8 * s, 0.3, eyes);
  pen.part(eyes, 'dark', { pigment: 'black-glaze' });
  // the bridle: browband, noseband and cheek straps in gold, a jewelled disc on the brow
  const bridle = new Path2D();
  strip([[cx - 6.6 * s, y0 + 3.4 * s], [cx, y0 + 5.2 * s], [cx + 6.6 * s, y0 + 3.4 * s]], [1.5 * s], bridle);
  strip([[cx - 5.4 * s, y0 + 23 * s], [cx, y0 + 24.4 * s], [cx + 5.4 * s, y0 + 23 * s]], [1.6 * s], bridle);
  strip([[cx - 7.6 * s, y0 + 4 * s], [cx - 5.6 * s, y0 + 24 * s]], [1.2 * s], bridle);
  strip([[cx + 7.6 * s, y0 + 4 * s], [cx + 5.6 * s, y0 + 24 * s]], [1.2 * s], bridle);
  pen.part(bridle, 'gold');
  pen.part(circle(cx, y0 + 6 * s, 2.6 * s), 'gold');
  pen.part(circle(cx, y0 + 6 * s, 1.4 * s), near ? 'accent' : 'water');
  // a purple plume nodding on the poll
  pen.part(smooth([[cx - 1.2 * s, y0], [cx - 2.4 * s, y0 - 7 * s], [cx, y0 - 12 * s], [cx + 2.4 * s, y0 - 7 * s], [cx + 1.2 * s, y0]]), 'accent');
  if (pen.paint.mode !== 'line') pen.line(face, { w: 0.5, alpha: 0.45 });
  else pen.line(face, { w: 0.6, alpha: 0.9 });
}

/**
 * a fist from below the frame in a purple sleeve, gold at the cuff and a bracelet, gripping a
 * rein: seen from behind, the back of the hand, the curled fingers in a row over the rein, the
 * thumb pressing it on the inner side, the slack end hanging out under the little finger
 */
function fist(pen: Pen, c: P, s: number, side: -1 | 1): void {
  const turn = side * 0.28;
  const S = (x: number, y: number): P => {
    const ca = Math.cos(turn);
    const sa = Math.sin(turn);
    return [c[0] + (x * ca - y * sa) * s, c[1] + (x * sa + y * ca) * s];
  };
  // the inner side, toward the middle of the view, where the thumb is
  const inner = -side;
  // the long sleeve, wide at the elbow below the frame
  pen.part(smooth([S(-15, 46), S(-9, 6), S(9, 6), S(15, 46)]), 'accent');
  const folds = new Path2D();
  curve([S(-4, 44), S(-2, 12)], folds);
  curve([S(6, 44), S(4, 14)], folds);
  pen.line(folds, { w: 0.5, alpha: 0.4 });
  pen.part(strip([S(-9.5, 7), S(9.5, 7)], [3.4 * s]), 'gold');
  pen.part(strip([S(-7, 2.2), S(7, 2.2)], [1.6 * s]), 'gold');
  // the rein's slack end, out under the little finger and hanging
  pen.part(strip([S(side * 5.8, -2), S(side * 8.6, 4), S(side * 8.2, 11)], [1.4 * s, 1.3 * s, 1.1 * s]), 'leather');
  const edge = pen.paint.mode !== 'line';
  // the back of the hand, broad at the knuckles
  const back = smooth([S(-6.4, 3.4), S(-7.6, -3), S(-7, -7.4), S(0, -8.4), S(7, -7.6), S(7.8, -3), S(6.6, 3.4), S(0, 4.4)]);
  pen.part(back, 'skin');
  if (edge) pen.line(back, { w: 0.5, alpha: 0.5 });
  // the four fingers curled over the rein, a row of knuckles along the top
  const fingers = new Path2D();
  for (let i = 0; i < 4; i++) {
    const [fx, fy] = S(-5.3 + i * 3.55, -9 + Math.abs(i - 1.5) * 0.5);
    oval(fx, fy, 1.95 * s, 2.5 * s, side * 16, fingers);
  }
  pen.part(fingers, 'skin');
  pen.line(fingers, { w: 0.45, alpha: 0.55 });
  const creases = new Path2D();
  curve([S(-6.2, -6.4), S(0, -7.1), S(6.2, -6.4)], creases);
  pen.line(creases, { w: 0.4, alpha: 0.4 });
  // the thumb along the inner side, pressing the rein to the first finger
  const thumb = smooth([S(inner * 5.4, -1), S(inner * 8.4, -4.6), S(inner * 7.4, -9.4), S(inner * 4.8, -9), S(inner * 4.4, -5)]);
  pen.part(thumb, 'skin');
  if (edge) pen.line(thumb, { w: 0.45, alpha: 0.55 });
  // a gold ring with a stone on the first finger
  const [rx, ry] = S(inner * 5.3, -8.1);
  pen.part(circle(rx, ry, 1.15 * s), 'gold');
  pen.part(circle(rx, ry, 0.55 * s), 'water');
}

const HOLD_TEAM: KitArt = {
  id: 'elagabalus-hold-team',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  // four frames: a whole-screen drawing, so each frame is costly; the rig's bob does the rest
  poses: { run: 4, stand: 1 },
  about:
    "first person, running backwards before the god's chariot (Herodian 5.6.7): the white horses' heads close in front, nodding, and your own hands in jewelled purple sleeves on their reins",
  draw(pen, o) {
    const ph = o.frames > 0 ? o.frame / o.frames : 0;
    const amp = o.pose === 'stand' ? 0 : 1;
    // six abreast across the lower half of the view, the middle pair nearest; over their ears you
    // see the god in his car, the street and the crowd
    const team: { x: number; s: number; y: number; near: boolean; dark: number; k: number }[] = [
      { x: HW / 2 - 53, s: 0.56, y: 56, near: false, dark: 0.08, k: 0 },
      { x: HW / 2 + 53, s: 0.56, y: 56, near: false, dark: 0.08, k: 1 },
      { x: HW / 2 - 32, s: 0.6, y: 55, near: false, dark: 0.04, k: 2 },
      { x: HW / 2 + 32, s: 0.6, y: 55, near: false, dark: 0.04, k: 3 },
      { x: HW / 2 - 11, s: 0.66, y: 54, near: true, dark: 0, k: 4 },
      { x: HW / 2 + 11, s: 0.66, y: 54, near: true, dark: 0, k: 5 },
    ];
    for (const h of team) {
      // each head nods with its own stride, a quarter out from its neighbour
      const nod = Math.sin((ph + h.k * 0.27) * Math.PI * 2) * 1.2 * amp;
      horseFront(pen, h.x, h.y + nod, h.s, h.near, h.dark);
    }
    // the reins from the two middle horses' bits down to your hands, crossing as a driver's do
    const bob = Math.sin(ph * Math.PI * 4) * 1.2 * amp;
    // the hands held up and out in front at chest height, so a wide screen's caption band, which
    // covers the bottom fifth of the view, leaves them clear
    const lh: P = [HW / 2 - 22, 76 + bob];
    const rh: P = [HW / 2 + 22, 76 - bob];
    const s0 = 0.66;
    const bit = (x: number, side: -1 | 1): P => [x + side * 5.4 * s0, 54 + 24 * s0];
    const rein = (a: P, m: P, b: P) => pen.part(strip([a, m, b], [1.1, 1, 0.9]), 'leather');
    rein(bit(HW / 2 - 11, -1), [HW / 2 - 17, 74], [lh[0] + 2.6, lh[1] - 6.2]);
    rein(bit(HW / 2 + 11, -1), [HW / 2 - 6, 76], [lh[0] + 3.8, lh[1] - 6]);
    rein(bit(HW / 2 + 11, 1), [HW / 2 + 17, 74], [rh[0] - 2.6, rh[1] - 6.2]);
    rein(bit(HW / 2 - 11, 1), [HW / 2 + 6, 76], [rh[0] - 3.8, rh[1] - 6]);
    fist(pen, lh, 0.72, -1);
    fist(pen, rh, 0.72, 1);
  },
};

/* ------------------------------------------------------------------ the flowers */

/**
 * the Historia Augusta's heap: violets and other flowers (Heliogabalus 21.5), not the roses of
 * the painting, piled over a couch. drawn as a mound of leaves studded with blooms
 */
const FLOWERS_ART: KitArt = {
  id: 'elagabalus-flowers',
  kind: 'prop',
  h: 1,
  aspect: 2.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { loose: [false, true] },
  about: 'a heap of violets and other flowers, as the Historia Augusta has him drop on his guests (Heliogabalus 21.5); grow it to bury a couch. loose: a falling handful of blooms, no heap',
  draw(pen, o) {
    const W = 240;
    const r = frng(o.seed * 131 + 17);
    if (o.v.loose === true) {
      // a handful in the air: blooms scattered in a loose ball, the violets first
      const pigs = ['lapis', 'imperial-purple', 'lapis', 'toga-white', 'saffron', 'rose'];
      pigs.forEach((pig, k) => {
        const p = new Path2D();
        for (let i = 0; i < 7; i++) {
          const a = r() * Math.PI * 2;
          const d = Math.sqrt(r()) * 40;
          const x = W / 2 + Math.cos(a) * d * 2.2;
          const y = 52 + Math.sin(a) * d;
          for (let q = 0; q < 5; q++) {
            const b = (q / 5) * Math.PI * 2;
            circle(x + Math.cos(b) * 5, y + Math.sin(b) * 5, 5.4, p);
          }
        }
        pen.part(p, 'accent', { pigment: pig });
        if (k === 0) detail(pen, p, 4, 0.3, 0.4);
      });
      return;
    }
    const top = (x: number) => 100 - 88 * Math.pow(Math.sin((Math.PI * (x - 4)) / (W - 8)), 0.8);
    const mound = new Path2D();
    mound.moveTo(4, 100);
    for (let x = 4; x <= W - 4; x += 6) mound.lineTo(x, top(x) + Math.sin(x * 0.7) * 2.2);
    mound.lineTo(W - 4, 100);
    mound.closePath();
    pen.part(mound, 'plant', { pigment: 'cypress' });
    shade(pen, mound, [4, 12, W - 4, 100], 0.2);
    // the blooms: violets above all, then white, gold and a few pink, thickest on the surface
    const kinds: readonly (readonly [string, number])[] = [
      ['lapis', 0.32],
      ['imperial-purple', 0.3],
      ['toga-white', 0.16],
      ['saffron', 0.12],
      ['rose', 0.1],
    ];
    const paths = kinds.map(() => new Path2D());
    const hearts = new Path2D();
    for (let i = 0; i < 260; i++) {
      const x = 10 + r() * (W - 20);
      const t = top(x);
      const y = t + Math.pow(r(), 1.8) * (100 - t);
      let u = r();
      let k = 0;
      while (k < kinds.length - 1 && u > kinds[k][1]) {
        u -= kinds[k][1];
        k++;
      }
      const rad = 2.4 + r() * 1.6;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 + r() * 0.3;
        circle(x + Math.cos(a) * rad * 0.6, Math.min(99, y + Math.sin(a) * rad * 0.6), rad * 0.55, paths[k]);
      }
      circle(x, Math.min(99, y), rad * 0.3, hearts);
    }
    kinds.forEach(([pig], k) => pen.part(paths[k], 'accent', { pigment: pig }));
    pen.part(hearts, 'gold');
    detail(pen, paths[0], 4, 0.3, 0.4);
  },
};

export const ARTS: readonly KitArt[] = [PRIEST_ART, STONE_ART, PORTRAIT_ART, HOLD_TEAM, FLOWERS_ART];
