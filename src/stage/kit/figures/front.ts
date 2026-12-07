import type { KitArt, Paint, Pen, Role } from '../types';
import { circle, curve, mix, oval, poly, rng, smooth, strip, type P, type Q } from './geom';

/**
 * people seen face on, for the looks that show them so: the gold mosaics of San Vitale (Justinian,
 * Theodora, their court, Bishop Maximian, the guards with the chi-rho on their shields), icons, the
 * Severan tondo, the porphyry Tetrarchs. every other figure in the kit is in profile.
 *
 * one symmetric body drawn part by part, in centimetres from the feet (x to the viewer's right, y
 * down); the figure's own right hand is on the viewer's left. the mosaic manner: tall and still,
 * the robes falling straight, the feet turned out, big eyes. crowd-back is the same body from behind.
 */

type V = Readonly<Record<string, string | number | boolean>>;
type Rnd = () => number;

type Held = 'none' | 'paten' | 'orb' | 'labarum' | 'scroll' | 'chalice' | 'cross' | 'spear' | 'standard' | 'sword' | 'palm' | 'codex';
type HeadGear = 'none' | 'crown' | 'diadem' | 'laurel' | 'radiate' | 'empress' | 'ridge' | 'pannonian' | 'veil' | 'cap';
type Hair = 'short' | 'curls' | 'bald' | 'tonsure' | 'long' | 'bun';
type Dress = 'none' | 'chlamys' | 'loros' | 'toga' | 'paenula' | 'palla' | 'cloak';

interface Front {
  /** height in cm, the head's top */
  readonly tall: number;
  readonly broad: number;
  readonly woman: boolean;
  readonly back: boolean;
  readonly old: boolean;
  readonly hair: Hair;
  readonly hairRole: Role;
  readonly beard: 'none' | 'short' | 'full';
  readonly head: HeadGear;
  readonly headRole: Role;
  readonly nimbus: boolean;
  readonly tunic: Role;
  /** the tunic's hem, cm above the ground */
  readonly hem: number;
  readonly sleeves: 'long' | 'short';
  readonly clavi?: Role;
  readonly hemBand?: Role;
  /** the embroidered panels at the knees of a court tunic */
  readonly segmenta?: Role;
  readonly legs?: Role;
  readonly shoes: Role;
  readonly dress: Dress;
  readonly dressRole: Role;
  readonly tablion?: Role;
  readonly collar?: Role;
  readonly pallium: boolean;
  readonly torque: boolean;
  readonly belt?: Role;
  readonly mail?: Role;
  readonly held: Held;
  readonly heldRole: Role;
  readonly shield?: { readonly role: Role; readonly chi: boolean };
  /** a crowd's people go without the fine lines */
  readonly cheap: boolean;
}

const pick = <T>(r: Rnd, xs: readonly T[]): T => xs[Math.floor(r() * xs.length) % xs.length];

function base(r: Rnd, o: Partial<Front> = {}): Front {
  return {
    tall: 176 * (0.97 + r() * 0.06),
    broad: 0.96 + r() * 0.08,
    woman: false,
    back: false,
    old: false,
    hair: 'short',
    hairRole: 'hair',
    beard: 'none',
    head: 'none',
    headRole: 'gold',
    nimbus: false,
    tunic: 'cloth',
    hem: 7,
    sleeves: 'long',
    shoes: 'dark',
    dress: 'none',
    dressRole: 'cloak',
    pallium: false,
    torque: false,
    held: 'none',
    heldRole: 'gold',
    cheap: false,
    ...o,
  };
}

/* ------------------------------------------------------------------ the arms in each pose */

interface Arm {
  readonly sh: P;
  readonly el: P;
  readonly ha: P;
  /** the hand open and raised, palm out */
  readonly open?: boolean;
}

/** where each hand goes: r is the figure's right (the viewer's left) */
function armsOf(pose: string, F: Front): { r: Arm; l: Arm } {
  const b = F.broad;
  const shR: P = [-19.5 * b, -141];
  const shL: P = [19.5 * b, -141];
  const hang = (sh: P, s: number): Arm => ({ sh, el: [s * 23.5 * b, -114], ha: [s * 22 * b, -88] });
  // held things sit below the collar, where the mosaics show the paten and the chalice
  const chest = (sh: P, s: number, x = 7, y = -112): Arm => ({ sh, el: [s * 23.5 * b, -112], ha: [s * x, y] });
  const waist = (sh: P, s: number, x = 9, y = -102): Arm => ({ sh, el: [s * 23.5 * b, -114], ha: [s * x, y] });
  const staff = (sh: P, s: number, y: number): Arm => ({ sh, el: [s * 27 * b, -116], ha: [s * 25 * b, y] });
  const up = (sh: P, s: number): Arm => ({ sh, el: [s * 35 * b, -134], ha: [s * 31 * b, -163], open: true });
  const h = F.held;
  const long = h === 'labarum' || h === 'spear' || h === 'standard';
  const both = h === 'paten' || h === 'chalice' || h === 'codex' || h === 'scroll';
  if (pose === 'raise') {
    if (F.held === 'none' && !F.shield) return { r: up(shR, -1), l: { ...up(shL, 1) } };
    if (long) return { r: staff(shR, -1, -138), l: chest(shL, 1, 8, -116) };
    return { r: up(shR, -1), l: F.shield ? waist(shL, 1, 14, -104) : chest(shL, 1, 9, -118) };
  }
  if (pose === 'hold') {
    if (long) return { r: staff(shR, -1, -120), l: F.shield ? waist(shL, 1, 14, -104) : chest(shL, 1, 6, -116) };
    if (h === 'sword') return { r: chest(shR, -1, 5, -124), l: waist(shL, 1, 13, -98) };
    if (h === 'orb') return { r: chest(shR, -1, 4, -122), l: chest(shL, 1, 10, -121) };
    if (h === 'cross' || h === 'palm') return { r: chest(shR, -1, 4, -120), l: chest(shL, 1, 8, -112) };
    if (both) return { r: chest(shR, -1), l: chest(shL, 1) };
    return { r: chest(shR, -1, 5, -122), l: chest(shL, 1, 5, -116) };
  }
  // stand, sway: at rest, what is held held low
  if (long) return { r: staff(shR, -1, -100), l: F.shield ? waist(shL, 1, 14, -104) : hang(shL, 1) };
  if (both) return { r: waist(shR, -1), l: waist(shL, 1) };
  if (h === 'orb') return { r: hang(shR, -1), l: waist(shL, 1, 12, -104) };
  if (h === 'sword') return { r: hang(shR, -1), l: waist(shL, 1, 13, -98) };
  if (h === 'cross' || h === 'palm') return { r: waist(shR, -1, 10, -110), l: hang(shL, 1) };
  return { r: hang(shR, -1), l: F.shield ? waist(shL, 1, 14, -104) : hang(shL, 1) };
}

/* ------------------------------------------------------------------ drawing */

interface C {
  readonly pen: Pen;
  readonly F: Front;
  /** one pixel in cm */
  readonly px: number;
  /** the box's top in the figure's cm: a raised spear stops short of it */
  readonly ceil: number;
}

const colourMode = (c: C) => c.pen.paint.mode === 'flat' || c.pen.paint.mode === 'painted';

function line(c: C, p: Path2D, alpha = 0.55, w = 1): void {
  if (c.F.cheap && alpha < 0.8) return;
  c.pen.line(p, { w: Math.max(w, c.px * 0.9), alpha });
}

/** a row of pearls or jewels along points, skipped when they would be smaller than a pixel */
function beads(c: C, pts: readonly P[], r: number, role: Role): void {
  if (r < c.px * 0.7) return;
  const p = new Path2D();
  for (const q of pts) circle(q[0], q[1], r, p);
  c.pen.part(p, role);
}

function nimbus(c: C, y: number): void {
  if (c.pen.paint.mode === 'silhouette') {
    // one colour for everything: a full disc would swallow the head into a ball, so a ring
    const p = new Path2D();
    p.moveTo(21.5, y);
    p.arc(0, y, 21.5, 0, Math.PI * 2, false);
    p.moveTo(18.6, y);
    p.arc(0, y, 18.6, Math.PI * 2, 0, true);
    c.pen.part(p, 'gold');
    return;
  }
  const p = circle(0, y, 21.5);
  c.pen.part(p, 'gold');
  line(c, circle(0, y, 21.5), 0.9, 1.4);
  if (colourMode(c)) line(c, circle(0, y, 19), 0.35, 0.8);
}

function feet(c: C): void {
  const { F } = c;
  for (const s of [-1, 1]) {
    // turned out and pointed, as if on tiptoe: the mosaicists' way with feet
    const p = smooth([
      [s * 3, -7],
      [s * 8.5, -6.4],
      [s * 15, -1.6],
      [s * 16.4, 0.2, 1],
      [s * 9, 0.4],
      [s * 2.4, -1.6],
    ]);
    c.pen.part(p, F.shoes);
  }
}

function legs(c: C): void {
  const { F } = c;
  if (!F.legs || F.hem < 20) return;
  for (const s of [-1, 1]) {
    const p = strip(
      [
        [s * 8.5, -F.hem - 6],
        [s * 8, -F.hem * 0.5],
        [s * 6.5, -6],
      ],
      [13, 10, 8],
    );
    c.pen.part(p, F.legs);
    if (!F.cheap) line(c, p, 0.3, 0.8);
  }
}

/** the tunic: shoulders to hem, a little flared */
function tunicShape(F: Front): Path2D {
  const b = F.broad;
  const hemW = (F.hem > 30 ? 20 : 22) * b * (F.woman ? 1.06 : 1);
  return smooth([
    [-6.5, -149],
    [-19 * b, -145.5],
    [-22 * b, -139],
    [-19.5 * b, -126],
    [-15.5 * b, -104],
    [-17.5 * b, -88],
    [-hemW, -F.hem, 1],
    [0, -F.hem + 1.2],
    [hemW, -F.hem, 1],
    [17.5 * b, -88],
    [15.5 * b, -104],
    [19.5 * b, -126],
    [22 * b, -139],
    [19 * b, -145.5],
    [6.5, -149],
  ]);
}

function tunic(c: C): void {
  const { F, pen } = c;
  const b = F.broad;
  const t = tunicShape(F);
  pen.part(t, F.tunic);
  if (F.mail) {
    // mail to the hips over the tunic, short sleeves of it
    const m = smooth([
      [-7, -149],
      [-19.5 * b, -145],
      [-22.5 * b, -138],
      [-20 * b, -124],
      [-16.5 * b, -104],
      [-19 * b, -F.hem - 8, 1],
      [19 * b, -F.hem - 8, 1],
      [16.5 * b, -104],
      [20 * b, -124],
      [22.5 * b, -138],
      [19.5 * b, -145],
      [7, -149],
    ]);
    pen.part(m, F.mail);
    if (!F.cheap) {
      const rows = new Path2D();
      for (let y = -140; y < -F.hem - 10; y += 5) curve([[-17 * b, y], [0, y + 1.6], [17 * b, y]], rows);
      line(c, rows, 0.28, 0.6);
    }
  }
  if (F.clavi) {
    const cl = new Path2D();
    for (const s of [-1, 1]) poly([[s * 7, -148.4], [s * 10.4, -148], [s * (F.hem > 30 ? 10.6 : 12.4), -F.hem - 0.6], [s * (F.hem > 30 ? 7.4 : 8.6), -F.hem + 0.3]], true, cl);
    pen.part(cl, F.clavi);
  }
  if (F.segmenta && F.hem < 30) {
    const sg = new Path2D();
    for (const s of [-1, 1]) {
      const x = s * 12.5 * b;
      poly([[x - 4.5, -46], [x + 4.5, -46], [x + 4.5, -36], [x - 4.5, -36]], true, sg);
    }
    pen.part(sg, F.segmenta);
  }
  if (F.hemBand) {
    const hw = (F.hem > 30 ? 20 : 22) * b * (F.woman ? 1.06 : 1);
    const band = poly([[-hw, -F.hem], [-hw + 0.6, -F.hem - 5], [hw - 0.6, -F.hem - 5], [hw, -F.hem]]);
    pen.part(band, F.hemBand);
  }
  if (F.belt) pen.part(poly([[-16.2 * b, -106], [16.2 * b, -106], [16 * b, -101.5], [-16 * b, -101.5]]), F.belt);
  // the folds fall straight
  const folds = new Path2D();
  for (const x of [-12, -5.5, 5.5, 12]) curve([[x * b * 0.9, -88], [x * b * 1.05, -50], [x * b * 1.15, -F.hem - 1]], folds);
  line(c, folds, 0.32, 0.9);
}

/** the back of a cloak or mantle, seen at the sides beyond the body */
function cloakBack(c: C): void {
  const { F, pen } = c;
  if (F.dress !== 'chlamys' && F.dress !== 'cloak' && F.dress !== 'palla' && F.dress !== 'loros') return;
  if (F.dress === 'loros') return;
  const b = F.broad;
  const bot = F.dress === 'palla' ? -40 : F.dress === 'cloak' ? -42 : -26;
  const p = smooth([
    [-20 * b, -146],
    [-25.5 * b, -136],
    [-27 * b, -96],
    [-27.5 * b, bot, 1],
    [27.5 * b, bot, 1],
    [27 * b, -96],
    [25.5 * b, -136],
    [20 * b, -146],
  ]);
  pen.part(p, F.dressRole);
  if (colourMode(c)) pen.part(p, 'dark', { alpha: 0.16 });
}

function dress(c: C, a: { r: Arm; l: Arm }): void {
  const { F, pen } = c;
  const b = F.broad;
  if (F.back) {
    // from behind, a cloak or mantle covers the back to its hem
    if (F.dress === 'none' || F.dress === 'loros') return;
    const bot = F.dress === 'palla' ? -40 : F.dress === 'cloak' ? -42 : F.dress === 'toga' ? -24 : F.dress === 'paenula' ? -56 : -26;
    const p = smooth([
      [-7, -150],
      [-21 * b, -146],
      [-25 * b, -132],
      [-26 * b, -90],
      [-26.5 * b, bot, 1],
      [26.5 * b, bot, 1],
      [26 * b, -90],
      [25 * b, -132],
      [21 * b, -146],
      [7, -150],
    ]);
    pen.part(p, F.dressRole);
    const f = new Path2D();
    for (const x of [-14, -5, 5, 14]) curve([[x * 0.6 * b, -140], [x * 0.9 * b, -100], [x * 1.1 * b, bot + 2]], f);
    line(c, f, 0.35);
    return;
  }
  if (F.dress === 'chlamys') {
    // pinned at the right shoulder (the viewer's left): it covers the left side and the front, and
    // the right arm comes out of its opening
    const p = smooth([
      [-17 * b, -143.5],
      [-7, -149.5],
      [8, -149.5],
      [21 * b, -146],
      [26 * b, -136],
      [27 * b, -96],
      [27.5 * b, -27, 1],
      [-7 * b, -25, 1],
      [-9.5 * b, -60],
      [-11 * b, -100],
      [-13.5 * b, -128],
    ]);
    pen.part(p, F.dressRole);
    if (F.tablion) {
      const t = poly([[-9.6 * b, -112], [7 * b, -112], [7.4 * b, -84], [-9.2 * b, -84]]);
      pen.part(t, F.tablion);
      if (!F.cheap) line(c, t, 0.45, 0.8);
    }
    const folds = new Path2D();
    curve([[-15 * b, -140], [-4 * b, -120], [14 * b, -104], [24 * b, -94]], folds);
    curve([[-10 * b, -132], [2 * b, -116], [18 * b, -100]], folds);
    curve([[20 * b, -92], [21 * b, -60], [22 * b, -30]], folds);
    curve([[12 * b, -80], [12 * b, -50], [13 * b, -28]], folds);
    line(c, folds, 0.38);
    // the brooch with its three hanging jewels
    pen.part(circle(-17 * b, -142.5, 3.6), 'gold');
    beads(c, [[-19.4 * b, -137], [-17 * b, -136], [-14.6 * b, -137]], 1.1, 'pale');
    return;
  }
  if (F.dress === 'loros') {
    // the jewelled scarf of the consuls, worn by emperors: a collar, a band straight down the front,
    // its end over the left arm
    const collar = smooth([
      [-7, -150],
      [-20 * b, -146.5],
      [-23 * b, -139],
      [-19 * b, -129],
      [-6, -125],
      [6, -125],
      [19 * b, -129],
      [23 * b, -139],
      [20 * b, -146.5],
      [7, -150],
    ]);
    pen.part(collar, F.dressRole);
    const down = poly([[-5, -126], [5, -126], [5.6, -F.hem - 0.5], [-5.6, -F.hem - 0.5]]);
    pen.part(down, F.dressRole);
    const jewels: P[] = [];
    for (let y = -120; y > -F.hem - 4; y -= 8) jewels.push([0, y]);
    beads(c, jewels, 1.8, 'accent');
    const pearls: P[] = [];
    for (let y = -122; y > -F.hem - 2; y -= 4) pearls.push([-4, y], [4, y]);
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      pearls.push([-20 * b + 40 * b * t, -136 + Math.sin(t * Math.PI) * 8]);
    }
    beads(c, pearls, 0.8, 'pale');
    line(c, collar, 0.5, 0.8);
    return;
  }
  if (F.dress === 'toga') {
    // over the left shoulder (the viewer's right), round under the right arm; the band of folds
    // across the chest, the hanging curve of the sinus
    const p = smooth([
      [5, -149],
      [21 * b, -146],
      [25.5 * b, -134],
      [26.5 * b, -96],
      [26 * b, -48],
      [22 * b, -22, 1],
      [6 * b, -30],
      [-10 * b, -40],
      [-21 * b, -58],
      [-21 * b, -90, 1],
      [-12 * b, -108],
      [-3, -128],
    ]);
    pen.part(p, F.dressRole);
    const band = smooth([[-21 * b, -92], [-6 * b, -112], [6, -140], [11 * b, -147], [16 * b, -144], [4 * b, -122], [-10 * b, -100], [-19 * b, -84]]);
    pen.part(band, F.dressRole);
    const f = new Path2D();
    curve([[-19 * b, -88], [-4 * b, -110], [9 * b, -142]], f);
    curve([[-17 * b, -80], [0, -102], [14 * b, -128], [20 * b, -142]], f);
    curve([[-18 * b, -64], [-2 * b, -60], [14 * b, -54], [24 * b, -40]], f);
    curve([[-12 * b, -48], [6 * b, -40], [21 * b, -28]], f);
    curve([[20 * b, -120], [21 * b, -80], [22 * b, -40]], f);
    line(c, f, 0.42);
    line(c, band, 0.5, 0.8);
    return;
  }
  if (F.dress === 'paenula') {
    // the bell of a chasuble from the neck to below the knees, lifted at the front by the arms
    const lift = a.r.ha[1] < -100 && a.l.ha[1] < -100 ? 8 : 0;
    const p = smooth([
      [-7, -150],
      [-20 * b, -146],
      [-27 * b, -132],
      [-30 * b, -100],
      [-30 * b, -60, 1],
      [-14 * b, -54 + lift],
      [0, -52 + lift * 1.4],
      [14 * b, -54 + lift],
      [30 * b, -60, 1],
      [30 * b, -100],
      [27 * b, -132],
      [20 * b, -146],
      [7, -150],
    ]);
    pen.part(p, F.dressRole);
    const f = new Path2D();
    for (const x of [-20, -9, 9, 20]) curve([[x * 0.55 * b, -136], [x * 0.85 * b, -100], [x * b, -58 + (Math.abs(x) < 10 ? lift : 0)]], f);
    line(c, f, 0.4);
    return;
  }
  if (F.dress === 'palla') {
    // a mantle over the shoulders, its ends falling down the front
    for (const s of [-1, 1]) {
      const p = smooth([
        [s * 6, -151],
        [s * 20 * b, -146],
        [s * 25 * b, -134],
        [s * 26.5 * b, -96],
        [s * 25 * b, -46, 1],
        [s * 13 * b, -52, 1],
        [s * 12 * b, -100],
        [s * 8.5, -138],
      ]);
      pen.part(p, F.dressRole);
      line(c, curve([[s * 16 * b, -132], [s * 19 * b, -96], [s * 19 * b, -54]]), 0.38);
    }
    return;
  }
  if (F.dress === 'cloak') {
    // a soldier's cloak pinned at the right shoulder, thrown back off the right arm
    const p = smooth([
      [-17 * b, -144],
      [-6, -149.5],
      [8, -149.5],
      [21 * b, -146],
      [26 * b, -134],
      [27 * b, -100],
      [26.5 * b, -48, 1],
      [19 * b, -54],
      [17 * b, -100],
      [6 * b, -124],
      [-10 * b, -134],
    ]);
    pen.part(p, F.dressRole);
    line(c, curve([[-12 * b, -137], [6 * b, -128], [19 * b, -112], [22 * b, -60]]), 0.4);
    pen.part(circle(-16.5 * b, -142.5, 3), 'gold');
  }
}

/** the loros's end, carried over the left forearm and hanging down */
function lorosEnd(c: C, A: Arm): void {
  const { F, pen } = c;
  const top = mix(A.el, A.ha, 0.45);
  const p = smooth([
    [top[0] - 5, top[1] - 3],
    [top[0] + 5.5, top[1] - 4],
    [top[0] + 7, top[1] + 10],
    [top[0] + 7.6, -54, 1],
    [top[0] - 3.4, -54, 1],
    [top[0] - 4.4, top[1] + 10],
  ]);
  pen.part(p, F.dressRole);
  const j: P[] = [];
  for (let y = top[1] + 6; y < -58; y += 8) j.push([top[0] + 1.6, y]);
  beads(c, j, 1.5, 'accent');
  const fr = new Path2D();
  for (let i = 0; i < 5; i++) strip([[top[0] - 2.4 + i * 2.4, -54], [top[0] - 2.4 + i * 2.4, -50.5]], [1, 0.6], fr);
  pen.part(fr, F.dressRole);
  line(c, p, 0.5, 0.8);
}

function overlays(c: C): void {
  const { F, pen } = c;
  const b = F.broad;
  if (F.back) return;
  if (F.collar) {
    // the empress's jewelled collar over her shoulders
    const p = smooth([
      [-7, -151],
      [-21 * b, -146],
      [-24.5 * b, -136],
      [-18 * b, -125],
      [0, -121],
      [18 * b, -125],
      [24.5 * b, -136],
      [21 * b, -146],
      [7, -151],
    ]);
    pen.part(p, F.collar);
    const j: P[] = [];
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      j.push([-19 * b + 38 * b * t, -131 + Math.sin(t * Math.PI) * 6.5]);
    }
    beads(c, j, 1.5, 'accent');
    const pearls: P[] = [];
    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      pearls.push([-22 * b + 44 * b * t, -126.5 + Math.sin(t * Math.PI) * 5.6]);
    }
    beads(c, pearls, 0.85, 'pale');
    line(c, p, 0.5, 0.8);
  }
  if (F.pallium) {
    // the bishop's woollen band: round the shoulders and down the front, with its crosses
    const ring = smooth([
      [-8, -150],
      [-21 * b, -144],
      [-14 * b, -127],
      [-3, -120],
      [3, -120],
      [14 * b, -127],
      [21 * b, -144],
      [8, -150],
      [13 * b, -142],
      [3, -126],
      [-3, -126],
      [-13 * b, -142],
    ]);
    pen.part(ring, 'pale');
    const down = poly([[-3.4, -124], [3.4, -124], [3.6, -58], [-3.6, -58]]);
    pen.part(down, 'pale');
    const x = new Path2D();
    for (const [cx, cy] of [
      [0, -112],
      [0, -78],
    ] as const) {
      poly([[cx - 0.8, cy - 3.6], [cx + 0.8, cy - 3.6], [cx + 0.8, cy - 0.8], [cx + 3, cy - 0.8], [cx + 3, cy + 0.8], [cx + 0.8, cy + 0.8], [cx + 0.8, cy + 3.6], [cx - 0.8, cy + 3.6], [cx - 0.8, cy + 0.8], [cx - 3, cy + 0.8], [cx - 3, cy - 0.8], [cx - 0.8, cy - 0.8]], true, x);
    }
    pen.part(x, 'dark');
  }
  if (F.torque) {
    // the gold collar of the guard (a torc), with its round pendant
    const t = strip(
      [
        [-8, -147],
        [-4, -144],
        [4, -144],
        [8, -147],
      ],
      [2.2, 2.2, 2.2, 2.2],
    );
    pen.part(t, 'gold');
    pen.part(circle(0, -142.2, 1.9), 'gold');
  }
}

function arm(c: C, A: Arm, s: -1 | 1, role: Role): void {
  const { F, pen } = c;
  const short = F.sleeves === 'short';
  const p = strip([A.sh, A.el, A.ha], short ? [11, 8, 6] : [11, 9, 7.4]);
  pen.part(p, role);
  if (short) {
    // a short sleeve to the elbow, the forearm bare
    const fore = strip([mix(A.sh, A.el, 0.85), A.el, A.ha], [7.4, 7, 5.6]);
    pen.part(fore, 'skin');
    pen.part(strip([A.sh, mix(A.sh, A.el, 0.85)], [11.6, 9.6]), role);
  } else if (F.segmenta || F.hemBand) {
    // an embroidered cuff on a court sleeve
    pen.part(strip([mix(A.el, A.ha, 0.8), mix(A.el, A.ha, 0.94)], [7.8, 7.8]), F.segmenta ?? F.hemBand ?? role);
  }
  if (!F.cheap) line(c, p, 0.3, 0.8);
  hand(c, A, s);
}

function hand(c: C, A: Arm, s: -1 | 1): void {
  const { pen } = c;
  const [x, y] = A.ha;
  if (A.open) {
    // raised palm out, the fingers together, the thumb out
    const p = smooth([
      [x - 3.6, y + 2.6],
      [x - 3.8, y - 4],
      [x - 2.4, y - 8.6],
      [x + 0.4, y - 9.4],
      [x + 2.6, y - 8],
      [x + 3.2, y - 3],
      [x + 3.4 * -s + 0.5, y + 1],
      [x + 3.2, y + 3.4],
    ]);
    pen.part(p, 'skin');
    pen.part(strip([[x - s * 2.6, y + 1], [x - s * 5.6, y - 2.6]], [2.6, 2]), 'skin');
    return;
  }
  pen.part(oval(x, y + 1, 3.4, 4.2), 'skin');
}

function held(c: C, a: { r: Arm; l: Arm }, pose: string): void {
  const { F, pen } = c;
  const h = F.held;
  const mid = mix(a.r.ha, a.l.ha, 0.5);
  if (h === 'paten') {
    // the gold dish of the mass, held in both hands
    const y = mid[1] - 4;
    const p = oval(mid[0], y, 13, 5.4);
    pen.part(p, F.heldRole);
    line(c, oval(mid[0], y - 0.6, 9.5, 3.6), 0.6, 0.8);
    const g: P[] = [];
    for (let i = 0; i < 10; i++) {
      const t = (i / 10) * Math.PI * 2;
      g.push([mid[0] + Math.cos(t) * 11.4, y + Math.sin(t) * 4.6]);
    }
    beads(c, g, 0.9, 'accent');
  } else if (h === 'chalice') {
    // a big jewelled cup, its bowl above her hands, the foot between them
    const [x, y] = [mid[0], mid[1] - 3];
    const p = smooth([[x - 8.4, y - 17], [x + 8.4, y - 17], [x + 7.4, y - 9], [x + 2, y - 4.4], [x + 1.6, y + 1.6], [x + 6, y + 5.6, 1], [x - 6, y + 5.6, 1], [x - 1.6, y + 1.6], [x - 2, y - 4.4], [x - 7.4, y - 9]]);
    pen.part(p, F.heldRole);
    line(c, curve([[x - 8, y - 15.6], [x, y - 14.4], [x + 8, y - 15.6]]), 0.6, 0.7);
    beads(c, [[x - 4.4, y - 11.4], [x, y - 10.6], [x + 4.4, y - 11.4], [x, y + 3.6]], 1.3, 'accent');
    beads(c, [[x - 6.6, y - 15], [x - 2.2, y - 14.4], [x + 2.2, y - 14.4], [x + 6.6, y - 15]], 0.8, 'pale');
  } else if (h === 'codex') {
    const [x, y] = [mid[0], mid[1] - 6];
    const p = poly([[x - 8, y - 11], [x + 8, y - 11], [x + 8, y + 9], [x - 8, y + 9]]);
    pen.part(p, F.heldRole);
    pen.part(poly([[x - 1.2, y - 7], [x + 1.2, y - 7], [x + 1.2, y - 1.8], [x + 4.4, y - 1.8], [x + 4.4, y + 0.6], [x + 1.2, y + 0.6], [x + 1.2, y + 5.4], [x - 1.2, y + 5.4], [x - 1.2, y + 0.6], [x - 4.4, y + 0.6], [x - 4.4, y - 1.8], [x - 1.2, y - 1.8]]), 'accent');
    beads(c, [[x - 6, y - 9], [x + 6, y - 9], [x - 6, y + 7], [x + 6, y + 7]], 1, 'pale');
  } else if (h === 'scroll') {
    const [x, y] = [mid[0], mid[1] - 2];
    const p = strip([[x - 10, y], [x + 10, y]], [5.6, 5.6], undefined, false);
    pen.part(p, 'pale');
    pen.part(oval(x + 10, y, 1.4, 2.8), 'leather');
    line(c, p, 0.5, 0.7);
  } else if (h === 'orb') {
    const [x, y] = a.l.ha;
    const cy = y - 8;
    pen.part(circle(x, cy, 6.2), F.heldRole);
    line(c, curve([[x - 6, cy], [x, cy + 1.6], [x + 6, cy]]), 0.5, 0.7);
    pen.part(strip([[x, cy - 6], [x, cy - 13.5]], [1.6, 1.6]), F.heldRole);
    pen.part(strip([[x - 2.8, cy - 11], [x + 2.8, cy - 11]], [1.6, 1.6]), F.heldRole);
  } else if (h === 'cross') {
    // a jewelled processional cross held up before him
    const [x, y] = a.r.ha;
    const top = y - (pose === 'raise' ? 52 : 40);
    const shaft = strip([[x, y + 16], [x, top]], [2.6, 2.6]);
    pen.part(shaft, F.heldRole);
    // the cross's arms flare at their ends, a jewel at each and one at the crossing
    const arms = new Path2D();
    const cy = top + 9;
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ] as const) {
      const len = dy > 0 ? 9 : 9;
      const ex = x + dx * len;
      const ey = cy + dy * len;
      const nx = dy;
      const ny = dx;
      poly([[x + nx * 1.8, cy + ny * 1.8], [ex + nx * 3.4, ey + ny * 3.4], [ex - nx * 3.4, ey - ny * 3.4], [x - nx * 1.8, cy - ny * 1.8]], true, arms);
    }
    pen.part(arms, F.heldRole);
    beads(c, [[x, cy], [x - 7.6, cy], [x + 7.6, cy], [x, cy - 7.6], [x, cy + 7.6]], 1.3, 'accent');
  } else if (h === 'palm') {
    const [x, y] = a.r.ha;
    const stem: P[] = [[x, y + 6], [x - 1, y - 18], [x - 3, y - 40]];
    pen.part(strip(stem, [1.4, 1.2, 0.8]), 'plant');
    const fr = new Path2D();
    for (let i = 0; i < 9; i++) {
      const t = 0.3 + i * 0.075;
      const q = mix(stem[1], stem[2], (t - 0.3) / 0.7);
      for (const s of [-1, 1]) strip([q, [q[0] + s * (9 - i * 0.6), q[1] + 4]], [2, 0.6], fr);
    }
    pen.part(fr, 'plant');
  } else if (h === 'sword') {
    // a sword at the left hip, the eagle-headed hilt in the hand (as the Tetrarchs hold theirs)
    const [x, y] = a.l.ha;
    const sc = strip([[x + 1, y + 4], [x + 4, y + 52]], [4.4, 3.8]);
    pen.part(sc, 'leather');
    pen.part(strip([[x - 5, y + 2.6], [x + 6, y + 3.6]], [2.2, 2.2]), 'gold');
    pen.part(circle(x + 0.4, y - 2.8, 2.6), 'gold');
  }
}

/** what is held on a long staff, drawn before the hand that grips it */
function staffs(c: C, a: { r: Arm; l: Arm }): void {
  const { F, pen } = c;
  const h = F.held;
  if (h !== 'labarum' && h !== 'spear' && h !== 'standard') return;
  const [x, y] = a.r.ha;
  const lift = y + 100;
  const top = Math.max(-214 + lift * 0.6, c.ceil + (h === 'spear' ? 15 : 9));
  pen.part(strip([[x, -4 + lift * 0.6], [x, top]], [2.4, 2]), 'wood');
  if (h === 'spear') {
    pen.part(poly([[x - 2.4, top + 1], [x, top - 13], [x + 2.4, top + 1]]), 'metal');
    return;
  }
  if (h === 'standard') {
    pen.part(strip([[x - 10, top + 4], [x + 10, top + 4]], [1.6, 1.6]), 'gold');
    const flag = poly([[x - 9, top + 4], [x + 9, top + 4], [x + 9, top + 24], [x, top + 21], [x - 9, top + 24]]);
    pen.part(flag, 'accent');
    pen.part(circle(x, top - 2, 3.6), 'gold');
    return;
  }
  // the labarum: Christ's monogram in a wreath on top, the banner under the crossbar
  const wy = top + 1;
  pen.part(circle(x, wy, 6.6), 'gold');
  if (colourMode(c) || pen.paint.mode === 'line') pen.part(circle(x, wy, 4.6), 'accent');
  chiRho(c, x, wy, 4, 'gold');
  pen.part(strip([[x - 11, wy + 9], [x + 11, wy + 9]], [1.8, 1.8]), 'gold');
  const flag = poly([[x - 10, wy + 9], [x + 10, wy + 9], [x + 10, wy + 31], [x - 10, wy + 31]]);
  pen.part(flag, 'cloak');
  beads(c, [[x - 5, wy + 17], [x + 5, wy + 17], [x, wy + 25]], 1.8, 'gold');
  const fringe = new Path2D();
  for (let i = 0; i < 7; i++) strip([[x - 9 + i * 3, wy + 31], [x - 9 + i * 3, wy + 34]], [1, 0.6], fringe);
  pen.part(fringe, 'gold');
}

/** Christ's monogram: the letters chi and rho, one over the other */
function chiRho(c: C, x: number, y: number, r: number, role: Role): void {
  const w = Math.max(r * 0.24, c.px * 1.1);
  // the rho: its stem through the crossing of the chi, its bowl on the right at the top
  const bowl: P[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = -Math.PI / 2 + (i / 10) * Math.PI;
    bowl.push([x + Math.cos(t) * r * 0.36, y - r * 0.64 + Math.sin(t) * r * 0.36]);
  }
  const strokes: P[][] = [
    [
      [x - r * 0.72, y - r * 0.6],
      [x + r * 0.72, y + r * 0.6],
    ],
    [
      [x + r * 0.72, y - r * 0.6],
      [x - r * 0.72, y + r * 0.6],
    ],
    [
      [x, y - r],
      [x, y + r],
    ],
    bowl,
  ];
  if (c.pen.paint.mode === 'silhouette') {
    // all one colour: scratched in, as a black-figure painter would
    const p = new Path2D();
    for (const s of strokes) curve(s, p);
    c.pen.line(p, { w: Math.max(w * 0.7, c.px * 1.2), alpha: 1 });
    return;
  }
  const p = new Path2D();
  for (const s of strokes) strip(s, s.map(() => w), p);
  c.pen.part(p, role);
  if (r * 0.1 > c.px) c.pen.line(p, { w: Math.max(r * 0.05, c.px * 0.8), alpha: 0.45 });
}

function shield(c: C): void {
  const { F, pen } = c;
  if (!F.shield) return;
  // the great oval shield held at the left side, covering him from chest to knee
  const x = 16 * F.broad;
  const y = -86;
  const p = oval(x, y, 23, 40);
  pen.part(p, F.shield.role);
  line(c, oval(x, y, 21, 38), 0.6, 1);
  // San Vitale's guards carry the monogram across the whole face of the shield, a jewel where
  // its strokes cross; a plain shield keeps its boss
  if (F.shield.chi) {
    chiRho(c, x, y - 2, 19, 'gold');
    if (pen.paint.mode !== 'silhouette') pen.part(circle(x, y - 2, 2.6), 'pale');
  } else pen.part(circle(x, y, 5), 'metal');
  if (!F.cheap) {
    const j: P[] = [];
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2;
      j.push([x + Math.cos(t) * 21, y + Math.sin(t) * 38]);
    }
    beads(c, j, 1, 'pale');
  }
}

function head(c: C, tilt: number): void {
  const { F, pen } = c;
  const hy = -162;
  const k = F.woman ? 0.94 : 1;
  const hx = tilt;
  // the neck, then hair that falls behind the face
  // long hair falls behind the face at the sides only, never under the chin (it read as a beard)
  if (F.hair === 'long' && F.head !== 'veil' && !F.back) {
    for (const sd of [-1, 1]) pen.part(smooth([[hx + sd * 7, -170], [hx + sd * 11.2, -164], [hx + sd * 11.6, -150], [hx + sd * 10.4, -141], [hx + sd * 6.4, -143], [hx + sd * 6.6, -158]]), F.hairRole);
  }
  pen.part(strip([[hx * 0.5, -144], [hx * 0.8, -153]], [10 * k, 9 * k]), 'skin');
  if (F.head === 'veil') {
    const v = smooth([[hx, -177], [hx - 11.5, -170], [hx - 13, -152], [hx - 17, -140], [hx - 8, -142], [hx + 8, -142], [hx + 17, -140], [hx + 13, -152], [hx + 11.5, -170]]);
    pen.part(v, F.dressRole === 'gold' ? 'cloth2' : F.dressRole);
  }
  if (F.back) {
    // the back of the head: hair over it all, the ears
    pen.part(oval(hx - 8.6 * k, hy + 1, 1.8, 3), 'skin');
    pen.part(oval(hx + 8.6 * k, hy + 1, 1.8, 3), 'skin');
    if (F.head === 'veil') return;
    const cap = F.hair === 'bald' || F.hair === 'tonsure' ? oval(hx, hy - 2, 8.4 * k, 10.6) : smooth([[hx - 8.8 * k, hy + 6], [hx - 9.4 * k, hy - 6], [hx - 5, hy - 12.6], [hx, hy - 13.4], [hx + 5, hy - 12.6], [hx + 9.4 * k, hy - 6], [hx + 8.8 * k, hy + 6], [hx, hy + 9.4]]);
    pen.part(cap, F.hair === 'bald' || F.hair === 'tonsure' ? 'skin' : F.hairRole);
    if (F.hair === 'tonsure') pen.part(smooth([[hx - 8.8, hy + 4], [hx - 9, hy - 3], [hx, hy - 1.6], [hx + 9, hy - 3], [hx + 8.8, hy + 4], [hx, hy + 9]]), F.hairRole);
    if (F.hair === 'bun') pen.part(circle(hx, hy - 4, 4.6), F.hairRole);
    if (F.hair === 'long') pen.part(smooth([[hx - 8, hy], [hx - 9, hy + 14], [hx, hy + 18], [hx + 9, hy + 14], [hx + 8, hy]]), F.hairRole);
    headGear(c, hx, hy);
    return;
  }
  pen.part(oval(hx - 8.4 * k, hy + 1, 1.8, 3), 'skin');
  pen.part(oval(hx + 8.4 * k, hy + 1, 1.8, 3), 'skin');
  const face = smooth([[hx, hy - 11], [hx + 7.8 * k, hy - 7], [hx + 8.2 * k, hy + 1], [hx + 6.2 * k, hy + 7.4], [hx, hy + 10.6], [hx - 6.2 * k, hy + 7.4], [hx - 8.2 * k, hy + 1], [hx - 7.8 * k, hy - 7]]);
  pen.part(face, 'skin');
  hairCap(c, hx, hy, k);
  if (F.beard !== 'none') {
    const d = F.beard === 'full' ? 4.6 : 2.4;
    const p = smooth([[hx - 8 * k, hy - 1], [hx - 7.4 * k, hy + 6], [hx - 3, hy + 10.6 + d], [hx + 3, hy + 10.6 + d], [hx + 7.4 * k, hy + 6], [hx + 8 * k, hy - 1], [hx + 6 * k, hy + 4], [hx + 2.6, hy + 5.6], [hx - 2.6, hy + 5.6], [hx - 6 * k, hy + 4]]);
    pen.part(p, F.old ? 'pale' : F.hairRole);
  }
  // the big, steady eyes of the mosaics; brows; the long nose; a small mouth
  const eyes = new Path2D();
  oval(hx - 3.5 * k, hy - 0.6, 2.2, 1.15, 0, eyes);
  oval(hx + 3.5 * k, hy - 0.6, 2.2, 1.15, 0, eyes);
  pen.part(eyes, 'dark');
  if (pen.paint.mode !== 'silhouette') {
    const iris = new Path2D();
    circle(hx - 3.3 * k, hy - 0.6, 0.85, iris);
    circle(hx + 3.7 * k, hy - 0.6, 0.85, iris);
    if (colourMode(c)) pen.part(iris, 'pale', { alpha: 0.55 });
    const f = new Path2D();
    curve([[hx - 6 * k, hy - 3.4], [hx - 3.6 * k, hy - 4.6], [hx - 1.2, hy - 3.6]], f);
    curve([[hx + 1.2, hy - 3.6], [hx + 3.6 * k, hy - 4.6], [hx + 6 * k, hy - 3.4]], f);
    curve([[hx - 0.6, hy - 3.2], [hx - 0.4, hy + 3.6], [hx + 1.2, hy + 4.2]], f);
    curve([[hx - 2.2, hy + 6.6], [hx, hy + 6.9], [hx + 2.2, hy + 6.6]], f);
    line(c, f, 0.7, 0.75);
  }
  headGear(c, hx, hy);
}

function hairCap(c: C, hx: number, hy: number, k: number): void {
  const { F, pen } = c;
  if (F.head === 'veil' || F.head === 'ridge' || F.head === 'pannonian' || F.head === 'cap') {
    if (F.head === 'veil') pen.part(smooth([[hx - 7.8 * k, hy - 5], [hx - 5, hy - 10], [hx, hy - 11.4], [hx + 5, hy - 10], [hx + 7.8 * k, hy - 5], [hx, hy - 7.4]]), F.hairRole);
    return;
  }
  if (F.hair === 'bald') {
    pen.part(smooth([[hx - 8.4 * k, hy + 2], [hx - 8.6 * k, hy - 5], [hx - 7, hy - 3], [hx - 7.4, hy + 3]]), F.old ? 'pale' : F.hairRole);
    pen.part(smooth([[hx + 8.4 * k, hy + 2], [hx + 8.6 * k, hy - 5], [hx + 7, hy - 3], [hx + 7.4, hy + 3]]), F.old ? 'pale' : F.hairRole);
    return;
  }
  if (F.hair === 'tonsure') {
    // a monk's crown of hair round a shaven top, a fringe low on the brow
    pen.part(smooth([[hx - 8.6 * k, hy + 1], [hx - 9 * k, hy - 7], [hx - 5, hy - 11.6], [hx, hy - 9.6], [hx + 5, hy - 11.6], [hx + 9 * k, hy - 7], [hx + 8.6 * k, hy + 1], [hx + 7, hy - 4.6], [hx, hy - 6.6], [hx - 7, hy - 4.6]]), F.old ? 'pale' : F.hairRole);
    return;
  }
  const curls = F.hair === 'curls';
  const top: Q[] = [
    [hx - 8.6 * k, hy + 2],
    [hx - 9.4 * k, hy - 6],
    [hx - 6.4, hy - 11.8],
    [hx, hy - 13.4],
    [hx + 6.4, hy - 11.8],
    [hx + 9.4 * k, hy - 6],
    [hx + 8.6 * k, hy + 2],
    [hx + 7.4 * k, hy - 4.4],
    [hx + 3, hy - 6.6],
    [hx, hy - 6.2],
    [hx - 3, hy - 6.6],
    [hx - 7.4 * k, hy - 4.4],
  ];
  pen.part(smooth(top), F.old ? 'pale' : F.hairRole);
  if (curls) beads(c, [[hx - 6, hy - 7.4], [hx - 2, hy - 7.8], [hx + 2, hy - 7.8], [hx + 6, hy - 7.4]], 1.6, F.hairRole);
  if (F.hair === 'bun') pen.part(circle(hx, hy - 13.6, 4.2), F.hairRole);
}

function headGear(c: C, hx: number, hy: number): void {
  const { F, pen } = c;
  const g = F.head;
  if (g === 'crown' || g === 'empress') {
    // the stemma: a jewelled band, plates rising from it, strings of pearls hanging at the temples
    const tall = g === 'empress' ? 9 : 4.6;
    const band = poly([[hx - 9.4, hy - 6], [hx + 9.4, hy - 6], [hx + 9.8, hy - 11.4 - tall], [hx + 5, hy - 13 - tall], [hx, hy - 15 - tall], [hx - 5, hy - 13 - tall], [hx - 9.8, hy - 11.4 - tall]]);
    pen.part(band, F.headRole);
    if (!F.back) {
      beads(c, [[hx - 6, hy - 9], [hx - 2, hy - 9], [hx + 2, hy - 9], [hx + 6, hy - 9]], 1.2, 'accent');
      beads(c, [[hx - 7.6, hy - 12.4 - tall * 0.6], [hx, hy - 13.4 - tall * 0.6], [hx + 7.6, hy - 12.4 - tall * 0.6]], 1.1, 'pale');
    }
    const drop = g === 'empress' ? 22 : 13;
    const strings: P[] = [];
    for (let i = 0; i < Math.round(drop / 2.6); i++) strings.push([hx - 10.4, hy - 5 + i * 2.6], [hx + 10.4, hy - 5 + i * 2.6]);
    beads(c, strings, 1, 'pale');
    if (g === 'crown') pen.part(poly([[hx - 0.8, hy - 25.6], [hx + 0.8, hy - 25.6], [hx + 0.8, hy - 23.2], [hx + 2.6, hy - 23.2], [hx + 2.6, hy - 21.8], [hx + 0.8, hy - 21.8], [hx + 0.8, hy - 19], [hx - 0.8, hy - 19], [hx - 0.8, hy - 21.8], [hx - 2.6, hy - 21.8], [hx - 2.6, hy - 23.2], [hx - 0.8, hy - 23.2]]), F.headRole);
    return;
  }
  if (g === 'diadem') {
    pen.part(strip([[hx - 9.2, hy - 6.4], [hx, hy - 9.4], [hx + 9.2, hy - 6.4]], [3, 3, 3]), F.headRole);
    beads(c, [[hx - 6.6, hy - 8], [hx - 2.2, hy - 9.1], [hx + 2.2, hy - 9.1], [hx + 6.6, hy - 8]], 1.1, 'pale');
    return;
  }
  if (g === 'laurel') {
    const p = new Path2D();
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const x = hx - 9.6 + t * 19.2;
      const y = hy - 6.4 - Math.sin(t * Math.PI) * 4.6;
      oval(x, y - 1.6, 1.4, 3, (t - 0.5) * 70 + (i % 2 ? 26 : -26), p);
    }
    pen.part(p, F.headRole === 'gold' ? 'gold' : 'plant');
    return;
  }
  if (g === 'radiate') {
    const p = new Path2D();
    strip([[hx - 9.2, hy - 6.4], [hx, hy - 9.4], [hx + 9.2, hy - 6.4]], [2.4, 2.4, 2.4], p);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i + 0.5) * (Math.PI / 7);
      const bx = hx + Math.cos(a) * 9.6;
      const by = hy - 3 + Math.sin(a) * 8.6;
      poly([[bx - 1.4, by + 0.6], [hx + Math.cos(a) * 15, hy - 3 + Math.sin(a) * 14.4], [bx + 1.4, by + 0.6]], true, p);
    }
    pen.part(p, F.headRole);
    return;
  }
  if (g === 'ridge') {
    // the late helmet: two halves joined by a ridge, cheek pieces, a neck guard
    const p = smooth([[hx - 10, hy + 0], [hx - 10.4, hy - 8], [hx - 6, hy - 13.6], [hx, hy - 15], [hx + 6, hy - 13.6], [hx + 10.4, hy - 8], [hx + 10, hy + 0], [hx + 7.6, hy - 4], [hx, hy - 5.4], [hx - 7.6, hy - 4]]);
    pen.part(p, F.headRole);
    pen.part(strip([[hx, hy - 15.4], [hx, hy - 5.6]], [2.2, 1.6]), 'gold');
    for (const s of [-1, 1]) pen.part(smooth([[hx + s * 7.6, hy - 3], [hx + s * 10, hy - 1], [hx + s * 9, hy + 8], [hx + s * 6, hy + 6.6]]), F.headRole);
    return;
  }
  if (g === 'pannonian') {
    // the Tetrarchs' flat-topped felt cap
    pen.part(poly([[hx - 9.6, hy - 5], [hx - 9.4, hy - 15], [hx + 9.4, hy - 15], [hx + 9.6, hy - 5]]), F.headRole);
    line(c, poly([[hx - 9.4, hy - 8], [hx + 9.4, hy - 8]], false), 0.5, 0.7);
    return;
  }
  if (g === 'cap') {
    pen.part(smooth([[hx - 9.2, hy - 4], [hx - 8, hy - 11], [hx, hy - 14.4], [hx + 8, hy - 11], [hx + 9.2, hy - 4]]), F.headRole);
  }
}

/** one frontal figure, in a box anchored at its feet */
function drawFront(pen: Pen, F: Front, pose: string, phase: number, h: number, aspect: number): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(0.5 * aspect * 100, 100);
  const k = 1 / h;
  ctx.scale(k, k);
  const s = F.tall / 176;
  // a slow sway: the body leans from the feet and breathes; the head keeps nearly level
  const sway = pose === 'sway' ? Math.sin(phase * Math.PI * 2) : 0;
  ctx.rotate(sway * 0.035);
  ctx.scale(s, s * (1 + (pose === 'sway' ? Math.cos(phase * Math.PI * 4) * 0.004 : 0)));
  const c: C = { pen, F, px: 1 / (pen.u * k * s), ceil: -(h * 100) / s };
  const a = armsOf(pose === 'sway' ? 'stand' : pose, F);
  // drawn small on a gold ground the vault's tesserae swamp a figure: its gold (the nimbus, a crown,
  // the hems) goes into the ground and a white robe into a pale floor. so the whole figure is first
  // laid on a dark contour a few pixels wide, as the mosaicists outlined theirs with a row of dark
  // tesserae, and then drawn over it
  const cw = goldGround(pen.paint) ? contourPx(pen.u * 100) : 0;
  if (cw > 0) figure({ ...c, pen: contourPen(pen, cw * c.px * 2) }, F, a, pose, sway);
  figure(c, F, a, pose, sway);
  ctx.restore();
}

/** a gold ground: the paint's own field is its gold (the gold mosaic), so gold parts sink into it */
function goldGround(paint: Paint): boolean {
  return paint.mode !== 'silhouette' && paint.mode !== 'line' && paint.paper === paint.roles.gold;
}

/**
 * the contour's width in pixels for a box this tall: none from 448 px up, where the vault's own
 * outlines hold a figure, and in full from 320 px down: about a twentieth of the figure's height
 * (8 px at most), enough for the row of stones along its edge to fall on it and no more, or a
 * close-packed court runs together into one dark band
 */
function contourPx(boxPx: number): number {
  const k = Math.min(1, Math.max(0, (448 - boxPx) / 128));
  return Math.min(8, boxPx * 0.035) * k;
}

/** a pen that lays each part down as the paint's ink, grown by half of w all round */
function contourPen(pen: Pen, w: number): Pen {
  return {
    ...pen,
    part(path, role, o) {
      // light and faint washes have no edge worth keeping
      if (role === 'fire' || (o?.alpha !== undefined && o.alpha < 0.9)) return;
      const ctx = pen.ctx;
      ctx.save();
      ctx.fillStyle = pen.paint.ink;
      ctx.strokeStyle = pen.paint.ink;
      ctx.lineWidth = w;
      ctx.lineJoin = 'round';
      ctx.fill(path);
      ctx.stroke(path);
      ctx.restore();
    },
    line() {},
    glow() {},
  };
}

/** the figure itself, in the order it overlaps */
function figure(c: C, F: Front, a: { r: Arm; l: Arm }, pose: string, sway: number): void {
  const { pen } = c;
  if (F.nimbus && !F.back) nimbus(c, -165);
  if (F.back) {
    // from behind: what is held and the raised hands are beyond the body
    feet(c);
    legs(c);
    pen.part(tunicShape(F), F.tunic);
    armBack(c, a);
    dress(c, a);
    head(c, -sway * 1.2);
    return;
  }
  cloakBack(c);
  feet(c);
  legs(c);
  tunic(c);
  dress(c, a);
  overlays(c);
  staffs(c, a);
  const inCloak = F.dress === 'chlamys' || F.dress === 'paenula' || F.dress === 'palla';
  const shielded = !!F.shield;
  if (!shielded) arm(c, a.l, 1, inCloak ? F.dressRole : F.tunic);
  arm(c, a.r, -1, F.dress === 'paenula' ? F.dressRole : F.tunic);
  if (F.dress === 'loros') lorosEnd(c, a.l);
  held(c, a, pose);
  head(c, -sway * 1.2);
  if (shielded) {
    shield(c);
    hand(c, { ...a.l, ha: [16 * F.broad - 18, -104] }, 1);
  }
}

function armBack(c: C, a: { r: Arm; l: Arm }): void {
  // seen from behind the figure's right arm is on the viewer's right
  const flip = (A: Arm): Arm => ({ sh: [-A.sh[0], A.sh[1]], el: [-A.el[0], A.el[1]], ha: [-A.ha[0], A.ha[1]], open: A.open });
  const role = c.F.dress === 'paenula' ? c.F.dressRole : c.F.tunic;
  for (const A of [flip(a.r), flip(a.l)]) {
    const p = strip([A.sh, A.el, A.ha], [11, 9, 7.4]);
    c.pen.part(p, role);
    c.pen.part(oval(A.ha[0], A.ha[1] + (A.open ? -3 : 1), 3.4, 4.4), 'skin');
  }
}

/* ------------------------------------------------------------------ the arts */

interface FrontDef {
  readonly id: string;
  readonly about: string;
  readonly h: number;
  readonly aspect: number;
  readonly poses: Readonly<Record<string, number>>;
  readonly options?: Readonly<Record<string, readonly (string | number | boolean)[]>>;
  readonly look: (v: V, r: Rnd) => Front;
}

const POSES = { stand: 1, raise: 1, hold: 1, sway: 8 } as const;

function opt<T extends string | number | boolean>(v: V, k: string, allowed: readonly T[]): T {
  const x = v[k];
  for (const a of allowed) if (a === x || String(a) === String(x)) return a;
  return allowed[0];
}

const SHIELDS = { green: 'plant', red: 'accent', blue: 'water', gold: 'gold' } as const satisfies Record<string, Role>;

const DEFS: readonly FrontDef[] = [
  {
    id: 'emperor-front',
    about:
      'an emperor face on, as the mosaics and icons show him (Justinian at San Vitale): the purple chlamys with its brooch and tablion, the jewelled loros, or the toga; crown, nimbus, and what he holds',
    h: 2.4,
    aspect: 0.6,
    poses: POSES,
    options: {
      dress: ['loros', 'chlamys', 'toga'],
      crown: ['crown', 'diadem', 'laurel', 'radiate', 'none'],
      nimbus: [true, false],
      holding: ['paten', 'orb', 'labarum', 'scroll', 'none'],
      beard: ['none', 'short', 'full'],
    },
    look(v, r) {
      const dress = opt(v, 'dress', ['loros', 'chlamys', 'toga'] as const);
      const crown = opt(v, 'crown', ['crown', 'diadem', 'laurel', 'radiate', 'none'] as const);
      const holding = opt(v, 'holding', ['paten', 'orb', 'labarum', 'scroll', 'none'] as const);
      return base(r, {
        broad: 1.02,
        beard: opt(v, 'beard', ['none', 'short', 'full'] as const),
        head: crown,
        headRole: 'gold',
        nimbus: opt(v, 'nimbus', [true, false] as const),
        tunic: dress === 'loros' ? 'cloak' : 'cloth',
        segmenta: dress === 'chlamys' ? 'gold' : undefined,
        hemBand: dress === 'loros' ? 'gold' : undefined,
        clavi: dress === 'toga' ? 'cloak' : undefined,
        shoes: 'accent',
        dress,
        dressRole: dress === 'chlamys' ? 'cloak' : dress === 'loros' ? 'gold' : 'cloth',
        tablion: dress === 'chlamys' ? 'gold' : undefined,
        held: holding,
        heldRole: holding === 'scroll' ? 'pale' : 'gold',
      });
    },
  },
  {
    id: 'empress-front',
    about: 'an empress face on (Theodora at San Vitale): the tall crown with its strings of pearls, the jewelled collar, the purple chlamys; she holds a chalice',
    h: 2.4,
    aspect: 0.6,
    poses: POSES,
    options: { nimbus: [true, false], holding: ['chalice', 'none', 'scroll', 'orb'], crown: ['empress', 'diadem', 'none'] },
    look(v, r) {
      const holding = opt(v, 'holding', ['chalice', 'none', 'scroll', 'orb'] as const);
      return base(r, {
        tall: 168 * (0.98 + r() * 0.04),
        broad: 0.92,
        woman: true,
        hair: 'bun',
        hairRole: 'hair',
        head: opt(v, 'crown', ['empress', 'diadem', 'none'] as const),
        nimbus: opt(v, 'nimbus', [true, false] as const),
        tunic: 'cloth',
        hemBand: 'gold',
        shoes: 'accent',
        dress: 'chlamys',
        dressRole: 'cloak',
        collar: 'gold',
        held: holding,
        heldRole: holding === 'scroll' ? 'pale' : 'gold',
      });
    },
  },
  {
    id: 'courtier-front',
    about: 'a courtier or official face on, as they stand beside Justinian and Theodora: the white chlamys with its purple tablion, the brooch, the tunic to the ankles; tablion false leaves the panel off, for a court before the Byzantine one; the seed varies face and hair',
    h: 2.3,
    aspect: 0.6,
    poses: POSES,
    options: { woman: [false, true], beard: ['none', 'short', 'full'], holding: ['none', 'codex', 'scroll'], tablion: [true, false] },
    look(v, r) {
      const woman = opt(v, 'woman', [false, true] as const);
      const holding = opt(v, 'holding', ['none', 'codex', 'scroll'] as const);
      if (woman)
        return base(r, {
          tall: 164 * (0.97 + r() * 0.05),
          broad: 0.9,
          woman: true,
          hair: 'long',
          hairRole: pick(r, ['hair', 'dark'] as const),
          head: r() > 0.5 ? 'veil' : 'diadem',
          tunic: pick(r, ['cloth', 'cloth2', 'pale'] as const),
          hemBand: 'gold',
          dress: 'palla',
          dressRole: pick(r, ['cloth2', 'cloak', 'accent', 'plant'] as const),
          shoes: 'accent',
          held: holding,
          heldRole: holding === 'scroll' ? 'pale' : 'leather',
        });
      return base(r, {
        hair: pick(r, ['short', 'curls', 'short', 'bald'] as const),
        hairRole: pick(r, ['hair', 'dark', 'hair'] as const),
        beard: opt(v, 'beard', ['none', 'short', 'full'] as const),
        old: r() > 0.7,
        tunic: 'cloth',
        clavi: 'dark',
        dress: 'chlamys',
        dressRole: 'cloth',
        // the tablion is the dress of Justinian's court: a Flavian one goes without (Domitian's walls)
        tablion: opt(v, 'tablion', [true, false] as const) ? 'cloak' : undefined,
        shoes: 'dark',
        held: holding,
        heldRole: holding === 'scroll' ? 'pale' : 'leather',
      });
    },
  },
  {
    id: 'bishop-front',
    about: 'a bishop face on (Maximian of Ravenna at San Vitale): the chasuble over a white dalmatic, the pallium with its crosses round his shoulders, a jewelled cross in his hand',
    h: 2.3,
    aspect: 0.6,
    poses: POSES,
    options: { cross: [true, false], nimbus: [false, true], beard: ['short', 'none', 'full'] },
    look(v, r) {
      const cross = opt(v, 'cross', [true, false] as const);
      return base(r, {
        hair: 'tonsure',
        hairRole: 'hair',
        old: true,
        beard: opt(v, 'beard', ['short', 'none', 'full'] as const),
        nimbus: opt(v, 'nimbus', [false, true] as const),
        tunic: 'cloth',
        clavi: 'dark',
        dress: 'paenula',
        dressRole: 'leather',
        pallium: true,
        shoes: 'dark',
        held: cross ? 'cross' : 'codex',
        heldRole: 'gold',
      });
    },
  },
  {
    id: 'guard-front',
    about: "a palace guard face on, as at Justinian's side in San Vitale: the gold torc at his neck, the great oval shield with Christ's monogram, the spear; the seed varies his face",
    h: 2.4,
    aspect: 0.66,
    poses: POSES,
    options: { shield: ['green', 'red', 'blue', 'gold'], chi: [true, false] },
    look(v, r) {
      const sh = opt(v, 'shield', ['green', 'red', 'blue', 'gold'] as const);
      return base(r, {
        broad: 1.06,
        hair: pick(r, ['short', 'curls', 'long'] as const),
        hairRole: pick(r, ['hair', 'dark', 'hair'] as const),
        beard: pick(r, ['none', 'short', 'none'] as const),
        tunic: pick(r, ['cloth2', 'cloth', 'plant'] as const),
        clavi: 'accent',
        hem: 44,
        sleeves: 'long',
        legs: 'cloth2',
        shoes: 'leather',
        dress: 'cloak',
        dressRole: 'cloth',
        torque: true,
        held: 'spear',
        shield: { role: SHIELDS[sh], chi: opt(v, 'chi', [true, false] as const) },
      });
    },
  },
  {
    id: 'soldier-front',
    about: 'a soldier of the late empire face on: the ridge helmet or the flat Pannonian cap of the Tetrarchs, mail, cloak and trousers; spear, standard or a hand on the eagle-headed sword',
    h: 2.4,
    aspect: 0.66,
    poses: POSES,
    options: { helmet: ['ridge', 'pannonian', 'none'], carry: ['spear', 'standard', 'sword', 'none'], shield: [true, false], chi: [true, false] },
    look(v, r) {
      const helmet = opt(v, 'helmet', ['ridge', 'pannonian', 'none'] as const);
      const carry = opt(v, 'carry', ['spear', 'standard', 'sword', 'none'] as const);
      const shield = opt(v, 'shield', [true, false] as const) && carry !== 'sword';
      // chi false for the Tetrarchs' men: the monogram on shields comes in with Constantine
      const chi = opt(v, 'chi', [true, false] as const);
      return base(r, {
        broad: 1.06,
        hair: 'short',
        hairRole: pick(r, ['hair', 'dark'] as const),
        beard: helmet === 'pannonian' ? 'short' : pick(r, ['none', 'short', 'none'] as const),
        head: helmet,
        headRole: helmet === 'pannonian' ? 'cloth2' : 'metal',
        tunic: 'cloth2',
        hem: 46,
        legs: 'dark',
        shoes: 'leather',
        mail: helmet === 'pannonian' ? undefined : 'metal',
        belt: 'leather',
        dress: 'cloak',
        dressRole: 'cloak',
        held: carry,
        heldRole: 'gold',
        shield: shield ? { role: 'accent', chi } : undefined,
      });
    },
  },
  {
    id: 'crowd-front',
    about: 'a face in a crowd seen face on: man, woman or child by seed, in plain tunics and mantles; raise cheers with both arms, sway breathes slowly; drawn plainly so a crowd is cheap',
    h: 2.2,
    aspect: 0.56,
    poses: { stand: 1, raise: 1, hold: 1, sway: 8 },
    options: { holding: ['none', 'palm'] },
    look: (v, r) => ({ ...crowdLook(r), held: opt(v, 'holding', ['none', 'palm'] as const), cheap: true }),
  },
  {
    id: 'crowd-back',
    about: 'a face in a crowd seen from behind, as an audience watches a speech, a show or a shadow play: man, woman or child by seed; raise cheers, sway breathes slowly',
    h: 2.2,
    aspect: 0.56,
    poses: { stand: 1, raise: 1, sway: 8 },
    look: (_v, r) => ({ ...crowdLook(r), back: true, cheap: true }),
  },
];

/** a face in a crowd: a woman, a child or a man, by seed */
function crowdLook(r: Rnd): Front {
  const k = r();
  // no pale or accent garments: the silhouette looks keep those roles coloured, as added white
  const cloth = pick(r, ['cloth', 'cloth2', 'cloak', 'earth', 'leather', 'cloth'] as const);
  if (k < 0.34)
    return base(r, {
      tall: 162 * (0.95 + r() * 0.08),
      broad: 0.9,
      woman: true,
      hair: pick(r, ['long', 'bun'] as const),
      hairRole: pick(r, ['hair', 'dark', 'hair'] as const),
      head: r() > 0.55 ? 'veil' : 'none',
      tunic: cloth,
      dress: r() > 0.4 ? 'palla' : 'none',
      dressRole: pick(r, ['cloth2', 'cloak', 'earth', 'leather'] as const),
      shoes: 'leather',
      held: 'none',
    });
  if (k < 0.46)
    return base(r, {
      tall: 118 * (0.92 + r() * 0.16),
      broad: 0.86,
      hair: pick(r, ['curls', 'short'] as const),
      tunic: cloth,
      hem: 40,
      sleeves: 'short',
      legs: 'skin',
      shoes: 'leather',
      held: 'none',
    });
  return base(r, {
    hair: pick(r, ['short', 'curls', 'bald', 'short'] as const),
    hairRole: pick(r, ['hair', 'dark', 'hair'] as const),
    beard: pick(r, ['none', 'short', 'full', 'none'] as const),
    old: r() > 0.78,
    tunic: cloth,
    hem: 38 + r() * 20,
    sleeves: 'short',
    legs: 'skin',
    belt: r() > 0.5 ? 'leather' : undefined,
    dress: r() > 0.6 ? 'cloak' : 'none',
    dressRole: pick(r, ['cloth2', 'earth', 'cloak'] as const),
    shoes: 'leather',
    held: 'none',
  });
}

function frontArt(def: FrontDef): KitArt {
  return {
    id: def.id,
    kind: 'figure',
    h: def.h,
    aspect: def.aspect,
    anchor: [0.5, 1],
    poses: def.poses,
    options: def.options,
    about: def.about,
    draw(pen, o) {
      const r = rng(o.seed * 7919 + def.id.length * 131 + 29);
      const F = def.look(o.v, r);
      const pose = def.poses[o.pose] ? o.pose : 'stand';
      drawFront(pen, F, pose, o.frames > 0 ? o.frame / o.frames : 0, def.h, def.aspect);
    },
  };
}

export const FRONT: readonly KitArt[] = DEFS.map(frontArt);
