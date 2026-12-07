import type { GroundSpec } from '../script';
import { mix, pig, type RGB } from './colour';
import { FOG_GLSL, NOISE_GLSL } from './glsl';

/**
 * the ground: one large plane drawn by a shader per kind, so it costs no texture and never
 * shows a repeat. its pattern is fixed to the world, so the camera travels over it.
 */
export interface GroundLook {
  readonly a: RGB;
  readonly b: RGB;
  readonly c: RGB;
  /** the pattern: 0 patches, 1 ripples (sand), 2 veins (marble), 3 tiles (a floor), 4 water, 5 cracks (stone) */
  readonly pattern: number;
  /** metres across one patch */
  readonly scale: number;
}

const P = pig;

export const GROUNDS: Readonly<Record<Exclude<GroundSpec['kind'], 'none'>, GroundLook>> = {
  grass: { a: P('grass'), b: P('olive'), c: mix(P('grass'), P('dry-grass'), 0.5), pattern: 0, scale: 9 },
  dry: { a: P('dry-grass'), b: mix(P('sand'), P('dry-grass'), 0.5), c: P('earth'), pattern: 0, scale: 11 },
  sand: { a: P('sand'), b: P('dune'), c: mix(P('sand'), P('linen'), 0.4), pattern: 1, scale: 6 },
  snow: { a: P('snow'), b: mix(P('snow'), P('silver'), 0.6), c: mix(P('snow'), P('sky'), 0.25), pattern: 0, scale: 14 },
  mud: { a: P('mud'), b: P('earth'), c: mix(P('mud'), P('umber'), 0.5), pattern: 0, scale: 5 },
  stone: { a: P('stone'), b: mix(P('stone'), P('ash'), 0.6), c: P('limestone'), pattern: 5, scale: 3 },
  marble: { a: P('marble'), b: P('marble-shadow'), c: mix(P('marble'), P('limestone'), 0.5), pattern: 2, scale: 4 },
  floor: { a: P('limestone'), b: mix(P('umber'), P('sienna'), 0.5), c: P('marble'), pattern: 3, scale: 1.2 },
  water: { a: P('sea'), b: P('sea-dark'), c: mix(P('sea'), P('silver'), 0.3), pattern: 4, scale: 5 },
};

export const GROUND_VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const GROUND_FRAG = /* glsl */ `
${NOISE_GLSL}
${FOG_GLSL}
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform float uPattern;
uniform float uScale;
uniform vec3 uTint;
uniform float uTintK;
uniform vec3 uAmbient;
uniform float uDark;
uniform vec3 uDarkCol;
uniform vec4 uRiver;   // at, width, along z (1) or x (0), on (1)
uniform vec3 uRiverCol;
uniform float uRiverWobble; // how far the banks wander, a share of the width
uniform vec3 uSky;
uniform float uTime;
uniform float uLine;   // a painted ground line instead of a ground (pottery)
uniform vec3 uLineCol;
uniform float uLineZ;
uniform float uSheen;
uniform vec3 uGlint;
varying vec3 vWorld;

vec3 water(vec2 p, vec3 base, vec3 deep, float d) {
  float r = vnoise(p * 1.7 + vec2(uTime * 0.25, uTime * 0.1)) * 0.6 + vnoise(p * 4.1 - vec2(uTime * 0.4, 0.0)) * 0.4;
  vec3 v = normalize(vWorld - cameraPosition);
  // more sky the flatter you look across it
  float fres = pow(1.0 - abs(v.y), 4.0);
  vec3 c = mix(deep, base, r);
  c = mix(c, uSky, clamp(fres * 0.85, 0.0, 0.85));
  // the sun's (or the moon's) road across the water, broken by the ripples
  vec3 rv = reflect(v, vec3(0.0, 1.0, 0.0));
  float sp = max(dot(rv, uSunDir), 0.0);
  float road = pow(sp, 60.0) * 0.6 + pow(sp, 400.0) * 2.0;
  float spark = smoothstep(0.55, 0.85, vnoise(p * 6.0 + vec2(uTime * 0.7, -uTime * 0.4)));
  c += uGlint * road * (0.25 + spark * 1.5);
  return c;
}

void main() {
  vec2 p = vWorld.xz;
  float d = length(vWorld - cameraPosition);
  // the pattern fades with distance so it never shimmers
  float detail = 1.0 - smoothstep(25.0, 260.0, d);
  vec3 col;
  if (uLine > 0.5) {
    // pottery: the field, and the painted line the figures stand on
    col = uA;
    float w = max(0.04, d * 0.004);
    float on = 1.0 - smoothstep(w * 0.6, w, abs(vWorld.z - uLineZ));
    col = mix(col, uLineCol, on);
    gl_FragColor = vec4(col, 1.0);
    return;
  }
  vec2 q = p / uScale;
  float n = fbm3(q);
  float m = vnoise(q * 0.23 + 3.7);
  if (uPattern < 0.5) {
    col = mix(uA, uB, smoothstep(0.35, 0.75, n));
    col = mix(col, uC, smoothstep(0.55, 0.85, m) * 0.6);
    col *= 0.92 + 0.16 * mix(0.5, vnoise(q * 9.0), detail);
  } else if (uPattern < 1.5) {
    float rip = sin((p.x + n * 3.0) * 2.4 + p.y * 0.6);
    col = mix(uA, uB, smoothstep(0.3, 0.8, m));
    col = mix(col, uC, (rip * 0.5 + 0.5) * 0.35 * detail);
  } else if (uPattern < 2.5) {
    float v = abs(sin((p.x * 0.8 + p.y * 0.3) + fbm3(q * 1.5) * 6.0));
    col = mix(uA, uC, n * 0.5);
    col = mix(uB, col, smoothstep(0.0, 0.12, v) * 0.6 + 0.4);
  } else if (uPattern < 3.5) {
    vec2 cell = floor(p / uScale);
    vec2 f = fract(p / uScale);
    float checker = mod(cell.x + cell.y, 2.0);
    col = mix(uA, uC, checker * 0.5);
    float edge = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
    col = mix(uB, col, mix(1.0, smoothstep(0.0, 0.04, edge), detail));
    col *= 0.94 + 0.12 * n;
  } else if (uPattern < 4.5) {
    col = water(p / uScale, uA, uB, d);
  } else {
    col = mix(uA, uB, smoothstep(0.3, 0.8, n));
    float cr = abs(vnoise(q * 2.3) - 0.5);
    col = mix(col * 0.72, col, mix(1.0, smoothstep(0.0, 0.03, cr), detail));
    col = mix(col, uC, smoothstep(0.6, 0.9, m) * 0.4);
  }
  if (uRiver.w > 0.5) {
    float x = uRiver.z > 0.5 ? vWorld.z : vWorld.x;
    float along = uRiver.z > 0.5 ? vWorld.x : vWorld.z;
    float hw = uRiver.y * 0.5;
    float wob = (vnoise(vec2(along * 0.05, 1.0)) - 0.5) * uRiver.y * uRiverWobble;
    float dx = abs(x - uRiver.x - wob);
    float bank = 1.0 - smoothstep(hw, hw + max(0.6, uRiver.y * 0.12), dx);
    col = mix(col, mix(col, uDarkCol, 0.35) * 0.8, bank);
    float inRiver = 1.0 - smoothstep(hw - 0.3, hw, dx);
    vec2 flow = uRiver.z > 0.5 ? vec2(along - uTime * 1.2, x) : vec2(x, along - uTime * 1.2);
    col = mix(col, water(flow / 3.0, uRiverCol, uRiverCol * 0.55, d), inRiver);
  }
  col = mix(col, uTint, uTintK);
  col *= uAmbient;
  // silhouette looks: the near ground is a dark mass, and distance (the fog) lifts it
  col = mix(col, uDarkCol, uDark);
  // looking across it, the ground takes the sky's colour, as a field does at dusk
  vec3 vv = normalize(vWorld - cameraPosition);
  float graze = 1.0 - abs(vv.y);
  graze *= graze; graze *= graze; graze *= graze;
  col += uSky * graze * uSheen;
  gl_FragColor = fogged(vec4(col, 1.0), vWorld);
}
`;
