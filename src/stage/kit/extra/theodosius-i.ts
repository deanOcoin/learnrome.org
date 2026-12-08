import { drawFigure, type Look } from '../figures/body';
import { dims, posed, solve, type Body } from '../figures/puppet';
import type { KitArt, Pen } from '../types';
import { arch, circle, detail, ell, hole, opt, P, poly, rng, seg, shade, TAU, voids } from '../world/g';

/**
 * drawings for Theodosius's story that the kit lacks, most of them from the marble base of his
 * obelisk in the Hippodrome of Constantinople (390), whose reliefs the story is told in: the
 * imperial box with its columns and gable, the lattice rail across its front, the cornice and the
 * four bronze blocks the obelisk stands on, the obelisk itself (Thutmose III's, its lower part lost
 * on the way), the capstans and ropes that raised it as the base's lower relief shows them, the
 * front of a church (its doorway open for the kit's doors, or shut with its own), the barbarian
 * envoys who kneel with tribute on another face of the base; and for the story between, the
 * emperor at his penance, the pearl diadem he laid aside, a temple shut by his laws, the stands
 * of the hippodrome at Thessalonica, and the gale at the Frigidus. each is drawn by role, so the
 * look's paint (carved limestone, mostly) decides its colours.
 */

function rect(p: Path2D, x: number, y: number, w: number, h: number): Path2D {
  p.rect(x, y, w, h);
  return p;
}

/** a column with a moulded base and a leafy capital, its foot at y1 */
function column(pen: Pen, x: number, w: number, y0: number, y1: number): void {
  const shaft = P();
  poly(shaft, [x + w * 0.1, y1 - 3, x + w * 0.16, y0 + 5, x + w * 0.84, y0 + 5, x + w * 0.9, y1 - 3]);
  pen.part(shaft, 'marble');
  // flutes, faint
  const fl = P();
  for (let i = 1; i < 4; i++) seg(fl, x + (w * i) / 4, y0 + 6, x + (w * i) / 4, y1 - 4);
  detail(pen, fl, w / 4, 0.3, 0.5);
  pen.line(shaft, { w: 0.5, alpha: 0.8 });
  // the base: two rings and a plinth
  const base = P();
  rect(base, x - w * 0.12, y1 - 3, w * 1.24, 3);
  ell(base, x + w / 2, y1 - 3.4, w * 0.55, 1.1);
  pen.part(base, 'marble');
  pen.line(base, { w: 0.45, alpha: 0.8 });
  // the capital: a bell of leaves under a square abacus
  const cap = P();
  poly(cap, [x + w * 0.12, y0 + 5.5, x - w * 0.16, y0 + 1.4, x + w * 1.16, y0 + 1.4, x + w * 0.88, y0 + 5.5]);
  pen.part(cap, 'marble');
  pen.line(cap, { w: 0.45, alpha: 0.8 });
  const leaves = P();
  for (let i = 0; i < 3; i++) {
    const lx = x + w * (0.2 + i * 0.3);
    leaves.moveTo(lx, y0 + 5.4);
    leaves.quadraticCurveTo(lx - w * 0.2, y0 + 3, lx - w * 0.05, y0 + 1.8);
  }
  detail(pen, leaves, w / 3, 0.35, 0.8);
  pen.part(rect(P(), x - w * 0.22, y0, w * 1.44, 1.6), 'marble');
}

/** a laurel wreath: a ring of little leaves, open at the bottom where its ribbons hang */
function wreath(pen: Pen, cx: number, cy: number, r: number): void {
  const leaves = P();
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (i - 7.5) * 0.34;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    ell(leaves, px, py, r * 0.32, r * 0.14, a + Math.PI / 2 + (i % 2 ? 0.5 : -0.5));
  }
  pen.part(leaves, 'plant');
  pen.line(leaves, { w: 0.3, alpha: 0.6 });
  const rib = P();
  poly(rib, [cx - r * 0.2, cy + r * 0.85, cx - r * 0.7, cy + r * 1.9, cx - r * 0.45, cy + r * 1.95, cx - r * 0.05, cy + r * 0.95]);
  poly(rib, [cx + r * 0.2, cy + r * 0.85, cx + r * 0.7, cy + r * 1.9, cx + r * 0.45, cy + r * 1.95, cx + r * 0.05, cy + r * 0.95]);
  pen.part(rib, 'cloth');
}

/* ------------------------------------------------------------------ the imperial box */

const kathisma: KitArt = {
  id: 'theodosius-i-kathisma',
  kind: 'building',
  h: 6.4,
  aspect: 1.7,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the emperor's box in the Hippodrome as the obelisk base carves it (390): two columns carrying a lintel and a low gable with a wreath in it, curtains looped back on the columns; open between them for the court to stand in (the lattice rail in front is theodosius-i-rail)",
  draw(pen) {
    const W = 170;
    // the gable: a low triangle over the lintel, a wreath in its field
    const gable = P();
    poly(gable, [6, 30, W / 2, 6, W - 6, 30]);
    pen.part(gable, 'stone');
    const field = P();
    poly(field, [20, 27.6, W / 2, 10.6, W - 20, 27.6]);
    pen.part(field, 'stone');
    pen.line(gable, { w: 0.6, alpha: 0.9 });
    pen.line(field, { w: 0.5, alpha: 0.8 });
    wreath(pen, W / 2, 19.5, 5.2);
    // the acroteria at the gable's corners and peak: little palmettes
    const acro = P();
    for (const [x, y] of [
      [8, 30],
      [W / 2, 6.6],
      [W - 8, 30],
    ] as const) {
      ell(acro, x, y - 3, 2.4, 3.4);
    }
    pen.part(acro, 'stone');
    pen.line(acro, { w: 0.4, alpha: 0.7 });
    // the lintel, in two bands
    const lintel = rect(P(), 4, 30, W - 8, 8);
    pen.part(lintel, 'stone');
    pen.line(lintel, { w: 0.55, alpha: 0.85 });
    const band = P();
    seg(band, 5, 34, W - 5, 34);
    pen.line(band, { w: 0.4, alpha: 0.6 });
    // the columns, their feet on the box's floor
    column(pen, 9, 9, 38, 100);
    column(pen, W - 18, 9, 38, 100);
    // the curtains, gathered on a rod under the lintel and looped back round each column
    for (const side of [-1, 1] as const) {
      const x0 = side < 0 ? 18 : W - 18;
      const c = P();
      c.moveTo(x0, 38);
      c.lineTo(x0 - side * 22, 38);
      c.quadraticCurveTo(x0 - side * 9, 48, x0 - side * 1.5, 60);
      c.quadraticCurveTo(x0 + side * 0.5, 64, x0, 70);
      c.lineTo(x0, 38);
      c.closePath();
      pen.part(c, 'cloth');
      const folds = P();
      for (let i = 1; i < 4; i++) {
        folds.moveTo(x0 - side * i * 5, 38.5);
        folds.quadraticCurveTo(x0 - side * i * 2.4, 50, x0 - side * 0.6, 61 + i);
      }
      detail(pen, folds, 4, 0.35, 0.8);
      pen.line(c, { w: 0.45, alpha: 0.8 });
    }
  },
};

/* ------------------------------------------------------------------ its rail and podium */

const rail: KitArt = {
  id: 'theodosius-i-rail',
  kind: 'building',
  h: 3.4,
  aspect: 3.1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the front of the emperor's box as the obelisk base carves it: a lattice rail of crossed bars between posts, on a podium with a moulded top; stand the court behind it, their feet at the rail's foot (about two thirds of the way up)",
  draw(pen) {
    const W = 310;
    // the podium: a plain wall under a moulded ledge
    const pod = rect(P(), 3, 70, W - 6, 30);
    pen.part(pod, 'stone');
    pen.line(pod, { w: 0.6, alpha: 0.9 });
    const ledge = P();
    rect(ledge, 0, 64.5, W, 5.5);
    pen.part(ledge, 'stone');
    pen.line(ledge, { w: 0.6, alpha: 0.9 });
    const mould = P();
    seg(mould, 1, 67.2, W - 1, 67.2);
    seg(mould, 4, 74, W - 4, 74);
    detail(pen, mould, 2.5, 0.4, 0.8);
    // the rail: posts, a top bar, and between the posts a lattice of crossed bars
    const posts = P();
    const n = 9;
    const step = (W - 16) / n;
    for (let i = 0; i <= n; i++) rect(posts, 6 + i * step, 34, 4, 31);
    rect(posts, 3, 31, W - 6, 4);
    rect(posts, 3, 61, W - 6, 3.5);
    pen.part(posts, 'stone');
    pen.line(posts, { w: 0.5, alpha: 0.85 });
    const lattice = P();
    for (let i = 0; i < n; i++) {
      const x0 = 10 + i * step;
      const x1 = 6 + (i + 1) * step;
      const mid = (x0 + x1) / 2;
      // a diamond lattice: two crossing pairs of bars in each bay
      poly(lattice, [x0, 35, x0 + 2.2, 35, x1, 59.2, x1, 61, x1 - 2.2, 61, x0, 36.8]);
      poly(lattice, [x1, 35, x1 - 2.2, 35, x0, 59.2, x0, 61, x0 + 2.2, 61, x1, 36.8]);
      circle(lattice, mid, 48, 2.6);
    }
    pen.part(lattice, 'stone');
    pen.line(lattice, { w: 0.35, alpha: 0.75 });
  },
};

/* ------------------------------------------------------------------ the cornice the obelisk stands on */

const cornice: KitArt = {
  id: 'theodosius-i-cornice',
  kind: 'building',
  h: 2.2,
  aspect: 4.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the top of the obelisk's marble base: a heavy moulded cornice, and on it the four bronze blocks the obelisk rests on (two seen); stand the obelisk at the cornice's top, between the blocks",
  draw(pen) {
    const W = 440;
    // the cornice steps out over the face below
    const c = P();
    poly(c, [14, 100, 14, 86, 6, 82, 6, 74, 0, 70, 0, 60, W, 60, W, 70, W - 6, 74, W - 6, 82, W - 14, 86, W - 14, 100]);
    pen.part(c, 'marble');
    pen.line(c, { w: 0.6, alpha: 0.9 });
    const lines = P();
    seg(lines, 1, 65, W - 1, 65);
    seg(lines, 6, 78, W - 6, 78);
    seg(lines, 14, 92, W - 14, 92);
    pen.line(lines, { w: 0.45, alpha: 0.7 });
    // dentils under the top band
    const dent = P();
    for (let x = 4; x < W - 4; x += 7) rect(dent, x, 70.5, 3.6, 3);
    detail(pen, dent, 7, 0.35, 0.7);
    // the bronze blocks at the corners of the obelisk's foot
    const blocks = P();
    rect(blocks, W / 2 - 64, 18, 34, 42);
    rect(blocks, W / 2 + 30, 18, 34, 42);
    pen.part(blocks, 'metal');
    pen.line(blocks, { w: 0.6, alpha: 0.9 });
    shade(pen, rect(P(), W / 2 + 52, 18, 12, 42), [W / 2 + 52, 18, W / 2 + 64, 60], 0.25);
  },
};

/* ------------------------------------------------------------------ the obelisk */

const obelisk: KitArt = {
  id: 'theodosius-i-obelisk',
  kind: 'building',
  h: 19.6,
  aspect: 0.13,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the obelisk of Thutmose III raised in the Hippodrome in 390: one granite shaft, about 20 m since its lower part was lost, a column of hieroglyphs down its face under a scene of the pharaoh before the god, the pyramidion at its top; its anchor is its foot, so a cast's turn tips it about the foot",
  draw(pen, o) {
    const W = 13;
    const shaft = P();
    poly(shaft, [1.2, 100, 2.6, 9, 6.5, 0, 10.4, 9, 11.8, 100]);
    pen.part(shaft, 'stone');
    pen.line(shaft, { w: 0.35, alpha: 0.9 });
    // the pyramidion's line, and one sunlit face of it
    const pyr = P();
    seg(pyr, 2.6, 9, 10.4, 9);
    seg(pyr, 6.5, 0, 6.5, 9);
    pen.line(pyr, { w: 0.3, alpha: 0.7 });
    // the scene at the top: the pharaoh kneeling before Amun, in a little panel
    const panel = P();
    rect(panel, 3.6, 11.5, 5.8, 5.5);
    pen.line(panel, { w: 0.22, alpha: 0.7 });
    const scene = P();
    ell(scene, 5, 14.6, 0.55, 1.6);
    ell(scene, 8, 14.2, 0.55, 2.2);
    detail(pen, scene, 1.2, 0.3, 0.8);
    // the column of signs down the middle: birds, reeds, loaves, water, cartouches
    const r = rng(o.seed + 3, 7);
    const glyphs = P();
    let y = 19;
    while (y < 97) {
      const k = Math.floor(r() * 6);
      const x = W / 2 + (r() - 0.5) * 0.4;
      if (k === 0) ell(glyphs, x, y + 0.7, 0.9, 0.6);
      else if (k === 1) seg(glyphs, x - 0.9, y + 0.6, x + 0.9, y + 0.6);
      else if (k === 2) {
        glyphs.moveTo(x - 1, y + 0.8);
        glyphs.lineTo(x - 0.4, y);
        glyphs.lineTo(x + 0.2, y + 0.8);
        glyphs.lineTo(x + 0.9, y);
      } else if (k === 3) seg(glyphs, x, y - 0.2, x, y + 1.5);
      else if (k === 4) {
        // a bird
        ell(glyphs, x, y + 0.6, 0.7, 0.5);
        seg(glyphs, x + 0.5, y + 0.3, x + 0.9, y - 0.1);
      } else {
        // a cartouche, the king's name in its ring
        glyphs.moveTo(x - 0.9, y + 0.2);
        glyphs.lineTo(x - 0.9, y + 3.2);
        glyphs.lineTo(x + 0.9, y + 3.2);
        glyphs.lineTo(x + 0.9, y + 0.2);
        glyphs.closePath();
        y += 2.6;
      }
      y += 1.6 + r() * 0.8;
    }
    detail(pen, glyphs, 1.1, 0.25, 0.9);
    // the side columns, fainter
    const side = P();
    for (let yy = 20; yy < 97; yy += 2.1) {
      seg(side, 3.3 + (yy / 100) * -0.9, yy, 4.1 + (yy / 100) * -0.9, yy);
      seg(side, 8.9 + (yy / 100) * 0.9, yy, 9.7 + (yy / 100) * 0.9, yy);
    }
    detail(pen, side, 2.1, 0.2, 0.5);
  },
};

/* ------------------------------------------------------------------ a capstan */

const capstan: KitArt = {
  id: 'theodosius-i-capstan',
  kind: 'engine',
  h: 2.4,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { turn: 6, still: 1 },
  about:
    "a capstan as the obelisk base's lower relief shows them raising the stone: a timber frame, the upright drum wound with rope, the bars men push round it; turn turns the bars (put kit workers at them)",
  draw(pen, o) {
    const W = 150;
    const f = o.pose === 'turn' ? o.frame / o.frames : 0;
    // the frame: a sill on the ground, two posts and a cap
    const frame = P();
    rect(frame, 18, 92, 114, 8);
    rect(frame, 30, 26, 8, 66);
    rect(frame, 112, 26, 8, 66);
    rect(frame, 24, 20, 102, 8);
    pen.part(frame, 'wood');
    pen.line(frame, { w: 0.6, alpha: 0.9 });
    // the drum, wound with rope
    const drum = P();
    rect(drum, 62, 28, 26, 64);
    pen.part(drum, 'wood');
    pen.line(drum, { w: 0.55, alpha: 0.9 });
    const coil = P();
    for (let y = 40; y < 88; y += 3.2) {
      coil.moveTo(62, y + 1.2);
      coil.quadraticCurveTo(75, y - 1.4, 88, y + 1.2);
    }
    pen.part(rect(P(), 62, 38, 26, 50), 'rope', { alpha: 0.85 });
    detail(pen, coil, 3.2, 0.4, 0.9);
    // the rope running off the drum toward the stone, up and to the right
    const run = P();
    poly(run, [86, 46, W, 30, W, 33.4, 86, 49.6]);
    pen.part(run, 'rope');
    pen.line(run, { w: 0.35, alpha: 0.7 });
    // the bars through the drum's head: four, seen from the side as they swing round
    const bars = P();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4 + f / 4) * TAU;
      const reach = Math.sin(a) * 66;
      const depth = Math.cos(a);
      const y = 31 + depth * 2.2;
      const x0 = 75;
      const x1 = x0 + reach;
      const w = 2.4 + depth * 0.6;
      poly(bars, [x0, y - w / 2, x1, y - w / 2 + 0.4, x1, y + w / 2 - 0.4, x0, y + w / 2]);
    }
    pen.part(bars, 'wood');
    pen.line(bars, { w: 0.4, alpha: 0.85 });
  },
};

/* ------------------------------------------------------------------ a rope */

const rope: KitArt = {
  id: 'theodosius-i-rope',
  kind: 'prop',
  h: 10,
  aspect: 0.02,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a taut rope, straight, its anchor at its lower end: set h for its length and turn to slant it (for the ropes from the capstans to the obelisk)',
  draw(pen) {
    const r = P();
    rect(r, 0.55, 0, 0.9, 100);
    pen.part(r, 'rope');
  },
};

/* ------------------------------------------------------------------ a church's front */

const church: KitArt = {
  id: 'theodosius-i-church',
  kind: 'building',
  h: 16,
  aspect: 1.45,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { door: ['open', 'dark', 'shut'] },
  about:
    "the west front of a great church of the 380s, like Ambrose's at Milan: a tall gable with a cross, a row of arched windows, the aisles' lean-to roofs either side, and a great doorway: open for the kit's door (stand it 6.5 m high at the doorway's foot, just behind), dark, or shut with bronze leaves of its own",
  draw(pen, o) {
    const W = 145;
    const door = opt(o, 'door', ['open', 'dark', 'shut'] as const);
    // the aisles, low, either side
    const aisles = P();
    poly(aisles, [2, 100, 2, 58, 38, 44, 38, 100]);
    poly(aisles, [W - 2, 100, W - 2, 58, W - 38, 44, W - 38, 100]);
    pen.part(aisles, 'stone');
    pen.line(aisles, { w: 0.6, alpha: 0.9 });
    // the nave's front: a tall wall under its gable, the doorway cut through it
    const nave = P();
    poly(nave, [38, 100, 38, 24, W / 2, 6, W - 38, 24, W - 38, 100]);
    // the doorway: 6.5 m of the 16, a square opening under a lintel
    hole(nave, W / 2 - 17.5, 59.4, 35, 40.6);
    pen.part(nave, 'stone');
    pen.line(nave, { w: 0.65, alpha: 0.95 });
    if (door === 'dark') voids(pen, rect(P(), W / 2 - 17.5, 59.4, 35, 40.6), 0.9);
    if (door === 'shut') {
      // its own bronze leaves, filling the doorway: the kit's door has a frame of its own, and the
      // lines of two frames side by side cut deep in the carved look and run red down the jambs
      // one shape for both leaves, the join a faint line: two outlines side by side down the middle
      // would cut deep and run red behind whoever stands at the door
      const leaves = rect(P(), W / 2 - 17.5, 59.4, 35, 40.6);
      pen.part(leaves, 'metal');
      pen.line(leaves, { w: 0.4, alpha: 0.7 });
      const fine = P();
      seg(fine, W / 2, 60, W / 2, 99.5);
      for (const x of [W / 2 - 15, W / 2 + 2.7]) {
        rect(fine, x, 62.5, 12.3, 15);
        rect(fine, x, 81, 12.3, 15.5);
      }
      for (const x of [W / 2 - 2.6, W / 2 + 2.6]) {
        fine.moveTo(x + 1.2, 79.2);
        fine.arc(x, 79.2, 1.2, 0, TAU);
      }
      detail(pen, fine, 3, 0.3, 0.45);
    }
    // courses of brick, faint
    const courses = P();
    for (let y = 30; y < 98; y += 4.5) {
      seg(courses, 39, y, W / 2 - 18.5, y);
      seg(courses, W / 2 + 18.5, y, W - 39, y);
    }
    detail(pen, courses, 4.5, 0.3, 0.45);
    // the doorway's frame and its lintel
    const frame = P();
    rect(frame, W / 2 - 20.5, 56, 3, 44);
    rect(frame, W / 2 + 17.5, 56, 3, 44);
    rect(frame, W / 2 - 22, 53.4, 44, 3.6);
    pen.part(frame, 'marble');
    pen.line(frame, { w: 0.5, alpha: 0.85 });
    // three arched windows over the door, a round one in the gable
    const win = P();
    for (const x of [W / 2 - 16, W / 2 - 4, W / 2 + 8]) arch(win, x, 8, 36, 49);
    circle(win, W / 2, 21, 4.2);
    voids(pen, win, 0.85);
    pen.line(win, { w: 0.4, alpha: 0.7 });
    // the aisles' windows, and their doors shut: the carved look cuts a big dark opening deep and
    // stains it red, which beside the door where the bishop stands reads as blood
    const side = P();
    const sideDoors = P();
    for (const x of [14, W - 26]) {
      arch(sideDoors, x, 12, 78, 100);
      arch(side, x + 3, 6, 58, 68);
    }
    voids(pen, side, 0.85);
    pen.part(sideDoors, 'wood');
    pen.line(sideDoors, { w: 0.5, alpha: 0.85 });
    const leaves = P();
    for (const x of [14, W - 26]) seg(leaves, x + 6, 80, x + 6, 100);
    detail(pen, leaves, 3, 0.4, 0.8);
    // the cross on the gable
    const cross = P();
    rect(cross, W / 2 - 0.9, -0, 1.8, 7);
    rect(cross, W / 2 - 3, 1.8, 6, 1.6);
    pen.part(cross, 'stone');
    pen.line(cross, { w: 0.35, alpha: 0.8 });
    // the roofs' edges
    const eaves = P();
    seg(eaves, 36, 25, W / 2, 5);
    seg(eaves, W / 2, 5, W - 36, 25);
    pen.line(eaves, { w: 0.9, alpha: 0.9 });
  },
};

/* ------------------------------------------------------------------ figures the kit lacks */

/** draw in centimetres from the box's anchor (feet at [0, 0], y down), for a box h metres tall */
function inCm(pen: Pen, h: number, aspect: number, draw: (px: number) => void): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(0.5 * aspect * 100, 100);
  ctx.scale(1 / h, 1 / h);
  draw(h / pen.u);
  ctx.restore();
}

/** a man as plain as the kit's people start, before his dress */
function man(r: () => number, o: Partial<Look>): Look {
  return {
    build: { tall: 0.96 + r() * 0.08, broad: 0.96 + r() * 0.1, belly: r() * 0.2, woman: false, child: false },
    nose: r() < 0.6 ? 'straight' : 'hooked',
    old: false,
    hair: 'short',
    hairRole: 'hair',
    beard: 'none',
    head: 'none',
    headRole: 'cloth2',
    crest: 'none',
    crestRole: 'accent',
    crown: 'none',
    tilt: 0,
    top: 'tunic',
    topRole: 'cloth',
    hem: 0.62,
    sleeves: 1,
    armour: 'none',
    armourRole: 'metal',
    beltRole: 'leather',
    drape: 'none',
    drapeRole: 'cloth',
    feet: 'shoe',
    feetRole: 'leather',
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

/**
 * the emperor at his penance: kneeling in the long robe with no diadem, no purple cloak and no
 * sceptre (Sozomen 7.25: he put off his imperial ornaments, as mourners do), head bowed, hands
 * held out. the kit's emperor in the robe always carries the sceptre
 */
const penitent: KitArt = {
  id: 'theodosius-i-penitent',
  kind: 'figure',
  h: 2.4,
  aspect: 1,
  anchor: [0.5, 1],
  poses: { kneel: 1 },
  about: 'Theodosius doing penance: kneeling, head bowed, in a plain long robe without diadem, cloak or sceptre, his hands held out before him',
  draw(pen, o) {
    const r = rng(o.seed, 71);
    const L = man(r, { build: { tall: 1, broad: 1.02, belly: 0.12, woman: false, child: false }, nose: 'straight', top: 'robe', topRole: 'pale', hem: 2, sleeves: 2 });
    const p0 = posed('kneel', 0, 1, L.kit);
    const p = {
      ...p0,
      lean: 12,
      neck: 16,
      head: 10,
      arms: [{ to: [26, -34], c: 70 }, { to: [28, -38], c: 80 }] as unknown as typeof p0.arms,
      grips: ['open', 'open'] as typeof p0.grips,
    };
    const body = solve(p, dims(L.build));
    inCm(pen, 2.4, 1, (px) => drawFigure(pen, body, L, px));
  },
};

/** the pearl diadem of the late emperors, laid on the floor: a jewelled band in a ring */
const diadem: KitArt = {
  id: 'theodosius-i-diadem',
  kind: 'prop',
  h: 0.16,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "a late emperor's diadem lying on the ground: a band edged with pearls, a great jewel at the front between two smaller (the kit's crown is a medieval one)",
  draw(pen) {
    const cx = 130;
    // the band seen from a little above: a ring, the far side thinner
    const band = P();
    ell(band, cx, 62, 104, 32);
    band.moveTo(cx + 92, 58);
    band.ellipse(cx, 58, 92, 22, 0, 0, TAU, true);
    pen.part(band, 'gold', { alpha: 1 });
    pen.line(band, { w: 0.6, alpha: 0.85 });
    // the pearls along its edges
    const pearls = P();
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU;
      const y = Math.sin(a);
      circle(pearls, cx + Math.cos(a) * 99, 61 + y * 28, y > 0 ? 5.4 : 3.6);
    }
    pen.part(pearls, 'pale');
    pen.line(pearls, { w: 0.35, alpha: 0.7 });
    // the jewel at the front, between two smaller ones
    const gem = P();
    ell(gem, cx, 90, 12, 9);
    ell(gem, cx - 34, 86, 6, 5);
    ell(gem, cx + 34, 86, 6, 5);
    pen.part(gem, 'accent');
    pen.line(gem, { w: 0.45, alpha: 0.85 });
  },
};

const WHO = ['persian', 'german', 'goth'] as const;
const GIFT = ['bowl', 'vase', 'wreath'] as const;

function envoyLook(who: (typeof WHO)[number], r: () => number): Look {
  if (who === 'persian')
    return man(r, { head: 'hood', headRole: 'cloth2', beard: 'square', top: 'tunic', hem: 0.9, sleeves: 2, trousers: 'cloth2', belt: 'sash', beltRole: 'gold' });
  if (who === 'german')
    return man(r, { hair: 'knot', beard: r() < 0.5 ? 'short' : 'full', top: 'bare', trousers: 'cloth2', cloak: { kind: 'cape', role: 'leather', len: 60 } });
  return man(r, { head: 'pileus', headRole: 'cloth2', hair: 'long', beard: 'full', top: 'tunic', hem: 0.95, sleeves: 2, trousers: 'cloth2', belt: 'plain' });
}

/** what an envoy holds out, centred on the point between his hands (cm, y down) */
function gift(pen: Pen, kind: (typeof GIFT)[number], x: number, y: number): void {
  const g = P();
  if (kind === 'bowl') {
    // a dish heaped with coin
    const dish = P();
    dish.moveTo(x - 19, y - 3);
    dish.quadraticCurveTo(x, y + 10, x + 19, y - 3);
    dish.closePath();
    pen.part(dish, 'gold');
    pen.line(dish, { w: 0.6, alpha: 0.85 });
    for (let i = 0; i < 9; i++) ell(g, x - 12 + (i % 5) * 6 + (i > 4 ? 3 : 0), y - 5 - (i > 4 ? 5 : 0), 3.4, 2.2);
    pen.part(g, 'gold');
    pen.line(g, { w: 0.35, alpha: 0.7 });
    return;
  }
  if (kind === 'vase') {
    // a tall ewer of silver, held upright
    g.moveTo(x - 4, y - 30);
    g.lineTo(x + 4, y - 30);
    g.quadraticCurveTo(x + 3, y - 22, x + 8, y - 14);
    g.quadraticCurveTo(x + 13, y - 4, x + 6, y + 4);
    g.lineTo(x - 6, y + 4);
    g.quadraticCurveTo(x - 13, y - 4, x - 8, y - 14);
    g.quadraticCurveTo(x - 3, y - 22, x - 4, y - 30);
    g.closePath();
    pen.part(g, 'metal');
    pen.line(g, { w: 0.55, alpha: 0.85 });
    return;
  }
  // a crown of gold leaves, the gift cities and peoples sent an emperor
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ell(g, x + Math.cos(a) * 11, y - 12 + Math.sin(a) * 4.5, 3.6, 1.8, a + 0.6);
  }
  pen.part(g, 'gold');
  pen.line(g, { w: 0.35, alpha: 0.75 });
}

/**
 * a barbarian envoy kneeling with a gift held out in both hands, as on the face of the obelisk's
 * base where peoples from beyond the frontier bring the emperor tribute: unarmed, which the kit's
 * Persians and Germans never are
 */
const envoy: KitArt = {
  id: 'theodosius-i-envoy',
  kind: 'figure',
  h: 2.4,
  aspect: 1,
  anchor: [0.5, 1],
  poses: { kneel: 1 },
  options: { who: WHO, gift: GIFT },
  about:
    'a barbarian envoy kneeling with tribute held out in both hands, unarmed, as on the base of the obelisk of Theodosius: who persian (the cap that hides the chin, sleeves, trousers), german (the Suebian knot, bare chest, a cape) or goth (soft cap, long hair); gift bowl (a dish heaped with coin), vase (a silver ewer) or wreath (a gold crown)',
  draw(pen, o) {
    const who = opt(o, 'who', WHO);
    const kind = opt(o, 'gift', GIFT);
    const r = rng(o.seed, 383);
    const L = envoyLook(who, r);
    const p0 = posed('kneel', 0, 1, L.kit);
    const p = {
      ...p0,
      lean: 8,
      neck: 6,
      head: -2,
      // both hands out at the chest, offering
      arms: [{ to: [30, -44], c: 20 }, { to: [33, -47], c: 30 }] as unknown as typeof p0.arms,
      grips: ['open', 'open'] as typeof p0.grips,
    };
    const body: Body = solve(p, dims(L.build));
    const [a, b] = body.arms;
    inCm(pen, 2.4, 1, (px) => {
      drawFigure(pen, body, L, px);
      gift(pen, kind, (a.fist[0] + b.fist[0]) / 2, (a.fist[1] + b.fist[1]) / 2 - 3);
    });
  },
};

/* ------------------------------------------------------------------ a temple, shut */

/**
 * a temple front with its doors shut and barred, for the laws of 391 and 392 that closed them. the
 * kit's temple shows its porch open and dark, which this look cuts deep and stains red
 */
const temple: KitArt = {
  id: 'theodosius-i-temple',
  kind: 'building',
  h: 10.4,
  aspect: 1.1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "a Roman temple's front with its bronze doors shut and a bar across them: a podium with steps, six columns before the cella wall, a pediment",
  draw(pen) {
    const W = 110;
    // the podium and its steps
    const pod = P();
    rect(pod, 8, 80, W - 16, 20);
    pen.part(pod, 'stone');
    pen.line(pod, { w: 0.55, alpha: 0.85 });
    const steps = P();
    for (let y = 83; y < 100; y += 3) seg(steps, 30, y, W - 30, y);
    seg(steps, 30, 80, 30, 100);
    seg(steps, W - 30, 80, W - 30, 100);
    detail(pen, steps, 3, 0.4, 0.8);
    // the cella's front wall behind the columns, its courses faint
    const wall = P();
    rect(wall, 16, 28, W - 32, 52);
    pen.part(wall, 'stone');
    pen.line(wall, { w: 0.5, alpha: 0.7 });
    const courses = P();
    for (let y = 33; y < 80; y += 5) seg(courses, 17, y, W - 17, y);
    detail(pen, courses, 5, 0.3, 0.45);
    // the doors, shut, under their frame, and the bar across them
    const frame = P();
    rect(frame, W / 2 - 9.5, 41, 19, 39);
    pen.part(frame, 'marble');
    pen.line(frame, { w: 0.5, alpha: 0.85 });
    const doors = P();
    rect(doors, W / 2 - 7.6, 44, 7.4, 36);
    rect(doors, W / 2 + 0.2, 44, 7.4, 36);
    pen.part(doors, 'metal');
    pen.line(doors, { w: 0.5, alpha: 0.9 });
    const panels = P();
    for (const x of [W / 2 - 6.6, W / 2 + 1.2]) {
      rect(panels, x, 47, 5.4, 13);
      rect(panels, x, 64, 5.4, 13);
    }
    detail(pen, panels, 3, 0.35, 0.8);
    const bar = P();
    rect(bar, W / 2 - 11, 58.5, 22, 3.2);
    pen.part(bar, 'wood');
    pen.line(bar, { w: 0.5, alpha: 0.9 });
    // six columns across the front, the middle space wider, as a temple's is, for the door
    for (const x of [11, 25.5, 40]) {
      column(pen, x, 5.6, 27, 80);
      column(pen, W - x - 5.6, 5.6, 27, 80);
    }
    // the entablature and the pediment
    const ent = P();
    rect(ent, 7, 20, W - 14, 7.4);
    pen.part(ent, 'marble');
    pen.line(ent, { w: 0.55, alpha: 0.85 });
    const fr = P();
    seg(fr, 8, 23.4, W - 8, 23.4);
    detail(pen, fr, 3, 0.4, 0.7);
    const ped = P();
    poly(ped, [5, 20.4, W / 2, 4, W - 5, 20.4]);
    pen.part(ped, 'marble');
    pen.line(ped, { w: 0.6, alpha: 0.9 });
    const tym = P();
    poly(tym, [15, 18.4, W / 2, 7.6, W - 15, 18.4]);
    pen.line(tym, { w: 0.45, alpha: 0.7 });
  },
};

/* ------------------------------------------------------------------ a hippodrome's stands */

/**
 * the stands of a hippodrome seen across the track: the rows of seats rising to a roofed gallery.
 * the gallery's arches are carved as mouldings on the wall, not cut through it: an opening is a
 * deep cut, the stone look leaves a trace of red paint in its deep cuts, and a row of red arches
 * over the people of Thessalonica read as blood (the kit's circus cuts them through)
 */
const stands: KitArt = {
  id: 'theodosius-i-stands',
  kind: 'building',
  h: 13,
  aspect: 5.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the stands of a hippodrome across the track, empty of drawn people (stand a crowd before them): seat rows rising to a roofed gallery whose arches are raised mouldings on a blind wall, the track's wall at the foot. for a carved look, where a cut opening would take the look's red paint",
  draw(pen) {
    const W = 550;
    const st = P();
    poly(st, [0, 70, 0, 22, W, 22, W, 70]);
    pen.part(st, 'stone');
    const rows = P();
    for (let y = 26; y < 70; y += 2.6) seg(rows, 0, y, W, y);
    detail(pen, rows, 2.6, 0.3, 0.5);
    // the gallery: a blind wall, a pier between each pair of arches, each arch a raised band
    const gal = rect(P(), 0, 10, W, 12);
    pen.part(gal, 'stone');
    pen.line(gal, { w: 0.4, alpha: 0.8 });
    const bands = P();
    for (let x = 2; x < W - 6; x += 8) {
      // a ring: the arch's outer line one way and its inner line back
      const cx = x + 4;
      bands.moveTo(x + 0.9, 21.4);
      bands.lineTo(x + 0.9, 15.4);
      bands.arc(cx, 15.4, 3.1, Math.PI, TAU);
      bands.lineTo(x + 7.1, 21.4);
      bands.lineTo(x + 6.2, 21.4);
      bands.lineTo(x + 6.2, 15.4);
      bands.arc(cx, 15.4, 2.2, 0, Math.PI, true);
      bands.lineTo(x + 1.8, 21.4);
      bands.closePath();
    }
    pen.part(bands, 'marble');
    detail(pen, bands, 8, 0.3, 0.8);
    const roof = P();
    poly(roof, [-1, 10.5, 4, 6, W - 4, 6, W + 1, 10.5]);
    pen.part(roof, 'earth');
    pen.line(roof, { w: 0.4, alpha: 0.8 });
    // the wall along the track
    const wall = rect(P(), 0, 70, W, 30);
    pen.part(wall, 'stone');
    const wl = P();
    seg(wl, 0, 73, W, 73);
    for (let x = 10; x < W; x += 22) seg(wl, x, 73, x, 100);
    detail(pen, wl, 6, 0.35, 0.7);
    shade(pen, wall, [0, 70, W, 100], 0.2);
  },
};

/* ------------------------------------------------------------------ the wind */

/**
 * a gust as a carver cuts wind: long lines streaming one way, each ending in a curl, a few torn
 * leaves carried in them. blowing toward the left; move it along its own length and it is a gale.
 * the engine's dust and weather do not carve, so in a relief the wind has to be drawn
 */
const gale: KitArt = {
  id: 'theodosius-i-gale',
  kind: 'prop',
  h: 3,
  aspect: 4,
  anchor: [0.5, 0.5],
  poses: { blow: 4, still: 1 },
  about:
    'a gust of wind as a relief carves it: four long streaming lines blowing toward the left, each curled over at its leading end, torn leaves in them; blow ripples it. flat, in front of what the wind hits',
  draw(pen, o) {
    const ph = o.frames > 0 ? o.frame / o.frames : 0;
    const r = rng(o.seed, 5);
    for (let i = 0; i < 4; i++) {
      const y = 14 + i * 24 + (r() - 0.5) * 8;
      const x1 = 392 - r() * 60;
      const x0 = 34 + r() * 90;
      const amp = 3 + r() * 3;
      const k = 0.02 + r() * 0.012;
      // the streak, thick in its middle and thin at the tail, drawn as a band so the stone raises it
      const top: number[] = [];
      const bot: number[] = [];
      const n = 26;
      for (let j = 0; j <= n; j++) {
        const u = j / n;
        const x = x1 + (x0 - x1) * u;
        const yy = y + Math.sin(x * k + ph * TAU + i * 1.7) * amp * (0.4 + u * 0.6);
        const w = 0.4 + Math.sin(Math.min(1, u * 1.15) * Math.PI) * 1.1;
        top.push(x, yy - w);
        // the lower edge runs back the other way, so the two make one outline
        bot.unshift(x, yy + w);
      }
      const band = poly(P(), [...top, ...bot]);
      pen.part(band, 'pale');
      pen.line(band, { w: 0.35, alpha: 0.8 });
      // the curl at the leading end, turning under
      const ex = x0;
      const ey = y + Math.sin(x0 * k + ph * TAU + i * 1.7) * amp;
      const curl = P();
      const cr = 5 + r() * 3;
      for (let j = 0; j <= 16; j++) {
        const a = -Math.PI / 2 - (j / 16) * Math.PI * 1.55;
        const rr = cr * (1 - (j / 16) * 0.55);
        const cx = ex + Math.cos(a) * rr;
        const cy = ey + cr + Math.sin(a) * rr;
        if (j === 0) curl.moveTo(cx, cy);
        else curl.lineTo(cx, cy);
      }
      pen.line(curl, { w: 1.5, alpha: 0.9 });
    }
    // leaves torn off and carried along
    const leaves = P();
    for (let i = 0; i < 5; i++) {
      const x = 60 + r() * 300 - ph * 14;
      const y = 8 + r() * 84;
      ell(leaves, x, y, 3.2, 1.2, r() * TAU + ph * TAU);
    }
    pen.part(leaves, 'plant');
    pen.line(leaves, { w: 0.3, alpha: 0.8 });
  },
};

export const ARTS: readonly KitArt[] = [kathisma, rail, cornice, obelisk, capstan, rope, church, penitent, diadem, envoy, temple, stands, gale];
