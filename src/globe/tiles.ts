// the planet's surface as a quadtree of plate-carrée tiles. each frame picks the tiles the
// view needs (fine where the camera is close, coarse at the limb), streams their images in,
// and draws every patch with the best texture already loaded: a parent's quarter stands in
// for a child that hasn't arrived, so the globe never shows a hole, only a moment of softness

import {
  BufferAttribute,
  BufferGeometry,
  ClampToEdgeWrapping,
  Frustum,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  NoColorSpace,
  RedFormat,
  SRGBColorSpace,
  ShaderMaterial,
  Sphere,
  Texture,
  Vector3,
  type IUniform,
} from 'three';
import { GLOBE_FRAG, GLOBE_VERT } from './shaders';
import type { GlobeCamera } from './camera';
import { tileUrl } from '../lib/earlyEarth';
import { Breaker, LoadError, TILE_MAX_BYTES, TILE_WAIT_MS, checkTile, fetchBytes, retryIn } from './fetching';

export interface TileBox {
  level: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  /** a terrain box's slopes are this many px a side, where they are finer than the manifest's own */
  slope?: number;
}

export interface EarthManifest {
  /** names this set of tiles (src/lib/earlyEarth.ts tileUrl) */
  rev: string;
  tile: number;
  slopeK: number;
  color: { global: number; boxes: TileBox[] };
  terrain: { global: number; boxes: TileBox[] };
}

const D2R = Math.PI / 180;
const GRID = 32;

// what this engine can draw, which is less than a manifest can say. scripts/build-earth.mjs
// writes 512 px tiles (TILE there), whole-planet levels to 4 and boxes to 6; the limits leave it
// room to grow. geoOf() packs x into ten bits, so level 9 is the deepest it can tell apart
const TILE_PX = 512;
// a terrain tile's slopes: 256 px a side, beside each other over the water mask, or (in a box that
// says so) 512, one above the other over it
const SLOPE_PX = 256;
const MAX_GLOBAL = 6;
const MAX_BOX_LEVEL = 9;

/**
 * a manifest this engine can honour. it is built into the globe's code (earth.gen.json), so it is
 * asked at test time: another tile size (every real tile would then be the wrong size), levels
 * nobody built (each a request that can only fail), or a relief scale outside anything the shader
 * was written for fails the tests rather than the visit
 */
export function validManifest(m: unknown): m is EarthManifest {
  const int = (n: unknown, lo: number, hi: number) => Number.isInteger(n) && (n as number) >= lo && (n as number) <= hi;
  const spec = (s: unknown) => {
    const o = s as EarthManifest['color'] | null;
    return (
      !!o &&
      int(o.global, 0, MAX_GLOBAL) &&
      Array.isArray(o.boxes) &&
      o.boxes.length <= 64 &&
      o.boxes.every((b) => !!b && int(b.level, 0, MAX_BOX_LEVEL) && int(b.x0, 0, 2 ** (b.level + 1) - 1) && int(b.x1, b.x0, 2 ** (b.level + 1) - 1) && int(b.y0, 0, 2 ** b.level - 1) && int(b.y1, b.y0, 2 ** b.level - 1) && (b.slope === undefined || b.slope === SLOPE_PX || b.slope === TILE_PX))
    );
  };
  const o = m as EarthManifest | null;
  return !!o && o.tile === TILE_PX && typeof o.rev === 'string' && /^[0-9a-f]{8}$/.test(o.rev) && typeof o.slopeK === 'number' && o.slopeK >= 1 && o.slopeK <= 200 && spec(o.color) && spec(o.terrain);
}

export function tileBounds(L: number, x: number, y: number) {
  const d = 180 / 2 ** L;
  return { lon0: -180 + x * d, lat0: 90 - y * d, deg: d };
}

// slopes' side, the north slope's corner (x, y), the tile's height
const BESIDE = [SLOPE_PX, SLOPE_PX, 0, SLOPE_PX + TILE_PX];
const STACKED = [TILE_PX, 0, TILE_PX, TILE_PX * 3];

function key(L: number, x: number, y: number) {
  return `${L}/${x}/${y}`;
}

interface TileGeo {
  b: { lon0: number; lat0: number; deg: number };
  pts: Vector3[];
  center: Vector3;
  radius: number;
  sphere: Sphere;
  ahead: Sphere;
}

interface Entry {
  level: number;
  state: 'loading' | 'ready' | 'failed';
  tex?: Texture;
  used: number;
  /** when the view last wanted it (performance.now) */
  seen: number;
  /** lower goes first; refreshed every frame the tile is wanted */
  pri: number;
  /** handed to the renderer at least once, so its upload is paid for */
  shown?: boolean;
  /** the whole-planet tiles: never dropped from the queue, whatever the view */
  keep?: boolean;
  tries?: number;
  retryAt?: number;
  /** given up on: out of tries, or an answer that asking again won't change (fetching.ts) */
  dead?: boolean;
}

// the server is an ocean away: six at a time spent most of a view's wait on the round trips
const MAX_INFLIGHT = 10;
// while the camera flies, most of what it passes over is gone before it would be drawn. the tiles held
// for where it lands are not: they go out as ever
const MAX_INFLIGHT_PASSING = 4;
// and while the color of a view is still coming, its relief takes only this many: asked for side by
// side, the bigger files held the color back and a step came sharp half as late again
const MAX_INFLIGHT_YIELDING = 3;
// what is remembered about failed tiles after the cache has let them go. a few thousand keys at
// most; past that it starts over, and the breaker still limits what a failing server is sent
const MAX_REMEMBERED = 5000;
// a flight passes over hundreds of tiles it never stops to look at. a queued tile the view
// hasn't wanted for this long is dropped before it costs a download and an upload (ten event
// steps used to upload 847 tiles, most of them for views already gone)
const STALE_MS = 350;
// a texture's first use uploads it, and a burst of arrivals in one frame shows as a hitch; past
// this many a frame, the parent's texture stands in for a frame longer. one of relief: over the old
// world it is three times a color tile, in a single channel the browser has to pick out by hand
const MAX_FRESH = { color: 2, terrain: 1 };

export class TileSource {
  private cache = new Map<string, Entry>();
  /** tiles given up on. trim() forgets a failed tile as soon as the view moves on, and coming
   *  back used to start its five tries again, so a failing set was asked for over and over */
  private dead = new Set<string>();
  /** the tries and the wait of a failed tile that trim() let go, for when it's wanted again */
  private tried = new Map<string, { tries: number; retryAt: number }>();
  private breaker = new Breaker();
  /** the pause has been reported, and nothing has loaded since */
  private warned = false;
  private queue: { L: number; x: number; y: number; k: string; e: Entry }[] = [];
  private inflight = 0;
  private fresh = 0;
  /** the camera is on its way somewhere: fewer requests at once for what it passes over */
  private flying = false;
  /** another source's tiles go first */
  yielding = false;
  /** tiles asked for and not here yet */
  get waiting() {
    return this.inflight + this.queue.length;
  }
  /** distinct tiles the view used this frame */
  private wantedNow = 0;
  /** when the view last asked for tiles: staleness is measured from here, not the clock, so a
   *  still view (the loop parked) keeps its queue */
  private viewAt = 0;
  /** some entry is held for a flight (seen lies in the future) */
  private holding = false;
  /** a loaded texture waited for its upload this frame, so another frame is needed */
  deferred = false;
  /** textures sent to the GPU for the first time this frame */
  get uploaded() {
    return this.fresh;
  }
  frame = 0;
  onLoad: () => void = () => {};
  /** one of the two whole-planet pictures has landed, its pixels still at hand */
  onBase: (x: number, image: ImageBitmap | HTMLImageElement) => void = () => {};

  private deepest: number;

  constructor(
    private spec: { global: number; boxes: TileBox[] },
    private kind: 'color' | 'terrain',
    private anisotropy: number,
    private budget: number,
    /** tiles kept beyond what's on screen, so stepping back to a nearby view needn't fetch again */
    private history: number
  ) {
    this.deepest = spec.boxes.reduce((m, b) => Math.max(m, b.level), spec.global);
  }

  private boxAt(L: number, x: number, y: number) {
    return this.spec.boxes.find((b) => b.level === L && x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
  }

  has(L: number, x: number, y: number) {
    return L <= this.spec.global || !!this.boxAt(L, x, y);
  }

  /** relief as fine as the color over it (elsewhere its slopes are half that) */
  fine(L: number, x: number, y: number) {
    return this.boxAt(L, x, y)?.slope === TILE_PX;
  }

  /** the height a tile's image must have (all are TILE_PX wide): anything else is a damaged file */
  private heightOf(L: number, x: number, y: number) {
    if (this.kind === 'color') return TILE_PX;
    return this.fine(L, x, y) ? TILE_PX * 3 : SLOPE_PX + TILE_PX;
  }

  maxLevel() {
    return this.deepest;
  }

  /**
   * the flight these tiles were held for was cut short (a drag, a jump, another flight): they
   * go back to waiting their turn, and drop out if no view wants them. without this an abandoned
   * destination kept downloading ahead of the view the reader had moved to
   */
  release() {
    if (!this.holding) return;
    const now = performance.now();
    for (const e of this.cache.values()) {
      if (e.seen > now && !e.keep) {
        e.seen = now;
        e.pri = Infinity;
      }
    }
    this.holding = false;
  }

  /** a new frame: the upload allowance starts again */
  begin(frame: number, flying = false) {
    this.frame = frame;
    this.flying = flying;
    this.wantedNow = 0;
    this.viewAt = performance.now();
    this.fresh = 0;
    this.deferred = false;
  }

  /** landed, or failed for good */
  settled(L: number, x: number, y: number) {
    const e = this.cache.get(key(L, x, y));
    return !!e && (e.state === 'ready' || !!e.dead);
  }

  /** the deepest loaded texture covering this tile, and where this tile sits inside it */
  best(L: number, x: number, y: number): { tex: Texture; uv: [number, number, number, number] } | null {
    for (let l = L, tx = x, ty = y; l >= 0; l--, tx >>= 1, ty >>= 1) {
      const e = this.cache.get(key(l, tx, ty));
      if (e?.state === 'ready' && e.tex) {
        if (!e.shown) {
          // the two coarsest levels always go straight up, so the planet is never left bare
          if (this.fresh >= MAX_FRESH[this.kind] && l > 1) {
            this.deferred = true;
            continue;
          }
          e.shown = true;
          this.fresh++;
        }
        e.used = this.frame;
        const n = 2 ** (L - l);
        const s = 1 / n;
        return { tex: e.tex, uv: [(x - tx * n) * s, (y - ty * n) * s, s, s] };
      }
    }
    return null;
  }

  ready(L: number, x: number, y: number) {
    return this.cache.get(key(L, x, y))?.state === 'ready';
  }

  /**
   * queues what's missing; pump() sends it, once a frame, after every patch has had its say.
   * hold keeps a tile in the queue until that time even if no view wants it (a flight's
   * destination); keep holds it for good (the whole-planet tiles)
   */
  want(L: number, x: number, y: number, pri: number, hold?: number, keep = false) {
    const now = performance.now();
    const seen = Math.max(now, hold ?? 0);
    if (seen > now) this.holding = true;
    // fetch the chain from the coarsest missing ancestor down, so something always lands first.
    // close in, the level just above the one wanted is passed over: it would stand for a moment and
    // cost a quarter as much again as the tiles it stands in for. not once the wanted one has failed:
    // then it is what stands there
    let top = L;
    while (!this.has(top, x >> (L - top), y >> (L - top))) top--;
    const last = key(top, x >> (L - top), y >> (L - top));
    const failed = this.cache.get(last)?.state === 'failed' || this.dead.has(last) || this.tried.has(last);
    for (let l = 0; l <= top; l++) {
      if (l > 2 && l === top - 1 && !failed) continue;
      const s = L - l;
      const tx = x >> s;
      const ty = y >> s;
      const k = key(l, tx, ty);
      const p = pri + l * 1000;
      const e = this.cache.get(k);
      if (e) {
        // the priority is the view's, so it's refreshed every frame: the closest patch that
        // wants a tile this frame sets it
        if (e.used !== this.frame) this.wantedNow++;
        e.pri = e.used === this.frame ? Math.min(e.pri, p) : p;
        e.used = this.frame;
        e.seen = Math.max(e.seen, seen);
        if (keep) e.keep = true;
        if (e.state === 'failed' && !e.dead && now >= (e.retryAt ?? 0)) {
          e.state = 'loading';
          this.queue.push({ L: l, x: tx, y: ty, k, e });
        }
        continue;
      }
      // given up on earlier: its parent's texture stands in, as it did then
      if (this.dead.size && this.dead.has(k)) continue;
      const n: Entry = { level: l, state: 'loading', used: this.frame, seen, pri: p, keep };
      // failed earlier and dropped from the cache since: it carries on from where it was
      const past = this.tried.size ? this.tried.get(k) : undefined;
      if (past) {
        this.tried.delete(k);
        n.tries = past.tries;
        n.retryAt = past.retryAt;
        if (now < past.retryAt) n.state = 'failed';
      }
      this.wantedNow++;
      this.cache.set(k, n);
      if (n.state === 'loading') this.queue.push({ L: l, x: tx, y: ty, k, e: n });
    }
  }

  pump() {
    if (this.inflight >= MAX_INFLIGHT || !this.queue.length) return;
    const cutoff = this.viewAt - STALE_MS;
    this.queue = this.queue.filter((j) => {
      if (this.cache.get(j.k) !== j.e || j.e.state !== 'loading') return false;
      if (j.e.keep || j.e.seen >= cutoff) return true;
      // never asked for, so forgotten; a tile that already failed keeps its count of tries
      if (j.e.tries) {
        j.e.state = 'failed';
        j.e.retryAt = 0;
      } else this.cache.delete(j.k);
      return false;
    });
    this.queue.sort((a, b) => a.e.pri - b.e.pri);
    // a source that keeps failing is left alone for a while, then asked for one tile at a time
    // until one lands. the whole-planet tiles go regardless: they are few, their tries are
    // counted, and they decide whether there is a globe at all
    const now = performance.now();
    const room = this.breaker.allow(now, this.yielding ? MAX_INFLIGHT_YIELDING : MAX_INFLIGHT);
    const passing = this.flying ? Math.min(room, MAX_INFLIGHT_PASSING) : room;
    for (let i = 0; i < this.queue.length && this.inflight < MAX_INFLIGHT; ) {
      const job = this.queue[i];
      if (this.inflight >= (job.e.seen > now ? room : passing) && !job.e.keep) {
        i++;
        continue;
      }
      this.queue.splice(i, 1);
      this.inflight++;
      this.load(job.L, job.x, job.y).finally(() => {
        this.inflight--;
        this.pump();
      });
    }
  }

  private async load(L: number, x: number, y: number) {
    const k = key(L, x, y);
    const entry = this.cache.get(k);
    if (!entry) return;
    try {
      const height = this.heightOf(L, x, y);
      const bmp = await decode(tileUrl(this.kind === 'color' ? 'c' : 't', L, x, y), [TILE_PX, height]);
      // the header was checked before decoding; this is the decoder's own word on it
      if (bmp.width !== TILE_PX || bmp.height !== height) {
        if ('close' in bmp) bmp.close();
        throw new LoadError('content', 0, `tile ${L}/${x}/${y} is ${bmp.width}x${bmp.height}`);
      }
      const tex = new Texture(bmp as unknown as HTMLImageElement);
      tex.flipY = false;
      tex.wrapS = tex.wrapT = ClampToEdgeWrapping;
      if (this.kind === 'color') {
        tex.colorSpace = SRGBColorSpace;
        tex.generateMipmaps = true;
        tex.minFilter = LinearMipmapLinearFilter;
        tex.anisotropy = this.anisotropy;
      } else {
        // three planes packed in one image, so no mipmaps: they'd bleed into each other
        tex.colorSpace = NoColorSpace;
        tex.format = RedFormat;
        tex.generateMipmaps = false;
        tex.minFilter = LinearFilter;
        // where its planes are, for the shader (uTerrainAt): kept here, since the image itself is let go once uploaded
        tex.userData.at = height === TILE_PX * 3 ? STACKED : BESIDE;
      }
      tex.magFilter = LinearFilter;
      tex.needsUpdate = true;
      // once the pixels are on the GPU the decoded copy is dead weight (a megabyte a tile, a
      // few hundred megabytes at the cache's limit). a lost context mounts a fresh globe, so
      // nothing ever uploads it twice
      if ('close' in bmp) tex.onUpdate = () => bmp.close();
      if (this.cache.get(k) !== entry) {
        if ('close' in bmp) bmp.close();
        return;
      }
      entry.tex = tex;
      entry.state = 'ready';
      if (L === 0) this.onBase(x, bmp);
      this.breaker.ok();
      this.warned = false;
      this.onLoad();
    } catch (err) {
      // a source thrown away while this was on its way has nobody left to tell
      if (this.cache.get(k) !== entry) return;
      entry.state = 'failed';
      entry.tries = (entry.tries ?? 0) + 1;
      const now = performance.now();
      const wait = retryIn(err, entry.tries);
      if (wait === null) {
        entry.dead = true;
        if (this.dead.size >= MAX_REMEMBERED) this.dead.clear();
        this.dead.add(k);
      } else {
        entry.retryAt = now + wait;
        // the render loop sleeps when nothing changes, so wake it when the tile is due again
        setTimeout(() => this.onLoad(), wait + 20);
      }
      if (this.breaker.fail(now)) {
        // said once per outage, not once per tile
        if (!this.warned) console.warn(`globe: ${this.kind} tiles keep failing; asking again every ${this.breaker.pauseMs / 1000} seconds until one loads`);
        this.warned = true;
        setTimeout(() => this.onLoad(), this.breaker.pauseMs + 20);
      }
      // and draw once now, so a tile that has just been given up on is noticed
      this.onLoad();
    }
  }

  /** something is still on its way for this tile or one of its ancestors */
  pending(L: number, x: number, y: number) {
    for (let l = L, tx = x, ty = y; l >= 0; l--, tx >>= 1, ty >>= 1) {
      if (this.cache.get(key(l, tx, ty))?.state === 'loading') return true;
    }
    return false;
  }

  /** tried and given up on */
  gaveUp(L: number, x: number, y: number) {
    return !!this.cache.get(key(L, x, y))?.dead;
  }

  /**
   * forget what hasn't been drawn for a while (coarsest levels never), down to what the view
   * uses plus a little history. a fixed budget below the working set used to evict everything
   * off screen every frame, so moving between two nearby events fetched, decoded and uploaded
   * half of what it showed all over again
   */
  trim() {
    const keep = Math.max(this.budget, this.wantedNow + this.history);
    if (this.cache.size <= keep) return;
    const now = performance.now();
    // what a flight on its way has asked for is kept until it's due to land
    const old: [string, Entry][] = [];
    for (const [k, e] of this.cache) {
      if (e.level > 2 && e.state !== 'loading' && e.used < this.frame - 2 && e.seen <= now) old.push([k, e]);
    }
    old.sort((a, b) => a[1].used - b[1].used);
    for (const [k, e] of old.slice(0, this.cache.size - keep)) {
      e.tex?.dispose();
      const img = e.tex?.image as ImageBitmap | HTMLImageElement | undefined;
      if (img && 'close' in img) img.close();
      this.cache.delete(k);
      // a tile part of the way through its tries keeps its place in them (the ones given up on
      // are already in dead)
      if (e.state === 'failed' && !e.dead && e.tries) {
        if (this.tried.size >= MAX_REMEMBERED) this.tried.clear();
        this.tried.set(k, { tries: e.tries, retryAt: e.retryAt ?? 0 });
      }
    }
  }

  dispose() {
    for (const e of this.cache.values()) e.tex?.dispose();
    this.cache.clear();
    this.queue = [];
  }
}

// decoded off the main thread where the browser can; older engines that reject the options
// (or lack createImageBitmap) fall back to a plain image from the same origin, which the
// strict CSP allows where a blob: URL would not be
let bitmapOptions = true;
// createImageBitmap has decoded a tile here, so a blob it refuses from now on is a damaged
// file, not an engine that can't read blobs, and no image element asks for it a second time
let bitmapWorks = false;
async function decode(url: string, size: [number, number]): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    // a failed request is the tile's failure (the retry rule decides what happens next), and
    // so is a body that isn't the tile: nothing is decoded, or asked for again as an image,
    // until the first bytes say it is a WebP of the right size
    const bytes = await fetchBytes(url, TILE_WAIT_MS, TILE_MAX_BYTES);
    checkTile(bytes, size[0], size[1]);
    const blob = new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'image/webp' });
    try {
      let bmp: ImageBitmap | null = null;
      if (bitmapOptions) {
        try {
          bmp = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
        } catch {
          bitmapOptions = false;
        }
      }
      bmp ??= await createImageBitmap(blob);
      bitmapWorks = true;
      return bmp;
    } catch {
      if (bitmapWorks) throw new LoadError('decode');
      /* fall through to an image element */
    }
  }
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  // an image element has no time limit of its own
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      img.decode(),
      new Promise<never>((_, no) => {
        timer = setTimeout(() => no(new LoadError('timeout')), TILE_WAIT_MS);
      }),
    ]);
  } catch (e) {
    // stops the download if it is still going
    img.src = '';
    throw e instanceof LoadError ? e : new LoadError('decode');
  } finally {
    clearTimeout(timer);
  }
  return img;
}

function gridGeometry(): BufferGeometry {
  const pos: number[] = [];
  const grid: number[] = [];
  const skirt: number[] = [];
  const index: number[] = [];
  const n = GRID;
  for (let j = 0; j <= n; j++) {
    for (let i = 0; i <= n; i++) {
      grid.push(i / n, j / n);
      skirt.push(0);
      pos.push(0, 0, 0);
    }
  }
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i;
      const b = a + 1;
      const c = a + n + 1;
      const d = c + 1;
      index.push(a, c, b, b, c, d);
    }
  }
  // one skirt strip per edge
  const edge = (pts: number[]) => {
    const start = grid.length / 2;
    for (const p of pts) {
      grid.push(grid[p * 2], grid[p * 2 + 1]);
      skirt.push(1);
      pos.push(0, 0, 0);
    }
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k];
      const b = pts[k + 1];
      const a2 = start + k;
      const b2 = start + k + 1;
      index.push(a, b, a2, b, b2, a2);
    }
  };
  const row = (j: number) => Array.from({ length: n + 1 }, (_, i) => j * (n + 1) + i);
  const col = (i: number) => Array.from({ length: n + 1 }, (_, j) => j * (n + 1) + i);
  edge(row(0));
  edge(row(n).reverse());
  edge(col(0).reverse());
  edge(col(n));
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('grid', new BufferAttribute(new Float32Array(grid), 2));
  g.setAttribute('skirt', new BufferAttribute(new Float32Array(skirt), 1));
  g.setIndex(index);
  // positions are computed in the vertex shader, so bounds can't come from the buffer
  g.boundingSphere = new Sphere(new Vector3(), 1.01);
  return g;
}

export class TileLayer {
  readonly color: TileSource;
  readonly terrain: TileSource;
  private geom = gridGeometry();
  private pool: Mesh[] = [];
  readonly meshes: Mesh[] = [];
  private frustum = new Frustum();
  private viewProj = new Matrix4();
  private camDir = new Vector3();
  private geo = new Map<number, TileGeo>();
  private preloaded = false;
  frame = 0;
  /** css px per texel above which a tile splits; lower is sharper and hungrier */
  sharpness = 0.85;
  /** the same for relief over the old world, which is as fine as the color there and three times the
   *  file: it stays a level behind until its grain would show, on a dense screen a little sooner. asked
   *  of the screen each time, since a window can be dragged to another */
  private get grain() {
    return typeof devicePixelRatio === 'number' && devicePixelRatio < 1.5 ? 1.25 : 1;
  }

  constructor(
    readonly manifest: EarthManifest,
    private shared: Record<string, IUniform>,
    anisotropy: number,
    onLoad: () => void,
    small: boolean
  ) {
    // a colour tile with its mipmaps is about 1.4 MB of GPU memory, a terrain tile 0.4 MB, or 0.8
    // over the old world, so fewer of those are kept. a phone's view used about 100 of each (some 180 MB), so a phone asks for slightly coarser
    // tiles (a texel may cover a whole css pixel rather than 0.85 of one), which cuts that by
    // about a quarter, and keeps less history
    if (small) this.sharpness = 1;
    this.color = new TileSource(manifest.color, 'color', anisotropy, small ? 48 : 120, small ? 32 : 64);
    // three planes packed in one image: the two slopes, then the water mask
    this.terrain = new TileSource(manifest.terrain, 'terrain', 1, small ? 32 : 96, small ? 16 : 48);
    this.color.onLoad = onLoad;
    this.terrain.onLoad = onLoad;
  }

  /** the two hemispheres and their children, enough to draw a whole planet at once */
  preload() {
    // kept in the queue whatever the view: on a slow first load the far side's tiles would
    // otherwise go stale before the loop has started asking for them
    for (let x = 0; x < 2; x++) {
      this.color.want(0, x, 0, 0, undefined, true);
      this.terrain.want(0, x, 0, 0, undefined, true);
    }
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 4; x++) {
        this.color.want(1, x, y, 1, undefined, true);
        this.terrain.want(1, x, y, 1, undefined, true);
      }
    }
    this.pump();
  }

  /** sends what's queued, the color ahead of the relief */
  private pump() {
    this.color.pump();
    this.terrain.yielding = this.color.waiting > 0;
    this.terrain.pump();
  }

  /** where a tile sits on the sphere never changes, so it's worked out once per tile */
  private geoOf(L: number, x: number, y: number): TileGeo {
    const k = L * 1048576 + y * 1024 + x;
    let g = this.geo.get(k);
    if (g) return g;
    const b = tileBounds(L, x, y);
    // nine points of the tile: corners, edge middles, centre
    const pts: Vector3[] = [];
    for (let j = 0; j <= 2; j++) {
      for (let i = 0; i <= 2; i++) {
        const lon = (b.lon0 + (b.deg * i) / 2) * D2R;
        const lat = (b.lat0 - (b.deg * j) / 2) * D2R;
        const c = Math.cos(lat);
        pts.push(new Vector3(c * Math.sin(lon), Math.sin(lat), c * Math.cos(lon)));
      }
    }
    const center = pts[4];
    let radius = 0;
    for (const p of pts) radius = Math.max(radius, Math.acos(Math.min(1, Math.max(-1, p.dot(center)))));
    // from level two on, the farthest corners bound the spherical cap. allow for the skirts inside it
    const sphere = new Sphere(center.clone().multiplyScalar(Math.cos(Math.min(radius, Math.PI / 2))), Math.sin(Math.min(radius, Math.PI / 2)) + 0.0041);
    // ask for a little beyond the window so dragging in either direction finds sharp ground
    const ahead = new Sphere(sphere.center, Math.sin(Math.min(radius + 0.05, Math.PI / 2)) + 0.02);
    g = { b, pts, center, radius, sphere, ahead };
    // a long session can visit thousands of tiles; starting over now and then costs nothing
    if (this.geo.size > 6000) this.geo.clear();
    this.geo.set(k, g);
    return g;
  }

  /** a throwaway patch, so the planet's (large) shader can compile before the first frame */
  warmup(): Mesh {
    const m = new Mesh(this.geom, this.material());
    m.frustumCulled = false;
    return m;
  }

  baseReady() {
    return this.color.ready(0, 0, 0) && this.color.ready(0, 1, 0);
  }

  /** the whole-planet imagery couldn't be fetched, after every retry */
  baseFailed() {
    return this.color.gaveUp(0, 0, 0) || this.color.gaveUp(0, 1, 0);
  }

  private material(): ShaderMaterial {
    return new ShaderMaterial({
      vertexShader: GLOBE_VERT,
      fragmentShader: GLOBE_FRAG,
      uniforms: {
        ...this.shared,
        uRect: { value: [0, 0, 0, 0] },
        uColor: { value: null },
        uColorUV: { value: [0, 0, 1, 1] },
        uTerrain: { value: null },
        uTerrainUV: { value: [0, 0, 1, 1] },
        uTerrainAt: { value: BESIDE },
        uHasTerrain: { value: 0 },
      },
    });
  }

  /** the patches a camera needs: fine where it's close, coarse at the limb. the last number is the
   *  level of relief that will do there */
  private select(cam: GlobeCamera): [number, number, number, number][] {
    this.frustum.setFromProjectionMatrix(this.viewProj.multiplyMatrices(cam.cam.projectionMatrix, cam.cam.matrixWorldInverse));
    const camPos = cam.position;
    const camLen = camPos.length();
    const camDir = this.camDir.copy(camPos).normalize();
    const horizonAngle = Math.acos(Math.min(1, 1 / camLen));
    const focal = cam.focalPx();
    const patches: [number, number, number, number][] = [];
    const maxL = this.color.maxLevel();
    const grain = this.grain;
    // the point under the camera, for the tile it's over
    const lonC = Math.atan2(camDir.x, camDir.z) / D2R;
    const latC = Math.asin(camDir.y) / D2R;

    const visit = (L: number, x: number, y: number) => {
      const { b, pts, center, radius, ahead } = this.geoOf(L, x, y);
      // big tiles bulge past their sample points, pad generously
      const capPad = L <= 1 ? 0.6 : 0.05;
      if (center.dot(camDir) < Math.cos(Math.min(Math.PI, horizonAngle + radius + capPad))) return;
      if (L >= 2 && !this.frustum.intersectsSphere(ahead)) return;

      // the nearest the camera gets to any of this tile, roughly
      let nearest = Infinity;
      for (const p of pts) nearest = Math.min(nearest, p.distanceToSquared(camPos));
      let dist = Math.sqrt(nearest);
      if (lonC >= b.lon0 && lonC <= b.lon0 + b.deg && latC <= b.lat0 && latC >= b.lat0 - b.deg) dist = Math.min(dist, camLen - 1);
      const texel = ((b.deg * D2R) / this.manifest.tile) * (focal / Math.max(1e-4, dist));
      const childL = L + 1;
      if (texel > this.sharpness && childL <= maxL) {
        const kids: [number, number][] = [
          [x * 2, y * 2],
          [x * 2 + 1, y * 2],
          [x * 2, y * 2 + 1],
          [x * 2 + 1, y * 2 + 1],
        ];
        if (childL <= 2 || kids.some(([kx, ky]) => this.color.has(childL, kx, ky))) {
          for (const [kx, ky] of kids) visit(childL, kx, ky);
          return;
        }
      }
      // finer relief already here is what is drawn, so it is kept: asked for a level coarser as the view
      // drew back, its tiles were let go, and a slow zoom in and out softened and sharpened them each time
      const behind = texel * 2 <= grain && this.terrain.fine(L - 1, x >> 1, y >> 1) && !this.terrain.ready(L, x, y);
      patches.push([L, x, y, behind ? L - 1 : L]);
    };
    visit(0, 0, 0);
    visit(0, 1, 0);
    return patches;
  }

  /** a patch's distance from the middle of the view, in the units the queue sorts by */
  private priority(L: number, x: number, y: number, centre: Vector3) {
    return Math.acos(Math.min(1, this.geoOf(L, x, y).center.dot(centre))) * 100;
  }

  /** ask for a tile and the terrain under it, at the level tL; drop is how many levels coarser to settle for */
  private wantPatch(L: number, x: number, y: number, tL: number, pri: number, drop = 0, hold?: number) {
    // want() stops at the finest level there is over this ground, which the two sources need not share
    const cs = Math.min(L, drop);
    this.color.want(L - cs, x >> cs, y >> cs, pri, hold);
    const ts = Math.max(cs, L - tL);
    this.terrain.want(L - ts, x >> ts, y >> ts, pri, hold);
  }

  /**
   * a flight is leaving for this view: its tiles are asked for now, ahead of everything the
   * flight passes on the way, and held until the time it's due to land (release() lets them go
   * early if the flight is cut short)
   */
  prefetch(cam: GlobeCamera, until: number) {
    for (const [L, x, y, tL] of this.select(cam)) this.wantPatch(L, x, y, tL, this.priority(L, x, y, cam.view.target) - 1e6, 0, until);
    this.pump();
  }

  /** a flight was cut short: what was held for its destination goes back in line */
  release() {
    this.color.release();
    this.terrain.release();
  }

  /**
   * choose and dress this frame's patches. returns true while a loaded texture still waits for
   * its upload (another frame is needed for it). in flight
   * the view only passes through, so it settles for tiles a level coarser than it would ask for
   * at rest (whatever finer is already loaded still draws)
   */
  update(cam: GlobeCamera, flying = false): boolean {
    this.frame++;
    this.color.begin(this.frame, flying);
    this.terrain.begin(this.frame, flying);
    // the two whole-planet tiles are wanted every frame until they land, whatever the view, so a
    // failed one keeps being retried (and is given up on in the end) even when it's out of sight
    if (!this.baseReady()) {
      this.color.want(0, 0, 0, 0);
      this.color.want(0, 1, 0, 0);
    }
    // so are the eight a level down that preload() asked for: one that failed on a flaky first
    // load would otherwise wait for a view to want it, and that quarter stayed blurred
    if (!this.preloaded) {
      let done = true;
      for (let y = 0; y < 2; y++) {
        for (let x = 0; x < 4; x++) {
          for (const src of [this.color, this.terrain]) {
            if (src.settled(1, x, y)) continue;
            done = false;
            src.want(1, x, y, 1, undefined, true);
          }
        }
      }
      this.preloaded = done;
    }
    const patches = this.select(cam);

    // dress the meshes
    this.meshes.length = 0;
    const screenCenter = cam.view.target;
    patches.forEach(([L, x, y, tL]) => {
      const { b, sphere } = this.geoOf(L, x, y);
      this.wantPatch(L, x, y, tL, this.priority(L, x, y, screenCenter), flying && L > 2 ? 1 : 0);
      // keep the margin in the queue, but spend the upload and draw budget on visible ground
      if (L >= 2 && !this.frustum.intersectsSphere(sphere)) return;
      const col = this.color.best(L, x, y);
      if (!col) return;
      const ter = this.terrain.best(L, x, y);
      const i = this.meshes.length;
      let mesh = this.pool[i];
      if (!mesh) {
        mesh = new Mesh(this.geom, this.material());
        mesh.frustumCulled = false;
        this.pool[i] = mesh;
      }
      const u = (mesh.material as ShaderMaterial).uniforms;
      u.uRect.value = [b.lon0 * D2R, b.lat0 * D2R, b.deg * D2R, b.deg * D2R];
      u.uColor.value = col.tex;
      u.uColorUV.value = col.uv;
      u.uTerrain.value = ter?.tex ?? col.tex;
      u.uTerrainUV.value = ter?.uv ?? [0, 0, 1, 1];
      u.uTerrainAt.value = ter?.tex.userData.at ?? BESIDE;
      u.uHasTerrain.value = ter ? 1 : 0;
      this.meshes.push(mesh);
    });
    this.pump();
    this.color.trim();
    this.terrain.trim();
    // a tile in flight doesn't need frames: its landing (or its retry timer) asks for one. what
    // does is a texture that has arrived and waits its turn to upload. drawing every frame while
    // anything was in flight cost a slow first visit about seven full frames per tile
    return this.color.deferred || this.terrain.deferred;
  }

  /** this frame sent new textures up, so its timing says nothing about the device */
  get uploading() {
    return this.color.uploaded + this.terrain.uploaded > 0;
  }

  dispose() {
    this.color.dispose();
    this.terrain.dispose();
    this.geom.dispose();
    for (const m of this.pool) (m.material as ShaderMaterial).dispose();
  }
}
