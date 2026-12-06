import type { Object3D, PerspectiveCamera, Vector3, WebGLRenderer } from 'three';
import type { KitArt, Paint } from '../kit/types';
import type { FxSpec, Vec3 } from '../script';
import type { Sprite } from '../engine/sprites';

/**
 * the effects a scene can name (fire, smoke, arrows, a sign in the sky...), each a maker that
 * builds three.js objects once and an update that poses them for a moment. like everything on the
 * stage, an effect is evaluated, never fired: the same time gives the same picture.
 *
 * to add one: write its maker (see builtin.ts), call registerFx({ kind, create }), and add its
 * line to FX_DOCS in kinds.ts so checkStory knows the name.
 */

/** the uniforms every world material shares with the scene: fog, sun, time, the sky's light */
export interface Shared {
  readonly uFog: { value: Vector3 };
  readonly uSunGlow: { value: Vector3 };
  readonly uSunDir: { value: Vector3 };
  readonly uFogK: { value: number };
  readonly uFogMax: { value: number };
  readonly uTime: { value: number };
  readonly uAmbient: { value: Vector3 };
  readonly uSkyZenith: { value: Vector3 };
  readonly uSkyMid: { value: Vector3 };
  readonly uSkyHorizon: { value: Vector3 };
  readonly uSkyHaze: { value: number };
  /** 1: fog toward the sky's colour where you look; 0: toward uFog */
  readonly uFogSky: { value: number };
  /** cut-out shadows: the way they fall on the ground, metres of shadow a metre of height, colour, strength */
  readonly uShadowDir: { value: Vector3 };
  /** across the shadow, on the ground: the view's right turned square to the shadow */
  readonly uShadowSide: { value: Vector3 };
  readonly uShadowLen: { value: number };
  readonly uShadowCol: { value: Vector3 };
  readonly uShadowK: { value: number };
}

export interface FxCtx {
  readonly renderer: WebGLRenderer;
  readonly shared: Shared;
  /** the scene's style's paint: ink for arrows, the body colour of a silhouette */
  readonly paint: Paint;
  readonly small: boolean;
  /** a number of the story's, for the effect's own randomness */
  readonly seed: number;
  /** a kit drawing made into a texture for this scene (the sign draws its art this way) */
  sprite(art: KitArt, px: number, opts?: { readonly v?: Readonly<Record<string, string | number | boolean>>; readonly seed?: number; readonly pose?: string }): Sprite;
  /** the kit's drawing, or the stage's stand-in */
  art(id: string): KitArt;
}

export interface FxFrame {
  /** scene seconds */
  readonly t: number;
  /** seconds since the effect began (its `from`, or the scene's start) */
  readonly age: number;
  /** its length, from `from` to `to`; Infinity when it runs to the scene's end */
  readonly life: number;
  /** where it is now (its `at` track) */
  readonly at: Vec3;
  readonly camera: PerspectiveCamera;
  /** reduced motion or a still: no particles flying, no flicker */
  readonly calm: boolean;
}

export interface FxInstance {
  readonly object: Object3D;
  update(f: FxFrame): void;
  /** false while a texture it needs is still being made */
  ready?(): boolean;
  dispose(): void;
}

export interface FxDef {
  readonly kind: string;
  create(spec: FxSpec, ctx: FxCtx): FxInstance;
}

const REGISTRY = new Map<string, FxDef>();

export function registerFx(def: FxDef): void {
  REGISTRY.set(def.kind, def);
}

export function fxDef(kind: string): FxDef | undefined {
  return REGISTRY.get(kind);
}

export function registeredFx(): string[] {
  return [...REGISTRY.keys()];
}

/** a number from an effect's p, or its default */
export function pNum(spec: FxSpec, key: string, dflt: number): number {
  const v = spec.p?.[key];
  return typeof v === 'number' && Number.isFinite(v) ? v : dflt;
}

export function pStr(spec: FxSpec, key: string, dflt: string): string {
  const v = spec.p?.[key];
  return typeof v === 'string' ? v : dflt;
}

export function pBool(spec: FxSpec, key: string, dflt: boolean): boolean {
  const v = spec.p?.[key];
  return typeof v === 'boolean' ? v : dflt;
}

export function pVec3(spec: FxSpec, key: string, dflt: Vec3): Vec3 {
  const v = spec.p?.[key];
  return Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === 'number') ? [v[0], v[1], v[2]] : dflt;
}
