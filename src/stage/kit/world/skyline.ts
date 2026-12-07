import { FIGURES } from '../figures';
import type { DrawOpts, KitArt, Pen, Role } from '../types';
import { P, TAU, blob, place, poly, seg, type PlaceOpts } from './g';

/**
 * what sticks up out of a long building's mass, so it reads against the sky even as one dark
 * shape: statues on the roofline, umbrella pines and cypresses, a crane's jib, masts, towers, a
 * bronze chariot. the statues are the kit's own people, cast in one material.
 */

/** a pen that casts everything it draws in one material (marble, bronze), keeping its shadows */
export function cast(pen: Pen, role: Role, pig?: string): Pen {
  return {
    ...pen,
    part: (p, r, o) => {
      if (r === 'dark' || r === 'fire') pen.part(p, r, o);
      else pen.part(p, role, { alpha: o?.alpha, pigment: pig });
    },
  };
}

const byId = (id: string): KitArt | undefined => FIGURES.find((a) => a.id === id);

/** a kit drawing cast in marble or bronze (a statue), placed as `place` places it */
export function statueOf(pen: Pen, id: string, at: PlaceOpts, o: DrawOpts, role: Role = 'marble', pig?: string): void {
  const art = byId(id);
  if (!art) return;
  place(cast(pen, role, pig), art, at, o);
}

/** statues along a roofline: figures by seed, standing on y, h units tall */
export function rooflineStatues(pen: Pen, xs: readonly number[], y: number, h: number, o: DrawOpts, role: Role = 'marble'): void {
  const who = ['citizen', 'general', 'senator', 'woman'];
  xs.forEach((x, i) => {
    const id = who[(i + Math.floor(o.seed)) % who.length];
    // a base under each, and the figure: a box h tall holds a person about 0.8 of it
    const b = P();
    b.rect(x - h * 0.16, y - h * 0.08, h * 0.32, h * 0.08);
    pen.part(b, role);
    statueOf(pen, id, { x, y: y - h * 0.08, h: h * 1.15, face: i % 2 ? -1 : 1, pose: i % 3 === 1 ? 'raise' : 'stand', seed: i * 7 + 3 }, o, role);
  });
}

/** an umbrella pine: a bare trunk leaning a little, a flat dark crown */
export function pine(pen: Pen, x: number, foot: number, h: number, lean = 1): void {
  const t = P();
  const top = foot - h * 0.78;
  t.moveTo(x - h * 0.025, foot);
  t.quadraticCurveTo(x + lean * h * 0.06, foot - h * 0.4, x + lean * h * 0.1, top);
  t.lineTo(x + lean * h * 0.1 + h * 0.03, top);
  t.quadraticCurveTo(x + lean * h * 0.08 + h * 0.03, foot - h * 0.4, x + h * 0.035, foot);
  t.closePath();
  pen.part(t, 'wood');
  const cx = x + lean * h * 0.1;
  const c = P();
  blob(c, [cx - h * 0.36, top + h * 0.02, cx - h * 0.2, top - h * 0.14, cx + h * 0.05, top - h * 0.2, cx + h * 0.3, top - h * 0.14, cx + h * 0.42, top + h * 0.01, cx + h * 0.2, top + h * 0.06, cx - h * 0.1, top + h * 0.07]);
  pen.part(c, 'plant');
}

/** a cypress: a tall dark flame */
export function cypress(pen: Pen, x: number, foot: number, h: number): void {
  const c = P();
  c.moveTo(x, foot - h);
  c.quadraticCurveTo(x + h * 0.12, foot - h * 0.55, x + h * 0.07, foot - h * 0.04);
  c.lineTo(x - h * 0.07, foot - h * 0.04);
  c.quadraticCurveTo(x - h * 0.12, foot - h * 0.55, x, foot - h);
  c.closePath();
  pen.part(c, 'plant');
  const t = P();
  t.rect(x - h * 0.012, foot - h * 0.06, h * 0.024, h * 0.06);
  pen.part(t, 'wood');
}

/** a treadwheel crane: the leaning frame, its jib out over the water, the rope and a load */
export function crane(pen: Pen, x: number, foot: number, h: number, face: 1 | -1 = 1): void {
  const w = P();
  const s = (dx: number) => x + dx * face;
  const lw = h * 0.022;
  const beam = (x0: number, y0: number, x1: number, y1: number, k = 1) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const l = Math.hypot(dx, dy) || 1;
    const nx = (-dy / l) * lw * k;
    const ny = (dx / l) * lw * k;
    poly(w, [x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny]);
  };
  // two legs of the frame, the jib from its head, the stays
  beam(s(-h * 0.12), foot, s(h * 0.05), foot - h * 0.82, 1.3);
  beam(s(h * 0.12), foot, s(h * 0.05), foot - h * 0.82, 1.1);
  beam(s(h * 0.02), foot - h * 0.78, s(h * 0.46), foot - h, 0.9);
  beam(s(-h * 0.1), foot - h * 0.2, s(h * 0.1), foot - h * 0.2, 0.8);
  pen.part(w, 'wood');
  // the treadwheel at its foot
  const wh = P();
  wh.moveTo(s(-h * 0.04) + h * 0.13, foot - h * 0.14);
  wh.arc(s(-h * 0.04), foot - h * 0.14, h * 0.13, 0, TAU);
  wh.moveTo(s(-h * 0.04) + h * 0.105, foot - h * 0.14);
  wh.arc(s(-h * 0.04), foot - h * 0.14, h * 0.105, 0, TAU, true);
  pen.part(wh, 'wood');
  const sp = P();
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI;
    seg(sp, s(-h * 0.04) - Math.cos(a) * h * 0.12, foot - h * 0.14 - Math.sin(a) * h * 0.12, s(-h * 0.04) + Math.cos(a) * h * 0.12, foot - h * 0.14 + Math.sin(a) * h * 0.12);
  }
  pen.line(sp, { w: 0.5, alpha: 0.8 });
  // the rope down from the jib's end, and a bale on it
  const r = P();
  seg(r, s(h * 0.46), foot - h, s(h * 0.46), foot - h * 0.5);
  seg(r, s(h * 0.05), foot - h * 0.82, s(h * 0.46), foot - h);
  pen.line(r, { w: 0.45, alpha: 0.9 });
  const load = P();
  load.rect(s(h * 0.46) - h * 0.05, foot - h * 0.5, h * 0.1, h * 0.08);
  pen.part(load, 'earth');
}

/** a ship's mast seen over a roof: the mast, the yard with its sail furled under it, the stays
 * running down fore and aft (filled, so they show in a silhouette too), a pennant */
export function mast(pen: Pen, x: number, foot: number, h: number, seed = 0): void {
  const m = P();
  m.rect(x - h * 0.014, foot - h, h * 0.028, h);
  const yard = foot - h * (0.8 + (seed % 3) * 0.03);
  const tilt = ((seed % 5) - 2) * h * 0.01;
  const yw = h * 0.3;
  poly(m, [x - yw, yard + tilt, x + yw, yard - tilt, x + yw, yard - tilt + h * 0.016, x - yw, yard + tilt + h * 0.016]);
  // the stays: thin wedges from the masthead down to the deck fore and aft
  const st = h * 0.007;
  poly(m, [x - st, foot - h * 0.97, x + st, foot - h * 0.97, x + h * 0.42 + st, foot, x + h * 0.42 - st, foot]);
  poly(m, [x - st, foot - h * 0.97, x + st, foot - h * 0.97, x - h * 0.38 + st, foot, x - h * 0.38 - st, foot]);
  // the braces from the yard's ends
  poly(m, [x - yw, yard + tilt, x - yw + st * 2, yard + tilt, x - h * 0.2 + st, foot, x - h * 0.2 - st, foot]);
  poly(m, [x + yw - st * 2, yard - tilt, x + yw, yard - tilt, x + h * 0.24 + st, foot, x + h * 0.24 - st, foot]);
  pen.part(m, 'wood');
  // the sail furled along the yard, sagging between its gaskets
  const sail = P();
  sail.moveTo(x - yw * 0.94, yard + tilt + h * 0.012);
  sail.quadraticCurveTo(x - yw * 0.5, yard + h * 0.06, x, yard + h * 0.05);
  sail.quadraticCurveTo(x + yw * 0.5, yard + h * 0.06, x + yw * 0.94, yard - tilt + h * 0.012);
  sail.closePath();
  pen.part(sail, 'sail');
  const f = P();
  poly(f, [x, foot - h, x + h * 0.13, foot - h * 0.985, x, foot - h * 0.962]);
  pen.part(f, 'accent');
}

/** a square tower with battlements */
export function battlemented(pen: Pen, x0: number, x1: number, top: number, bottom: number, role: Role = 'stone'): Path2D {
  const t = P();
  t.rect(x0, top, x1 - x0, bottom - top);
  const n = Math.max(2, Math.round((x1 - x0) / 3.4));
  const mw = (x1 - x0) / (n * 2 - 1);
  for (let i = 0; i < n; i++) t.rect(x0 + i * mw * 2, top - mw * 1.1, mw, mw * 1.1 + 0.2);
  pen.part(t, role);
  return t;
}
