import { CanvasTexture, ClampToEdgeWrapping, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, type WebGLRenderer } from 'three';
import { framesOf, poseOf, rasterize } from '../kit/raster';
import type { KitArt, Paint } from '../kit/types';

/**
 * the kit's drawings made into textures: every frame of a pose packed into one atlas, built a
 * frame at a time (a few milliseconds a slice) so the page never stalls, then uploaded on its own
 * slice. one cache for the whole stage, keyed by everything that changes the pixels; each scene
 * that uses a sprite holds it, and a sprite no scene holds is freed.
 */
export interface Sprite {
  readonly key: string;
  readonly art: KitArt;
  readonly pose: string;
  readonly frames: number;
  readonly px: number;
  /** a far layer: one frame, cropped to its box across so it can repeat */
  readonly wide: boolean;
  tex: CanvasTexture | null;
  ready: boolean;
  cols: number;
  rows: number;
  /** one cell's size and the step between cells, in uv */
  cellU: number;
  cellV: number;
  strideU: number;
  strideV: number;
  /** the quad, per metre of the art's height: width and height in metres */
  rw: number;
  rh: number;
  /** the anchor inside the quad, uv from the bottom left */
  ax: number;
  ay: number;
  bytes: number;
  /** what it will take on the gpu, before it is built */
  readonly est: number;
  readonly users: Set<number>;
  // building
  next: number;
  canvas: HTMLCanvasElement | null;
  cellW: number;
  cellH: number;
  crop: number;
}

export interface SpriteReq {
  readonly art: KitArt;
  readonly pose?: string;
  readonly v?: Readonly<Record<string, string | number | boolean>>;
  readonly seed?: number;
  readonly paint: Paint;
  /** names the paint in the key (the style's id) */
  readonly paintId: string;
  readonly light: -1 | 1;
  /** the drawing box's height wanted on screen, drawing-buffer pixels */
  readonly px: number;
  readonly wide?: boolean;
  /** bytes this one sprite may take on the gpu, when less than the cache's own limit (a held drawing's frames) */
  readonly budget?: number;
}

/** what a request would become: its key, the height it is drawn at, and its bytes on the gpu */
export interface SpritePlan {
  readonly key: string;
  readonly pose: string;
  readonly px: number;
  readonly frames: number;
  readonly bytes: number;
}

// the last three only for far layers, which may be drawn up to 2048 across
export const BUCKETS = [32, 48, 64, 96, 128, 160, 192, 256, 320, 384, 448, 512, 640, 768, 896, 1024, 1280, 1536, 2048];
const GUTTER = 4;

/** the size a texture is drawn at: the smallest step at or above what the screen needs */
export function bucket(px: number, max = 1024): number {
  const want = Math.min(max, Math.max(32, px));
  for (const b of BUCKETS) if (b >= want) return Math.min(b, max);
  return max;
}

function keyOf(r: SpriteReq, pose: string, px: number): string {
  const v = r.v ? Object.keys(r.v).sort().map((k) => `${k}=${String(r.v![k])}`).join(',') : '';
  return `${r.art.id}|${pose}|${v}|${r.seed ?? 0}|${r.paintId}|${r.light}|${px}|${r.wide ? 'w' : ''}`;
}

// the cell rasterize() will make for a box this tall (its own sums, so the atlas can be laid out first)
function cellOf(art: KitArt, paint: Paint, px: number): { boxW: number; boxH: number; pad: number; cellW: number; cellH: number } {
  const boxH = Math.max(4, Math.round(px));
  const boxW = Math.max(4, Math.round(boxH * art.aspect));
  const u = boxH / 100;
  const pad = Math.ceil(Math.max(paint.rimWidth, paint.outline) * u + 2);
  return { boxW, boxH, pad, cellW: boxW + pad * 2, cellH: boxH + pad * 2 };
}

interface Building {
  readonly req: SpriteReq;
  readonly sprite: Sprite;
}

export class Sprites {
  private map = new Map<string, Sprite>();
  private building = new Map<string, Building>();
  private scratch: HTMLCanvasElement | null = null;
  /** bytes of texture on the gpu (estimated, mipmaps included) */
  bytes = 0;

  constructor(
    private renderer: WebGLRenderer,
    private maxSize: number,
    private maxWide: number,
    /** bytes one sprite may take on the gpu: a long walk cycle at full size steps down to fit */
    private budget = 64e6,
  ) {}

  /**
   * what a request would become, without making it: the size it steps down to so its atlas fits
   * the gpu and its budget, and the bytes it would take there. a scene sums these to keep inside
   * its own budget before it asks for anything (build.ts)
   */
  plan(req: SpriteReq): SpritePlan {
    const pose = poseOf(req.art, req.pose);
    let px = bucket(req.px, req.wide ? 2048 : 1024);
    const frames = req.wide ? 1 : framesOf(req.art, pose);
    const budget = Math.min(this.budget, req.budget ?? Infinity);
    let bytes = 0;
    // keep the atlas inside what the gpu takes: a long walk cycle at a big size steps down
    for (;;) {
      const c = cellOf(req.art, req.paint, px);
      if (req.wide) {
        bytes = c.boxW * c.cellH * 4 * 1.33;
        if (c.boxW <= this.maxWide || px <= 32) break;
      } else {
        const cols = Math.max(1, Math.min(frames, Math.floor((this.maxSize + GUTTER) / (c.cellW + GUTTER))));
        const rows = Math.ceil(frames / cols);
        bytes = cols * (c.cellW + GUTTER) * rows * (c.cellH + GUTTER) * 4 * 1.33;
        if ((rows * (c.cellH + GUTTER) <= this.maxSize && c.cellW <= this.maxSize && bytes <= budget) || px <= 32) break;
      }
      px = Math.max(32, Math.floor(px * 0.8));
    }
    return { key: keyOf(req, pose, px), pose, px, frames, bytes };
  }

  /** the sprite for a request, held by `user` (a scene's own number); built later by pump() */
  get(req: SpriteReq, user: number): Sprite {
    const { key, pose, px, frames, bytes } = this.plan(req);
    let s = this.map.get(key);
    if (!s) {
      s = {
        key,
        art: req.art,
        pose,
        frames,
        px,
        wide: !!req.wide,
        tex: null,
        ready: false,
        cols: 1,
        rows: 1,
        cellU: 1,
        cellV: 1,
        strideU: 1,
        strideV: 1,
        rw: req.art.aspect,
        rh: 1,
        ax: req.art.anchor[0],
        ay: 1 - req.art.anchor[1],
        bytes: 0,
        est: Math.round(bytes),
        users: new Set(),
        next: 0,
        canvas: null,
        cellW: 0,
        cellH: 0,
        crop: 0,
      };
      this.map.set(key, s);
      this.building.set(key, { req: { ...req, px }, sprite: s });
    }
    s.users.add(user);
    return s;
  }

  /** let go of every sprite a scene held; those nobody holds are freed */
  release(user: number): void {
    for (const [key, s] of this.map) {
      if (!s.users.delete(user) || s.users.size) continue;
      this.free(key, s);
    }
  }

  /** bytes on the gpu of every sprite a scene holds, those still being built at what they will take */
  bytesOf(user: number): number {
    let n = 0;
    for (const s of this.map.values()) if (s.users.has(user)) n += s.ready ? s.bytes : s.est;
    return n;
  }

  /** how far a scene's sprites are built: done and total slices */
  progress(user: number): { done: number; total: number } {
    let done = 0;
    let total = 0;
    for (const s of this.map.values()) {
      if (!s.users.has(user)) continue;
      // each frame is a slice, and the upload is one more
      total += s.frames + 1;
      done += s.ready ? s.frames + 1 : s.next;
    }
    return { done, total };
  }

  /** whether every sprite a scene holds is ready */
  readyFor(user: number): boolean {
    for (const s of this.map.values()) if (s.users.has(user) && !s.ready) return false;
    return true;
  }

  get pending(): number {
    return this.building.size;
  }

  /**
   * build for about `budget` milliseconds, the most wanted sprites first (lower rank first).
   * returns whether any work is left
   */
  pump(budget: number, rank: (s: Sprite) => number): boolean {
    const end = performance.now() + budget;
    while (this.building.size && performance.now() < end) {
      let best: Building | null = null;
      let bestRank = Infinity;
      for (const b of this.building.values()) {
        const r = rank(b.sprite);
        if (r < bestRank) {
          bestRank = r;
          best = b;
        }
      }
      if (!best) break;
      this.step(best);
    }
    return this.building.size > 0;
  }

  private step(b: Building): void {
    try {
      this.stepOf(b);
    } catch (e) {
      // a drawing that throws is left out (its cast stays hidden); the rest of the scene goes on
      if (import.meta.env.DEV) console.warn(`stage: could not draw ${b.sprite.key}`, e);
      const s = b.sprite;
      if (s.canvas) {
        s.canvas.width = 1;
        s.canvas.height = 1;
      }
      s.canvas = null;
      s.tex = null;
      s.ready = true;
      this.building.delete(s.key);
    }
  }

  private stepOf(b: Building): void {
    const s = b.sprite;
    const r = b.req;
    if (s.next < s.frames) {
      this.drawFrame(r, s, s.next);
      s.next++;
      return;
    }
    // the last slice: the upload, on its own, since a big atlas takes a while to go up
    const tex = new CanvasTexture(s.canvas!);
    tex.colorSpace = NoColorSpace;
    tex.premultiplyAlpha = true;
    tex.generateMipmaps = true;
    tex.minFilter = LinearMipmapLinearFilter;
    tex.magFilter = LinearFilter;
    tex.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
    // the kit's far layers are drawn to tile: their left and right edges meet
    tex.wrapS = s.wide ? RepeatWrapping : ClampToEdgeWrapping;
    tex.wrapT = ClampToEdgeWrapping;
    this.renderer.initTexture(tex);
    s.bytes = Math.round(s.canvas!.width * s.canvas!.height * 4 * 1.33);
    this.bytes += s.bytes;
    // the pixels are on the gpu now; the canvas's own memory can go (a lost context rebuilds
    // from the story, not from these)
    s.canvas!.width = 1;
    s.canvas!.height = 1;
    s.canvas = null;
    s.tex = tex;
    s.ready = true;
    this.building.delete(s.key);
  }

  private drawFrame(r: SpriteReq, s: Sprite, frame: number): void {
    const scratch = (this.scratch ??= document.createElement('canvas'));
    const ras = rasterize(r.art, { pose: s.pose, v: r.v, seed: r.seed, paint: r.paint, light: r.light, px: s.px, frame: s.wide ? 0 : frame, into: scratch });
    if (frame === 0) {
      // lay the atlas out from the first frame's own measure
      // a wide layer loses a sliver at each side: where the drawing is cut, its lit edge and
      // outline run down the cut and would show as a bright seam between copies
      const crop = s.wide ? Math.min(Math.floor(ras.boxW / 8), Math.ceil(Math.max(r.paint.rimWidth, r.paint.outline) * (ras.boxH / 100) + 2)) : 0;
      s.crop = crop;
      const cellW = s.wide ? ras.boxW - crop * 2 : ras.cellW;
      const cellH = ras.cellH;
      const cols = s.wide ? 1 : Math.max(1, Math.min(s.frames, Math.floor((this.maxSize + GUTTER) / (cellW + GUTTER))));
      const rows = Math.ceil(s.frames / cols);
      const W = cols * (cellW + GUTTER) - GUTTER;
      const H = rows * (cellH + GUTTER) - GUTTER;
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      s.canvas = c;
      s.cellW = cellW;
      s.cellH = cellH;
      s.cols = cols;
      s.rows = rows;
      s.cellU = cellW / W;
      s.cellV = cellH / H;
      s.strideU = (cellW + GUTTER) / W;
      s.strideV = (cellH + GUTTER) / H;
      // the quad covers the whole cell (the pad holds lit edges and outlines); a wide layer
      // drops the pad across so its copies meet
      const perM = 1 / ras.boxH;
      s.rw = cellW * perM;
      s.rh = cellH * perM;
      const padX = s.wide ? 0 : ras.pad;
      s.ax = (padX + r.art.anchor[0] * ras.boxW) / cellW;
      s.ay = 1 - (ras.pad + r.art.anchor[1] * ras.boxH) / cellH;
    }
    const ctx = s.canvas!.getContext('2d')!;
    const col = frame % s.cols;
    const row = Math.floor(frame / s.cols);
    const x = col * (s.cellW + GUTTER);
    const y = row * (s.cellH + GUTTER);
    if (s.wide) ctx.drawImage(ras.canvas, ras.pad + s.crop, 0, s.cellW, ras.cellH, x, y, s.cellW, ras.cellH);
    else ctx.drawImage(ras.canvas, 0, 0, ras.cellW, ras.cellH, x, y, ras.cellW, ras.cellH);
  }

  private free(key: string, s: Sprite): void {
    if (s.tex) {
      s.tex.dispose();
      this.bytes -= s.bytes;
    }
    if (s.canvas) {
      s.canvas.width = 1;
      s.canvas.height = 1;
    }
    s.tex = null;
    s.canvas = null;
    s.ready = false;
    this.map.delete(key);
    this.building.delete(key);
  }

  get size(): number {
    return this.map.size;
  }

  dispose(): void {
    for (const [key, s] of [...this.map]) this.free(key, s);
    this.bytes = 0;
  }
}
