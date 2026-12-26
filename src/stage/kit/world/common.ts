import { FIGURES } from '../figures';
import type { KitArt, Pen, Role } from '../types';
import { P, TAU, circle, detail, ell, glow, loop, opt, place, poly, rng, seg, shade, voids } from './g';
import { column, entablature, steps } from './orders';

/**
 * things the first stories each had to draw for themselves, made general for every story after
 * them: the moon and the stars of a night scene, the strip of ground a shadow play stands on, a
 * great door that opens, a bier for the end, a litter and its bearers, a general's tribunal, a box
 * of books, and words set up in public (a list, a law, an epitaph). each drawn by role, so every
 * look's paint decides its colours.
 */

/** what light is in this paint: fire stays lit in the silhouettes, pale elsewhere */
const lit = (pen: Pen): Role => (pen.paint.mode === 'silhouette' ? 'fire' : 'pale');

/* ------------------------------------------------------------------ the moon */

export const MOON: KitArt = {
  id: 'moon',
  kind: 'nature',
  h: 1,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  options: { phase: ['full', 'crescent', 'half'] },
  about: 'the moon, to hang in a night sky (give it h, and set it far back): full with its seas, a crescent or a half; it glows in every look and stays lit in the silhouettes',
  draw(pen, o) {
    const phase = opt(o, 'phase', ['full', 'crescent', 'half'] as const);
    const role = lit(pen);
    const R = 31;
    pen.glow(50, 50, 49, pen.colour(role), phase === 'full' ? 0.42 : 0.3);
    if (phase === 'full') {
      pen.part(circle(P(), 50, 50, R), role);
      // the seas, faint, where they are on the moon we see
      const seas = P();
      for (const [x, y, r] of [
        [42, 41, 9],
        [57, 37, 6.5],
        [56, 55, 9.5],
        [40, 59, 5.5],
        [63, 47, 4],
      ] as const)
        circle(seas, x, y, r);
      pen.part(seas, 'dark', { alpha: 0.12 });
      if (pen.paint.mode === 'line') detail(pen, circle(P(), 50, 50, R), 4, 0.5);
      return;
    }
    // the dark of the disc, just showing, then the lit part on the right
    if (pen.paint.mode !== 'line') pen.part(circle(P(), 50, 50, R), role, { alpha: 0.1 });
    const k = phase === 'crescent' ? 0.52 : 0;
    const p = P();
    p.moveTo(50, 50 - R);
    p.arc(50, 50, R, -Math.PI / 2, Math.PI / 2, false);
    if (k > 0) p.ellipse(50, 50, R * k, R, 0, Math.PI / 2, -Math.PI / 2, true);
    else p.lineTo(50, 50 - R);
    p.closePath();
    pen.part(p, role);
  },
};

/* ------------------------------------------------------------------ the stars */

export const STARS: KitArt = {
  id: 'stars',
  kind: 'nature',
  // big enough to fill a portrait screen's sky when hung a few hundred metres back
  h: 120,
  aspect: 3,
  // it hangs in the sky, placed by its middle like the moon
  anchor: [0.5, 0.5],
  poses: { still: 1, twinkle: 4 },
  options: { shape: ['points', 'carved'], many: [false, true] },
  about:
    'a field of stars to hang far behind a night scene (seed scatters them): points of light, or carved, the five-pointed stars of tombs, coins and mosaic vaults; many fills the sky; twinkle lets a few of them breathe',
  draw(pen, o) {
    const W = 300;
    const shape = opt(o, 'shape', ['points', 'carved'] as const);
    const n = o.v.many === true ? 150 : 60;
    const role = lit(pen);
    const r = rng(o.seed, 21);
    const dots = P();
    const big = P();
    for (let i = 0; i < n; i++) {
      const x = 3 + r() * (W - 6);
      // thicker toward the top, thinning toward the horizon
      const y = 3 + Math.pow(r(), 1.5) * 90;
      const m = r();
      const tw = o.pose === 'twinkle' ? 0.75 + 0.25 * Math.cos(((o.frame / Math.max(1, o.frames)) * TAU) + i * 1.7) : 1;
      if (shape === 'carved') {
        const s = (1.3 + m * 1.6) * tw;
        const rot = r() * 1.2;
        const pts: number[] = [];
        for (let k = 0; k < 10; k++) {
          const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
          const rr = k % 2 ? s * 0.42 : s;
          pts.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        poly(m > 0.85 ? big : dots, pts);
      } else {
        const s = (m > 0.9 ? 0.9 : 0.35 + m * 0.35) * tw;
        // points of light are light: in the colour looks they glow, so no outline rings them
        if (pen.paint.mode === 'flat' || pen.paint.mode === 'painted') {
          pen.glow(x, y, s * 2.2, pen.colour(role), 0.95);
          if (m > 0.9) pen.glow(x, y, 4 * tw, pen.colour(role), 0.3);
        } else circle(m > 0.9 ? big : dots, x, y, s);
        if (m > 0.93 && pen.paint.mode === 'silhouette') pen.glow(x, y, 3.2 * tw, pen.colour(role), 0.35);
      }
    }
    pen.part(dots, role, { alpha: shape === 'points' ? 0.8 : 1 });
    pen.part(big, role);
  },
};

/* ------------------------------------------------------------------ a strip of ground */

type Edge = 'grass' | 'reeds' | 'rock' | 'paving' | 'sand' | 'water';
const EDGES: readonly Edge[] = ['grass', 'reeds', 'rock', 'paving', 'sand', 'water'];

export const GROUND_STRIP: KitArt = {
  id: 'ground-strip',
  kind: 'nature',
  h: 9,
  aspect: 3.4,
  // the ground line is the anchor; the strip reaches more than eight metres below it
  anchor: [0.5, 0.07],
  poses: { still: 1, roll: 4 },
  options: { edge: EDGES, thin: [false, true] },
  about:
    "a strip of ground seen edge on, for a shadow play's floor or a dark foreground edge: its top is grass, reeds, rock, paving, sand or water (roll moves the swell); it tiles side to side and fills the bottom of any screen, or with thin is a ledge half a metre deep",
  draw(pen, o) {
    const W = 340;
    const edge = opt(o, 'edge', EDGES);
    const r = rng(o.seed, 4);
    const roll = o.pose === 'roll' ? o.frame / Math.max(1, o.frames) : 0;
    const f = loop(o.seed, 7, 6, 1.2, edge === 'rock');
    const amp = edge === 'rock' ? 1.8 : edge === 'sand' ? 0.7 : edge === 'paving' ? 0 : 0.8;
    // a unit is 9 cm; the ground line at y 7
    const top = (x: number) => {
      if (edge === 'water') return 7 + Math.sin((x / W) * TAU * 6 + roll * TAU) * 0.45 + Math.sin((x / W) * TAU * 11 - roll * TAU * 2) * 0.2;
      return 7 + f(x / W) * amp;
    };
    const thin = o.v.thin === true;
    const under = (x: number) => 13.5 + f((x / W + 0.37) % 1) * 1.2;
    const p = P();
    p.moveTo(0, thin ? under(0) : 100);
    for (let x = 0; x <= W; x += 2) p.lineTo(x, top(x));
    if (thin) for (let x = W; x >= 0; x -= 4) p.lineTo(x, under(x));
    else p.lineTo(W, 100);
    p.closePath();
    const body: Role = edge === 'water' ? 'water' : edge === 'paving' ? 'stone' : 'earth';
    pen.part(p, body);
    // what stands on the edge, kept clear of the ends so the strip tiles
    const tufts = P();
    if (edge === 'grass' || edge === 'reeds') {
      const n = edge === 'reeds' ? 28 : 44;
      for (let i = 0; i < n; i++) {
        const x = 8 + r() * (W - 16);
        const y = top(x) + 0.6;
        const blades = 3 + Math.floor(r() * 4);
        for (let b = 0; b < blades; b++) {
          const lean = (r() - 0.5) * (edge === 'reeds' ? 3.2 : 2.4);
          const hgt = edge === 'reeds' ? 3.5 + r() * 3.6 : 0.9 + r() * 2.2;
          const bx = x + (r() - 0.5) * 2.6;
          tufts.moveTo(bx - 0.3, y);
          tufts.quadraticCurveTo(bx + lean * 0.4, y - hgt * 0.6, bx + lean, y - hgt);
          tufts.quadraticCurveTo(bx + lean * 0.4 + 0.2, y - hgt * 0.55, bx + 0.3, y);
          tufts.closePath();
          if (edge === 'reeds' && r() < 0.3) ell(tufts, bx + lean, y - hgt - 1, 0.55, 1.5, lean * 0.15);
        }
      }
      pen.part(tufts, edge === 'reeds' ? 'plant' : body);
    } else if (edge === 'rock') {
      for (let i = 0; i < 12; i++) {
        const x = 10 + r() * (W - 20);
        const y = top(x) + 0.5;
        const w = 2 + r() * 4;
        poly(tufts, [x - w, y, x - w * 0.7, y - w * 0.5, x + w * 0.2, y - w * 0.7, x + w, y - w * 0.2, x + w * 1.1, y]);
      }
      pen.part(tufts, body);
    } else if (edge === 'paving') {
      // the slabs' joints and a kerb, faint
      const j = P();
      seg(j, 0, 8.6, W, 8.6);
      for (let x = 4 + r() * 6; x < W - 4; x += 9 + r() * 8) seg(j, x, 7, x, 8.6);
      detail(pen, j, 2, 0.35, 0.7);
    } else if (edge === 'sand') {
      const j = P();
      for (let i = 0; i < 9; i++) {
        const x = 12 + r() * (W - 40);
        const y = top(x) + 1.6 + r() * 2;
        seg(j, x, y, x + 10 + r() * 14, y + 0.3);
      }
      detail(pen, j, 1.6, 0.35, 0.5);
    } else {
      // water: the lit crests of the swell
      const c = P();
      for (let x = 6; x < W - 6; x += 14) {
        const y = top(x);
        seg(c, x - 3, y + 0.5, x + 3, y + 0.5);
      }
      pen.part(c, 'pale', { alpha: 0.35 });
    }
  },
};

/* ------------------------------------------------------------------ a great door */

export const DOOR: KitArt = {
  id: 'door',
  kind: 'building',
  h: 6.5,
  aspect: 0.9,
  anchor: [0.5, 1],
  poses: { shut: 1, ajar: 1, open: 1 },
  options: { material: ['bronze', 'wood'], lit: [false, true] },
  about:
    "a great double door in its stone frame, a temple's, a palace's or a church's (Ambrose barred one to an emperor): bronze leaves with sunk panels, studs and rings, or wood; ajar and open swing the leaves in (switch poses to open it); lit puts a light inside",
  draw(pen, o) {
    const bronze = opt(o, 'material', ['bronze', 'wood'] as const) === 'bronze';
    const leafRole: Role = bronze ? 'metal' : 'wood';
    const studRole: Role = bronze ? 'gold' : 'metal';
    const W = 90;
    const x0 = 20;
    const x1 = 70;
    const yT = 24;
    const yB = 96;
    // the frame: jambs, the lintel, a cornice over it, the threshold
    const frame = P();
    frame.rect(10, 12, W - 20, 88);
    pen.part(frame, 'stone');
    const cornice = poly(P(), [5, 12, W - 5, 12, W - 8, 7, 8, 7]);
    pen.part(cornice, 'stone');
    pen.part(poly(P(), [13, 7, W - 13, 7, W / 2, 1]), 'stone');
    shade(pen, poly(P(), [5, 12, W - 5, 12, W - 7, 14, 7, 14]), [5, 12, W - 5, 14], 0.3);
    const mould = P();
    mould.rect(x0 - 5, yT - 5, x1 - x0 + 10, yB - yT + 5);
    detail(pen, mould, 2, 0.5, 0.8);
    detail(pen, poly(P(), [14, 100, 14, 12, W - 14, 12, W - 14, 100], false), 2, 0.35, 0.5);
    pen.part(poly(P(), [x0 - 6, 100, x0 - 6, yB, x1 + 6, yB, x1 + 6, 100]), 'stone');
    shade(pen, poly(P(), [x0 - 6, 100, x0 - 6, yB, x1 + 6, yB, x1 + 6, 100]), [x0 - 6, yB, x1 + 6, 100], 0.15);
    // how far each leaf has swung in: its face seen narrower
    const swing = o.pose === 'open' ? [0.86, 0.86] : o.pose === 'ajar' ? [0, 0.66] : [0, 0];
    const half = (x1 - x0) / 2;
    const leftW = half * (1 - swing[0]);
    const rightW = half * (1 - swing[1]);
    const inside = P();
    inside.rect(x0 + leftW, yT, x1 - x0 - leftW - rightW, yB - yT);
    if (swing[0] + swing[1] > 0) {
      if (o.v.lit === true) {
        pen.part(inside, 'fire', { alpha: 0.85 });
        pen.part(inside, 'dark', { alpha: 0.25 });
        glow(pen, (x0 + leftW + x1 - rightW) / 2, yB - 18, 38, 0.6);
      } else voids(pen, inside, 0.92, [x0, yT, x1, yB]);
    }
    const leaf = (xa: number, w: number, hinge: 'l' | 'r') => {
      if (w < 0.5) return;
      // a leaf swung in is foreshortened, and its far edge drops a little in perspective
      const k = w / half;
      const drop = (1 - k) * 3;
      const xh = hinge === 'l' ? xa : xa + w;
      const xf = hinge === 'l' ? xa + w : xa;
      const p = poly(P(), [xh, yT, xf, yT + drop, xf, yB - drop * 0.4, xh, yB]);
      pen.part(p, leafRole);
      if (k < 0.95) shade(pen, p, [Math.min(xh, xf), yT, Math.max(xh, xf), yB], 0.35 * (1 - k));
      if (pen.paint.mode !== 'silhouette' || pen.paint.incision > 0) {
        // two sunk panels a leaf, a rail between, rows of studs
        const pan = P();
        const inset = 3.5 * k;
        const xl = Math.min(xh, xf) + inset;
        const xr = Math.max(xh, xf) - inset;
        if (xr - xl > 1) {
          pan.rect(xl, yT + 5, xr - xl, 28);
          pan.rect(xl, yT + 40, xr - xl, 26);
          shade(pen, pan, [xl, yT + 5, xr, yT + 66], 0.18);
          detail(pen, pan, 1.6, 0.45, 0.9);
        }
        const studs = P();
        for (const yy of [yT + 2.2, yT + 36.4, yB - 3]) for (let i = 0; i <= 5; i++) circle(studs, Math.min(xh, xf) + ((i + 0.5) / 6) * Math.abs(xf - xh), yy, 0.75 * Math.max(0.4, k));
        if (k > 0.3) pen.part(studs, studRole);
        // the ring at the free edge
        if (k > 0.5) {
          const ring = P();
          ring.arc(xf + (hinge === 'l' ? -4 : 4), yT + 38, 2.6, 0, TAU);
          pen.line(ring, { w: 0.9, alpha: 0.9 });
          pen.part(circle(P(), xf + (hinge === 'l' ? -4 : 4), yT + 35.6, 1), studRole);
        }
      }
      if (pen.paint.mode !== 'line') pen.line(p, { w: 0.5, alpha: 0.6 });
    };
    leaf(x0, leftW, 'l');
    leaf(x1 - rightW, rightW, 'r');
  },
};

/* ------------------------------------------------------------------ a bier */

export const BIER: KitArt = {
  id: 'bier',
  kind: 'prop',
  h: 1.6,
  aspect: 1.8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { body: [true, false], poles: [false, true] },
  about:
    'a funeral couch: turned legs, a pall hanging to the ground with its fringe, the dead lying shrouded on it with the head raised on a cushion and a wreath laid on the chest; poles adds the carrying poles of a procession; body false leaves it empty',
  draw(pen, o) {
    const W = 180;
    // a unit is 1.6 cm; the couch's top at about 80 cm
    const top = 52;
    const xa = 24;
    const xb = 156;
    if (o.v.poles === true) {
      const p = P();
      p.rect(2, top + 8, W - 4, 3.4);
      pen.part(p, 'wood');
      detail(pen, p, 2, 0.35, 0.6);
    }
    // the legs, turned like a couch's
    const legs = P();
    for (const x of [xa + 6, xb - 6]) {
      legs.rect(x - 2.6, top + 6, 5.2, 100 - top - 6);
      ell(legs, x, top + 22, 4.4, 2.6);
      ell(legs, x, top + 34, 3.6, 2.2);
      legs.rect(x - 4, 97, 8, 3);
    }
    pen.part(legs, 'wood');
    // the frame and the pall over it, hanging in folds, with its fringe
    const pall = P();
    pall.moveTo(xa - 2, top);
    pall.lineTo(xb + 2, top);
    pall.lineTo(xb + 4, top + 20);
    for (let x = xb + 4; x > xa - 4; x -= 6) pall.quadraticCurveTo(x - 3, top + 23.5, x - 6, top + 21);
    pall.closePath();
    pen.part(pall, 'cloth');
    const folds = P();
    for (let x = xa + 10; x < xb - 4; x += 12) seg(folds, x, top + 3, x + 1, top + 20);
    detail(pen, folds, 2, 0.4, 0.5);
    const band = P();
    band.rect(xa - 3, top + 17, xb - xa + 6, 2.6);
    pen.part(band, 'gold');
    shade(pen, pall, [xa, top, xb, top + 23], 0.12);
    // the mattress
    const bed = P();
    bed.moveTo(xa, top + 1);
    bed.bezierCurveTo(xa - 3, top - 7, xa + 2, top - 9, xa + 8, top - 8);
    bed.lineTo(xb - 6, top - 8);
    bed.bezierCurveTo(xb, top - 8, xb + 3, top - 4, xb, top + 1);
    bed.closePath();
    pen.part(bed, 'cloth2');
    if (o.v.body !== false) {
      // the dead, wrapped to the shoulders, the head on a high cushion at the left
      const cushion = P();
      ell(cushion, xa + 15, top - 15, 12, 7, -0.25);
      pen.part(cushion, 'cloth2');
      const shroud = P();
      shroud.moveTo(xa + 22, top - 9);
      shroud.bezierCurveTo(xa + 24, top - 22, xa + 40, top - 23, xa + 56, top - 20);
      shroud.bezierCurveTo(xa + 78, top - 17, xa + 92, top - 20, xa + 104, top - 17);
      shroud.bezierCurveTo(xa + 116, top - 15, xb - 8, top - 18, xb - 4, top - 12);
      shroud.lineTo(xb - 4, top - 8);
      shroud.closePath();
      pen.part(shroud, 'pale');
      const lines = P();
      for (const x of [xa + 44, xa + 70, xa + 96]) seg(lines, x, top - 20, x + 3, top - 9);
      detail(pen, lines, 2, 0.35, 0.45);
      pen.part(ell(P(), xa + 19, top - 23, 6, 6.6, -0.3), 'skin');
      pen.part(ell(P(), xa + 18, top - 26, 6.2, 4.2, -0.3), 'hair');
      if (pen.paint.mode !== 'silhouette') detail(pen, ell(P(), xa + 19, top - 23, 6, 6.6, -0.3), 1.5, 0.4, 0.7);
      // a wreath laid on the chest
      const wreath = P();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU;
        ell(wreath, xa + 46 + Math.cos(a) * 5, top - 23 + Math.sin(a) * 2.6, 2, 1.3, a);
      }
      pen.part(wreath, 'plant');
    }
  },
};

/* ------------------------------------------------------------------ a litter */

const byId = (id: string): KitArt | undefined => FIGURES.find((a) => a.id === id);

export const LITTER: KitArt = {
  id: 'litter',
  kind: 'prop',
  h: 3,
  aspect: 2,
  anchor: [0.5, 1],
  poses: { still: 1, walk: 8 },
  options: { curtains: ['closed', 'open'], bearers: [true, false] },
  about:
    'a litter, the curtained couch the rich were carried in: a roof on four posts, curtains of the accent colour, long poles; with bearers four men carry it on their shoulders (walk moves them); without, it is set down; curtains open shows the cushions',
  draw(pen, o) {
    const W = 200;
    // a unit is 3 cm; carried, the poles ride at a man's shoulder
    const carried = o.v.bearers !== false;
    const py = carried ? 100 - 145 / 3 : 100 - 46 / 3;
    const bob = carried && o.pose === 'walk' ? Math.abs(Math.sin((o.frame / Math.max(1, o.frames)) * TAU)) * 0.9 : 0;
    const y = py + bob;
    const bearer = byId('worker');
    const man = (x: number, far: boolean, i: number) => {
      if (!bearer || !carried) return;
      const frames = bearer.poses.walk ?? 8;
      const f = o.pose === 'walk' ? (o.frame + (far ? frames / 2 : 0) + i * 3) % frames : 0;
      place(far ? farPen(pen) : pen, bearer, { x, y: 100, h: 220 / 3, v: { tool: 'none' }, pose: o.pose === 'walk' ? 'walk' : 'stand', frame: f, seed: o.seed * 7 + i * 13 + (far ? 5 : 0) }, o);
    };
    // the far bearers behind it
    man(30, true, 0);
    man(170, true, 1);
    const xa = 58;
    const xb = 142;
    const floor = y - 4;
    const roof = floor - 112 / 3;
    // set down, it stands on four short feet
    if (!carried) {
      const feet = P();
      for (const x of [xa + 4, xb - 4]) feet.rect(x - 2, floor, 4, 100 - floor);
      pen.part(feet, 'wood');
    }
    const poles = P();
    poles.rect(6, y - 1.6, W - 12, 3.2);
    pen.part(poles, 'wood');
    // the box: a base, the posts, a curved roof with finials
    const base = P();
    base.rect(xa, floor - 9, xb - xa, 11);
    pen.part(base, 'wood');
    detail(pen, base, 2, 0.4, 0.6);
    const posts = P();
    for (const x of [xa + 2, xb - 2]) posts.rect(x - 1.4, roof, 2.8, floor - 9 - roof);
    pen.part(posts, 'wood');
    const open = opt(o, 'curtains', ['closed', 'open'] as const) === 'open';
    const room = P();
    room.rect(xa + 3.4, roof + 4, xb - xa - 6.8, floor - 13 - roof - 4);
    if (open) {
      voids(pen, room, 0.85, [xa, roof, xb, floor]);
      pen.part(ell(P(), xa + 24, floor - 16, 16, 5), 'cloth2');
      pen.part(ell(P(), xb - 26, floor - 15, 18, 4.4), 'cloth2');
    }
    // the curtains, hanging in folds, or drawn back to the posts
    const curtain = (x0: number, x1: number) => {
      const c = P();
      c.moveTo(x0, roof + 3);
      c.lineTo(x1, roof + 3);
      const n = Math.max(2, Math.round((x1 - x0) / 6));
      c.lineTo(x1, floor - 12);
      for (let i = 0; i < n; i++) {
        const xx = x1 - ((i + 1) / n) * (x1 - x0);
        c.quadraticCurveTo(xx + (x1 - x0) / n / 2, floor - 10, xx, floor - 12);
      }
      c.closePath();
      pen.part(c, 'accent');
      const fl = P();
      for (let i = 1; i < n; i++) seg(fl, x0 + (i / n) * (x1 - x0), roof + 4, x0 + (i / n) * (x1 - x0), floor - 12);
      detail(pen, fl, 1.6, 0.35, 0.5);
    };
    if (open) {
      curtain(xa + 2, xa + 12);
      curtain(xb - 12, xb - 2);
    } else curtain(xa + 2, xb - 2);
    const r = P();
    r.moveTo(xa - 5, roof + 2);
    r.quadraticCurveTo((xa + xb) / 2, roof - 9, xb + 5, roof + 2);
    r.lineTo(xb + 5, roof + 5);
    r.quadraticCurveTo((xa + xb) / 2, roof - 5, xa - 5, roof + 5);
    r.closePath();
    pen.part(r, 'wood');
    const fin = P();
    for (const x of [xa - 3, xb + 3]) circle(fin, x, roof + 0.5, 2);
    circle(fin, (xa + xb) / 2, roof - 5.6, 2.2);
    pen.part(fin, 'gold');
    shade(pen, base, [xa, floor - 9, xb, floor + 2], 0.15);
    // the near bearers in front
    man(38, false, 2);
    man(162, false, 3);
  },
};

/** the far side of something, a little darker in the colour paints */
function farPen(pen: Pen): Pen {
  if (pen.paint.mode !== 'flat' && pen.paint.mode !== 'painted') return pen;
  return {
    ...pen,
    part: (p, r, o) => {
      pen.part(p, r, o);
      if (r !== 'fire') pen.part(p, 'dark', { alpha: 0.22 * (o?.alpha ?? 1) });
    },
  };
}

/* ------------------------------------------------------------------ a tribunal */

export const TRIBUNAL: KitArt = {
  id: 'tribunal',
  kind: 'building',
  h: 2.6,
  aspect: 1.8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { kind: ['stone', 'turf', 'timber'] },
  about:
    "a tribunal, the raised platform a general or a magistrate spoke and judged from, face on with its steps up the middle: squared stone, cut turf as in the camps on Trajan's Column, or timber with a rail; stand the speaker on it at 1.4 m",
  draw(pen, o) {
    const kind = opt(o, 'kind', ['stone', 'turf', 'timber'] as const);
    const W = 180;
    // a unit is 2.6 cm; the top at 1.4 m
    const top = 100 - 140 / 2.6;
    const xa = 20;
    const xb = W - 20;
    const role: Role = kind === 'stone' ? 'stone' : kind === 'turf' ? 'earth' : 'wood';
    const block = P();
    block.rect(xa, top, xb - xa, 100 - top);
    pen.part(block, role);
    // the steps, up the middle of the front
    const sx0 = W / 2 - 22;
    const sx1 = W / 2 + 22;
    const steps = P();
    const n = 6;
    for (let i = 0; i < n; i++) {
      const y0 = top + ((100 - top) * i) / n;
      steps.rect(sx0 - i * 1.6, y0, sx1 - sx0 + i * 3.2, (100 - top) / n);
    }
    pen.part(steps, role);
    const treads = P();
    for (let i = 1; i <= n; i++) {
      const y0 = top + ((100 - top) * i) / n;
      seg(treads, sx0 - i * 1.6, y0, sx1 + i * 1.6, y0);
    }
    shade(pen, poly(P(), [sx0, top, sx0 - n * 1.6, 100, xa, 100, xa, top]), [xa, top, sx0, 100], 0.1);
    detail(pen, treads, 1.6, 0.45, 0.9);
    const lines = P();
    if (kind === 'stone' || kind === 'turf') {
      // courses of squared blocks or cut turves, the joints staggered
      const rows = kind === 'stone' ? 5 : 7;
      const r = rng(o.seed, 9);
      for (let i = 0; i <= rows; i++) {
        const yy = top + ((100 - top) * i) / rows;
        seg(lines, xa, yy, sx0 - (i * n * 1.6) / rows, yy);
        seg(lines, sx1 + (i * n * 1.6) / rows, yy, xb, yy);
        if (i === rows) break;
        const step = kind === 'stone' ? 15 : 9;
        for (let x = xa + (i % 2 ? step / 2 : step) + r() * 2; x < xb - 2; x += step) {
          if (x > sx0 - n * 1.6 - 1 && x < sx1 + n * 1.6 + 1) continue;
          seg(lines, x, yy, x, yy + (100 - top) / rows);
        }
      }
      if (kind === 'turf') {
        const grass = P();
        for (let x = xa + 1; x < xb; x += 2.2) seg(grass, x, top, x + 0.6, top - 1.6);
        detail(pen, grass, 1.2, 0.4, 0.8);
        pen.part(poly(P(), [xa, top, xb, top, xb, top + 1.6, xa, top + 1.6]), 'plant');
      }
    } else {
      // planks over posts, and a rail round the top
      for (let x = xa; x <= xb; x += 7) seg(lines, x, top, x, 100);
      seg(lines, xa, top + 3, xb, top + 3);
      const rail = P();
      rail.rect(xa, top - 18, 2.4, 18);
      rail.rect(xb - 2.4, top - 18, 2.4, 18);
      rail.rect(xa, top - 18, sx0 - xa, 2.2);
      rail.rect(sx1, top - 18, xb - sx1, 2.2);
      for (let x = xa + 10; x < sx0 - 2; x += 10) rail.rect(x, top - 18, 1.4, 18);
      for (let x = sx1 + 8; x < xb - 2; x += 10) rail.rect(x, top - 18, 1.4, 18);
      pen.part(rail, 'wood');
    }
    detail(pen, lines, 1.8, 0.4, 0.8);
    // a lip of coping along the top
    pen.part(poly(P(), [xa - 2, top, xb + 2, top, xb + 2, top + 2.4, xa - 2, top + 2.4]), role);
    shade(pen, poly(P(), [xa - 2, top + 2.4, xb + 2, top + 2.4, xb + 2, top + 4, xa - 2, top + 4]), [xa, top, xb, top + 4], 0.3);
  },
};

/* ------------------------------------------------------------------ a box of books */

export const BOOKS: KitArt = {
  id: 'books',
  kind: 'prop',
  h: 0.7,
  aspect: 1.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { kind: ['capsa', 'heap'] },
  about:
    'books as the ancients kept them: a capsa, the round leather box rolls stood in with their tags hanging, or a heap of rolls tied with cords; for a scholar, a library shipped home, a letter-writer at night',
  draw(pen, o) {
    const W = 120;
    const r = rng(o.seed, 5);
    const roll = (x: number, yTop: number, len: number, rad: number, upright: boolean) => {
      // a roll: its body and the round end with the rod's knob
      const b = P();
      if (upright) {
        b.rect(x - rad, yTop, rad * 2, len);
        pen.part(b, 'pale');
        pen.part(ell(P(), x, yTop, rad, rad * 0.42), 'pale');
        detail(pen, ell(P(), x, yTop, rad * 0.55, rad * 0.22), 1, 0.35, 0.8);
        pen.part(circle(P(), x, yTop - 1.4, rad * 0.28), 'wood');
      } else {
        b.rect(x, yTop - rad, len, rad * 2);
        pen.part(b, 'pale');
        pen.part(ell(P(), x + len, yTop, rad * 0.42, rad), 'pale');
        detail(pen, ell(P(), x + len, yTop, rad * 0.22, rad * 0.55), 1, 0.35, 0.8);
        // the cord round it
        const c = P();
        c.rect(x + len * 0.45, yTop - rad, 1.4, rad * 2);
        pen.part(c, 'accent');
      }
      detail(pen, b, 1.4, 0.4, 0.6);
    };
    if (opt(o, 'kind', ['capsa', 'heap'] as const) === 'capsa') {
      const x0 = 30;
      const x1 = 90;
      const top = 44;
      // the rolls standing in it, of different heights, their tags hanging over the rim
      const xs = [36, 45, 54, 63, 72, 81];
      xs.forEach((x, i) => roll(x + (r() - 0.5) * 2, top - 12 - r() * 16 + (i % 2) * 4, 50, 4.6, true));
      const tags = P();
      for (const x of [41, 58, 77]) {
        tags.rect(x, top - 2, 6, 9);
        seg(tags, x + 3, top - 6, x + 3, top - 2);
      }
      pen.part(tags, 'cloth2');
      // the box: a leather cylinder seen from the side, a strap and a lid leaning on it
      const box = P();
      box.moveTo(x0, top);
      box.lineTo(x0, 97);
      box.ellipse((x0 + x1) / 2, 97, (x1 - x0) / 2, 3, 0, Math.PI, 0, true);
      box.lineTo(x1, top);
      box.ellipse((x0 + x1) / 2, top, (x1 - x0) / 2, 4, 0, 0, Math.PI, false);
      box.closePath();
      pen.part(box, 'leather');
      shade(pen, poly(P(), [x1 - 14, top + 3, x1, top, x1, 97, x1 - 14, 99]), [x1 - 14, top, x1, 100], 0.25);
      const bands = P();
      bands.rect(x0, top + 6, x1 - x0, 3.4);
      bands.rect(x0, 86, x1 - x0, 3.4);
      pen.part(bands, 'wood');
      detail(pen, box, 1.6, 0.5, 0.8);
      const lid = P();
      ell(lid, x1 + 12, 72, 4.4, 26, 0.12);
      pen.part(lid, 'leather');
      detail(pen, lid, 1.6, 0.45, 0.8);
      return;
    }
    // a heap: rolls lying across one another, three or four deep
    const rows: [number, number, number][] = [
      [18, 88, 6],
      [30, 88, 6],
      [56, 88, 6],
      [22, 77, 5.6],
      [44, 77, 5.6],
      [30, 67, 5.2],
      [54, 67, 5],
      [38, 58, 4.8],
    ];
    for (const [x, y, rad] of rows) roll(x + (r() - 0.5) * 6, y + rad * 0.9, 44 + r() * 12, rad, false);
    pen.part(ell(P(), W / 2, 98.6, 46, 1.6), 'dark', { alpha: 0.25 });
  },
};

/* ------------------------------------------------------------------ an inscription */

export const INSCRIPTION: KitArt = {
  id: 'inscription',
  kind: 'prop',
  h: 2.2,
  aspect: 1.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { kind: ['stone', 'bronze', 'board'], lines: [8, 0, 4, 12], heading: [true, false] },
  about:
    "words set up in public, too small to read: a marble slab with dovetail handles on its plinth (an epitaph, a dedication, the Res Gestae), a bronze tablet with its rivets (a law, a decree), or a whitewashed board on two posts (an edict, a list of the proscribed); lines sets how much is written, heading puts a first line in red",
  draw(pen, o) {
    const kind = opt(o, 'kind', ['stone', 'bronze', 'board'] as const);
    const n = opt(o, 'lines', [8, 0, 4, 12] as const);
    const head = o.v.heading !== false;
    const r = rng(o.seed, 17);
    let x0: number;
    let x1: number;
    let y0: number;
    let y1: number;
    if (kind === 'board') {
      // two posts behind a whitewashed board, a dark band at its head
      const posts = P();
      posts.rect(25, 6, 5, 94);
      posts.rect(90, 6, 5, 94);
      pen.part(posts, 'wood');
      x0 = 12;
      x1 = 108;
      y0 = 8;
      y1 = 68;
      const b = P();
      b.rect(x0, y0, x1 - x0, y1 - y0);
      pen.part(b, 'pale');
      detail(pen, b, 1.6, 0.5, 0.8);
      const nails = P();
      for (const [x, y] of [
        [x0 + 3, y0 + 3],
        [x1 - 3, y0 + 3],
        [x0 + 3, y1 - 3],
        [x1 - 3, y1 - 3],
      ] as const)
        circle(nails, x, y, 0.9);
      pen.part(nails, 'metal');
    } else {
      // the plinth, then the slab with its dovetail handles (a tabula ansata)
      const plinth = P();
      plinth.rect(30, 66, 60, 34);
      pen.part(plinth, 'stone');
      const cap = poly(P(), [26, 66, 94, 66, 92, 70, 28, 70]);
      pen.part(cap, 'stone');
      pen.part(poly(P(), [27, 96, 93, 96, 95, 100, 25, 100]), 'stone');
      // the plinth's side away from the light
      const sx = o.light > 0 ? 84 : 30;
      shade(pen, poly(P(), [sx, 70, sx + 6, 70, sx + 6, 96, sx, 96]), [sx, 70, sx + 6, 96], 0.16);
      x0 = 20;
      x1 = 100;
      y0 = 10;
      y1 = 64;
      const role: Role = kind === 'bronze' ? 'metal' : 'marble';
      const slab = P();
      slab.rect(x0, y0, x1 - x0, y1 - y0);
      poly(slab, [x0, y0 + 14, x0 - 13, y0 + 8, x0 - 13, y1 - 8, x0, y1 - 14]);
      poly(slab, [x1, y0 + 14, x1 + 13, y0 + 8, x1 + 13, y1 - 8, x1, y1 - 14]);
      pen.part(slab, role);
      const frame = P();
      frame.rect(x0 + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6);
      detail(pen, frame, 1.4, 0.5, 0.85);
      if (pen.paint.mode !== 'line') pen.line(slab, { w: 0.5, alpha: 0.6 });
      if (kind === 'bronze') {
        const rivets = P();
        for (const [x, y] of [
          [x0 + 1.6, y0 + 1.6],
          [x1 - 1.6, y0 + 1.6],
          [x0 + 1.6, y1 - 1.6],
          [x1 - 1.6, y1 - 1.6],
          [x0 - 9, (y0 + y1) / 2],
          [x1 + 9, (y0 + y1) / 2],
        ] as const)
          circle(rivets, x, y, 1.1);
        pen.part(rivets, 'gold');
      }
      x0 += 5;
      x1 -= 5;
      y0 += 3;
      y1 -= 3;
    }
    // the words: centred lines of letters as the cutters laid them out, too small to read
    const rows = Math.max(0, n) + (head && n > 0 ? 1 : 0);
    if (rows === 0) return;
    const gap = (y1 - y0 - 6) / Math.max(rows, 6);
    const letters = P();
    const red = P();
    for (let i = 0; i < rows; i++) {
      const isHead = head && i === 0;
      const y = y0 + 5 + i * gap;
      const lh = Math.min(gap * 0.62, isHead ? 4.4 : 3.2);
      const lw = lh * 0.55;
      const room = x1 - x0 - 8;
      const want = isHead ? room * (0.45 + r() * 0.2) : room * (0.62 + r() * 0.36);
      // words of three to eight letters, measured first so the line can be centred
      const words: number[] = [];
      let len = 0;
      while (len < want) {
        const k = 3 + Math.floor(r() * 6);
        const w = k * (lw + lw * 0.45);
        if (len + w > room) break;
        words.push(k);
        len += w + lw * 1.4;
      }
      let x = (x0 + x1) / 2 - len / 2;
      for (const k of words) {
        for (let j = 0; j < k; j++) {
          (isHead ? red : letters).rect(x, y, lw, lh);
          x += lw * 1.45;
        }
        x += lw * 1.4;
      }
    }
    // on a backlit board a glint on the paint keeps the writing visible
    if (kind === 'board' && pen.paint.mode === 'silhouette') {
      pen.part(letters, lit(pen), { alpha: 0.22 });
      pen.part(red, lit(pen), { alpha: 0.36 });
      return;
    }
    // in the board's black and the red of a heading; carved letters hold shadow
    pen.part(letters, 'dark', { alpha: kind === 'board' ? 0.85 : 0.6 });
    pen.part(red, 'accent', { alpha: 0.9 });
  },
};

/* ------------------------------------------------------------------ a round temple */

export const TEMPLE_ROUND: KitArt = {
  id: 'temple-round',
  kind: 'building',
  h: 16,
  aspect: 1.15,
  anchor: [0.5, 1],
  poses: { still: 1, burn: 4 },
  options: { roof: ['cone', 'dome'], podium: ['high', 'steps'] },
  about:
    "a round temple: a ring of columns round the drum of the cella, a cone of a roof with the opening for the smoke at its top (Vesta's in the Forum, where the fire that must never go out was kept), or a low dome; a high podium as Vesta's, or a few steps as Hercules's by the river; burn sends up the hearth's light and smoke",
  draw(pen, o) {
    const W = 115;
    const cx = W / 2;
    const high = opt(o, 'podium', ['high', 'steps'] as const) === 'high';
    const cone = opt(o, 'roof', ['cone', 'dome'] as const) === 'cone';
    // a unit is 16 cm; the ring of columns some 12 m across
    const R = 38;
    const ground = 100;
    const base = high ? 78 : 90;
    // the podium: a drum seen from the side, its steps up the front
    if (high) {
      const pod = P();
      pod.rect(cx - R - 3, base, 2 * R + 6, ground - base);
      pen.part(pod, 'stone');
      pen.part(poly(P(), [cx - R - 5, base, cx + R + 5, base, cx + R + 4, base + 2.4, cx - R - 4, base + 2.4]), 'marble');
      shade(pen, pod, [cx - R - 3, base, cx + R + 3, ground], 0.12);
      const side = P();
      side.rect(o.light > 0 ? cx + R - 12 : cx - R - 3, base + 2.4, 15, ground - base - 2.4);
      shade(pen, side, [cx - R - 3, base, cx + R + 3, ground], 0.16);
      steps(pen, cx - 13, cx + 13, base, ground, 9, 'marble', 0.8);
    } else steps(pen, cx - R - 6, cx + R + 6, base, ground, 4, 'marble', 1.2);
    // the cella: a drum behind the columns, its door in the middle
    const colTop = base - 42;
    const cella = P();
    cella.rect(cx - R + 7, colTop - 1, 2 * R - 14, base - colTop + 1);
    pen.part(cella, 'marble');
    const roundness = P();
    roundness.rect(o.light > 0 ? cx + R * 0.35 : cx - R + 7, colTop - 1, R * 0.65 - 7, base - colTop + 1);
    shade(pen, roundness, [cx - R, colTop, cx + R, base], 0.2);
    const door = P();
    door.rect(cx - 6.5, base - 24, 13, 24);
    if (o.pose === 'burn') {
      pen.part(door, 'fire', { alpha: 0.9 });
      glow(pen, cx, base - 10, 22, 0.55);
    } else voids(pen, door, 0.9, [cx - 6.5, base - 24, cx + 6.5, base]);
    // the ring of columns, seen round the drum: closer together toward the edges
    const n = 11;
    for (let i = 0; i < n; i++) {
      const a = Math.PI - (i / (n - 1)) * Math.PI;
      const x = cx + Math.cos(a) * R;
      // the ones at the very edge are turning away; skip the middle one, in front of the door
      if (i === (n - 1) / 2) continue;
      column(pen, { x, foot: base, top: colTop + 3, d: 4 * (0.75 + 0.25 * Math.sin(a)), order: 'corinthian', light: o.light, flutes: false });
    }
    const top = entablature(pen, { x0: cx - R - 3, x1: cx + R + 3, y: colTop + 3, h: 6, order: 'corinthian' });
    // the roof: a cone of tiles, or a low dome; a bronze finial or the smoke-hole
    const rf = P();
    if (cone) {
      rf.moveTo(cx - R - 5, top);
      rf.quadraticCurveTo(cx - R * 0.5, top - 10, cx - 5, top - 26);
      rf.lineTo(cx + 5, top - 26);
      rf.quadraticCurveTo(cx + R * 0.5, top - 10, cx + R + 5, top);
      rf.closePath();
      pen.part(rf, 'earth');
      const tiles = P();
      for (let k = -4; k <= 4; k++) seg(tiles, cx + k * 9.4, top, cx + k * 1.1, top - 25);
      detail(pen, tiles, 2, 0.35, 0.6);
      const ring = P();
      ring.rect(cx - 6, top - 28, 12, 2.4);
      pen.part(ring, 'metal');
    } else {
      rf.moveTo(cx - R - 3, top);
      rf.quadraticCurveTo(cx - R, top - 22, cx, top - 23);
      rf.quadraticCurveTo(cx + R, top - 22, cx + R + 3, top);
      rf.closePath();
      pen.part(rf, 'metal');
      const ribs = P();
      for (let k = -3; k <= 3; k++) seg(ribs, cx + k * 11, top, cx + k * 2, top - 21);
      detail(pen, ribs, 2, 0.35, 0.5);
      pen.part(circle(P(), cx, top - 24.5, 2.2), 'gold');
    }
    shade(pen, rf, [cx - R - 5, top - 28, cx + R + 5, top], 0.08);
    if (o.pose === 'burn' && cone) {
      // the fire's light at the opening and its smoke going up
      const f = o.frame / Math.max(1, o.frames);
      glow(pen, cx, top - 28, 9, 0.7);
      const smoke = P();
      for (let i = 0; i < 4; i++) {
        const t = (i + f) / 4;
        ell(smoke, cx + Math.sin(t * 5 + 1) * 3 + t * 6, top - 30 - t * (top - 34), 2.4 + t * 5, 1.8 + t * 3.4);
      }
      pen.part(smoke, 'pale', { alpha: 0.35 });
    }
  },
};

/* ------------------------------------------------------------------ a puppeteer's rod */

export const PUPPET_ROD: KitArt = {
  id: 'puppet-rod',
  kind: 'prop',
  h: 3,
  aspect: 0.08,
  // the anchor is the pin at the top, where it meets the puppet
  anchor: [0.5, 0],
  poses: { still: 1 },
  about:
    "a shadow puppeteer's rod: a thin stick from the pin on a puppet (its anchor, at the top) down out of the picture, for the shadow look's plays; set turn to slant it, give it h to reach below the screen",
  draw(pen) {
    const W = 8;
    const rod = P();
    rod.moveTo(W / 2 - 0.45, 1.6);
    rod.lineTo(W / 2 + 0.45, 1.6);
    rod.lineTo(W / 2 + 0.7, 100);
    rod.lineTo(W / 2 - 0.7, 100);
    rod.closePath();
    pen.part(rod, 'wood');
    pen.part(circle(P(), W / 2, 1.6, 1.2), 'dark');
  },
};

export const COMMON: readonly KitArt[] = [MOON, STARS, GROUND_STRIP, DOOR, BIER, LITTER, TRIBUNAL, BOOKS, INSCRIPTION, TEMPLE_ROUND, PUPPET_ROD];
