import type { CrowdSpec, MotionSpec, Track, Vec3 } from '../script';
import { hash1, rng } from '../timeline/noise';
import { keysOf, vec3At } from '../timeline/tracks';
import { FOG_GLSL, NOISE_GLSL } from './glsl';

/**
 * the cast's shader: every cut-out, alone or one of a crowd, is a quad anchored at its feet,
 * turned to the camera (or flat), and drawn from its atlas. motion runs in the vertex shader
 * from scene time alone, so three hundred marching men cost one draw and replay exactly.
 */

/** motion kinds as the shader numbers them */
export const MOTION_CODE: Readonly<Record<MotionSpec['kind'], number>> = {
  bob: 1,
  march: 2,
  walk: 3,
  run: 4,
  gallop: 5,
  sway: 6,
  float: 7,
  flicker: 8,
  tremble: 9,
  spin: 10,
  fall: 11,
  cheer: 12,
  row: 13,
};

/** metres a second for the motions that travel, when the story names no speed */
export const TRAVEL_SPEED: Partial<Record<MotionSpec['kind'], number>> = { march: 1.3, walk: 1.2, run: 3.6, gallop: 8, row: 1.5 };

/** strides (whole frame cycles) a second at those speeds */
export const CYCLE_RATE: Partial<Record<MotionSpec['kind'], number>> = { march: 0.75, walk: 0.7, run: 1.3, gallop: 1.7, row: 0.5, cheer: 1.6 };

/** cycles a second for the motions that stay in place, and how far they go */
export const IN_PLACE: Partial<Record<MotionSpec['kind'], { speed: number; amount: number }>> = {
  bob: { speed: 0.5, amount: 0.04 },
  sway: { speed: 0.35, amount: 4 },
  float: { speed: 0.18, amount: 0.3 },
  flicker: { speed: 1.5, amount: 0.12 },
  tremble: { speed: 1, amount: 0.02 },
  spin: { speed: 0.25, amount: 1 },
  fall: { speed: 0.8, amount: 1 },
  cheer: { speed: 1.6, amount: 0.12 },
  row: { speed: 0.5, amount: 2 },
};

export const MOVING = new Set<MotionSpec['kind']>(['march', 'walk', 'run', 'gallop']);

export const CAST_VERT = /* glsl */ `
${NOISE_GLSL}
attribute vec4 aSpot;  // x and z from the cast's place, scale, phase
attribute vec4 aMisc;  // flip, delay, and two numbers of its own
uniform vec3 uAt;
uniform vec2 uSize;
uniform vec2 uAnchor;
uniform vec3 uRight;
uniform vec3 uUp;
uniform float uRoll;
uniform float uFlip;
uniform float uGrow;
uniform float uTime;
uniform vec3 uVel;
uniform float uCycle;
uniform float uFrames;
uniform float uFrame;
uniform vec2 uGrid;
uniform vec4 uCell;
uniform vec4 uMotion;  // kind, amount, speed, height of the art in metres
// what the viewer holds reaches this far below its box (a share of its height), its last row drawn
// on: as a rig lifts it, arms and a horse's neck go on down past the edge instead of ending there
uniform float uExtend;
varying float vCellFoot;
#ifdef SHADOW
uniform vec3 uShadowDir;
uniform vec3 uShadowSide;
uniform float uShadowLen;
varying float vT;
#endif
varying vec2 vUv;
varying vec3 vWorld;
// where in its quad a fragment is, 0 to 1 across and up: what the viewer holds fades at its box's edges
varying vec2 vQuad;

const float TAU = 6.2831853;

void main() {
  float kind = uMotion.x;
  float amt = uMotion.y;
  float spd = uMotion.z;
  float h = uMotion.w;
  float ph = aSpot.w;
  float t = uTime;
  vec3 off = uVel * t;
  float roll = uRoll;
  vec2 sc = vec2(1.0);
  float cyc = t * uCycle + ph;
  if (kind > 1.5 && kind < 5.5) {
    // a step: two rises a stride, more for a run, most for a horse
    float lift = kind > 4.5 ? 0.05 : kind > 3.5 ? 0.04 : 0.018;
    off.y += abs(sin(cyc * TAU)) * h * lift;
    roll += sin(cyc * TAU) * (kind > 4.5 ? 0.03 : 0.012);
  } else if (kind > 0.5 && kind < 1.5) {
    off.y += sin((t * spd + ph) * TAU) * amt;
  } else if (kind > 5.5 && kind < 6.5) {
    roll += sin((t * spd + ph) * TAU) * amt;
  } else if (kind > 6.5 && kind < 7.5) {
    off.y += sin((t * spd + ph) * TAU) * amt;
    off.x += sin((t * spd * 0.37 + ph * 1.3) * TAU) * amt * 0.5;
    roll += sin((t * spd * 0.8 + ph) * TAU) * 0.035;
  } else if (kind > 7.5 && kind < 8.5) {
    float n = vnoise(vec2(t * spd * 6.0 + ph * 13.0, aMisc.z * 7.0)) - 0.5;
    sc.y *= 1.0 + n * amt * 2.0;
    sc.x *= 1.0 - n * amt;
  } else if (kind > 8.5 && kind < 9.5) {
    off.x += (vnoise(vec2(t * spd * 14.0 + ph * 10.0, 1.0)) - 0.5) * amt * 2.0;
    off.y += (vnoise(vec2(t * spd * 13.0 + ph * 10.0, 5.0)) - 0.5) * amt;
  } else if (kind > 9.5 && kind < 10.5) {
    sc.x *= cos((t * spd + ph) * TAU);
  } else if (kind > 10.5 && kind < 11.5) {
    float f = clamp((t - aMisc.y) * spd, 0.0, 1.0);
    roll -= f * f * 1.5707963 * amt * uFlip * aMisc.x;
  } else if (kind > 11.5 && kind < 12.5) {
    off.y += max(0.0, sin((t * spd + ph) * TAU)) * amt;
  } else if (kind > 12.5) {
    roll += sin((t * spd + ph) * TAU) * amt * 0.012;
    off.y += sin((t * spd + ph) * TAU + 1.3) * h * 0.02;
  }
  float frames = max(uFrames, 1.0);
  float fr = uFrame >= 0.0 ? uFrame : floor(fract(cyc) * frames);
  fr = clamp(fr, 0.0, frames - 1.0);
  float col = mod(fr, uGrid.x);
  float row = floor(fr / uGrid.x);
  float flip = uFlip * aMisc.x;
  vec2 pos = vec2(position.x, uExtend > 0.0 ? mix(-uExtend, 1.0, position.y) : position.y);
  vec2 uv = pos;
  vQuad = pos;
  if (flip < 0.0) uv.x = 1.0 - uv.x;
  vUv = vec2(col * uCell.z + uv.x * uCell.x, 1.0 - row * uCell.w - uCell.y + uv.y * uCell.y);
  // the row a little above the foot: the very last may carry the drawing's own edge
  vCellFoot = 1.0 - row * uCell.w - uCell.y + uCell.y * 0.012;
  vec2 anchor = vec2(flip < 0.0 ? 1.0 - uAnchor.x : uAnchor.x, uAnchor.y);
  vec2 q = (pos - anchor) * uSize * aSpot.z * uGrow * sc;
  float c = cos(roll);
  float s = sin(roll);
  q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
#ifdef SHADOW
  // the cut-out laid down on the ground along the light: each point of it goes as far from the
  // feet as its height times the sun's cotangent, so spears and plumes cast long shadows at dawn
  vec3 p = uAt + vec3(aSpot.x, 0.0, aSpot.y) + vec3(off.x, 0.0, off.z) + uShadowSide * q.x + uShadowDir * (q.y * uShadowLen);
  p.y = 0.03;
  vT = clamp(position.y, 0.0, 1.0);
#else
  vec3 p = uAt + vec3(aSpot.x, 0.0, aSpot.y) + off + uRight * q.x + uUp * q.y;
#endif
  vWorld = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

export const CAST_FRAG = /* glsl */ `
${FOG_GLSL}
uniform sampler2D uMap;
uniform float uOpacity;
uniform vec3 uAmbient;
uniform float uAmbientK;
uniform float uFogOn;
// what the viewer holds (first person): 1, and the brightness its light is kept under (above 1: none)
uniform float uHeld;
uniform float uHeldKnee;
uniform float uHeldGlow;
uniform float uExtend;
varying float vCellFoot;
varying vec2 vQuad;
#ifdef SHADOW
uniform vec3 uShadowCol;
uniform float uShadowK;
varying float vT;
#endif
varying vec2 vUv;
varying vec3 vWorld;
void main() {
#ifdef SHADOW
  // a shadow: the drawing's own shape, darker near the feet, fading toward its far end
  float a = texture2D(uMap, vUv, 1.5).a * uOpacity * uShadowK * (1.0 - 0.65 * vT);
  if (a < 0.004) discard;
  gl_FragColor = fogged(vec4(uShadowCol * a, a), vWorld);
  return;
#endif
  // premultiplied (the texture was premultiplied as it went up), so soft edges stay clean. below a
  // held drawing's box, its last row
  vec2 st = vUv;
  if (uExtend > 0.0) st.y = max(st.y, vCellFoot);
  vec4 c = texture2D(uMap, st) * uOpacity;
  if (c.a < 0.004) discard;
  vec3 amb = mix(vec3(1.0), uAmbient, uAmbientK);
  if (uHeld > 0.5) {
    // a held drawing is the whole 16:9 frame: where its own light (a torch's glow) runs off the
    // box it would be cut square, so the box fades out at its top and sides
    c *= smoothstep(0.0, 0.1, 1.0 - vQuad.y) * smoothstep(0.0, 0.035, vQuad.x) * smoothstep(0.0, 0.035, 1.0 - vQuad.x);
    float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)) / max(c.a, 0.001);
    // what gives light (the flame, its glow, the lit edge) keeps its own colour; the scene's light
    // falls on the rest
    // (a held drawing in a silhouette look's held paint stands a little in shadow, nearer the
    // dark of everything round it)
    amb = mix(amb * mix(1.0, 0.8, uHeldGlow), vec3(1.0), smoothstep(0.5, 0.75, l));
    // a glow's wide, faint skirt (bright but thin) is halved: near the lens it hazed half the frame
    c *= 1.0 - 0.5 * (1.0 - smoothstep(0.25, 0.75, c.a)) * smoothstep(0.45, 0.75, l) * uHeldGlow;
    // and it thins out well before the box's sides: a torch held right of centre on a wide screen
    // still lit the sky there, and the box's own short fade cut that light in a soft upright line
    c *= 1.0 - (1.0 - smoothstep(0.0, 0.22, min(vQuad.x, 1.0 - vQuad.x))) * (1.0 - smoothstep(0.25, 0.75, c.a)) * smoothstep(0.45, 0.75, l);
    // and it is near and lit, not a lamp: its light is held under the glow's knee, so a torch lights
    // the hand that holds it without blooming over half the picture
    if (l > uHeldKnee) c.rgb *= (uHeldKnee + (l - uHeldKnee) * 0.3) / l;
    if (c.a < 0.004) discard;
  }
  c.rgb *= amb;
  if (uFogOn > 0.5) c = fogged(c, vWorld);
  gl_FragColor = c;
}
`;

/**
 * metres between copies, across and deep, when the crowd names none: a man in the ranks takes
 * about 0.9 m (whatever his spear adds to his drawing's box), a horse about 1.6 m, anything else
 * its own width
 */
export function crowdGap(c: CrowdSpec, o: { readonly w: number; readonly h: number; readonly kind?: string; readonly scale?: number }): [number, number] {
  const k = o.scale ?? 1;
  const across = c.gap?.[0] ?? (o.kind === 'figure' ? 0.9 * k : o.kind === 'rider' ? 1.7 * k : Math.max(0.55, o.w * 0.95));
  const deep = c.gap?.[1] ?? (o.kind === 'figure' ? 1.2 * k : o.kind === 'rider' ? 3.2 * k : Math.max(0.9, o.h * 0.6));
  return [across, deep];
}

export interface Copy {
  readonly x: number;
  readonly z: number;
  readonly s: number;
  readonly ph: number;
  readonly flip: 1 | -1;
  readonly delay: number;
  readonly r: number;
  /** which of the crowd's variants it is drawn as; -1 the cast's own art */
  readonly variant: number;
}

/**
 * where each copy of a crowd stands, about the cast's place: x across, z deep (behind is -z).
 * the same crowd always stands the same way
 */
export function layoutCrowd(
  c: CrowdSpec,
  o: { readonly w: number; readonly h: number; readonly face: 1 | -1; readonly motion?: MotionSpec['kind']; readonly variants: number; readonly kind?: string; readonly scale?: number },
): Copy[] {
  const n = Math.max(1, Math.floor(c.n));
  const seed = c.seed ?? 1;
  const rand = rng(seed * 7919 + n);
  const [across, deep] = crowdGap(c, o);
  const moving = o.motion ? MOVING.has(o.motion) : false;
  const jitter = c.jitter ?? (o.motion === 'march' ? 0.12 : 0.35);
  const shape = c.shape ?? 'block';
  const spots: [number, number][] = [];
  if (shape === 'scatter') {
    const r = Math.sqrt(n) * across * 0.9;
    for (let i = 0; i < n; i++) {
      // even over a disc, with no clumps: a sunflower spiral, then jittered
      const a = i * 2.39996;
      const d = Math.sqrt((i + 0.5) / n) * r;
      spots.push([Math.cos(a) * d, Math.sin(a) * d * 0.6]);
    }
  } else if (shape === 'wedge') {
    let i = 0;
    for (let row = 0; i < n; row++) {
      for (let j = 0; j <= row * 2 && i < n; j++, i++) spots.push([-row * deep * o.face, (j - row) * across]);
    }
  } else if (shape === 'column') {
    const k = Math.max(1, c.rows ?? 4);
    const len = Math.ceil(n / k);
    for (let i = 0; i < n; i++) {
      const a = Math.floor(i / k);
      const b = i % k;
      spots.push([(a - (len - 1) / 2) * deep, (b - (k - 1) / 2) * across]);
    }
  } else if (shape === 'arc') {
    const R = Math.max(1, c.rows ?? 2);
    const m = Math.ceil(n / R);
    const spread = 1.7;
    const radius = (m * across) / spread;
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / m);
      const j = i % m;
      const th = (m > 1 ? j / (m - 1) - 0.5 : 0) * spread;
      const rr = radius + row * deep;
      spots.push([Math.sin(th) * rr, -(1 - Math.cos(th)) * rr - row * deep]);
    }
  } else {
    const R = shape === 'line' ? 1 : Math.max(1, c.rows ?? Math.max(1, Math.round(Math.sqrt(n / 4))));
    const cols = Math.ceil(n / R);
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      spots.push([(col - (cols - 1) / 2) * across, -(row - (R - 1) / 2) * deep]);
    }
  }
  const out: Copy[] = spots.map(([x, z], i) => {
    const r1 = rand();
    const r2 = rand();
    const r3 = rand();
    const r4 = rand();
    const lockstep = o.motion === 'march';
    return {
      x: x + (r1 - 0.5) * jitter * across,
      z: z + (r2 - 0.5) * jitter * deep,
      s: 0.92 + r3 * 0.16,
      // a march keeps step (near enough); anyone else walks to their own beat
      ph: lockstep ? (r4 - 0.5) * 0.06 : r4,
      flip: !moving && (shape === 'scatter' || o.motion === 'cheer') && hash1(i, seed + 3) < 0.4 ? -1 : 1,
      delay: hash1(i, seed + 5) * 1.5,
      r: hash1(i, seed + 7),
      variant: o.variants > 0 ? Math.min(o.variants - 1, Math.floor(hash1(i, seed + 11) * o.variants)) : -1,
    };
  });
  // far ones first, so the soft edges of the near ones lie over them
  out.sort((a, b) => a.z - b.z || a.x - b.x);
  return out;
}

/** how far a cast moved by keys has walked by each moment, sampled, and its pace while it moves */
export interface WalkPath {
  readonly t0: number;
  readonly dt: number;
  readonly walked: Float32Array;
  /** metres a second while it moves (the holds between its walks left out) */
  readonly pace: number;
}

// a keyed walker's path is measured this often, seconds
const PATH_DT = 1 / 30;

/**
 * the path a keyed track walks: null for one that never moves (a coin's chariot keyed to gallop in
 * place keeps its own beat), so the stride can follow the keys' own pace (build.ts)
 */
export function walkPath(at: Track<Vec3>): WalkPath | null {
  const ks = keysOf(at);
  if (ks.length < 2) return null;
  const t0 = ks[0].t;
  const t1 = ks[ks.length - 1].t;
  if (!(t1 > t0)) return null;
  const n = Math.max(1, Math.min(4000, Math.ceil((t1 - t0) / PATH_DT)));
  const dt = (t1 - t0) / n;
  const walked = new Float32Array(n + 1);
  const steps = new Float32Array(n);
  let prev = vec3At(at, t0, [0, 0, 0]);
  let top = 0;
  for (let i = 1; i <= n; i++) {
    const p = vec3At(at, t0 + i * dt, [0, 0, 0]);
    const d = Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
    steps[i - 1] = d;
    walked[i] = walked[i - 1] + d;
    top = Math.max(top, d);
    prev = p;
  }
  const total = walked[n];
  if (total < 0.01) return null;
  // a hold is keys at one place, not moving at all; easing in and out still counts as walking
  let moving = 0;
  for (const d of steps) if (d > Math.max(1e-7, top * 1e-4)) moving += dt;
  return { t0, dt, walked, pace: total / Math.max(dt, moving) };
}

/** metres walked along a path by scene time u */
export function walkedAt(p: WalkPath, u: number): number {
  const x = (u - p.t0) / p.dt;
  const n = p.walked.length - 1;
  if (!(x > 0)) return 0;
  if (x >= n) return p.walked[n];
  const i = Math.floor(x);
  return p.walked[i] + (p.walked[i + 1] - p.walked[i]) * (x - i);
}
