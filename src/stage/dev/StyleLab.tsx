import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CanvasTexture,
  DataTexture,
  FloatType,
  LinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  NearestFilter,
  NoColorSpace,
  NoToneMapping,
  OrthographicCamera,
  PlaneGeometry,
  RedFormat,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three';
import { KIT } from '../kit';
import { poseOf, rasterize, type Raster } from '../kit/raster';
import type { KitArt } from '../kit/types';
import { pigment } from '../paint/pigments';
import type { StyleId } from '../script';
import { STYLE_IDS, STYLES } from '../styles';
import { buildPostShader } from '../styles/post';
import type { StyleDef } from '../styles/types';

/**
 * the styles' workbench (?dev=style), dev only: a test picture made from the kit's drawings in a
 * style's paint, over its sky or field, run through the style's finishing pass exactly as the
 * stage will run it (buildPostShader on a full-frame quad, WebGL2), with a fake depth so the
 * passes that read depth can be judged too.
 *
 * the address: s=relief (the style), all=1 (every style side by side), ui=0 (no controls, for
 * screenshots), t=12 (the time), play=1, sky=day|dusk|night (a natural sky), cast=subject:id,crowd:id
 * window.__style = { show(id), compare(), play(on), time(t), errors(), cost(id) } for scripts
 */

/* ------------------------------------------------------------ stand-ins
 * two plain drawings for the lab while the kit has no people: a legionary and a rider, drawn by
 * role like the kit's own, so a style's paint can be judged on crests, spears and shields. they
 * live only here and are never in the kit
 */
function P(...pts: number[]): Path2D {
  const p = new Path2D();
  p.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]);
  p.closePath();
  return p;
}
function O(x: number, y: number, rx: number, ry = rx): Path2D {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  return p;
}
function L(...pts: number[]): Path2D {
  const p = new Path2D();
  p.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]);
  return p;
}

const LAB_SOLDIER: KitArt = {
  id: 'lab-soldier',
  kind: 'figure',
  h: 1.85,
  aspect: 0.56,
  anchor: [0.45, 1],
  poses: { still: 1, march: 4 },
  about: 'a lab stand-in: a legionary with shield and spear',
  draw(pen, o) {
    const ph = o.pose === 'march' ? (o.frame / o.frames) * Math.PI * 2 : 0;
    const s = o.pose === 'march' ? Math.sin(ph) * 5 : 0;
    const bob = o.pose === 'march' ? Math.abs(Math.cos(ph)) * 1.2 : 0;
    // the cloak behind, the legs, the tunic
    pen.part(P(14, 32 + bob, 22, 30 + bob, 20, 70, 9, 74), 'cloak');
    pen.part(P(19 - s, 72, 24 - s, 72, 23 - s * 1.4, 98, 17 - s * 1.4, 98), 'skin');
    pen.part(P(25 + s, 72, 30 + s, 72, 31 + s * 1.4, 98, 25 + s * 1.4, 98), 'skin');
    pen.part(P(16 - s * 1.4, 96, 24 - s * 1.4, 96, 25 - s * 1.4, 100, 15 - s * 1.4, 100), 'leather');
    pen.part(P(24 + s * 1.4, 96, 32 + s * 1.4, 96, 34 + s * 1.4, 100, 24 + s * 1.4, 100), 'leather');
    pen.part(P(14, 52 + bob, 36, 52 + bob, 38, 75, 12, 75), 'cloth');
    // the armour, the belt
    pen.part(P(15, 34 + bob, 35, 34 + bob, 36, 56 + bob, 14, 56 + bob), 'metal');
    pen.line(L(15, 40 + bob, 35, 40 + bob, 35, 40 + bob));
    pen.line(L(15, 45 + bob, 36, 45 + bob));
    pen.line(L(14, 50 + bob, 36, 50 + bob));
    pen.part(P(13, 55 + bob, 37, 55 + bob, 37, 58 + bob, 13, 58 + bob), 'leather');
    // the head, the helmet and its crest
    pen.part(O(27, 25 + bob, 6.2, 7), 'skin');
    pen.part(P(20, 23 + bob, 22, 16 + bob, 28, 14 + bob, 34, 17 + bob, 35, 23 + bob, 30, 22 + bob, 26, 23 + bob), 'metal');
    pen.part(P(19, 22 + bob, 22, 23 + bob, 21, 30 + bob, 18, 29 + bob), 'metal');
    pen.part(P(20, 15 + bob, 24, 6 + bob, 31, 4 + bob, 37, 8 + bob, 36, 14 + bob, 29, 12 + bob), 'accent');
    pen.line(L(22, 13 + bob, 27, 6 + bob), { w: 0.6 });
    pen.line(L(26, 12 + bob, 31, 6 + bob), { w: 0.6 });
    pen.line(L(30, 12 + bob, 35, 9 + bob), { w: 0.6 });
    // the spear held upright, then the shield in front
    pen.part(P(43, 2 + bob, 45.5, 10 + bob, 44.6, 10 + bob, 44, 98, 42.6, 98, 42.6, 10 + bob, 41.6, 10 + bob), 'wood');
    pen.part(P(43, 0 + bob, 46, 9 + bob, 40, 9 + bob), 'metal');
    pen.part(P(29, 38 + bob, 51, 36 + bob, 53, 60 + bob, 51, 84 + bob, 29, 82 + bob, 27, 60 + bob), 'cloak');
    pen.part(O(40, 60 + bob, 4.2), 'metal');
    pen.line(L(29.5, 42 + bob, 51, 40 + bob), { w: 1.2 });
    pen.line(L(29.5, 78 + bob, 51, 80 + bob), { w: 1.2 });
    pen.line(L(40, 39 + bob, 40, 55 + bob), { w: 0.8 });
    pen.line(L(40, 65 + bob, 40, 82 + bob), { w: 0.8 });
    // the face
    pen.line(L(31, 26 + bob, 33.4, 27.5 + bob, 31.5, 28.5 + bob), { w: 0.6 });
  },
};

const LAB_RIDER: KitArt = {
  id: 'lab-rider',
  kind: 'rider',
  h: 2.6,
  aspect: 1.15,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a lab stand-in: a general on a horse, cloak streaming',
  draw(pen) {
    // drawn a little high; squeezed into the box so the plume isn't cut off
    pen.ctx.save();
    pen.ctx.translate(0, 9);
    pen.ctx.scale(1, 0.91);
    // the horse: tail, far legs, body, near legs, neck and head
    pen.part(P(16, 46, 6, 52, 3, 70, 8, 74, 12, 58, 20, 50), 'beast2');
    pen.part(P(28, 58, 33, 60, 30, 80, 32, 97, 27, 97, 25, 80), 'beast');
    pen.part(P(84, 56, 90, 58, 92, 78, 95, 96, 90, 97, 86, 78), 'beast');
    pen.part(O(52, 54, 34, 14), 'beast');
    pen.part(P(36, 58, 42, 60, 40, 80, 43, 98, 37, 98, 34, 80), 'beast');
    pen.part(P(76, 58, 82, 58, 83, 78, 86, 98, 80, 98, 77, 78), 'beast');
    pen.part(P(72, 46, 86, 22, 92, 18, 104, 26, 110, 34, 106, 38, 96, 34, 88, 44, 84, 58), 'beast');
    pen.part(P(84, 24, 88, 12, 92, 18), 'beast');
    pen.part(P(76, 40, 82, 24, 90, 16, 86, 28, 80, 42), 'beast2');
    pen.line(L(30, 50, 70, 48), { w: 0.6, alpha: 0.6 });
    pen.line(L(96, 30, 104, 32), { w: 0.6 });
    pen.part(O(100, 27, 1.2), 'dark');
    // the saddle cloth, the rider's cloak streaming back, his body and leg
    pen.part(P(40, 40, 64, 40, 66, 60, 42, 62), 'accent');
    pen.part(P(52, 18, 58, 16, 46, 28, 22, 36, 12, 34, 30, 26), 'cloak');
    pen.part(P(48, 14, 60, 14, 62, 40, 46, 40), 'metal');
    pen.part(P(52, 38, 60, 38, 62, 56, 58, 66, 54, 64, 54, 54), 'cloth');
    pen.part(P(56, 62, 60, 62, 60, 72, 56, 72), 'leather');
    pen.line(L(48, 22, 60, 22), { w: 0.7 });
    pen.line(L(47, 30, 61, 30), { w: 0.7 });
    // the head and the plumed helmet
    pen.part(O(55, 8, 5, 5.6), 'skin');
    pen.part(P(49, 6, 52, 1, 58, 0, 61, 4, 61, 7, 49, 8), 'metal');
    pen.part(P(50, 2, 50, -6, 58, -8, 66, -4, 60, 0), 'accent');
    // the spear, couched forward
    pen.part(P(30, 34, 108, 2, 109, 4, 31, 36), 'wood');
    pen.part(P(108, 0, 115, -1, 110, 5), 'metal');
    pen.ctx.restore();
  },
};

const FAR = 6000;
// depth is kept as linear metres / FAR, as the stage gives it; the 8-bit canvas holds it on the
// styles' own log scale (depthP in glsl.ts) so near things keep their steps
const enc = (m: number) => Math.min(1, Math.log2(1 + (Math.min(m, FAR) / FAR) * 1023) / 10);
const dec = (p: number) => (Math.pow(2, p * 10) - 1) / 1023;

type Slot = 'far' | 'building' | 'crowd' | 'subject' | 'second' | 'fore';
type Cast = Partial<Record<Slot, KitArt>>;

function prefer(kinds: readonly KitArt['kind'][], words: readonly string[], not?: KitArt): KitArt | undefined {
  const all = [...KIT.values()].filter((a) => kinds.includes(a.kind) && a !== not && !a.id.startsWith('test-'));
  for (const w of words) {
    const hit = all.find((a) => a.id.includes(w));
    if (hit) return hit;
  }
  return all[0];
}

function castOf(q: URLSearchParams): Cast {
  // the kit's own test block stands in for a building when the kit has none yet
  const block = KIT.get('test-block');
  const c: Cast = {
    far: prefer(['far'], ['hills', 'mountains', 'city']),
    building: prefer(['building'], ['temple', 'house', 'wall']) ?? block,
    crowd: prefer(['figure'], ['legion', 'soldier', 'hoplite', 'warrior']) ?? LAB_SOLDIER,
    subject: prefer(['rider'], ['general', 'emperor', 'king', 'rider', 'cavalry']) ?? LAB_RIDER,
    fore: prefer(['nature'], ['cypress', 'olive', 'tree', 'pine']),
  };
  c.second = prefer(['figure'], ['general', 'senator', 'citizen', 'priest', 'legion'], c.subject) ?? LAB_SOLDIER;
  for (const part of (q.get('cast') ?? '').split(',')) {
    const [slot, id] = part.split(':');
    const art = id ? KIT.get(id) : undefined;
    if (art && slot) c[slot as Slot] = art;
  }
  return c;
}

const sheets = new Map<string, Raster | null>();
function sheet(art: KitArt, def: StyleDef, px: number, pose?: string): Raster | null {
  const p = poseOf(art, pose);
  const key = `${art.id}|${p}|${def.id}|${Math.round(px)}`;
  if (sheets.has(key)) return sheets.get(key) ?? null;
  let r: Raster | null = null;
  try {
    r = rasterize(art, { pose: p, paint: def.paint, px, light: 1, seed: 3 });
  } catch (e) {
    console.warn(`style lab: ${art.id} failed to draw`, e);
  }
  sheets.set(key, r);
  return r;
}

interface Pic {
  readonly colour: HTMLCanvasElement;
  readonly depth: Float32Array;
  readonly w: number;
  readonly h: number;
}

function canvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function ctx2d(c: HTMLCanvasElement): CanvasRenderingContext2D {
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x) throw new Error('no 2d context');
  return x;
}

const grey = (p: number) => {
  const v = Math.round(Math.max(0, Math.min(1, p)) * 255);
  return `rgb(${v},${v},${v})`;
};

function skyOf(def: StyleDef, kind: string): { fill: (x: CanvasRenderingContext2D, w: number, h: number, yh: number) => void; fog: string } {
  if (def.world.sky === 'flat') {
    const f = pigment(def.world.field ?? 'marble');
    return {
      fill: (x, w, h) => {
        x.fillStyle = f;
        x.fillRect(0, 0, w, h);
      },
      fog: f,
    };
  }
  const stops =
    kind === 'day'
      ? ['egyptian-blue', 'sky', 'linen']
      : kind === 'night'
        ? ['night', 'woad', 'river']
        : ['woad', 'sky', 'sky-dusk'];
  return {
    fill: (x, w, h, yh) => {
      const g = x.createLinearGradient(0, 0, 0, yh);
      g.addColorStop(0, pigment(stops[0]));
      g.addColorStop(0.55, pigment(stops[1]));
      g.addColorStop(1, pigment(stops[2]));
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      if (kind !== 'night') {
        const sx = w * 0.72;
        const sy = yh - h * 0.06;
        const r = h * 0.05;
        const glow = x.createRadialGradient(sx, sy, 0, sx, sy, r * 5);
        glow.addColorStop(0, pigment('flame'));
        glow.addColorStop(0.2, pigment('fire'));
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        x.save();
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = 0.55;
        x.fillStyle = glow;
        x.fillRect(sx - r * 5, sy - r * 5, r * 10, r * 10);
        x.restore();
        x.fillStyle = pigment('flame');
        x.beginPath();
        x.arc(sx, sy, r, 0, Math.PI * 2);
        x.fill();
      }
    },
    fog: pigment(stops[2]),
  };
}

/** the test picture: far hills, a town and a column of soldiers, a rider and a bystander, a tree in front */
function compose(def: StyleDef, w: number, h: number, cast: Cast, t: number, skyKind: string): Pic {
  const colour = canvas(w, h);
  const cx = ctx2d(colour);
  const dc = canvas(w, h);
  const dx = ctx2d(dc);
  const scratch = canvas(8, 8);
  const sx = ctx2d(scratch);
  // the frame is composed for 16:9; on a tall screen the middle 60% of that frame (the stage's
  // keep box) spans the width, and the sky and the ground fill the rest, as the stage does it
  const vw = Math.min(w / 0.6, h * (16 / 9));
  const f = vw * (9 / 16) * 1.25;
  const camH = 1.7;
  const yh = h * 0.6;
  const groundY = (d: number) => yh + (camH * f) / d;
  const x0 = (w - vw) / 2;
  const X = (u: number) => x0 + u * vw;

  const sky = skyOf(def, skyKind);
  sky.fill(cx, w, h, yh);
  dx.fillStyle = grey(1);
  dx.fillRect(0, 0, w, h);

  if (def.world.ground === 'natural') {
    const g = cx.createLinearGradient(0, yh, 0, h);
    const fogged = def.world.fog;
    g.addColorStop(0, fogged ? sky.fog : pigment('dry-grass'));
    g.addColorStop(0.12, pigment('dry-grass'));
    g.addColorStop(1, pigment('earth'));
    cx.fillStyle = g;
    cx.fillRect(0, yh, w, h - yh);
    for (let y = Math.floor(yh); y < h; y++) {
      const d = (camH * f) / Math.max(0.5, y + 0.5 - yh);
      dx.fillStyle = grey(enc(d));
      dx.fillRect(0, y, w, 1);
    }
  }

  const fogAt = (d: number) => (def.world.fog ? 1 - Math.exp(-d / 2600) : 0);
  // one copy of an art: its frame at (x, feet y), at distance d, mirrored when face is -1
  const put = (art: KitArt | undefined, x: number, d: number, o: { pose?: string; h?: number; face?: 1 | -1; frame?: number; fy?: number } = {}) => {
    if (!art) return;
    const hm = o.h ?? art.h;
    const px = (hm / d) * f;
    if (px < 3) return;
    const r = sheet(art, def, px, o.pose);
    if (!r) return;
    const fi = ((o.frame ?? 0) % r.frames + r.frames) % r.frames;
    const ax = r.pad + art.anchor[0] * r.boxW;
    const ay = r.pad + art.anchor[1] * r.boxH;
    const fy = o.fy ?? groundY(d);
    const face = o.face ?? 1;
    scratch.width = r.cellW;
    scratch.height = r.cellH;
    sx.clearRect(0, 0, r.cellW, r.cellH);
    sx.drawImage(r.canvas, fi * r.cellW, 0, r.cellW, r.cellH, 0, 0, r.cellW, r.cellH);
    const fog = fogAt(d);
    const draw = (target: CanvasRenderingContext2D) => {
      target.save();
      target.translate(x, fy);
      target.scale(face, 1);
      target.drawImage(scratch, -ax, -ay);
      target.restore();
    };
    if (fog > 0.01) {
      sx.save();
      sx.globalCompositeOperation = 'source-atop';
      sx.globalAlpha = fog;
      sx.fillStyle = sky.fog;
      sx.fillRect(0, 0, r.cellW, r.cellH);
      sx.restore();
    }
    draw(cx);
    sx.save();
    sx.globalCompositeOperation = 'source-in';
    sx.globalAlpha = 1;
    sx.fillStyle = grey(enc(d));
    sx.fillRect(0, 0, r.cellW, r.cellH);
    sx.restore();
    draw(dx);
  };

  const step = Math.floor(t * 8);
  // far: a ridge across the whole width; a plain one of the lab's own when the kit has none
  if (cast.far) {
    const r = cast.far;
    const d = 1800;
    const wide = (r.h / d) * f * r.aspect;
    for (let x = -wide / 2; x < w + wide; x += wide * 0.98) put(r, x + wide / 2, d, { fy: yh + 2 });
  } else {
    const ridge = new Path2D();
    ridge.moveTo(0, yh + 2);
    for (let x = 0; x <= w; x += w / 48) {
      const k = x / w;
      const y = yh - h * (0.07 + 0.05 * Math.sin(k * 7.1 + 1) + 0.03 * Math.sin(k * 17.3) + 0.015 * Math.sin(k * 41));
      ridge.lineTo(x, y);
    }
    ridge.lineTo(w, yh + 2);
    ridge.closePath();
    const base = def.paint.mode === 'silhouette' ? def.paint.body : def.paint.mode === 'line' ? def.paint.paper : def.paint.roles.stone;
    cx.save();
    cx.fillStyle = base;
    cx.fill(ridge);
    if (def.paint.mode === 'line') {
      cx.strokeStyle = def.paint.ink;
      cx.lineWidth = Math.max(1, h * 0.002);
      cx.stroke(ridge);
    }
    const fog = fogAt(1800);
    if (fog > 0) {
      cx.globalAlpha = fog;
      cx.fillStyle = sky.fog;
      cx.fill(ridge);
    }
    cx.restore();
    dx.fillStyle = grey(enc(1800));
    dx.fill(ridge);
  }
  // middle: buildings, then a column of soldiers marching across
  if (cast.building) {
    put(cast.building, X(0.1), 80);
    put(cast.building, X(0.9), 65, { face: -1 });
  }
  if (cast.crowd) {
    const pose = cast.crowd.poses.march ? 'march' : cast.crowd.poses.walk ? 'walk' : undefined;
    for (let row = 0; row < 3; row++) {
      const d = 30 - row * 4;
      const gap = 0.06 + row * 0.008;
      const drift = ((t * 1.2) / d) * f;
      for (let i = 0; i < 11; i++) {
        const x = X(0.52 + i * gap) + (drift % (vw * gap)) - vw * gap;
        put(cast.crowd, x, d, { pose, frame: step + i + row });
      }
    }
  }
  if (def.world.ground === 'line') {
    const y = groundY(7);
    const col = def.paint.mode === 'line' ? def.paint.ink : def.paint.roles.earth;
    cx.fillStyle = col;
    cx.fillRect(0, y - h * 0.002, w, Math.max(2, h * 0.005));
    dx.fillStyle = grey(enc(7));
    dx.fillRect(0, y - h * 0.002, w, Math.max(2, h * 0.005));
  }
  // the subject and a second figure
  if (cast.subject) {
    const pose = cast.subject.poses.ride ? 'ride' : cast.subject.poses.gallop ? 'gallop' : undefined;
    put(cast.subject, X(0.38), 7, { pose, frame: step });
  }
  if (cast.second) put(cast.second, X(0.6), 7.4, { face: -1, frame: step });
  // the foreground edge: a dark tree at the left
  if (cast.fore) put(cast.fore, X(0.04), 3, { h: Math.max(cast.fore.h, 5) });

  // the depth, linear, rows from the bottom as GL reads them
  const img = dx.getImageData(0, 0, w, h).data;
  const depth = new Float32Array(w * h);
  const lut = new Float32Array(256);
  for (let i = 0; i < 256; i++) lut[i] = dec(i / 255);
  for (let y = 0; y < h; y++) {
    const src = y * w * 4;
    const dst = (h - 1 - y) * w;
    for (let x = 0; x < w; x++) depth[dst + x] = lut[img[src + x * 4]];
  }
  return { colour, depth, w, h };
}

interface Cell {
  id: StyleId;
  x: number;
  y: number;
  w: number;
  h: number;
}

class Bench {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  readonly quad: Mesh;
  readonly mats = new Map<StyleId, ShaderMaterial>();
  readonly errors: string[] = [];
  private tex: { colour: CanvasTexture; depth: DataTexture }[] = [];
  private pics = new Map<string, Pic>();

  constructor(readonly el: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas: el, antialias: false, preserveDrawingBuffer: true, alpha: false });
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.toneMapping = NoToneMapping;
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.debug.onShaderError = (gl, _program, vs, fs) => {
      const log = `${gl.getShaderInfoLog(fs) ?? ''} ${gl.getShaderInfoLog(vs) ?? ''}`.trim();
      this.errors.push(log);
      console.error(`style lab: shader error: ${log}`);
    };
    this.quad = new Mesh(new PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  mat(id: StyleId): ShaderMaterial {
    let m = this.mats.get(id);
    if (!m) {
      m = new ShaderMaterial({ ...buildPostShader(STYLES[id]), depthTest: false, depthWrite: false });
      this.mats.set(id, m);
    }
    return m;
  }

  // every style's program compiled now, so its errors are known before anything is drawn
  compileAll(): string[] {
    for (const id of STYLE_IDS) {
      this.quad.material = this.mat(id);
      this.renderer.compile(this.scene, this.camera);
    }
    return this.errors;
  }

  draw(cells: readonly Cell[], cast: Cast, t: number, animate: boolean, skyKind: string) {
    const r = this.renderer;
    const pr = r.getPixelRatio();
    const W = this.el.clientWidth;
    const H = this.el.clientHeight;
    r.setSize(W, H, false);
    for (const tx of this.tex) {
      tx.colour.dispose();
      tx.depth.dispose();
    }
    this.tex = [];
    r.setScissorTest(true);
    for (const c of cells) {
      const pw = Math.max(8, Math.round(c.w * pr));
      const ph = Math.max(8, Math.round(c.h * pr));
      const key = `${c.id}|${pw}x${ph}|${skyKind}`;
      let pic = animate ? undefined : this.pics.get(key);
      if (!pic) {
        pic = compose(STYLES[c.id], pw, ph, cast, t, skyKind);
        if (!animate) this.pics.set(key, pic);
      }
      const colour = new CanvasTexture(pic.colour);
      colour.colorSpace = NoColorSpace;
      colour.minFilter = LinearFilter;
      colour.magFilter = LinearFilter;
      colour.generateMipmaps = false;
      const depth = new DataTexture(pic.depth, pic.w, pic.h, RedFormat, FloatType);
      depth.minFilter = NearestFilter;
      depth.magFilter = NearestFilter;
      depth.needsUpdate = true;
      this.tex.push({ colour, depth });
      const m = this.mat(c.id);
      m.uniforms.tScene.value = colour;
      m.uniforms.tDepth.value = depth;
      m.uniforms.uRes.value = [pw, ph];
      m.uniforms.uTime.value = t;
      m.uniforms.uSeed.value = 0.37;
      m.uniforms.uAspect.value = pw / ph;
      this.quad.material = m;
      const y = H - c.y - c.h;
      r.setViewport(c.x, y, c.w, c.h);
      r.setScissor(c.x, y, c.w, c.h);
      r.render(this.scene, this.camera);
    }
    r.setScissorTest(false);
  }

  // milliseconds a frame of one style's pass takes at this size, the GPU waited on each time
  cost(id: StyleId, cast: Cast, n: number): number {
    const W = this.el.clientWidth;
    const H = this.el.clientHeight;
    this.draw([{ id, x: 0, y: 0, w: W, h: H }], cast, 4, false, 'dusk');
    const gl = this.renderer.getContext();
    const px = new Uint8Array(4);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const t0 = performance.now();
    for (let i = 0; i < n; i++) {
      this.renderer.render(this.scene, this.camera);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    }
    return (performance.now() - t0) / n;
  }

  dispose() {
    for (const tx of this.tex) {
      tx.colour.dispose();
      tx.depth.dispose();
    }
    for (const m of this.mats.values()) m.dispose();
    this.renderer.dispose();
  }
}

function gridOf(W: number, H: number): Cell[] {
  const cols = W >= H ? 4 : 3;
  const rows = Math.ceil(STYLE_IDS.length / cols);
  const cw = Math.floor(W / cols);
  const ch = Math.floor(H / rows);
  return STYLE_IDS.map((id, i) => ({ id, x: (i % cols) * cw, y: Math.floor(i / cols) * ch, w: cw - 2, h: ch - 2 }));
}

declare global {
  interface Window {
    __style?: {
      show(id: StyleId): void;
      compare(): void;
      play(on: boolean): void;
      time(t: number): void;
      errors(): string[];
      cost(id: StyleId, n?: number): number;
    };
  }
}

export default function StyleLab() {
  const q = useMemo(() => new URLSearchParams(window.location.search), []);
  const first = (q.get('s') ?? 'cinema') as StyleId;
  const [id, setId] = useState<StyleId>(STYLES[first] ? first : 'cinema');
  const [all, setAll] = useState(q.get('all') === '1');
  const [playing, setPlaying] = useState(q.get('play') === '1');
  const [time, setTime] = useState(Number(q.get('t')) || 4);
  const ui = q.get('ui') !== '0';
  const skyKind = q.get('sky') ?? 'dusk';
  const host = useRef<HTMLCanvasElement>(null);
  const bench = useRef<Bench | null>(null);
  const cast = useMemo(() => castOf(q), [q]);
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const b = new Bench(el);
    bench.current = b;
    setErrors([...b.compileAll()]);
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      b.dispose();
      bench.current = null;
    };
  }, []);

  const cells = useMemo(() => (all ? gridOf(size.w, size.h) : [{ id, x: 0, y: 0, w: size.w, h: size.h }]), [all, id, size]);

  useEffect(() => {
    bench.current?.draw(cells, cast, time, playing && !all, skyKind);
  }, [cells, cast, time, playing, all, skyKind]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      setTime((t) => t + (now - last) / 1000);
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    window.__style = {
      show: (s) => {
        setAll(false);
        setId(s);
      },
      compare: () => setAll(true),
      play: (on) => setPlaying(on),
      time: (t) => setTime(t),
      errors: () => [...(bench.current?.errors ?? [])],
      cost: (s, n = 30) => bench.current?.cost(s, castOf(new URLSearchParams(window.location.search)), n) ?? -1,
    };
    return () => {
      delete window.__style;
    };
  }, []);

  const def = STYLES[id];
  return (
    <div className="relative h-dvh w-full overflow-hidden" style={{ background: pigment('night') }}>
      <canvas ref={host} className="absolute inset-0 block h-full w-full" data-style-lab={all ? 'all' : id} />
      {all && ui && (
        <div className="pointer-events-none absolute inset-0">
          {cells.map((c) => (
            <span
              key={c.id}
              className="absolute rounded bg-panel/80 px-1.5 py-0.5 text-[11px] text-ink"
              style={{ left: c.x + 6, top: c.y + c.h - 26 }}
            >
              {c.id}
            </span>
          ))}
        </div>
      )}
      {ui && (
        <div className="absolute left-3 top-3 flex max-w-[min(560px,calc(100vw-24px))] flex-col gap-1.5 rounded-lg border border-line bg-panel/85 p-2.5 text-[12.5px] text-ink">
          <div className="flex flex-wrap items-center gap-2">
            <select
              className="rounded border border-line bg-panel-2 px-1.5 py-1 text-ink"
              value={id}
              onChange={(e) => {
                setAll(false);
                setId(e.target.value as StyleId);
              }}
            >
              {STYLE_IDS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button className="rounded border border-line px-2 py-1 hover:bg-panel-3" onClick={() => setAll((a) => !a)}>
              {all ? 'One style' : 'Compare all'}
            </button>
            <button className="rounded border border-line px-2 py-1 hover:bg-panel-3" onClick={() => setPlaying((p) => !p)}>
              {playing ? 'Pause' : 'Play'}
            </button>
            <span className="text-ink-dim">t {time.toFixed(1)} s</span>
          </div>
          {!all && (
            <p className="text-ink-dim">
              {def.about.charAt(0).toUpperCase() + def.about.slice(1)}. Paint {def.paint.mode}, words {def.words}, frame{' '}
              {def.frame}, into {def.into}.
            </p>
          )}
          {errors.length > 0 && <p className="text-accent">{errors.length} shader errors: see the console.</p>}
        </div>
      )}
    </div>
  );
}
