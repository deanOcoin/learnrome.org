// territory. every fill is drawn into an offscreen target in screen space, then the planet's
// shader lays it into the land, so a province takes the terrain's light and the coast stops
// exactly where the imagery says the sea begins.
//
// the Roman corpus draws first and claims its pixels in the stencil (3); the world layer draws
// only where nothing has claimed them yet and marks them 2, so the first polity in wins where
// seeds overlap; world borders then draw anywhere below 3. that's how "the corpus wins where
// it has an opinion" becomes a rule of rendering rather than of data

import {
  AlwaysStencilFunc,
  ConstantAlphaFactor,
  CustomBlending,
  OneFactor,
  OneMinusSrcAlphaFactor,
  Vector4,
  DoubleSide,
  GreaterStencilFunc,
  Mesh,
  NormalBlending,
  NoBlending,
  ReplaceStencilOp,
  Scene,
  ShaderMaterial,
  type BufferGeometry,
  type IUniform,
  type Vector3,
} from 'three';
import { FILL_FRAG, FILL_VERT } from './shaders';
import { fillGeometry } from './mesh';
import { cssLinear } from './palette';
import { toVec, type LonLat } from './geo';
import type { ControlStatus, RegionId } from '../types';

export interface RomanFillData {
  fills: Record<string, number[][][][] | LonLat[][][]>;
}

interface Fill {
  mesh: Mesh;
  mat: ShaderMaterial;
  strength: number;
  target: number;
  colour: [number, number, number];
  colourTo: [number, number, number];
  mixT: number;
  sweep?: { origin: number; began: number };
  pulse: number;
  /** the flash holds until then (performance.now), so it is still bright when the camera lands */
  pulseAt: number;
  /** the time lens's strength for this fill (Roman fills only), easing to lensTarget; 0 while the lens is closed */
  lensStrength: number;
  lensTarget: number;
  lensFrom: [number, number, number];
  lensTo: [number, number, number];
  lensMix: number;
  /** its lens strength when its last change of year began: where the corpus comes to say something
   *  the world's fill said before, or stops saying it, the two cross by pixels (lensUniforms) */
  lensStart: number;
  /** on this side of the planet, as the last cull found it */
  facing: boolean;
  /** its new colour waits until then (performance.now): a change spreads out from the entry's place */
  startAt: number;
}

// seconds the lens's other year takes to dissolve in (its strength eases at a third of this)
export const LENS_DISSOLVE_S = 0.4;

// a change of the map spreads out from the entry's own place: the nearest land changing takes its
// new colour at once, the farthest this many ms later (Caesar's Gaul fills outward from Alesia)
export const RIPPLE_MS = 420;

/**
 * how long each changing land waits, by its angular distance from where the change began: the
 * nearest none, the farthest RIPPLE_MS, the rest in proportion between
 */
export function rippleDelays(dist: readonly number[], spread = RIPPLE_MS): number[] {
  if (!dist.length) return [];
  const lo = Math.min(...dist);
  const hi = Math.max(...dist);
  return dist.map((d) => (hi - lo > 1e-6 ? ((d - lo) / (hi - lo)) * spread : 0));
}

const ROME = toVec(12.48, 41.89);

const ROMAN_STYLE: Record<string, { colour: string; strength: number; pattern: number }> = {
  core: { colour: '--color-status-core', strength: 0.82, pattern: 0 },
  provincial: { colour: '--color-status-provincial', strength: 0.74, pattern: 0 },
  client: { colour: '--color-status-client', strength: 0.62, pattern: 0 },
  contested: { colour: '--color-status-contested', strength: 0.5, pattern: 0 },
  transient: { colour: '--color-status-provincial', strength: 0.72, pattern: 2 },
  breakaway: { colour: '--color-status-provincial', strength: 0.74, pattern: 1 },
  'rival-carthage': { colour: '--color-rival-carthage', strength: 0.66, pattern: 0 },
  'rival-hellenistic': { colour: '--color-rival-hellenistic', strength: 0.66, pattern: 0 },
  'rival-parthia': { colour: '--color-rival-parthia', strength: 0.66, pattern: 0 },
  'rival-celtic': { colour: '--color-rival-celtic', strength: 0.6, pattern: 0 },
  'rival-germanic': { colour: '--color-rival-germanic', strength: 0.62, pattern: 0 },
  'rival-steppe': { colour: '--color-rival-steppe', strength: 0.58, pattern: 0 },
};

/** the css colour variable a corpus status is drawn in, or null for a land the corpus leaves to the world layer */
export function statusColourVar(status: string): string | null {
  return ROMAN_STYLE[status]?.colour ?? null;
}

/** world family -> css colour variable */
export function familyColourVar(family: string): string {
  switch (family) {
    case 'hellenistic':
      return '--color-rival-hellenistic';
    case 'iranian':
      return '--color-rival-parthia';
    case 'carthage':
      return '--color-rival-carthage';
    case 'celtic':
      return '--color-rival-celtic';
    case 'germanic':
      return '--color-rival-germanic';
    case 'steppe':
      return '--color-rival-steppe';
    default:
      return `--color-world-${family}`;
  }
}

interface WorldFill {
  build: () => LonLat[][][];
  colour: string;
  strength: number;
  order: number;
}

// a polity's fill is triangulated the first time its phase is shown. a change of year can bring
// in dozens at once, so they're built a few milliseconds a frame (they fade in over a third of
// a second anyway), and a faded one keeps its geometry for a while in case the reader steps back
const BUILD_MS = 4;
const BUILD_MS_INSTANT = 12;
// where the flash of a change begins when it is only passed through; a step that stays begins at 1
const PASSING_GLOW = 0.6;
export const KEEP_GEOMETRY = 160;

export class OverlayLayer {
  readonly scene = new Scene();
  private roman = new Map<string, Fill>();
  private world = new Map<string, Fill>();
  private pending = new Map<string, { w: WorldFill; instant: boolean }>();
  private kept = new Map<string, BufferGeometry>();
  /** how many faded fills keep their geometry; a story raises it so the years it warmed stay warm */
  private keepLimit = KEEP_GEOMETRY;
  private selection: Mesh | null = null;
  private selectionMat: ShaderMaterial;
  // after the last fade, panning over a fixed year changes no uniform on an individual fill
  private moving = true;
  revision = 0;
  private romanGeoms = new Map<string, BufferGeometry>();
  /** 1 while the lens's year is being drawn; shared by every Roman fill */
  private lensPass: IUniform<number> = { value: 0 };

  constructor(
    private shared: Record<string, IUniform>,
    romanFills: Record<string, unknown>
  ) {
    for (const [id, mp] of Object.entries(romanFills)) {
      const polys = (mp as number[][][][]).map((poly) => poly.map((ring) => ring.map((p) => [p[0], p[1]] as LonLat)));
      const g = fillGeometry(polys);
      if (!g) continue;
      this.romanGeoms.set(id, g);
      const f = this.makeFill(g, 0);
      f.mat.uniforms.uLensPass = this.lensPass;
      // the corpus claims its pixels
      f.mat.stencilWrite = true;
      f.mat.stencilRef = 3;
      f.mat.stencilFunc = AlwaysStencilFunc;
      f.mat.stencilZPass = ReplaceStencilOp;
      f.mesh.visible = false;
      this.roman.set(id, f);
      this.scene.add(f.mesh);
    }
    this.selectionMat = this.material();
    this.selectionMat.blending = NormalBlending;
    this.selectionMat.premultipliedAlpha = true;
    this.selectionMat.transparent = true;
  }

  private material(): ShaderMaterial {
    return new ShaderMaterial({
      vertexShader: FILL_VERT,
      fragmentShader: FILL_FRAG,
      uniforms: {
        uCamPos: this.shared.uCamPos,
        uDpr: this.shared.uDpr,
        uFragOffset: this.shared.uFragOffset ?? { value: [0, 0] },
        uColor: { value: [0, 0, 0] },
        uStrength: { value: 0 },
        uSweep: { value: new Vector4() },
        uPattern: { value: 0 },
        uPulse: { value: 0 },
        uLensPass: { value: 0 },
        uColorL: { value: [0, 0, 0] },
        uStrengthL: { value: 0 },
        uPatternL: { value: 0 },
        uClaimL: { value: 1 },
      },
      blending: NoBlending,
      depthTest: false,
      depthWrite: false,
      // rings come in either winding; the shader drops the far side of the planet itself
      side: DoubleSide,
    });
  }

  private makeFill(g: BufferGeometry, order: number): Fill {
    const mat = this.material();
    const mesh = new Mesh(g, mat);
    mesh.renderOrder = order;
    return { mesh, mat, strength: 0, target: 0, colour: [0, 0, 0], colourTo: [0, 0, 0], mixT: 1, pulse: 0, pulseAt: 0, lensStrength: 0, lensTarget: 0, lensFrom: [0, 0, 0], lensTo: [0, 0, 0], lensMix: 1, lensStart: 0, facing: false, startAt: 0 };
  }

  /**
   * the corpus's state at this event; changed regions get a flash of light that fades. the
   * colours change at once (so the two layers never disagree), but the flash, the "look here",
   * waits for pulseAt, when the camera arrives: it used to have faded before the flight landed.
   * from: the entry's own place, where the change spreads out from (RIPPLE_MS), nearest land first
   */
  setRoman(control: Record<RegionId, ControlStatus>, changed: Set<string>, instant: boolean, pulseAt = 0, from: Vector3 | null = null, spreading = false) {
    this.revision++;
    this.moving = true;
    const now = performance.now();
    const moving: [Fill, number][] = [];
    for (const [id, f] of this.roman) {
      const status = control[id as RegionId] ?? 'unshown';
      const style = ROMAN_STYLE[status];
      const colour = style ? cssLinear(style.colour) : f.colourTo;
      const target = style ? style.strength : 0;
      const pattern = style ? style.pattern : 0;
      const recolour = colour.some((c, i) => c !== f.colourTo[i]);
      if (f.sweep && (instant || !spreading || target === 0 || pattern)) this.finishSweep(f);
      if (recolour || target !== f.target) {
        if (spreading && !instant && !pattern && target > 0 && f.strength === 0 && !f.sweep) this.beginSweep(f, now);
        f.colour = f.strength > 0.001 ? this.currentColour(f) : colour;
        f.colourTo = colour;
        f.mixT = instant ? 1 : 0;
        f.target = target;
        f.startAt = 0;
        if (instant) f.strength = target;
        else if (from) {
          // how far its land lies from the entry's place: the middle of its bound, on the sphere
          const b = f.mesh.geometry.boundingSphere ?? (f.mesh.geometry.computeBoundingSphere(), f.mesh.geometry.boundingSphere);
          const c = b?.center;
          const n = c ? c.length() : 0;
          moving.push([f, n > 1e-6 ? Math.acos(Math.min(1, Math.max(-1, c!.dot(from) / n))) : 0]);
        }
      } else if (instant) {
        f.mixT = 1;
        f.startAt = 0;
        f.strength = target;
      } else if (f.startAt > now) {
        // stepped past before its turn in the last step's spread came: it takes its colour now
        f.startAt = 0;
      }
      f.mat.uniforms.uPattern.value = pattern;
      if (changed.has(id) && !instant) {
        f.pulse = 1;
        f.pulseAt = pulseAt;
      } else if ((instant && spreading) || f.pulseAt > now) {
        // stepped on before it landed: a skipped event never flashes late
        f.pulse = 0;
        f.pulseAt = 0;
      }
      // claim pixels only where the corpus actually says something
      f.mat.stencilWrite = target > 0;
    }
    // the spread starts when the camera lands, with the flash: on the step's own clock it was spent
    // before a step that flies there arrived (Gaul had filled out from Alesia in mid-flight)
    const waits = rippleDelays(moving.map(([, d]) => d));
    const start = Math.max(now, pulseAt);
    moving.forEach(([f], i) => {
      const at = start + waits[i];
      f.startAt = at > now ? at : 0;
    });
  }

  // in the opening, new land takes its color from the near edge outward. draw it over the
  // older polity until it covers it, so the first trace of gold never erases a whole kingdom
  private beginSweep(f: Fill, began: number) {
    const b = f.mesh.geometry.boundingSphere!;
    const dir = b.center.clone().sub(ROME).normalize().multiplyScalar(0.5 / Math.max(0.001, b.radius));
    f.sweep = { origin: dir.dot(b.center) - 0.5, began };
    f.mat.uniforms.uSweep.value.set(dir.x, dir.y, dir.z, 0);
    f.mesh.renderOrder = 1e6;
    f.mat.blending = CustomBlending;
    f.mat.blendSrc = OneFactor;
    f.mat.blendDst = OneMinusSrcAlphaFactor;
    // the shader writes coverage as alpha. the target keeps coverage times the province's opacity
    f.mat.blendSrcAlpha = ConstantAlphaFactor;
    f.mat.blendDstAlpha = OneMinusSrcAlphaFactor;
  }

  private finishSweep(f: Fill) {
    f.sweep = undefined;
    f.mat.uniforms.uSweep.value.set(0, 0, 0, 0);
    f.mesh.renderOrder = 0;
    f.mat.blending = NoBlending;
  }

  /**
   * the corpus as it stood in the lens's year: each Roman fill keeps a second colour and strength
   * for it, read only while drawLens runs. the same meshes, so the lens costs no geometry
   */
  setLensRoman(control: Record<RegionId, ControlStatus> | null, from: 'now' | 'lens' | 'instant' = 'lens') {
    this.revision++;
    this.moving = true;
    for (const [id, f] of this.roman) {
      const style = control ? ROMAN_STYLE[control[id as RegionId] ?? 'unshown'] : undefined;
      const colour = style ? cssLinear(style.colour) : f.lensTo;
      if (from === 'now') {
        // the glass opens on the year on screen, and its year comes up through it
        f.lensFrom = f.colourTo;
        f.lensStrength = f.target;
      } else f.lensFrom = f.lensStrength > 0.001 ? this.lensColour(f) : colour;
      f.lensTo = colour;
      f.lensTarget = style ? style.strength : 0;
      f.lensStart = f.lensStrength;
      f.lensMix = 0;
      if (from === 'instant' || !control) {
        f.lensStrength = f.lensTarget;
        f.lensStart = f.lensTarget;
        f.lensMix = 1;
      }
      f.mat.uniforms.uPatternL.value = style ? style.pattern : 0;
      this.lensUniforms(f);
    }
  }

  /**
   * a fill's look in the lens's pass this frame. a land the corpus comes to hold where the world's
   * own fill showed before (or lets go of, back to the world's) would otherwise lose the world's fill
   * at once and stand bare while the corpus's colour came up: instead a growing share of the glass's
   * pixels takes the new look whole (a fine, even grain), so the two cross and every frame is a mix
   * of the old year and the new
   */
  private lensUniforms(f: Fill) {
    const u = f.mat.uniforms;
    const t = f.lensMix * f.lensMix * (3 - 2 * f.lensMix);
    if (f.lensMix < 1 && f.lensStart <= 0.002 && f.lensTarget > 0.002) {
      u.uClaimL.value = t;
      u.uStrengthL.value = f.lensTarget;
      u.uColorL.value = f.lensTo;
    } else if (f.lensMix < 1 && f.lensStart > 0.002 && f.lensTarget <= 0.002) {
      u.uClaimL.value = 1 - t;
      u.uStrengthL.value = f.lensStart;
      u.uColorL.value = f.lensFrom;
    } else {
      u.uClaimL.value = 1;
      u.uStrengthL.value = f.lensStrength;
      u.uColorL.value = f.lensMix === 1 ? f.lensTo : this.lensColour(f);
    }
  }

  private lensColour(f: Fill): [number, number, number] {
    const t = f.lensMix;
    return [f.lensFrom[0] + (f.lensTo[0] - f.lensFrom[0]) * t, f.lensFrom[1] + (f.lensTo[1] - f.lensFrom[1]) * t, f.lensFrom[2] + (f.lensTo[2] - f.lensFrom[2]) * t];
  }

  /**
   * draw the lens's year: the scene once more with every Roman fill at its lens status, claiming
   * the stencil where that year's corpus has a say, so the world's fills and borders give way to
   * it there as they do to the year on screen. the world itself stays the year on screen's
   */
  drawLens(draw: () => void) {
    this.lensPass.value = 1;
    const was: [Fill, boolean, boolean][] = [];
    for (const f of this.roman.values()) {
      was.push([f, f.mesh.visible, f.mat.stencilWrite]);
      const u = f.mat.uniforms;
      const on = u.uClaimL.value > 0.001 && (u.uStrengthL.value > 0.002 || f.lensTarget > 0);
      f.mesh.visible = f.facing && on;
      f.mat.stencilWrite = on;
    }
    const sel = this.selection?.visible;
    if (this.selection) this.selection.visible = false;
    try {
      draw();
    } finally {
      this.lensPass.value = 0;
      for (const [f, v, st] of was) {
        f.mesh.visible = v;
        f.mat.stencilWrite = st;
      }
      if (this.selection) this.selection.visible = sel ?? true;
    }
  }

  /**
   * what an event changed as the reader passed through it without stopping: a softer flash than
   * a step's, at once, so a drag through a century shows where the map is being redrawn
   */
  glow(changed: Set<string>) {
    this.revision++;
    this.moving = true;
    for (const id of changed) {
      const f = this.roman.get(id);
      if (f && f.pulse < PASSING_GLOW) {
        f.pulse = PASSING_GLOW;
        f.pulseAt = 0;
      }
    }
  }

  private currentColour(f: Fill): [number, number, number] {
    const t = f.mixT;
    return [f.colour[0] + (f.colourTo[0] - f.colour[0]) * t, f.colour[1] + (f.colourTo[1] - f.colour[1]) * t, f.colour[2] + (f.colourTo[2] - f.colour[2]) * t];
  }

  /** world fills wanted this year: key -> geometry builder, colour var, strength */
  setWorld(wanted: Map<string, WorldFill>, instant: boolean) {
    this.revision++;
    this.moving = true;
    for (const [k, w] of wanted) {
      const f = this.world.get(k);
      if (!f) {
        // built in animate(), in the order wanted (great powers first)
        this.pending.set(k, { w, instant });
        continue;
      }
      f.mesh.renderOrder = w.order;
      f.target = w.strength;
      if (instant) f.strength = w.strength;
    }
    for (const k of this.pending.keys()) if (!wanted.has(k)) this.pending.delete(k);
    for (const [k, f] of this.world) {
      if (!wanted.has(k)) {
        f.target = 0;
        if (instant) f.strength = 0;
      }
    }
  }

  /** fills still waiting to be built */
  get building() {
    return this.pending.size > 0;
  }

  private buildPending() {
    if (!this.pending.size) return;
    const t0 = performance.now();
    for (const [k, { w, instant }] of this.pending) {
      if (performance.now() - t0 > (instant ? BUILD_MS_INSTANT : BUILD_MS)) break;
      this.pending.delete(k);
      let g: BufferGeometry | null | undefined = this.kept.get(k);
      if (g) this.kept.delete(k);
      else g = fillGeometry(w.build());
      if (!g) continue;
      const f = this.makeFill(g, 1);
      f.mat.stencilWrite = true;
      f.mat.stencilRef = 2;
      f.mat.stencilFunc = GreaterStencilFunc;
      f.mat.stencilZPass = ReplaceStencilOp;
      f.colour = cssLinear(w.colour);
      f.colourTo = f.colour;
      f.mesh.renderOrder = w.order;
      f.target = w.strength;
      if (instant) f.strength = w.strength;
      this.world.set(k, f);
      this.scene.add(f.mesh);
    }
  }

  private keep(k: string, g: BufferGeometry) {
    this.kept.delete(k);
    this.kept.set(k, g);
    this.trimKept();
  }

  private trimKept() {
    while (this.kept.size > this.keepLimit) {
      const [oldest, og] = this.kept.entries().next().value as [string, BufferGeometry];
      og.dispose();
      this.kept.delete(oldest);
    }
  }

  /** a fill of this key is drawn, waiting to be built, or kept */
  has(key: string): boolean {
    return this.world.has(key) || this.pending.has(key) || this.kept.has(key);
  }

  /** build a fill ahead of the year that shows it, into the kept cache (a story warming its years) */
  warm(key: string, build: () => LonLat[][][]): void {
    if (this.has(key)) return;
    const g = fillGeometry(build());
    if (g) this.keep(key, g);
  }

  /** back to the usual cache size, dropping the oldest */
  setKeepLimit(n: number) {
    this.keepLimit = n;
    this.trimKept();
  }

  /** a selected region or polity, washed in the accent colour */
  select(polys: LonLat[][][] | null, colourVar = '--color-accent') {
    this.revision++;
    this.moving = true;
    if (this.selection) {
      this.scene.remove(this.selection);
      this.selection.geometry.dispose();
      this.selection = null;
    }
    if (!polys) return;
    const g = fillGeometry(polys);
    if (!g) return;
    this.selectionMat.uniforms.uColor.value = cssLinear(colourVar);
    this.selectionMat.uniforms.uStrength.value = 0.2;
    this.selection = new Mesh(g, this.selectionMat);
    this.selection.renderOrder = 5;
    this.scene.add(this.selection);
  }

  // the shader drops the far side. skip the whole draw when even the nearest edge
  // of the bound is beyond it, leaving room for the curve across a triangle
  cull(camera: Vector3) {
    const distance = camera.length();
    const check = (f: Fill) => {
      const b = f.mesh.geometry.boundingSphere!;
      f.facing = b.center.dot(camera) + b.radius * distance >= 0.99;
      f.mesh.visible = (f.strength > 0.002 || f.pulse > 0) && f.facing;
    };
    this.roman.forEach(check);
    this.world.forEach(check);
  }

  /** advance fades; true while anything is still moving */
  animate(dt: number): boolean {
    if (!this.moving) return false;
    this.buildPending();
    let active = this.pending.size > 0;
    const now = performance.now();
    const step = (f: Fill, rate: number) => {
      // its turn in the change spreading out has not come: the old colour holds, the flash goes on
      const waiting = f.startAt > now;
      if (waiting) active = true;
      if (f.mixT < 1 && !waiting) {
        f.mixT = Math.min(1, f.mixT + dt / 0.7);
        active = true;
      }
      if (waiting) {
        // held where it was
      } else if (Math.abs(f.strength - f.target) > 0.001) {
        const k = 1 - Math.exp(-dt / rate);
        f.strength += (f.target - f.strength) * k;
        active = true;
      } else f.strength = f.target;
      if (f.pulse > 0) {
        if (now >= f.pulseAt) f.pulse = Math.max(0, f.pulse - dt / 1.5);
        active = true;
      }
      f.mat.uniforms.uColor.value = f.mixT === 1 ? f.colourTo : this.currentColour(f);
      f.mat.uniforms.uStrength.value = f.strength;
      f.mat.uniforms.uPulse.value = f.pulse * f.pulse;
    };
    for (const f of this.roman.values()) {
      step(f, 0.22);
      if (f.sweep) {
        const s = f.sweep;
        const progress = Math.min(1, (now - s.began) / 580);
        f.mat.uniforms.uSweep.value.w = s.origin + progress * 1.85;
        f.mat.blendAlpha = f.strength;
        if (progress === 1) this.finishSweep(f);
        active = true;
      }
      // the lens's other year dissolves in over about 400 ms, after the glass has grown
      if (f.lensMix < 1 || Math.abs(f.lensStrength - f.lensTarget) > 0.001) {
        f.lensMix = Math.min(1, f.lensMix + dt / LENS_DISSOLVE_S);
        f.lensStrength += (f.lensTarget - f.lensStrength) * (1 - Math.exp(-dt / (LENS_DISSOLVE_S / 3)));
        // a crossing with the world's fill ends whole when its grain does, never with a faint tail
        const crossing = (f.lensStart <= 0.002) !== (f.lensTarget <= 0.002);
        if (Math.abs(f.lensStrength - f.lensTarget) <= 0.001 || (f.lensMix === 1 && crossing)) f.lensStrength = f.lensTarget;
        this.lensUniforms(f);
        active = true;
      }
    }
    for (const [k, f] of this.world) {
      step(f, 0.3);
      // drop world fills that have fully faded and aren't coming back soon
      if (f.target === 0 && f.strength <= 0.002) {
        this.scene.remove(f.mesh);
        this.keep(k, f.mesh.geometry);
        f.mat.dispose();
        this.world.delete(k);
      }
    }
    this.moving = active;
    this.revision++;
    return active;
  }

  dispose() {
    for (const f of [...this.roman.values(), ...this.world.values()]) {
      f.mesh.geometry.dispose();
      f.mat.dispose();
    }
    for (const g of this.kept.values()) g.dispose();
    this.kept.clear();
    this.pending.clear();
    this.selection?.geometry.dispose();
    this.selectionMat.dispose();
  }
}

