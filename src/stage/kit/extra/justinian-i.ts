import { fist } from '../figures/holds';
import { circle, curve, oval, poly, smooth, strip, type P } from '../figures/geom';
import type { KitArt, Pen } from '../types';

/**
 * Justinian's drawings: the inside of his Hagia Sophia looking east, as a first-person walk finds
 * it (the great arch, the half-dome, the dome on its ring of forty windows); the Gospels held up in
 * both hands in the emperor's box; a jewelled book for the law; two of the three things Gelimer
 * asked for on his mountain (the kit has the lyre); the stencil his uncle signed with; and the city
 * burning in the Nika riot.
 */

/* ------------------------------------------------------------------ the church inside */

// the box is 130 units wide and 100 tall (56 m): the floor at y 100, the dome's crown at y 1.
// Hagia Sophia's own proportions: the great arches spring at 23 m and crown at 39, the dome's
// windows sit at 41 m, its crown at 55.6; the arches span the dome's 31 m
const CX = 65;
const SPRING = 59;
const R_ARCH = 27.5;
const RING = 27.5;

/** an arched opening: straight sides from `bottom` up to `spring`, a half circle over them */
function arched(x0: number, x1: number, spring: number, bottom: number, path: Path2D = new Path2D()): Path2D {
  const r = (x1 - x0) / 2;
  path.moveTo(x0, bottom);
  path.lineTo(x0, spring);
  path.arc(x0 + r, spring, r, Math.PI, 0);
  path.lineTo(x1, bottom);
  path.closePath();
  return path;
}

/** a light in a window: the opening, then the daylight in it */
function window(pen: Pen, x0: number, x1: number, spring: number, bottom: number): void {
  const w = arched(x0, x1, spring, bottom);
  pen.part(w, 'pale');
  pen.glow((x0 + x1) / 2, (spring + bottom) / 2, (x1 - x0) * 1.2, pen.colour('fire'), 0.22);
}

/** a row of columns carrying arches, between x0 and x1, the arches springing at `spring` */
function arcade(pen: Pen, x0: number, x1: number, n: number, spring: number, bottom: number, shaft: number): void {
  const span = (x1 - x0) / n;
  // the dark of the aisle behind
  pen.part(poly([[x0, spring - span / 2 - 1.5], [x1, spring - span / 2 - 1.5], [x1, bottom], [x0, bottom]]), 'dark');
  // the wall over the arches, and the arches cut out of it
  const wall = new Path2D();
  wall.moveTo(x0, spring - span / 2 - 3);
  wall.lineTo(x1, spring - span / 2 - 3);
  wall.lineTo(x1, bottom);
  for (let i = n; i > 0; i--) {
    const a = x0 + (i - 1) * span + shaft / 2;
    const b = x0 + i * span - shaft / 2;
    const r = (b - a) / 2;
    wall.lineTo(b, bottom);
    wall.lineTo(b, spring);
    wall.arc(a + r, spring, r, 0, Math.PI, true);
    wall.lineTo(a, bottom);
  }
  wall.lineTo(x0, bottom);
  wall.closePath();
  pen.part(wall, 'marble');
  pen.line(wall, { w: 0.25, alpha: 0.7 });
  // the columns, coloured marble, with the basket capitals
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * span;
    const col = poly([[x - shaft / 2, spring + 1.2], [x + shaft / 2, spring + 1.2], [x + shaft / 2, bottom], [x - shaft / 2, bottom]]);
    pen.part(col, 'plant');
    const cap = poly([[x - shaft * 0.9, spring - 0.4], [x + shaft * 0.9, spring - 0.4], [x + shaft / 2, spring + 1.4], [x - shaft / 2, spring + 1.4]]);
    pen.part(cap, 'gold');
  }
}

/** the ribs of a dome or half-dome: lines from the crown out to the rim */
function ribs(pen: Pen, crown: P, rim: readonly P[], w: number): void {
  const p = new Path2D();
  for (const q of rim) {
    p.moveTo(crown[0], crown[1]);
    p.lineTo(q[0], q[1]);
  }
  pen.line(p, { w, alpha: 0.5 });
}

const DOME: KitArt = {
  id: 'justinian-i-dome',
  kind: 'building',
  h: 56,
  aspect: 1.3,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the inside of Justinian's Hagia Sophia looking east, as a flat backdrop to walk toward: aisles of green columns on two floors, the great piers in marble, the great arch with the half-dome and its windows inside it, the apse and the exedrae below, and over all the dome on its ring of forty windows, gold, its ribs meeting at the crown",
  draw(pen) {
    // the walls and vaults round the dome fill the whole view, so the dome's gold reads against
    // them (the gold of the look's own field would swallow it)
    pen.part(poly([[0, 0], [130, 0], [130, 100], [0, 100]]), 'stone');

    // the dome: a gold bowl from its ring of windows up to the crown
    const dome = new Path2D();
    dome.moveTo(CX - 29, RING);
    dome.ellipse(CX, RING, 29, 26.5, 0, Math.PI, 0);
    dome.closePath();
    pen.part(dome, 'gold');
    // forty ribs in all; the far half of them shows, closing up toward the sides
    const rim: P[] = [];
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI * (i / 20);
      rim.push([CX - Math.cos(a) * 29, RING - Math.sin(a) * 4.2]);
    }
    ribs(pen, [CX, 2.2], rim, 0.7);
    // the medallion at the crown
    pen.part(circle(CX, 4.4, 3.2), 'cloak');
    pen.line(circle(CX, 4.4, 3.2), { w: 0.4 });
    pen.part(circle(CX, 4.4, 1.5), 'gold');
    // the ring of windows at its foot, the daylight that made it seem to float
    for (let i = 0; i < 20; i++) {
      const a0 = Math.PI * ((i + 0.22) / 20);
      const a1 = Math.PI * ((i + 0.78) / 20);
      const x0 = CX - Math.cos(a0) * 28.6;
      const x1 = CX - Math.cos(a1) * 28.6;
      const lo = Math.min(x0, x1);
      const hi = Math.max(x0, x1);
      if (hi - lo < 0.5) continue;
      const lift = Math.sin((a0 + a1) / 2) * 3.6;
      window(pen, lo, hi, RING - 3.4 - lift, RING - lift * 0.4);
    }
    const domeEdge = new Path2D();
    domeEdge.ellipse(CX, RING, 29, 26.5, 0, Math.PI, 0);
    pen.line(domeEdge, { w: 1.4, alpha: 1 });
    // the cornice the dome stands on
    const cornice = poly([[CX - 30.5, RING], [CX + 30.5, RING], [CX + 30.5, RING + 1.6], [CX - 30.5, RING + 1.6]]);
    pen.part(cornice, 'marble');
    pen.line(cornice, { w: 0.3 });

    // the pendentives, gold, between the ring and the great arches, each with its seraph
    for (const s of [-1, 1] as const) {
      const pend = poly([
        [CX + s * 30.5, RING + 1.6],
        [CX + s * 30.5, SPRING - 4],
        [CX + s * (R_ARCH + 3), SPRING],
        [CX + s * 43, SPRING],
        [CX + s * 43, RING + 1.6],
      ]);
      pen.part(pend, 'gold');
      const sx = CX + s * 36.5;
      const sy = RING + 10;
      const wings = new Path2D();
      for (const k of [-1, 1]) {
        curve([[sx, sy], [sx + k * 4.2, sy - 3.4], [sx + k * 5.4, sy - 6.6]], wings);
        curve([[sx, sy + 0.6], [sx + k * 5.2, sy + 0.4], [sx + k * 6.4, sy - 1.4]], wings);
        curve([[sx, sy + 1.2], [sx + k * 3.6, sy + 4.2], [sx + k * 4.4, sy + 6.8]], wings);
      }
      pen.line(wings, { w: 1.6, alpha: 0.85 });
      pen.part(circle(sx, sy, 1.5), 'skin');
    }

    // the great piers either side, faced with marble in panels
    for (const [x0, x1] of [
      [22, CX - R_ARCH - 3],
      [CX + R_ARCH + 3, 108],
    ] as const) {
      const pier = poly([[x0, 30], [x1, 30], [x1, 100], [x0, 100]]);
      pen.part(pier, 'stone');
      const panels = new Path2D();
      for (let y = 64; y < 98; y += 11) panels.rect(x0 + 1.6, y, x1 - x0 - 3.2, 9);
      // the revetment's slabs, book-matched coloured marble inside a white frame
      pen.part(panels, 'marble');
      pen.line(panels, { w: 0.5, alpha: 0.9 });
      const veins = new Path2D();
      for (let y = 66; y < 98; y += 11) curve([[x0 + 2.5, y + 2], [(x0 + x1) / 2, y + 5.5], [x1 - 2.5, y + 2.5]], veins);
      pen.line(veins, { w: 0.25, alpha: 0.4 });
    }

    // the aisles beyond the piers: green columns on two floors, the gallery over the ground floor
    arcade(pen, 0, 22, 3, 82, 100, 1.6);
    arcade(pen, 0, 22, 5, 66, 78, 1.1);
    arcade(pen, 108, 130, 3, 82, 100, 1.6);
    arcade(pen, 108, 130, 5, 66, 78, 1.1);
    // the walls over the galleries, pierced with windows under the side arches
    for (const x0 of [0, 108]) {
      const tw = poly([[x0, 36], [x0 + 22, 30], [x0 + 22, 62], [x0, 62]]);
      pen.part(tw, 'stone');
      pen.line(tw, { w: 0.5, alpha: 0.8 });
      for (let i = 0; i < 3; i++) window(pen, x0 + 3 + i * 6.4, x0 + 6.6 + i * 6.4, 44, 54);
    }

    // the great arch, and inside it the half-dome over the east end
    const half = new Path2D();
    half.moveTo(CX - R_ARCH, SPRING);
    half.arc(CX, SPRING, R_ARCH, Math.PI, 0);
    half.closePath();
    pen.part(half, 'gold');
    pen.line(half, { w: 1, alpha: 1 });
    const hrim: P[] = [];
    for (let i = 0; i <= 8; i++) hrim.push([CX - R_ARCH * Math.cos((Math.PI * i) / 8), SPRING - 0.5]);
    ribs(pen, [CX, SPRING - R_ARCH + 1], hrim, 0.4);
    for (let i = 0; i < 5; i++) window(pen, CX - 15.4 + i * 6.4, CX - 12.2 + i * 6.4, SPRING - 7.5, SPRING - 2.2);
    const arch = new Path2D();
    arch.arc(CX, SPRING, R_ARCH + 3, Math.PI, 0);
    arch.lineTo(CX + R_ARCH, SPRING);
    arch.arc(CX, SPRING, R_ARCH, 0, Math.PI, true);
    arch.closePath();
    pen.part(arch, 'marble');
    pen.line(arch, { w: 0.4 });
    // the band of the soffit, jewelled
    const gems = new Path2D();
    for (let i = 1; i < 24; i++) {
      const a = Math.PI + (Math.PI * i) / 24;
      circle(CX + Math.cos(a) * (R_ARCH + 1.5), SPRING + Math.sin(a) * (R_ARCH + 1.5), 0.55, gems);
    }
    pen.part(gems, 'accent');

    // under the half-dome: the two exedrae with their columns, and the apse between them
    const low = poly([[CX - R_ARCH, SPRING], [CX + R_ARCH, SPRING], [CX + R_ARCH, 100], [CX - R_ARCH, 100]]);
    pen.part(low, 'stone');
    for (const s of [-1, 1] as const) {
      const a = CX + s * 20;
      const ex = new Path2D();
      ex.moveTo(a - 7, SPRING + 13);
      ex.arc(a, SPRING + 13, 7, Math.PI, 0);
      ex.closePath();
      pen.part(ex, 'gold');
      arcade(pen, a - 7, a + 7, 3, 86, 100, 1.2);
      arcade(pen, a - 7, a + 7, 4, 75, 84, 0.9);
    }
    // the apse: its conch, its three high windows and the five below
    const apse = new Path2D();
    apse.moveTo(CX - 9, SPRING + 9);
    apse.arc(CX, SPRING + 9, 9, Math.PI, 0);
    apse.lineTo(CX + 9, 100);
    apse.lineTo(CX - 9, 100);
    apse.closePath();
    pen.part(apse, 'gold');
    for (let i = 0; i < 3; i++) window(pen, CX - 6.4 + i * 4.6, CX - 4.2 + i * 4.6, SPRING + 13, SPRING + 21);
    for (let i = 0; i < 5; i++) window(pen, CX - 7.6 + i * 3.2, CX - 6 + i * 3.2, SPRING + 25, SPRING + 30);
    // the altar's canopy on its four columns, small at the far end
    const ciborium = new Path2D();
    ciborium.rect(CX - 4.2, 92, 0.8, 8);
    ciborium.rect(CX + 3.4, 92, 0.8, 8);
    pen.part(ciborium, 'gold');
    pen.part(smooth([[CX - 4.8, 92.2, 1], [CX, 86.4], [CX + 4.8, 92.2, 1]]), 'metal');
    pen.part(poly([[CX - 2.6, 96], [CX + 2.6, 96], [CX + 2.6, 100], [CX - 2.6, 100]]), 'cloak');

    // the outline of the whole, a row of dark stones as the setters finished a figure
    const all = new Path2D();
    all.moveTo(0, 100);
    all.lineTo(0, 36);
    all.lineTo(22, 30);
    all.lineTo(CX - 30.5, RING + 1);
    all.ellipse(CX, RING, 29, 26.5, 0, Math.PI, 0);
    all.lineTo(108, 30);
    all.lineTo(130, 36);
    all.lineTo(130, 100);
    pen.line(all, { w: 0.6, alpha: 1 });
  },
};

/* ------------------------------------------------------------------ a jewelled book */

/** a book's cover: gold, a border of gems, a jewelled cross; drawn in a box from (x, y), w by h */
function cover(pen: Pen, x: number, y: number, w: number, h: number): void {
  // the boards in blue enamel under the gold work: a gold board is lost in the gold look's field
  const board = poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  pen.part(board, 'water');
  pen.line(board, { w: 0.9, alpha: 1 });
  const inset = Math.min(w, h) * 0.09;
  // the gold border: four strips, so the enamel inside stays blue
  const band = new Path2D();
  band.rect(x, y, w, inset);
  band.rect(x, y + h - inset, w, inset);
  band.rect(x, y + inset, inset, h - 2 * inset);
  band.rect(x + w - inset, y + inset, inset, h - 2 * inset);
  pen.part(band, 'gold');
  const frame = poly([[x + inset, y + inset], [x + w - inset, y + inset], [x + w - inset, y + h - inset], [x + inset, y + h - inset]]);
  pen.line(frame, { w: 0.6, alpha: 0.8 });
  // the border's stones, red and blue by turns, pearls between
  const reds = new Path2D();
  const blues = new Path2D();
  const pearls = new Path2D();
  const r = inset * 0.36;
  const n = 6;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const pts: P[] = [
      [x + inset / 2 + u * (w - inset), y + inset / 2],
      [x + inset / 2 + u * (w - inset), y + h - inset / 2],
    ];
    const side: P[] = [
      [x + inset / 2, y + inset / 2 + u * (h - inset)],
      [x + w - inset / 2, y + inset / 2 + u * (h - inset)],
    ];
    for (const q of [...pts, ...(i > 0 && i < n ? side : [])]) circle(q[0], q[1], r, i % 2 ? reds : blues);
    if (i < n) {
      circle(x + inset / 2 + (u + 0.5 / n) * (w - inset), y + inset / 2, r * 0.6, pearls);
      circle(x + inset / 2 + (u + 0.5 / n) * (w - inset), y + h - inset / 2, r * 0.6, pearls);
    }
  }
  pen.part(reds, 'accent');
  pen.part(blues, 'water');
  pen.part(pearls, 'pale');
  // the cross, its arms flaring, a great stone where they meet
  const cx = x + w / 2;
  const cy = y + h * 0.48;
  const a = Math.min(w, h) * 0.3;
  const t = a * 0.2;
  const cross = poly([
    [cx - t, cy - a],
    [cx + t, cy - a],
    [cx + t * 0.6, cy - t],
    [cx + a * 0.8, cy - t * 1.1],
    [cx + a * 0.8, cy + t * 1.1],
    [cx + t * 0.6, cy + t],
    [cx + t, cy + a * 1.25],
    [cx - t, cy + a * 1.25],
    [cx - t * 0.6, cy + t],
    [cx - a * 0.8, cy + t * 1.1],
    [cx - a * 0.8, cy - t * 1.1],
    [cx - t * 0.6, cy - t],
  ]);
  pen.part(cross, 'gold');
  pen.line(cross, { w: 0.7, alpha: 1 });
  pen.part(circle(cx, cy, t * 1.3), 'accent');
  pen.line(circle(cx, cy, t * 1.3), { w: 0.5 });
  const ends = new Path2D();
  circle(cx, cy - a + t, t * 0.7, ends);
  circle(cx, cy + a * 1.25 - t, t * 0.7, ends);
  circle(cx - a * 0.8 + t, cy, t * 0.7, ends);
  circle(cx + a * 0.8 - t, cy, t * 0.7, ends);
  pen.part(ends, 'pale');
}

const CODEX: KitArt = {
  id: 'justinian-i-codex',
  kind: 'emblem',
  h: 1,
  aspect: 0.86,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about: 'a book of the law as Justinian had it made, a codex of leaves between boards, the cover gold with a border of gems and a jewelled cross, the edge of its pages and its clasps showing on the right',
  draw(pen) {
    // the block of the pages, seen past the cover's right edge
    const pages = poly([[16, 8], [74, 8], [80, 12], [80, 94], [74, 92], [16, 92]]);
    pen.part(pages, 'pale');
    const leaves = new Path2D();
    for (let i = 0; i < 6; i++) curve([[74.6 + i, 9 + i * 0.6], [74.6 + i, 92 - i * 0.3]], leaves);
    pen.line(leaves, { w: 0.35, alpha: 0.6 });
    cover(pen, 6, 6, 68, 88);
    // the clasps
    const clasps = new Path2D();
    clasps.rect(72, 28, 10, 4);
    clasps.rect(72, 66, 10, 4);
    pen.part(clasps, 'leather');
    pen.line(clasps, { w: 0.5 });
  },
};

/* ------------------------------------------------------------------ the Gospels held up, first person */

const GOSPELS: KitArt = {
  id: 'justinian-i-hold-gospels',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'first person in the emperor’s box: the Gospels held up in both hands to swear on, the jewelled cover toward you, purple sleeves with gold cuffs rising from the bottom of the view',
  draw(pen) {
    // the book a little left of the middle and low, so the crowd shows over and round it
    const x = 70;
    const y = 58;
    const w = 34;
    const h = 42;
    // its thickness, the pages' edge along the top
    pen.part(poly([[x + 2, y - 3.4], [x + w + 2, y - 3.4], [x + w, y], [x, y]]), 'pale');
    cover(pen, x, y, w, h);
    // the hands at its lower corners, the purple sleeves over the forearms
    for (const [c, side] of [
      [[x + 2.5, y + h - 8] as P, -1],
      [[x + w - 2.5, y + h - 8] as P, 1],
    ] as const) {
      fist(pen, c, 1.25, side * -0.35, 'cloth', side === -1 ? 1 : -1);
      const sx = c[0] + side * 7;
      const sleeve = smooth([
        [c[0] - 9.5 + side * 2, c[1] + 6.4],
        [c[0] + 9.5 + side * 2, c[1] + 6.4],
        [sx + side * 16, 101, 1],
        [sx - side * 6, 101, 1],
      ]);
      pen.part(sleeve, 'cloak');
      pen.line(sleeve, { w: 0.8, alpha: 0.9 });
      const cuff = strip([[c[0] - 9.6 + side * 2, c[1] + 7], [c[0] + 9.6 + side * 2, c[1] + 7]], [3.4, 3.4], undefined, false);
      pen.part(cuff, 'gold');
      pen.line(cuff, { w: 0.5 });
    }
  },
};

/* ------------------------------------------------------------------ the loaf and the sponge */

const GIFT: KitArt = {
  id: 'justinian-i-gift',
  kind: 'prop',
  h: 0.4,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { item: ['loaf', 'sponge'] },
  about: 'two of the three things Gelimer asked for on Mount Papua (Procopius, Wars 4.6.33): a round loaf scored into eight, or a sea sponge full of holes (the kit has the lyre)',
  draw(pen, o) {
    if (o.v.item === 'sponge') {
      const body = smooth([[22, 96], [12, 80], [16, 52], [34, 30], [62, 22], [96, 26], [124, 38], [140, 62], [136, 86], [126, 96]]);
      pen.part(body, 'pale');
      const holes = new Path2D();
      const at: readonly (readonly [number, number, number])[] = [
        [40, 50, 5], [64, 40, 4], [92, 42, 6], [116, 56, 4.5], [30, 74, 4], [56, 66, 6.5], [84, 70, 4], [108, 78, 5.5], [72, 88, 3.5], [126, 76, 3],
      ];
      for (const [hx, hy, hr] of at) oval(hx, hy, hr, hr * 0.8, 0, holes);
      pen.part(holes, 'dark');
      pen.line(body, { w: 1.4, alpha: 1 });
      return;
    }
    const loaf = smooth([[8, 96, 1], [10, 74], [30, 46], [75, 36], [120, 46], [140, 74], [142, 96, 1]]);
    pen.part(loaf, 'leather');
    // the eight cuts the baker made, fanning from the middle of the top
    const cuts = new Path2D();
    for (let i = 0; i < 7; i++) {
      const u = (i + 1) / 8;
      curve([[75, 46], [20 + u * 110, 60 + Math.sin(u * Math.PI) * -6], [10 + u * 130, 92]], cuts);
    }
    pen.line(cuts, { w: 1.4, alpha: 0.9 });
    pen.line(loaf, { w: 1.4, alpha: 1 });
  },
};

/* ------------------------------------------------------------------ Justin's stencil */

const STENCIL: KitArt = {
  id: 'justinian-i-stencil',
  kind: 'prop',
  h: 0.26,
  aspect: 2.4,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about:
    "the board Justin signed with, Procopius claims (Secret History 6.15): a strip of smooth wood with the four letters of LEGI, 'I have read', cut through it, the page showing white in the letters",
  draw(pen) {
    const board = smooth([[6, 10, 1], [234, 10, 1], [234, 90, 1], [6, 90, 1]]);
    pen.part(board, 'wood');
    pen.line(board, { w: 1.4, alpha: 1 });
    // the grain, faint, along the strip
    const grain = new Path2D();
    for (const y of [24, 47, 71]) curve([[12, y], [120, y + 2], [228, y - 1]], grain);
    pen.line(grain, { w: 0.5, alpha: 0.35 });
    // block capitals, each one outline, the strokes thick enough to hold together in a coarse look
    const letters = new Path2D();
    const L: readonly P[] = [[36, 22], [48, 22], [48, 66], [70, 66], [70, 78], [36, 78]];
    const E: readonly P[] = [[84, 22], [118, 22], [118, 34], [96, 34], [96, 44], [112, 44], [112, 56], [96, 56], [96, 66], [118, 66], [118, 78], [84, 78]];
    // G squared off, as a cut stencil makes it
    const G: readonly P[] = [[132, 22], [172, 22], [172, 34], [144, 34], [144, 66], [160, 66], [160, 60], [150, 60], [150, 50], [172, 50], [172, 78], [132, 78]];
    const I: readonly P[] = [[190, 22], [202, 22], [202, 78], [190, 78]];
    for (const q of [L, E, G, I]) poly(q, true, letters);
    pen.part(letters, 'pale');
    pen.line(letters, { w: 0.9, alpha: 1 });
  },
};

/* ------------------------------------------------------------------ the city burning, January 532 */

// the roofs of the city's heart as the crowd's torches leave them: [x, width, height, kind], in a box
// 400 wide and 100 tall, the roofs standing on its foot. drawn, not lit: a small screen has no bloom,
// and a fire that is only light vanishes into the gold
const ROOFS: readonly (readonly [number, number, number, 'flat' | 'gable' | 'dome' | 'tower'])[] = [
  [0, 34, 26, 'flat'], [30, 30, 34, 'gable'], [58, 22, 44, 'tower'], [78, 46, 30, 'gable'], [120, 40, 38, 'dome'],
  [156, 36, 28, 'flat'], [188, 50, 40, 'gable'], [234, 26, 50, 'tower'], [258, 44, 32, 'flat'], [298, 46, 42, 'dome'],
  [340, 30, 30, 'gable'], [366, 34, 36, 'flat'],
];

/** a tongue of flame from (x, base) up to height h, its tip swaying with the frame */
function tongue(path: Path2D, x: number, base: number, w: number, h: number, sway: number): void {
  smooth([[x - w / 2, base, 1], [x - w * 0.42, base - h * 0.45], [x - w * 0.12 + sway * 0.5, base - h * 0.8], [x + sway, base - h, 1], [x + w * 0.2 + sway * 0.4, base - h * 0.62], [x + w * 0.46, base - h * 0.3], [x + w / 2, base, 1]], true, path);
}

const BURNING: KitArt = {
  id: 'justinian-i-burning',
  kind: 'building',
  h: 5,
  aspect: 4,
  anchor: [0.5, 1],
  poses: { still: 1, burn: 4 },
  about:
    "the heart of Constantinople burning in the Nika riot, seen over the Hippodrome's crowd: dark roofs, domes and towers, flames standing up from them and smoke going up into the gold; burn moves the flames",
  draw(pen, o) {
    const ph = o.pose === 'burn' ? (o.frame / Math.max(1, o.frames)) * Math.PI * 2 : 0;
    // the smoke first, behind everything: a few columns over the worst of the fires, widening as
    // they climb and leaning with the wind
    const smoke = new Path2D();
    for (const [i, x0] of [52, 148, 230, 322].entries()) {
      for (let j = 0; j < 4; j++) {
        const y = 52 - j * 13;
        oval(x0 + j * j * 2.2 + Math.sin(ph + i * 2 + j) * 1.5, y, 7 + j * 3.2, 6 + j * 1.8, 0, smoke);
      }
    }
    pen.part(smoke, 'dark', { alpha: 0.42 });
    // the flames, two layers: the outer fire, then the hot heart
    const outer = new Path2D();
    const inner = new Path2D();
    ROOFS.forEach(([x, w, h], i) => {
      if (i % 3 === 1) return;
      const base = 100 - h + 4;
      const tall = 22 + ((i * 37) % 19);
      for (let k = 0; k < 3; k++) {
        const fx = x + w * (0.22 + k * 0.28);
        const sway = Math.sin(ph + i * 1.7 + k) * 3;
        const hk = tall * (0.7 + 0.3 * Math.sin(ph * 2 + i + k * 2) * 0.5 + (k === 1 ? 0.3 : 0));
        tongue(outer, fx, base, w * 0.36, hk, sway);
        tongue(inner, fx, base, w * 0.18, hk * 0.55, sway * 0.6);
      }
    });
    pen.part(outer, 'fire');
    pen.part(inner, 'pale');
    // the roofs, dark against the fire
    const roofs = new Path2D();
    for (const [x, w, h, kind] of ROOFS) {
      const top = 100 - h;
      if (kind === 'gable') {
        roofs.moveTo(x, 100);
        roofs.lineTo(x, top + 8);
        roofs.lineTo(x + w / 2, top);
        roofs.lineTo(x + w, top + 8);
        roofs.lineTo(x + w, 100);
        roofs.closePath();
      } else if (kind === 'dome') {
        roofs.rect(x, top + w * 0.3, w, 100 - top - w * 0.3);
        roofs.moveTo(x + w * 0.1, top + w * 0.3);
        roofs.arc(x + w / 2, top + w * 0.3, w * 0.4, Math.PI, 0);
        roofs.closePath();
      } else if (kind === 'tower') {
        roofs.rect(x + w * 0.15, top, w * 0.7, 100 - top);
      } else {
        roofs.rect(x, top, w, 100 - top);
      }
    }
    pen.part(roofs, 'dark');
    // a few windows lit from inside
    const lit = new Path2D();
    for (const [x, w, h] of ROOFS) {
      const top = 100 - h;
      for (let k = 0; k < Math.floor(w / 14); k++) lit.rect(x + 6 + k * 14, top + 14, 4, 7);
    }
    pen.part(lit, 'fire', { alpha: 0.9 });
  },
};

export const ARTS: readonly KitArt[] = [DOME, CODEX, GOSPELS, GIFT, STENCIL, BURNING];
