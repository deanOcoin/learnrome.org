import type { StyleDef } from '../types';
import { allRoles, makePaint, NATURAL, rgb, withRoles } from '../paint';

// what the viewer holds in a film at dusk: close to the lens and lit by the low sun or a fire, so
// not black: deep browns that keep the mane from the neck, the reins from the mane and the hands
// from the reins, a warm lit edge on the sunward side and a dark one away from it. the scene's own
// light falls on it too (build.ts), so at night it goes blue and dim with everything else
const CINEMA_HELD = makePaint({
  mode: 'painted',
  roles: withRoles(allRoles('umber'), {
    skin: 'skin-dark',
    hair: 'hair',
    cloth: 'umber',
    cloth2: 'mud',
    cloak: 'wine',
    metal: 'iron',
    gold: 'gold-dark',
    leather: 'leather',
    wood: 'bronze-dark',
    stone: 'ash',
    marble: 'marble-deep',
    plant: 'cypress',
    water: 'sea-dark',
    fire: 'flame',
    dark: 'horse-black',
    pale: 'horse-light',
    accent: 'wine',
    beast: 'horse',
    beast2: 'horse-black',
    sail: 'wool',
    rope: 'leather',
    earth: 'mud',
  }),
  body: 'silhouette',
  ink: 'silhouette',
  incise: 'umber',
  incision: 0,
  rim: 'rim-light',
  rimWidth: 1.5,
  shade: 'silhouette',
  paper: 'parchment',
  outline: 0,
});

/**
 * the lit looks: a film, a stage, a shadow play. each is light falling on something: the low
 * sun on silhouettes, footlights on painted flats, a lamp behind a cloth.
 */

// ---------------------------------------------------------------- cinema

const CINEMA_FRAG = /* glsl */ `
vec4 post(vec2 uv) {
  // the lens: a breath of colour fringing toward the corners
  vec2 off = (uv - 0.5) * length(uv - 0.5) * 0.007;
  vec3 c = vec3(texture2D(tScene, uv + off).r, texture2D(tScene, uv).g, texture2D(tScene, uv - off).b);
  // focused on the people: what stands far back goes a little soft, as through a long lens
  float far = smoothstep(0.5, 0.9, depthAt(uv));
  if (far > 0.01) {
    vec3 soft = vec3(0.0);
    float rad = 2.6 * max(1.0, shortSide() / 900.0) * far;
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float a = fi * 2.39996 + 0.7;
      vec2 o = vec2(cos(a), sin(a)) * sqrt((fi + 0.5) / 8.0) * rad / uRes;
      soft += texture2D(tScene, uv + o).rgb;
    }
    c = mix(c, soft / 8.0, far * 0.85);
  }
  // halation: film's warm bleed round strong light (the low sun, a fire)
  vec3 h = vec3(0.0);
  vec2 r = vec2(1.0 / uAspect, 1.0) * 0.0045;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.7854 + 0.4;
    float k = 1.0 + mod(float(i), 2.0) * 1.3;
    vec3 s = texture2D(tScene, uv + vec2(cos(a), sin(a)) * r * k).rgb;
    h += max(s - 0.72, 0.0);
  }
  c += h * uHalo * 0.22;
  // an anamorphic lens draws a level streak through the brightest light. twice the taps at half
  // the step, each nudged by a hash that changes with the film's frame: fixed steps printed a
  // thin bright shape (the cross in the sky, a lit column's edge) as a row of copies
  vec3 st = vec3(0.0);
  float fr = floor(uTime * 24.0);
  for (int i = 0; i < 16; i++) {
    float k = (float(i) - 7.5) * 0.014 + (hash12(uv * uRes + vec2(float(i) * 7.0, fr)) - 0.5) * 0.014;
    st += max(texture2D(tScene, uv + vec2(k / uAspect, 0.0)).rgb - 0.85, 0.0) * (1.0 - abs(k) * 7.0);
  }
  c += st * uWarm * 0.175;
  float l = luma(c);
  // the grade: shadows lean cool, highlights warm, the middle keeps its colour
  vec3 cool = uCool - vec3(luma(uCool));
  vec3 warm = uWarm - vec3(luma(uWarm));
  c += cool * (1.0 - smoothstep(0.0, 0.5, l)) * 0.8;
  c += warm * smoothstep(0.35, 1.0, l) * 0.6;
  c = clamp(c, 0.0, 1.0);
  // a gentle s-curve: deeper blacks, highlights that roll off instead of clipping
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.4);
  // film keeps less colour in the deep shadows
  float l2 = luma(c);
  c = mix(vec3(l2), c, 0.72 + 0.28 * smoothstep(0.04, 0.4, l2));
  // the projector's breath: the exposure moves by a hair from frame to frame
  c *= 1.0 + (hash12(vec2(mod(floor(uTime * 24.0), 241.0), 7.0)) - 0.5) * 0.014;
  // the bars of a wide film on a wide screen; a tall screen keeps all its picture
  float bar = 0.0;
  if (uAspect > 1.2) {
    float vis = min(1.0, uAspect / 2.2);
    float e = (1.0 - vis) * 0.5;
    float m = min(uv.y, 1.0 - uv.y);
    bar = 1.0 - smoothstep(e - 0.6 / uRes.y, e + 0.6 / uRes.y, m);
    c = mix(c, uBar, bar);
  }
  // the picture is what the bars leave (the glow stays off them)
  return vec4(c, 1.0 - bar);
}
`;

export const CINEMA: StyleDef = {
  id: 'cinema',
  about: 'a film at dusk: silhouettes with the low sun on their edges, a warm and cool grade, grain, wide bars',
  paint: makePaint({
    mode: 'silhouette',
    // one dark for every part; only fire keeps its light (should the pen ever let a silhouette
    // show a role's own colour, as black-figure's added white, cinema stays dark)
    roles: allRoles('silhouette', { fire: 'flame' }),
    body: 'silhouette',
    ink: 'ink',
    incise: 'umber',
    incision: 0.14,
    rim: 'rim-light',
    rimWidth: 0.9,
    shade: 'silhouette',
    paper: 'parchment',
    outline: 0,
  }),
  held: CINEMA_HELD,
  world: { sky: 'natural', fog: true, ground: 'natural' },
  post: {
    frag: CINEMA_FRAG,
    uniforms: { uCool: rgb('grade-shadow'), uWarm: rgb('grade-highlight'), uHalo: rgb('ember'), uBar: rgb('letterbox') },
    grain: 0.075,
    vignette: 0.42,
    bloom: 0.35,
  },
  words: 'plain',
  frame: 'letterbox',
  into: 'dip',
};

// ---------------------------------------------------------------- theatre

const THEATRE_FRAG = /* glsl */ `
// the curtain's cloth: folds that hang straight and gather at the tie
vec3 curtainCloth(float u, float y, float lit) {
  float folds = 0.5 + 0.5 * sin(u * 23.0 + sin(y * 3.0 + u * 4.0) * 0.8);
  float deep = 0.5 + 0.5 * sin(u * 9.0 + 1.3);
  float f = folds * 0.7 + deep * 0.3;
  vec3 c = mix(uCurtainDark, uCurtain, smoothstep(0.1, 0.75, f));
  c = mix(c, uCurtainLight, smoothstep(0.78, 1.0, f) * 0.7);
  return c * (0.55 + 0.6 * lit);
}

vec4 post(vec2 uv) {
  vec2 c0 = centred(uv);
  vec2 hs = halfSize();
  vec2 q = sq(uv);
  vec3 c = texture2D(tScene, uv).rgb;
  float dp = depthAt(uv);
  // painted canvas: the weave under the paint, the brush's strokes across it
  float brush = vnoise(vec2(q.x * 5.0, q.y * 60.0)) * 0.6 + vnoise(vec2(q.x * 45.0, q.y * 2.5)) * 0.4;
  c *= 0.93 + 0.1 * brush;
  c *= weave(q, 240.0);
  // the backdrop hangs back in the half dark; the players stand in the light
  float back = smoothstep(0.5, 0.98, dp);
  c *= mix(1.0, 0.68, back);
  // footlights from the stage's lip, warm and strongest low; a soft spot on the middle
  float foot = exp(-uv.y * 2.4);
  float spot = 1.0 - smoothstep(0.2, 1.0, length((c0 - vec2(0.0, -0.06)) / vec2(max(hs.x * 0.8, 0.45), hs.y * 1.1)));
  float flick = 1.0 + (vnoise(vec2(uTime * 2.3, 3.0)) - 0.5) * 0.05;
  vec3 light = vec3(0.5) + uFoot * (0.62 * foot) + vec3(0.4) * spot;
  c *= light * flick;

  // ----- the proscenium. the curtains: drawn to the sides, tied a third of the way up
  float yy = c0.y / hs.y;
  float side = hs.x - abs(c0.x);
  float tie = -0.3;
  float above = smoothstep(tie, 1.0, yy);
  float w = 0.075 + 0.16 * above * above + 0.045 * smoothstep(tie, -1.0, yy);
  w *= min(1.0, hs.x / 0.75);
  float inCurtain = 1.0 - smoothstep(w - 0.002, w + 0.002, side);
  // the cloth's shadow on the stage beside it
  c *= 1.0 - 0.5 * (1.0 - smoothstep(w, w + 0.06, side));
  float u = side / max(w, 0.001);
  vec3 cur = curtainCloth(u, yy, 0.35 + 0.65 * u * (0.6 + 0.4 * foot));
  // the tie: a gold cord where the curtain gathers
  float cord = (1.0 - smoothstep(0.006, 0.009, abs(yy * hs.y - tie * hs.y))) * inCurtain;
  cur = mix(cur, uFringe * (0.7 + 0.5 * vnoise(vec2(q.x * 300.0, 1.0))), cord);
  c = mix(c, cur, inCurtain);

  // the valance across the top, scalloped, with a gold fringe
  float top = hs.y - c0.y;
  float vh = (0.06 + 0.032 * abs(cos(c0.x * 5.2))) * min(1.0, hs.y / 0.5 + 0.2);
  float inVal = 1.0 - smoothstep(vh - 0.002, vh + 0.002, top);
  vec3 val = curtainCloth(c0.x * 2.2 + 3.0, top * 6.0, 0.55 + 0.45 * smoothstep(0.0, vh, top));
  float fringe = smoothstep(vh - 0.016, vh - 0.012, top) * inVal;
  float tassel = 0.55 + 0.45 * sin(c0.x * 450.0);
  val = mix(val, uFringe * (0.6 + 0.5 * tassel), fringe);
  c *= 1.0 - 0.45 * (1.0 - smoothstep(vh, vh + 0.05, top));
  c = mix(c, val, inVal);

  // the stage's lip, and its footlights glowing along it
  float bot = c0.y + hs.y;
  float lip = 0.034;
  float inLip = 1.0 - smoothstep(lip - 0.0015, lip + 0.0015, bot);
  vec3 board = uBoard * (0.7 + 0.3 * vnoise(vec2(c0.x * 4.0, bot * 200.0)));
  board *= 1.0 + 0.5 * smoothstep(lip - 0.006, lip, bot);
  float lampGap = 0.15;
  float lx = mod(c0.x + lampGap * 0.5, lampGap) - lampGap * 0.5;
  float lamp = 1.0 - smoothstep(0.009, 0.014, length(vec2(lx, bot - lip)));
  float halo = exp(-length(vec2(lx, (bot - lip) * 1.8)) * 38.0);
  board = mix(board, uFoot * 1.2, lamp);
  c = mix(c, board, inLip);
  c += uFoot * halo * 0.45 * (1.0 - inCurtain);
  // the picture is the stage between the curtains, under the valance, above the lip
  return vec4(c, (1.0 - inCurtain) * (1.0 - inVal) * (1.0 - inLip));
}
`;

export const THEATRE: StyleDef = {
  id: 'theatre',
  about: 'a lit stage: painted flats under warm footlights, a red curtain drawn back to the sides',
  paint: makePaint({
    mode: 'painted',
    roles: withRoles(NATURAL, {
      skin: 'skin-light',
      cloth: 'toga-white',
      cloth2: 'saffron',
      metal: 'silver',
      plant: 'malachite',
      water: 'egyptian-blue',
      accent: 'imperial-purple',
      earth: 'ochre',
      beast: 'horse-light',
      beast2: 'linen',
    }),
    body: 'black-glaze',
    ink: 'ink',
    incise: 'terracotta',
    incision: 0,
    rim: 'footlight',
    rimWidth: 0.8,
    shade: 'umber',
    paper: 'plaster',
    outline: 0.55,
  }),
  world: { sky: 'natural', fog: false, ground: 'natural' },
  post: {
    frag: THEATRE_FRAG,
    uniforms: {
      uCurtain: rgb('curtain-red'),
      uCurtainDark: rgb('curtain-dark'),
      uCurtainLight: rgb('curtain-light'),
      uFoot: rgb('footlight'),
      uBoard: rgb('stage-board'),
      uFringe: rgb('fringe'),
    },
    grain: 0.035,
    vignette: 0.3,
    bloom: 0.3,
  },
  words: 'serif',
  frame: 'proscenium',
  into: 'dip',
};

// ---------------------------------------------------------------- shadow

const SHADOW_FRAG = /* glsl */ `
vec4 post(vec2 uv) {
  vec2 c0 = centred(uv);
  vec2 hs = halfSize();
  vec2 q = sq(uv);
  vec2 px = onePx();
  // a puppet pressed to the cloth is sharp; one held back toward the lamp goes soft and pale
  vec3 sharp = texture2D(tScene, uv).rgb;
  vec3 soft = vec3(0.0);
  float dmin = depthAt(uv);
  float rad = 7.0 * shortSide() / 900.0;
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float a = fi * 2.39996 + 0.5;
    float rr = sqrt((fi + 0.5) / 12.0) * rad;
    vec2 o = vec2(cos(a), sin(a)) * rr * px;
    soft += texture2D(tScene, uv + o).rgb;
    dmin = min(dmin, depthAt(uv + o));
  }
  soft /= 12.0;
  float held = smoothstep(0.35, 0.8, dmin);
  vec3 c = mix(sharp, soft, held);
  // what the leather stops, against the cloth's own light
  vec3 trans = clamp(c / max(uScreen, vec3(0.05)), 0.0, 1.8);
  trans = mix(trans, vec3(1.0), held * 0.5);
  // the lamp behind: hot in the middle, falling to a deep orange at the edges, breathing
  float r = length(c0 * vec2(0.8, 1.05));
  float breath = 1.0 + (vnoise(vec2(uTime * 1.6, 0.5)) - 0.5) * 0.07 + (vnoise(vec2(uTime * 6.5, 2.0)) - 0.5) * 0.03;
  vec3 lamp = mix(uHot, uScreen, smoothstep(0.0, 0.42, r));
  lamp = mix(lamp, uEdge, smoothstep(0.3, 1.0, r));
  lamp *= breath;
  // the cloth's weave shows where the light comes through it
  float wv = weave(q, 210.0);
  float through = smoothstep(0.25, 0.9, luma(trans));
  vec3 col = lamp * trans * mix(1.0, wv, through);
  // the leather is never quite black: a little lamp comes through it, warm
  col = max(col, uEdge * 0.06 * (1.0 - through));
  // the frame: a wooden surround with its grain, a bevel, and its shadow on the cloth
  float d = edgeDist(c0);
  float fw = 0.042;
  col *= 1.0 - 0.45 * (1.0 - smoothstep(fw, fw + 0.035, d));
  float inFrame = 1.0 - smoothstep(fw - 0.0015, fw + 0.0015, d);
  float horiz = step(hs.y - abs(c0.y), hs.x - abs(c0.x));
  vec2 g = horiz > 0.5 ? c0 : c0.yx;
  float grainW = fbm3(vec2(g.x * 2.5, g.y * 70.0));
  vec3 wood = mix(uWood, uWoodLight, smoothstep(0.3, 0.8, grainW));
  float bevel = smoothstep(fw - 0.012, fw, d);
  // the inner bevel catches the lamp, more on the lower rail, which faces it
  wood *= 0.75 + 0.5 * bevel * (c0.y > 0.0 ? 0.6 : 1.0);
  wood *= 0.8 + 0.2 * (1.0 - smoothstep(0.0, fw, d));
  col = mix(col, wood, inFrame);
  // the picture is the cloth inside the wooden surround
  return vec4(col, 1.0 - inFrame);
}
`;

// what the viewer holds in a shadow play is a puppet too, but a near one, cut from dyed hide thin
// enough for the lamp to shine through it, as the puppets of China and Turkey are: its parts show
// their colours and its cut lines, where the style's black leather would be one shape
const SHADOW_HELD = makePaint({
  mode: 'flat',
  roles: withRoles(allRoles('dilute-glaze'), {
    skin: 'sienna',
    hair: 'puppet',
    cloth: 'wine',
    cloth2: 'clay-wash',
    cloak: 'curtain-red',
    metal: 'glaze-sheen',
    gold: 'ochre',
    leather: 'bronze-dark',
    wood: 'frame-wood',
    fire: 'screen-hot',
    dark: 'puppet',
    pale: 'screen-hot',
    accent: 'curtain-red',
    beast: 'dilute-glaze',
    beast2: 'puppet',
    rope: 'bronze-dark',
  }),
  body: 'puppet',
  ink: 'puppet',
  incise: 'screen-hot',
  incision: 0,
  rim: '',
  rimWidth: 0,
  shade: 'puppet',
  paper: 'screen',
  outline: 0.6,
});

export const SHADOW: StyleDef = {
  id: 'shadow',
  about: 'shadow puppets on a lamp-lit cloth: sharp where pressed to the screen, soft where held back, in a wooden frame',
  paint: makePaint({
    mode: 'silhouette',
    roles: allRoles('puppet', { fire: 'screen-hot' }),
    body: 'puppet',
    ink: 'puppet',
    incise: 'screen-hot',
    incision: 0.6,
    rim: '',
    rimWidth: 0,
    shade: 'puppet',
    paper: 'screen',
    outline: 0,
  }),
  held: SHADOW_HELD,
  world: { sky: 'flat', field: 'screen', fog: false, ground: 'none' },
  post: {
    frag: SHADOW_FRAG,
    uniforms: {
      uScreen: rgb('screen'),
      uHot: rgb('screen-hot'),
      uEdge: rgb('screen-edge'),
      uWood: rgb('frame-wood'),
      uWoodLight: rgb('frame-wood-light'),
    },
    grain: 0.03,
    vignette: 0.12,
    bloom: 0.15,
  },
  words: 'serif',
  frame: 'border',
  into: 'iris',
};
