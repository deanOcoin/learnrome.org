import { circle, curve, oval, poly, rng, smooth, strip, type P, type Q } from '../figures/geom';
import type { KitArt, Pen, Role } from '../types';
import { opt } from '../world/g';

/**
 * drawings for Septimius Severus's story, which the shared kit doesn't have: the Severan tondo
 * (the round painted panel in Berlin, about 200: the emperor, Julia Domna and their sons, the
 * younger son's face scraped off after his brother had him killed), the painter's easel with the
 * panel new on it, and what the old emperor sees of himself in first person: his hands on a rug
 * in the curtained litter he was carried in through Caledonia, and on the coverlet at York.
 *
 * the panel is painted in its own colours where the paint has colours to give (pigment names, as
 * a tempera painter mixed them), and by role everywhere else, so it still reads in a line look.
 */

const TAU = Math.PI * 2;

/** a part in a named pigment where the paint takes one, by role where it doesn't */
function paint(pen: Pen, p: Path2D, role: Role, pigment: string, alpha?: number): void {
  pen.part(p, role, alpha === undefined ? { pigment } : { pigment, alpha });
}

/* ------------------------------------------------------------------ a face, face on */

type Hair = 'grey' | 'domna' | 'boy';
type Crown = 'jewelled' | 'wreath' | 'pearls';

interface Head {
  readonly x: number;
  readonly y: number;
  /** half the face's height, brow to chin */
  readonly s: number;
  readonly skin: string;
  readonly hair: Hair;
  readonly crown: Crown;
  /** the eyes look a little to one side, as the painter's sitters do: -1 left, 1 right */
  readonly gaze: number;
}

/** the hair behind the face: Julia Domna's great waved hair falls to her shoulders */
function hairBack(pen: Pen, h: Head): void {
  const { x, y, s } = h;
  if (h.hair === 'domna') {
    const back = smooth([
      [x, y - 1.18 * s],
      [x + 0.9 * s, y - 0.95 * s],
      [x + 1.12 * s, y - 0.2 * s],
      [x + 1.1 * s, y + 0.55 * s],
      [x + 0.92 * s, y + 0.98 * s],
      [x + 0.5 * s, y + 0.86 * s],
      [x - 0.5 * s, y + 0.86 * s],
      [x - 0.92 * s, y + 0.98 * s],
      [x - 1.1 * s, y + 0.55 * s],
      [x - 1.12 * s, y - 0.2 * s],
      [x - 0.9 * s, y - 0.95 * s],
    ]);
    paint(pen, back, 'hair', 'hair');
    // the waves run round her head in ridges, as the wigs of her portraits do
    const waves = new Path2D();
    for (let i = 0; i < 6; i++) {
      const yy = y - 0.55 * s + i * 0.25 * s;
      for (const side of [-1, 1]) curve([[x + side * 0.72 * s, yy - 0.08 * s], [x + side * 0.92 * s, yy + 0.02 * s], [x + side * 1.06 * s, yy + 0.06 * s]], waves);
    }
    pen.line(waves, { w: 0.35 * (s / 8), alpha: 0.55 });
  }
}

function face(pen: Pen, h: Head): void {
  const { x, y, s } = h;
  const w = s / 8;
  // the neck and the ears behind the face
  const neck = poly([
    [x - 0.36 * s, y + 0.55 * s],
    [x + 0.36 * s, y + 0.55 * s],
    [x + 0.42 * s, y + 1.45 * s],
    [x - 0.42 * s, y + 1.45 * s],
  ]);
  paint(pen, neck, 'skin', h.skin);
  paint(pen, poly([[x - 0.36 * s, y + 0.7 * s], [x + 0.36 * s, y + 0.7 * s], [x + 0.38 * s, y + 0.95 * s], [x - 0.38 * s, y + 0.95 * s]]), 'dark', 'umber', 0.28);
  if (h.hair !== 'domna') {
    for (const side of [-1, 1]) {
      const ear = oval(x + side * 0.77 * s, y - 0.02 * s, 0.14 * s, 0.25 * s);
      paint(pen, ear, 'skin', h.skin);
      pen.line(ear, { w: 0.3 * w, alpha: 0.5 });
    }
  }
  // the face: broad at the cheekbones, a firm jaw, the chin a little square
  const f = smooth([
    [x, y - 1.02 * s],
    [x + 0.6 * s, y - 0.86 * s],
    [x + 0.78 * s, y - 0.25 * s],
    [x + 0.72 * s, y + 0.3 * s],
    [x + 0.48 * s, y + 0.78 * s],
    [x + 0.16 * s, y + 0.99 * s],
    [x - 0.16 * s, y + 0.99 * s],
    [x - 0.48 * s, y + 0.78 * s],
    [x - 0.72 * s, y + 0.3 * s],
    [x - 0.78 * s, y - 0.25 * s],
    [x - 0.6 * s, y - 0.86 * s],
  ]);
  paint(pen, f, 'skin', h.skin);
  // shadow down the far side of the face, and under the brows and nose, as the panel painters
  // modelled a face in two or three tones
  const shadeSide = smooth([
    [x + 0.42 * s, y - 0.9 * s],
    [x + 0.78 * s, y - 0.25 * s],
    [x + 0.72 * s, y + 0.3 * s],
    [x + 0.48 * s, y + 0.78 * s],
    [x + 0.18 * s, y + 0.98 * s],
    [x + 0.34 * s, y + 0.5 * s],
    [x + 0.5 * s, y - 0.1 * s],
  ]);
  paint(pen, shadeSide, 'dark', 'sienna', 0.32);
  // a warm light on the near cheek and the forehead
  paint(pen, oval(x - 0.34 * s, y + 0.18 * s, 0.2 * s, 0.16 * s), 'pale', 'skin-light', 0.45);
  paint(pen, oval(x - 0.1 * s, y - 0.62 * s, 0.34 * s, 0.14 * s), 'pale', 'skin-light', 0.4);
  pen.line(f, { w: 0.35 * w, alpha: 0.55 });

  // the eyes: large and dark, as the painters of the Egyptian panels gave every sitter
  for (const side of [-1, 1]) {
    const ex = x + side * 0.31 * s;
    const ey = y - 0.14 * s;
    const white = smooth([
      [ex - 0.19 * s, ey + 0.01 * s],
      [ex - 0.06 * s, ey - 0.1 * s],
      [ex + 0.11 * s, ey - 0.09 * s],
      [ex + 0.2 * s, ey + 0.01 * s],
      [ex + 0.06 * s, ey + 0.08 * s],
      [ex - 0.08 * s, ey + 0.08 * s],
    ]);
    paint(pen, white, 'pale', 'lime-white');
    const ix = ex + h.gaze * 0.045 * s;
    paint(pen, circle(ix, ey - 0.005 * s, 0.085 * s), 'hair', 'umber');
    paint(pen, circle(ix, ey - 0.005 * s, 0.045 * s), 'dark', 'pompeii-black');
    paint(pen, circle(ix - 0.028 * s, ey - 0.035 * s, 0.022 * s), 'pale', 'lime-white');
    // the heavy upper lid and its crease, the lower lid fainter
    const lid = new Path2D();
    curve([[ex - 0.21 * s, ey + 0.02 * s], [ex - 0.06 * s, ey - 0.11 * s], [ex + 0.12 * s, ey - 0.1 * s], [ex + 0.22 * s, ey + 0.0 * s]], lid);
    pen.line(lid, { w: 0.75 * w, alpha: 0.95 });
    const crease = new Path2D();
    curve([[ex - 0.17 * s, ey - 0.08 * s], [ex - 0.02 * s, ey - 0.2 * s], [ex + 0.16 * s, ey - 0.13 * s]], crease);
    pen.line(crease, { w: 0.35 * w, alpha: 0.5 });
    const low = new Path2D();
    curve([[ex - 0.16 * s, ey + 0.05 * s], [ex, ey + 0.1 * s], [ex + 0.17 * s, ey + 0.04 * s]], low);
    pen.line(low, { w: 0.3 * w, alpha: 0.45 });
    // the brow
    // from the nose outward, heavy at the inner end
    const brow = strip(
      [
        [ex - side * 0.2 * s, ey - 0.21 * s],
        [ex, ey - 0.28 * s],
        [ex + side * 0.23 * s, ey - 0.21 * s],
      ],
      [0.075 * s, 0.065 * s, 0.03 * s],
    );
    paint(pen, brow, 'hair', h.hair === 'grey' ? 'hair-grey' : 'hair', 0.95);
  }
  // the nose: long and straight, its shadow side and the nostrils
  const nose = new Path2D();
  curve([[x - 0.05 * s, y - 0.32 * s], [x - 0.07 * s, y + 0.05 * s], [x - 0.13 * s, y + 0.3 * s], [x - 0.04 * s, y + 0.37 * s], [x + 0.06 * s, y + 0.35 * s]], nose);
  pen.line(nose, { w: 0.45 * w, alpha: 0.7 });
  paint(pen, smooth([[x + 0.03 * s, y - 0.3 * s], [x + 0.09 * s, y + 0.05 * s], [x + 0.15 * s, y + 0.3 * s], [x + 0.05 * s, y + 0.34 * s], [x + 0.02 * s, y + 0.05 * s]]), 'dark', 'sienna', 0.3);
  paint(pen, oval(x - 0.09 * s, y + 0.33 * s, 0.035 * s, 0.022 * s), 'dark', 'umber', 0.7);
  paint(pen, oval(x + 0.1 * s, y + 0.33 * s, 0.035 * s, 0.022 * s), 'dark', 'umber', 0.7);
  // the mouth: a full lower lip, the line between the lips
  const lips = smooth([
    [x - 0.2 * s, y + 0.55 * s],
    [x - 0.06 * s, y + 0.5 * s],
    [x + 0.06 * s, y + 0.5 * s],
    [x + 0.2 * s, y + 0.55 * s],
    [x + 0.08 * s, y + 0.64 * s],
    [x - 0.08 * s, y + 0.64 * s],
  ]);
  paint(pen, lips, 'accent', 'red-ochre', 0.85);
  const mouth = new Path2D();
  curve([[x - 0.21 * s, y + 0.55 * s], [x, y + 0.565 * s], [x + 0.21 * s, y + 0.55 * s]], mouth);
  pen.line(mouth, { w: 0.5 * w, alpha: 0.85 });
}

/** the hair and beard over the face */
function hairFront(pen: Pen, h: Head, seed: number): void {
  const { x, y, s } = h;
  const w = s / 8;
  const r = rng(seed);
  if (h.hair === 'grey') {
    // the old emperor's grey curls, with the locks that fall on his brow as on Serapis
    const cap = smooth([
      [x - 0.82 * s, y - 0.3 * s],
      [x - 0.86 * s, y - 0.8 * s],
      [x - 0.5 * s, y - 1.2 * s],
      [x, y - 1.3 * s],
      [x + 0.5 * s, y - 1.2 * s],
      [x + 0.86 * s, y - 0.8 * s],
      [x + 0.82 * s, y - 0.3 * s],
      [x + 0.66 * s, y - 0.62 * s],
      [x + 0.3 * s, y - 0.72 * s],
      [x, y - 0.66 * s],
      [x - 0.3 * s, y - 0.72 * s],
      [x - 0.66 * s, y - 0.62 * s],
    ]);
    paint(pen, cap, 'hair', 'hair-grey');
    const curls = new Path2D();
    for (let i = 0; i < 16; i++) {
      const a = Math.PI * (1.05 + (i / 15) * 0.9);
      const rr = 0.9 + r() * 0.25;
      const cx = x + Math.cos(a) * 0.72 * s * rr;
      const cy = y - 0.62 * s + Math.sin(a) * 0.55 * s * rr;
      curls.moveTo(cx + 0.09 * s, cy);
      curls.arc(cx, cy, 0.09 * s, 0, TAU * 0.8);
    }
    pen.line(curls, { w: 0.35 * w, alpha: 0.6 });
    // four locks on the forehead
    for (let i = 0; i < 4; i++) {
      const lx = x - 0.27 * s + i * 0.18 * s;
      const lock = strip([[lx, y - 0.74 * s], [lx + 0.03 * s, y - 0.6 * s], [lx - 0.02 * s, y - 0.52 * s]], [0.09 * s, 0.07 * s, 0.02 * s]);
      paint(pen, lock, 'hair', 'hair-grey');
      pen.line(lock, { w: 0.25 * w, alpha: 0.5 });
    }
    // the full beard, curled, and the moustache over the lip
    const beard = smooth([
      [x - 0.78 * s, y - 0.05 * s],
      [x - 0.62 * s, y + 0.2 * s],
      [x - 0.42 * s, y + 0.42 * s],
      [x - 0.24 * s, y + 0.46 * s],
      [x, y + 0.66 * s],
      [x + 0.24 * s, y + 0.46 * s],
      [x + 0.42 * s, y + 0.42 * s],
      [x + 0.62 * s, y + 0.2 * s],
      [x + 0.78 * s, y - 0.05 * s],
      [x + 0.76 * s, y + 0.45 * s],
      [x + 0.55 * s, y + 0.98 * s],
      [x + 0.2 * s, y + 1.34 * s],
      [x - 0.2 * s, y + 1.34 * s],
      [x - 0.55 * s, y + 0.98 * s],
      [x - 0.76 * s, y + 0.45 * s],
    ]);
    paint(pen, beard, 'hair', 'hair-grey');
    paint(pen, smooth([[x + 0.3 * s, y + 0.5 * s], [x + 0.72 * s, y + 0.2 * s], [x + 0.5 * s, y + 1.0 * s], [x + 0.15 * s, y + 1.3 * s]]), 'dark', 'umber', 0.25);
    const bc = new Path2D();
    for (let i = 0; i < 22; i++) {
      const u = r() * 2 - 1;
      const v = r();
      const cx = x + u * 0.62 * s * (1 - v * 0.45);
      const cy = y + 0.55 * s + v * 0.7 * s;
      bc.moveTo(cx + 0.075 * s, cy);
      bc.arc(cx, cy, 0.075 * s, 0, TAU * 0.75);
    }
    pen.line(bc, { w: 0.3 * w, alpha: 0.55 });
    const mo = smooth([
      [x - 0.3 * s, y + 0.52 * s],
      [x - 0.12 * s, y + 0.4 * s],
      [x, y + 0.43 * s],
      [x + 0.12 * s, y + 0.4 * s],
      [x + 0.3 * s, y + 0.52 * s],
      [x + 0.1 * s, y + 0.49 * s],
      [x, y + 0.5 * s],
      [x - 0.1 * s, y + 0.49 * s],
    ]);
    paint(pen, mo, 'hair', 'hair-grey');
    pen.line(mo, { w: 0.3 * w, alpha: 0.6 });
    // the lower lip shows under the moustache
    paint(pen, oval(x, y + 0.6 * s, 0.1 * s, 0.045 * s), 'accent', 'red-ochre', 0.8);
    return;
  }
  if (h.hair === 'domna') {
    // parted in the middle, waved, drawn down over the ears
    const front = smooth([
      [x - 0.98 * s, y + 0.3 * s],
      [x - 1.0 * s, y - 0.55 * s],
      [x - 0.62 * s, y - 1.12 * s],
      [x, y - 1.24 * s],
      [x + 0.62 * s, y - 1.12 * s],
      [x + 1.0 * s, y - 0.55 * s],
      [x + 0.98 * s, y + 0.3 * s],
      [x + 0.74 * s, y + 0.12 * s],
      [x + 0.7 * s, y - 0.5 * s],
      [x + 0.36 * s, y - 0.78 * s],
      [x, y - 0.82 * s, 1],
      [x - 0.36 * s, y - 0.78 * s],
      [x - 0.7 * s, y - 0.5 * s],
      [x - 0.74 * s, y + 0.12 * s],
    ]);
    paint(pen, front, 'hair', 'hair');
    const waves = new Path2D();
    for (let i = 0; i < 5; i++) {
      const k = 0.2 + i * 0.17;
      for (const side of [-1, 1]) curve([[x + side * 0.04 * s, y - (1.2 - k * 0.5) * s], [x + side * 0.45 * s, y - (1.12 - k) * s], [x + side * 0.86 * s, y - (0.72 - k) * s]], waves);
    }
    pen.line(waves, { w: 0.4 * w, alpha: 0.5 });
    paint(pen, oval(x - 0.35 * s, y - 0.98 * s, 0.22 * s, 0.07 * s, -18), 'pale', 'umber', 0.4);
    // pearls hanging at her ears
    for (const side of [-1, 1]) {
      paint(pen, circle(x + side * 0.82 * s, y + 0.38 * s, 0.07 * s), 'gold', 'gold');
      paint(pen, oval(x + side * 0.82 * s, y + 0.55 * s, 0.075 * s, 0.1 * s), 'pale', 'marble-light');
    }
    return;
  }
  // a boy's short dark hair, combed forward
  const cap = smooth([
    [x - 0.8 * s, y - 0.2 * s],
    [x - 0.84 * s, y - 0.78 * s],
    [x - 0.46 * s, y - 1.16 * s],
    [x, y - 1.24 * s],
    [x + 0.46 * s, y - 1.16 * s],
    [x + 0.84 * s, y - 0.78 * s],
    [x + 0.8 * s, y - 0.2 * s],
    [x + 0.7 * s, y - 0.56 * s],
    [x + 0.36 * s, y - 0.66 * s],
    [x + 0.1 * s, y - 0.6 * s],
    [x - 0.12 * s, y - 0.66 * s],
    [x - 0.4 * s, y - 0.62 * s],
    [x - 0.7 * s, y - 0.56 * s],
  ]);
  paint(pen, cap, 'hair', 'hair');
  const comb = new Path2D();
  for (let i = 0; i < 7; i++) {
    const lx = x - 0.6 * s + i * 0.2 * s;
    curve([[lx + 0.05 * s, y - 1.05 * s], [lx, y - 0.85 * s], [lx - 0.03 * s, y - 0.66 * s]], comb);
  }
  pen.line(comb, { w: 0.35 * w, alpha: 0.45 });
}

/** the crowns: a gold band set with stones, a gold wreath of leaves, a string of pearls */
function crown(pen: Pen, h: Head): void {
  const { x, y, s } = h;
  const w = s / 8;
  if (h.crown === 'pearls') {
    const band = new Path2D();
    curve([[x - 0.84 * s, y - 0.66 * s], [x - 0.45 * s, y - 1.0 * s], [x, y - 1.08 * s], [x + 0.45 * s, y - 1.0 * s], [x + 0.84 * s, y - 0.66 * s]], band);
    pen.line(band, { w: 0.4 * w, alpha: 0.7 });
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * (1.12 + (i / 12) * 0.76);
      paint(pen, circle(x + Math.cos(a) * 0.9 * s, y - 0.48 * s + Math.sin(a) * 0.6 * s, 0.05 * s), 'pale', 'marble-light');
    }
    paint(pen, oval(x, y - 1.1 * s, 0.09 * s, 0.11 * s), 'accent', 'cinnabar');
    return;
  }
  // a band across the brow, curving round the head
  const top = y - (h.hair === 'grey' ? 0.98 : 0.92) * s;
  const band = smooth([
    [x - 0.86 * s, top + 0.34 * s],
    [x - 0.45 * s, top + 0.02 * s],
    [x, top - 0.06 * s],
    [x + 0.45 * s, top + 0.02 * s],
    [x + 0.86 * s, top + 0.34 * s],
    [x + 0.84 * s, top + 0.48 * s],
    [x + 0.45 * s, top + 0.18 * s],
    [x, top + 0.11 * s],
    [x - 0.45 * s, top + 0.18 * s],
    [x - 0.84 * s, top + 0.48 * s],
  ]);
  if (h.crown === 'wreath') {
    // gold leaves along the band, pointing back from the middle
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const u = i / 5;
        const lx = x + side * (0.08 + u * 0.74) * s;
        const ly = top + 0.04 * s + u * u * 0.34 * s;
        const leaf = oval(lx, ly, 0.15 * s, 0.065 * s, side * (20 + u * 30) + (side < 0 ? 180 : 0));
        paint(pen, leaf, 'gold', 'gold');
        pen.line(leaf, { w: 0.25 * w, alpha: 0.55 });
      }
    }
    paint(pen, circle(x, top + 0.04 * s, 0.07 * s), 'accent', 'cinnabar');
    return;
  }
  paint(pen, band, 'gold', 'gold');
  pen.line(band, { w: 0.3 * w, alpha: 0.6 });
  // little points along the top, and the stones: red, green, a pearl
  for (let i = -3; i <= 3; i++) {
    const u = i / 3;
    const px = x + u * 0.66 * s;
    const py = top + 0.04 * s + u * u * 0.24 * s;
    const point = poly([[px - 0.06 * s, py + 0.02 * s], [px, py - 0.15 * s], [px + 0.06 * s, py + 0.02 * s]]);
    paint(pen, point, 'gold', 'gold');
    const stone = i % 2 === 0 ? 'cinnabar' : 'malachite';
    paint(pen, oval(px, py + 0.09 * s, 0.05 * s, 0.04 * s), i % 2 === 0 ? 'accent' : 'plant', stone);
  }
  paint(pen, circle(x, top + 0.05 * s, 0.075 * s), 'pale', 'marble-light');
}

/* ------------------------------------------------------------------ the robes */

/** white robes edged in gold and purple, from the shoulders down off the panel's foot */
function robe(pen: Pen, x: number, top: number, half: number, o: { mantle: 'gold' | 'purple' | 'none'; slope?: number; seed: number }): void {
  const sl = o.slope ?? 0.18;
  const body = smooth([
    [x - half * 0.32, top - 0.02 * half],
    [x - half * 0.8, top + sl * half],
    [x - half * 1.02, top + 0.55 * half],
    [x - half * 1.14, top + 4 * half, 1],
    [x + half * 1.14, top + 4 * half, 1],
    [x + half * 1.02, top + 0.55 * half],
    [x + half * 0.8, top + sl * half],
    [x + half * 0.32, top - 0.02 * half],
    [x, top + 0.22 * half],
  ]);
  paint(pen, body, 'cloth', 'toga-white');
  // the folds of the white cloth, in a cool grey as the painters gave white
  const folds = new Path2D();
  const r = rng(o.seed);
  for (let i = 0; i < 7; i++) {
    const fx = x - half * 0.85 + i * half * 0.28 + (r() - 0.5) * half * 0.1;
    curve([[fx, top + 0.45 * half + r() * 0.2 * half], [fx + (r() - 0.5) * half * 0.12, top + 1.4 * half], [fx + (r() - 0.5) * half * 0.2, top + 3.6 * half]], folds);
  }
  pen.line(folds, { w: 0.5 * (half / 14), alpha: 0.35 });
  paint(pen, smooth([[x + half * 0.5, top + 0.1 * half], [x + half * 1.02, top + 0.55 * half], [x + half * 1.14, top + 4 * half, 1], [x + half * 0.55, top + 4 * half, 1], [x + half * 0.62, top + 0.9 * half]]), 'dark', 'marble-shadow', 0.35);
  // the neckline
  const neck = new Path2D();
  curve([[x - half * 0.32, top + 0.02 * half], [x, top + 0.26 * half], [x + half * 0.32, top + 0.02 * half]], neck);
  pen.line(neck, { w: 0.5 * (half / 14), alpha: 0.7 });
  if (o.mantle === 'none') {
    // the boys: two gold stripes down from the shoulders, and a gold brooch
    for (const side of [-1, 1]) {
      const cl = strip([[x + side * half * 0.5, top + 0.16 * half], [x + side * half * 0.56, top + 1.3 * half], [x + side * half * 0.62, top + 4 * half]], [half * 0.13, half * 0.14, half * 0.16], undefined, false);
      paint(pen, cl, 'gold', 'gold');
      pen.line(cl, { w: 0.3 * (half / 14), alpha: 0.4 });
    }
    return;
  }
  // a mantle over the left shoulder and across the chest, its broad border worked in gold
  const mantle = smooth([
    [x - half * 0.95, top + 0.3 * half],
    [x - half * 0.55, top + 0.05 * half],
    [x - half * 0.2, top + 0.16 * half],
    [x + half * 0.5, top + 0.85 * half],
    [x + half * 1.05, top + 1.2 * half],
    [x + half * 1.14, top + 4 * half, 1],
    [x + half * 0.4, top + 4 * half, 1],
    [x - half * 0.3, top + 1.5 * half],
    [x - half * 1.08, top + 1.3 * half],
  ]);
  paint(pen, mantle, o.mantle === 'gold' ? 'cloth2' : 'cloak', o.mantle === 'gold' ? 'toga-white' : 'tyrian');
  const edge = strip(
    [
      [x - half * 0.55, top + 0.08 * half],
      [x - half * 0.15, top + 0.24 * half],
      [x + half * 0.5, top + 0.9 * half],
      [x + half * 1.08, top + 1.24 * half],
    ],
    [half * 0.2, half * 0.22, half * 0.22, half * 0.2],
    undefined,
    false,
  );
  paint(pen, edge, 'gold', 'gold');
  // the border's worked pattern: a row of stones in the gold
  const r2 = rng(o.seed + 5);
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6;
    const px = x - half * 0.5 + u * half * 1.5 + (r2() - 0.5) * 0.4;
    const py = top + 0.1 * half + u * 1.08 * half;
    paint(pen, circle(px, py, half * 0.045), i % 2 ? 'accent' : 'plant', i % 2 ? 'cinnabar' : 'malachite');
  }
  pen.line(edge, { w: 0.4 * (half / 14), alpha: 0.5 });
  const mf = new Path2D();
  for (let i = 0; i < 4; i++) curve([[x - half * (0.9 - i * 0.2), top + 0.45 * half], [x - half * (0.8 - i * 0.25), top + 1.0 * half], [x - half * (0.7 - i * 0.3), top + 1.6 * half]], mf);
  pen.line(mf, { w: 0.45 * (half / 14), alpha: 0.35 });
}

/** Julia Domna's necklace: a gold collar hung with pearls and stones */
function necklace(pen: Pen, x: number, y: number, s: number): void {
  const chain = new Path2D();
  curve([[x - 0.55 * s, y], [x, y + 0.42 * s], [x + 0.55 * s, y]], chain);
  pen.line(chain, { w: 0.3 * (s / 8), alpha: 0.7 });
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    const px = x - 0.55 * s + u * 1.1 * s;
    const py = y + Math.sin(u * Math.PI) * 0.42 * s;
    paint(pen, circle(px, py, 0.06 * s), 'gold', 'gold');
    if (i % 2 === 0) paint(pen, oval(px, py + 0.12 * s, 0.05 * s, 0.07 * s), 'pale', 'marble-light');
    else paint(pen, oval(px, py + 0.11 * s, 0.045 * s, 0.06 * s), 'accent', i === 3 || i === 5 ? 'malachite' : 'cinnabar');
  }
}

/* ------------------------------------------------------------------ the tondo */

const SEVERUS: Head = { x: 34, y: 31, s: 9.6, skin: 'skin', hair: 'grey', crown: 'jewelled', gaze: 0.4 };
const DOMNA: Head = { x: 65.5, y: 31, s: 9, skin: 'skin-light', hair: 'domna', crown: 'pearls', gaze: -0.3 };
const GETA: Head = { x: 36.5, y: 63.5, s: 7.4, skin: 'fresco-flesh', hair: 'boy', crown: 'wreath', gaze: 0.3 };
const CARACALLA: Head = { x: 62.5, y: 63, s: 7.4, skin: 'fresco-flesh', hair: 'boy', crown: 'wreath', gaze: -0.4 };

/**
 * where Geta's face was rubbed out: in Berlin it is a dark, blotted stain, not a head seen from
 * behind, so the patch here is a ragged smear (wider than a head, wiped down onto the robe) with the
 * grey ground scuffed through in short strokes, and a leaf of the wreath left at its edge
 */
function scraped(pen: Pen, h: Head, seed: number): void {
  const { x, y, s } = h;
  const r = rng(seed);
  const cy = y - 0.1 * s;
  const ragged = (k: number, jag: number, wide: number, tall: number, dx = 0, dy = 0): Q[] => {
    const out: Q[] = [];
    // few points and a soft jag: a blotted edge, not a starburst
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * TAU;
      const rad = (1 + (r() - 0.5) * jag) * s * k;
      out.push([x + dx * s + Math.cos(a) * rad * wide, cy + dy * s + Math.sin(a) * rad * tall]);
    }
    return out;
  };
  // the stain: a soft dark halo, then the blotted middle, then the wipe dragged down and across
  paint(pen, smooth(ragged(1.32, 0.22, 1.12, 1.05)), 'dark', 'pompeii-black', 0.38);
  paint(pen, smooth(ragged(1.1, 0.26, 1.05, 1.08)), 'dark', 'umber', 0.92);
  paint(pen, smooth(ragged(0.62, 0.3, 1.2, 0.8, 0.28, 0.95)), 'dark', 'umber', 0.85);
  paint(pen, smooth(ragged(0.7, 0.34, 0.9, 0.9, -0.15, -0.2)), 'dark', 'pompeii-black', 0.5);
  // the ground scuffed through where the blade bit: short pale strokes, all one way
  const scuffs = new Path2D();
  for (let i = 0; i < 16; i++) {
    const sx = x - 0.8 * s + r() * 1.5 * s;
    const sy = cy - 0.9 * s + r() * 1.7 * s;
    const len = 0.16 * s + r() * 0.3 * s;
    const wid = 0.03 * s + r() * 0.05 * s;
    poly([[sx, sy], [sx + wid, sy - wid * 0.4], [sx + len * 0.5 + wid, sy + len], [sx + len * 0.5, sy + len + wid * 0.4]], true, scuffs);
  }
  pen.part(scuffs, 'pale', { pigment: 'fresco-grey', alpha: 0.5 });
  const scratches = new Path2D();
  for (let i = 0; i < 12; i++) {
    const sx = x - 0.85 * s + r() * 1.6 * s;
    const sy = cy - 1.0 * s + r() * 1.8 * s;
    const len = 0.25 * s + r() * 0.4 * s;
    scratches.moveTo(sx, sy);
    scratches.lineTo(sx + len * 0.5, sy + len);
  }
  pen.line(scratches, { w: 0.18 * (s / 8), alpha: 0.5 });
  // a leaf of the wreath the blade missed, at the edge
  const leaf = oval(x + 0.98 * s, cy - 0.7 * s, 0.15 * s, 0.065 * s, 42);
  paint(pen, leaf, 'gold', 'gold', 0.85);
}

function drawTondo(pen: Pen, o: { scraped: boolean; old: boolean; seed: number }): void {
  const ctx = pen.ctx;
  const C: P = [50, 50];
  const R = 49.5;
  // the wooden panel and its bevelled edge
  paint(pen, circle(C[0], C[1], R), 'wood', 'frame-wood');
  const grain = new Path2D();
  for (let i = 0; i < 9; i++) {
    const yy = 4 + i * 11.5;
    curve([[2, yy], [30, yy + 1.4], [70, yy - 1.2], [98, yy + 0.6]], grain);
  }
  ctx.save();
  ctx.clip(circle(C[0], C[1], R));
  pen.line(grain, { w: 0.35, alpha: 0.35 });
  ctx.restore();
  const field = circle(C[0], C[1], 45.6);
  paint(pen, field, 'dark', 'pompeii-black');
  ctx.save();
  ctx.clip(field);
  // the ground: dark green-grey, lighter behind the heads as a painter lit it
  paint(pen, circle(C[0], C[1], 46), 'plant', 'green-earth', 0.38);
  // a soft light behind the heads, built up in thin glazes
  for (let i = 0; i < 5; i++) paint(pen, oval(50, 32, 40 - i * 6, 22 - i * 3.2), 'pale', 'fresco-grey', 0.06);
  // the sceptre behind the father's shoulder
  const sceptre = strip([[17, 96], [21, 40], [22.3, 20]], [2, 1.7, 1.4]);
  paint(pen, sceptre, 'gold', 'gold');
  pen.line(sceptre, { w: 0.3, alpha: 0.5 });
  paint(pen, circle(22.4, 18.8, 2.2), 'gold', 'gold');
  paint(pen, circle(22.4, 18.8, 1), 'accent', 'cinnabar');
  // the parents, then the boys in front of them
  hairBack(pen, DOMNA);
  robe(pen, SEVERUS.x, SEVERUS.y + 12.5, 17.5, { mantle: 'gold', seed: o.seed + 1 });
  robe(pen, DOMNA.x, DOMNA.y + 12, 15.5, { mantle: 'purple', slope: 0.26, seed: o.seed + 2 });
  necklace(pen, DOMNA.x, DOMNA.y + 13.2, 9);
  for (const h of [SEVERUS, DOMNA]) {
    face(pen, h);
    hairFront(pen, h, o.seed + (h === SEVERUS ? 11 : 12));
    crown(pen, h);
  }
  for (const h of [GETA, CARACALLA]) {
    robe(pen, h.x, h.y + 9.4, 12, { mantle: 'none', slope: 0.24, seed: o.seed + (h === GETA ? 3 : 4) });
    face(pen, h);
    hairFront(pen, h, o.seed + (h === GETA ? 13 : 14));
    crown(pen, h);
  }
  if (o.scraped) scraped(pen, GETA, o.seed + 21);
  if (o.old) {
    // eighteen centuries: the colour darkened, a split along the grain, the paint lost at the rim
    paint(pen, circle(C[0], C[1], 46), 'dark', 'umber', 0.12);
    const split = new Path2D();
    curve([[4, 83], [30, 85], [60, 83.4], [92, 85.4]], split);
    pen.line(split, { w: 0.45, alpha: 0.55 });
    const r = rng(o.seed + 31);
    // small flakes lost along the rim, ragged rather than round
    for (let i = 0; i < 9; i++) {
      const a = r() * TAU;
      const rr = 44.5 + r() * 1.5;
      const px = 50 + Math.cos(a) * rr;
      const py = 50 + Math.sin(a) * rr;
      const flake: Q[] = [];
      for (let j = 0; j < 7; j++) {
        const b = (j / 7) * TAU;
        const d = (0.6 + r() * 1.1) * (1 + r());
        flake.push([px + Math.cos(b) * d, py + Math.sin(b) * d * 0.7]);
      }
      paint(pen, poly(flake), 'wood', 'frame-wood-light', 0.85);
    }
    const crazing = new Path2D();
    for (let i = 0; i < 26; i++) {
      const sx = 8 + r() * 84;
      const sy = 8 + r() * 84;
      curve([[sx, sy], [sx + (r() - 0.5) * 5, sy + (r() - 0.5) * 5], [sx + (r() - 0.5) * 9, sy + (r() - 0.5) * 9]], crazing);
    }
    pen.line(crazing, { w: 0.18, alpha: 0.35 });
  }
  ctx.restore();
  // the gold line painted round the picture, and the panel's lit edge
  const ring = new Path2D();
  ring.arc(C[0], C[1], 45.9, 0, TAU);
  ctx.save();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = pen.colour('gold', 'gold');
  ctx.globalAlpha *= o.old ? 0.8 : 1;
  ctx.stroke(ring);
  ctx.restore();
  const lit = new Path2D();
  lit.arc(C[0], C[1], R - 0.8, Math.PI * 0.95, Math.PI * 1.55);
  ctx.save();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = pen.colour('pale', 'frame-wood-light');
  ctx.stroke(lit);
  ctx.restore();
}

const TONDO: KitArt = {
  id: 'septimius-severus-tondo',
  kind: 'prop',
  h: 1.2,
  aspect: 1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { face: ['scraped', 'whole'], age: ['old', 'new'] },
  about:
    'the Severan tondo, a round panel painted in tempera about 200 (Berlin): Severus crowned with his sceptre, Julia Domna in pearls, Caracalla and Geta in front, Geta’s face scraped away; face whole for the panel as painted, age new for it fresh',
  draw(pen, o) {
    drawTondo(pen, { scraped: opt(o, 'face', ['scraped', 'whole'] as const) === 'scraped', old: opt(o, 'age', ['old', 'new'] as const) === 'old', seed: o.seed });
  },
};

/* ------------------------------------------------------------------ the easel */

const EASEL: KitArt = {
  id: 'septimius-severus-easel',
  kind: 'prop',
  h: 2.1,
  aspect: 0.8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a painter’s easel with the round family portrait new on its ledge, and the pots of his colours on a stool beside it',
  draw(pen, o) {
    const ctx = pen.ctx;
    // the back leg, then the two front legs splayed, and the ledge
    const back = strip([[40, 4], [40, 100]], [2.2, 2.6], undefined, false);
    paint(pen, back, 'wood', 'umber');
    for (const [x0, x1] of [[37, 14], [43, 66]] as const) {
      const leg = strip([[x0, 3], [x1, 100]], [2.6, 3.2], undefined, false);
      paint(pen, leg, 'wood', 'frame-wood-light');
      pen.line(leg, { w: 0.35, alpha: 0.6 });
    }
    const ledge = poly([[12, 63], [68, 63], [68, 66.5], [12, 66.5]]);
    paint(pen, ledge, 'wood', 'frame-wood-light');
    pen.line(ledge, { w: 0.35, alpha: 0.6 });
    // the panel standing on the ledge
    ctx.save();
    ctx.translate(40 - 26, 63 - 52);
    ctx.scale(0.52, 0.52);
    drawTondo(pen, { scraped: false, old: false, seed: o.seed });
    ctx.restore();
    // a stool with the colours: earth red, ochre, a shell of gold leaf
    const stool = poly([[62, 86], [79, 86], [79, 88.5], [62, 88.5]]);
    paint(pen, stool, 'wood', 'umber');
    for (const lx of [63.5, 77.5]) paint(pen, strip([[lx, 88], [lx, 100]], [1.4, 1.4], undefined, false), 'wood', 'umber');
    const pots: readonly (readonly [number, string, Role])[] = [
      [65, 'red-ochre', 'earth'],
      [70.5, 'yellow-ochre', 'cloth2'],
      [76, 'gold', 'gold'],
    ];
    for (const [px, pig, role] of pots) {
      const pot = smooth([[px - 2.2, 86], [px - 2.4, 83.2], [px + 2.4, 83.2], [px + 2.2, 86]]);
      paint(pen, pot, 'stone', 'plaster-shadow');
      paint(pen, oval(px, 83.3, 2.2, 0.8), role, pig);
    }
  },
};

/* ------------------------------------------------------------------ first person */

const W = 178;

/** an old man's hand at rest, seen from above, fingers toward the view's middle */
function hand(pen: Pen, x: number, y: number, side: -1 | 1, ring: boolean, k = 0.72): void {
  const S = (dx: number, dy: number): P => [x + dx * side * k, y + dy * k];
  // the sleeve over the wrist, coming in from the side
  const sleeve = smooth([S(-24, -2), S(-6, -7), S(-3, 3), S(-8, 10), S(-26, 9)]);
  paint(pen, sleeve, 'cloth', 'toga-white');
  pen.line(sleeve, { w: 0.5, alpha: 0.5 });
  const back = smooth([S(-6, -5), S(4, -7.5), S(13, -6), S(17, -2), S(16, 3), S(6, 5.5), S(-5, 4)]);
  paint(pen, back, 'skin', 'skin');
  // the fingers, curled a little over the rug
  for (let i = 0; i < 4; i++) {
    const fy = -5 + i * 2.7;
    const finger = strip([S(14, fy), S(20, fy + 0.6), S(23.5, fy + 1.8)], [2.6 * k, 2.3 * k, 1.8 * k]);
    paint(pen, finger, 'skin', 'skin');
    pen.line(finger, { w: 0.35, alpha: 0.5 });
  }
  const thumb = strip([S(3, -6.5), S(10, -9.5), S(15, -9)], [3 * k, 2.6 * k, 2 * k]);
  paint(pen, thumb, 'skin', 'skin');
  pen.line(thumb, { w: 0.35, alpha: 0.5 });
  pen.line(back, { w: 0.45, alpha: 0.55 });
  // the knuckles swollen with gout, and the veins
  const knuckles = new Path2D();
  for (let i = 0; i < 4; i++) circle(...S(14.5, -4.6 + i * 2.7), 0.9 * k, knuckles);
  curve([S(-3, -1), S(4, -2.6), S(11, -2)], knuckles);
  curve([S(-2, 2), S(5, 1.2), S(11, 1.8)], knuckles);
  pen.line(knuckles, { w: 0.3, alpha: 0.45 });
  if (ring) paint(pen, strip([S(16.6, 0.2), S(17.6, 2.4)], [1.6 * k, 1.6 * k], undefined, false), 'gold', 'gold');
}

const HOLD: KitArt = {
  id: 'septimius-severus-hold',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { where: ['litter', 'bed'] },
  about:
    'first person as the old emperor: his gouty hands at rest on a rug in the curtained litter he was carried in through Caledonia (where litter), or on the purple coverlet of his bed at York (where bed)',
  draw(pen, o) {
    const where = opt(o, 'where', ['litter', 'bed'] as const);
    if (where === 'litter') {
      // the curtains drawn back to either side, hanging from the roof's beam in folds
      for (const side of [-1, 1] as const) {
        const X = (u: number): number => (side < 0 ? u : W - u);
        // gathered in at the tie, full above and below it, as a tied-back curtain hangs
        const c = smooth([[X(-2), -2, 1], [X(31), -2, 1], [X(27), 24], [X(19), 48, 1], [X(19), 52, 1], [X(28), 76], [X(33), 102, 1], [X(-2), 102, 1]]);
        paint(pen, c, 'cloak', 'tyrian');
        const folds = new Path2D();
        for (let i = 0; i < 4; i++) curve([[X(5 + i * 6.5), 0], [X(4 + i * 3.6), 49], [X(6 + i * 6.8), 100]], folds);
        pen.line(folds, { w: 0.7, alpha: 0.4 });
        paint(pen, smooth([[X(-2), -2, 1], [X(12), -2, 1], [X(8), 50], [X(14), 102, 1], [X(-2), 102, 1]]), 'dark', 'pompeii-black', 0.3);
        // the cord wound round the gathered cloth, and its tassel hanging straight down from the knot
        paint(pen, poly([[X(-2), 47.6], [X(19.6), 48.2], [X(19.6), 51.8], [X(-2), 52.4]]), 'gold', 'gold');
        pen.line(poly([[X(-2), 47.6], [X(19.6), 48.2], [X(19.6), 51.8], [X(-2), 52.4]]), { w: 0.4, alpha: 0.55 });
        paint(pen, circle(X(15), 50, 1.6), 'gold', 'gold');
        const tassel = smooth([[X(14.2), 51.5], [X(15.8), 51.5], [X(17.2), 60, 1], [X(12.8), 60, 1]]);
        paint(pen, tassel, 'gold', 'gold');
        const fringe = new Path2D();
        for (let i = 0; i < 4; i++) curve([[X(13.6 + i * 0.9), 54], [X(13.3 + i * 1.1), 60]], fringe);
        pen.line(fringe, { w: 0.3, alpha: 0.5 });
      }
      // no beam drawn across the top: on a phone held upright the frame's top edge falls mid-sky
      // the front board, studded
      const board = poly([[-2, 86], [W + 2, 86], [W + 2, 102], [-2, 102]]);
      paint(pen, board, 'wood', 'frame-wood');
      for (let x = 10; x < W; x += 14) paint(pen, circle(x, 90, 1.1), 'gold', 'gold');
      // the rug over the knees, two humps of wool; the hands rest on them, high enough and near
      // enough the middle to clear the captions and to stay in a phone's narrower frame
      const rug = smooth([[18, 102, 1], [23, 84], [50, 74], [76, 78], [89, 80], [102, 78], [128, 74], [155, 84], [160, 102, 1]]);
      paint(pen, rug, 'cloth2', 'wool');
      const stripes = new Path2D();
      for (let i = 0; i < 3; i++) curve([[28, 89 + i * 4], [52, 79 + i * 4], [89, 85 + i * 4], [126, 79 + i * 4], [150, 89 + i * 4]], stripes);
      pen.line(stripes, { w: 1.1, alpha: 0.45 });
      pen.line(rug, { w: 0.6, alpha: 0.55 });
      hand(pen, 47, 79, 1, false);
      hand(pen, W - 47, 80, -1, true);
      return;
    }
    // in bed: the coverlet drawn up, purple with a gold border, and the hands on it
    const cover = smooth([[-2, 102, 1], [-2, 84], [30, 78], [70, 74], [110, 74], [150, 78], [W + 2, 84], [W + 2, 102, 1]]);
    paint(pen, cover, 'cloak', 'tyrian');
    const border = strip([[-2, 85], [30, 79.5], [70, 75.5], [110, 75.5], [150, 79.5], [W + 2, 85]], [3.4, 3.4, 3.4, 3.4, 3.4, 3.4], undefined, false);
    paint(pen, border, 'gold', 'gold');
    const folds = new Path2D();
    for (let i = 0; i < 6; i++) curve([[20 + i * 28, 82], [16 + i * 29, 92], [22 + i * 28, 102]], folds);
    pen.line(folds, { w: 0.8, alpha: 0.4 });
    pen.line(cover, { w: 0.6, alpha: 0.55 });
    hand(pen, 36, 86, 1, false);
    hand(pen, W - 36, 87, -1, true);
  },
};

/* ------------------------------------------------------------------ a painted room */

const ROOM_WALL: KitArt = {
  id: 'septimius-severus-wall',
  kind: 'building',
  h: 8,
  aspect: 3,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { scheme: ['black', 'red'] },
  about: 'the back wall of a palace room, painted in the plain panelled style of about 200: a dark dado, broad panels framed in thin lines, a cornice; scheme black or red',
  draw(pen, o) {
    const scheme = opt(o, 'scheme', ['black', 'red'] as const);
    const Wd = 300;
    const ground = scheme === 'black' ? 'pompeii-black' : 'pompeii-red';
    const panel = scheme === 'black' ? 'umber' : 'red-ochre';
    paint(pen, poly([[0, 0], [Wd, 0], [Wd, 100], [0, 100]]), 'dark', ground);
    // the cornice, and the dado along the floor
    paint(pen, poly([[0, 0], [Wd, 0], [Wd, 7], [0, 7]]), 'pale', 'plaster-shadow');
    paint(pen, poly([[0, 7], [Wd, 7], [Wd, 9], [0, 9]]), 'dark', 'pompeii-black');
    paint(pen, poly([[0, 78], [Wd, 78], [Wd, 100], [0, 100]]), 'dark', scheme === 'black' ? 'umber' : 'pompeii-black');
    paint(pen, poly([[0, 77], [Wd, 77], [Wd, 78.6], [0, 78.6]]), 'gold', 'yellow-ochre');
    // panels with a fine line round them, a little candelabrum painted between
    const lines = new Path2D();
    for (let i = 0; i < 6; i++) {
      const x0 = 8 + i * 49;
      const p = poly([[x0, 16], [x0 + 38, 16], [x0 + 38, 70], [x0, 70]]);
      paint(pen, p, 'cloak', panel, 0.55);
      poly([[x0 + 2.5, 18.5], [x0 + 35.5, 18.5], [x0 + 35.5, 67.5], [x0 + 2.5, 67.5]], true, lines);
      const sx = x0 + 43.5;
      if (i < 5) {
        lines.moveTo(sx, 20);
        lines.lineTo(sx, 72);
        // a candelabrum's little canopies with a bead under each, not bars: a bar across a stem reads
        // as a cross when the camera is close, and a bowl with a ring over it as an anchor
        for (let j = 0; j < 3; j++) {
          const y = 30 + j * 14;
          lines.moveTo(sx - 3.2, y + 2.2);
          lines.bezierCurveTo(sx - 2.6, y - 1.6, sx + 2.6, y - 1.6, sx + 3.2, y + 2.2);
          lines.moveTo(sx, y + 3.2);
          lines.ellipse(sx, y + 4.6, 0.8, 1.4, 0, -Math.PI / 2, Math.PI * 1.5);
        }
      }
    }
    const ctx = pen.ctx;
    ctx.save();
    ctx.lineWidth = 0.5;
    ctx.strokeStyle = pen.colour('gold', 'yellow-ochre');
    ctx.globalAlpha *= 0.75;
    ctx.stroke(lines);
    ctx.restore();
  },
};

/* ------------------------------------------------------------------ the price */

const BIDS = ['low', 'higher', 'won'] as const;

// every stack of the winning bid: [x, the row's foot, coins, the bid it first stands in]. the far
// row first, so the near one is drawn over it. a lower bid is the same stacks, fewer of them, so
// one bid can be laid over another and nothing moves
const STACKS: readonly (readonly [number, number, number, number])[] = [
  [30, 86, 6, 1],
  [52, 86, 9, 1],
  [74, 86, 5, 0],
  [96, 86, 12, 2],
  [118, 86, 8, 1],
  [140, 86, 14, 2],
  [160, 86, 10, 2],
  [42, 97, 3, 0],
  [64, 97, 5, 0],
  [86, 97, 4, 1],
  [108, 97, 7, 2],
  [130, 97, 5, 2],
  [151, 97, 3, 2],
];
// a few fallen flat beside them
const LOOSE: readonly (readonly [number, number, number])[] = [
  [20, 98, 0],
  [98, 99, 1],
  [171, 98, 2],
  [12, 92, 2],
];

/**
 * the auction's price as the painter of a wall would show it: stacks of coins, each coin as wide
 * as a hand so it reads as money from across a parade ground (the kit's heap of coins is a mound
 * of dots at that distance, and painted in ochre it was a pile of sand)
 */
const BID: KitArt = {
  id: 'septimius-severus-bid',
  kind: 'prop',
  h: 1.1,
  aspect: 1.8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { bid: BIDS },
  about: 'the price of the empire in 193, in stacks of gold coins on the ground: a few (low), more (higher), or all of them (won); the same stacks each time, so a higher bid can fade in over a lower one',
  draw(pen, o) {
    const upTo = BIDS.indexOf(opt(o, 'bid', BIDS));
    const rx = 9;
    const ry = 3;
    const thick = 3.4;
    for (const [x, foot, n, bid] of STACKS) {
      if (bid > upTo) continue;
      const top = foot - n * thick;
      // the stack's side: straight down from the top coin's rim to the lowest coin's near edge
      const body = new Path2D();
      body.moveTo(x - rx, top);
      body.lineTo(x - rx, foot);
      body.ellipse(x, foot, rx, ry, 0, Math.PI, 0, true);
      body.lineTo(x + rx, top);
      body.closePath();
      pen.part(body, 'gold');
      // the side away from the light, darker
      const dim = new Path2D();
      const far = o.light < 0 ? 1 : -1;
      dim.rect(far > 0 ? x + rx * 0.35 : x - rx, top, rx * 0.65, foot - top + ry);
      pen.ctx.save();
      pen.ctx.clip(body);
      pen.part(dim, 'dark', { alpha: pen.paint.mode === 'silhouette' ? 0 : 0.2 });
      pen.ctx.restore();
      // each coin's near edge
      const edges = new Path2D();
      for (let i = 0; i <= n; i++) {
        const y = foot - i * thick;
        edges.moveTo(x - rx, y);
        edges.ellipse(x, y, rx, ry, 0, Math.PI, 0, true);
      }
      edges.moveTo(x - rx, top);
      edges.lineTo(x - rx, foot);
      edges.moveTo(x + rx, top);
      edges.lineTo(x + rx, foot);
      pen.line(edges, { w: 0.55, alpha: 0.75 });
      // the top coin, face up, with its rim
      const face = new Path2D();
      face.ellipse(x, top, rx, ry, 0, 0, TAU);
      pen.part(face, 'gold');
      pen.line(face, { w: 0.55, alpha: 0.8 });
      const rim = new Path2D();
      rim.ellipse(x, top, rx * 0.62, ry * 0.62, 0, 0, TAU);
      pen.line(rim, { w: 0.4, alpha: 0.5 });
    }
    for (const [x, y, bid] of LOOSE) {
      if (bid > upTo) continue;
      const coin = new Path2D();
      coin.ellipse(x, y, rx, ry * 0.8, 0, 0, TAU);
      pen.part(coin, 'gold');
      pen.line(coin, { w: 0.55, alpha: 0.8 });
    }
  },
};

export const ARTS: readonly KitArt[] = [TONDO, EASEL, HOLD, ROOM_WALL, BID];
