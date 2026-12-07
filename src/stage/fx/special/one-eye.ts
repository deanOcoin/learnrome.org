import { Mesh, PlaneGeometry, Vector3 } from 'three';
import { pig } from '../../engine/colour';
import { NOISE_GLSL } from '../../engine/glsl';
import { premultiplied } from '../../engine/particles';
import { pNum, pStr, registerFx } from '../registry';

/**
 * the view through one eye. a quad that covers the screen in clip space, so it fills a phone held
 * upright as well as a wide window, drawn over everything (held drawings too) and writing no
 * depth: a look that reads depth (the coin's relief) keeps its shapes under it, only darker. the
 * edge leans in toward the bottom, where the nose blocks the one eye's view, and drifts slowly
 * as an eye does that is not used to working alone.
 */

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `
${NOISE_GLSL}
uniform vec3 uCol;
uniform float uSide;
uniform float uCover;
uniform float uSoft;
uniform float uK;
uniform float uAge;
varying vec2 vUv;
void main() {
  // across from the seeing side (0) to the blind side (1)
  float x = uSide > 0.0 ? vUv.x : 1.0 - vUv.x;
  float y = vUv.y;
  // closing: the edge sweeps in from the blind side
  float e = mix(1.0 + uSoft, 1.0 - uCover, uK);
  // leaning in toward the bottom, a little out at the top under the brow, and drifting
  e -= (0.5 - y) * 0.14;
  e += (vnoise(vec2(y * 2.3, uAge * 0.18)) - 0.5) * 0.05;
  float a = smoothstep(e - uSoft, e + uSoft, x);
  // darkest at the far edge
  a = clamp(a * (0.82 + 0.18 * smoothstep(e, 1.0, x)), 0.0, 1.0) * uK;
  if (a < 0.002) discard;
  gl_FragColor = vec4(uCol * a, a);
}
`;

registerFx({
  kind: 'one-eye',
  create(spec) {
    const side = pStr(spec, 'side', 'right') === 'left' ? -1 : 1;
    const close = Math.max(0.05, pNum(spec, 'close', 1.2));
    const strength = Math.min(1, Math.max(0, pNum(spec, 'strength', 0.96)));
    const col = pig(pStr(spec, 'colour', 'letterbox'));
    const mat = premultiplied({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uCol: { value: new Vector3(col[0], col[1], col[2]) },
        uSide: { value: side },
        uCover: { value: pNum(spec, 'cover', 0.38) },
        uSoft: { value: pNum(spec, 'soft', 0.1) },
        uK: { value: 0 },
        uAge: { value: 0 },
      },
      depthTest: false,
      depthWrite: false,
    });
    const geo = new PlaneGeometry(2, 2);
    const m = new Mesh(geo, mat);
    m.frustumCulled = false;
    // after everything, what the viewer holds included
    m.renderOrder = 3000;
    return {
      object: m,
      update(f) {
        const u = Math.min(1, Math.max(0, f.age / close));
        // a blink's speed at first, then the last of it slowly
        const k = 1 - Math.pow(1 - u, 3);
        mat.uniforms.uK.value = strength * (f.calm ? 1 : k);
        mat.uniforms.uAge.value = f.calm ? 0 : f.age;
      },
      dispose() {
        geo.dispose();
        mat.dispose();
      },
    };
  },
});
