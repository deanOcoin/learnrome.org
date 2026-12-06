import { CanvasTexture, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, Vector3, type Mesh, type ShaderMaterial } from 'three';
import { css, lighten, mix, pig, type RGB } from '../engine/colour';
import { FOG_GLSL, NOISE_GLSL } from '../engine/glsl';
import { particles, premultiplied } from '../engine/particles';
import type { Sprite } from '../engine/sprites';
import type { FxSpec, Vec3 } from '../script';
import { rng } from '../timeline/noise';
import { pBool, pNum, pStr, pVec3, registerFx, type FxCtx, type FxFrame, type FxInstance } from './registry';

/**
 * the effects the stage draws itself. each is particles or quads in one or two draws, posed from
 * the effect's age alone. light is drawn with alpha 0 (it adds), smoke and dust with alpha (it
 * covers); both through the stage's one premultiplied blend.
 */

const v3 = (c: RGB) => new Vector3(c[0], c[1], c[2]);
const colourOf = (spec: FxSpec, dflt: string): RGB => pig(pStr(spec, 'colour', dflt));

// the camera's own right and up, for quads that face it
const BILLBOARD = /* glsl */ `
uniform vec3 uCamRight;
uniform vec3 uCamUp;
`;

function camUniforms() {
  return { uCamRight: { value: new Vector3(1, 0, 0) }, uCamUp: { value: new Vector3(0, 1, 0) } };
}

const _r = new Vector3();
const _u = new Vector3();
const _f = new Vector3();
function faceCamera(mats: ShaderMaterial[], f: FxFrame): void {
  f.camera.matrixWorld.extractBasis(_r, _u, _f);
  for (const m of mats) {
    (m.uniforms.uCamRight.value as Vector3).copy(_r);
    (m.uniforms.uCamUp.value as Vector3).copy(_u);
  }
}

function setAt(mats: ShaderMaterial[], at: Vec3, age: number): void {
  for (const m of mats) {
    (m.uniforms.uAt.value as Vector3).set(at[0], at[1], at[2]);
    m.uniforms.uAge.value = age;
  }
}

function instance(meshes: Mesh[], update: (f: FxFrame) => void, ready?: () => boolean): FxInstance {
  const g = new Group();
  for (const m of meshes) g.add(m);
  return {
    object: g,
    update,
    ready,
    dispose() {
      for (const m of meshes) {
        m.geometry.dispose();
        (m.material as ShaderMaterial).dispose();
      }
    },
  };
}

/* ------------------------------------------------------------------ fire */

const FLAME_VERT = /* glsl */ `
${NOISE_GLSL}
${BILLBOARD}
attribute vec4 aSeed;
uniform vec3 uAt;
uniform float uAge;
uniform float uSize;
uniform float uWidth;
varying vec2 vUv;
varying float vSeed;
varying float vLife;
void main() {
  float t = uAge;
  // each tongue lives a moment, rises and is replaced: the fire never repeats
  float life = 0.55 + aSeed.y * 0.5;
  float ph = fract(t / life + aSeed.z);
  float cycle = floor(t / life + aSeed.z);
  float jx = (hash12(vec2(cycle, aSeed.x * 91.0)) - 0.5);
  vec3 base = uAt + vec3((aSeed.x - 0.5) * uWidth + jx * uWidth * 0.2, 0.0, (aSeed.w - 0.5) * uWidth * 0.35);
  float hgt = uSize * (0.45 + aSeed.y * 0.55) * (0.75 + 0.5 * sin(ph * 3.14159));
  float wid = uSize * (0.22 + aSeed.w * 0.18);
  vec2 q = vec2((uv.x - 0.5) * wid, uv.y * hgt);
  vec3 p = base + uCamRight * q.x + vec3(0.0, 1.0, 0.0) * (q.y + ph * uSize * 0.25);
  vUv = uv;
  vSeed = aSeed.x * 17.0 + cycle * 3.1;
  vLife = ph;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const FLAME_FRAG = /* glsl */ `
${NOISE_GLSL}
uniform float uAge;
uniform vec3 uHot;
uniform vec3 uMid;
uniform vec3 uCool;
uniform float uStrength;
varying vec2 vUv;
varying float vSeed;
varying float vLife;
void main() {
  float y = vUv.y;
  float wob = (vnoise(vec2(y * 3.0 - uAge * 5.0, vSeed)) - 0.5) * 0.5 * y;
  float x = (vUv.x - 0.5 - wob) / max(0.04, 0.5 * pow(1.0 - y, 0.6));
  // a tongue cut from paper: a crisp edge, a hot core, a darker rim
  float ax = abs(x);
  float body = 1.0 - smoothstep(0.86, 1.0, ax);
  float a = body * smoothstep(0.0, 0.05, y) * (1.0 - smoothstep(0.9, 0.98, y + (1.0 - vLife) * 0.0));
  a *= 1.0 - smoothstep(0.7, 0.95, vLife);
  if (a < 0.004) discard;
  float core = 1.0 - smoothstep(0.42, 0.5, ax + y * 0.55);
  float mid = 1.0 - smoothstep(0.66, 0.74, ax + y * 0.4);
  vec3 c = mix(uCool, uMid, mid);
  c = mix(c, uHot, core);
  a *= uStrength;
  // mostly light, with enough body to read against a pale sky
  gl_FragColor = vec4(c * a, a * 0.55);
}
`;

const GLOW_VERT = /* glsl */ `
${BILLBOARD}
uniform vec3 uAt;
uniform float uSize;
uniform float uAge;
varying vec2 vUv;
void main() {
  vec2 q = (uv - 0.5) * uSize;
  vec3 p = uAt + uCamRight * q.x + uCamUp * q.y;
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const GLOW_FRAG = /* glsl */ `
${NOISE_GLSL}
uniform vec3 uColour;
uniform float uStrength;
uniform float uAge;
uniform float uFlicker;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float a = 1.0 - smoothstep(0.0, 1.0, d);
  a = a * a;
  float f = 1.0 - uFlicker * 0.5 + uFlicker * vnoise(vec2(uAge * 7.0, 3.0));
  a *= uStrength * f;
  if (a < 0.002) discard;
  gl_FragColor = vec4(uColour * a, 0.0);
}
`;

const EMBER_VERT = /* glsl */ `
${BILLBOARD}
attribute vec4 aSeed;
uniform vec3 uAt;
uniform float uAge;
uniform float uWidth;
uniform float uRise;
uniform float uSize;
varying float vA;
varying vec2 vUv;
void main() {
  float life = 2.0 + aSeed.y * 2.5;
  float ph = fract(uAge / life + aSeed.z);
  vec3 p = uAt + vec3((aSeed.x - 0.5) * uWidth, uSize * 0.3, (aSeed.w - 0.5) * uWidth * 0.4);
  p.y += ph * life * uRise;
  p.x += sin(uAge * (1.0 + aSeed.y * 2.0) + aSeed.x * 20.0) * 0.4 * ph + ph * life * 0.3;
  float s = 0.035 + aSeed.w * 0.04;
  vec2 q = (uv - 0.5) * s;
  p += uCamRight * q.x + uCamUp * q.y;
  vA = (1.0 - ph) * smoothstep(0.0, 0.08, ph) * (0.6 + 0.4 * sin(uAge * 9.0 + aSeed.x * 30.0));
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const EMBER_FRAG = /* glsl */ `
uniform vec3 uColour;
uniform float uStrength;
varying float vA;
varying vec2 vUv;
void main() {
  float a = (1.0 - smoothstep(0.1, 0.5, length(vUv - 0.5))) * vA * uStrength;
  if (a < 0.003) discard;
  gl_FragColor = vec4(uColour * a, 0.0);
}
`;

// the firelight on the ground round a fire: a warm pool lying flat, breathing with the flames
const POOL_VERT = /* glsl */ `
uniform vec3 uAt;
uniform float uSize;
varying vec2 vUv;
void main() {
  vec3 p = uAt + vec3((uv.x - 0.5) * uSize, 0.04, (uv.y - 0.5) * uSize);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const POOL_FRAG = /* glsl */ `
${NOISE_GLSL}
uniform vec3 uColour;
uniform float uStrength;
uniform float uAge;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float a = 1.0 - smoothstep(0.0, 1.0, d);
  a = a * a * uStrength * (0.8 + 0.3 * vnoise(vec2(uAge * 6.0, 1.7)));
  if (a < 0.002) discard;
  gl_FragColor = vec4(uColour * a, 0.0);
}
`;

registerFx({
  kind: 'fire',
  create(spec, ctx) {
    const size = pNum(spec, 'size', 2);
    const width = pNum(spec, 'width', size * 0.8);
    const strength = 1;
    const tongues = premultiplied({
      vertexShader: FLAME_VERT,
      fragmentShader: FLAME_FRAG,
      uniforms: {
        ...camUniforms(),
        uAt: { value: new Vector3() },
        uAge: { value: 0 },
        uSize: { value: size },
        uWidth: { value: width },
        uHot: { value: v3(lighten(pig('flame'), 0.55)) },
        uMid: { value: v3(pig('fire')) },
        uCool: { value: v3(mix(pig('ember'), pig('wine'), 0.3)) },
        uStrength: { value: strength },
      },
    });
    const n = Math.round(Math.min(40, 8 + width * 5) * (ctx.small ? 0.7 : 1));
    const flames = particles(n, ctx.seed + 1, tongues);
    flames.renderOrder = 5;
    const glowMat = premultiplied({
      vertexShader: GLOW_VERT,
      fragmentShader: GLOW_FRAG,
      uniforms: { ...camUniforms(), uAt: { value: new Vector3() }, uSize: { value: size * 3.2 }, uAge: { value: 0 }, uColour: { value: v3(pig('fire')) }, uStrength: { value: 0.55 * pNum(spec, 'glow', 1) }, uFlicker: { value: 0.35 } },
    });
    const glow = particles(1, ctx.seed + 2, glowMat);
    glow.renderOrder = 4;
    const emberMat = premultiplied({
      vertexShader: EMBER_VERT,
      fragmentShader: EMBER_FRAG,
      uniforms: { ...camUniforms(), uAt: { value: new Vector3() }, uAge: { value: 0 }, uWidth: { value: width }, uRise: { value: 1.4 }, uSize: { value: size }, uColour: { value: v3(pig('ember')) }, uStrength: { value: 1.2 } },
    });
    const embers = particles(Math.round(50 * pNum(spec, 'embers', 0.6) * (ctx.small ? 0.6 : 1)) + 1, ctx.seed + 3, emberMat);
    embers.renderOrder = 6;
    const poolMat = premultiplied({
      vertexShader: POOL_VERT,
      fragmentShader: POOL_FRAG,
      uniforms: { uAt: { value: new Vector3() }, uSize: { value: size * 7 }, uAge: { value: 0 }, uColour: { value: v3(pig('fire')) }, uStrength: { value: 0.45 * pNum(spec, 'glow', 1) } },
      depthTest: true,
    });
    // a flat quad seen from above or below: drawn from both sides
    poolMat.side = DoubleSide;
    const pool = particles(1, ctx.seed + 4, poolMat);
    pool.renderOrder = -15;
    const mats = [tongues, glowMat, emberMat];
    return instance([pool, glow, flames, embers], (f) => {
      faceCamera(mats, f);
      setAt([tongues, emberMat, poolMat], f.at, f.age);
      (glowMat.uniforms.uAt.value as Vector3).set(f.at[0], f.at[1] + size * 0.35, f.at[2]);
      glowMat.uniforms.uAge.value = f.age;
      embers.visible = !f.calm;
    });
  },
});

/* ------------------------------------------------------------------ smoke and dust */

const BILLOW_VERT = /* glsl */ `
${BILLBOARD}
attribute vec4 aSeed;
uniform vec3 uAt;
uniform float uAge;
uniform float uSize;
uniform float uRise;
uniform float uWind;
uniform float uHeight;
uniform float uWidth;
uniform float uGrow;
varying vec2 vUv;
varying float vA;
varying float vSeed;
varying vec3 vWorld;
void main() {
  float life = max(1.0, uHeight / max(uRise, 0.05));
  float ph = fract(uAge / life + aSeed.z);
  vec3 p = uAt + vec3((aSeed.x - 0.5) * uWidth, 0.0, (aSeed.w - 0.5) * uWidth * 0.3);
  p.y += ph * life * uRise + uSize * 0.3;
  p.x += ph * life * uWind + (aSeed.y - 0.5) * uSize * ph * 2.0;
  float s = uSize * (0.7 + aSeed.y * 0.6) * (1.0 + ph * uGrow);
  float r = aSeed.x * 6.28 + uAge * 0.1 * (aSeed.y - 0.5);
  vec2 q = (uv - 0.5) * s;
  q = vec2(cos(r) * q.x - sin(r) * q.y, sin(r) * q.x + cos(r) * q.y);
  p += uCamRight * q.x + uCamUp * q.y;
  vA = smoothstep(0.0, 0.12, ph) * (1.0 - ph) * (1.0 - ph);
  vUv = uv;
  vSeed = aSeed.x * 37.0 + floor(uAge / life + aSeed.z) * 5.3;
  vWorld = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const BILLOW_FRAG = /* glsl */ `
${NOISE_GLSL}
${FOG_GLSL}
uniform vec3 uColour;
uniform vec3 uLit;
uniform float uAmount;
varying vec2 vUv;
varying float vA;
varying float vSeed;
varying vec3 vWorld;
void main() {
  vec2 q = vUv - 0.5;
  float n = fbm3(vUv * 3.0 + vSeed);
  float d = length(q) * 2.0 + (n - 0.5) * 0.7;
  float a = (1.0 - smoothstep(0.35, 1.0, d)) * vA * uAmount;
  if (a < 0.003) discard;
  // lit on the top, darker underneath
  vec3 c = mix(uColour, uLit, smoothstep(0.3, 0.9, vUv.y) * 0.6 + (n - 0.5) * 0.2);
  gl_FragColor = fogged(vec4(c * a, a), vWorld);
}
`;

function billows(ctx: FxCtx, o: { n: number; size: number; rise: number; wind: number; height: number; width: number; grow: number; colour: RGB; amount: number }) {
  const mat = premultiplied({
    vertexShader: BILLOW_VERT,
    fragmentShader: BILLOW_FRAG,
    uniforms: {
      ...ctx.shared,
      ...camUniforms(),
      uAt: { value: new Vector3() },
      uAge: { value: 0 },
      uSize: { value: o.size },
      uRise: { value: o.rise },
      uWind: { value: o.wind },
      uHeight: { value: o.height },
      uWidth: { value: o.width },
      uGrow: { value: o.grow },
      uColour: { value: v3(o.colour) },
      uLit: { value: v3(lighten(o.colour, 0.35)) },
      uAmount: { value: o.amount },
    },
  });
  const m = particles(Math.round(o.n * (ctx.small ? 0.7 : 1)), ctx.seed + 11, mat);
  return { m, mat };
}

registerFx({
  kind: 'smoke',
  create(spec, ctx) {
    const size = pNum(spec, 'size', 2);
    const { m, mat } = billows(ctx, {
      n: 26,
      size,
      rise: pNum(spec, 'rise', 1.2),
      wind: pNum(spec, 'wind', 0.6),
      height: pNum(spec, 'height', 30),
      width: size * 0.6,
      grow: 3,
      colour: colourOf(spec, 'smoke'),
      amount: pNum(spec, 'amount', 0.7),
    });
    return instance([m], (f) => {
      faceCamera([mat], f);
      setAt([mat], f.at, f.age);
    });
  },
});

registerFx({
  kind: 'dust-cloud',
  create(spec, ctx) {
    const size = pNum(spec, 'size', 3);
    const width = pNum(spec, 'width', 40);
    const { m, mat } = billows(ctx, {
      n: Math.min(60, 14 + Math.round(width / 2)),
      size,
      rise: 0.35,
      wind: pNum(spec, 'drift', 1),
      height: 5,
      width,
      grow: 2.2,
      colour: colourOf(spec, 'dune'),
      amount: pNum(spec, 'amount', 0.7) * 0.55,
    });
    return instance([m], (f) => {
      faceCamera([mat], f);
      setAt([mat], f.at, f.age);
    });
  },
});

/* ------------------------------------------------------------------ arrows */

const ARROW_VERT = /* glsl */ `
attribute vec4 aSeed;
attribute float aVolley;
uniform vec3 uFrom;
uniform vec3 uTo;
uniform float uAge;
uniform float uFlight;
uniform float uHeight;
uniform float uEvery;
uniform float uSpread;
varying float vA;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  float start = aVolley * uEvery + aSeed.x * 0.45;
  float tau = (uAge - start) / (uFlight * (0.92 + aSeed.y * 0.16));
  float on = step(0.0, tau) * step(tau, 1.0);
  tau = clamp(tau, 0.0, 1.0);
  vec3 a = uFrom + vec3((aSeed.z - 0.5) * uSpread * 0.4, 0.0, (aSeed.w - 0.5) * uSpread * 0.4);
  vec3 b = uTo + vec3((aSeed.y - 0.5) * uSpread, 0.0, (aSeed.z - 0.5) * uSpread);
  float h = uHeight * (0.85 + aSeed.w * 0.3);
  vec3 p = mix(a, b, tau) + vec3(0.0, h * 4.0 * tau * (1.0 - tau), 0.0);
  vec3 dir = normalize((b - a) + vec3(0.0, h * 4.0 * (1.0 - 2.0 * tau), 0.0));
  vec3 side = normalize(cross(dir, normalize(cameraPosition - p)));
  float len = 1.15;
  vec3 w = p + dir * (uv.y - 0.5) * len + side * (uv.x - 0.5) * 0.08;
  vA = on;
  vUv = uv;
  vWorld = w;
  gl_Position = projectionMatrix * viewMatrix * vec4(w * on + p * (1.0 - on), 1.0);
}
`;

const ARROW_FRAG = /* glsl */ `
${FOG_GLSL}
uniform vec3 uColour;
varying float vA;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  if (vA < 0.5) discard;
  // a shaft, and fletching at the back
  float shaft = 1.0 - smoothstep(0.2, 0.5, abs(vUv.x - 0.5));
  float fletch = step(vUv.y, 0.16) * (1.0 - smoothstep(0.35, 0.5, abs(vUv.x - 0.5)));
  float a = max(shaft, fletch);
  if (a < 0.01) discard;
  gl_FragColor = fogged(vec4(uColour * a, a), vWorld);
}
`;

registerFx({
  kind: 'arrows',
  create(spec, ctx) {
    const n = Math.round(pNum(spec, 'n', 40) * (ctx.small ? 0.7 : 1));
    const volleys = Math.max(1, Math.round(pNum(spec, 'volleys', 3)));
    const ink: RGB = ctx.paint.mode === 'silhouette' ? css(ctx.paint.body) : css(ctx.paint.ink);
    const mat = premultiplied({
      vertexShader: ARROW_VERT,
      fragmentShader: ARROW_FRAG,
      uniforms: {
        ...ctx.shared,
        uFrom: { value: v3(pVec3(spec, 'from', [-30, 1.5, -20])) },
        uTo: { value: v3(pVec3(spec, 'to', [30, 0, -20])) },
        uAge: { value: 0 },
        uFlight: { value: pNum(spec, 'flight', 1.8) },
        uHeight: { value: pNum(spec, 'height', 12) },
        uEvery: { value: pNum(spec, 'every', 3) },
        uSpread: { value: pNum(spec, 'spread', 6) },
        uColour: { value: v3(ink) },
      },
      depthWrite: true,
    });
    const vol = new Float32Array(n * volleys);
    for (let i = 0; i < vol.length; i++) vol[i] = Math.floor(i / n);
    const m = particles(n * volleys, ctx.seed + 21, mat, { aVolley: vol });
    return instance([m], (f) => {
      mat.uniforms.uAge.value = f.age;
    });
  },
});

/* ------------------------------------------------------------------ light */

const SHAFT_VERT = /* glsl */ `
attribute vec4 aSeed;
uniform vec3 uAt;
uniform float uAngle;
uniform float uLength;
uniform float uWidth;
varying vec2 vUv;
varying float vSeed;
void main() {
  float az = (aSeed.x - 0.5) * 0.9;
  float tilt = uAngle * (0.7 + aSeed.y * 0.6);
  vec3 dir = normalize(vec3(sin(tilt) * cos(az), -cos(tilt), sin(tilt) * sin(az) * 0.4));
  vec3 base = uAt + vec3((aSeed.z - 0.5) * uWidth * 1.5, 0.0, (aSeed.w - 0.5) * uWidth * 0.5);
  vec3 p = base + dir * uv.y * uLength;
  vec3 side = normalize(cross(dir, normalize(cameraPosition - p)));
  float w = uWidth * (0.25 + aSeed.w * 0.35) * (0.6 + uv.y * 0.8);
  p += side * (uv.x - 0.5) * w;
  vUv = uv;
  vSeed = aSeed.x * 13.0;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const SHAFT_FRAG = /* glsl */ `
${NOISE_GLSL}
uniform vec3 uColour;
uniform float uStrength;
uniform float uAge;
varying vec2 vUv;
varying float vSeed;
void main() {
  float x = abs(vUv.x - 0.5) * 2.0;
  float a = exp(-x * x * 3.5) * (1.0 - smoothstep(0.55, 1.0, vUv.y)) * smoothstep(0.0, 0.08, vUv.y);
  a *= 0.55 + 0.45 * vnoise(vec2(vSeed, uAge * 0.25));
  a *= uStrength * 0.35;
  if (a < 0.002) discard;
  gl_FragColor = vec4(uColour * a, 0.0);
}
`;

registerFx({
  kind: 'light-shaft',
  create(spec, ctx) {
    const mat = premultiplied({
      vertexShader: SHAFT_VERT,
      fragmentShader: SHAFT_FRAG,
      uniforms: {
        uAt: { value: new Vector3() },
        uAge: { value: 0 },
        uAngle: { value: (pNum(spec, 'angle', 25) * Math.PI) / 180 },
        uLength: { value: pNum(spec, 'length', 60) },
        uWidth: { value: pNum(spec, 'width', 12) },
        uColour: { value: v3(lighten(colourOf(spec, 'flame'), 0.3)) },
        uStrength: { value: pNum(spec, 'strength', 0.5) },
      },
    });
    const m = particles(Math.max(1, Math.round(pNum(spec, 'shafts', 5))), ctx.seed + 31, mat);
    m.renderOrder = 8;
    return instance([m], (f) => {
      const life = Number.isFinite(f.life) ? f.life : 1e9;
      // the light comes and goes over its life
      const k = Math.min(1, f.age / 1.5, (life - f.age) / 1.5);
      mat.uniforms.uStrength.value = pNum(spec, 'strength', 0.5) * Math.max(0, k);
      setAt([mat], f.at, f.age);
    });
  },
});

registerFx({
  kind: 'flash',
  create(spec, ctx) {
    const screen = pBool(spec, 'screen', false);
    const mat = premultiplied({
      vertexShader: GLOW_VERT,
      fragmentShader: GLOW_FRAG,
      uniforms: { ...camUniforms(), uAt: { value: new Vector3() }, uSize: { value: pNum(spec, 'size', 20) }, uAge: { value: 0 }, uColour: { value: v3(lighten(colourOf(spec, 'flame'), 0.5)) }, uStrength: { value: 0 }, uFlicker: { value: 0 } },
      depthTest: !screen,
    });
    const m = particles(1, ctx.seed + 41, mat);
    m.renderOrder = screen ? 900 : 9;
    const strength = pNum(spec, 'strength', 1);
    const decay = Math.max(0.05, pNum(spec, 'decay', 0.6));
    return instance([m], (f) => {
      faceCamera([mat], f);
      const a = f.age < 0 ? 0 : Math.min(1, f.age / 0.05) * Math.exp(-Math.max(0, f.age - 0.05) / decay);
      mat.uniforms.uStrength.value = a * strength * (screen ? 1.6 : 1);
      mat.uniforms.uAge.value = f.age;
      if (screen) {
        // a sheet of light right in front of the lens, wider than the view
        const c = f.camera;
        c.matrixWorld.extractBasis(_r, _u, _f);
        const p = _r.set(c.position.x, c.position.y, c.position.z).addScaledVector(_f, -1);
        (mat.uniforms.uAt.value as Vector3).copy(p);
        mat.uniforms.uSize.value = 6;
      } else (mat.uniforms.uAt.value as Vector3).set(f.at[0], f.at[1], f.at[2]);
    });
  },
});

registerFx({
  kind: 'glow',
  create(spec, ctx) {
    const mat = premultiplied({
      vertexShader: GLOW_VERT,
      fragmentShader: GLOW_FRAG,
      uniforms: { ...camUniforms(), uAt: { value: new Vector3() }, uSize: { value: pNum(spec, 'size', 3) }, uAge: { value: 0 }, uColour: { value: v3(colourOf(spec, 'fire')) }, uStrength: { value: pNum(spec, 'strength', 1) * 0.8 }, uFlicker: { value: pNum(spec, 'flicker', 0.3) } },
    });
    const m = particles(1, ctx.seed + 51, mat);
    m.renderOrder = 7;
    return instance([m], (f) => {
      faceCamera([mat], f);
      setAt([mat], f.at, f.age);
    });
  },
});

/* ------------------------------------------------------------------ lightning */

const BOLT_VERT = /* glsl */ `
attribute vec4 aSeed;
attribute vec3 aA;
attribute vec3 aB;
attribute vec2 aInfo;  // strike index, width
uniform vec3 uAt;
uniform float uAge;
uniform float uEvery;
varying float vA;
varying vec2 vUv;
float flick(float s) {
  // a strike: on, a gap, on again, then fading
  if (s < 0.0 || s > 0.45) return 0.0;
  if (s < 0.06) return 1.0;
  if (s < 0.11) return 0.15;
  if (s < 0.2) return 0.9;
  return 0.9 * (1.0 - (s - 0.2) / 0.25);
}
void main() {
  float s = uAge - aInfo.x * uEvery;
  float on = flick(s);
  vec3 a = uAt + aA;
  vec3 b = uAt + aB;
  vec3 p = mix(a, b, uv.y);
  vec3 dir = normalize(b - a + 1e-4);
  vec3 side = normalize(cross(dir, normalize(cameraPosition - p)));
  p += side * (uv.x - 0.5) * aInfo.y * (on > 0.0 ? 1.0 : 0.0);
  vA = on;
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const BOLT_FRAG = /* glsl */ `
uniform vec3 uColour;
uniform float uStrength;
varying float vA;
varying vec2 vUv;
void main() {
  float x = abs(vUv.x - 0.5) * 2.0;
  float core = 1.0 - smoothstep(0.0, 0.35, x);
  float halo = exp(-x * x * 4.0) * 0.6;
  float a = (core + halo) * vA * uStrength;
  if (a < 0.003) discard;
  gl_FragColor = vec4(mix(uColour, vec3(1.0), core) * a, 0.0);
}
`;

registerFx({
  kind: 'lightning',
  create(spec, ctx) {
    const height = pNum(spec, 'height', 120);
    const every = Math.max(0.5, pNum(spec, 'every', 4));
    const strikes = 10;
    const A: number[] = [];
    const B: number[] = [];
    const info: number[] = [];
    for (let k = 0; k < strikes; k++) {
      const r = rng(ctx.seed * 31 + k * 977);
      // a bolt by halving: each segment's middle pushed sideways, then a few forks
      const bolt = (x0: number, y0: number, x1: number, y1: number, depth: number, w: number) => {
        let pts: [number, number, number][] = [
          [x0, y0, 0],
          [x1, y1, 0],
        ];
        for (let d = 0; d < depth; d++) {
          const next: [number, number, number][] = [];
          for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i];
            const b = pts[i + 1];
            const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
            next.push(a, [(a[0] + b[0]) / 2 + (r() - 0.5) * len * 0.45, (a[1] + b[1]) / 2 + (r() - 0.5) * len * 0.15, (a[2] + b[2]) / 2 + (r() - 0.5) * len * 0.2]);
          }
          next.push(pts[pts.length - 1]);
          pts = next;
        }
        for (let i = 0; i < pts.length - 1; i++) {
          A.push(...pts[i]);
          B.push(...pts[i + 1]);
          info.push(k, w);
        }
        return pts;
      };
      const main = bolt((r() - 0.5) * height * 0.3, height, 0, 0, 6, height * 0.012);
      for (let fk = 0; fk < 3; fk++) {
        const from = main[Math.floor(r() * main.length * 0.6)];
        bolt(from[0], from[1], from[0] + (r() - 0.5) * height * 0.5, from[1] - height * (0.15 + r() * 0.25), 4, height * 0.006);
      }
    }
    const n = info.length / 2;
    const mat = premultiplied({
      vertexShader: BOLT_VERT,
      fragmentShader: BOLT_FRAG,
      uniforms: { uAt: { value: new Vector3() }, uAge: { value: 0 }, uEvery: { value: every }, uColour: { value: v3(colourOf(spec, 'snow')) }, uStrength: { value: pNum(spec, 'strength', 1) } },
      depthTest: true,
    });
    const m = particles(n, ctx.seed + 61, mat, { aA: new Float32Array(A), aB: new Float32Array(B), aInfo: new Float32Array(info) });
    m.renderOrder = 9;
    // the cloud lit from inside as it strikes
    const glowMat = premultiplied({
      vertexShader: GLOW_VERT,
      fragmentShader: GLOW_FRAG,
      uniforms: { ...camUniforms(), uAt: { value: new Vector3() }, uSize: { value: height * 1.6 }, uAge: { value: 0 }, uColour: { value: v3(lighten(colourOf(spec, 'snow'), 0.2)) }, uStrength: { value: 0 }, uFlicker: { value: 0 } },
    });
    const glow = particles(1, ctx.seed + 62, glowMat);
    glow.renderOrder = -30;
    return instance([glow, m], (f) => {
      faceCamera([glowMat], f);
      // strikes come round every `every` seconds; the shader picks the one that is on
      const k = Math.floor(f.age / every) % strikes;
      const s = f.age - Math.floor(f.age / every) * every;
      const on = s < 0.06 ? 1 : s < 0.11 ? 0.15 : s < 0.2 ? 0.9 : s < 0.45 ? 0.9 * (1 - (s - 0.2) / 0.25) : 0;
      mat.uniforms.uAge.value = s + k * every;
      (mat.uniforms.uAt.value as Vector3).set(f.at[0], f.at[1], f.at[2]);
      (glowMat.uniforms.uAt.value as Vector3).set(f.at[0], f.at[1] + height, f.at[2]);
      glowMat.uniforms.uStrength.value = on * 0.5 * pNum(spec, 'strength', 1);
    });
  },
});

/* ------------------------------------------------------------------ water */

const DROP_VERT = /* glsl */ `
${BILLBOARD}
attribute vec4 aSeed;
uniform vec3 uAt;
uniform float uAge;
uniform float uSize;
varying float vA;
varying vec2 vUv;
void main() {
  float a = aSeed.x * 6.2831;
  float out_ = uSize * (0.4 + aSeed.y) * 0.9;
  float up = uSize * (1.6 + aSeed.z * 2.2);
  float t = uAge * (0.85 + aSeed.w * 0.3);
  vec3 p = uAt + vec3(cos(a) * out_ * t, up * t - 4.9 * t * t, sin(a) * out_ * t * 0.6);
  float on = step(0.0, uAge) * step(uAt.y - 0.05, p.y);
  float s = 0.05 + aSeed.w * 0.08;
  vec2 q = (uv - 0.5) * s;
  p += uCamRight * q.x + uCamUp * q.y;
  vA = on * (1.0 - smoothstep(0.6, 1.6, t));
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const DROP_FRAG = /* glsl */ `
uniform vec3 uColour;
varying float vA;
varying vec2 vUv;
void main() {
  float a = (1.0 - smoothstep(0.2, 0.5, length(vUv - 0.5))) * vA;
  if (a < 0.01) discard;
  gl_FragColor = vec4(uColour * a, a * 0.8);
}
`;

const RING_VERT = /* glsl */ `
attribute vec4 aSeed;
uniform vec3 uAt;
uniform float uAge;
uniform float uSize;
uniform float uEvery;
varying vec2 vUv;
varying float vR;
varying float vA;
void main() {
  // rings come every few seconds (ripples) or once (a splash: uEvery 0)
  float t = uEvery > 0.0 ? mod(uAge + aSeed.x * uEvery * 3.0, uEvery * 3.0) : uAge;
  float r = uSize * (0.15 + t * 0.6);
  vec3 p = uAt + vec3((uv.x - 0.5) * 2.0 * r, 0.02, (uv.y - 0.5) * 2.0 * r);
  vUv = uv;
  vR = r;
  vA = step(0.0, t) * (1.0 - smoothstep(0.3, 3.0, t));
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const RING_FRAG = /* glsl */ `
uniform vec3 uColour;
varying vec2 vUv;
varying float vR;
varying float vA;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float w = clamp(0.06 / max(vR, 0.1), 0.02, 0.2);
  float a = (1.0 - smoothstep(w * 0.5, w, abs(d - 0.92))) * vA * 0.7;
  if (a < 0.004) discard;
  gl_FragColor = vec4(uColour * a, a);
}
`;

function rings(ctx: FxCtx, size: number, every: number, n: number, colour: RGB, seed: number) {
  const mat = premultiplied({
    vertexShader: RING_VERT,
    fragmentShader: RING_FRAG,
    uniforms: { uAt: { value: new Vector3() }, uAge: { value: 0 }, uSize: { value: size }, uEvery: { value: every }, uColour: { value: v3(colour) } },
  });
  const m = particles(n, ctx.seed + seed, mat);
  m.renderOrder = 3;
  return { m, mat };
}

registerFx({
  kind: 'splash',
  create(spec, ctx) {
    const size = pNum(spec, 'size', 3);
    const colour = lighten(colourOf(spec, 'sea'), 0.65);
    const mat = premultiplied({
      vertexShader: DROP_VERT,
      fragmentShader: DROP_FRAG,
      uniforms: { ...camUniforms(), uAt: { value: new Vector3() }, uAge: { value: 0 }, uSize: { value: size }, uColour: { value: v3(colour) } },
    });
    const drops = particles(Math.round(pNum(spec, 'drops', 60) * (ctx.small ? 0.7 : 1)), ctx.seed + 71, mat);
    drops.renderOrder = 6;
    const ring = rings(ctx, size, 0, 1, colour, 72);
    return instance([ring.m, drops], (f) => {
      faceCamera([mat], f);
      setAt([mat, ring.mat], f.at, f.age);
      drops.visible = !f.calm || f.age < 1.2;
    });
  },
});

registerFx({
  kind: 'ripples',
  create(spec, ctx) {
    const ring = rings(ctx, pNum(spec, 'size', 4), Math.max(0.3, pNum(spec, 'every', 1.2)), 3, colourOf(spec, 'silver'), 81);
    return instance([ring.m], (f) => setAt([ring.mat], f.at, f.age));
  },
});

/* ------------------------------------------------------------------ a sign in the sky */

const SIGN_VERT = /* glsl */ `
${BILLBOARD}
uniform vec3 uAt;
uniform vec2 uSize;
uniform vec4 uCell;
varying vec2 vUv;
varying vec2 vQ;
void main() {
  vec2 q = (uv - 0.5) * uSize * 1.9;
  vec3 p = uAt + uCamRight * q.x + uCamUp * q.y;
  // the drawing fills the middle half of the quad; the rest is room for its light
  vec2 g = (uv - 0.5) * 1.9 + 0.5;
  vUv = uCell.xy + g * uCell.zw;
  vQ = g;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const SIGN_FRAG = /* glsl */ `
${NOISE_GLSL}
uniform sampler2D uMap;
uniform vec3 uColour;
uniform float uStrength;
uniform float uGlow;
uniform float uAge;
varying vec2 vUv;
varying vec2 vQ;
void main() {
  float inside = step(0.0, vQ.x) * step(vQ.x, 1.0) * step(0.0, vQ.y) * step(vQ.y, 1.0);
  float shape = texture2D(uMap, vUv).a * inside;
  // the glow: the drawing's own blur from its smaller mip levels (clamped at the edge, so it
  // fades out past the drawing rather than stopping at it)
  float halo = texture2D(uMap, vUv, 4.0).a;
  float wide = texture2D(uMap, vUv, 6.0).a;
  vec2 c = vQ - 0.5;
  float d = length(c);
  float ang = atan(c.y, c.x);
  float rays = pow(max(0.0, sin(ang * 12.0 + vnoise(vec2(ang * 3.0, uAge * 0.2)) * 2.0)), 6.0) * exp(-d * 3.0) * 0.35;
  float soft = exp(-d * d * 9.0) * 0.4;
  // everything but the drawing itself dies away before the quad's own edge
  vec2 qe = abs(vQ - 0.5) / 0.95;
  float win = 1.0 - smoothstep(0.55, 1.0, max(qe.x, qe.y));
  float a = (shape * 1.2 + (halo * 0.9 + wide * 0.8 + rays + soft) * uGlow * win) * uStrength;
  if (a < 0.002) discard;
  vec3 col = mix(uColour, vec3(1.0), shape * 0.6);
  gl_FragColor = vec4(col * a, 0.0);
}
`;

// the chi-rho drawn by hand: the X and the P of Christos, as Lactantius describes it
function chiRho(px: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = px;
  c.height = px;
  const g = c.getContext('2d')!;
  const u = px / 100;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = 'rgb(255, 255, 255)';
  g.lineWidth = 7.5 * u;
  g.beginPath();
  g.moveTo(50 * u, 10 * u);
  g.lineTo(50 * u, 90 * u);
  g.moveTo(50 * u, 12 * u);
  g.bezierCurveTo(78 * u, 10 * u, 80 * u, 44 * u, 50 * u, 42 * u);
  g.moveTo(26 * u, 32 * u);
  g.lineTo(74 * u, 80 * u);
  g.moveTo(74 * u, 32 * u);
  g.lineTo(26 * u, 80 * u);
  g.stroke();
  return c;
}

registerFx({
  kind: 'sign',
  create(spec, ctx) {
    const size = pNum(spec, 'size', 30);
    const artId = pStr(spec, 'art', '');
    let sprite: Sprite | null = null;
    let own: CanvasTexture | null = null;
    const mat = premultiplied({
      vertexShader: SIGN_VERT,
      fragmentShader: SIGN_FRAG,
      uniforms: {
        ...camUniforms(),
        uAt: { value: new Vector3() },
        uSize: { value: [size, size] },
        uCell: { value: [0, 0, 1, 1] },
        uMap: { value: null },
        uColour: { value: v3(colourOf(spec, 'flame')) },
        uStrength: { value: 0 },
        uGlow: { value: pNum(spec, 'glow', 1) },
        uAge: { value: 0 },
      },
      depthTest: true,
    });
    if (artId) {
      const art = ctx.art(artId);
      sprite = ctx.sprite(art, 512);
    } else {
      own = new CanvasTexture(chiRho(512));
      own.colorSpace = NoColorSpace;
      own.premultiplyAlpha = true;
      own.minFilter = LinearMipmapLinearFilter;
      own.magFilter = LinearFilter;
      mat.uniforms.uMap.value = own;
    }
    const m = particles(1, ctx.seed + 91, mat);
    m.renderOrder = -20;
    const inst = instance(
      [m],
      (f) => {
        faceCamera([mat], f);
        if (sprite) {
          m.visible = sprite.ready;
          if (!sprite.ready) return;
          mat.uniforms.uMap.value = sprite.tex;
          const v0 = 1 - sprite.cellV;
          mat.uniforms.uCell.value = [0, v0, sprite.cellU, sprite.cellV];
          mat.uniforms.uSize.value = [size * (sprite.rw / sprite.rh), size];
        }
        const life = Number.isFinite(f.life) ? f.life : 1e9;
        // it comes slowly, as if the eye were not sure, then holds and breathes
        const k = Math.min(1, Math.max(0, f.age / 2.5), Math.max(0, (life - f.age) / 1.2));
        mat.uniforms.uStrength.value = pNum(spec, 'strength', 1) * k * k * (0.92 + 0.08 * Math.sin(f.age * 1.7));
        mat.uniforms.uAge.value = f.age;
        (mat.uniforms.uAt.value as Vector3).set(f.at[0], f.at[1], f.at[2]);
      },
      () => !sprite || sprite.ready,
    );
    const dispose = inst.dispose;
    return { ...inst, dispose: () => (dispose(), own?.dispose()) };
  },
});

// the effects made for one story register themselves when their module runs (fx/special/<kind>.ts)
import.meta.glob(['./special/*.ts', '!./special/*.doc.ts', '!./special/*.test.ts'], { eager: true });
