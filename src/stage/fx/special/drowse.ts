import { Mesh, PlaneGeometry, Vector3 } from 'three';
import { pig } from '../../engine/colour';
import { premultiplied } from '../../engine/particles';
import type { FxSpec } from '../../script';
import { pNum, pStr, registerFx } from '../registry';

/**
 * the view of someone falling asleep where he should not: the upper lid comes down and the lower
 * one up, the corners first, as eyes close; between them the dark goes warm, the light through
 * closed lids. how shut they are follows a list of times and amounts in `keys`, so a scene can
 * have them droop, flutter open, droop further and close. a quad over the whole screen in clip
 * space, drawn after everything (what the viewer holds too), writing no depth.
 */

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `
uniform vec3 uLid;
uniform vec3 uLash;
uniform float uShut;
uniform float uSoft;
varying vec2 vUv;
void main() {
  float o = 1.0 - uShut;
  // the eye's opening is an ellipse wider than the screen, deepest in the middle, so the lids
  // close first at the corners; the upper lid travels further than the lower
  float meet = 0.46;
  float a = 0.52 + 0.62 * o;
  float dx = (vUv.x - 0.5) / a;
  float bow = sqrt(max(0.0, 1.0 - dx * dx));
  float up = meet + o * 1.0 * bow;
  float low = meet - o * 0.72 * bow;
  float s = uSoft * (0.6 + 0.4 * o);
  float a2 = max(smoothstep(up - s, up + s, vUv.y), 1.0 - smoothstep(low - s, low + s, vUv.y));
  float lash = max(1.0 - smoothstep(0.0, s * 2.2, abs(vUv.y - up)), 1.0 - smoothstep(0.0, s * 1.6, abs(vUv.y - low)));
  // heavy eyes dim the edges of what they still see
  float dim = uShut * 0.45 * smoothstep(0.25, 0.75, length(vec2(dx * 0.8, (vUv.y - meet) * 1.6)));
  vec3 col = mix(uLid, uLash, clamp(lash * 0.85, 0.0, 1.0));
  float alpha = clamp(max(max(a2, dim), lash * 0.6 * step(0.02, o)), 0.0, 1.0);
  if (alpha < 0.002) discard;
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

/** how shut the eyes are at `age`: the keys' amounts, eased between them */
function shutAt(keys: readonly number[], age: number): number {
  if (keys.length < 2) return 0;
  if (age <= keys[0]) return keys[1];
  for (let i = 2; i + 1 < keys.length; i += 2) {
    const t0 = keys[i - 2];
    const t1 = keys[i];
    if (age <= t1) {
      const u = t1 > t0 ? (age - t0) / (t1 - t0) : 1;
      const e = u * u * (3 - 2 * u);
      return keys[i - 1] + (keys[i + 1] - keys[i - 1]) * e;
    }
  }
  return keys[keys.length - 1];
}

function keysOf(spec: FxSpec): number[] {
  const v = spec.p?.keys;
  if (!Array.isArray(v)) return [0, 0];
  const out = v.filter((x): x is number => typeof x === 'number' && Number.isFinite(x));
  return out.length >= 2 ? out.slice(0, out.length - (out.length % 2)) : [0, 0];
}

registerFx({
  kind: 'drowse',
  create(spec) {
    const keys = keysOf(spec);
    const lid = pig(pStr(spec, 'colour', 'curtain-dark'));
    const lash = pig(pStr(spec, 'lash', 'letterbox'));
    const mat = premultiplied({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uLid: { value: new Vector3(lid[0], lid[1], lid[2]) },
        uLash: { value: new Vector3(lash[0], lash[1], lash[2]) },
        uShut: { value: 0 },
        uSoft: { value: pNum(spec, 'soft', 0.03) },
      },
      depthTest: false,
      depthWrite: false,
    });
    const geo = new PlaneGeometry(2, 2);
    const m = new Mesh(geo, mat);
    m.frustumCulled = false;
    m.renderOrder = 3000;
    return {
      object: m,
      update(f) {
        // the lids follow their keys even in a still: how shut they are is the picture
        mat.uniforms.uShut.value = Math.min(1, Math.max(0, shutAt(keys, f.age)));
      },
      dispose() {
        geo.dispose();
        mat.dispose();
      },
    };
  },
});
