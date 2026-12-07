import type { PigmentName } from '../../paint/pigments';
import type { StyleDef } from '../types';
import { makePaint, rgb, rgbList } from '../paint';

/**
 * the set looks: a floor of cut stone, a vault of glass and gold. the picture is cut into
 * tesserae, each one flat in a single colour from a short list of what the setter had, outlined
 * with a row of dark stones where a figure ends.
 */

const STONES: readonly PigmentName[] = [
  'tessera-white',
  'tessera-cream',
  'tessera-flesh',
  'tessera-yellow',
  'tessera-ochre',
  'tessera-red',
  'tessera-brown',
  'tessera-green',
  'tessera-blue-grey',
  'tessera-grey',
  'tessera-black',
  'marble-shadow',
];

const SMALTI: readonly PigmentName[] = [
  'smalt-gold',
  'smalt-gold-light',
  'smalt-gold-dark',
  'smalt-white',
  'smalt-flesh',
  'smalt-brown',
  'smalt-blue',
  'smalt-blue-light',
  'smalt-green',
  'smalt-emerald',
  'smalt-purple',
  'smalt-red',
  'smalt-silver',
  'smalt-black',
];

// ---------------------------------------------------------------- mosaic

const MOSAIC_FRAG = /* glsl */ `
uniform vec3 uStones[12];

// the nearest stone the setter had, by eye (brightness weighs more than hue)
vec3 nearestStone(vec3 c) {
  vec3 best = uStones[0];
  float bd = 99.0;
  for (int i = 0; i < 12; i++) {
    vec3 d = c - uStones[i];
    float dd = dot(d * vec3(1.1, 1.4, 0.8), d);
    if (dd < bd) {
      bd = dd;
      best = uStones[i];
    }
  }
  return best;
}

// the border at a stone's centre: black, a running wave in black on white, black, then white
vec3 borderStone(vec2 cc, float k) {
  vec2 hs = halfSize();
  float s = hs.y - abs(cc.y) < hs.x - abs(cc.x) ? cc.x : cc.y;
  if (k < 0.12) return uStones[10];
  if (k > 0.84) return uStones[0];
  if (k > 0.74) return uStones[10];
  float w = (k - 0.12) / 0.62;
  float ph = fract(s * 9.0);
  float crest = 0.5 + 0.38 * sin(ph * LR_TAU) - 0.25 * smoothstep(0.55, 0.95, ph);
  return w < crest ? uStones[10] : uStones[0];
}

vec4 post(vec2 uv) {
  float S = sqrt(uRes.x * uRes.y);
  vec2 p = uv * uRes / S;
  // the field in plain stones; where the drawing is busy (a figure, an edge) the setter cut them
  // smaller, as for faces and hands
  float cells = 72.0;
  vec4 v = tessera(p * cells, 0.5);
  vec2 cuv = clamp(v.zw / cells * S / uRes, 0.0, 1.0);
  float busy = max(smoothstep(0.1, 0.22, sobel(tScene, cuv, 4.0 / uRes)), step(0.62, nearAt(cuv)));
  float bw = 0.055;
  if (busy > 0.5 && edgeDist(centred(cuv)) > bw) {
    cells = 128.0;
    v = tessera(p * cells, 0.5);
    cuv = clamp(v.zw / cells * S / uRes, 0.0, 1.0);
  }
  vec3 sc = texture2D(tScene, cuv).rgb;
  vec3 stone = mix(nearestStone(sc), sc, 0.28);
  // a figure's edge gets a row of dark stones, as the setter outlined before filling
  float e = sobel(tScene, cuv, 1.6 / uRes);
  stone = mix(stone, uStones[10], smoothstep(0.5, 0.95, e) * 0.8);
  vec2 cc = centred(cuv);
  float d = edgeDist(cc);
  if (d < bw) stone = borderStone(cc, d / bw);
  // no two stones the same, and each a little uneven across its face
  stone *= 0.9 + 0.2 * v.y;
  stone *= 0.95 + 0.1 * vnoise(p * cells * 2.7);
  // each stone's top is flat; its edge rounds down into the mortar, lit from the upper left
  vec2 toC = v.zw - p * cells;
  float rim = 1.0 - smoothstep(0.03, 0.2, v.x);
  float lit = dot(-normalize(toC + 0.0001), normalize(vec2(-1.0, 1.0)));
  stone *= 1.0 + rim * lit * 0.3;
  float grout = 1.0 - smoothstep(0.02, 0.07, v.x);
  vec3 mortar = uGrout * (0.75 + 0.3 * vnoise(p * cells * 6.0));
  vec3 col = mix(stone, mortar, grout);
  // the picture is what the wave border frames
  return vec4(col, step(bw, d));
}
`;

export const MOSAIC: StyleDef = {
  id: 'mosaic',
  about: 'a floor mosaic in cut stone: the picture set in irregular tesserae of a dozen stone colours, outlined in dark stones, a wave border',
  paint: makePaint({
    mode: 'flat',
    roles: {
      skin: 'tessera-flesh',
      hair: 'tessera-brown',
      cloth: 'tessera-white',
      cloth2: 'tessera-ochre',
      cloak: 'tessera-red',
      metal: 'tessera-grey',
      gold: 'tessera-yellow',
      leather: 'tessera-brown',
      wood: 'tessera-brown',
      stone: 'tessera-grey',
      marble: 'tessera-white',
      plant: 'tessera-green',
      water: 'tessera-blue-grey',
      fire: 'tessera-yellow',
      dark: 'tessera-black',
      pale: 'tessera-cream',
      accent: 'tessera-red',
      beast: 'tessera-brown',
      beast2: 'tessera-ochre',
      sail: 'tessera-cream',
      rope: 'tessera-ochre',
      earth: 'tessera-brown',
    },
    body: 'tessera-black',
    ink: 'tessera-black',
    incise: 'tessera-black',
    incision: 0,
    rim: '',
    rimWidth: 0,
    shade: '',
    paper: 'tessera-white',
    outline: 0.7,
  }),
  world: { sky: 'natural', fog: true, ground: 'natural' },
  post: {
    frag: MOSAIC_FRAG,
    uniforms: { uStones: rgbList(STONES), uGrout: rgb('grout') },
    grain: 0,
    vignette: 0.22,
  },
  words: 'serif',
  frame: 'border',
  into: 'fade',
};

// ---------------------------------------------------------------- gold mosaic

const GOLD_MOSAIC_FRAG = /* glsl */ `
uniform vec3 uSmalti[14];

vec3 nearestSmalt(vec3 c) {
  vec3 best = uSmalti[0];
  float bd = 99.0;
  for (int i = 0; i < 14; i++) {
    vec3 d = c - uSmalti[i];
    float dd = dot(d * vec3(1.1, 1.4, 0.9), d);
    if (dd < bd) {
      bd = dd;
      best = uSmalti[i];
    }
  }
  return best;
}

vec4 post(vec2 uv) {
  float S = sqrt(uRes.x * uRes.y);
  vec2 p = uv * uRes / S;
  // stones across the picture: big ones for the gold field, smaller where something is drawn
  // (a story may set either through Story.tune: uCells, uCellsBusy)
  float cells = uCells;
  vec4 v = tessera(p * cells, 0.65);
  vec2 cuv = clamp(v.zw / cells * S / uRes, 0.0, 1.0);
  float busy = max(smoothstep(0.1, 0.22, sobel(tScene, cuv, 4.0 / uRes)), step(0.62, nearAt(cuv)));
  float bw = 0.06;
  if (busy > 0.5 && edgeDist(centred(cuv)) > bw) {
    cells = uCellsBusy;
    v = tessera(p * cells, 0.65);
    cuv = clamp(v.zw / cells * S / uRes, 0.0, 1.0);
  }
  vec3 sc = texture2D(tScene, cuv).rgb;
  float dp = depthAt(cuv);
  vec3 tile = mix(nearestSmalt(sc), sc, 0.15);
  // the gold ground: the empty field, and whatever the paint made gold
  float gold = max(step(0.995, dp), 1.0 - smoothstep(0.06, 0.16, distance(sc, uSmalti[0])));
  float e = sobel(tScene, cuv, 1.6 / uRes);
  float outline = smoothstep(0.45, 0.9, e);
  tile = mix(tile, uSmalti[13], outline * 0.9);
  gold *= 1.0 - outline;
  // the jewelled border: deep blue between gold fillets, a row of pearls along it
  vec2 cc = centred(cuv);
  float d = edgeDist(cc);
  if (d < bw) {
    float k = d / bw;
    tile = uSmalti[6];
    vec2 hs = halfSize();
    float s = hs.y - abs(cc.y) < hs.x - abs(cc.x) ? cc.x : cc.y;
    float pearl = step(abs(k - 0.5), 0.17) * step(0.5, fract(s * 22.0));
    tile = mix(tile, uSmalti[3], pearl);
    tile = mix(tile, uSmalti[11], step(abs(k - 0.5), 0.17) * (1.0 - pearl) * step(0.75, fract(s * 11.0 + 0.25)));
    gold = step(k, 0.14) + step(0.86, k);
  }
  // every tessera set at its own small angle: the gold ones flash as the light moves
  vec2 tilt = (hash22(vec2(v.y * 289.0, 7.0)) - 0.5) * 0.6;
  vec3 n = normalize(vec3(tilt, 1.0));
  float t = mod(uTime, 628.0);
  vec3 L = normalize(vec3(sin(t * 0.21) * 0.6, 0.35 + 0.25 * cos(t * 0.15), 1.0));
  vec3 refl = reflect(-L, n);
  float face = max(refl.z, 0.0);
  float glint = pow(max(face, 0.0), 40.0);
  float shade = 0.86 + 0.22 * max(dot(n, L), 0.0);
  // gold leaf under glass: dark where a tessera turns from the light, bright where it faces it
  vec3 goldTile = mix(uSmalti[2], uSmalti[0], 0.4 + 0.45 * smoothstep(0.85, 0.97, face) + v.y * 0.15);
  goldTile = mix(goldTile, uSmalti[1], smoothstep(0.95, 1.0, face) * 0.7);
  float g = clamp(gold, 0.0, 1.0);
  vec3 col = mix(tile * shade * (0.93 + 0.14 * v.y), goldTile, g);
  col += uSmalti[1] * glint * mix(0.1, 0.6, g);
  // glass is never flat: a ripple inside each tessera
  col *= 0.95 + 0.1 * vnoise(p * cells * 2.5 + v.y * 40.0);
  // the vault's light: brighter where the lamps are, toward the middle and below
  col *= 0.86 + 0.24 * (1.0 - smoothstep(0.1, 0.9, length(centred(uv) * vec2(0.8, 1.2))));
  // gold is set tight; coloured glass leaves a little more mortar
  float grout = 1.0 - smoothstep(mix(0.04, 0.025, g), mix(0.1, 0.065, g), v.x);
  col = mix(col, uGroutDark * (0.8 + 0.3 * vnoise(p * cells * 5.0)), grout);
  // the picture is what the jewelled border frames (the glow stays off the border's gold)
  return vec4(col, step(bw, d));
}
`;

export const GOLD_MOSAIC: StyleDef = {
  id: 'gold-mosaic',
  about: 'a church vault in glass and gold: jewel-coloured smalti, each set at its own angle, on a gold ground that glints as the light moves',
  paint: makePaint({
    mode: 'painted',
    roles: {
      skin: 'smalt-flesh',
      hair: 'smalt-brown',
      cloth: 'smalt-white',
      cloth2: 'smalt-blue-light',
      cloak: 'smalt-purple',
      metal: 'smalt-silver',
      gold: 'smalt-gold',
      leather: 'smalt-brown',
      wood: 'smalt-brown',
      stone: 'smalt-silver',
      marble: 'smalt-white',
      plant: 'smalt-green',
      water: 'smalt-blue',
      fire: 'smalt-gold-light',
      dark: 'smalt-black',
      pale: 'smalt-white',
      accent: 'smalt-red',
      beast: 'smalt-brown',
      beast2: 'smalt-white',
      sail: 'smalt-white',
      rope: 'smalt-gold-dark',
      earth: 'smalt-emerald',
    },
    body: 'smalt-black',
    ink: 'smalt-black',
    incise: 'smalt-black',
    incision: 0,
    rim: 'smalt-gold-light',
    rimWidth: 0.7,
    shade: 'smalt-black',
    paper: 'smalt-gold',
    outline: 0.8,
  }),
  world: { sky: 'flat', field: 'smalt-gold', fog: false, ground: 'natural' },
  post: {
    frag: GOLD_MOSAIC_FRAG,
    // 140 busy stones, not 104: at 104 a face drawn small on a phone was two stones wide and read as a mask
    uniforms: { uSmalti: rgbList(SMALTI), uGroutDark: rgb('grout-dark'), uCells: 60, uCellsBusy: 140 },
    grain: 0,
    vignette: 0.3,
    bloom: 0.25,
  },
  words: 'serif',
  frame: 'border',
  into: 'fade',
};
