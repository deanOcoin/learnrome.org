import { makePen } from './pen';
import type { KitArt, Paint } from './types';

/**
 * a kit drawing made into pixels: every frame of one pose side by side in one canvas (a sprite
 * sheet), each frame in a cell with room round the box for lit edges and outlines.
 */
export interface Raster {
  readonly canvas: HTMLCanvasElement;
  readonly frames: number;
  /** one cell, padding included, in pixels */
  readonly cellW: number;
  readonly cellH: number;
  /** the drawing box inside a cell */
  readonly boxW: number;
  readonly boxH: number;
  readonly pad: number;
  /** rows from the cell's top to the box's top: the pad, and the headroom when it was asked for */
  readonly top: number;
}

export interface RasterOpts {
  readonly pose?: string;
  readonly v?: Readonly<Record<string, string | number | boolean>>;
  readonly seed?: number;
  readonly paint: Paint;
  readonly light?: -1 | 1;
  /** the drawing box's height in pixels */
  readonly px: number;
  /** draw only this frame; every frame of the pose when left out */
  readonly frame?: number;
  /** draw into this canvas (resized) rather than a new one */
  readonly into?: HTMLCanvasElement;
  /**
   * leave the pose's headroom above the box, so a spear raised overhead keeps its point. the cell
   * grows upward only: whoever places the cell must anchor by `top`, not `pad`
   */
  readonly headroom?: boolean;
}

// how far each figure's raise reaches above its box, in box units: spears, standards, sceptres,
// the club, long swords. measured over every option in the cinema paint with a little to spare,
// and more for the face-on figures, for the gold mosaic's contour. the rest stay inside the box
export const RAISED: Readonly<Record<string, number>> = {
  'tarquin-the-proud-man': 33,
  'pyrrhus-king': 26,
  alexander: 25,
  'alexander-philip': 21,
  'persian-king': 14,
  gaul: 14,
  legionary: 13,
  german: 12,
  dacian: 11,
  'commodus-emperor': 10,
  emperor: 10,
  gladiator: 5,
  lictor: 5,
  'soldier-front': 9,
  'emperor-front': 9,
  janissary: 3,
  'guard-front': 7,
  worker: 2,
};

/** units of a 100-unit box a pose reaches above the box's top */
export function headroomOf(art: KitArt, pose?: string): number {
  const p = poseOf(art, pose);
  return Math.max(0, art.headroom?.[p] ?? (p === 'raise' ? (RAISED[art.id] ?? 0) : 0));
}

/** the cell rasterize() makes for a box this tall, so a caller can lay out or budget it first */
export function cellFor(art: KitArt, paint: Paint, px: number, pose?: string, headroom = false): { boxW: number; boxH: number; pad: number; top: number; cellW: number; cellH: number } {
  const boxH = Math.max(4, Math.round(px));
  const boxW = Math.max(4, Math.round(boxH * art.aspect));
  const u = boxH / 100;
  const pad = Math.ceil(Math.max(paint.rimWidth, paint.outline) * u + 2);
  const top = pad + (headroom ? Math.ceil(headroomOf(art, pose) * u) : 0);
  return { boxW, boxH, pad, top, cellW: boxW + pad * 2, cellH: boxH + pad + top };
}

/** the pose asked for if the art has it, else its first */
export function poseOf(art: KitArt, pose?: string): string {
  if (pose && Object.prototype.hasOwnProperty.call(art.poses, pose)) return pose;
  return Object.keys(art.poses)[0] ?? 'still';
}

export function framesOf(art: KitArt, pose?: string): number {
  return Math.max(1, art.poses[poseOf(art, pose)] ?? 1);
}

export function rasterize(art: KitArt, o: RasterOpts): Raster {
  const pose = poseOf(art, o.pose);
  const total = framesOf(art, pose);
  const only = o.frame === undefined ? -1 : Math.min(Math.max(0, Math.floor(o.frame)), total - 1);
  const frames = only >= 0 ? 1 : total;
  const paint = o.paint;
  const light = o.light ?? 1;
  const { boxW, boxH, pad, top, cellW, cellH } = cellFor(art, paint, o.px, pose, o.headroom === true);
  const u = boxH / 100;

  const sheet = o.into ?? document.createElement('canvas');
  sheet.width = cellW * frames;
  sheet.height = cellH;
  const sctx = context(sheet);
  sctx.clearRect(0, 0, sheet.width, sheet.height);

  const cell = document.createElement('canvas');
  cell.width = cellW;
  cell.height = cellH;
  const cctx = context(cell);
  const scratch = document.createElement('canvas');
  scratch.width = cellW;
  scratch.height = cellH;
  // glows go here and are laid on after the edges and the outline, which would ring them in ink:
  // the light on the drawing (added to it) and the haze off it (laid behind it), kept apart so a
  // glow never covers the sky or the paper with something darker than they are (pen.ts)
  const on = context(sized(cellW, cellH));
  const off = context(sized(cellW, cellH));
  const xctx = context(scratch);

  for (let i = 0; i < frames; i++) {
    const frame = only >= 0 ? only : i;
    for (const g of [cctx, on, off]) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cellW, cellH);
      g.setTransform(u, 0, 0, u, pad, top);
    }
    art.draw(makePen(cctx, paint, u, { on, off }), { pose, frame, frames: total, v: o.v ?? {}, seed: o.seed ?? 0, light });
    for (const g of [cctx, on, off]) g.setTransform(1, 0, 0, 1, 0, 0);
    finish(cell, scratch, paint, u, light);
    // the light, kept to where the drawing is, added to it
    xctx.setTransform(1, 0, 0, 1, 0, 0);
    xctx.globalCompositeOperation = 'source-over';
    xctx.clearRect(0, 0, cellW, cellH);
    xctx.drawImage(on.canvas, 0, 0);
    xctx.globalCompositeOperation = 'destination-in';
    xctx.drawImage(cell, 0, 0);
    xctx.globalCompositeOperation = 'source-over';
    cctx.save();
    cctx.globalCompositeOperation = 'lighter';
    cctx.drawImage(scratch, 0, 0);
    // and the haze behind it, where the drawing leaves the cell clear
    cctx.globalCompositeOperation = 'destination-over';
    cctx.drawImage(off.canvas, 0, 0);
    cctx.restore();
    sctx.drawImage(cell, i * cellW, 0);
  }
  return { canvas: sheet, frames, cellW, cellH, boxW, boxH, pad, top };
}

function sized(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function context(c: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('no 2d context');
  return ctx;
}

// the lit edge, the shaded edge and the outline, made from the drawing's own shape
function finish(cell: HTMLCanvasElement, scratch: HTMLCanvasElement, paint: Paint, u: number, light: -1 | 1): void {
  const ctx = context(cell);
  const s = context(scratch);
  if ((paint.mode === 'silhouette' || paint.mode === 'painted') && paint.rim && paint.rimWidth > 0) {
    const r = paint.rimWidth * u;
    edgeOf(s, cell, -r * light, r * 0.6);
    tint(s, scratch, paint.rim);
    ctx.drawImage(scratch, 0, 0);
  }
  if (paint.mode === 'painted' && paint.shade) {
    const r = Math.max(1, paint.rimWidth * u * 2.2);
    edgeOf(s, cell, r * light, -r * 0.5);
    tint(s, scratch, paint.shade);
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.drawImage(scratch, 0, 0);
    ctx.restore();
  }
  if (paint.outline > 0) {
    const r = paint.outline * u;
    s.setTransform(1, 0, 0, 1, 0, 0);
    s.globalCompositeOperation = 'source-over';
    s.clearRect(0, 0, scratch.width, scratch.height);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      s.drawImage(cell, Math.cos(a) * r, Math.sin(a) * r);
    }
    tint(s, scratch, paint.ink);
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.drawImage(scratch, 0, 0);
    ctx.restore();
  }
}

// the part of the shape whose neighbour (dx, dy) away is empty: an edge facing that way
function edgeOf(s: CanvasRenderingContext2D, cell: HTMLCanvasElement, dx: number, dy: number): void {
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = 'source-over';
  s.clearRect(0, 0, cell.width, cell.height);
  s.drawImage(cell, 0, 0);
  s.globalCompositeOperation = 'destination-out';
  s.drawImage(cell, dx, dy);
  s.globalCompositeOperation = 'source-over';
}

function tint(s: CanvasRenderingContext2D, c: HTMLCanvasElement, colour: string): void {
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = colour;
  s.fillRect(0, 0, c.width, c.height);
  s.globalCompositeOperation = 'source-over';
}
