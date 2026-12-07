import { Vector3 } from 'three';
import { lighten, mix, pig } from '../../engine/colour';
import { NOISE_GLSL } from '../../engine/glsl';
import { particles, premultiplied } from '../../engine/particles';
import { pNum, pStr, registerFx } from '../registry';

/**
 * a comet: the head, the broad dust tail that curves as it trails, and the thin straight tail of
 * gas, drawn on one quad turned to face the view and laid along the tail's direction on the
 * screen. light only (it adds), so a skyline in front covers it and the night shows through.
 * evaluated from its age like every effect: the streamers drift with time, and hold still under
 * reduced motion.
 */

const COMET_VERT = /* glsl */ `
uniform vec3 uAt;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform float uSize;
uniform float uWidth;
uniform float uAngle;
varying vec2 vQ;
void main() {
  // the quad runs from a little behind the head to the end of the tail, wide enough for the fan
  float along = mix(-0.2, 1.0, uv.y);
  float across = (uv.x - 0.5) * 2.0 * max(uWidth, 0.06) * 1.25;
  vec3 dir = uCamUp * cos(uAngle) + uCamRight * sin(uAngle);
  vec3 side = uCamRight * cos(uAngle) - uCamUp * sin(uAngle);
  vec3 p = uAt + dir * along * uSize + side * across * uSize;
  vQ = vec2(across, along);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const COMET_FRAG = /* glsl */ `
${NOISE_GLSL}
uniform vec3 uDust;
uniform vec3 uGas;
uniform vec3 uHead;
uniform float uStrength;
uniform float uAge;
uniform float uCurve;
uniform float uWidth;
varying vec2 vQ;
void main() {
  float s = vQ.y;
  // fade out before the quad's own edges, so its outline never shows round the coma
  float halfW = max(uWidth, 0.06) * 1.25;
  float win = smoothstep(-0.2, -0.07, s) * (1.0 - smoothstep(0.8, 1.0, abs(vQ.x) / halfW));
  float x = vQ.x;
  float sp = max(s, 0.0);
  // the head: a hard bright core in a soft coma
  float r = length(vec2(x, s));
  float core = exp(-r * r / 0.00006);
  float coma = exp(-r / 0.022) * 0.55 + exp(-r / 0.06) * 0.18;
  // the dust tail: a fan that widens and bends away as it trails, in streamers
  float c = uCurve * uWidth * sp * sp * 1.4;
  float w = 0.012 + uWidth * pow(sp, 0.85);
  float u = (x - c) / w;
  float fan = exp(-u * u * 1.6);
  float streak = 0.72 + 0.28 * sin(u * 9.0 + sp * 5.0 - uAge * 0.12) * (0.6 + 0.4 * vnoise(vec2(u * 3.0, sp * 4.0 - uAge * 0.05)));
  float dust = fan * streak * exp(-sp * 2.6) * smoothstep(-0.01, 0.04, s) * (1.0 - smoothstep(0.82, 1.0, s));
  // the gas tail: thin, straight, faint, with knots that run out along it
  float g = 0.006 + 0.03 * sp;
  float gas = exp(-(x * x) / (g * g)) * exp(-sp * 1.4) * smoothstep(0.0, 0.05, s) * (1.0 - smoothstep(0.85, 1.0, s));
  gas *= 0.55 + 0.45 * vnoise(vec2(sp * 18.0 - uAge * 0.35, 3.1));
  vec3 col = (uDust * dust * 0.9 + uGas * gas * 0.5 + uHead * (core * 1.6 + coma)) * win;
  float a = max(max(col.r, col.g), col.b);
  if (a < 0.002) discard;
  gl_FragColor = vec4(col * uStrength, 0.0);
}
`;

registerFx({
  kind: 'comet',
  create(spec, ctx) {
    const size = pNum(spec, 'size', 120);
    const strength = pNum(spec, 'strength', 1);
    const rise = Math.max(0.1, pNum(spec, 'rise', 3));
    const dust = pig(pStr(spec, 'colour', 'flame'));
    const gas = pig(pStr(spec, 'gas', 'silver'));
    const mat = premultiplied({
      vertexShader: COMET_VERT,
      fragmentShader: COMET_FRAG,
      uniforms: {
        uAt: { value: new Vector3() },
        uCamRight: { value: new Vector3(1, 0, 0) },
        uCamUp: { value: new Vector3(0, 1, 0) },
        uSize: { value: size },
        uWidth: { value: pNum(spec, 'width', 0.32) },
        uAngle: { value: (pNum(spec, 'tail', 30) * Math.PI) / 180 },
        uCurve: { value: pNum(spec, 'curve', 0.35) },
        uDust: { value: new Vector3(...lighten(dust, 0.15)) },
        uGas: { value: new Vector3(...lighten(gas, 0.2)) },
        uHead: { value: new Vector3(...lighten(mix(dust, gas, 0.5), 0.75)) },
        uStrength: { value: 0 },
        uAge: { value: 0 },
      },
      depthTest: true,
    });
    const m = particles(1, ctx.seed + 7, mat);
    // early, behind every cut-out: a skyline drawn later stands in front of it
    m.renderOrder = -20;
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
        const life = Number.isFinite(f.life) ? f.life : 1e9;
        // it comes slowly, as a comet does at dusk when the sky darkens round it, and holds
        const k = Math.min(1, Math.max(0, f.age / rise), Math.max(0, (life - f.age) / 1.2));
        mat.uniforms.uStrength.value = strength * k * k * (3 - 2 * k);
        // under reduced motion the streamers hold still
        mat.uniforms.uAge.value = f.calm ? 0 : f.age;
      },
      dispose() {
        m.geometry.dispose();
        mat.dispose();
      },
    };
  },
});
