import { Vector3 } from 'three';
import { lighten, pig } from '../../engine/colour';
import { particles, premultiplied } from '../../engine/particles';
import { pBool, pNum, pStr, registerFx } from '../registry';

/**
 * a sword's stroke as light: a thin bright arc on one quad turned to face the view, bowed toward
 * the lower right like the path of a downward cut. it runs along its curve from the upper end, then
 * fades; it adds light, so the silhouettes in front of it keep their edge. evaluated from its age
 */

const SLASH_VERT = /* glsl */ `
uniform vec3 uAt;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform float uSize;
varying vec2 vQ;
void main() {
  vQ = uv * 2.0 - 1.0;
  vec3 p = uAt + (uCamRight * vQ.x + uCamUp * vQ.y) * uSize * 0.5;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const SLASH_FRAG = /* glsl */ `
uniform vec3 uColour;
uniform float uStrength;
uniform float uRun;
uniform float uFlip;
varying vec2 vQ;
void main() {
  vec2 q = vec2(vQ.x * uFlip, vQ.y);
  // a circle's arc from (0.65, 0.9) round to (-0.9, -0.65), its centre up at the upper left
  vec2 d = q - vec2(-0.9, 0.9);
  float off = length(d) - 1.55;
  float s = clamp(-atan(d.y, d.x) / 1.5707963, 0.0, 1.0);
  // thickest in the middle of the stroke, sharp at both ends
  float w = 0.004 + 0.045 * pow(sin(3.14159265 * s), 0.7);
  float core = exp(-(off * off) / (w * w));
  float halo = exp(-abs(off) / (0.05 + w * 2.0)) * 0.35;
  // the run along the curve, and nothing past the arc's own ends
  float run = 1.0 - smoothstep(uRun - 0.08, uRun, s);
  float ends = smoothstep(-0.02, 0.04, -atan(d.y, d.x)) * (1.0 - smoothstep(1.5, 1.6, -atan(d.y, d.x)));
  float a = (core * 1.4 + halo) * run * ends;
  if (a < 0.003) discard;
  gl_FragColor = vec4(uColour * a * uStrength, 0.0);
}
`;

registerFx({
  kind: 'alexander-1-slash',
  create(spec, ctx) {
    const strength = pNum(spec, 'strength', 1.2);
    const decay = Math.max(0.05, pNum(spec, 'decay', 0.45));
    const mat = premultiplied({
      vertexShader: SLASH_VERT,
      fragmentShader: SLASH_FRAG,
      uniforms: {
        uAt: { value: new Vector3() },
        uCamRight: { value: new Vector3(1, 0, 0) },
        uCamUp: { value: new Vector3(0, 1, 0) },
        uSize: { value: pNum(spec, 'size', 1.4) },
        uColour: { value: new Vector3(...lighten(pig(pStr(spec, 'colour', 'flame')), 0.6)) },
        uStrength: { value: 0 },
        uRun: { value: 0 },
        uFlip: { value: pBool(spec, 'flip', false) ? -1 : 1 },
      },
      depthTest: true,
    });
    const m = particles(1, ctx.seed + 3, mat);
    // light laid over what it passes in front of
    m.renderOrder = 6;
    const r = new Vector3();
    const up = new Vector3();
    const fwd = new Vector3();
    return {
      object: m,
      update(f) {
        f.camera.matrixWorld.extractBasis(r, up, fwd);
        (mat.uniforms.uCamRight.value as Vector3).copy(r);
        (mat.uniforms.uCamUp.value as Vector3).copy(up);
        (mat.uniforms.uAt.value as Vector3).set(f.at[0], f.at[1], f.at[2]);
        const age = Math.max(0, f.age);
        mat.uniforms.uRun.value = Math.min(1.08, age / 0.1);
        // a still (a paused frame, or reduced motion's chosen moment) shows what that moment holds;
        // the scene's still is taken long after the light has gone
        mat.uniforms.uStrength.value = strength * Math.exp(-Math.max(0, age - 0.1) / decay);
      },
      dispose() {
        m.geometry.dispose();
        mat.dispose();
      },
    };
  },
});
