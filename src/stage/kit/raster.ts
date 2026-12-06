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
  const boxH = Math.max(4, Math.round(o.px));
  const boxW = Math.max(4, Math.round(boxH * art.aspect));
  const u = boxH / 100;
  const paint = o.paint;
  const light = o.light ?? 1;
  const pad = Math.ceil(Math.max(paint.rimWidth, paint.outline) * u + 2);
  const cellW = boxW + pad * 2;
  const cellH = boxH + pad * 2;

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
  // glows go here and are laid on after the edges and the outline, which would ring them in ink
  const glows = document.createElement('canvas');
  glows.width = cellW;
  glows.height = cellH;
  const gctx = context(glows);

  for (let i = 0; i < frames; i++) {
    const frame = only >= 0 ? only : i;
    cctx.setTransform(1, 0, 0, 1, 0, 0);
    cctx.clearRect(0, 0, cellW, cellH);
    gctx.setTransform(1, 0, 0, 1, 0, 0);
    gctx.clearRect(0, 0, cellW, cellH);
    cctx.setTransform(u, 0, 0, u, pad, pad);
    gctx.setTransform(u, 0, 0, u, pad, pad);
    art.draw(makePen(cctx, paint, u, gctx), { pose, frame, frames: total, v: o.v ?? {}, seed: o.seed ?? 0, light });
    cctx.setTransform(1, 0, 0, 1, 0, 0);
    gctx.setTransform(1, 0, 0, 1, 0, 0);
    finish(cell, scratch, paint, u, light);
    cctx.save();
    cctx.globalCompositeOperation = 'lighter';
    cctx.drawImage(glows, 0, 0);
    cctx.restore();
    sctx.drawImage(cell, i * cellW, 0);
  }
  return { canvas: sheet, frames, cellW, cellH, boxW, boxH, pad };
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
