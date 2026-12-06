import type { SkyPreset, SkySpec } from '../script';
import { lighten, mix, pig, scale, type RGB } from './colour';
import { NOISE_GLSL } from './glsl';

/**
 * the skies, each made from the pigments (no colour written out): a gradient from the horizon to
 * the zenith, a sun or moon with its glow, stars, clouds, and the light the sky casts, which tints
 * the ground and the painted (not silhouetted) cut-outs.
 */
export interface SkyLook {
  readonly zenith: RGB;
  readonly mid: RGB;
  readonly horizon: RGB;
  /** below the horizon, where no ground covers it */
  readonly under: RGB;
  readonly sun: RGB;
  readonly glow: RGB;
  /** how strongly the sun lights the haze round it and along the horizon, 0..1 */
  readonly haze: number;
  /** the sun's disc, degrees across */
  readonly sunSize: number;
  /** the light on things: multiplies the ground and painted cut-outs */
  readonly ambient: RGB;
  readonly stars: number;
  readonly clouds: number;
  readonly cloudLit: RGB;
  readonly cloudShade: RGB;
  /** where the sun stands when the scene says nothing (degrees); null for none */
  readonly sunAt: { readonly az: number; readonly el: number } | null;
  readonly moonAt: { readonly az: number; readonly el: number } | null;
}

const P = pig;

function look(o: Partial<SkyLook> & Pick<SkyLook, 'zenith' | 'mid' | 'horizon'>): SkyLook {
  return {
    under: mix(o.horizon, P('earth'), 0.6),
    sun: P('flame'),
    glow: P('fire'),
    haze: 0.6,
    sunSize: 1.6,
    ambient: [1, 1, 1],
    stars: 0,
    clouds: 0.25,
    cloudLit: lighten(o.horizon, 0.5),
    cloudShade: mix(o.mid, P('ash'), 0.4),
    sunAt: null,
    moonAt: null,
    ...o,
  };
}

export const SKIES: Readonly<Record<SkyPreset, SkyLook>> = {
  dawn: look({
    zenith: mix(P('night'), P('lapis'), 0.55),
    mid: mix(P('sky'), P('imperial-purple'), 0.35),
    horizon: mix(P('sky-dusk'), P('rose'), 0.25),
    glow: mix(P('fire'), P('rose'), 0.25),
    sun: lighten(P('flame'), 0.4),
    haze: 0.85,
    sunSize: 2.2,
    ambient: mix(P('rose'), [1, 1, 1], 0.6),
    stars: 0.15,
    clouds: 0.35,
    cloudLit: mix(P('sky-dusk'), P('flame'), 0.4),
    cloudShade: mix(P('imperial-purple'), P('sky'), 0.3),
    sunAt: { az: 70, el: 3 },
  }),
  morning: look({
    zenith: mix(P('sky'), P('lapis'), 0.45),
    mid: P('sky'),
    horizon: mix(P('sky'), P('linen'), 0.6),
    glow: lighten(P('flame'), 0.3),
    sun: lighten(P('flame'), 0.7),
    haze: 0.5,
    ambient: mix(P('linen'), [1, 1, 1], 0.5),
    clouds: 0.3,
    cloudLit: lighten(P('linen'), 0.6),
    cloudShade: mix(P('sky'), P('silver'), 0.5),
    sunAt: { az: 60, el: 18 },
  }),
  noon: look({
    zenith: mix(P('sky'), P('lapis'), 0.55),
    mid: mix(P('sky'), P('egyptian-blue'), 0.15),
    horizon: mix(P('sky'), P('linen'), 0.7),
    glow: lighten(P('flame'), 0.6),
    sun: [1, 1, 1],
    haze: 0.3,
    sunSize: 1.2,
    ambient: [1, 1, 1],
    clouds: 0.3,
    cloudLit: [1, 1, 1],
    cloudShade: mix(P('silver'), P('sky'), 0.4),
    sunAt: { az: 20, el: 62 },
  }),
  afternoon: look({
    zenith: mix(P('sky'), P('lapis'), 0.35),
    mid: P('sky'),
    horizon: mix(P('linen'), P('saffron'), 0.2),
    glow: mix(P('flame'), P('saffron'), 0.3),
    sun: lighten(P('flame'), 0.5),
    haze: 0.6,
    ambient: mix(P('saffron'), [1, 1, 1], 0.7),
    clouds: 0.3,
    cloudLit: lighten(P('flame'), 0.55),
    cloudShade: mix(P('sky'), P('ash'), 0.35),
    sunAt: { az: -55, el: 24 },
  }),
  dusk: look({
    zenith: mix(P('night'), P('imperial-purple'), 0.4),
    mid: mix(P('wine'), P('sky-dusk'), 0.45),
    horizon: mix(P('sky-dusk'), P('fire'), 0.45),
    under: mix(P('wine'), P('night'), 0.5),
    glow: P('fire'),
    sun: lighten(P('flame'), 0.35),
    haze: 1,
    sunSize: 2.6,
    ambient: mix(P('sky-dusk'), P('imperial-purple'), 0.35),
    stars: 0.2,
    clouds: 0.3,
    cloudLit: mix(P('fire'), P('rose'), 0.3),
    cloudShade: mix(P('wine'), P('imperial-purple'), 0.6),
    sunAt: { az: -20, el: 2 },
  }),
  night: look({
    zenith: scale(P('night'), 0.7),
    mid: P('night'),
    horizon: mix(P('night'), P('sea-dark'), 0.6),
    under: scale(P('night'), 0.6),
    glow: mix(P('silver'), P('night'), 0.6),
    sun: P('silver'),
    haze: 0.2,
    ambient: mix(P('night'), P('egyptian-blue'), 0.55),
    stars: 1,
    clouds: 0.1,
    cloudLit: mix(P('night'), P('silver'), 0.25),
    cloudShade: scale(P('night'), 0.8),
  }),
  moonlit: look({
    zenith: mix(P('night'), P('lapis'), 0.18),
    mid: mix(P('night'), P('egyptian-blue'), 0.3),
    horizon: mix(P('night'), P('silver'), 0.3),
    under: scale(P('night'), 0.7),
    glow: mix(P('silver'), P('egyptian-blue'), 0.3),
    sun: lighten(P('silver'), 0.6),
    haze: 0.4,
    ambient: mix(P('egyptian-blue'), P('silver'), 0.5),
    stars: 0.7,
    clouds: 0.25,
    cloudLit: mix(P('silver'), P('night'), 0.3),
    cloudShade: mix(P('night'), P('egyptian-blue'), 0.25),
    moonAt: { az: 25, el: 28 },
  }),
  storm: look({
    zenith: mix(P('smoke'), P('iron'), 0.45),
    mid: mix(P('iron'), P('ash'), 0.5),
    horizon: mix(P('ash'), P('silver'), 0.35),
    under: mix(P('smoke'), P('mud'), 0.4),
    glow: mix(P('silver'), P('flame'), 0.2),
    sun: P('silver'),
    haze: 0.25,
    ambient: mix(P('iron'), P('silver'), 0.55),
    clouds: 0.95,
    cloudLit: mix(P('ash'), P('silver'), 0.4),
    cloudShade: mix(P('smoke'), P('night'), 0.4),
  }),
  overcast: look({
    zenith: mix(P('ash'), P('silver'), 0.5),
    mid: mix(P('silver'), P('ash'), 0.3),
    horizon: mix(P('silver'), P('linen'), 0.45),
    glow: lighten(P('silver'), 0.4),
    sun: lighten(P('silver'), 0.6),
    haze: 0.25,
    ambient: mix(P('silver'), [1, 1, 1], 0.4),
    clouds: 0.85,
    cloudLit: lighten(P('silver'), 0.3),
    cloudShade: mix(P('ash'), P('iron'), 0.3),
  }),
  fire: look({
    zenith: mix(P('night'), P('wine'), 0.55),
    mid: mix(P('wine'), P('ember'), 0.35),
    horizon: mix(P('ember'), P('fire'), 0.45),
    under: mix(P('wine'), P('smoke'), 0.5),
    glow: P('ember'),
    sun: P('fire'),
    haze: 0.9,
    ambient: mix(P('ember'), P('wine'), 0.4),
    stars: 0,
    clouds: 0.6,
    cloudLit: mix(P('ember'), P('fire'), 0.5),
    cloudShade: mix(P('smoke'), P('wine'), 0.4),
  }),
  eclipse: look({
    zenith: scale(P('night'), 0.6),
    mid: mix(P('night'), P('imperial-purple'), 0.35),
    horizon: mix(P('sky-dusk'), P('imperial-purple'), 0.5),
    under: scale(P('night'), 0.6),
    glow: lighten(P('silver'), 0.5),
    sun: scale(P('night'), 0.3),
    haze: 0.7,
    sunSize: 2.4,
    ambient: mix(P('imperial-purple'), P('night'), 0.4),
    stars: 0.55,
    clouds: 0.05,
    sunAt: { az: 0, el: 30 },
  }),
  gold: look({
    zenith: P('gold-dark'),
    mid: mix(P('gold'), P('gold-dark'), 0.35),
    horizon: lighten(P('gold'), 0.25),
    under: P('gold-dark'),
    glow: lighten(P('gold'), 0.6),
    sun: lighten(P('flame'), 0.6),
    haze: 0.5,
    ambient: mix(P('gold'), [1, 1, 1], 0.55),
    clouds: 0,
  }),
  interior: look({
    zenith: mix(P('black-glaze'), P('umber'), 0.4),
    mid: mix(P('umber'), P('black-glaze'), 0.3),
    horizon: mix(P('umber'), P('ochre'), 0.35),
    under: mix(P('umber'), P('black-glaze'), 0.5),
    glow: P('fire'),
    sun: P('fire'),
    haze: 0.3,
    ambient: mix(P('ochre'), P('umber'), 0.3),
    clouds: 0,
  }),
};

/** az/el in degrees to a unit direction: az 0 ahead (-z), 90 right (+x) */
export function dirOf(az: number, el: number): [number, number, number] {
  const a = (az * Math.PI) / 180;
  const e = (el * Math.PI) / 180;
  return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)];
}

/** the sky a scene asks for, with the sun, moon, stars and clouds it names */
export function skyOf(spec: SkySpec): SkyLook & { sunDir: [number, number, number] | null; moonDir: [number, number, number] | null; moonPhase: number } {
  const base = SKIES[spec.preset] ?? SKIES.noon;
  const tint = spec.tint ? pig(spec.tint) : null;
  const t = (c: RGB, k = 0.3): RGB => (tint ? mix(c, tint, k) : c);
  const sun = spec.sun ?? base.sunAt;
  const moon = spec.moon ?? base.moonAt;
  return {
    ...base,
    zenith: t(base.zenith, 0.25),
    mid: t(base.mid),
    horizon: t(base.horizon),
    glow: t(base.glow, 0.2),
    sunSize: spec.sun?.size ?? base.sunSize,
    stars: spec.stars ?? base.stars,
    clouds: spec.clouds ?? base.clouds,
    sunDir: sun ? dirOf(sun.az, sun.el) : null,
    moonDir: moon ? dirOf(moon.az, moon.el) : null,
    moonPhase: spec.moon?.phase ?? 1,
  };
}

export const SKY_FRAG = /* glsl */ `
${NOISE_GLSL}
uniform mat4 uInvViewProj;
uniform vec3 uZenith;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform vec3 uUnder;
uniform vec3 uSunCol;
uniform vec3 uGlow;
uniform vec3 uSunDir;
uniform float uHasSun;
uniform float uSunSize;
uniform float uHaze;
uniform vec3 uMoonDir;
uniform float uHasMoon;
uniform float uMoonPhase;
uniform float uStars;
uniform float uClouds;
uniform vec3 uCloudLit;
uniform vec3 uCloudShade;
uniform float uTime;
uniform float uFlat;
uniform vec3 uField;
uniform float uFlash;
varying vec2 vNdc;

float stars(vec3 rd) {
  vec3 p = rd * 180.0;
  vec3 c = floor(p);
  float h = hash13(c);
  if (h < 0.965) return 0.0;
  vec3 s = c + 0.5 + (vec3(hash13(c + 7.1), hash13(c + 3.3), hash13(c + 9.7)) - 0.5) * 0.6;
  float d = length(p - s);
  float tw = 0.75 + 0.25 * sin(uTime * (1.5 + h * 3.0) + h * 40.0);
  return smoothstep(0.32, 0.0, d) * (h - 0.965) / 0.035 * tw;
}

void main() {
  if (uFlat > 0.5) {
    // a vase's clay or a relief's marble: one field, a breath darker toward the top
    vec2 q = vNdc * 0.5 + 0.5;
    gl_FragColor = vec4(uField * (0.94 + 0.06 * (1.0 - q.y)), 1.0);
    return;
  }
  vec4 w = uInvViewProj * vec4(vNdc, 1.0, 1.0);
  vec3 rd = normalize(w.xyz / w.w - cameraPosition);
  float y = rd.y;
  vec3 col;
  if (y >= 0.0) {
    col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, y));
    col = mix(col, uZenith, smoothstep(0.12, 0.9, y));
  } else {
    col = mix(uHorizon, uUnder, smoothstep(0.0, -0.12, y));
  }
  // the sun: its disc, a tight glow and a wide one, and the horizon lit beneath it
  if (uHasSun > 0.5) {
    float d = dot(rd, uSunDir);
    float r = radians(uSunSize) * 0.5;
    float disc = smoothstep(cos(r), cos(r * 0.8), d);
    float g = max(d, 0.0);
    float g8 = g * g; g8 *= g8; g8 *= g8;
    float g64 = g8 * g8; g64 *= g64; g64 *= g64;
    vec2 hz = normalize(rd.xz + 1e-5);
    vec2 sz = normalize(uSunDir.xz + 1e-5);
    float band = max(dot(hz, sz), 0.0);
    band = band * band * band;
    float g16 = g8 * g8;
    col += uGlow * (g16 * 0.26 + g64 * 0.7) * uHaze;
    col += uGlow * band * (1.0 - smoothstep(-0.02, 0.14, y)) * uHaze * 0.4;
    // the sky itself stays short of white, so only the disc blooms
    col = min(col, vec3(0.94));
    col = mix(col, uSunCol, disc);
  }
  float st = 0.0;
  if (uStars > 0.0 && y > 0.0) st = stars(rd) * uStars * smoothstep(0.0, 0.25, y);
  // the moon, with its phase as a second disc that hides part of it
  if (uHasMoon > 0.5) {
    float d = dot(rd, uMoonDir);
    float r = radians(1.4) * 0.5;
    float disc = smoothstep(cos(r), cos(r * 0.85), d);
    vec3 side = normalize(cross(uMoonDir, vec3(0.0, 1.0, 0.0)) + 1e-5);
    vec3 shadowDir = normalize(uMoonDir + side * r * 2.0 * uMoonPhase);
    float hide = smoothstep(cos(r * 0.95), cos(r * 0.8), dot(rd, shadowDir)) * step(uMoonPhase, 0.99);
    float g = max(d, 0.0);
    float g8 = g * g; g8 *= g8; g8 *= g8; g8 *= g8; g8 *= g8;
    col += uGlow * g8 * 0.35;
    col = mix(col, uSunCol, disc * (1.0 - hide));
    st *= 1.0 - disc;
  }
  col += vec3(st);
  // a deck of cloud: fbm on a plane above, thinning toward the horizon, lit on the sun's side
  if (uClouds > 0.0 && y > 0.0) {
    vec2 p = rd.xz / (y + 0.08) * 0.9 + vec2(uTime * 0.008, uTime * 0.003);
    float n = fbm5(p * 1.3);
    float cov = smoothstep(1.0 - uClouds * 0.85, 1.25 - uClouds * 0.7, n);
    float sunSide = uHasSun > 0.5 ? max(dot(rd, uSunDir), 0.0) : 0.3;
    float thick = smoothstep(0.35, 0.95, n);
    vec3 cc = mix(uCloudLit, uCloudShade, thick * 0.8);
    cc += uGlow * sunSide * sunSide * 0.35 * (1.0 - thick);
    col = mix(col, cc, cov * smoothstep(0.0, 0.1, y) * 0.95);
  }
  col += vec3(uFlash);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const SKY_VERT = /* glsl */ `
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 0.99999, 1.0);
}
`;
