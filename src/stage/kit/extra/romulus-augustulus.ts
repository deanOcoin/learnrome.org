import { circle, curve, oval, smooth, strip, type P as Pt, type Q } from '../figures/geom';
import type { KitArt, Pen, Role } from '../types';
import { detail, glow, lightThrough, P, porch, rng, TAU } from '../world/g';

/**
 * drawings for the story of Romulus Augustulus, the founder's shadow play played once more for the
 * last emperor of his name: the castle on the bay of Naples he was sent to live in, the mountain
 * across the bay, the diadem and the chest the regalia went east in, and his own hands on the
 * throne's arms for the morning the doors opened. cut-outs first, like Romulus's: big outlines,
 * the detail cut through so the lamp shows in it.
 */

/** fill each shape on its own: two shapes overlapping in one path can cut a hole where they cross */
const each = (pen: Pen, role: Role, shapes: readonly Path2D[]) => {
  for (const s of shapes) pen.part(s, role);
};

const rect = (x: number, y: number, w: number, h: number): Path2D => {
  const p = P();
  p.rect(x, y, w, h);
  return p;
};

/** a run of battlements along a wall top at y, from x0 to x1 */
function merlons(x0: number, x1: number, y: number, out: Path2D[], w = 2.2, gap = 1.8, h = 2.4): void {
  for (let x = x0; x + w <= x1 + 0.01; x += w + gap) out.push(rect(x, y - h, w, h + 0.4));
}

/* ------------------------------------------------------------------ the castle on the bay */

/**
 * the Castellum Lucullanum, where Odoacer sent the boy in 476 (Jordanes, Getica 242): a fortified
 * villa on the islet off Naples where Lucullus had his, now the Castel dell'Ovo. a rocky islet with
 * a causeway of arches back to the shore on the left, a sea wall with square towers, the villa's
 * hall and portico inside it, a tower room for the view, and stone pines. lit puts lamps in the
 * windows and the gate
 */
const CASTLE: KitArt = {
  id: 'romulus-augustulus-castle',
  kind: 'building',
  h: 14,
  aspect: 2.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { lit: [true, false] },
  about:
    'the Castellum Lucullanum on its islet off Naples, as a shadow-play cut-out: a causeway of arches from the shore at the left, a sea wall with three square towers, the villa hall and portico inside, a tower room, stone pines; lit puts lamps in the windows and the gate',
  draw(pen, o) {
    const r = rng(o.seed, 51);
    const lit = o.v.lit !== false;
    const jag = () => (r() - 0.5) * 2.4;
    // the islet: low on the left where the causeway lands, a craggy face falling to the sea on the right
    const rock: Q[] = [
      [36, 101, 1],
      [38, 92],
      [46, 85 + jag()],
      [56, 80],
      [70, 77 + jag()],
      [92, 75],
      [120, 74 + jag()],
      [150, 74],
      [176, 75 + jag()],
      [196, 77],
      [208, 80 + jag()],
      [214, 86],
      [219, 90 + jag()],
      [224, 95],
      [232, 101, 1],
    ];
    pen.part(smooth(rock, true), 'stone');
    // the causeway: a deck on arches, the lamp showing under each
    const deck = P();
    deck.moveTo(-1, 85);
    deck.lineTo(46, 83);
    deck.lineTo(46, 101);
    deck.lineTo(-1, 101);
    deck.closePath();
    pen.part(deck, 'stone');
    const arches = P();
    for (let i = 0; i < 4; i++) {
      const x = 3 + i * 10.6;
      arches.moveTo(x, 101);
      arches.lineTo(x, 93);
      arches.arc(x + 3.6, 93, 3.6, Math.PI, 0);
      arches.lineTo(x + 7.2, 101);
      arches.closePath();
    }
    lightThrough(pen, arches, 0.92);
    // the parapet along the causeway
    const rail: Path2D[] = [];
    merlons(0, 44, 83.4, rail, 1.4, 2.2, 1.6);
    each(pen, 'stone', rail);

    // the sea wall on the rock, its towers, and the gate where the causeway arrives
    const wall: Path2D[] = [];
    wall.push(smooth([[52, 82, 1], [52, 60, 1], [212, 60, 1], [212, 84, 1], [196, 80], [150, 77], [92, 78], [60, 81]], true));
    merlons(52, 212, 60, wall);
    const towers: readonly [number, number, number][] = [
      [50, 44, 14],
      [124, 47, 13],
      [200, 41, 15],
    ];
    for (const [x, top, w] of towers) {
      wall.push(rect(x, top, w, 64 - top + 16));
      merlons(x - 0.6, x + w + 0.6, top, wall, 2.4, 1.6, 2.8);
    }
    each(pen, 'stone', wall);

    // inside the wall: the villa's hall with its gabled roof, the portico on the sea side, and the
    // tower room above it all for the view of the bay
    const villa: Path2D[] = [];
    villa.push(rect(70, 47, 50, 14));
    villa.push(smooth([[67, 48, 1], [95, 37.5, 1], [123, 48, 1]], true));
    villa.push(rect(142, 49, 54, 2.2));
    villa.push(smooth([[140, 49.5, 1], [169, 43.5, 1], [198, 49.5, 1]], true));
    for (let x = 143; x <= 194; x += 5.1) villa.push(rect(x, 51, 1.3, 9.4));
    villa.push(rect(150, 21, 12, 28));
    villa.push(smooth([[148, 21.5, 1], [156, 13, 1], [164, 21.5, 1]], true));
    each(pen, 'stone', villa);
    // the dark behind the portico's columns lets a little of the lamp through
    const gaps = P();
    for (let x = 144.3; x < 194; x += 5.1) gaps.rect(x, 51.4, 3.8, 8.6);
    porch(pen, gaps);

    // the stones of the wall and the towers, and the roof tiles, cut fine
    const courses = P();
    for (let y = 64; y < 80; y += 3.4) {
      courses.moveTo(53, y);
      courses.lineTo(211, y + (r() - 0.5) * 0.6);
    }
    for (const [x, top, w] of towers) {
      for (let y = top + 4; y < 62; y += 3.6) {
        courses.moveTo(x + 0.6, y);
        courses.lineTo(x + w - 0.6, y);
      }
    }
    detail(pen, courses, 3.4, 0.22, 0.55);
    const tiles = P();
    for (let x = 72; x < 120; x += 2.4) curve([[95 + (x - 95) * 0.25, 39], [x, 47.4]], tiles);
    for (let x = 143; x < 196; x += 2.6) curve([[169 + (x - 169) * 0.2, 44.4], [x, 49.2]], tiles);
    detail(pen, tiles, 2.4, 0.22, 0.45);

    // the stone pines of the bay, on the rock and inside the wall
    const trees: Path2D[] = [];
    const pine = (x: number, y: number, s: number, lean: number) => {
      trees.push(strip([[x, y + 1], [x + lean * 0.5, y - 9 * s], [x + lean, y - 17 * s]], [1.5 * s, 1.1 * s, 0.8 * s]));
      const cx = x + lean;
      const cy = y - 17.5 * s;
      trees.push(smooth([[cx - 11 * s, cy + 1.6, 1], [cx - 8 * s, cy - 3.4 * s], [cx, cy - 5 * s], [cx + 8.6 * s, cy - 3.2 * s], [cx + 11.6 * s, cy + 1.6, 1]], true));
      trees.push(smooth([[cx - 6 * s, cy - 3 * s, 1], [cx - 1 * s, cy - 7 * s], [cx + 6.4 * s, cy - 3.4 * s, 1]], true));
    };
    pine(132, 60, 0.95, -2.4);
    pine(184, 62, 0.8, 3);
    pine(221, 92, 0.9, 4.4);
    pine(40, 86, 0.75, -2);
    each(pen, 'plant', trees);

    // the windows and the gate: lamps lit for the evening, or dark
    const wins: Pt[] = [
      [76, 52],
      [84, 52],
      [92, 52],
      [100, 52],
      [108, 52],
      [116, 52],
      [156, 27],
      [156, 36],
      [57, 50],
      [130.5, 53],
      [207, 48],
    ];
    const holes = P();
    for (const [x, y] of wins) holes.rect(x - 1, y - 1.6, 2, 3.2);
    pen.part(holes, lit ? 'fire' : 'dark', { alpha: lit ? 0.95 : 0.5 });
    const gate = P();
    gate.moveTo(60, 82);
    gate.lineTo(60, 73.5);
    gate.arc(64, 73.5, 4, Math.PI, 0);
    gate.lineTo(68, 82);
    gate.closePath();
    pen.part(gate, lit ? 'fire' : 'dark', { alpha: lit ? 0.9 : 0.5 });
    if (lit) {
      glow(pen, 64, 78, 7, 0.4);
      for (const [x, y] of wins.slice(0, 7)) glow(pen, x, y, 2.6, 0.3);
    }
  },
};

/**
 * Vesuvius across the bay: the long ridge of Somma on the left and the cone beside it, as a
 * cut-out held far back toward the lamp, its foot fading into a mist over the water
 */
const VESUVIUS: KitArt = {
  id: 'romulus-augustulus-vesuvius',
  kind: 'nature',
  h: 30,
  aspect: 3,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'Vesuvius seen across the bay of Naples as a far shadow-play cut-out: the ridge of Somma and the cone beside it, its foot fading into a mist over the water',
  draw(pen) {
    const W = 300;
    const hill = smooth(
      [
        [-2, 101, 1],
        [-2, 88],
        [24, 80],
        [52, 62],
        [76, 46],
        [98, 37],
        [114, 33.5],
        [124, 35],
        [134, 41],
        [142, 39],
        [152, 28],
        [164, 18],
        [174, 15.5],
        [186, 17],
        [196, 24],
        [214, 40],
        [238, 58],
        [262, 74],
        [284, 86],
        [302, 92],
        [302, 101, 1],
      ],
      true,
    );
    // the foot fades into the lamp's light as Romulus's hills do, in sheets laid one over another
    const ctx = pen.ctx;
    ctx.save();
    ctx.clip(hill);
    pen.part(rect(-4, -4, W + 8, 66), 'earth');
    const n = 22;
    const fade = (j: number) => (j >= n ? 0 : Math.pow(1 - (j + 0.5) / n, 1.5));
    for (let i = 0; i < n; i++) pen.part(rect(-4, 60, W + 8, 2 + (i + 1) * (40 / n)), 'earth', { alpha: 1 - (1 - fade(i)) / (1 - fade(i + 1)) });
    ctx.restore();
    // the gullies down the cone, cut faint
    const gullies = P();
    for (let i = 0; i < 6; i++) {
      const x = 160 + i * 6;
      curve([[x, 20 + Math.abs(i - 2.5) * 1.5], [x - 6 + i * 2.6, 40], [x - 12 + i * 5.4, 58]], gullies);
    }
    detail(pen, gullies, 5, 0.35, 0.4);
  },
};

/* ------------------------------------------------------------------ the regalia */

/**
 * the emperor's diadem as the late coins show it: a band of pearls round a row of gems, a great
 * jewel over the brow, and the strings of pearls that hang at the sides. seen from in front and a
 * little above, so the band is an ellipse; the pearls are cut through, so the lamp shines in them
 */
const DIADEM: KitArt = {
  id: 'romulus-augustulus-diadem',
  kind: 'prop',
  h: 0.36,
  aspect: 1.5,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about: "the western emperor's diadem, sent to Constantinople in 476: a band of pearls and gems seen from the front and a little above, the great jewel over the brow, pearl strings hanging at the sides; the pearls are cut through",
  draw(pen) {
    const cx = 75;
    const cy = 44;
    // the band: a ring seen at a slant, the far side thinner than the near
    const band = P();
    band.ellipse(cx, cy, 52, 17, 0, 0, TAU);
    band.ellipse(cx, cy - 1.6, 44.5, 11.5, 0, 0, TAU, true);
    pen.part(band, 'gold');
    // the frontal jewel standing up over the brow, in its setting
    pen.part(smooth([[cx - 11, 60, 1], [cx - 9, 46], [cx, 34], [cx + 9, 46], [cx + 11, 60, 1]], true), 'gold');
    // the pendants at either side, strings of three pearls ending in a drop
    const hang: Path2D[] = [];
    for (const side of [-1, 1]) {
      const x = cx + side * 47;
      hang.push(strip([[x, cy + 6], [x + side * 1.6, cy + 30]], [1.4, 1.2]));
      for (let k = 0; k < 3; k++) hang.push(circle(x + side * (0.5 + k * 0.5), cy + 12 + k * 6.4, 2.7));
      hang.push(smooth([[x + side * 1.6 - 3, cy + 33], [x + side * 1.6, cy + 29], [x + side * 1.6 + 3, cy + 33], [x + side * 1.6, cy + 40, 1]], true));
    }
    each(pen, 'gold', hang);
    // the pearls along the near edge and the gems between them, cut through to the lamp
    const pearls = P();
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI * 0.04 + (i / 18) * Math.PI * 0.92;
      const x = cx + Math.cos(a) * 48.2;
      const y = cy + Math.sin(a) * 14.4;
      if (Math.abs(x - cx) < 10) continue;
      circle(x, y, 1.65, pearls);
    }
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 1.08 + (i / 10) * Math.PI * 0.84;
      circle(cx + Math.cos(a) * 48.4, cy + Math.sin(a) * 14.4 - 0.6, 1.2, pearls);
    }
    lightThrough(pen, pearls, 0.9);
    const gems = P();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * 0.16 + (i / 5) * Math.PI * 0.68;
      const x = cx + Math.cos(a) * 48.2;
      if (Math.abs(x - cx) < 14) continue;
      oval(x, cy + Math.sin(a) * 14.4 - 4.2, 2.2, 1.6, 0, gems);
    }
    // the great jewel and the pearls that ring it
    oval(cx, 49.5, 4.6, 5.8, 0, gems);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      circle(cx + Math.cos(a) * 8, 49.5 + Math.sin(a) * 9.2, 1.2, gems);
    }
    lightThrough(pen, gems, 0.85);
  },
};

/**
 * the chest the regalia went east in: a coffer bound in iron on short feet. open, its lid stands
 * up behind and the purple cloak lies folded in it, its border and the great brooch hanging over
 * the front; shut, the barrel lid is down and the hasp closed
 */
const CHEST: KitArt = {
  id: 'romulus-augustulus-chest',
  kind: 'prop',
  h: 1.1,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { open: 1, shut: 1 },
  about: 'the coffer the western regalia went to Constantinople in: bound in iron, on short feet; open, the lid stands up behind it and the purple cloak lies folded inside, its border and great brooch hanging over the front; shut, the lid is down and the hasp closed',
  draw(pen, o) {
    const open = o.pose !== 'shut';
    const box = smooth([[18, 100, 1], [18, 58, 1], [132, 58, 1], [132, 100, 1]], true);
    if (open) {
      // the lid, swung up and back on its hinges, its inner face toward us
      pen.part(smooth([[19, 60, 1], [16, 22, 1], [24, 16], [75, 12], [126, 16], [134, 22, 1], [131, 60, 1]], true), 'wood');
      const inner = P();
      inner.moveTo(26, 56);
      inner.lineTo(24, 26);
      inner.quadraticCurveTo(75, 19, 126, 26);
      inner.lineTo(124, 56);
      detail(pen, inner, 4, 0.45, 0.7);
      // the cloak, folded high in the box, its edge and fold lines cut in so it shows against the lid
      const cloak = smooth([[22, 60, 1], [28, 50], [46, 45], [75, 43], [104, 45], [122, 50], [128, 60, 1]], true);
      pen.part(cloak, 'cloth');
      const top = P();
      curve([[23, 58], [28, 50.4], [46, 45.4], [75, 43.4], [104, 45.4], [122, 50.4], [127, 58]], top);
      pen.line(top, { w: 1.3, alpha: 1 });
      const folds = P();
      curve([[34, 56], [52, 49], [74, 47.5]], folds);
      curve([[78, 47.5], [100, 49], [118, 56]], folds);
      curve([[44, 58], [76, 52], [108, 58]], folds);
      detail(pen, folds, 3, 0.5, 0.8);
    }
    pen.part(box, 'wood');
    if (!open) pen.part(smooth([[16, 60, 1], [18, 50], [40, 43], [75, 40], [110, 43], [132, 50], [134, 60, 1]], true), 'wood');
    // the feet
    each(pen, 'wood', [rect(20, 99, 9, 1.4), rect(121, 99, 9, 1.4)]);
    // the iron bands and the lock plate, and the boards between them
    const iron: Path2D[] = [rect(30, 58, 4.4, 42), rect(116, 58, 4.4, 42), rect(18, 70, 114, 3.4)];
    if (!open) iron.push(strip([[32, 60], [32, 48], [40, 43]], [4.4, 4.4, 4]), strip([[118, 60], [118, 48], [110, 43]], [4.4, 4.4, 4]));
    each(pen, 'metal', iron);
    const boards = P();
    for (let y = 80; y < 100; y += 9) {
      boards.moveTo(19, y);
      boards.lineTo(131, y);
    }
    detail(pen, boards, 4, 0.35, 0.6);
    const lock = P();
    lock.rect(70, open ? 60 : 56, 10, 12);
    pen.part(lock, 'metal');
    const keyhole = P();
    circle(75, open ? 64.5 : 60.5, 1.4, keyhole);
    keyhole.rect(74.4, open ? 64.5 : 60.5, 1.2, 3.4);
    lightThrough(pen, keyhole, 0.9);
    // rivets on the bands, cut through
    const rivets = P();
    for (const x of [32.2, 118.2]) for (let y = 62; y < 98; y += 7) circle(x, y, 0.8, rivets);
    lightThrough(pen, rivets, 0.7);
    if (open) {
      // the cloak's gold border hanging over the front, and the great brooch pinned to it with
      // its three chains of pearls
      const flap = smooth([[38, 58, 1], [40, 66], [52, 69], [64, 66], [66, 58, 1]], true);
      pen.part(flap, 'cloth');
      const flapEdge = P();
      curve([[38.4, 59], [40.4, 66], [52, 69], [63.6, 66], [65.6, 59]], flapEdge);
      pen.line(flapEdge, { w: 1, alpha: 0.9 });
      const hem = P();
      curve([[40.5, 63], [52, 66.4], [63.6, 63]], hem);
      detail(pen, hem, 2, 0.9, 0.9);
      pen.part(circle(98, 64, 6.6), 'gold');
      pen.line(circle(98, 64, 6.6), { w: 0.9, alpha: 0.9 });
      const chains: Path2D[] = [];
      for (const dx of [-3.6, 0, 3.6]) {
        chains.push(strip([[98 + dx, 69], [98 + dx * 1.1, 78]], [0.9, 0.8]));
        chains.push(circle(98 + dx * 1.12, 80, 1.6));
      }
      each(pen, 'gold', chains);
      const stone = P();
      oval(98, 64, 2.6, 3.2, 0, stone);
      for (let i = 0; i < 8; i++) circle(98 + Math.cos((i / 8) * TAU) * 4.8, 64 + Math.sin((i / 8) * TAU) * 4.8, 0.7, stone);
      lightThrough(pen, stone, 0.85);
    }
  },
};

/* ------------------------------------------------------------------ the boy's hands, first person */

const HW = 178;

/**
 * one arm of the throne coming in from a lower corner and ending in a lion's head, and the boy's
 * hand on it: drawn for the left side, in the hand's own frame, mirrored for the right
 */
function armAndHand(pen: Pen, side: -1 | 1, grip: number): void {
  const ctx = pen.ctx;
  ctx.save();
  if (side === 1) {
    ctx.translate(HW, 0);
    ctx.scale(-1, 1);
  }
  // set in from the corners, where a sitter sees his own forearms, so an upright phone, which keeps
  // only the middle of the frame, still shows the hands on the lions
  ctx.translate(16, 0);
  // the arm of the throne, carved, running forward from below the frame's edge
  const arm = smooth([[-24, 101, 1], [-24, 92], [-4, 82], [14, 77], [30, 72], [40, 70.5], [46, 74], [42, 80], [26, 88], [12, 101, 1]], true);
  pen.part(arm, 'gold');
  const carve = P();
  curve([[-16, 96], [18, 83], [36, 76]], carve);
  curve([[-12, 101], [20, 88], [38, 80]], carve);
  pen.line(carve, { w: 0.5, alpha: 0.6 });
  // the lion's head at its end, in profile and looking in across the throne: the mane in locks,
  // an ear, the muzzle with its nose and eye
  const mane = P();
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU;
    circle(42 + Math.cos(a) * 6.2, 66 + Math.sin(a) * 5.6, 3, mane);
  }
  pen.part(mane, 'gold');
  pen.part(circle(42, 66, 6.4), 'gold');
  pen.part(smooth([[44, 60.4], [50, 60.6], [55.4, 62.4], [56.4, 65.4], [54.6, 67.6], [50.6, 68.2], [47.6, 70.6], [44.6, 70.4]], true), 'gold');
  pen.part(oval(41.6, 59.6, 2, 2.6, -0.4), 'gold');
  const face = P();
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * 0.55 + (i / 8) * Math.PI * 1.3;
    curve([[42 + Math.cos(a) * 3.4, 66 + Math.sin(a) * 3], [42 + Math.cos(a) * 7.8, 66 + Math.sin(a) * 7]], face);
  }
  // the jaw line and the brow
  curve([[47.8, 67.4], [51.4, 66.8], [55.6, 66.2]], face);
  curve([[46.6, 62.2], [49.6, 61.4], [52.4, 62.2]], face);
  pen.line(face, { w: 0.45, alpha: 0.7 });
  each(pen, 'dark', [oval(55.6, 63.4, 1.1, 1), oval(49.8, 63.6, 0.9, 0.7)]);
  // the sleeve of the purple robe, up from the corner, with its gold cuff at the wrist. the hand
  // rests on the lion's head itself, far enough in that an upright phone, which keeps only the
  // middle of the frame, still shows the fingers on the mane
  const sleeve = smooth([[-24, 101, 1], [-14, 96], [2, 88], [14, 80.5], [27, 75.6], [32, 81.6], [27, 93], [18, 101, 1]], true);
  pen.part(sleeve, 'cloth');
  pen.line(sleeve, { w: 0.6, alpha: 0.85 });
  const cuff = strip([[19.5, 78.2], [30.5, 81]], [4.4, 4.4]);
  pen.part(cuff, 'gold');
  pen.line(cuff, { w: 0.5, alpha: 0.8 });
  // the hand: a boy's, small, its back toward us, the fingers over the lion's mane toward its jaw;
  // grip curls them down round it
  const back = smooth([[26, 76.6], [30, 71.2], [38, 69], [43, 71.6], [41, 77.6], [33, 80.6]], true);
  pen.part(back, 'skin');
  pen.line(back, { w: 0.55, alpha: 0.85 });
  const lines = P();
  for (let i = 0; i < 4; i++) {
    const bx = 38.4 + i * 1.2;
    const by = 69.6 + i * 2.2;
    const reach = (7.4 - i * 0.7) * (1 - grip * 0.45);
    const tip: Pt = [bx + reach * 0.95, by - reach * 0.18 + grip * 3.2];
    const mid: Pt = [(bx + tip[0]) / 2, (by + tip[1]) / 2 - 0.8 + grip * 0.6];
    const finger = strip([[bx, by], mid, tip], [2.6, 2.3, 1.9]);
    pen.part(finger, 'skin');
    lines.addPath(finger);
  }
  // the thumb along the inside of the arm
  const thumb = strip([[29, 77.6], [34.5, 81], [39.5, 81.2]], [2.8, 2.4, 2]);
  pen.part(thumb, 'skin');
  lines.addPath(thumb);
  pen.line(lines, { w: 0.5, alpha: 0.8 });
  ctx.restore();
}

const HANDS: KitArt = {
  id: 'romulus-augustulus-hands',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { rest: 1, grip: 1 },
  about:
    "first person on the throne at Ravenna, 4 September 476: the gilded arms of the throne coming in from the lower corners, each ending in a lion's head, and a boy's small hands on them in purple sleeves with gold cuffs; grip curls the fingers round the lions",
  draw(pen, o) {
    const grip = o.pose === 'grip' ? 1 : 0;
    // set a little lower in the frame, so the hall and the doors keep the middle
    const ctx = pen.ctx;
    ctx.save();
    ctx.translate(0, 10);
    armAndHand(pen, -1, grip);
    armAndHand(pen, 1, grip);
    ctx.restore();
    // the purple of his lap between the arms, its gold border along the bottom of the view
    const lap = smooth([[54, 101, 1], [60, 94], [89, 91.4], [118, 94], [124, 101, 1]], true);
    pen.part(lap, 'cloak');
    pen.line(lap, { w: 0.6, alpha: 0.8 });
    const border = strip([[57, 98.6], [89, 95.6], [121, 98.6]], [2.4, 2.4, 2.4]);
    pen.part(border, 'gold');
  },
};

export const ARTS: readonly KitArt[] = [CASTLE, VESUVIUS, DIADEM, CHEST, HANDS];

