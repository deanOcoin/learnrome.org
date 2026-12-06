import { Vector3, type Mesh, type PerspectiveCamera } from 'three';
import type { Shared } from '../fx/registry';
import type { WeatherSpec } from '../script';
import { mix, pig, type RGB } from './colour';
import { FOG_GLSL, NOISE_GLSL } from './glsl';
import { particles, premultiplied } from './particles';

/**
 * weather: particles in a box that travels with the camera, each one's place a function of time
 * (its start, its drift, wrapped round the box), so a seek lands on the same flakes.
 */
interface Kind {
  readonly n: number;
  /** metres a second */
  readonly vel: readonly [number, number, number];
  /** metres: width and length of one particle */
  readonly size: readonly [number, number];
  /** the box round the camera, metres */
  readonly box: readonly [number, number, number];
  readonly colour: RGB;
  readonly alpha: number;
  /** 1: light (adds), 0: covers */
  readonly glow: number;
  /** 0 dot, 1 streak, 2 flake that tumbles, 3 soft puff */
  readonly shape: number;
  /** how far each wanders off its line, metres */
  readonly wander: number;
}

const KINDS: Readonly<Record<WeatherSpec['kind'], Kind>> = {
  rain: { n: 1400, vel: [1.5, -15, 0], size: [0.012, 0.55], box: [24, 16, 26], colour: mix(pig('silver'), pig('sky'), 0.3), alpha: 0.32, glow: 0, shape: 1, wander: 0 },
  snow: { n: 1300, vel: [0.4, -0.9, 0], size: [0.06, 0.06], box: [24, 14, 26], colour: pig('snow'), alpha: 0.8, glow: 0, shape: 0, wander: 0.5 },
  dust: { n: 140, vel: [2.6, 0.12, 0.3], size: [5, 2.2], box: [50, 5, 50], colour: pig('dune'), alpha: 0.06, glow: 0, shape: 3, wander: 1.5 },
  embers: { n: 320, vel: [0.35, 1.1, 0], size: [0.035, 0.035], box: [24, 14, 26], colour: pig('ember'), alpha: 1, glow: 1, shape: 0, wander: 0.6 },
  ash: { n: 700, vel: [0.3, -0.55, 0], size: [0.05, 0.035], box: [24, 14, 26], colour: pig('ash'), alpha: 0.85, glow: 0, shape: 2, wander: 0.5 },
  petals: { n: 300, vel: [0.9, -0.6, 0], size: [0.06, 0.04], box: [22, 12, 22], colour: pig('rose'), alpha: 0.95, glow: 0, shape: 2, wander: 0.7 },
  leaves: { n: 240, vel: [1.3, -0.8, 0], size: [0.09, 0.05], box: [22, 12, 22], colour: mix(pig('olive'), pig('ochre'), 0.4), alpha: 0.95, glow: 0, shape: 2, wander: 0.8 },
  sparks: { n: 220, vel: [0.2, 3.5, 0], size: [0.02, 0.12], box: [16, 12, 18], colour: pig('flame'), alpha: 1, glow: 1, shape: 1, wander: 0.4 },
  mist: { n: 46, vel: [0.5, 0, 0.1], size: [16, 5], box: [70, 3, 70], colour: pig('linen'), alpha: 0.11, glow: 0, shape: 3, wander: 2 },
};

const VERT = /* glsl */ `
${NOISE_GLSL}
attribute vec4 aSeed;
uniform float uTime;
uniform vec3 uVel;
uniform vec3 uBox;
uniform vec3 uCentre;
uniform vec2 uSize;
uniform float uWander;
uniform float uShape;
uniform float uAmount;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
varying vec2 vUv;
varying float vAlpha;
varying vec3 vWorld;
varying float vTw;
void main() {
  // only as many as the amount asks for are drawn; the rest fold to nothing
  float on = step(aSeed.w, uAmount);
  float t = uTime;
  vec3 start = aSeed.xyz * uBox;
  float sp = 0.75 + aSeed.w * 0.5;
  vec3 p = start + uVel * sp * t;
  p.x += sin(t * (0.6 + aSeed.y) + aSeed.z * 30.0) * uWander;
  p.z += cos(t * (0.5 + aSeed.x) + aSeed.y * 20.0) * uWander * 0.6;
  // wrapped round a box that travels with the camera
  vec3 lo = uCentre - uBox * 0.5;
  p = lo + mod(p - lo, uBox);
  if (uShape > 2.5) p.y = uCentre.y - uBox.y * 0.5 + aSeed.y * uBox.y;
  vec2 q = position.xy;
  vec3 right = uCamRight;
  vec3 up = uCamUp;
  float tw = 1.0;
  if (uShape > 0.5 && uShape < 1.5) {
    // a streak along its fall
    up = normalize(uVel + vec3(0.0001));
    right = normalize(cross(up, normalize(cameraPosition - p) + vec3(0.0001)));
  } else if (uShape > 1.5 && uShape < 2.5) {
    // a flake that tumbles as it falls
    tw = cos(t * (1.5 + aSeed.x * 3.0) + aSeed.z * 20.0);
    q.x *= max(abs(tw), 0.15);
  }
  float big = uShape > 2.5 ? (0.6 + aSeed.x * 0.8) : (0.7 + aSeed.x * 0.6);
  vec3 w = p + right * q.x * uSize.x * big * on + up * q.y * uSize.y * big * on;
  vUv = uv;
  vTw = tw;
  vWorld = w;
  // thinner near the box's ends, so nothing pops at the wrap
  vec3 rel = abs(p - uCentre) / (uBox * 0.5);
  vAlpha = on * (1.0 - smoothstep(0.8, 1.0, max(max(rel.x, rel.y), rel.z)));
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}
`;

const FRAG = /* glsl */ `
${FOG_GLSL}
uniform vec3 uColour;
uniform float uAlpha;
uniform float uGlow;
uniform float uShape;
uniform float uTime;
varying vec2 vUv;
varying float vAlpha;
varying vec3 vWorld;
varying float vTw;
void main() {
  vec2 q = vUv - 0.5;
  float a;
  if (uShape > 0.5 && uShape < 1.5) a = (1.0 - smoothstep(0.2, 0.5, abs(q.x))) * (1.0 - smoothstep(0.3, 0.5, abs(q.y)));
  else if (uShape > 2.5) { a = 1.0 - clamp(length(q) * 2.0, 0.0, 1.0); a *= a; }
  else a = 1.0 - smoothstep(0.32, 0.5, length(q));
  a *= vAlpha * uAlpha;
  if (a < 0.003) discard;
  vec3 c = uColour * (uShape > 1.5 && uShape < 2.5 ? 0.75 + 0.25 * vTw : 1.0);
  vec4 o = vec4(c * a, a * (1.0 - uGlow));
  if (uGlow < 0.5) o = fogged(o, vWorld);
  gl_FragColor = o;
}
`;

export class Weather {
  readonly mesh: Mesh;
  private kind: Kind;
  private right = new Vector3();
  private up = new Vector3();
  private fwd = new Vector3();

  constructor(
    readonly spec: WeatherSpec,
    shared: Shared,
    small: boolean,
    seed: number,
    fog: RGB,
  ) {
    this.kind = KINDS[spec.kind] ?? KINDS.dust;
    const k = this.kind;
    const n = Math.max(8, Math.round(k.n * (small ? 0.55 : 1)));
    const colour = spec.kind === 'mist' ? mix(k.colour, fog, 0.7) : k.colour;
    const mat = premultiplied({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        ...shared,
        uVel: { value: new Vector3(...k.vel) },
        uBox: { value: new Vector3(...k.box) },
        uCentre: { value: new Vector3() },
        uSize: { value: [k.size[0], k.size[1]] },
        uWander: { value: k.wander },
        uShape: { value: k.shape },
        uAmount: { value: 0 },
        uCamRight: { value: new Vector3(1, 0, 0) },
        uCamUp: { value: new Vector3(0, 1, 0) },
        uColour: { value: new Vector3(...colour) },
        uAlpha: { value: k.alpha },
        uGlow: { value: k.glow },
      },
    });
    this.mesh = particles(n, seed + 101, mat);
    this.mesh.renderOrder = 20;
  }

  update(amount: number, cam: PerspectiveCamera): void {
    const u = (this.mesh.material as import('three').ShaderMaterial).uniforms;
    u.uAmount.value = Math.max(0, Math.min(1, amount));
    this.mesh.visible = amount > 0.001;
    cam.matrixWorld.extractBasis(this.right, this.up, this.fwd);
    u.uCamRight.value.copy(this.right);
    u.uCamUp.value.copy(this.up);
    // the box sits in front of the camera, where it is seen; mist lies on the ground
    const k = this.kind;
    const c = u.uCentre.value as Vector3;
    c.copy(cam.position).addScaledVector(this.fwd, -k.box[2] * 0.42);
    if (k.shape === 3) c.y = k.box[1] * 0.5;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as import('three').ShaderMaterial).dispose();
  }
}
