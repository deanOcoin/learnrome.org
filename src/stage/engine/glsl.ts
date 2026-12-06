// glsl the stage's shaders share. GLSL 1 style; three.js compiles it as GLSL ES 3

export const NOISE_GLSL = /* glsl */ `
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3) { p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm3(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s / 0.875; }
float fbm5(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s / 0.96875; }
`;

// fog toward the sky's colour by distance: the sky's own colour in the direction you look, so a far
// ridge fades into the sky behind it, warmer toward the sun. a set that names its fog colour (or a
// look with a flat field) fogs toward that one colour. every world material shares these uniforms
// by reference, so one write moves them all
export const FOG_GLSL = /* glsl */ `
uniform vec3 uFog;
uniform vec3 uSunGlow;
uniform vec3 uSunDir;
uniform float uFogK;
uniform float uFogMax;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uSkyHorizon;
uniform float uSkyHaze;
uniform float uFogSky;
vec3 fogColour(vec3 world) {
  vec3 v = normalize(world - cameraPosition);
  float s = max(dot(v, uSunDir), 0.0);
  float s4 = s * s; s4 *= s4;
  if (uFogSky > 0.5) {
    float y = max(v.y, 0.0);
    vec3 c = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.22, y));
    c = mix(c, uSkyZenith, smoothstep(0.12, 0.9, y));
    vec2 hz = normalize(v.xz + 1e-5);
    vec2 sz = normalize(uSunDir.xz + 1e-5);
    float band = max(dot(hz, sz), 0.0);
    band = band * band * band;
    c += uSunGlow * band * (1.0 - smoothstep(-0.02, 0.14, v.y)) * uSkyHaze * 0.4;
    c += uSunGlow * s4 * s4 * 0.3 * uSkyHaze;
    return c;
  }
  return mix(uFog, uSunGlow, s4 * 0.55);
}
// premultiplied: the fog takes the place of the colour, in proportion to coverage
vec4 fogged(vec4 c, vec3 world) {
  float d = length(world - cameraPosition);
  float f = (1.0 - exp(-d * uFogK)) * uFogMax;
  c.rgb = mix(c.rgb, fogColour(world) * c.a, f);
  return c;
}
`;

// a quad drawn over the whole target, uv 0..1
export const SCREEN_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;
