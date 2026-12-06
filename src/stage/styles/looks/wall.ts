import type { StyleDef } from '../types';
import { makePaint, rgb } from '../paint';

/**
 * a Pompeian wall: earth colours laid into wet lime plaster, two thousand years on. the paint
 * has soaked into the plaster's tooth, cracked with it and flaked off at the edges, and the
 * panel sits in a broad red frame with a black fillet and a yellow line, as the walls have.
 */

const FRESCO_FRAG = /* glsl */ `
vec4 post(vec2 uv) {
  vec2 c0 = centred(uv);
  vec2 hs = halfSize();
  vec2 q = sq(uv);
  vec2 px = onePx();
  // the colour soaked unevenly into the wet plaster: a little blurred, a little wandering
  vec2 wob = (vec2(vnoise(q * 55.0), vnoise(q * 55.0 + 7.3)) - 0.5) * 3.0 * px;
  vec3 c = texture2D(tScene, uv + wob).rgb * 0.4;
  c += texture2D(tScene, uv + wob + vec2(1.6, 0.0) * px).rgb * 0.15;
  c += texture2D(tScene, uv + wob - vec2(1.6, 0.0) * px).rgb * 0.15;
  c += texture2D(tScene, uv + wob + vec2(0.0, 1.6) * px).rgb * 0.15;
  c += texture2D(tScene, uv + wob - vec2(0.0, 1.6) * px).rgb * 0.15;
  // earth pigments in lime can't reach the scene's strongest colour or its deepest black
  float l = luma(c);
  c = mix(vec3(l), c, 0.76);
  c = mix(c, uPlaster, 0.14);
  c = max(c, uBlack * 1.2);
  // the plaster: the trowel's undulation, a fine sandy grain
  float grainP = vnoise(q * 380.0);
  float trowel = fbm3(q * 2.6 + 5.0);
  c *= 0.92 + 0.1 * trowel + (grainP - 0.5) * 0.08;
  // the panel's frame: a broad red band, a black fillet and a yellow line inside it
  float d = edgeDist(c0);
  float fw = 0.06;
  // losses: where the paint has flaked off, the plaster shows; more of it near the frame
  float flake = fbm(q * 3.6 + 2.0);
  float lossN = flake + (1.0 - smoothstep(fw, fw + 0.12, d)) * 0.26;
  float loss = smoothstep(0.79, 0.82, lossN);
  vec3 bare = uPlaster * (0.9 + 0.12 * vnoise(q * 200.0)) * (0.92 + 0.08 * trowel);
  c = mix(c, bare, loss * 0.9);
  // a faint ring of grime where the loss's edge lifted
  c *= 1.0 - 0.14 * (smoothstep(0.75, 0.79, lossN) - smoothstep(0.79, 0.82, lossN));
  vec3 frame = uRed * (0.86 + 0.16 * trowel + (grainP - 0.5) * 0.08);
  frame = mix(frame, uBlack, 1.0 - smoothstep(0.003, 0.0045, abs(d - fw + 0.012)));
  frame = mix(frame, uYellow, 1.0 - smoothstep(0.0012, 0.0024, abs(d - fw + 0.003)));
  float lossF = smoothstep(0.8, 0.83, flake + 0.06);
  frame = mix(frame, bare, lossF * 0.85);
  c = mix(c, frame, 1.0 - smoothstep(fw - 0.0015, fw + 0.0015, d));
  // fine cracks: where a noise field crosses its middle runs a wandering line, as plaster
  // splits; a long one and a fine web, each only where the wall gave way
  // (the distance is taken in pixels through the field's own slope, so a crack is as thin
  // where the field is flat as where it is steep)
  float f1 = fbm3(q * 2.2 + 11.0) - 0.5;
  float f2 = fbm3(q * 7.0 + 3.0) - 0.5;
  float px1 = abs(f1) / max(fwidth(f1), 0.00001);
  float px2 = abs(f2) / max(fwidth(f2), 0.00001);
  float s = max(1.0, shortSide() / 900.0);
  float crack = (1.0 - smoothstep(0.4 * s, 1.3 * s, px1)) * smoothstep(0.45, 0.6, vnoise(q * 1.7 + 9.0));
  crack = max(crack, (1.0 - smoothstep(0.2 * s, 0.9 * s, px2)) * smoothstep(0.6, 0.72, vnoise(q * 2.6 + 1.0)) * 0.5);
  c = mix(c, c * 0.55, crack * 0.65);
  // the wall's age: a warm dust over all of it, darker toward the floor
  c = mix(c, c * uDust, 0.1 + 0.1 * (1.0 - uv.y));
  return vec4(c, 1.0);
}
`;

export const FRESCO: StyleDef = {
  id: 'fresco',
  about: 'a Pompeian wall painting: earth colours soaked into lime plaster, fine cracks, flaked edges, a red panel border',
  paint: makePaint({
    mode: 'flat',
    roles: {
      skin: 'fresco-flesh',
      hair: 'umber',
      cloth: 'lime-white',
      cloth2: 'yellow-ochre',
      cloak: 'cinnabar',
      metal: 'fresco-grey',
      gold: 'yellow-ochre',
      leather: 'red-ochre',
      wood: 'umber',
      stone: 'plaster-shadow',
      marble: 'lime-white',
      plant: 'green-earth',
      water: 'egyptian-blue',
      fire: 'pompeii-yellow',
      dark: 'pompeii-black',
      pale: 'lime-white',
      accent: 'cinnabar',
      beast: 'red-ochre',
      beast2: 'yellow-ochre',
      sail: 'lime-white',
      rope: 'yellow-ochre',
      earth: 'red-ochre',
    },
    body: 'pompeii-black',
    ink: 'fresco-line',
    incise: 'fresco-line',
    incision: 0,
    rim: '',
    rimWidth: 0,
    shade: '',
    paper: 'lime-white',
    outline: 0.5,
  }),
  world: { sky: 'natural', fog: true, ground: 'natural' },
  post: {
    frag: FRESCO_FRAG,
    uniforms: {
      uPlaster: rgb('plaster'),
      uRed: rgb('pompeii-red'),
      uBlack: rgb('pompeii-black'),
      uYellow: rgb('pompeii-yellow'),
      uDust: rgb('plaster-shadow'),
    },
    grain: 0.02,
    vignette: 0.18,
  },
  words: 'serif',
  frame: 'border',
  into: 'fade',
};
