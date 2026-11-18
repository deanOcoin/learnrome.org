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
} from 'three';
import { FILL_FRAG, FILL_VERT } from './shaders';
import { fillGeometry } from './mesh';
import { cssLinear } from './palette';
import type { LonLat } from './geo';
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
  pulse: number;
}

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

export class OverlayLayer {
  readonly scene = new Scene();
  private roman = new Map<string, Fill>();
  private world = new Map<string, Fill>();
  private selection: Mesh | null = null;
  private selectionMat: ShaderMaterial;
  private romanGeoms = new Map<string, BufferGeometry>();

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
        uColor: { value: [0, 0, 0] },
        uStrength: { value: 0 },
        uPattern: { value: 0 },
        uPulse: { value: 0 },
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
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    return { mesh, mat, strength: 0, target: 0, colour: [0, 0, 0], colourTo: [0, 0, 0], mixT: 1, pulse: 0 };
  }

  /** the corpus's state at this event; changed regions get a flash of light that fades */
  setRoman(control: Record<RegionId, ControlStatus>, changed: Set<string>, instant: boolean) {
    for (const [id, f] of this.roman) {
      const status = control[id as RegionId] ?? 'unshown';
      const style = ROMAN_STYLE[status];
      const colour = style ? cssLinear(style.colour) : f.colourTo;
      const target = style ? style.strength : 0;
      const pattern = style ? style.pattern : 0;
      const recolour = colour.some((c, i) => c !== f.colourTo[i]);
      if (recolour || target !== f.target) {
        f.colour = f.strength > 0.001 ? this.currentColour(f) : colour;
        f.colourTo = colour;
        f.mixT = instant ? 1 : 0;
        f.target = target;
        if (instant) f.strength = target;
      }
      f.mat.uniforms.uPattern.value = pattern;
      if (changed.has(id) && !instant) f.pulse = 1;
      // claim pixels only where the corpus actually says something
      f.mat.stencilWrite = target > 0;
    }
  }

  private currentColour(f: Fill): [number, number, number] {
    const t = f.mixT;
    return [f.colour[0] + (f.colourTo[0] - f.colour[0]) * t, f.colour[1] + (f.colourTo[1] - f.colour[1]) * t, f.colour[2] + (f.colourTo[2] - f.colour[2]) * t];
  }

  /** world fills wanted this year: key -> geometry builder, colour var, strength */
  setWorld(wanted: Map<string, { build: () => LonLat[][][]; colour: string; strength: number; order: number }>, instant: boolean) {
    for (const [k, w] of wanted) {
      let f = this.world.get(k);
      if (!f) {
        const g = fillGeometry(w.build());
        if (!g) continue;
        f = this.makeFill(g, 1);
        f.mat.stencilWrite = true;
        f.mat.stencilRef = 2;
        f.mat.stencilFunc = GreaterStencilFunc;
        f.mat.stencilZPass = ReplaceStencilOp;
        f.colour = cssLinear(w.colour);
        f.colourTo = f.colour;
        this.world.set(k, f);
        this.scene.add(f.mesh);
      }
      f.mesh.renderOrder = w.order;
      f.target = w.strength;
      if (instant) f.strength = w.strength;
    }
    for (const [k, f] of this.world) {
      if (!wanted.has(k)) {
        f.target = 0;
        if (instant) f.strength = 0;
      }
    }
  }

  /** a selected region or polity, washed in the accent colour */
  select(polys: LonLat[][][] | null, colourVar = '--color-accent') {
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
    this.selection.frustumCulled = false;
    this.scene.add(this.selection);
  }

  /** advance fades; true while anything is still moving */
  animate(dt: number): boolean {
    let active = false;
    const step = (f: Fill, rate: number) => {
      if (f.mixT < 1) {
        f.mixT = Math.min(1, f.mixT + dt / 0.7);
        active = true;
      }
      if (Math.abs(f.strength - f.target) > 0.001) {
        const k = 1 - Math.exp(-dt / rate);
        f.strength += (f.target - f.strength) * k;
        active = true;
      } else f.strength = f.target;
      if (f.pulse > 0) {
        f.pulse = Math.max(0, f.pulse - dt / 0.95);
        active = true;
      }
      const c = this.currentColour(f);
      f.mat.uniforms.uColor.value = c;
      f.mat.uniforms.uStrength.value = f.strength;
      f.mat.uniforms.uPulse.value = f.pulse * f.pulse;
      f.mesh.visible = f.strength > 0.002 || f.pulse > 0;
    };
    for (const f of this.roman.values()) step(f, 0.22);
    for (const [k, f] of this.world) {
      step(f, 0.3);
      // drop world fills that have fully faded and aren't coming back soon
      if (f.target === 0 && f.strength <= 0.002) {
        this.scene.remove(f.mesh);
        f.mesh.geometry.dispose();
        f.mat.dispose();
        this.world.delete(k);
      }
    }
    return active;
  }

  dispose() {
    for (const f of [...this.roman.values(), ...this.world.values()]) {
      f.mesh.geometry.dispose();
      f.mat.dispose();
    }
    this.selection?.geometry.dispose();
    this.selectionMat.dispose();
  }
}

