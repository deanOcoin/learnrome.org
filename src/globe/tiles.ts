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

export interface TileBox {
  level: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface EarthManifest {
  tile: number;
  slopeK: number;
  color: { global: number; boxes: TileBox[] };
  terrain: { global: number; boxes: TileBox[] };
}

const D2R = Math.PI / 180;
const GRID = 32;

export function tileBounds(L: number, x: number, y: number) {
  const d = 180 / 2 ** L;
  return { lon0: -180 + x * d, lat0: 90 - y * d, deg: d };
}

function key(L: number, x: number, y: number) {
  return `${L}/${x}/${y}`;
}

interface Entry {
  state: 'loading' | 'ready' | 'failed';
  tex?: Texture;
  used: number;
  tries?: number;
  retryAt?: number;
}

// a tile that fails (a dropped connection, a server hiccup) is tried again after 1.5, 3, 6 and
// 12 seconds, then left to its parent's texture
const MAX_TRIES = 5;

class TileSource {
  private cache = new Map<string, Entry>();
  private queue: { L: number; x: number; y: number; pri: number }[] = [];
  private inflight = 0;
  frame = 0;
  onLoad: () => void = () => {};

  constructor(
    private base: string,
    private spec: { global: number; boxes: TileBox[] },
    private kind: 'color' | 'terrain',
    private anisotropy: number,
    private budget: number
  ) {}

  has(L: number, x: number, y: number) {
    if (L <= this.spec.global) return true;
    return this.spec.boxes.some((b) => b.level === L && x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
  }

  maxLevel() {
    return Math.max(this.spec.global, ...this.spec.boxes.map((b) => b.level));
  }

  /** the deepest loaded texture covering this tile, and where this tile sits inside it */
  best(L: number, x: number, y: number): { tex: Texture; uv: [number, number, number, number] } | null {
    for (let l = L, tx = x, ty = y; l >= 0; l--, tx >>= 1, ty >>= 1) {
      const e = this.cache.get(key(l, tx, ty));
      if (e?.state === 'ready' && e.tex) {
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

  want(L: number, x: number, y: number, pri: number) {
    // fetch the chain from the coarsest missing ancestor down, so something always lands first
    for (let l = 0; l <= L; l++) {
      const s = L - l;
      const tx = x >> s;
      const ty = y >> s;
      if (!this.has(l, tx, ty)) break;
      const k = key(l, tx, ty);
      const e = this.cache.get(k);
      if (e) {
        e.used = this.frame;
        if (e.state === 'failed' && (e.tries ?? 0) < MAX_TRIES && performance.now() >= (e.retryAt ?? 0)) {
          e.state = 'loading';
          this.queue.push({ L: l, x: tx, y: ty, pri: pri + l * 1000 });
        }
        continue;
      }
      this.cache.set(k, { state: 'loading', used: this.frame });
      this.queue.push({ L: l, x: tx, y: ty, pri: pri + l * 1000 });
    }
    this.pump();
  }

  private pump() {
    if (this.inflight >= 6 || !this.queue.length) return;
    this.queue.sort((a, b) => a.pri - b.pri);
    while (this.inflight < 6 && this.queue.length) {
      const job = this.queue.shift()!;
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
      const bmp = await decode(`${this.base}/${L}/${x}/${y}.webp`);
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
      }
      tex.magFilter = LinearFilter;
      tex.needsUpdate = true;
      if (this.cache.get(k) !== entry) {
        if ('close' in bmp) bmp.close();
        return;
      }
      entry.tex = tex;
      entry.state = 'ready';
      this.onLoad();
    } catch {
      entry.state = 'failed';
      entry.tries = (entry.tries ?? 0) + 1;
      if (entry.tries < MAX_TRIES) {
        const wait = 1500 * 2 ** (entry.tries - 1);
        entry.retryAt = performance.now() + wait;
        // the render loop sleeps when nothing changes, so wake it when the tile is due again
        setTimeout(() => this.onLoad(), wait + 20);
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
    const e = this.cache.get(key(L, x, y));
    return e?.state === 'failed' && (e.tries ?? 0) >= MAX_TRIES;
  }

  /** forget what hasn't been drawn for a while, coarsest levels are never dropped */
  trim() {
    if (this.cache.size <= this.budget) return;
    const old = [...this.cache.entries()]
      .filter(([k, e]) => e.state !== 'loading' && Number(k.split('/')[0]) > 2 && e.used < this.frame - 2)
      .sort((a, b) => a[1].used - b[1].used);
    for (const [k, e] of old.slice(0, this.cache.size - this.budget)) {
      e.tex?.dispose();
      const img = e.tex?.image as ImageBitmap | HTMLImageElement | undefined;
      if (img && 'close' in img) img.close();
      this.cache.delete(k);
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
async function decode(url: string): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      if (bitmapOptions) {
        try {
          return await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
        } catch {
          bitmapOptions = false;
        }
      }
      return await createImageBitmap(blob);
    } catch {
      /* fall through to an image element */
    }
  }
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  await img.decode();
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
  private tmp = new Vector3();
  frame = 0;
  /** css px per texel above which a tile splits; lower is sharper and hungrier */
  sharpness = 0.85;

  constructor(
    base: string,
    readonly manifest: EarthManifest,
    private shared: Record<string, IUniform>,
    anisotropy: number,
    onLoad: () => void,
    small: boolean
  ) {
    // a phone's view needs fewer tiles and its GPU has less to spare: ~70 MB of textures there
    this.color = new TileSource(`${base}/c`, manifest.color, 'color', anisotropy, small ? 48 : 120);
    this.terrain = new TileSource(`${base}/t`, manifest.terrain, 'terrain', 1, small ? 48 : 120);
    this.color.onLoad = onLoad;
    this.terrain.onLoad = onLoad;
  }

  /** the two hemispheres and their children, enough to draw a whole planet at once */
  preload() {
    for (let x = 0; x < 2; x++) {
      this.color.want(0, x, 0, 0);
      this.terrain.want(0, x, 0, 0);
    }
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 4; x++) {
        this.color.want(1, x, y, 1);
        this.terrain.want(1, x, y, 1);
      }
    }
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
        uHasTerrain: { value: 0 },
      },
    });
  }

  /** choose and dress this frame's patches. returns true if anything is still loading */
  update(cam: GlobeCamera): boolean {
    this.frame++;
    this.color.frame = this.frame;
    this.terrain.frame = this.frame;
    // the two whole-planet tiles are wanted every frame until they land, whatever the view, so a
    // failed one keeps being retried (and is given up on in the end) even when it's out of sight
    if (!this.baseReady()) {
      this.color.want(0, 0, 0, 0);
      this.color.want(0, 1, 0, 0);
    }
    this.frustum.setFromProjectionMatrix(new Matrix4().multiplyMatrices(cam.cam.projectionMatrix, cam.cam.matrixWorldInverse));
    const camPos = cam.position;
    const camLen = camPos.length();
    const camDir = camPos.clone().normalize();
    const horizonAngle = Math.acos(Math.min(1, 1 / camLen));
    const focal = cam.focalPx();
    const patches: [number, number, number][] = [];
    const maxL = this.color.maxLevel();
    const corner = new Vector3();

    const visit = (L: number, x: number, y: number) => {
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
      // big tiles bulge past their sample points, pad generously
      const capPad = L <= 1 ? 0.6 : 0.05;
      if (Math.acos(Math.min(1, Math.max(-1, center.dot(camDir)))) > horizonAngle + radius + capPad) return;
      const sphere = new Sphere(center.clone().multiplyScalar(Math.cos(Math.min(radius, Math.PI / 2))), Math.sin(Math.min(radius + 0.05, Math.PI / 2)) + 0.02);
      if (L >= 2 && !this.frustum.intersectsSphere(sphere)) return;

      // the nearest the camera gets to any of this tile, roughly
      let dist = Infinity;
      for (const p of pts) dist = Math.min(dist, corner.copy(p).sub(camPos).length());
      const lonC = Math.atan2(camDir.x, camDir.z) / D2R;
      const latC = Math.asin(camDir.y) / D2R;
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
      patches.push([L, x, y]);
    };
    visit(0, 0, 0);
    visit(0, 1, 0);

    // dress the meshes
    let loading = false;
    this.meshes.length = 0;
    const screenCenter = cam.view.target;
    patches.forEach(([L, x, y], i) => {
      const b = tileBounds(L, x, y);
      const cLon = (b.lon0 + b.deg / 2) * D2R;
      const cLat = (b.lat0 - b.deg / 2) * D2R;
      const c = Math.cos(cLat);
      this.tmp.set(c * Math.sin(cLon), Math.sin(cLat), c * Math.cos(cLon));
      const pri = Math.acos(Math.min(1, this.tmp.dot(screenCenter))) * 100;
      if (this.color.has(L, x, y)) this.color.want(L, x, y, pri);
      const tL = Math.min(L, this.terrain.maxLevel());
      const s = L - tL;
      if (this.terrain.has(tL, x >> s, y >> s)) this.terrain.want(tL, x >> s, y >> s, pri);
      const col = this.color.best(L, x, y);
      // keep drawing only while something is actually in flight; a failed tile waits for its
      // retry timer instead of spinning the loop
      if (!col) {
        if (this.color.pending(L, x, y)) loading = true;
        return;
      }
      if (!this.color.ready(L, x, y) && this.color.has(L, x, y) && this.color.pending(L, x, y)) loading = true;
      const ter = this.terrain.best(L, x, y);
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
      u.uHasTerrain.value = ter ? 1 : 0;
      this.meshes.push(mesh);
    });
    this.color.trim();
    this.terrain.trim();
    return loading;
  }

  dispose() {
    this.color.dispose();
    this.terrain.dispose();
    this.geom.dispose();
    for (const m of this.pool) (m.material as ShaderMaterial).dispose();
  }
}
