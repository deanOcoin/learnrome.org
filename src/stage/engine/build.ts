import {
  AlwaysDepth,
  BackSide,
  CylinderGeometry,
  DoubleSide,
  InstancedBufferAttribute,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector3,
  type InstancedBufferGeometry,
} from 'three';
import { fxDef, type FxCtx, type FxInstance, type Shared } from '../fx/registry';
import type { KitArt, Paint } from '../kit/types';
import type { ArtRef, CameraSpec, CardScene, CastSpec, FarSpec, GlobeScene, Scene as StoryScene, SetSpec, StageScene, StyleId, Vec3 } from '../script';
import { frameInsets, keepInsets } from '../styles/frame';
import type { StyleDef } from '../styles/types';
import { holdsSomething } from '../timeline/held';
import { isKeyed, numberAt, stringAt, stringSince, stringsOf, vec3At } from '../timeline/tracks';
import { hashString } from '../timeline/noise';
import { applyView, holdLift, lensShift, viewAt, type View, type ViewOpts } from './camera';
import { CAST_FRAG, CAST_VERT, crowdGap, CYCLE_RATE, IN_PLACE, layoutCrowd, MOTION_CODE, MOVING, TRAVEL_SPEED, walkedAt, walkPath, type WalkPath } from './cast';
import { css, luma, mix, pig, type RGB } from './colour';
import { artFor } from './fallback';
import { FOG_GLSL } from './glsl';
import { GROUND_FRAG, GROUND_VERT, GROUNDS } from './ground';
import { premultiplied, unitQuad } from './particles';
import { SKY_FRAG, SKY_VERT, skyOf } from './skies';
import type { Sprite, SpriteReq, Sprites } from './sprites';
import { Weather } from './weather';

/**
 * one scene of a story made into a three.js scene: its sky, ground, far layers, cast, crowds,
 * held drawings, weather and effects, built once (the textures a slice at a time by the sprite
 * cache) and posed for any scene time by update(). a story's scenes each get one of these; the
 * stage keeps the current one and its neighbours.
 */

export interface Env {
  readonly sprites: Sprites;
  /** this rig's own number with the sprite cache (a scene can have two rigs while one is rebuilt) */
  readonly user: number;
  /** bytes of texture one scene may take: its drawings are drawn smaller, the biggest first, to fit */
  readonly budget: number;
  /** bytes one held drawing's frames may take */
  readonly holdBudget: number;
  readonly small: boolean;
  readonly reduced: boolean;
  readonly renderer: import('three').WebGLRenderer;
  /** drawing-buffer pixels tall and the screen's width / height, for texture sizes */
  readonly pxH: number;
  readonly aspect: number;
  readonly seed: number;
  style(id: StyleId): StyleDef;
}

const DEG = Math.PI / 180;
// the rigs' rhythms (camera.ts), for the frames of what the viewer holds
const RIG_HZ: Partial<Record<string, number>> = { stand: 0.2, kneel: 0.18, walk: 1.85, run: 2.7, ride: 1.05, gallop: 2.05, boat: 0.15 };
// how dark a sky's shadows fall
const SHADOW_K: Partial<Record<string, number>> = { dawn: 0.42, morning: 0.45, noon: 0.5, afternoon: 0.48, dusk: 0.4, night: 0.12, moonlit: 0.3, storm: 0.15, overcast: 0.18, fire: 0.3, eclipse: 0.12, gold: 0.3, interior: 0.25 };
// what the viewer holds, in a silhouette look's held paint: how much of the scene's light falls on it,
// and the brightness its own light (a torch) is kept under, below the glow's knee (post.ts, 0.8)
const HELD_AMBIENT = 0.6;
// the smallest height a scene's budget may draw its textures at: below it a figure stops reading
const MIN_CAP = 96;
const HELD_KNEE = 0.72;
// how far a silhouette look darkens each ground toward its body colour: snow and water keep light
const DARK: Partial<Record<string, number>> = { snow: 0.3, water: 0.42, marble: 0.5, sand: 0.58 };
const DEFAULT_CAMERA: CameraSpec = { keys: [{ t: 0, v: { pos: [0, 1.7, 12], look: [0, 1.7, 0], fov: 40 } }] };
// a card's emblem: the height of its box and where its foot stands, metres before the card's camera
const EMBLEM_H = 2;
const EMBLEM_FOOT = 2.45;

interface Part {
  readonly mesh: Mesh;
  readonly mat: ShaderMaterial;
  /** its shadow on the ground, when the scene casts them */
  readonly shadow: Mesh | null;
  /** pose to sprite, for this part's art */
  readonly sprites: Map<string, Sprite>;
  readonly art: KitArt;
}

interface CastEntry {
  readonly spec: CastSpec;
  readonly parts: Part[];
  readonly onCamera: boolean;
  readonly hold: boolean;
  readonly h: number;
  readonly order: number;
  /** a card's emblem: its box's foot is placed, whatever the drawing's anchor */
  readonly emblem: boolean;
  /** a walker moved by keys: how far it has gone by each moment (pathOf), measured when first asked */
  path?: WalkPath | null;
}

interface FarEntry {
  readonly mesh: Mesh;
  readonly mat: ShaderMaterial;
  /** set once the scene's textures are sized (settle) */
  sprite: Sprite | null;
}

// the poses whose frames play once from when they come in, rather than loop (the kit's fall)
const ONCE: ReadonlySet<string> = new Set(['fall']);

/** a texture the scene wants, and where the sprite goes once the scene's budget has sized it */
interface Want {
  readonly req: SpriteReq;
  readonly put: (s: Sprite) => void;
}

// a sprite an effect holds from the moment it asks, before the scene has sized its textures: it
// reads as not ready until then, and as the real one after
const UNSIZED: Partial<Sprite> = { ready: false, tex: null, frames: 1, cols: 1, rows: 1, cellU: 1, cellV: 1, strideU: 1, strideV: 1, rw: 1, rh: 1, ax: 0.5, ay: 0, bytes: 0 };
function lateSprite(): { sprite: Sprite; put: (s: Sprite) => void } {
  let real: Sprite | null = null;
  const sprite = new Proxy({} as Sprite, {
    get: (_t, k) => (real ? real[k as keyof Sprite] : UNSIZED[k as keyof Sprite]),
  });
  return { sprite, put: (s) => (real = s) };
}

interface FxEntry {
  readonly inst: FxInstance;
  readonly spec: import('../script').FxSpec;
}

const FAR_VERT = /* glsl */ `
uniform float uRepeat;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  // seen from inside the band, so its u runs right to left: turned back, the lit edges stay lit
  vUv = vec2((1.0 - uv.x) * uRepeat, uv.y);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const FAR_FRAG = /* glsl */ `
${FOG_GLSL}
uniform sampler2D uMap;
uniform vec3 uAmbient;
uniform float uAmbientK;
uniform float uOpacity;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vec4 c = texture2D(uMap, vUv) * uOpacity;
  if (c.a < 0.004) discard;
  c.rgb *= mix(vec3(1.0), uAmbient, uAmbientK);
  gl_FragColor = fogged(c, vWorld);
}
`;

export class SceneRig {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(40, 16 / 9, 0.05, 4000);
  readonly style: StyleDef;
  readonly kind: StoryScene['kind'];
  readonly shared: Shared;
  /** first person: the view darkens toward its edge */
  readonly hole: number;
  /** first person with something held: on an upright screen it stands on a floor (held.ts) */
  readonly floored: boolean;
  /** the share of the view's height the floor takes, this frame */
  private floor = 0;
  private cameraSpec: CameraSpec;
  private casts: CastEntry[] = [];
  private far: FarEntry[] = [];
  private fx: FxEntry[] = [];
  private weather: Weather | null = null;
  private ground: Mesh | null = null;
  private sky: Mesh | null = null;
  private light: -1 | 1 = 1;
  private paint: Paint;
  private silhouette: boolean;
  private v3 = new Vector3();
  private flatRight = new Vector3();
  private static X = new Vector3(1, 0, 0);
  private static Y = new Vector3(0, 1, 0);
  private right = new Vector3();
  private up = new Vector3();
  private fwd = new Vector3();
  private lastView: View | null = null;
  private disposed = false;
  private calm = false;
  private wants: Want[] = [];
  /** the side of the largest frame the scene's budget left its textures, pixels (Infinity: none needed) */
  cap = Infinity;

  constructor(
    readonly env: Env,
    readonly spec: StoryScene,
    readonly index: number,
    styleId: StyleId,
  ) {
    this.kind = spec.kind;
    this.style = env.style(styleId);
    this.paint = this.style.paint;
    this.silhouette = this.paint.mode === 'silhouette';
    this.shared = {
      uFog: { value: new Vector3() },
      uSunGlow: { value: new Vector3() },
      uSunDir: { value: new Vector3(0, 0.3, -1).normalize() },
      uFogK: { value: 0 },
      uFogMax: { value: 0 },
      uTime: { value: 0 },
      uAmbient: { value: new Vector3(1, 1, 1) },
      uSkyZenith: { value: new Vector3() },
      uSkyMid: { value: new Vector3() },
      uSkyHorizon: { value: new Vector3() },
      uSkyHaze: { value: 0 },
      uFogSky: { value: 0 },
      uShadowDir: { value: new Vector3(0, 0, -1) },
      uShadowSide: { value: new Vector3(1, 0, 0) },
      uShadowLen: { value: 0.3 },
      uShadowCol: { value: new Vector3() },
      uShadowK: { value: 0 },
    };
    this.cameraSpec = spec.kind === 'stage' ? spec.camera : spec.kind === 'card' ? cardCamera(spec) : DEFAULT_CAMERA;
    this.hole = spec.kind === 'stage' && spec.camera.rig && spec.camera.rig.kind !== 'stand' ? 0.42 : spec.kind === 'stage' && spec.camera.rig ? 0.3 : 0;
    this.floored = holdsSomething(spec);
    if (spec.kind === 'stage') this.buildStage(spec);
    else if (spec.kind === 'globe') this.buildGlobe(spec);
    else this.buildCard(spec);
    this.settle();
  }

  /* ------------------------------------------------------------ the scene's textures, sized */

  private want(req: SpriteReq, put: (s: Sprite) => void): void {
    this.wants.push({ req, put });
  }

  // every texture the scene asked for, sized to its budget, then asked of the cache. what a scene
  // needs is summed first; past the budget the biggest frames are drawn smaller, step by step (each
  // frame's area capped, so a wide drawing, a bridge of boats, gives as much as a tall one), until
  // it fits: what is large on screen gives a little sharpness and nothing small loses any. a held
  // drawing's frames have a budget of their own besides (Stage.ts)
  private settle(): void {
    const sprites = this.env.sprites;
    const sized = (w: Want, area: number): SpriteReq => ({ ...w.req, px: Math.min(w.req.px, Math.sqrt(area / Math.max(0.05, w.req.art.aspect))) });
    const total = (area: number): number => {
      const seen = new Set<string>();
      let sum = 0;
      for (const w of this.wants) {
        const p = sprites.plan(sized(w, area));
        if (seen.has(p.key)) continue;
        seen.add(p.key);
        sum += p.bytes;
      }
      return sum;
    };
    let area = Infinity;
    if (total(area) > this.env.budget) {
      // the largest frame (as a square, a side of `side` pixels) that fits, never below one that
      // still reads
      let side = 2048;
      while (side > MIN_CAP && total(side * side) > this.env.budget) side = Math.max(MIN_CAP, Math.floor(side * 0.9));
      area = side * side;
    }
    this.cap = Number.isFinite(area) ? Math.round(Math.sqrt(area)) : Infinity;
    for (const w of this.wants) w.put(sprites.get(sized(w, area), this.env.user));
    this.wants = [];
  }

  /* ------------------------------------------------------------ building */

  private buildStage(s: StageScene): void {
    this.buildSet(s.set);
    for (const c of s.cast) this.safely(`cast ${c.id ?? c.art.kit}`, () => this.addCast(c, false));
    s.camera.rig?.hold?.forEach((a, i) => this.safely(`held ${a.kit}`, () => this.addHold(a, i)));
    if (s.set.weather && !this.env.reduced) {
      const fog = new Vector3().copy(this.shared.uFog.value);
      this.weather = new Weather(s.set.weather, this.shared, this.env.small, this.env.seed + this.index * 13, [fog.x, fog.y, fog.z]);
      this.scene.add(this.weather.mesh);
    }
    for (const f of s.fx ?? []) this.safely(`effect ${f.kind}`, () => this.addFx(f));
  }

  // one malformed thing in a scene is left out, not the whole scene (checkStory names it)
  private safely(what: string, fn: () => void): void {
    try {
      fn();
    } catch (e) {
      if (import.meta.env.DEV) console.warn(`stage: ${this.spec.id}: left out the ${what}`, e);
    }
  }

  private buildGlobe(s: GlobeScene): void {
    // only the cut-outs over the map: no sky, no ground, a clear frame the globe shows through
    this.light = 1;
    this.shared.uFogMax.value = 0;
    for (const c of s.over ?? []) this.safely(`cast ${c.id ?? c.art.kit}`, () => this.addCast(c, false));
  }

  private buildCard(s: CardScene): void {
    if (s.set) this.buildSet(s.set);
    else this.buildPlain();
    if (s.card.emblem) {
      // a soft light behind the emblem, so a coin or a seal reads against any backdrop
      this.addFx({ kind: 'glow', at: [0, 3.45, -0.6], p: { size: 6.5, strength: 0.55, colour: 'gold', flicker: 0 } });
      // the emblem hangs above the words, drifting a little like a coin held to the light. its box's
      // foot stands at 2.45 whatever the drawing's anchor (a coin is anchored at its middle), so
      // the words under it never cover it (poseCast)
      this.addCast({ id: 'emblem', art: s.card.emblem, at: [0, EMBLEM_FOOT, 0], h: EMBLEM_H, motion: { kind: 'float', speed: 0.12, amount: 0.06 }, flat: true }, false, 0, true);
    }
  }

  private buildPlain(): void {
    const field = this.style.world.field ? pig(this.style.world.field) : this.silhouette ? pig('night') : pig('parchment');
    this.addSky(null, field);
  }

  private buildSet(set: SetSpec): void {
    const sky = skyOf(set.sky);
    const flat = this.style.world.sky === 'flat';
    const field: RGB = this.style.world.field ? pig(this.style.world.field) : sky.horizon;
    this.addSky(flat ? null : set, field);
    // light: where the set says, else the side the sun is on
    const sunAz = set.sky.sun?.az ?? sky.sunAt?.az ?? 30;
    this.light = set.light ? (set.light.from === 'left' ? -1 : 1) : sunAz < 0 ? -1 : 1;
    const fogCol: RGB = set.fog?.colour ? pig(set.fog.colour) : flat ? field : sky.horizon;
    const density = set.fog?.density ?? 0.2;
    this.shared.uFog.value.set(...fogCol);
    this.shared.uFogK.value = density * 0.0018;
    this.shared.uFogMax.value = this.style.world.fog ? 1 : 0;
    const lit = !flat && !!(sky.sunDir || sky.moonDir);
    this.shared.uSunGlow.value.set(...(lit ? sky.glow : fogCol));
    this.shared.uFogSky.value = !flat && !set.fog?.colour ? 1 : 0;
    this.shared.uSkyZenith.value.set(...sky.zenith);
    this.shared.uSkyMid.value.set(...sky.mid);
    this.shared.uSkyHorizon.value.set(...sky.horizon);
    this.shared.uSkyHaze.value = sky.sunDir && !flat ? Math.min(1, sky.haze) : 0;
    if (sky.sunDir) this.shared.uSunDir.value.set(...sky.sunDir);
    else if (sky.moonDir) this.shared.uSunDir.value.set(...sky.moonDir);
    const amb: RGB = flat ? [1, 1, 1] : sky.ambient;
    this.shared.uAmbient.value.set(...amb);
    this.setShadows(set, sky, flat);

    // how far the world reaches: the farthest layer, with room
    const cam0 = this.cameraSpec.keys[0]?.v.pos ?? [0, 1.7, 12];
    const farthest = Math.max(600, ...(set.far ?? []).map((f) => cam0[2] - f.z));
    this.camera.far = Math.max(2500, farthest * 1.8);

    // the ground, or the line a vase's figures stand on, or nothing
    const ground = set.ground?.kind ?? 'grass';
    if (this.style.world.ground !== 'none' && ground !== 'none') {
      const line = this.style.world.ground === 'line';
      const look = GROUNDS[ground] ?? GROUNDS.grass;
      const lookZ = this.cameraSpec.keys[0]?.v.look[2] ?? 0;
      const river = set.ground?.river;
      const mat = new ShaderMaterial({
        vertexShader: GROUND_VERT,
        fragmentShader: GROUND_FRAG,
        uniforms: {
          ...this.shared,
          uA: { value: new Vector3(...(line ? field : look.a)) },
          uB: { value: new Vector3(...look.b) },
          uC: { value: new Vector3(...look.c) },
          uPattern: { value: look.pattern },
          uScale: { value: look.scale },
          uTint: { value: new Vector3(...(set.ground?.tint ? pig(set.ground.tint) : look.a)) },
          uTintK: { value: set.ground?.tint ? 0.35 : 0 },
          uDark: { value: this.silhouette ? DARK[ground] ?? 0.72 : 0 },
          uSheen: { value: line ? 0 : this.silhouette ? 0.32 : 0.12 },
          uGlint: { value: new Vector3(...(sky.sunDir ? sky.sun : sky.moonDir ? mix(sky.sun, sky.glow, 0.3) : sky.glow)) },
          uDarkCol: { value: new Vector3(...css(this.paint.body)) },
          uRiver: { value: river ? [river.at, river.width, river.along === 'z' ? 1 : 0, 1] : [0, 0, 0, 0] },
          uRiverCol: { value: new Vector3(...pig('river')) },
          // a straight shore (Titus's beach) takes 0; the banks wander by a third of the width else
          uRiverWobble: { value: Math.max(0, Math.min(2, river?.wobble ?? 0.35)) },
          uSky: { value: new Vector3(...sky.horizon) },
          uLine: { value: line ? 1 : 0 },
          uLineCol: { value: new Vector3(...css(this.paint.ink)) },
          uLineZ: { value: lookZ },
        },
      });
      const size = this.camera.far * 2;
      const geo = new PlaneGeometry(size, size, 1, 1);
      geo.rotateX(-Math.PI / 2);
      const g = new Mesh(geo, mat);
      g.renderOrder = -50;
      g.frustumCulled = false;
      this.ground = g;
      this.scene.add(g);
      // pottery: the painted line the figures stand on, a strip across the picture under their feet
      if (line) {
        const cam = this.cameraSpec.keys[0]?.v;
        const d0 = cam ? Math.hypot(cam.pos[0] - cam.look[0], cam.pos[1] - cam.look[1], cam.pos[2] - cam.look[2]) : 12;
        const th = Math.max(0.03, d0 * 0.006);
        const strip = new PlaneGeometry(1, 1);
        strip.translate(0, -0.5, 0);
        const lm = new ShaderMaterial({
          vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          fragmentShader: 'uniform vec3 uCol; void main() { gl_FragColor = vec4(uCol, 1.0); }',
          uniforms: { uCol: { value: new Vector3(...contrasting(field, this.paint)) } },
          // over the ground plane whatever the depth; the cast, drawn later, stands on it
          depthTest: false,
          depthWrite: false,
        });
        const ls = new Mesh(strip, lm);
        ls.scale.set(this.camera.far * 2, th, 1);
        ls.position.set(cam ? cam.look[0] : 0, 0.002, lookZ + 0.05);
        ls.renderOrder = -45;
        ls.frustumCulled = false;
        this.scene.add(ls);
      }
    }

    // far layers: each a band round the scene at its distance, the kit's drawing repeated along it
    const layers = [...(set.far ?? [])].sort((a, b) => a.z - b.z);
    layers.forEach((f, i) => this.addFar(f, cam0, i));
  }

  private addSky(set: SetSpec | null, field: RGB): void {
    const sky = set ? skyOf(set.sky) : null;
    const u: Record<string, { value: unknown }> = {
      uInvViewProj: { value: new Matrix4() },
      uZenith: { value: new Vector3(...(sky?.zenith ?? field)) },
      uMid: { value: new Vector3(...(sky?.mid ?? field)) },
      uHorizon: { value: new Vector3(...(sky?.horizon ?? field)) },
      uUnder: { value: new Vector3(...(sky?.under ?? field)) },
      uSunCol: { value: new Vector3(...(sky?.sun ?? field)) },
      uGlow: { value: new Vector3(...(sky?.glow ?? field)) },
      uSunDir: { value: new Vector3(...(sky?.sunDir ?? [0, 1, 0])) },
      uHasSun: { value: sky?.sunDir ? 1 : 0 },
      uSunSize: { value: sky?.sunSize ?? 1.5 },
      uHaze: { value: sky?.haze ?? 0 },
      uMoonDir: { value: new Vector3(...(sky?.moonDir ?? [0, 1, 0])) },
      uHasMoon: { value: sky?.moonDir ? 1 : 0 },
      uMoonPhase: { value: sky?.moonPhase ?? 1 },
      uStars: { value: this.env.small ? (sky?.stars ?? 0) * 0.8 : (sky?.stars ?? 0) },
      uClouds: { value: sky?.clouds ?? 0 },
      uCloudLit: { value: new Vector3(...(sky?.cloudLit ?? field)) },
      uCloudShade: { value: new Vector3(...(sky?.cloudShade ?? field)) },
      uTime: this.shared.uTime,
      uFlat: { value: sky ? 0 : 1 },
      uField: { value: new Vector3(...field) },
      uFlash: { value: 0 },
    };
    const mat = new ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: u, depthWrite: false, depthTest: false });
    const m = new Mesh(new PlaneGeometry(2, 2), mat);
    m.frustumCulled = false;
    m.renderOrder = -100;
    this.sky = m;
    this.scene.add(m);
  }

  private addFar(f: FarSpec, cam0: Vec3, i: number): void {
    const art = artFor(`far-${f.kind}`);
    const h = f.h ?? art.h;
    const R = Math.max(40, cam0[2] - f.z);
    // the layer's height on screen: what the texture needs
    const need = this.needFar(h, R);
    const mat = premultiplied({
      vertexShader: FAR_VERT,
      fragmentShader: FAR_FRAG,
      uniforms: {
        ...this.shared,
        uMap: { value: null },
        uRepeat: { value: 1 },
        uAmbientK: { value: this.ambientK() },
        uOpacity: { value: 1 },
      },
      depthWrite: true,
    });
    mat.side = BackSide;
    // the band's height and where it stands are known once the drawing is measured, in update
    const geo = new CylinderGeometry(R, R, 1, 160, 1, true);
    geo.translate(0, 0.5, 0);
    const m = new Mesh(geo, mat);
    m.position.set(cam0[0], 0, cam0[2]);
    m.renderOrder = -40 + i;
    m.frustumCulled = false;
    m.visible = false;
    m.userData = { h, R };
    const entry: FarEntry = { mesh: m, mat, sprite: null };
    this.want({ art, v: f.v, seed: f.seed ?? i + 1, paint: this.paint, paintId: this.style.id, light: this.light, px: need, wide: true }, (s) => (entry.sprite = s));
    this.far.push(entry);
    this.scene.add(m);
  }

  private addHold(a: ArtRef, i: number): void {
    const art = artFor(a.kit);
    // what is held moves with the gait: a pose named for the rig (gallop, walk) unless the story names one
    const rig = this.spec.kind === 'stage' ? this.spec.camera.rig?.kind : undefined;
    const want = a.pose ?? [rig, rig === 'ride' || rig === 'run' ? 'walk' : undefined, rig === 'stand' || rig === 'kneel' || rig === 'boat' ? 'still' : undefined, 'stand', 'still'].find((p) => !!p && p in art.poses);
    this.addCast({ id: `hold-${i}`, art: want ? { ...a, pose: want } : a, at: [0, 0, -1], h: art.h, on: 'camera' }, true, i);
  }

  private addCast(c: CastSpec, hold: boolean, holdIndex = 0, emblem = false): void {
    const art = artFor(c.art.kit);
    const h = c.h ?? art.h;
    const onCamera = c.on === 'camera';
    // what the viewer holds in first person: drawn in the style's held paint where it has one (a
    // silhouette look's would make it one dark shape), lit by the scene, faded at its box's edges
    const held = onCamera && art.kind === 'hold';
    const heldPaint = held ? this.style.held : undefined;
    const paint = heldPaint ?? this.paint;
    const paintId = heldPaint ? `${this.style.id}:held` : this.style.id;
    // a held drawing's frames are each a whole frame of the picture: they get a budget of their own
    const budget = held ? this.env.holdBudget : undefined;
    const face = c.face ?? 1;
    const light = (this.light * face) as -1 | 1;
    // a cast that marches, walks, runs, gallops, cheers, rows or falls takes the pose of that
    // name when its drawing has one and the story names no pose of its own
    const motionPose = c.motion && !c.art.pose && c.pose === undefined && c.motion.kind in art.poses ? c.motion.kind : undefined;
    const poses = new Set<string>(c.art.pose ? [c.art.pose] : motionPose ? [motionPose] : []);
    for (const p of stringsOf(c.pose)) poses.add(p);
    if (!poses.size) poses.add('');
    const need = onCamera ? this.needCamera(h, c) : this.needWorld(c, h);
    const parts: Part[] = [];
    const motion = c.motion?.kind;
    // only what stands on the ground casts a shadow on it: a coin in the air, a bird, a sign do not
    const grounded = vec3At(c.at, 0, [0, 0, 0])[1] < 0.3 && motion !== 'float';
    if (c.crowd) {
      const variants = c.crowd.variants ?? [];
      const arts = variants.length ? variants.map((v) => ({ ref: v, art: artFor(v.kit) })) : [{ ref: c.art, art }];
      const copies = layoutCrowd(c.crowd, { w: h * art.aspect, h, face, motion, variants: variants.length, kind: art.kind, scale: h / art.h });
      arts.forEach(({ ref, art: va }, vi) => {
        const mine = copies.filter((cp) => (variants.length ? cp.variant === vi : true));
        if (!mine.length) return;
        const vh = c.h ?? va.h;
        const sprites = new Map<string, Sprite>();
        for (const p of poses) {
          this.want({ art: va, pose: p || ref.pose, v: ref.v, seed: ref.seed, paint, paintId, light, px: need * (vh / h), budget }, (s) => sprites.set(p, s));
        }
        const geo = unitQuad();
        const spot = new Float32Array(mine.length * 4);
        const misc = new Float32Array(mine.length * 4);
        mine.forEach((cp, k) => {
          spot.set([cp.x, cp.z, cp.s, cp.ph], k * 4);
          misc.set([cp.flip, cp.delay, cp.r, 0], k * 4);
        });
        geo.setAttribute('aSpot', new InstancedBufferAttribute(spot, 4));
        geo.setAttribute('aMisc', new InstancedBufferAttribute(misc, 4));
        geo.instanceCount = mine.length;
        parts.push(this.part(geo, sprites, va, onCamera, vh, grounded, held));
      });
    } else {
      const sprites = new Map<string, Sprite>();
      for (const p of poses) {
        this.want({ art, pose: p || c.art.pose, v: c.art.v, seed: c.art.seed, paint, paintId, light, px: need, budget }, (s) => sprites.set(p, s));
      }
      const geo = unitQuad();
      geo.setAttribute('aSpot', new InstancedBufferAttribute(new Float32Array([0, 0, 1, 0]), 4));
      geo.setAttribute('aMisc', new InstancedBufferAttribute(new Float32Array([1, 0, 0.5, 0]), 4));
      geo.instanceCount = 1;
      parts.push(this.part(geo, sprites, art, onCamera, h, grounded, held));
    }
    for (const p of parts) {
      if (onCamera) {
        p.mesh.renderOrder = 1000 + holdIndex + (hold ? 0 : 100);
        // over everything whatever its depth, but its own depth written: the looks' passes read
        // what is near from depth (a film's long lens softens what stands far back, a relief raises
        // what is near, a shadow play sharpens what is pressed to the cloth), and a held drawing
        // that wrote none was taken for the far sky behind it and drawn soft and doubled. a test
        // that always passes, since a test turned off writes no depth either
        p.mat.depthTest = true;
        p.mat.depthFunc = AlwaysDepth;
        p.mat.depthWrite = true;
      }
      this.scene.add(p.mesh);
    }
    this.casts.push({ spec: c, parts, onCamera, hold, h, order: holdIndex, emblem });
  }

  private part(geo: InstancedBufferGeometry, sprites: Map<string, Sprite>, art: KitArt, onCamera: boolean, h: number, grounded = true, held = false): Part {
    // a held drawing in its own paint (a silhouette look's) takes some of the scene's light, as the
    // near things of a lit diorama do; and only there is its light kept under the glow's knee
    const lit = held && !!this.style.held;
    const mat = premultiplied({
      vertexShader: CAST_VERT,
      fragmentShader: CAST_FRAG,
      uniforms: {
        ...this.shared,
        uMap: { value: null },
        uOpacity: { value: 1 },
        uAmbientK: { value: lit ? HELD_AMBIENT : onCamera ? this.ambientK() * 0.8 : this.ambientK() },
        uFogOn: { value: onCamera ? 0 : 1 },
        uHeld: { value: held ? 1 : 0 },
        uHeldKnee: { value: lit ? HELD_KNEE : 9 },
        uHeldGlow: { value: lit ? 1 : 0 },
        uAt: { value: new Vector3() },
        uSize: { value: [1, 1] },
        uAnchor: { value: [0.5, 0] },
        uRight: { value: new Vector3(1, 0, 0) },
        uUp: { value: new Vector3(0, 1, 0) },
        uRoll: { value: 0 },
        uFlip: { value: 1 },
        uGrow: { value: 1 },
        uVel: { value: new Vector3() },
        uCycle: { value: 1 },
        uFrames: { value: 1 },
        uFrame: { value: -1 },
        uGrid: { value: [1, 1] },
        uCell: { value: [1, 1, 1, 1] },
        uMotion: { value: [0, 0, 0, h] },
        uExtend: { value: 0 },
        // the cast's own clock: scene time less when it came on
        uTime: { value: 0 },
      },
      depthWrite: true,
    });
    const mesh = new Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.visible = false;
    let shadow: Mesh | null = null;
    if (!onCamera && grounded && this.shared.uShadowK.value > 0) {
      // the same copies, the same uniforms (so one write poses both), laid on the ground
      const sm = premultiplied({ vertexShader: CAST_VERT, fragmentShader: CAST_FRAG, uniforms: { ...mat.uniforms, ...this.shared, uTime: mat.uniforms.uTime }, depthTest: false });
      sm.defines = { SHADOW: 1 };
      // laid down on the ground its corners wind the other way: drawn from both sides
      sm.side = DoubleSide;
      shadow = new Mesh(geo, sm);
      shadow.frustumCulled = false;
      shadow.visible = false;
      shadow.renderOrder = -20;
      this.scene.add(shadow);
    }
    return { mesh, mat, sprites, art, shadow };
  }

  private addFx(f: import('../script').FxSpec): void {
    const def = fxDef(f.kind);
    if (!def) return;
    const ctx: FxCtx = {
      renderer: this.env.renderer,
      shared: this.shared,
      paint: this.paint,
      small: this.env.small,
      seed: this.env.seed + this.index * 97 + this.fx.length * 7,
      sprite: (art, px, o) => {
        const late = lateSprite();
        this.want({ art, pose: o?.pose, v: o?.v, seed: o?.seed, paint: this.paint, paintId: this.style.id, light: this.light, px }, late.put);
        return late.sprite;
      },
      art: artFor,
    };
    const inst = def.create(f, ctx);
    this.scene.add(inst.object);
    this.fx.push({ inst, spec: f });
  }

  // cut-out shadows from the sun (or the moon): long when it is low, faint under cloud or at night
  private setShadows(set: SetSpec, sky: ReturnType<typeof skyOf>, flat: boolean): void {
    const ground = set.ground?.kind ?? 'grass';
    if (flat || this.style.world.ground !== 'natural' || ground === 'none' || ground === 'water') return;
    const strength = SHADOW_K[set.sky.preset] ?? 0.3;
    const src = sky.sunDir && set.sky.preset !== 'eclipse' ? sky.sunDir : sky.moonDir;
    let len = 0.35;
    let k = strength;
    if (src && src[1] > 0.01) {
      const d = new Vector3(-src[0], 0, -src[2]);
      if (d.lengthSq() < 1e-6) d.set(0, 0, -1);
      d.normalize();
      this.shared.uShadowDir.value.copy(d);
      len = Math.min(6, Math.max(0.3, 1 / Math.tan(Math.asin(Math.min(1, src[1])))));
      if (!sky.sunDir) k *= 0.5;
    } else {
      // no sun to speak of: a short soft shadow falling away from the view
      this.shared.uShadowDir.value.set(0, 0, -1);
      k *= 0.6;
    }
    this.shared.uShadowLen.value = len;
    this.shared.uShadowK.value = k;
    this.shared.uShadowCol.value.set(...(this.silhouette ? css(this.paint.body) : mix(pig('black-glaze'), sky.ambient, 0.15)));
  }

  private ambientK(): number {
    // a silhouette is black whatever the sky; a painted figure takes some of the sky's light
    if (this.silhouette) return 0;
    if (this.style.world.sky === 'flat') return 0;
    return 0.6;
  }

  /* ------------------------------------------------------------ texture sizes */

  // the most a cast's art covers on screen over the scene, in drawing-buffer pixels
  private needWorld(c: CastSpec, h: number): number {
    const dur = this.spec.dur;
    const times = sampleTimes(dur, this.cameraSpec);
    const grow = maxOf(c.grow, 1);
    const [ex, ez] = c.crowd ? crowdReach(c, h, artFor(c.art.kit)) : [0, 0];
    let best = 0;
    const motion = c.motion;
    const vel = motion && MOVING.has(motion.kind) && !isKeyed(c.at) ? velocityOf(c, motion.speed ?? TRAVEL_SPEED[motion.kind] ?? 1.3) : null;
    for (const t of times) {
      const v = viewAt(this.cameraSpec, t, this.viewOpts(this.env.aspect, true));
      const at = vec3At(c.at, t, [0, 0, 0]);
      const base: Vec3 = vel ? [at[0] + vel[0] * t, at[1] + vel[1] * t, at[2] + vel[2] * t] : at;
      const pts: Vec3[] = ex || ez
        ? [
            [base[0] - ex, base[1], base[2] + ez],
            [base[0] + ex, base[1], base[2] + ez],
            [base[0], base[1], base[2] + ez],
            base,
          ]
        : [base];
      for (const p of pts) best = Math.max(best, projected(v, p, h * grow, this.env.pxH));
    }
    return clampPx(best);
  }

  private needCamera(h: number, c: CastSpec): number {
    const v = viewAt(this.cameraSpec, 0, this.viewOpts(this.env.aspect, true));
    const at = vec3At(c.at, 0, [0, 0, -1]);
    const d = Math.max(0.2, -at[2]);
    const tv = Math.tan((v.vfov * DEG) / 2);
    // a kit's held drawing is the 16:9 frame (see poseCast): its height on screen follows the view
    // and the picture the look's frame leaves
    if (artFor(c.art.kit).kind === 'hold' && c.on === 'camera') {
      const pic = pictureOf(frameInsets(this.style.id, this.env.aspect, 1));
      return clampPx((Math.pow(v.holdScale, 0.35) * Math.tan((v.baseFov * DEG) / 2) * this.env.pxH * pic) / tv);
    }
    const px = (h * v.holdScale) / (2 * tv * d) * this.env.pxH;
    return clampPx(px);
  }

  private needFar(h: number, R: number): number {
    const v = viewAt(this.cameraSpec, 0, this.viewOpts(this.env.aspect, true));
    return Math.min(2048, Math.max(48, (h / (2 * Math.tan((v.vfov * DEG) / 2) * R)) * this.env.pxH * 1.15));
  }

  /* ------------------------------------------------------------ the moment */

  // the rig's rhythm for what the viewer holds: frame cycles a second, and the cycle's low point
  private gait(): { rate: number; low: number } | null {
    const rig = this.spec.kind === 'stage' ? this.spec.camera.rig?.kind : undefined;
    if (!rig) return null;
    const rate = RIG_HZ[rig] ?? 1;
    // walking: a cycle of the drawing is two steps; riding: one stride a bob
    return rig === 'walk' || rig === 'run' ? { rate: rate / 2, low: 0 } : { rate, low: 0.75 };
  }

  ready(): boolean {
    for (const c of this.casts) for (const p of c.parts) for (const s of p.sprites.values()) if (!s.ready) return false;
    for (const f of this.far) if (f.sprite && !f.sprite.ready) return false;
    for (const f of this.fx) if (f.inst.ready && !f.inst.ready()) return false;
    return true;
  }

  /**
   * how the camera is asked for a view at this aspect: with the shares of the screen the look's
   * frame covers, so a keep box shows inside it. a coin's round field is framed by its own stories
   */
  private viewOpts(aspect: number, calm: boolean): ViewOpts {
    if (this.style.frame === 'roundel') return { aspect, calm };
    const ins = keepInsets(this.style.id, aspect, 1);
    return { aspect, calm, side: (ins.left + ins.right) / aspect };
  }

  /**
   * the lens's slide on an upright screen (camera.ts), or none: a coin's round field stays centred
   * on the screen with what is struck on it, and a card's emblem is placed for the words under it
   */
  lens(aspect: number): number {
    if (this.style.frame === 'roundel') return 0;
    if (this.spec.kind === 'card' && this.spec.card.emblem) return 0;
    return lensShift(aspect);
  }

  /**
   * pose everything for scene time u. floor: the share of the screen's height at its foot that a
   * held drawing stands on (an upright screen in first person, held.ts); the stage draws it dark
   */
  update(u: number, o: { aspect: number; height?: number; calm: boolean; floor?: number }): void {
    if (this.disposed) return;
    const cam = this.camera;
    const view = viewAt(this.cameraSpec, u, this.viewOpts(o.aspect, o.calm));
    this.lastView = view;
    this.floor = this.floored ? Math.max(0, Math.min(0.4, o.floor ?? 0)) : 0;
    applyView(cam, view, o.aspect, this.lens(o.aspect));
    // on a short phone the figure and its source sit beside the emblem (player.css)
    if (this.spec.kind === 'card' && this.spec.card.emblem && o.height && o.height <= 740) {
      const p = cam.projectionMatrix.elements;
      if (o.height <= 540 && o.aspect >= 1.25) {
        p[8] = 0.63;
        p[9] = 0.12;
      } else {
        // lift the emblem clear of the tallest panels, leaving the top row for the controls
        p[0] *= 0.74;
        p[5] *= 0.74;
        p[9] = -0.29;
      }
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    }
    this.shared.uTime.value = u;
    cam.matrixWorld.extractBasis(this.right, this.up, this.fwd);

    if (this.sky) {
      const su = (this.sky.material as ShaderMaterial).uniforms;
      (su.uInvViewProj.value as Matrix4).multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse);
    }
    if (this.ground) {
      // the plane travels under the camera; its pattern is fixed to the world
      this.ground.position.set(Math.round(cam.position.x / 50) * 50, 0, Math.round(cam.position.z / 50) * 50);
    }
    for (const f of this.far) {
      const s = f.sprite;
      f.mesh.visible = !!s?.ready;
      if (!s?.ready || !s.tex) continue;
      const { h, R } = f.mesh.userData as { h: number; R: number };
      const quadH = s.rh * h;
      f.mesh.scale.set(1, quadH, 1);
      f.mesh.position.y = -s.ay * quadH;
      const tile = s.rw * h;
      // a whole number of copies round the band, so it closes on itself
      const n = Math.max(1, Math.round((2 * Math.PI * R) / tile));
      f.mat.uniforms.uRepeat.value = n;
      f.mat.uniforms.uMap.value = s.tex;
    }

    // the view's own right, flattened, for the cut-outs that turn to face it
    const flatRight = this.flatRight.set(this.right.x, 0, this.right.z);
    if (flatRight.lengthSq() < 1e-6) flatRight.set(1, 0, 0);
    flatRight.normalize();

    // a shadow's width runs square to its length, turned to the view's side so it is not mirrored
    const sd = this.shared.uShadowDir.value;
    const side = this.shared.uShadowSide.value.set(-sd.z, 0, sd.x);
    if (side.dot(flatRight) < 0) side.negate();
    this.calm = o.calm;
    for (const c of this.casts) this.poseCast(c, u, view, flatRight);
    this.weather?.update(o.calm ? 0 : numberAt(this.stageWeather(), u, 0), cam);
    for (const f of this.fx) {
      const from = f.spec.from ?? 0;
      const to = f.spec.to ?? Infinity;
      const on = u >= (from <= 0 ? -Infinity : from) && u <= to;
      f.inst.object.visible = on;
      if (!on) continue;
      f.inst.update({ t: u, age: u - from, life: to - from, at: vec3At(f.spec.at, u, [0, 0, 0]), camera: cam, calm: o.calm });
    }
  }

  // a keyed walker's path, measured once
  private pathOf(c: CastEntry): WalkPath | null {
    if (c.path === undefined) c.path = walkPath(c.spec.at);
    return c.path;
  }

  private stageWeather() {
    return this.spec.kind === 'stage' ? this.spec.set.weather?.amount : undefined;
  }

  private poseCast(c: CastEntry, u: number, view: View, flatRight: Vector3): void {
    const s = c.spec;
    const from = s.from ?? -Infinity;
    const to = s.to ?? Infinity;
    // a cast that comes in from the scene's start is already there while the scene arrives
    const lo = from <= 0 ? -Infinity : from;
    let show = numberAt(s.show, u, 1);
    if (u < lo || u > to) show = 0;
    else {
      // a quarter second in and out, so nothing pops
      if (Number.isFinite(lo)) show *= Math.min(1, (u - lo) / 0.25);
      if (Number.isFinite(to)) show *= Math.min(1, (to - u) / 0.25);
    }
    const face = s.face ?? 1;
    const grow = numberAt(s.grow, u, 1);
    const turn = numberAt(s.turn, u, 0) * DEG;
    const pose = stringAt(s.pose, u, s.art.pose ?? (s.motion && s.motion.kind in p0(c).poses ? s.motion.kind : ''));
    const motion = s.motion;
    const calm = this.calm;
    const tLocal = u - (Number.isFinite(lo) ? lo : 0);
    const keyed = isKeyed(s.at);
    let at = vec3At(s.at, u, [0, 0, 0]);
    let right: Vector3 = s.flat ? SceneRig.X : flatRight;
    let up: Vector3 = SceneRig.Y;
    let sizeK = 1;
    let roll = turn;
    // metres a held drawing reaches past its foot
    let reach = 0;
    if (c.onCamera) {
      // fixed to the view: x right, y up, z ahead (negative); a held drawing rises from the bottom edge
      const d = Math.max(0.2, -at[2]);
      sizeK = view.holdScale;
      let y = at[1];
      // the picture inside the look's own frame (a film's black bars, a border, the stage's
      // valance and lip), as shares of the view's height
      const ins = frameInsets(this.style.id, this.camera.aspect, 1);
      if (c.hold && p0(c).kind === 'hold') {
        // the kit's held drawings are the whole 16:9 frame, anchored at its bottom centre: drawn
        // as tall as the picture at 16:9, so the hands on the reins stand clear of a film's bar and
        // a torch's flame stays under the top one
        // on a narrow screen it shrinks less than the screen does: the sides of the box (hands,
        // reins) may go, the head and what is held stay large
        sizeK = (Math.pow(view.holdScale, 0.35) * 2 * d * Math.tan((view.baseFov * DEG) / 2) * pictureOf(ins)) / Math.max(0.01, c.h);
      }
      if (c.hold) {
        // the bottom edge of the picture, where the lens has slid it on an upright phone: above
        // the look's own frame there, or on the floor first person stands on there
        const tv = Math.tan((view.vfov * DEG) / 2) * d;
        y = -tv * (1 - this.lens(this.camera.aspect)) + 2 * tv * Math.max(ins.bottom, this.floor) - 0.015 * d + view.holdY;
        roll += view.holdRoll;
        // as the rig lifts it (a boat's swell, a horse's nod) its foot would come off the edge and
        // show the ground under it: it reaches down past its box by as much, its last row drawn on
        const rig = this.spec.kind === 'stage' ? this.spec.camera.rig : undefined;
        reach = 0.015 * d + 0.01 + (rig && !this.calm ? holdLift(rig.kind, rig.amount ?? 1) : 0);
      }
      const w = this.v3.set(at[0], y, at[2]).applyMatrix4(this.camera.matrixWorld);
      at = [w.x, w.y, w.z];
      right = this.right;
      up = this.up;
    }
    for (const p of c.parts) {
      const sprite = p.sprites.get(pose) ?? p.sprites.values().next().value;
      const ok = !!sprite?.ready && !!sprite.tex && show > 0.001;
      p.mesh.visible = ok;
      if (p.shadow) p.shadow.visible = ok;
      if (!ok || !sprite) continue;
      const uf = p.mat.uniforms;
      uf.uMap.value = sprite.tex;
      uf.uOpacity.value = show;
      const h = (uf.uMotion.value as number[])[3];
      // an emblem's box stands on its foot: its anchor lifted by the part of the box under it
      const footUp = c.emblem ? sprite.ay * sprite.rh * h * grow : 0;
      (uf.uAt.value as Vector3).set(at[0], at[1] + footUp, at[2]);
      set2(uf.uSize.value, sprite.rw * h * sizeK, sprite.rh * h * sizeK);
      set2(uf.uAnchor.value, sprite.ax, sprite.ay);
      (uf.uRight.value as Vector3).copy(right);
      (uf.uUp.value as Vector3).copy(up);
      uf.uRoll.value = roll;
      uf.uExtend.value = reach > 0 && p.art.kind === 'hold' ? Math.min(0.6, reach / Math.max(1e-3, sprite.rh * h * sizeK)) : 0;
      uf.uFlip.value = face;
      uf.uGrow.value = grow;
      uf.uFrames.value = sprite.frames;
      set2(uf.uGrid.value, sprite.cols, sprite.rows);
      set4(uf.uCell.value, sprite.cellU, sprite.cellV, sprite.strideU, sprite.strideV);
      uf.uTime.value = tLocal;
      if (motion) {
        const moving = MOVING.has(motion.kind);
        const inPlace = IN_PLACE[motion.kind];
        const speed = motion.speed ?? (moving ? TRAVEL_SPEED[motion.kind] ?? 1.3 : inPlace?.speed ?? 1);
        let amount = motion.amount ?? inPlace?.amount ?? 1;
        // a sway's amount is degrees; the shader turns in radians
        if (motion.kind === 'sway') amount *= DEG;
        set4(uf.uMotion.value, MOTION_CODE[motion.kind], amount, speed, h);
        const vel = moving && !keyed ? velocityOf(s, speed) : [0, 0, 0];
        (uf.uVel.value as Vector3).set(vel[0], vel[1], vel[2]);
        const base = TRAVEL_SPEED[motion.kind];
        const rate = CYCLE_RATE[motion.kind] ?? 0.8;
        // a stride's length grows with the figure: one drawn at half its size takes half steps (one
        // keyed to stay where it is, a coin's chariot galloping in place, keeps its own beat)
        const size = Math.max(0.05, (h / Math.max(0.05, p.art.h)) * grow);
        uf.uCycle.value = moving && base ? (rate * (speed / base)) / (keyed ? 1 : size) : CYCLE_RATE[motion.kind] ?? speed;
        const path = moving && keyed ? this.pathOf(c) : null;
        if (path && base) {
          // moved by keys: the steps follow the keys' own pace, slowing as they ease in and out and
          // stopping where they hold, so the feet never slide. at the pace the keys keep while
          // moving it steps as its speed asks (as before); with no speed given, as its size does
          const stride = motion.speed !== undefined ? (base / rate) * (path.pace / Math.max(0.01, speed)) : (base / rate) * size;
          uf.uCycle.value = 1;
          uf.uTime.value = walkedAt(path, u) / Math.max(0.05, stride);
        }
      } else {
        set4(uf.uMotion.value, 0, 0, 0, h);
        (uf.uVel.value as Vector3).set(0, 0, 0);
        uf.uCycle.value = sprite.frames > 1 ? 0.8 : 0;
      }
      uf.uFrame.value = sprite.frames > 1 ? -1 : 0;
      if (!c.hold && sprite.frames > 1 && ONCE.has(pose)) {
        // a pose that plays once (a fall) starts at its first frame when it comes in, the cast's
        // own arrival or the key that switched it, and holds its last (which lands as lie lies)
        const since = Math.max(stringSince(s.pose, u), Number.isFinite(lo) ? lo : 0);
        // at its own rate: one held still (a mosaic's gallop at speed 0) keeps its first frame
        const rate = uf.uCycle.value as number;
        uf.uFrame.value = Math.min(sprite.frames - 1, Math.floor(Math.max(0, u - since) * rate * sprite.frames));
      }
      if (c.hold && sprite.frames > 1) {
        const g = this.gait();
        if (calm || !g) uf.uFrame.value = 0;
        else {
          // one gait a bob of the rig, frame 0 at its low point, as the kit draws them
          uf.uCycle.value = g.rate;
          uf.uTime.value = u - g.low / g.rate;
        }
      }
    }
  }

  get view(): View | null {
    return this.lastView;
  }

  /** counts for the lab */
  counts(): { casts: number; copies: number; far: number; fx: number } {
    let copies = 0;
    for (const c of this.casts) for (const p of c.parts) copies += (p.mesh.geometry as InstancedBufferGeometry).instanceCount;
    return { casts: this.casts.length, copies, far: this.far.length, fx: this.fx.length };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.scene.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        const mat = m.material as ShaderMaterial | ShaderMaterial[];
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat.dispose();
      }
    });
    for (const f of this.fx) f.inst.dispose();
    this.weather?.dispose();
    this.env.sprites.release(this.env.user);
    this.scene.clear();
  }
}

/* ------------------------------------------------------------------ helpers */

// how much of the view's height the look's frame leaves to the picture (insets in shares of it)
function pictureOf(ins: { readonly top: number; readonly bottom: number }): number {
  return Math.max(0.5, 1 - ins.top - ins.bottom);
}

// the drawing of a cast's first part (its own art, or its first variant)
function p0(c: CastEntry): KitArt {
  return c.parts[0]?.art ?? artFor(c.spec.art.kit);
}

// uniform arrays are written in place: a frame of a crowded scene makes no garbage
function set2(v: unknown, a: number, b: number): void {
  const x = v as number[];
  x[0] = a;
  x[1] = b;
}

function set4(v: unknown, a: number, b: number, c: number, d: number): void {
  const x = v as number[];
  x[0] = a;
  x[1] = b;
  x[2] = c;
  x[3] = d;
}

// the paint's colour that stands out most against the field: ink on clay, clay on black glaze
function contrasting(field: RGB, paint: Paint): RGB {
  const l = luma(field);
  let best: RGB = css(paint.ink);
  let gap = -1;
  for (const c of [paint.ink, paint.body, paint.roles.skin, paint.roles.earth, paint.paper]) {
    if (!c) continue;
    const rgb = css(c);
    const g = Math.abs(luma(rgb) - l);
    if (g > gap) {
      gap = g;
      best = rgb;
    }
  }
  return best;
}

function cardCamera(s: CardScene): CameraSpec {
  // a card's backdrop breathes: the slowest push in. one with an emblem keeps the emblem (and a
  // little round it) rather than the middle of a wide frame, so on a phone held upright it is as
  // large and as high as on a wide screen, clear of the words under it
  const emblem = s.card.emblem ? artFor(s.card.emblem.kit) : null;
  return {
    keys: [
      { t: 0, v: { pos: [0, 1.7, 12], look: [0, 1.9, 0], fov: 40 } },
      { t: s.dur, v: { pos: [0, 1.7, 11.3], look: [0, 1.9, 0], fov: 40 }, ease: 'linear' },
    ],
    ...(emblem ? { keep: [Math.max(3, EMBLEM_H * Math.max(0.5, emblem.aspect) * 1.5), 0] as const } : {}),
  };
}

function velocityOf(c: CastSpec, speed: number): Vec3 {
  const d = c.motion?.dir ?? [c.face ?? 1, 0, 0];
  const len = Math.hypot(d[0], d[1], d[2]) || 1;
  return [(d[0] / len) * speed, (d[1] / len) * speed, (d[2] / len) * speed];
}

function sampleTimes(dur: number, cam: CameraSpec): number[] {
  const out = new Set<number>();
  for (let i = 0; i <= 16; i++) out.add((dur * i) / 16);
  for (const k of cam.keys) out.add(Math.min(dur, Math.max(0, k.t)));
  return [...out];
}

function maxOf(track: import('../script').Track<number> | undefined, dflt: number): number {
  if (track === undefined) return dflt;
  if (isKeyed(track)) return track.length ? Math.max(...track.map((k) => k.v)) : dflt;
  return track as number;
}

// how far a crowd's copies reach from its place, roughly: the half-diagonal of its block
function crowdReach(c: CastSpec, h: number, art: KitArt): [number, number] {
  if (!c.crowd) return [0, 0];
  const [across, deep] = crowdGap(c.crowd, { w: h * art.aspect, h, kind: art.kind, scale: h / art.h });
  const n = c.crowd.n;
  const rows = c.crowd.rows ?? Math.max(1, Math.round(Math.sqrt(n / 4)));
  const shape = c.crowd.shape ?? 'block';
  if (shape === 'scatter') return [Math.sqrt(n) * across * 0.9, Math.sqrt(n) * across * 0.55];
  if (shape === 'column') return [(Math.ceil(n / (c.crowd.rows ?? 4)) * deep) / 2, ((c.crowd.rows ?? 4) * across) / 2];
  return [(Math.ceil(n / rows) * across) / 2, (rows * deep) / 2];
}

function projected(v: View, p: Vec3, h: number, pxH: number): number {
  const fx = v.look[0] - v.pos[0];
  const fy = v.look[1] - v.pos[1];
  const fz = v.look[2] - v.pos[2];
  const fl = Math.hypot(fx, fy, fz) || 1;
  const depth = ((p[0] - v.pos[0]) * fx + (p[1] - v.pos[1]) * fy + (p[2] - v.pos[2]) * fz) / fl;
  if (depth <= 0.05) return 0;
  return (h / (2 * Math.tan((v.vfov * DEG) / 2) * Math.max(0.4, depth))) * pxH;
}

function clampPx(px: number): number {
  return Math.min(1024, Math.max(32, px * 1.05));
}

export function styleOfScene(scene: StoryScene, storyStyle: StyleId, override?: StyleId): StyleId {
  return override ?? scene.style ?? storyStyle;
}

export function seedOf(id: string): number {
  return hashString(id) % 100000;
}
