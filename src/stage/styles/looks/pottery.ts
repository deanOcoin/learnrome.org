import type { StyleDef } from '../types';
import { allRoles, makePaint, rgb } from '../paint';

/**
 * attic pottery. the frieze runs round a pot: the picture curves away at both sides, the glaze
 * shines where it faces the window, and a meander band runs above and below it.
 */

// the parts both looks share: the pot's curve, its shine, the bands
const POT_GLSL = /* glsl */ `
// the pot's surface: the frieze wraps round a cylinder, so its sides are foreshortened, and its
// bands curve as rings do seen from a little above. everything on the pot is read through this
vec2 potUv(vec2 uv) {
  float x = uv.x * 2.0 - 1.0;
  float s = 0.86;
  float u = asin(clamp(x * s, -1.0, 1.0)) / asin(s);
  float sag = 0.028 * (1.0 - sqrt(max(0.0, 1.0 - x * x * s * s)));
  return vec2(u * 0.5 + 0.5, uv.y + sag);
}

// a meander band: y from 0 to h across it (short units), x along it. 1 where the glaze is
float bandGlaze(float x, float y, float h, float lineTop, float lineBot) {
  if (y < lineBot || y > h - lineTop) return 1.0;
  float unit = (h - lineTop - lineBot) / 3.5;
  vec2 kp = vec2(x / unit, (y - lineBot) / unit - 0.75);
  float d = meander(kp) * unit;
  float w = 0.22 * unit;
  float aa = 1.0 / min(uRes.x, uRes.y);
  return 1.0 - smoothstep(w - aa, w + aa, d);
}

// where the bands are: x the glaze in them, y 1 inside a band or its margin (no picture there)
vec2 potBands(vec2 c0, vec2 hs) {
  float m0 = 0.028;
  float bh = 0.066;
  float ty = hs.y - c0.y;
  float by = c0.y + hs.y;
  // the key's turns are counted from the middle of the pot, so the frieze is the same both sides
  float x = c0.x;
  if (ty < m0 || by < m0) return vec2(1.0, 1.0);
  if (ty < m0 + bh) return vec2(bandGlaze(x, m0 + bh - ty, bh, 0.008, 0.008), 1.0);
  if (by < m0 + bh) return vec2(bandGlaze(x, by - m0, bh, 0.014, 0.008), 1.0);
  return vec2(0.0, 0.0);
}

// the pot's curve across the width: darker toward the sides, a broad light on the left
float potShade(vec2 uv) {
  float x = uv.x * 2.0 - 1.0;
  float d = (uv.x - 0.31) / 0.16;
  return (1.0 - 0.34 * x * x) * (0.9 + 0.2 * exp(-d * d));
}

// the window's reflection in the glaze: a narrow streak and a broad sheen, a little broken
float potShine(vec2 uv, vec2 q) {
  float n = 0.35 + 0.65 * vnoise(vec2(3.0, q.y * 2.2));
  float bend = 0.008 * sin(q.y * 2.6);
  float d1 = (uv.x - 0.27 - bend) / 0.016;
  float d2 = (uv.x - 0.3) / 0.08;
  float d3 = (uv.x - 0.79 + bend) / 0.025;
  return exp(-d1 * d1) * n * 0.75 + exp(-d2 * d2) * 0.2 + exp(-d3 * d3) * 0.1 * n;
}
`;

// ---------------------------------------------------------------- black-figure

const VASE_BLACK_FRAG = /* glsl */ `
${POT_GLSL}
vec4 post(vec2 uv) {
  // the screen's point, and the point of the frieze that the pot's curve brings to it
  vec2 screen = uv;
  uv = potUv(screen);
  vec2 c0 = centred(uv);
  vec2 hs = halfSize();
  vec2 q = sq(uv);
  vec3 sc = texture2D(tScene, uv).rgb;
  float dp = depthAt(uv);
  float l = luma(sc);
  float glaze = 1.0 - smoothstep(0.13, 0.3, l);
  // far things in thinned glaze, a brown wash, as painters did for what mattered less
  float thin = smoothstep(0.55, 0.85, dp) * glaze;
  // the potter's clay: a little uneven, a fleck of grit here and there
  float mott = fbm3(q * 4.0 + 1.3);
  float speck = smoothstep(0.86, 0.9, vnoise(q * 160.0)) * step(0.6, vnoise(q * 23.0));
  vec3 clay = sc * (0.9 + 0.17 * mott) * (1.0 - speck * 0.18);
  // the glaze: black with the faint warmth of iron in it
  vec3 g = uGlaze * (0.9 + 0.18 * vnoise(q * 26.0));
  g = mix(g, uDilute * (0.75 + 0.4 * mott), thin * 0.75);
  vec3 col = mix(clay, g, glaze);
  // the bands round the pot
  vec2 b = potBands(c0, hs);
  vec3 bandClay = uClay * (0.9 + 0.17 * mott);
  col = mix(col, mix(bandClay, uGlaze * (0.82 + 0.32 * vnoise(q * 26.0)), b.x), b.y);
  float glazeAll = mix(glaze, b.x, b.y);
  // above and below the frieze the pot is glazed whole
  col = mix(col, uGlaze * (0.9 + 0.18 * vnoise(q * 26.0)), step(1.0, uv.y) + step(uv.y, 0.0));
  // the pot's curve and its shine, which stay where the window is: strong on the glaze, a
  // burnished hint on the clay
  col *= potShade(screen);
  col += uSheen * potShine(screen, sq(screen)) * mix(0.03, 1.0, glazeAll);
  return vec4(col, 1.0);
}
`;

export const VASE_BLACK: StyleDef = {
  id: 'vase-black',
  about: 'black-figure pottery: figures in black glaze with lines scratched through to the clay, on a curving terracotta frieze between meander bands',
  paint: makePaint({
    mode: 'silhouette',
    roles: allRoles('black-glaze', { fire: 'added-red', pale: 'added-white', accent: 'added-red' }),
    body: 'black-glaze',
    ink: 'black-glaze',
    incise: 'attic-clay-light',
    incision: 0.95,
    rim: '',
    rimWidth: 0,
    shade: 'black-glaze',
    paper: 'attic-clay',
    outline: 0,
  }),
  // what the viewer holds: black glaze still, but every line of it incised to the clay and the
  // harness and sleeves in added red, as the painters marked a bridle, so the reins, the mane's
  // locks and the fingers read on a figure as big as the picture
  held: makePaint({
    mode: 'flat',
    roles: allRoles('black-glaze', { fire: 'added-red', pale: 'added-white', accent: 'added-red', leather: 'added-red', rope: 'added-red', cloth2: 'added-red', gold: 'added-white' }),
    body: 'black-glaze',
    ink: 'attic-clay-light',
    incise: 'attic-clay-light',
    incision: 0,
    rim: '',
    rimWidth: 0,
    shade: 'black-glaze',
    paper: 'attic-clay',
    outline: 0,
  }),
  world: { sky: 'flat', field: 'attic-clay', fog: false, ground: 'line' },
  post: {
    frag: VASE_BLACK_FRAG,
    uniforms: { uClay: rgb('attic-clay'), uGlaze: rgb('black-glaze'), uSheen: rgb('glaze-sheen'), uDilute: rgb('dilute-glaze') },
    grain: 0.025,
    vignette: 0.18,
  },
  words: 'serif',
  frame: 'meander',
  into: 'turn',
};

// ---------------------------------------------------------------- red-figure

const VASE_RED_FRAG = /* glsl */ `
${POT_GLSL}
float clayAt(vec2 uv) { return smoothstep(0.11, 0.2, luma(texture2D(tScene, uv).rgb)); }

vec4 post(vec2 uv) {
  // the screen's point, and the point of the frieze that the pot's curve brings to it
  vec2 screen = uv;
  uv = potUv(screen);
  vec2 c0 = centred(uv);
  vec2 hs = halfSize();
  vec2 q = sq(uv);
  vec2 px = onePx();
  vec3 sc = texture2D(tScene, uv).rgb;
  float dp = depthAt(uv);
  float clayM = smoothstep(0.11, 0.2, luma(sc));
  float mott = fbm3(q * 4.0 + 1.3);
  // the reserved figures keep the clay, with its unevenness; far ones under a thin wash
  vec3 clay = sc * (0.9 + 0.16 * mott);
  float far = smoothstep(0.6, 0.88, dp) * clayM;
  clay = mix(clay, uDilute * (0.8 + 0.3 * mott), far * 0.55);
  // the relief line: a thin black line inside a figure stands proud of it and catches light
  float s = 1.8 * max(1.0, shortSide() / 900.0);
  float lr = clayAt(uv - vec2(px.x * s, 0.0)) * clayAt(uv + vec2(px.x * s, 0.0));
  float ud = clayAt(uv - vec2(0.0, px.y * s)) * clayAt(uv + vec2(0.0, px.y * s));
  float relief = max(lr, ud) * (1.0 - clayM);
  vec3 g = uGlaze * (0.9 + 0.18 * vnoise(q * 26.0));
  g += uSheen * relief * 0.35;
  vec3 col = mix(g, clay, clayM);
  // the bands round the pot, reserved, with the key in glaze
  vec2 b = potBands(c0, hs);
  vec3 bandClay = uClay * (0.9 + 0.17 * mott);
  col = mix(col, mix(bandClay, uGlaze * (0.8 + 0.34 * vnoise(q * 26.0)), b.x), b.y);
  float glazeAll = mix(1.0 - clayM, b.x, b.y);
  col = mix(col, uGlaze * (0.9 + 0.18 * vnoise(q * 26.0)), step(1.0, uv.y) + step(uv.y, 0.0));
  col *= potShade(screen);
  col += uSheen * potShine(screen, sq(screen)) * mix(0.03, 1.1, glazeAll);
  return vec4(col, 1.0);
}
`;

export const VASE_RED: StyleDef = {
  id: 'vase-red',
  about: 'red-figure pottery: figures left in the clay with black relief lines, on a shining black glaze between meander bands',
  paint: makePaint({
    mode: 'flat',
    roles: allRoles('attic-clay', {
      hair: 'dilute-glaze',
      cloth2: 'attic-clay-light',
      cloak: 'clay-wash',
      metal: 'dilute-glaze',
      gold: 'attic-clay-light',
      leather: 'clay-wash',
      wood: 'clay-wash',
      marble: 'attic-clay-light',
      plant: 'dilute-glaze',
      fire: 'added-white',
      dark: 'black-glaze',
      pale: 'added-white',
      accent: 'added-red',
      beast2: 'clay-wash',
      sail: 'attic-clay-light',
      rope: 'dilute-glaze',
      earth: 'clay-wash',
    }),
    body: 'black-glaze',
    ink: 'black-glaze',
    incise: 'attic-clay',
    incision: 0,
    rim: '',
    rimWidth: 0,
    shade: '',
    paper: 'attic-clay',
    outline: 0.45,
  }),
  world: { sky: 'flat', field: 'black-glaze', fog: false, ground: 'line' },
  post: {
    frag: VASE_RED_FRAG,
    uniforms: { uClay: rgb('attic-clay'), uGlaze: rgb('black-glaze'), uSheen: rgb('glaze-sheen'), uDilute: rgb('dilute-glaze') },
    grain: 0.025,
    vignette: 0.15,
  },
  words: 'serif',
  frame: 'meander',
  into: 'turn',
};
