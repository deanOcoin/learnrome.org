import type { StyleDef } from '../types';
import { allRoles, makePaint, rgb } from '../paint';

/**
 * the carved looks: marble in relief, a struck coin, an inscription. each makes a height from the
 * frame (what is nearer stands further out, dark lines are cut in) and lights it from the upper
 * left, so the picture becomes a surface.
 */

// ---------------------------------------------------------------- relief

const RELIEF_FRAG = /* glsl */ `
// the carved surface's height: the frame's moulding, else the figures raised by nearness (far
// things carved shallow, as in a flattened relief) with their drawn lines cut in
float heightOf(vec2 uv) {
  vec2 c0 = centred(uv);
  float d = edgeDist(c0);
  float fw = 0.052;
  if (d < fw) {
    float step1 = 1.0 - smoothstep(fw - 0.012, fw - 0.002, d);
    float cut = 1.0 - smoothstep(0.002, 0.0045, abs(d - fw * 0.42));
    return 0.62 + step1 * 0.28 - cut * 0.28;
  }
  float near = nearAt(uv);
  float h = smoothstep(0.0, 0.18, near) * (0.38 + 0.62 * near);
  float l = luma(texture2D(tScene, uv).rgb);
  return h * 0.85 + (l - 0.82) * 0.42;
}

vec4 post(vec2 uv) {
  vec2 px = onePx();
  vec2 q = sq(uv);
  float s = max(0.7, shortSide() / 900.0);
  vec2 e = px * 3.2 * s;
  vec2 f = px * 1.2 * s;
  float h0 = heightOf(uv);
  float hl = heightOf(uv - vec2(e.x, 0.0));
  float hr = heightOf(uv + vec2(e.x, 0.0));
  float hd = heightOf(uv - vec2(0.0, e.y));
  float hu = heightOf(uv + vec2(0.0, e.y));
  float fl = heightOf(uv - vec2(f.x, 0.0));
  float fr = heightOf(uv + vec2(f.x, 0.0));
  float fd = heightOf(uv - vec2(0.0, f.y));
  float fu = heightOf(uv + vec2(0.0, f.y));
  vec2 grad = vec2(hr - hl, hu - hd) * 2.6 + vec2(fr - fl, fu - fd) * 2.2;
  vec3 n = normalize(vec3(-grad, 1.0));
  vec3 L = normalize(vec3(-0.62, 0.55, 0.56));
  float diff = max(dot(n, L), 0.0);
  float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 16.0);
  // a hollow gathers shadow and grime
  float cav = clamp((hl + hr + hd + hu) * 0.25 - h0, 0.0, 0.25);
  // marble: grey veins, warm and cool clouds, a crystalline glint
  float v = fbm(q * 1.8 + 4.0);
  float vein = 1.0 - smoothstep(0.0, 0.012, abs(fract(v * 3.2 + q.x * 0.22) - 0.5));
  float cloud = fbm3(q * 3.0 + 11.0);
  vec3 alb = mix(uMarble, uWarmM, smoothstep(0.35, 0.75, cloud));
  alb = mix(alb, uVein, vein * 0.16 * smoothstep(0.35, 0.65, fbm3(q * 1.3)));
  alb *= 0.97 + 0.05 * hash12(mod(floor(q * 700.0), 289.0));
  // grazed marble: the raised figures catch more light than the field behind them
  float raised = smoothstep(0.02, 0.55, h0);
  vec3 col = alb * (0.23 + 0.89 * diff + 0.17 * raised);
  col = mix(col, col * uDeep / max(uMarble, vec3(0.05)), clamp(cav * 4.6, 0.0, 0.9));
  col += vec3(0.06) * spec;
  // weathering: a faint grey bloom over the surface, heavier low down
  col = mix(col, col * 0.9, (1.0 - uv.y) * 0.18 * fbm3(q * 6.0));
  // the picture is what the moulding frames
  return vec4(col, step(0.052, edgeDist(centred(uv))));
}
`;

export const RELIEF: StyleDef = {
  id: 'relief',
  about: 'carved marble: every figure raised and lit from the left, far things carved shallow, a moulded border',
  paint: makePaint({
    mode: 'painted',
    roles: allRoles('marble', {
      hair: 'marble-mid',
      cloth: 'marble-warm',
      cloak: 'marble-mid',
      metal: 'marble-cool',
      gold: 'marble-warm',
      leather: 'marble-mid',
      wood: 'marble-mid',
      stone: 'marble-shadow',
      plant: 'marble-mid',
      water: 'marble-cool',
      fire: 'marble-light',
      dark: 'marble-deep',
      pale: 'marble-light',
      accent: 'marble-mid',
      beast: 'marble-mid',
      earth: 'marble-shadow',
    }),
    body: 'marble-deep',
    ink: 'marble-deep',
    incise: 'marble-deep',
    incision: 0,
    rim: 'marble-light',
    rimWidth: 0.9,
    shade: 'marble-deep',
    paper: 'marble',
    outline: 0.35,
  }),
  world: { sky: 'flat', field: 'marble', fog: false, ground: 'line' },
  post: {
    frag: RELIEF_FRAG,
    uniforms: { uMarble: rgb('marble'), uWarmM: rgb('marble-warm'), uVein: rgb('marble-vein'), uDeep: rgb('marble-deep') },
    grain: 0.02,
    vignette: 0.2,
  },
  words: 'carved',
  frame: 'border',
  into: 'wipe',
};

// ---------------------------------------------------------------- coin

const COIN_FRAG = /* glsl */ `
// an ancient flan is never quite round: its edge, at angle a, as a share of the radius
float flan(vec2 c0) {
  float a = atan(c0.y, c0.x);
  return 1.0 + 0.012 * sin(3.0 * a + 1.1) + 0.007 * sin(5.0 * a + 2.3) + 0.004 * sin(9.0 * a);
}

// the die's height: the raised rim, the ring of beads, the low field and the figures on it. the
// die landed a little off the flan's middle, as most did, so the beads run close to one edge
float coinHeight(vec2 uv, float R) {
  vec2 c0 = centred(uv);
  float r = length(c0);
  float edge = R * flan(c0);
  if (r > edge) return 0.0;
  vec2 d0 = c0 - vec2(0.007, -0.005);
  float rd = length(d0);
  float rim = smoothstep(edge - 0.03, edge - 0.022, r);
  float bd = beads(d0, R - 0.049, 84.0, 0.0072);
  float bead = sqrt(clamp(-bd / 0.0072, 0.0, 1.0));
  float field = 1.0 - smoothstep(R - 0.066, R - 0.06, rd);
  float near = nearAt(uv);
  float l = luma(texture2D(tScene, uv).rgb);
  float fig = smoothstep(0.0, 0.16, near) * (0.42 + 0.58 * near) + (l - 0.62) * 0.5;
  return 0.18 + rim * 0.62 + bead * 0.5 + field * max(fig, -0.1);
}

vec4 post(vec2 uv) {
  vec2 c0 = centred(uv);
  vec2 hs = halfSize();
  vec2 q = sq(uv);
  vec2 px = onePx();
  float R = min(0.47, min(hs.x, hs.y) * 0.94);
  float r = length(c0);
  float edgeR = R * flan(c0);
  // the case it lies in: dark velvet, and the coin's shadow on it
  float sh = length(c0 - vec2(0.012, -0.02)) - R * flan(c0 - vec2(0.012, -0.02));
  vec3 velvet = uVelvet * (0.85 + 0.3 * fbm3(q * 7.0));
  velvet = mix(velvet, uVelvetLight, (1.0 - smoothstep(0.0, 0.9, r)) * 0.35);
  velvet *= 0.45 + 0.55 * smoothstep(-0.01, 0.06, sh);
  // the struck surface, lit from the upper left
  float s = max(0.7, shortSide() / 900.0);
  vec2 e = px * 2.4 * s;
  float h0 = coinHeight(uv, R);
  float hl = coinHeight(uv - vec2(e.x, 0.0), R);
  float hr = coinHeight(uv + vec2(e.x, 0.0), R);
  float hd = coinHeight(uv - vec2(0.0, e.y), R);
  float hu = coinHeight(uv + vec2(0.0, e.y), R);
  vec3 n = normalize(vec3(-(hr - hl) * 3.4, -(hu - hd) * 3.4, 1.0));
  // the coin's edge rounds over toward the velvet
  float edge = smoothstep(edgeR - 0.012, edgeR, r);
  n = normalize(mix(n, normalize(vec3(c0 / max(r, 0.0001), 0.35)), edge * 0.8));
  vec3 L = normalize(vec3(-0.55, 0.6, 0.6));
  float diff = max(dot(n, L), 0.0);
  vec3 refl = reflect(-L, n);
  float spec = pow(max(refl.z, 0.0), 22.0);
  // a room's light in the metal: bright from above, dark below, as a coin under a lamp
  float env = 0.5 + 0.5 * n.y;
  // high points are worn bright and smooth; hollows keep their dirt
  float cav = clamp((hl + hr + hd + hu) * 0.25 - h0, 0.0, 0.2);
  float wear = smoothstep(0.55, 0.9, h0);
  vec3 metal = mix(uMetalDark, uMetal, smoothstep(0.08, 1.0, diff * 0.82 + env * 0.35));
  metal = mix(metal, uMetalLight, smoothstep(0.75, 1.0, diff) * 0.6 + wear * 0.4);
  metal += uMetalLight * spec * (0.55 + 0.6 * wear);
  // the field's fine scratches and the bag's wear
  float scratch = vnoise(vec2(q.x * 60.0 + q.y * 500.0, q.y * 60.0 - q.x * 20.0));
  metal *= 0.97 + 0.04 * scratch;
  metal = mix(metal, metal * uPatina / max(uMetal, vec3(0.05)), clamp(cav * 4.1, 0.0, 0.72));
  metal *= 0.9 + 0.1 * fbm3(q * 12.0);
  float inside = 1.0 - smoothstep(edgeR - 0.0015, edgeR + 0.0015, r);
  vec3 col = mix(velvet, metal, inside);
  return vec4(col, 1.0);
}
`;

export const COIN: StyleDef = {
  id: 'coin',
  about: 'a struck gold coin: everything embossed in one metal, worn bright on its high points, in a beaded round field on dark velvet',
  paint: makePaint({
    mode: 'painted',
    roles: allRoles('die-high', {
      hair: 'die-mid',
      cloth2: 'die-mid',
      cloak: 'die-mid',
      leather: 'die-mid',
      wood: 'die-mid',
      stone: 'die-low',
      plant: 'die-mid',
      water: 'die-low',
      dark: 'die-low',
      accent: 'die-mid',
      beast: 'die-mid',
      rope: 'die-mid',
      earth: 'die-low',
    }),
    body: 'die-low',
    ink: 'die-low',
    incise: 'die-low',
    incision: 0,
    rim: 'die-high',
    rimWidth: 0.7,
    shade: 'die-low',
    paper: 'die-field',
    outline: 0.4,
  }),
  world: { sky: 'flat', field: 'die-field', fog: false, ground: 'line' },
  post: {
    frag: COIN_FRAG,
    uniforms: {
      uMetal: rgb('gold'),
      uMetalLight: rgb('gold-light'),
      uMetalDark: rgb('gold-dark'),
      uPatina: rgb('bronze-dark'),
      uVelvet: rgb('velvet'),
      uVelvetLight: rgb('velvet-light'),
    },
    grain: 0.02,
    vignette: 0.25,
  },
  words: 'carved',
  frame: 'roundel',
  into: 'turn',
};

// ---------------------------------------------------------------- stone

const STONE_FRAG = /* glsl */ `
// the tablet's outline, a tabula ansata: a panel with a dovetail handle at each side
float tablet(vec2 c0, vec2 hs) {
  // slimmer on an upright screen, where the full tablet took over a quarter of the width (frame.ts)
  float n = clamp((hs.y / hs.x - 1.0) / 0.8, 0.0, 1.0);
  float ear = mix(min(0.065, hs.x * 0.1), 0.032, n);
  vec2 b = vec2(hs.x - mix(0.05, 0.026, n) - ear, hs.y - 0.055);
  float d = sdBox(c0, b, 0.006);
  // each handle: a triangle from a point on the panel's side to a broad end further out
  vec2 p = vec2(abs(c0.x) - b.x, c0.y);
  float eh = min(0.11, b.y * 0.32);
  float tri = max(-p.x, p.x - ear);
  float slope = eh / ear;
  tri = max(tri, abs(p.y) - (0.012 + p.x * slope));
  return min(d, tri);
}

// how deep the chisel went: the figures sunk into the face, their drawn lines cut deeper
float cutDepth(vec2 uv) {
  vec3 c = texture2D(tScene, uv).rgb;
  float fig = smoothstep(0.03, 0.2, nearAt(uv));
  float diff = smoothstep(0.05, 0.14, length(c - uLime));
  float m = max(fig, diff);
  float lines = 1.0 - smoothstep(0.25, 0.5, luma(c));
  return m * 0.55 + lines * 0.6;
}

float stoneHeight(vec2 uv, vec2 hs) {
  vec2 c0 = centred(uv);
  float t = tablet(c0, hs);
  // outside the tablet the block is rough and lower; the tablet's rim is a raised moulding
  if (t > 0.0) return -0.2 + 0.1 * fbm3(sq(uv) * 14.0);
  float rimIn = smoothstep(-0.022, -0.014, t);
  float groove = 1.0 - smoothstep(0.002, 0.005, abs(t + 0.03));
  if (t > -0.036) return 0.25 * rimIn - groove * 0.22;
  return -cutDepth(uv) * 0.75;
}

vec4 post(vec2 uv) {
  vec2 c0 = centred(uv);
  vec2 hs = halfSize();
  vec2 q = sq(uv);
  vec2 px = onePx();
  float s = max(0.7, shortSide() / 900.0);
  vec2 e = px * 1.8 * s;
  float h0 = stoneHeight(uv, hs);
  float hl = stoneHeight(uv - vec2(e.x, 0.0), hs);
  float hr = stoneHeight(uv + vec2(e.x, 0.0), hs);
  float hd = stoneHeight(uv - vec2(0.0, e.y), hs);
  float hu = stoneHeight(uv + vec2(0.0, e.y), hs);
  vec3 n = normalize(vec3(-(hr - hl) * 4.0, -(hu - hd) * 4.0, 1.0));
  vec3 L = normalize(vec3(-0.6, 0.62, 0.5));
  float diff = max(dot(n, L), 0.0);
  // limestone: pale and warm, stained by rain, pitted, a little lichen
  float stain = fbm(vec2(q.x * 4.0, q.y * 1.2) + 3.0);
  vec3 alb = mix(uLimeLight, uLime, smoothstep(0.3, 0.7, fbm3(q * 3.5)));
  alb = mix(alb, uStain, smoothstep(0.55, 0.85, stain) * 0.35);
  float lich = smoothstep(0.68, 0.8, fbm3(q * 5.0 + 20.0)) * (1.0 - smoothstep(0.0, 0.25, edgeDist(c0)));
  alb = mix(alb, uLichen, lich * 0.6);
  float pit = smoothstep(0.84, 0.9, vnoise(q * 130.0)) * smoothstep(0.62, 0.7, vnoise(q * 11.0 + 2.0));
  alb *= 1.0 - pit * 0.22;
  alb *= 0.95 + 0.1 * vnoise(q * 260.0);
  // in the cuts: shadow and old dirt, and a trace of the red the letters were once painted with
  float cut = clamp(-h0, 0.0, 1.0);
  float lines = smoothstep(0.55, 0.85, cut);
  alb = mix(alb, alb * uGroove / max(uLime, vec3(0.05)), smoothstep(0.1, 0.6, cut) * 0.35);
  alb = mix(alb, uRubric, lines * 0.32 * smoothstep(0.35, 0.65, fbm3(q * 9.0 + 5.0)));
  vec3 col = alb * (0.55 + 0.6 * diff);
  float t = tablet(c0, hs);
  col *= t > 0.0 ? 0.82 : 1.0;
  return vec4(col, 1.0);
}
`;

export const STONE: StyleDef = {
  id: 'stone',
  about: 'an inscription: figures and lines cut into weathered limestone, a trace of red paint in the cuts, a tablet with dovetail handles',
  paint: makePaint({
    mode: 'flat',
    roles: allRoles('limestone-dark', { dark: 'groove-shadow', fire: 'limestone-light', pale: 'stone-stain' }),
    body: 'groove-shadow',
    ink: 'groove-shadow',
    incise: 'groove-shadow',
    incision: 0,
    rim: '',
    rimWidth: 0,
    shade: '',
    paper: 'limestone',
    outline: 0.6,
  }),
  world: { sky: 'flat', field: 'limestone', fog: false, ground: 'none' },
  post: {
    frag: STONE_FRAG,
    uniforms: {
      uLime: rgb('limestone'),
      uLimeLight: rgb('limestone-light'),
      uStain: rgb('stone-stain'),
      uLichen: rgb('lichen'),
      uGroove: rgb('groove-shadow'),
      uRubric: rgb('cinnabar'),
    },
    grain: 0.02,
    vignette: 0.22,
  },
  words: 'carved',
  frame: 'border',
  into: 'fade',
};
