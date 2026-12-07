import { circle, curve, smooth, strip, type Q } from '../figures/geom';
import type { KitArt, Pen, Role } from '../types';
import { detail, flame, glow, loop, opt, P, porch, rng, TAU } from '../world/g';

/**
 * drawings for the story of Tiberius, told as a shadow play at night: the headland of Capri with
 * the Villa Jovis on its top and the lighthouse beside it, and the dark strip of ground the
 * puppets stand on. cut-outs first: one big readable outline, with the detail cut through the
 * leather so the lamp shows in the lines.
 */

/** fill each shape on its own: two shapes overlapping in one path can cut a hole where they cross */
const each = (pen: Pen, role: Role, shapes: readonly Path2D[]) => {
  for (const s of shapes) pen.part(s, role);
};

/* ------------------------------------------------------------------ the headland */

/**
 * Capri's eastern headland, where the Villa Jovis stands on the summit and the cliff drops sheer to
 * the sea (the Salto di Tiberio). the villa's terraces, its loggia along the edge and the
 * lighthouse on the spur below it, the one Suetonius says an earthquake threw down a few days
 * before Tiberius died (Tiberius 74). the sheer face is on the right
 */
const CAPRI: KitArt = {
  id: 'tiberius-capri',
  kind: 'nature',
  h: 8,
  aspect: 1.7,
  anchor: [0.5, 1],
  poses: { still: 1, burn: 4 },
  options: { lit: [true, false], tower: ['standing', 'fallen', 'none'] },
  about:
    "Capri's headland as a shadow-play cut-out: a slope of pines up to the Villa Jovis on the summit, set back from the lip of a sheer cliff to the sea on the right, the lighthouse on its spur; lit shows the villa's windows, burn moves the lighthouse fire, tower fallen leaves its stump",
  draw(pen, o) {
    const r = rng(o.seed, 41);
    const f = o.frames > 1 ? o.frame / o.frames : 0;
    const lit = o.v.lit !== false;
    const tower = opt(o, 'tower', ['standing', 'fallen', 'none'] as const);
    const jag = () => (r() - 0.5) * 2.2;
    // the rock: up the long slope from the left, the summit plateau, then the sheer drop
    const rock: Q[] = [
      [-1, 101, 1],
      [-1, 84],
      [10, 80],
      [22, 74],
      [33, 66],
      [42, 61],
      [50, 60],
      [57, 56],
      [64, 49],
      [72, 41],
      [80, 34],
      [88, 30],
      [96, 28.5],
      [110, 28],
      [126, 28.4],
      [133, 29.5, 1],
      [134.5 + jag(), 38],
      [137 + jag(), 47],
      [135.5 + jag(), 55],
      [139 + jag(), 64],
      [141 + jag(), 74],
      [143 + jag(), 83],
      [148, 92],
      [158, 99],
      [171, 101, 1],
    ];
    pen.part(smooth(rock, true), 'stone');
    // the villa on the summit: the cistern block, the halls round it, the loggia on the edge
    const villa: Path2D[] = [];
    const b = (x: number, y: number, w: number, h: number) => {
      const p = P();
      p.rect(x, y, w, h);
      villa.push(p);
    };
    // the terrace wall the whole villa stands on, stepping down the slope
    // (it stands back from the lip, so whoever stands on the edge shows against the sky)
    b(76, 25, 46, 5);
    b(70, 30, 10, 5);
    // the great block in the middle, and its roof
    b(88, 12, 24, 14);
    villa.push(smooth([[86, 13, 1], [100, 6.5, 1], [114, 13, 1]], true));
    // the wings either side, lower
    b(78, 17.5, 11, 8);
    villa.push(smooth([[77, 18, 1], [83.5, 14.5, 1], [90, 18, 1]], true));
    b(111, 16, 8, 10);
    // the loggia at the villa's end: a roof on columns
    b(116, 18.5, 7, 1.6);
    for (let i = 0; i < 3; i++) b(116.4 + i * 2.9, 20, 0.9, 5.5);
    each(pen, 'stone', villa);
    // the dark between the loggia's columns lets a little lamp through
    const gaps = P();
    for (let i = 0; i < 2; i++) gaps.rect(117.3 + i * 2.9, 20.2, 2, 5);
    porch(pen, gaps);
    // the roofs' tiles
    const tiles = P();
    for (let x = 88; x < 113; x += 2.2) curve([[x, 12.2], [x + 0.2, 25.5]], tiles);
    detail(pen, tiles, 2.2, 0.25, 0.35);
    // the windows: lamps burning late, or dark
    const wins: [number, number][] = [
      [92.5, 16],
      [97, 16],
      [103.5, 16],
      [108, 16],
      [82, 20.5],
      [114.5, 19.5],
    ];
    const holes = P();
    for (const [x, y] of wins) holes.rect(x - 0.9, y - 1.4, 1.8, 2.8);
    pen.part(holes, lit ? 'fire' : 'dark', { alpha: lit ? 0.95 : 0.4 });
    if (lit) {
      for (const [x, y] of wins.slice(0, 4)) glow(pen, x, y, 2.6, 0.35);
    }

    // pines on the slope: the flat-topped stone pines of the bay, and a cypress or two
    const trees: Path2D[] = [];
    const spots: [number, number, number][] = [
      [8, 81, 0],
      [19, 76, 1],
      [30, 69, 0],
      [62, 51, 0],
      [70, 43, 2],
      [80, 35, 0],
    ];
    for (const [x, y, k] of spots) {
      const s = 0.8 + r() * 0.5;
      if (k === 2) {
        trees.push(smooth([[x - 1.6 * s, y + 1, 1], [x - 1.9 * s, y - 6 * s], [x, y - 14 * s, 1], [x + 1.9 * s, y - 6 * s], [x + 1.6 * s, y + 1, 1]], true));
        continue;
      }
      const lean = (r() - 0.4) * 4;
      trees.push(strip([[x, y + 1], [x + lean * 0.5, y - 5 * s], [x + lean, y - 9 * s]], [1.1, 0.8, 0.6]));
      const cx = x + lean;
      const cy = y - 9.5 * s;
      trees.push(smooth([[cx - 7 * s, cy + 1.2, 1], [cx - 5 * s, cy - 2.2 * s], [cx, cy - 3.2 * s], [cx + 5.4 * s, cy - 2 * s], [cx + 7.4 * s, cy + 1.2, 1]], true));
      if (k === 1) trees.push(smooth([[cx - 4 * s, cy - 2, 1], [cx - 1 * s, cy - 4.6 * s], [cx + 4.2 * s, cy - 2.4, 1]], true));
    }
    // scrub along the summit's edge
    for (let x = 60; x < 133; x += 3 + r() * 3) {
      const y = x < 84 ? 60 - (x - 57) * 1.1 : x < 96 ? 30.5 - (x - 84) * 0.2 : 28.6;
      if (x > 76 && x < 134) continue;
      trees.push(circle(x, y - 0.6, 1.2 + r() * 0.8));
    }
    each(pen, 'plant', trees);

    // the lighthouse on its spur, its fire burning on the top
    if (tower === 'standing') {
      const t = P();
      t.moveTo(44, 61);
      t.lineTo(45.2, 34);
      t.lineTo(52.8, 34);
      t.lineTo(54, 61);
      t.closePath();
      t.rect(43.6, 31.5, 10.8, 2.6);
      pen.part(t, 'stone');
      const courses = P();
      for (let y = 38; y < 60; y += 4.5) curve([[45, y], [53.2, y]], courses);
      detail(pen, courses, 4.5, 0.3, 0.7);
      flame(pen, 49, 31.6, 5.2, 7 + Math.sin(f * TAU) * 0.8, f, o.seed);
      glow(pen, 49, 27, 9, 0.55);
    } else if (tower === 'fallen') {
      // the stump, and the blocks thrown down the slope
      const t = P();
      t.moveTo(44, 61);
      t.lineTo(44.6, 50);
      t.lineTo(47, 48.5);
      t.lineTo(49.5, 51);
      t.lineTo(52.6, 47.6);
      t.lineTo(54, 61);
      t.closePath();
      pen.part(t, 'stone');
      const blocks = P();
      for (let i = 0; i < 6; i++) {
        const x = 30 + i * 3.4 + r() * 2;
        const y = 66 + i * 1.6 + r() * 2;
        blocks.rect(x, y - 2, 2.4 + r() * 1.4, 1.8 + r());
      }
      pen.part(blocks, 'stone');
    }
  },
};

/* ------------------------------------------------------------------ the ground */

/**
 * the dark strip along the foot of the screen that the puppets stand on: rock, a paved floor, the
 * sea's surface or grass along its top edge. the ground line is at the anchor; it tiles side to
 * side and reaches well below the line, so a tall phone sees no bottom edge
 */
const GROUND: KitArt = {
  id: 'tiberius-ground',
  kind: 'nature',
  h: 9,
  aspect: 3.4,
  anchor: [0.5, 0.07],
  poses: { still: 1, roll: 4 },
  options: { edge: ['rock', 'floor', 'sea', 'grass'] },
  about: "the ground of Tiberius's shadow play: a dark strip whose top edge is rock, a paved floor, the sea's swell (roll moves it) or grass; it tiles and reaches well below the ground line",
  draw(pen, o) {
    const W = 340;
    const edge = opt(o, 'edge', ['rock', 'floor', 'sea', 'grass'] as const);
    const r = rng(o.seed, 43);
    const f = loop(o.seed, 7, 6, 1.2, edge === 'rock');
    const ph = o.frames > 1 ? (o.frame / o.frames) * TAU : 0;
    // the line sits at y = 7 (the anchor); a unit is 9 cm
    const top = (x: number) => {
      if (edge === 'floor') return 7;
      if (edge === 'sea') return 7 + Math.sin((x / W) * TAU * 17 + ph) * 0.35 + f(x / W) * 0.25;
      return 7 + f(x / W) * (edge === 'rock' ? 1.6 : 0.6);
    };
    const p = P();
    p.moveTo(0, 100);
    for (let x = 0; x <= W; x += edge === 'sea' ? 2 : 4) p.lineTo(x, top(x));
    p.lineTo(W, 100);
    p.closePath();
    pen.part(p, edge === 'sea' ? 'water' : 'earth');
    const marks = P();
    if (edge === 'floor') {
      // the joints of the paving, cut through
      for (let x = 6; x < W; x += 17) curve([[x, 7.6], [x - 1.2, 11]], marks);
      curve([[0, 9.2], [W, 9.2]], marks);
      detail(pen, marks, 4, 0.35, 0.6);
      return;
    }
    if (edge === 'sea') {
      // the swell's long lines, and a glint or two of the moon on them
      for (let i = 0; i < 26; i++) {
        const x = 6 + r() * (W - 12);
        const y = 9 + r() * 5;
        const w = 6 + r() * 16;
        curve([[x, y], [x + w * 0.5, y - 0.3 + Math.sin(ph + i) * 0.2], [x + w, y]], marks);
      }
      detail(pen, marks, 3, 0.35, 0.8);
      return;
    }
    // what stands up from the edge: stones on rock, tufts on grass
    const tufts = P();
    const n = edge === 'rock' ? 14 : 40;
    for (let i = 0; i < n; i++) {
      const x = 8 + r() * (W - 16);
      const y = top(x) + 0.6;
      if (edge === 'rock') {
        const w = 1.6 + r() * 3.4;
        smooth([[x - w, y + 0.5], [x - w * 0.7, y - w * 0.55], [x + w * 0.2, y - w * 0.75], [x + w, y - w * 0.2], [x + w * 1.1, y + 0.5]], true, tufts);
      } else {
        const blades = 3 + Math.floor(r() * 4);
        for (let k = 0; k < blades; k++) {
          const lean = (r() - 0.5) * 2.4;
          const hgt = 0.9 + r() * 2.2;
          const bx = x + (r() - 0.5) * 2.2;
          strip([[bx, y], [bx + lean, y - hgt]], [0.45, 0.08], tufts);
        }
      }
    }
    pen.part(tufts, 'earth');
  },
};

/* ------------------------------------------------------------------ the moon */

/** the moon cut out of the night: a pale disc, its seas faint on it, a ring of light round it */
const MOON: KitArt = {
  id: 'tiberius-moon',
  kind: 'prop',
  h: 1,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about: 'the moon in a shadow play: a disc cut out of the leather so the lamp shines through, its seas faint on it',
  draw(pen) {
    glow(pen, 50, 50, 50, 0.22);
    pen.part(circle(50, 50, 33), 'fire');
    const seas = [circle(41, 42, 9), circle(58, 37, 6.5), circle(55, 57, 10), circle(39, 60, 5.5)];
    for (const s of seas) pen.part(s, 'dark', { alpha: 0.13 });
  },
};

/* ------------------------------------------------------------------ a column of the villa */

/**
 * a plain Tuscan column of the villa's loggia, with a piece of the beam it carries: what frames the
 * view out from the cliff top. the beam runs off to the right
 */
const COLUMN: KitArt = {
  id: 'tiberius-column',
  kind: 'building',
  h: 4,
  aspect: 1.2,
  // the anchor is the foot of the column, not the middle of the box: the beam runs on to the right
  anchor: [0.21, 1],
  poses: { still: 1 },
  about: "a column of the Villa Jovis's loggia, Tuscan, on its base, with the end of the beam it carries running off to the right: a frame for a view out to sea",
  draw(pen) {
    const parts: Path2D[] = [];
    // the shaft tapers a little toward the top
    const shaft = P();
    shaft.moveTo(14.5, 95);
    shaft.lineTo(16.2, 14);
    shaft.lineTo(33.8, 14);
    shaft.lineTo(35.5, 95);
    shaft.closePath();
    parts.push(shaft);
    // the base: a plinth and a round moulding
    const base = P();
    base.rect(10, 96, 30, 4);
    parts.push(base, smooth([[12, 96.5, 1], [13, 92.5], [37, 92.5], [38, 96.5, 1]], true));
    // the capital: a round cushion and the square slab on it
    parts.push(smooth([[15.5, 14, 1], [13, 10.5], [37, 10.5], [34.5, 14, 1]], true));
    const slab = P();
    slab.rect(11, 7, 28, 3.8);
    parts.push(slab);
    // the beam it carries, off to the right
    const beam = P();
    beam.rect(9, 0, 112, 7.2);
    parts.push(beam);
    each(pen, 'stone', parts);
    // the beam's two fasciae and the shaft's flutes, cut fine
    const lines = P();
    curve([[9, 3.4], [121, 3.4]], lines);
    for (let i = 0; i < 4; i++) curve([[19 + i * 4, 16], [18.6 + i * 4.2, 92]], lines);
    detail(pen, lines, 3, 0.35, 0.5);
  },
};

export const ARTS: readonly KitArt[] = [CAPRI, GROUND, MOON, COLUMN];
