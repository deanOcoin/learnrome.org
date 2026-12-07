import type { DrawOpts, KitArt, Pen, Role } from '../types';

/**
 * the world drawers' shared hand: paths, seeded chance, detail that fades before it clots, and
 * shading that works in every paint. a drawer works in a box 100 units tall, y down, the ground
 * at y = 100.
 */

export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;

/** x0, y0, x1, y1 */
export type Box = readonly [number, number, number, number];

export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** a small seeded generator (mulberry32): the same seed and salt always give the same picture */
export function rng(seed: number, salt = 0): () => number {
  const s = Number.isFinite(seed) ? seed : 0;
  let a = (Math.floor(s * 7919 + salt * 104729 + 1013) ^ 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const P = (): Path2D => new Path2D();

export function poly(p: Path2D, pts: readonly number[], close = true): Path2D {
  p.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length - 1; i += 2) p.lineTo(pts[i], pts[i + 1]);
  if (close) p.closePath();
  return p;
}

/** a rectangle wound the other way, so it cuts a hole in a shape drawn with p.rect */
export function hole(p: Path2D, x: number, y: number, w: number, h: number): Path2D {
  p.moveTo(x, y + h);
  p.lineTo(x + w, y + h);
  p.lineTo(x + w, y);
  p.lineTo(x, y);
  p.closePath();
  return p;
}

/** a round-headed opening: left edge x, width w, springing line s, sill b. ccw cuts it as a hole */
export function arch(p: Path2D, x: number, w: number, s: number, b: number, ccw = false): Path2D {
  const r = w / 2;
  if (ccw) {
    p.moveTo(x, b);
    p.lineTo(x + w, b);
    p.lineTo(x + w, s);
    p.arc(x + r, s, r, 0, Math.PI, true);
  } else {
    p.moveTo(x, b);
    p.lineTo(x, s);
    p.arc(x + r, s, r, Math.PI, TAU);
    p.lineTo(x + w, b);
  }
  p.closePath();
  return p;
}

export function circle(p: Path2D, x: number, y: number, r: number, ccw = false): Path2D {
  p.moveTo(x + r, y);
  if (ccw) p.arc(x, y, r, TAU, 0, true);
  else p.arc(x, y, r, 0, TAU);
  p.closePath();
  return p;
}

export function ell(p: Path2D, x: number, y: number, rx: number, ry: number, rot = 0): Path2D {
  p.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot));
  p.ellipse(x, y, rx, ry, rot, 0, TAU);
  p.closePath();
  return p;
}

export function seg(p: Path2D, x0: number, y0: number, x1: number, y1: number): Path2D {
  p.moveTo(x0, y0);
  p.lineTo(x1, y1);
  return p;
}

/** a smooth closed blob through points (x, y pairs), for leaves, clouds and rocks */
export function blob(p: Path2D, pts: readonly number[]): Path2D {
  const n = pts.length / 2;
  const mx = (i: number) => (pts[(i % n) * 2] + pts[((i + 1) % n) * 2]) / 2;
  const my = (i: number) => (pts[(i % n) * 2 + 1] + pts[((i + 1) % n) * 2 + 1]) / 2;
  p.moveTo(mx(0), my(0));
  for (let i = 1; i <= n; i++) p.quadraticCurveTo(pts[(i % n) * 2], pts[(i % n) * 2 + 1], mx(i), my(i));
  p.closePath();
  return p;
}

/** 0 to 1: how well lines `gap` units apart read at this size; 0 where they would clot */
export function fade(pen: Pen, gap: number): number {
  return clamp((pen.u * gap - 1.5) / 2.5);
}

/** detail lines that fade out before they are close enough to clot into a smudge */
export function detail(pen: Pen, p: Path2D, gap: number, w = 0.4, a = 1): void {
  const f = fade(pen, gap) * a;
  if (f > 0.04) pen.line(p, { w, alpha: f });
}

/** diagonal hatching inside a shape: the line paints' way of shading */
export function hatch(pen: Pen, clip: Path2D, bx: Box, a = 0.5, gap = 1.7): void {
  const g = Math.max(gap, 2.4 / pen.u);
  const [x0, y0, x1, y1] = bx;
  const span = y1 - y0;
  if (!(span > 0) || !(x1 > x0)) return;
  const h = P();
  for (let x = x0 - span; x < x1; x += g) seg(h, x, y1, x + span, y0);
  pen.ctx.save();
  pen.ctx.clip(clip);
  pen.line(h, { w: 0.3, alpha: clamp(a * 1.6) });
  pen.ctx.restore();
}

/** shadow on a face: a dark wash in the colour paints, hatching in the line paints, nothing in a silhouette */
export function shade(pen: Pen, p: Path2D, bx: Box, a = 0.22): void {
  const m = pen.paint.mode;
  if (m === 'silhouette' || a <= 0) return;
  if (m === 'line') {
    hatch(pen, p, bx, a);
    return;
  }
  pen.part(p, 'dark', { alpha: a });
}

/** an opening into darkness: a door, an arcade. in a silhouette it lets a little sky through when cut as a hole */
export function voids(pen: Pen, p: Path2D, a = 0.9, bx?: Box): void {
  if (pen.paint.mode === 'line') {
    pen.line(p, { w: 0.35 });
    if (bx) hatch(pen, p, bx, 0.45, 1.4);
    return;
  }
  pen.part(p, 'dark', { alpha: a });
}

/**
 * in a silhouette, cut a shape partly out of what is drawn so the sky (or what stands behind)
 * shows through, as light through cut paper: the tiers of a theatre, the gaps of a colonnade.
 * nothing in the other paints, which show those things by colour
 */
export function lightThrough(pen: Pen, p: Path2D, a: number): void {
  if (pen.paint.mode !== 'silhouette') return;
  const ctx = pen.ctx;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha *= a;
  ctx.fill(p);
  ctx.restore();
}

/** the dark behind a colonnade: solid in the colour paints, a little sky through it in a silhouette so the columns read */
export function porch(pen: Pen, p: Path2D): void {
  pen.part(p, 'dark', { alpha: pen.paint.mode === 'silhouette' ? 0.72 : 1 });
}

/** light round a flame (the rasterizer lays glows on after the outline, so ink never rings them) */
export function glow(pen: Pen, x: number, y: number, r: number, a = 1): void {
  pen.glow(x, y, r, pen.colour('fire'), a);
}

/** a flame: a tongue of fire that leans and stretches with the frame (f from 0 to 1) */
export function flame(pen: Pen, x: number, y: number, w: number, h: number, f: number, seed = 0): void {
  const p = P();
  const k = 3;
  for (let i = 0; i < k; i++) {
    const ph = f * TAU + i * 2.1 + seed;
    const fx = x + (i - 1) * w * 0.3;
    const fh = h * (i === 1 ? 1 : 0.68) * (0.85 + 0.15 * Math.sin(ph * 2));
    const lean = Math.sin(ph) * w * 0.25;
    p.moveTo(fx - w * 0.32, y);
    p.quadraticCurveTo(fx - w * 0.4, y - fh * 0.45, fx + lean, y - fh);
    p.quadraticCurveTo(fx + w * 0.4, y - fh * 0.45, fx + w * 0.32, y);
    p.closePath();
  }
  pen.part(p, 'fire');
  const core = P();
  core.moveTo(x - w * 0.18, y);
  core.quadraticCurveTo(x - w * 0.2, y - h * 0.3, x + Math.sin(f * TAU) * w * 0.08, y - h * 0.5);
  core.quadraticCurveTo(x + w * 0.2, y - h * 0.3, x + w * 0.18, y);
  core.closePath();
  pen.part(core, 'fire', { pigment: 'flame' });
}

/** a pen that draws at s times the size: its u says how much fine detail still shows */
export function scaled(pen: Pen, s: number): Pen {
  return {
    ctx: pen.ctx,
    paint: pen.paint,
    u: pen.u * s,
    part: (p, r, o) => pen.part(p, r, o),
    line: (p, o) => pen.line(p, o),
    glow: (x, y, r, c, a) => pen.glow(x, y, r, c, a),
    colour: (r, g) => pen.colour(r, g),
  };
}

export interface PlaceOpts {
  readonly x: number;
  /** where the art's anchor goes */
  readonly y: number;
  /** the art's box height in units here */
  readonly h: number;
  readonly face?: 1 | -1;
  readonly v?: Readonly<Record<string, string | number | boolean>>;
  readonly seed?: number;
  readonly pose?: string;
  readonly frame?: number;
}

/** another kit drawing inside this one (a city's skyline, a camp's tents) */
export function place(pen: Pen, art: KitArt, at: PlaceOpts, o: DrawOpts): void {
  const s = at.h / 100;
  const face = at.face ?? 1;
  const ctx = pen.ctx;
  const pose = at.pose && art.poses[at.pose] ? at.pose : Object.keys(art.poses)[0];
  const frames = Math.max(1, art.poses[pose] ?? 1);
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.scale(face * s, s);
  ctx.translate(-art.anchor[0] * art.aspect * 100, -art.anchor[1] * 100);
  art.draw(scaled(pen, s), {
    pose,
    frame: Math.min(frames - 1, Math.max(0, at.frame ?? 0)),
    frames,
    v: at.v ?? {},
    seed: at.seed ?? o.seed,
    light: (o.light * face) as -1 | 1,
  });
  ctx.restore();
}

/** a drawer whose strokes must stop at its box's edges (strips that tile, things that overhang) */
export function boxed(art: KitArt): KitArt {
  const inner = art.draw;
  return {
    ...art,
    draw(pen, o) {
      const c = P();
      c.rect(0, 0, art.aspect * 100, 100);
      pen.ctx.save();
      pen.ctx.clip(c);
      inner(pen, o);
      pen.ctx.restore();
    },
  };
}

/** the value of option k, or its default when the story gave none or a wrong one */
export function opt<T extends string | number | boolean>(o: DrawOpts, k: string, allowed: readonly T[]): T {
  const v = o.v[k];
  for (const a of allowed) if (a === v || String(a) === String(v)) return a;
  return allowed[0];
}

/**
 * a loop of smooth noise over x in [0, 1) that meets itself at both ends, so a strip drawn with
 * it tiles. returns roughly -1 to 1
 */
export function loop(seed: number, salt: number, terms: number, rough: number, ridged = false): (x: number) => number {
  const r = rng(seed, salt);
  const as: number[] = [];
  const ps: number[] = [];
  let tot = 0;
  for (let k = 1; k <= terms; k++) {
    const a = Math.pow(k, -rough) * (0.55 + 0.9 * r());
    as.push(a);
    ps.push(r() * TAU);
    tot += a;
  }
  return (x: number) => {
    let y = 0;
    for (let i = 0; i < as.length; i++) {
      const k = i + 1;
      // |sin| of half the angle keeps the period while making sharp crests
      y += ridged ? as[i] * (1 - 2 * Math.abs(Math.sin(Math.PI * k * x + ps[i]))) : as[i] * Math.sin(TAU * k * x + ps[i]);
    }
    return (y / tot) * 1.7;
  };
}

/** heights of a profile sampled over a strip: n + 1 values, the last equal to the first */
export function profile(w: number, step: number, f: (x: number) => number): number[] {
  const n = Math.max(8, Math.round(w / step));
  const out: number[] = [];
  for (let i = 0; i <= n; i++) out.push(f(i === n ? 0 : i / n));
  return out;
}

/** a filled mass under a profile (ys in units, sampled evenly over 0..w), down to the ground */
export function massPath(ys: readonly number[], w: number, bottom = 100): Path2D {
  const p = P();
  const n = ys.length - 1;
  p.moveTo(0, bottom);
  for (let i = 0; i <= n; i++) p.lineTo((i / n) * w, ys[i]);
  p.lineTo(w, bottom);
  p.closePath();
  return p;
}

/** a role for a part, or a pigment in the colour paints when the drawing needs that one colour */
export interface Tint {
  readonly alpha?: number;
  readonly pigment?: string;
}

export function part(pen: Pen, p: Path2D, role: Role, t?: Tint): void {
  pen.part(p, role, t);
}
