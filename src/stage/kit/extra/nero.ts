import { FIGURES } from '../figures';
import { circle, curve, oval, poly, smooth, strip, type P } from '../figures/geom';
import type { DrawOpts, KitArt, Pen, Role } from '../types';
import { WORLD } from '../world';
import { detail, P as path, place, rng, TAU } from '../world/g';

/**
 * drawings for Nero's story that the shared kit doesn't have: a wall of his Golden House painted
 * in the fourth style (the airy architecture, the candelabra, the floating figures the painters of
 * the 1480s copied and called grotesques), buried to its middle as they found it or new; the
 * turning heavens of its round dining room; the pleasure boat built to fall apart under his
 * mother; and two of the kit's drawings in his colours, his racing chariot in green and his
 * colossus in bronze.
 */

interface Fill {
  readonly role: Role;
  readonly pigment?: string;
}

const fill = (pen: Pen, p: Path2D, f: Fill, alpha?: number) => pen.part(p, f.role, { ...(f.pigment ? { pigment: f.pigment } : {}), ...(alpha !== undefined ? { alpha } : {}) });
const box = (x: number, y: number, w: number, h: number, p = path()) => {
  p.rect(x, y, w, h);
  return p;
};
const byId = (id: string): KitArt => {
  const a = FIGURES.find((x) => x.id === id);
  if (!a) throw new Error(`nero: no ${id}`);
  return a;
};
/** a painted line in a colour: a thin filled strip, since a pen's lines are always its ink */
const brush = (pts: readonly P[], w: number, p = path()) => strip(pts, [w], p);

/* ------------------------------------------------------------------ the painted wall */

const WALL_W = 300;
const SCHEMES = ['white', 'red', 'gold'] as const;
type Scheme = (typeof SCHEMES)[number];

interface Palette {
  /** the upper zone's ground, where the painted architecture floats */
  readonly ground: Fill;
  readonly panel: Fill;
  /** the narrow fields between the panels, where the candelabra stand */
  readonly inter: Fill;
  readonly frame: Fill;
  readonly dado: Fill;
  readonly band: Fill;
  /** the colour the painted architecture is ruled in */
  readonly arch: Fill;
  readonly trim: Fill;
}

const PAL: Readonly<Record<Scheme, Palette>> = {
  // the corridors' white grounds, ruled in red and yellow: the walls the grotesques were copied from
  white: {
    ground: { role: 'pale', pigment: 'lime-white' },
    panel: { role: 'pale', pigment: 'lime-white' },
    inter: { role: 'pale', pigment: 'lime-white' },
    frame: { role: 'earth', pigment: 'red-ochre' },
    dado: { role: 'cloak', pigment: 'pompeii-red' },
    band: { role: 'cloth2', pigment: 'yellow-ochre' },
    arch: { role: 'cloth2', pigment: 'yellow-ochre' },
    trim: { role: 'plant', pigment: 'green-earth' },
  },
  // cinnabar panels on black, framed in yellow: the grand rooms
  red: {
    ground: { role: 'pale', pigment: 'lime-white' },
    panel: { role: 'cloak', pigment: 'pompeii-red' },
    inter: { role: 'dark', pigment: 'pompeii-black' },
    frame: { role: 'cloth2', pigment: 'pompeii-yellow' },
    dado: { role: 'dark', pigment: 'pompeii-black' },
    band: { role: 'earth', pigment: 'red-ochre' },
    arch: { role: 'earth', pigment: 'red-ochre' },
    trim: { role: 'plant', pigment: 'green-earth' },
  },
  // blue and red fields in gilded frames, as in the golden vault
  gold: {
    ground: { role: 'cloth2', pigment: 'pompeii-yellow' },
    panel: { role: 'water', pigment: 'egyptian-blue' },
    inter: { role: 'cloak', pigment: 'pompeii-red' },
    frame: { role: 'gold', pigment: 'gold-light' },
    dado: { role: 'dark', pigment: 'pompeii-black' },
    band: { role: 'gold', pigment: 'gold-dark' },
    arch: { role: 'pale', pigment: 'lime-white' },
    trim: { role: 'plant', pigment: 'green-earth' },
  },
};

// the zones of the wall, top to bottom
const Z = { vault: 9, cornice: 13, upper: 34, main: 79, pred: 83 };
// the three panels of the main zone; the narrow fields between them hold candelabra
const PANELS: readonly (readonly [number, number])[] = [
  [24, 96],
  [112, 188],
  [204, 276],
];
const INTERS: readonly (readonly [number, number])[] = [
  [0, 24],
  [96, 112],
  [188, 204],
  [276, 300],
];

/** a candelabrum: a thin painted stem with discs, cups and leaves, as fourth-style walls stand them */
function candelabrum(pen: Pen, x: number, top: number, base: number, f: Fill, leaf: Fill): void {
  const stem = path();
  box(x - 0.45, top, 0.9, base - top, stem);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const y = top + ((i + 0.6) / n) * (base - top) * 0.92;
    const w = i % 2 ? 3.4 : 5.2;
    // an umbrella disc with a hanging fringe
    stem.moveTo(x - w, y + 1.4);
    stem.quadraticCurveTo(x, y - 1.6, x + w, y + 1.4);
    stem.lineTo(x - w, y + 1.4);
    stem.closePath();
  }
  // the foot, three little lion legs
  poly([[x - 4, base], [x - 1.2, base - 4], [x + 1.2, base - 4], [x + 4, base]], true, stem);
  // a bowl on top with a flame of acanthus
  oval(x, top + 0.6, 3, 1.2, 0, stem);
  fill(pen, stem, f);
  const leaves = path();
  for (let i = 0; i < n; i++) {
    const y = top + ((i + 0.6) / n) * (base - top) * 0.92 + 4.2;
    for (const s of [-1, 1]) {
      leaves.moveTo(x, y);
      leaves.quadraticCurveTo(x + s * 3.2, y - 2.6, x + s * 4.4, y + 0.6);
      leaves.quadraticCurveTo(x + s * 2.2, y + 0.2, x, y + 1.2);
      leaves.closePath();
    }
  }
  fill(pen, leaves, leaf);
  detail(pen, stem, 1.2, 0.18, 0.5);
}

/** a garland swinging between two points, with ribbons at its ends */
function garland(pen: Pen, a: P, b: P, sag: number, leaf: Fill, ribbon: Fill): void {
  const m: P = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + sag];
  const g = path();
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * m[0] + t * t * b[0];
    const y = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * (m[1] + sag * 0.6) + t * t * b[1];
    // thicker in the middle, as a swag of leaves hangs
    const r = 0.8 + 1.4 * Math.sin(Math.PI * t);
    oval(x, y, r * 1.1, r, (t - 0.5) * 50, g);
  }
  fill(pen, g, leaf);
  detail(pen, g, 1.6, 0.16, 0.45);
  const rb = path();
  for (const p of [a, b]) {
    brush([p, [p[0] - 0.8, p[1] + 3.2], [p[0] + 0.6, p[1] + 6]], 0.5, rb);
    brush([p, [p[0] + 1, p[1] + 2.8], [p[0] + 2.2, p[1] + 5]], 0.5, rb);
  }
  fill(pen, rb, ribbon);
}

/** a little pavilion of the painted architecture: two slender columns, a roof, and the same seen deeper behind */
function pavilion(pen: Pen, cx: number, w: number, top: number, base: number, f: Fill, kind: 'gable' | 'dome'): void {
  const p = path();
  const c = (x: number, wd: number, t: number) => box(x - wd / 2, t, wd, base - t, p);
  // the back pair first, narrower and set higher, as painters drew depth on a flat wall
  const back = w * 0.62;
  c(cx - back / 2, 0.7, top + 3.4);
  c(cx + back / 2, 0.7, top + 3.4);
  box(cx - back / 2 - 1, top + 2.6, back + 2, 0.8, p);
  // the front pair and their entablature
  c(cx - w / 2, 1.1, top + 2);
  c(cx + w / 2, 1.1, top + 2);
  box(cx - w / 2 - 1.6, top + 0.8, w + 3.2, 1.4, p);
  // the receding sides of the ceiling between them
  poly([[cx - w / 2, top + 2], [cx - back / 2, top + 3.4], [cx - back / 2, top + 4], [cx - w / 2, top + 2.8]], true, p);
  poly([[cx + w / 2, top + 2], [cx + back / 2, top + 3.4], [cx + back / 2, top + 4], [cx + w / 2, top + 2.8]], true, p);
  if (kind === 'gable') {
    poly([[cx - w / 2 - 2, top + 0.8], [cx, top - 4.2], [cx + w / 2 + 2, top + 0.8]], true, p);
  } else {
    p.moveTo(cx - w / 2 - 1, top + 0.8);
    p.quadraticCurveTo(cx, top - 7, cx + w / 2 + 1, top + 0.8);
    p.closePath();
  }
  // acroteria, little palmettes on the roof's ends and top
  for (const x of [cx - w / 2 - 1.6, cx + w / 2 + 1.6]) circle(x, top + 0.2, 0.8, p);
  circle(cx, kind === 'gable' ? top - 4.8 : top - 3.4, 1, p);
  fill(pen, p, f);
  detail(pen, p, 1.2, 0.16, 0.35);
  // the floor line of the pavilion
  const fl = box(cx - w / 2 - 2.4, base - 0.4, w + 4.8, 0.9);
  fill(pen, fl, f);
}

/**
 * the vault over a wall, seen from below as it goes away overhead: rows of painted coffers, each
 * row smaller and nearer the vanishing point, round a medallion with a figure in it; darker the
 * further up, as smoke and distance darken a ceiling
 */
function vaultOver(pen: Pen, o: DrawOpts): void {
  const scheme = (SCHEMES as readonly string[]).includes(String(o.v.scheme)) ? (o.v.scheme as Scheme) : 'white';
  const buried = o.v.buried === true;
  const c = PAL[scheme];
  const r = rng(o.seed, 57);
  const W = WALL_W;
  const vx = W / 2;
  const vy = -160;
  fill(pen, box(0, 0, W, 100), scheme === 'gold' ? { role: 'gold', pigment: 'gold-dark' } : { role: 'stone', pigment: 'plaster' });
  // rows from the wall's top (the bottom of this drawing) up and away
  const toward = (x: number, y: number, t: number): P => [x + (vx - x) * t, y + (vy - y) * t];
  let y0 = 100;
  let k = 0;
  const frames = path();
  const fields: Path2D[] = [path(), path()];
  const roses = path();
  while (y0 > 2 && k < 14) {
    const t0 = 1 - y0 / 100;
    const h = 9 * Math.pow(0.86, k);
    const y1 = y0 - h;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const xa = (i / n) * W;
      const xb = ((i + 1) / n) * W;
      const s0 = t0 * 0.45;
      const s1 = (1 - y1 / 100) * 0.45;
      const a = toward(xa, y0, s0);
      const b = toward(xb, y0, s0);
      const cc = toward(xb, y1, s1);
      const d = toward(xa, y1, s1);
      poly([a, b, cc, d], true, frames);
      // the sunk field inside each coffer, inset from its frame
      const m = 0.18;
      const ia: P = [a[0] + (cc[0] - a[0]) * m, a[1] + (cc[1] - a[1]) * m];
      const ib: P = [b[0] + (d[0] - b[0]) * m, b[1] + (d[1] - b[1]) * m];
      const ic: P = [cc[0] + (a[0] - cc[0]) * m, cc[1] + (a[1] - cc[1]) * m];
      const id: P = [d[0] + (b[0] - d[0]) * m, d[1] + (b[1] - d[1]) * m];
      poly([ia, ib, ic, id], true, fields[(i + k) % 2]);
      const mx = (a[0] + b[0] + cc[0] + d[0]) / 4;
      const my = (a[1] + b[1] + cc[1] + d[1]) / 4;
      circle(mx, my, Math.max(0.4, h * 0.16), roses);
    }
    y0 = y1;
    k++;
  }
  fill(pen, frames, scheme === 'gold' ? { role: 'gold', pigment: 'gold-light' } : { role: 'marble', pigment: 'lime-white' });
  fill(pen, fields[0], scheme === 'gold' ? { role: 'water', pigment: 'egyptian-blue' } : c.dado, 0.9);
  fill(pen, fields[1], scheme === 'gold' ? { role: 'cloak', pigment: 'cinnabar' } : c.band, 0.9);
  fill(pen, roses, scheme === 'gold' ? { role: 'gold', pigment: 'gold-light' } : { role: 'pale', pigment: 'lime-white' }, 0.9);
  detail(pen, frames, 1.4, 0.2, 0.5);
  // the medallion in the middle, a figure floating in it
  const mx = vx;
  const my = 46;
  fill(pen, oval(mx, my, 23, 15), scheme === 'gold' ? { role: 'gold', pigment: 'gold-light' } : { role: 'marble', pigment: 'lime-white' });
  fill(pen, oval(mx, my, 20.5, 13), c.frame);
  fill(pen, oval(mx, my, 19, 11.8), scheme === 'red' ? { role: 'cloak', pigment: 'pompeii-red' } : scheme === 'gold' ? { role: 'water', pigment: 'egyptian-blue' } : { role: 'pale', pigment: 'lime-white' });
  place(pen, byId('woman'), { x: mx, y: my + 10, h: 20, seed: 27, pose: 'cheer', frame: 2 }, o);
  // distance and smoke: darker toward the top
  for (let i = 0; i < 7; i++) fill(pen, box(0, 0, W, 100 - i * 14), { role: 'dark', pigment: 'pompeii-black' }, 0.06);
  if (buried) {
    fill(pen, box(0, 0, W, 100), { role: 'dark', pigment: 'umber' }, 0.3);
    // the hole the painters came down through: daylight, roots hanging into it
    const hx = 112;
    const hole = path();
    smooth([[hx - 12, 100], [hx - 14, 90], [hx - 6, 80], [hx + 7, 81], [hx + 13, 91], [hx + 11, 100]], true, hole);
    fill(pen, hole, { role: 'pale', pigment: 'lime-white' });
    pen.glow(hx, 92, 26, pen.colour('pale', 'lime-white'), 0.5);
    const roots = path();
    for (let i = 0; i < 9; i++) {
      const x = hx - 11 + i * 2.8;
      curve([[x, 82 + r() * 4], [x + (r() - 0.5) * 4, 90 + r() * 4], [x + (r() - 0.5) * 5, 99 + r() * 1]], roots);
    }
    pen.line(roots, { w: 0.35, alpha: 0.85 });
    fill(pen, brush([[hx + 1, 86], [hx + 1, 100]], 1.1), { role: 'rope', pigment: 'yellow-ochre' });
  }
}

const WALL: KitArt = {
  id: 'nero-wall',
  kind: 'building',
  h: 7,
  aspect: WALL_W / 100,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { scheme: SCHEMES, window: [false, true], buried: [false, true], part: ['wall', 'vault'] },
  about:
    "a wall of Nero's Golden House painted in the fourth style: a vault's coffers, a stucco cornice, airy painted pavilions hung with garlands, three panels between slender candelabra (floating dancers in the side ones, a picture of a lyre-player in the middle), a frieze and a dark dado. scheme white (the corridors' grotesques), red or gold (the golden vault's blue and red in gilded frames); window cuts the middle picture open so the stage shows through it; buried heaps earth to the wall's middle, blackens it with smoke and breaks a hole in the vault with a rope hanging from it, as the painters of the 1480s found it; part vault is the painted ceiling to hang above it, coffers going away overhead round a medallion",
  draw(pen, o) {
    if (o.v.part === 'vault') {
      vaultOver(pen, o);
      return;
    }
    const scheme = (SCHEMES as readonly string[]).includes(String(o.v.scheme)) ? (o.v.scheme as Scheme) : 'white';
    const windowed = o.v.window === true;
    const buried = o.v.buried === true;
    const c = PAL[scheme];
    const r = rng(o.seed, 31);
    const W = WALL_W;

    // the vault springing over the wall: rows of coffers, smaller and darker as they go up
    const vault = box(0, 0, W, Z.vault);
    fill(pen, vault, scheme === 'gold' ? { role: 'gold', pigment: 'gold-dark' } : { role: 'stone', pigment: 'plaster' });
    const coffers = path();
    let y = Z.vault - 0.6;
    let rh = 3.4;
    while (y > 0.5) {
      const top = Math.max(0, y - rh + 0.7);
      const cw = rh * 2.4;
      for (let x = (y * 3) % cw; x < W; x += cw + 0.8) box(x, top, cw, y - top - 0.7, coffers);
      y -= rh;
      rh *= 0.72;
    }
    fill(pen, coffers, scheme === 'gold' ? { role: 'water', pigment: 'egyptian-blue' } : { role: 'stone', pigment: 'plaster-shadow' }, 0.8);
    const roses = path();
    for (let x = 6; x < W; x += 9.2) circle(x, Z.vault - 2.4, 0.9, roses);
    fill(pen, roses, scheme === 'gold' ? { role: 'gold', pigment: 'gold-light' } : c.band);

    // the stucco cornice: a moulding, dentils, an egg-and-dart
    const cornice = box(0, Z.vault, W, Z.cornice - Z.vault);
    fill(pen, cornice, { role: 'marble', pigment: 'lime-white' });
    const dent = path();
    for (let x = 0.5; x < W; x += 2.2) box(x, Z.vault + 1.6, 1.2, 1.3, dent);
    fill(pen, dent, { role: 'stone', pigment: 'plaster-shadow' });
    const eggs = path();
    for (let x = 1.6; x < W; x += 3) oval(x, Z.cornice - 1, 0.9, 0.8, 0, eggs);
    fill(pen, eggs, c.band, 0.9);
    const cl = path();
    cl.moveTo(0, Z.vault + 0.6);
    cl.lineTo(W, Z.vault + 0.6);
    cl.moveTo(0, Z.cornice);
    cl.lineTo(W, Z.cornice);
    pen.line(cl, { w: 0.35, alpha: 0.6 });

    // the upper zone: a light ground where painted pavilions float, joined by garlands
    const upper = box(0, Z.cornice, W, Z.upper - Z.cornice);
    fill(pen, upper, c.ground);
    const PAV: readonly (readonly [number, number, 'gable' | 'dome'])[] = [
      [60, 30, 'gable'],
      [150, 38, 'dome'],
      [240, 30, 'gable'],
    ];
    for (const [cx, w, kind] of PAV) pavilion(pen, cx, w, Z.cornice + 7.5, Z.upper, c.arch, kind);
    // tall thin colonnettes over the candelabra's fields, carrying the garlands
    const posts = path();
    for (const [a, b] of INTERS) {
      const x = (a + b) / 2;
      box(x - 0.5, Z.cornice + 5, 1, Z.upper - Z.cornice - 5, posts);
      oval(x, Z.cornice + 4.6, 2, 0.9, 0, posts);
    }
    fill(pen, posts, c.arch);
    const xs = INTERS.map(([a, b]) => (a + b) / 2);
    for (let i = 0; i + 1 < xs.length; i++) {
      const mid = PAV[i][0];
      const half = PAV[i][1] / 2 + 2;
      garland(pen, [xs[i] + 0.8, Z.cornice + 6], [mid - half, Z.cornice + 9.5], 3.2, c.trim, { role: 'cloak', pigment: 'cinnabar' });
      garland(pen, [mid + half, Z.cornice + 9.5], [xs[i + 1] - 0.8, Z.cornice + 6], 3.2, c.trim, { role: 'cloak', pigment: 'cinnabar' });
    }
    // little statues in the side pavilions, as if standing in their porches
    const statue = byId('woman');
    for (const [i, cx] of [
      [0, 60],
      [2, 240],
    ] as const) {
      place(pen, statue, { x: cx, y: Z.upper - 0.6, h: 19, face: i === 0 ? 1 : -1, v: { veil: true }, seed: 11 + i, pose: 'stand' }, o);
    }
    // and in the domed one a figure lifting a wreath
    place(pen, byId('woman'), { x: 150, y: Z.upper - 0.6, h: 19, seed: 19, pose: 'raise' }, o);

    // the main zone: three panels between narrow fields
    for (const [a, b] of INTERS) fill(pen, box(a, Z.upper, b - a, Z.main - Z.upper), c.inter);
    PANELS.forEach(([a, b], i) => {
      // in the gold scheme the middle panel is red, the side ones blue
      const f = scheme === 'gold' && i === 1 ? { role: 'cloak' as Role, pigment: 'cinnabar' } : c.panel;
      fill(pen, box(a, Z.upper, b - a, Z.main - Z.upper), f);
      // the frame, and inside it a thin line with a row of dots, the fourth style's embroidered border
      const fr = path();
      box(a, Z.upper, b - a, 1.4, fr);
      box(a, Z.main - 1.4, b - a, 1.4, fr);
      box(a, Z.upper, 1.4, Z.main - Z.upper, fr);
      box(b - 1.4, Z.upper, 1.4, Z.main - Z.upper, fr);
      fill(pen, fr, c.frame);
      const inner = path();
      const m = 4.2;
      box(a + m, Z.upper + m, b - a - 2 * m, 0.45, inner);
      box(a + m, Z.main - m - 0.45, b - a - 2 * m, 0.45, inner);
      box(a + m, Z.upper + m, 0.45, Z.main - Z.upper - 2 * m, inner);
      box(b - m - 0.45, Z.upper + m, 0.45, Z.main - Z.upper - 2 * m, inner);
      for (let x = a + m + 2; x < b - m - 1; x += 2.6) {
        circle(x, Z.upper + m + 1.4, 0.35, inner);
        circle(x, Z.main - m - 1.4, 0.35, inner);
      }
      fill(pen, inner, scheme === 'red' ? { role: 'pale', pigment: 'lime-white' } : c.frame, 0.85);
      // corner palmettes
      const pal = path();
      for (const [x, yy] of [
        [a + m, Z.upper + m],
        [b - m, Z.upper + m],
        [a + m, Z.main - m],
        [b - m, Z.main - m],
      ] as const) {
        for (let k = 0; k < 5; k++) {
          const ang = -Math.PI / 2 + (k - 2) * 0.42;
          const sy = yy < (Z.upper + Z.main) / 2 ? 1 : -1;
          oval(x + Math.cos(ang) * 1.6, yy + sy * (2 + Math.sin(ang) * -1.4), 0.5, 1.3, (ang * 180) / Math.PI + 90, pal);
        }
      }
      fill(pen, pal, c.trim);
    });
    // a dancer floating in each side panel
    const dancer = byId('woman');
    for (const [i, [a, b]] of [
      [0, PANELS[0]],
      [2, PANELS[2]],
    ] as const) {
      const cx = (a + b) / 2;
      place(pen, dancer, { x: cx, y: 66, h: 30, face: i === 0 ? 1 : -1, seed: 3 + i * 4, pose: 'cheer', frame: 1 }, o);
    }

    // the middle picture: a lyre-player before a round temple in a pale landscape, or an opening
    const [pa, pb] = PANELS[1];
    const px0 = pa + 9;
    const px1 = pb - 9;
    const py0 = Z.upper + 7;
    const py1 = Z.main - 7;
    if (!windowed) {
      const sky = box(px0, py0, px1 - px0, py1 - py0);
      fill(pen, sky, { role: 'pale', pigment: 'lime-white' });
      fill(pen, sky, { role: 'water', pigment: 'egyptian-blue' }, 0.28);
      const land = path();
      land.moveTo(px0, py1);
      land.lineTo(px0, py1 - 8);
      land.quadraticCurveTo(px0 + 16, py1 - 14, px0 + 30, py1 - 9);
      land.quadraticCurveTo(px0 + 44, py1 - 5, px1, py1 - 10);
      land.lineTo(px1, py1);
      land.closePath();
      fill(pen, land, { role: 'plant', pigment: 'green-earth' }, 0.85);
      // the round temple, its columns and its dome
      const tx = px0 + 14;
      const tb = py1 - 10.5;
      const tem = path();
      box(tx - 7, tb, 14, 1.4, tem);
      for (let k = 0; k < 5; k++) box(tx - 6 + k * 2.9, tb - 9, 0.9, 9, tem);
      box(tx - 7, tb - 10.4, 14, 1.5, tem);
      tem.moveTo(tx - 6.4, tb - 10.4);
      tem.quadraticCurveTo(tx, tb - 18, tx + 6.4, tb - 10.4);
      tem.closePath();
      fill(pen, tem, { role: 'marble', pigment: 'lime-white' });
      detail(pen, tem, 1, 0.2, 0.7);
      // a tree beside it
      const tree = path();
      box(px1 - 13.6, py1 - 20, 1, 12, tree);
      fill(pen, tree, { role: 'wood', pigment: 'umber' });
      const crown = path();
      for (let k = 0; k < 6; k++) oval(px1 - 13 + (r() - 0.5) * 7, py1 - 22 + (r() - 0.5) * 6, 3.4, 2.6, r() * 90, crown);
      fill(pen, crown, { role: 'plant', pigment: 'green-earth' });
      // the singer to the lyre, Apollo or a citharode: the house's master's own art
      place(pen, byId('musician'), { x: (px0 + px1) / 2 + 4, y: py1 - 4, h: 20, face: -1, seed: 5, pose: 'stand' }, o);
    }
    // the picture's frame, whichever it holds
    const pf = path();
    box(px0 - 1.8, py0 - 1.8, px1 - px0 + 3.6, 1.8, pf);
    box(px0 - 1.8, py1, px1 - px0 + 3.6, 1.8, pf);
    box(px0 - 1.8, py0, 1.8, py1 - py0, pf);
    box(px1, py0, 1.8, py1 - py0, pf);
    fill(pen, pf, scheme === 'white' ? { role: 'cloak', pigment: 'pompeii-red' } : { role: 'gold', pigment: 'gold-light' });
    const pfl = path();
    pfl.rect(px0 - 1.8, py0 - 1.8, px1 - px0 + 3.6, py1 - py0 + 3.6);
    pfl.rect(px0, py0, px1 - px0, py1 - py0);
    pen.line(pfl, { w: 0.3, alpha: 0.7 });

    // the candelabra in their fields
    for (const [a, b] of INTERS) candelabrum(pen, (a + b) / 2, Z.upper + 4, Z.main - 1, scheme === 'red' ? { role: 'cloth2', pigment: 'pompeii-yellow' } : scheme === 'gold' ? { role: 'gold', pigment: 'gold-light' } : { role: 'earth', pigment: 'red-ochre' }, c.trim);

    // the frieze over the dado: a dark band with swags of leaves
    const pred = box(0, Z.main, W, Z.pred - Z.main);
    fill(pen, pred, c.band);
    const sw = path();
    for (let x = 0; x < W; x += 10) {
      sw.moveTo(x, Z.main + 0.9);
      sw.quadraticCurveTo(x + 5, Z.pred + 0.4, x + 10, Z.main + 0.9);
      sw.quadraticCurveTo(x + 5, Z.pred - 1.6, x, Z.main + 0.9);
      sw.closePath();
    }
    fill(pen, sw, c.trim, 0.9);

    // the dado: dark, with panels of painted marble and small plants
    const dado = box(0, Z.pred, W, 100 - Z.pred);
    fill(pen, dado, c.dado);
    const marble = path();
    const veins = path();
    for (let x = 4; x < W - 10; x += 25) {
      box(x, Z.pred + 3, 18, 100 - Z.pred - 6, marble);
      for (let k = 0; k < 3; k++) curve([[x + r() * 18, Z.pred + 3], [x + r() * 18, Z.pred + 9], [x + r() * 18, 97]], veins);
    }
    fill(pen, marble, scheme === 'white' ? { role: 'earth', pigment: 'red-ochre' } : { role: 'stone', pigment: 'plaster-shadow' }, 0.45);
    detail(pen, veins, 1.5, 0.22, 0.4);
    const plants = path();
    for (let x = 16.5; x < W; x += 25) {
      for (let k = -2; k <= 2; k++) brush([[x, 97], [x + k * 1.6, 92 - Math.abs(k) * 0.8], [x + k * 2.6, 89.5 + Math.abs(k)]], 0.45, plants);
    }
    fill(pen, plants, c.trim, 0.85);
    const zl = path();
    for (const yy of [Z.upper, Z.main, Z.pred]) {
      zl.moveTo(0, yy);
      zl.lineTo(W, yy);
    }
    pen.line(zl, { w: 0.35, alpha: 0.55 });

    if (windowed) {
      // the middle picture cut away: whatever stands behind the wall shows through its frame
      const ctx = pen.ctx;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fill(box(px0, py0, px1 - px0, py1 - py0));
      ctx.restore();
    }

    if (buried) {
      // fourteen centuries of smoke, damp and earth: a darker vault, losses, the fill heaped up
      fill(pen, box(0, 0, W, 100), { role: 'dark', pigment: 'umber' }, 0.16);
      const soot = path();
      for (let k = 0; k < 9; k++) oval(r() * W, r() * 26, 18 + r() * 26, 7 + r() * 8, 0, soot);
      fill(pen, soot, { role: 'dark', pigment: 'pompeii-black' }, 0.16);
      // damp has stained the plaster in long runs down from the vault
      const stain = path();
      for (let k = 0; k < 7; k++) {
        const x = r() * W;
        const w = 3 + r() * 7;
        stain.moveTo(x, 0);
        stain.quadraticCurveTo(x + w * 0.5, 20 + r() * 20, x + (r() - 0.5) * 4, 34 + r() * 26);
        stain.quadraticCurveTo(x - w * 0.5, 18, x - w, 0);
        stain.closePath();
      }
      fill(pen, stain, { role: 'dark', pigment: 'umber' }, 0.14);
      // the hole in the vault the painters came down through: daylight, roots, the rope
      const hx = 112;
      const hole = path();
      smooth(
        [
          [hx - 9, 0],
          [hx + 9, 0],
          [hx + 8, 3.6],
          [hx + 3, 6.4],
          [hx - 4, 6],
          [hx - 8.5, 3],
        ],
        true,
        hole,
      );
      fill(pen, hole, { role: 'pale', pigment: 'lime-white' });
      pen.glow(hx, 2, 16, pen.colour('pale', 'lime-white'), 0.55);
      const roots = path();
      for (let k = 0; k < 7; k++) {
        const x = hx - 8 + k * 2.6;
        curve([[x, 2.5], [x + (r() - 0.5) * 3, 6 + r() * 3], [x + (r() - 0.5) * 4, 9 + r() * 6]], roots);
      }
      pen.line(roots, { w: 0.3, alpha: 0.8 });
      const rope = brush(
        [
          [hx + 1, 4],
          [hx + 1.6, 30],
          [hx + 0.6, 50],
          [hx + 2.4, 62],
        ],
        1.1,
      );
      fill(pen, rope, { role: 'rope', pigment: 'yellow-ochre' });
      detail(pen, rope, 1.2, 0.2, 0.7);
      // the earth heaped against the wall, up past the dado and into the panels
      const ground = path();
      ground.moveTo(0, 100);
      for (let x = 0; x <= W; x += 6) {
        const yy = 60 + 6 * Math.sin(x * 0.031 + o.seed) + 4 * Math.sin(x * 0.11 + 1.3);
        ground.lineTo(x, yy);
      }
      ground.lineTo(W, 100);
      ground.closePath();
      fill(pen, ground, { role: 'earth', pigment: 'umber' });
      // the fill in layers, darker as it goes down, a few broken stones and tiles in it
      const layer = path();
      for (let k = 0; k < 4; k++) {
        const y0 = 70 + k * 8;
        layer.moveTo(0, y0);
        for (let x = 0; x <= W; x += 10) layer.lineTo(x, y0 + 2 * Math.sin(x * 0.05 + k * 1.7 + o.seed));
        layer.lineTo(W, 100);
        layer.lineTo(0, 100);
        layer.closePath();
      }
      fill(pen, layer, { role: 'dark', pigment: 'pompeii-black' }, 0.09);
      const stones = path();
      for (let k = 0; k < 10; k++) oval(r() * W, 70 + r() * 26, 0.9 + r() * 1.6, 0.6 + r() * 0.8, r() * 180, stones);
      fill(pen, stones, { role: 'earth', pigment: 'red-ochre' }, 0.55);
      const edge = path();
      edge.moveTo(0, 60);
      for (let x = 0; x <= W; x += 6) edge.lineTo(x, 60 + 6 * Math.sin(x * 0.031 + o.seed) + 4 * Math.sin(x * 0.11 + 1.3));
      pen.line(edge, { w: 0.45, alpha: 0.5 });
    }
  },
};

/* ------------------------------------------------------------------ the turning heavens */

const HEAVENS: KitArt = {
  id: 'nero-heavens',
  kind: 'prop',
  h: 10,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about:
    "the ceiling of the Golden House's round dining room, which turned day and night like the heavens (Suetonius, Nero 31): a gilded rim, a ring of ivory panels (four slid open, as they opened to shower flowers on the guests), a blue sky of gold stars and the seven planets round the sun. anchored at its centre, so a story can turn it",
  draw(pen, o) {
    const r = rng(o.seed, 7);
    const cx = 50;
    const cy = 50;
    const rim = circle(cx, cy, 49.6);
    fill(pen, rim, { role: 'gold', pigment: 'gold-dark' });
    const rim2 = circle(cx, cy, 47.4);
    fill(pen, rim2, { role: 'gold', pigment: 'gold-light' });
    // the beads round the rim
    const beads = path();
    for (let k = 0; k < 72; k++) {
      const a = (k / 72) * TAU;
      circle(cx + Math.cos(a) * 48.5, cy + Math.sin(a) * 48.5, 0.55, beads);
    }
    fill(pen, beads, { role: 'gold', pigment: 'gold-light' });
    detail(pen, beads, 1, 0.15, 0.6);
    // the ring of ivory panels, sixteen of them, four slid open on the dark
    const ring = circle(cx, cy, 45.6);
    fill(pen, ring, { role: 'dark', pigment: 'pompeii-black' });
    const n = 16;
    const open = new Set([1, 5, 9, 13]);
    const ivory = path();
    const holes = path();
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * TAU + 0.025;
      const a1 = ((k + 1) / n) * TAU - 0.025;
      const pane = (rr0: number, rr1: number, p: Path2D) => {
        p.moveTo(cx + Math.cos(a0) * rr1, cy + Math.sin(a0) * rr1);
        p.arc(cx, cy, rr1, a0, a1);
        p.lineTo(cx + Math.cos(a1) * rr0, cy + Math.sin(a1) * rr0);
        p.arc(cx, cy, rr0, a1, a0, true);
        p.closePath();
      };
      if (open.has(k)) {
        // the panel slid half aside: a dark slot, with flowers caught on its edge
        pane(31.5, 44.6, holes);
        const am = (a0 + a1) / 2;
        const fl = path();
        for (let j = 0; j < 5; j++) {
          const rr = 33 + r() * 10;
          const aa = am + (r() - 0.5) * 0.3;
          oval(cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr, 0.9, 0.6, r() * 180, fl);
        }
        fill(pen, holes, { role: 'dark', pigment: 'pompeii-black' });
        fill(pen, fl, { role: 'cloak', pigment: 'cinnabar' });
      } else {
        pane(31.5, 44.6, ivory);
      }
    }
    fill(pen, ivory, { role: 'marble', pigment: 'lime-white' });
    // the fretwork carved in each ivory panel
    const fret = path();
    for (let k = 0; k < n; k++) {
      if (open.has(k)) continue;
      const am = ((k + 0.5) / n) * TAU;
      const rr = 38;
      const x = cx + Math.cos(am) * rr;
      const yy = cy + Math.sin(am) * rr;
      circle(x, yy, 3.4, fret);
      circle(x, yy, 1.8, fret);
      for (const s of [-1, 1]) {
        const a2 = am + s * 0.11;
        fret.moveTo(cx + Math.cos(a2) * 32.6, cy + Math.sin(a2) * 32.6);
        fret.lineTo(cx + Math.cos(a2) * 43.4, cy + Math.sin(a2) * 43.4);
      }
    }
    detail(pen, fret, 1, 0.3, 0.75);
    // the sky: blue, sown with gold stars
    const sky = circle(cx, cy, 31);
    fill(pen, sky, { role: 'water', pigment: 'egyptian-blue' });
    const band = path();
    band.arc(cx, cy, 31, 0, TAU);
    band.arc(cx, cy, 29.6, 0, TAU, true);
    fill(pen, band, { role: 'gold', pigment: 'gold-light' });
    const stars = path();
    for (let k = 0; k < 70; k++) {
      const a = r() * TAU;
      const rr = 13 + Math.sqrt(r()) * 15.5;
      const x = cx + Math.cos(a) * rr;
      const yy = cy + Math.sin(a) * rr;
      const s = 0.4 + r() * 0.8;
      poly([[x, yy - s * 2], [x + s * 0.5, yy - s * 0.5], [x + s * 2, yy], [x + s * 0.5, yy + s * 0.5], [x, yy + s * 2], [x - s * 0.5, yy + s * 0.5], [x - s * 2, yy], [x - s * 0.5, yy - s * 0.5]], true, stars);
    }
    fill(pen, stars, { role: 'gold', pigment: 'gold-light' });
    // the seven planets on their circles
    const orbits = path();
    const planets: readonly (readonly [number, string, Role])[] = [
      [15, 'lime-white', 'pale'],
      [18, 'cinnabar', 'cloak'],
      [21, 'gold-light', 'gold'],
      [24, 'red-ochre', 'earth'],
      [26.6, 'lime-white', 'pale'],
    ];
    planets.forEach(([rr, pig, role], k) => {
      orbits.arc(cx, cy, rr, 0, TAU);
      orbits.moveTo(cx + rr, cy);
      const a = k * 1.9 + 0.6;
      fill(pen, circle(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1.3), { role, pigment: pig });
    });
    detail(pen, orbits, 2, 0.15, 0.35);
    // the moon, a crescent
    const moon = path();
    moon.arc(cx - 20, cy + 6, 2.2, 0, TAU);
    moon.arc(cx - 19, cy + 5.4, 1.9, 0, TAU, true);
    fill(pen, moon, { role: 'pale', pigment: 'lime-white' });
    // the sun in the middle, with long and short rays
    const rays = path();
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * TAU;
      const len = k % 2 ? 9.5 : 12.5;
      const w = 0.09;
      poly([[cx + Math.cos(a - w) * 6, cy + Math.sin(a - w) * 6], [cx + Math.cos(a) * len, cy + Math.sin(a) * len], [cx + Math.cos(a + w) * 6, cy + Math.sin(a + w) * 6]], true, rays);
    }
    fill(pen, rays, { role: 'gold', pigment: 'gold-light' });
    const sun = circle(cx, cy, 6.4);
    fill(pen, sun, { role: 'gold', pigment: 'gold-light' });
    fill(pen, circle(cx, cy, 4.6), { role: 'fire', pigment: 'pompeii-yellow' });
    pen.glow(cx, cy, 14, pen.colour('fire', 'flame'), 0.35);
    detail(pen, sun, 1, 0.25, 0.7);
    const edge = path();
    for (const rr of [49.6, 47.4, 45.6, 31.5, 44.6]) {
      edge.moveTo(cx + rr, cy);
      edge.arc(cx, cy, rr, 0, TAU);
    }
    pen.line(edge, { w: 0.35, alpha: 0.6 });
  },
};

/* ------------------------------------------------------------------ the boat built to fall apart */

const BOAT_POSES = { whole: 1, fallen: 1 } as const;

const BOAT: KitArt = {
  id: 'nero-boat',
  kind: 'ship',
  h: 7,
  aspect: 3.2,
  anchor: [0.5, 1],
  poses: BOAT_POSES,
  about:
    "the pleasure boat Nero gave his mother at Baiae in 59 (Tacitus, Annals 14.5): a gilded hull, oars, lamps at the stern, and a cabin roofed with a heavy canopy over her couch; fallen shows the canopy come down on the couch, its posts snapped",
  draw(pen, o) {
    const fallen = o.pose === 'fallen';
    const x0 = 10;
    const x1 = 310;
    // the hull: a long low pleasure ship, its stern curling up into a swan's neck
    const hull = path();
    hull.moveTo(x0 + 26, 96);
    hull.quadraticCurveTo(x0 + 6, 94, x0 + 4, 78);
    hull.quadraticCurveTo(x0 + 2, 60, x0 + 12, 50);
    hull.quadraticCurveTo(x0 + 18, 46, x0 + 20, 52);
    hull.quadraticCurveTo(x0 + 14, 58, x0 + 16, 72);
    hull.lineTo(x1 - 26, 72);
    hull.quadraticCurveTo(x1 - 10, 70, x1 - 2, 62);
    hull.quadraticCurveTo(x1, 80, x1 - 22, 96);
    hull.closePath();
    fill(pen, hull, { role: 'gold', pigment: 'gold-dark' });
    const strake = box(x0 + 18, 74, x1 - x0 - 44, 4);
    fill(pen, strake, { role: 'cloak', pigment: 'cinnabar' });
    const ports = path();
    for (let x = x0 + 40; x < x1 - 40; x += 13) circle(x, 82, 1.1, ports);
    fill(pen, ports, { role: 'dark', pigment: 'pompeii-black' });
    // the oars at rest, angled down into the water
    const oarsP = path();
    for (let x = x0 + 40; x < x1 - 40; x += 13) brush([[x, 82], [x - 9, 100]], 0.9, oarsP);
    fill(pen, oarsP, { role: 'wood', pigment: 'umber' });
    detail(pen, hull, 1.4, 0.3, 0.6);
    // the deck rail
    const rail = path();
    box(x0 + 22, 66, x1 - x0 - 52, 1.2, rail);
    for (let x = x0 + 24; x < x1 - 30; x += 7) box(x, 66, 0.8, 6, rail);
    fill(pen, rail, { role: 'gold', pigment: 'gold-light' });
    // lamps on poles at the stern, lit
    const lampP = path();
    for (const x of [x0 + 30, x1 - 40]) {
      box(x - 0.5, 44, 1, 28, lampP);
      oval(x, 43, 2, 1.2, 0, lampP);
    }
    fill(pen, lampP, { role: 'metal', pigment: 'gold-dark' });
    for (const x of [x0 + 30, x1 - 40]) {
      fill(pen, oval(x, 40.4, 0.9, 2.2), { role: 'fire', pigment: 'flame' });
      pen.glow(x, 41, 9, pen.colour('fire', 'fire'), 0.6);
    }
    // the couch and the cabin's canopy on four posts, aft of the middle
    const cx0 = 92;
    const cx1 = 172;
    const couch = path();
    box(cx0 + 12, 60, cx1 - cx0 - 24, 6, couch);
    box(cx0 + 12, 54, 6, 6, couch);
    box(cx1 - 18, 56, 6, 4, couch);
    fill(pen, couch, { role: 'cloth', pigment: 'tyrian' });
    detail(pen, couch, 1.2, 0.3, 0.6);
    const posts = path();
    if (!fallen) {
      for (const x of [cx0, cx0 + 26, cx1 - 26, cx1]) box(x - 0.9, 34, 1.8, 32, posts);
    } else {
      // the posts snapped under the weight, stumps and a leaning broken one
      for (const x of [cx0, cx0 + 26, cx1 - 26]) box(x - 0.9, 58, 1.8, 8, posts);
      poly([[cx1 - 0.9, 66], [cx1 + 0.9, 66], [cx1 + 9, 49], [cx1 + 7.4, 48]], true, posts);
    }
    fill(pen, posts, { role: 'wood', pigment: 'umber' });
    // the roof: a heavy canopy, lead under its gilded cloth
    const roof = path();
    if (!fallen) {
      roof.moveTo(cx0 - 6, 36);
      roof.quadraticCurveTo((cx0 + cx1) / 2, 24, cx1 + 6, 36);
      roof.lineTo(cx1 + 6, 39);
      roof.lineTo(cx0 - 6, 39);
      roof.closePath();
    } else {
      // down on the couch and the deck, tipped toward the bow
      roof.moveTo(cx0 - 8, 58);
      roof.quadraticCurveTo((cx0 + cx1) / 2 - 6, 50, cx1 + 2, 50);
      roof.lineTo(cx1 + 3, 53.4);
      roof.quadraticCurveTo((cx0 + cx1) / 2 - 6, 54, cx0 - 8, 61.4);
      roof.closePath();
    }
    fill(pen, roof, { role: 'cloth', pigment: 'gold' });
    fill(pen, roof, { role: 'dark', pigment: 'pompeii-black' }, 0.18);
    const fringe = path();
    if (!fallen) for (let x = cx0 - 5; x < cx1 + 6; x += 2.2) box(x, 39, 0.6, 2.6, fringe);
    else for (let x = cx0 - 6; x < cx1 + 2; x += 2.4) box(x, 53.4 + ((cx1 - x) / (cx1 - cx0)) * 7.4, 0.6, 2.2, fringe);
    fill(pen, fringe, { role: 'cloak', pigment: 'cinnabar' });
    detail(pen, roof, 1.2, 0.35, 0.7);
    if (fallen) {
      // splinters
      const spl = path();
      for (let k = 0; k < 7; k++) {
        const x = cx0 + 4 + k * 12;
        brush([[x, 62], [x + 2 - (k % 3), 57 - (k % 2) * 2]], 0.5, spl);
      }
      fill(pen, spl, { role: 'wood', pigment: 'umber' });
    }
    // the steersman's oars at the stern
    const steer = path();
    brush([[x0 + 22, 62], [x0 + 8, 100]], 1.3, steer);
    fill(pen, steer, { role: 'wood', pigment: 'umber' });
  },
};

/* ------------------------------------------------------------------ two kit drawings in his colours */

const worldById = (id: string): KitArt => {
  const a = WORLD.find((x) => x.id === id);
  if (!a) throw new Error(`nero: no ${id}`);
  return a;
};

/** a pen that hands some of a drawing's parts another role and pigment, and draws the rest as asked */
function recolour(pen: Pen, swap: (role: Role) => { readonly role: Role; readonly pigment: string } | null): Pen {
  return {
    ctx: pen.ctx,
    paint: pen.paint,
    u: pen.u,
    part(p, role, o) {
      const s = swap(role);
      pen.part(p, s ? s.role : role, s ? { ...o, pigment: s.pigment } : o);
    },
    line: (p, o) => pen.line(p, o),
    glow: (x, y, r, c, a) => pen.glow(x, y, r, c, a),
    colour: (role, pigment) => pen.colour(role, pigment),
  };
}

// he drove for the Greens, and Pliny saw the Circus sand strewn green to match his dress
// (Natural History 33.90): the kit's racing chariot with its car, plumes and driver in green
const CHARIOT = byId('chariot');
const GREENS: KitArt = {
  ...CHARIOT,
  id: 'nero-greens',
  options: {},
  about: "Nero's racing chariot in the Greens' colour (Pliny, Natural History 33.90): the kit's racing chariot, its car, plumes and driver's tunic green",
  draw(pen, o) {
    CHARIOT.draw(
      recolour(pen, (role) => (role === 'accent' ? { role, pigment: 'malachite' } : null)),
      { ...o, v: { kind: 'racing' } },
    );
  },
};

// Zenodorus's colossus of Nero, over a hundred feet of bronze (Pliny, Natural History 34.45): the
// kit's statue of an emperor with its figure cast in bronze. the statue paints its pedestal first,
// so every marble part after the first is the figure
const STATUE = worldById('statue');
const COLOSSUS: KitArt = {
  ...STATUE,
  id: 'nero-colossus',
  options: {},
  poses: { still: 1 },
  about: "Nero's colossus in the vestibule of the Golden House (Pliny, Natural History 34.45): the kit's statue of an emperor, its figure in bronze on a marble pedestal",
  draw(pen, o) {
    let marble = 0;
    STATUE.draw(
      recolour(pen, (role) => (role === 'marble' && marble++ > 0 ? { role: 'metal', pigment: 'bronze' } : null)),
      { ...o, pose: 'still', frame: 0, frames: 1, v: { kind: 'emperor' } },
    );
  },
};

export const ARTS: readonly KitArt[] = [WALL, HEAVENS, BOAT, GREENS, COLOSSUS];
