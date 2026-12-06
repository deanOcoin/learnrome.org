import type { StyleDef } from '../types';
import { allRoles, makePaint, NATURAL, rgb, withRoles } from '../paint';

/**
 * the drawn looks: a painted papyrus, a pen drawing on parchment, an architect's sheet, a block
 * print. each reads the frame's tones and edges and draws them again in its own hand.
 */

// ---------------------------------------------------------------- papyrus

const PAPYRUS_FRAG = /* glsl */ `
vec4 post(vec2 uv) {
  vec2 c0 = centred(uv);
  vec2 hs = halfSize();
  vec2 q = sq(uv);
  vec2 px = onePx();
  // the ink and colour bleed a little along the fibres
  vec2 wob = (vec2(vnoise(q * 80.0), vnoise(q * 80.0 + 5.0)) - 0.5) * 1.8 * px;
  vec3 sc = texture2D(tScene, uv + wob).rgb;
  vec3 b1 = texture2D(tScene, uv + wob + vec2(1.6, 0.0) * px).rgb;
  vec3 b2 = texture2D(tScene, uv + wob - vec2(0.0, 1.6) * px).rgb;
  vec3 paint = sc * 0.5 + b1 * 0.25 + b2 * 0.25;
  // the sheet: strips across over strips along, pressed into one
  vec2 fb = fibres(q);
  vec3 sheet = uPapyrus * fb.x;
  sheet = mix(sheet, uFibre, smoothstep(0.4, 0.8, vnoise(vec2(q.x * 6.0, q.y * 90.0))) * 0.25);
  sheet = mix(sheet, uDark, fb.y * 0.3);
  // what was painted lies on the sheet as a wash: its colour taken against the bare sheet
  vec3 wash = clamp(paint / max(uPapyrus, vec3(0.05)), 0.0, 1.25);
  float patchy = 0.8 + 0.4 * vnoise(q * 120.0);
  wash = mix(vec3(1.0), wash, clamp(patchy, 0.0, 1.0));
  vec3 col = sheet * wash;
  // the reed pen's black: dense, a little sepia where it thins at the edge of a stroke
  float ink = 1.0 - smoothstep(0.08, 0.26, luma(sc));
  float inkEdge = (1.0 - smoothstep(0.08, 0.26, luma(paint))) - ink;
  col = mix(col, uInk, ink * 0.85);
  col = mix(col, uSepia, clamp(inkEdge, 0.0, 1.0) * 0.5);
  // the vignette's registers: a black rule and a red one above and below, as a scribe ruled them
  float ty = hs.y - c0.y;
  float by = c0.y + hs.y;
  float wav = (vnoise(vec2(c0.x * 30.0, 1.0)) - 0.5) * 0.002;
  float rule = 1.0 - smoothstep(0.0022, 0.0034, abs(ty - 0.05 + wav));
  rule = max(rule, 1.0 - smoothstep(0.0022, 0.0034, abs(by - 0.05 - wav)));
  float red = 1.0 - smoothstep(0.0018, 0.003, abs(ty - 0.062 + wav));
  red = max(red, 1.0 - smoothstep(0.0018, 0.003, abs(by - 0.062 - wav)));
  col = mix(col, uInk * 1.1, rule * 0.85 * (0.8 + 0.2 * fb.x));
  col = mix(col, uRed, red * 0.8);
  // the roll at each end: a cylinder of sheet, lit from the left, its shadow on the open sheet
  float rr = min(0.055, hs.x * 0.09);
  float side = hs.x - abs(c0.x);
  col *= 1.0 - 0.35 * (1.0 - smoothstep(2.0 * rr, 2.0 * rr + 0.03, side));
  if (side < 2.0 * rr) {
    float u = (side - rr) / rr;
    float round1 = sqrt(max(0.0, 1.0 - u * u));
    vec2 rb = fibres(vec2(q.y * 0.7, q.x * 3.0));
    vec3 roll = uPapyrus * rb.x * (0.45 + 0.6 * round1);
    float hl = exp(-(u + 0.35) * (u + 0.35) * 18.0);
    roll += uFibre * hl * 0.25 * (c0.x < 0.0 ? 1.0 : 0.6);
    float seam = 1.0 - smoothstep(0.0, 0.08, abs(fract(side / rr * 1.6) - 0.5));
    roll *= 1.0 - seam * 0.12;
    col = mix(col, roll, 1.0 - smoothstep(2.0 * rr - 0.002, 2.0 * rr, side));
  }
  // the sheet's age: darker and browner toward its ragged top and bottom
  float edgeY = min(ty, by);
  col = mix(col, col * uDark / max(uPapyrus, vec3(0.05)), (1.0 - smoothstep(0.0, 0.08, edgeY + (fbm3(q * 12.0) - 0.5) * 0.03)) * 0.6);
  return vec4(col, 1.0);
}
`;

export const PAPYRUS: StyleDef = {
  id: 'papyrus',
  about: 'a painted papyrus: flat Egyptian colours and reed-pen black on crossing fibres, ruled registers, rolled at both ends',
  paint: makePaint({
    mode: 'flat',
    roles: {
      skin: 'egyptian-red',
      hair: 'lamp-black',
      cloth: 'egyptian-white',
      cloth2: 'egyptian-yellow',
      cloak: 'egyptian-blue',
      metal: 'egyptian-yellow',
      gold: 'egyptian-yellow',
      leather: 'egyptian-red',
      wood: 'sepia-wash',
      stone: 'papyrus-dark',
      marble: 'egyptian-white',
      plant: 'malachite',
      water: 'egyptian-blue',
      fire: 'egyptian-red',
      dark: 'lamp-black',
      pale: 'egyptian-white',
      accent: 'red-ink',
      beast: 'sepia-wash',
      beast2: 'egyptian-yellow',
      sail: 'egyptian-white',
      rope: 'sepia-wash',
      earth: 'sepia-wash',
    },
    body: 'lamp-black',
    ink: 'lamp-black',
    incise: 'lamp-black',
    incision: 0,
    rim: '',
    rimWidth: 0,
    shade: '',
    paper: 'papyrus',
    outline: 0.55,
  }),
  world: { sky: 'flat', field: 'papyrus', fog: true, ground: 'line' },
  post: {
    frag: PAPYRUS_FRAG,
    uniforms: {
      uPapyrus: rgb('papyrus'),
      uDark: rgb('papyrus-dark'),
      uFibre: rgb('papyrus-fibre'),
      uInk: rgb('lamp-black'),
      uSepia: rgb('sepia-wash'),
      uRed: rgb('red-ink'),
    },
    grain: 0.02,
    vignette: 0.16,
  },
  words: 'hand',
  frame: 'scroll',
  into: 'wipe',
};

// ---------------------------------------------------------------- ink

const INK_FRAG = /* glsl */ `
// lines a pen drew across the page at an angle: 1 on a line. spacing and width in pixels
float hatch(vec2 pp, float ang, float spacing, float width, vec2 q) {
  vec2 dir = vec2(cos(ang), sin(ang));
  float wob = (vnoise(q * 9.0 + ang * 7.0) - 0.5) * 0.45;
  float coord = dot(pp, vec2(-dir.y, dir.x)) / spacing + wob;
  float d = abs(fract(coord) - 0.5) * spacing;
  float line = 1.0 - smoothstep(width - 0.55, width + 0.55, d);
  // every stroke has an end: the pen lifts now and then along a line
  float f = fract(dot(pp, dir) / (spacing * 15.0) + hash12(vec2(mod(floor(coord), 289.0), 3.0)) * 5.0);
  return line * smoothstep(0.0, 0.05, f) * (1.0 - smoothstep(0.94, 1.0, f));
}

vec4 post(vec2 uv) {
  vec2 c0 = centred(uv);
  vec2 q = sq(uv);
  vec2 px = onePx();
  vec2 pp = uv * uRes;
  vec3 sc = texture2D(tScene, uv).rgb;
  // parchment: its tooth, old stains, the page darker toward its edges
  vec3 parch = uParch * paperTex(q);
  parch = mix(parch, uParchDark, smoothstep(0.5, 0.85, fbm3(q * 2.2 + 9.0)) * 0.4);
  float d = edgeDist(c0);
  parch *= 1.0 - 0.22 * (1.0 - smoothstep(0.0, 0.12, d));
  // the tone against the bare page; the light half of the scale is left as bare page, as a
  // draughtsman leaves a sky
  float t = smoothstep(0.2, 0.95, clamp(1.0 - luma(sc) / luma(uParch), 0.0, 1.0));
  float sp = 6.4 * sqrt(uRes.x * uRes.y) / 1138.0;
  // the sky is hatched level, as engravers drew it; things are hatched on the slant
  float sky = step(0.995, depthAt(uv));
  float h1 = hatch(pp, mix(0.82, 0.02, sky), sp, mix(0.3, 1.3, smoothstep(0.08, 0.45, t)), q) * step(0.08, t);
  float h2 = hatch(pp, -0.75, sp * 1.05, mix(0.3, 1.15, smoothstep(0.38, 0.7, t)), q + 3.0) * step(0.38, t);
  float h3 = hatch(pp, 0.05, sp * 0.9, mix(0.3, 1.1, smoothstep(0.62, 0.92, t)), q + 7.0) * step(0.62, t);
  float hatchInk = max(h1, max(h2, h3));
  // outlines where the drawing's tones meet, and the drawn lines themselves
  float e = sobel(tScene, uv, px * 1.1);
  float edgeInk = smoothstep(0.22, 0.55, e);
  float solid = 1.0 - smoothstep(0.08, 0.2, luma(sc));
  float inkAmt = max(hatchInk * 0.85, max(edgeInk, solid));
  vec3 inkCol = mix(uInk, uFaded, 0.35 * vnoise(q * 6.0));
  vec3 col = mix(parch, inkCol, inkAmt * (0.82 + 0.18 * vnoise(q * 300.0)));
  // a ruled double border, in the same ink, a little faded
  float fw = 0.04;
  float r1 = 1.0 - smoothstep(0.0012, 0.0024, abs(d - fw));
  float r2 = 1.0 - smoothstep(0.0008, 0.0016, abs(d - fw - 0.008));
  col = mix(col, uFaded, max(r1, r2 * 0.8) * 0.8);
  return vec4(col, 1.0);
}
`;

export const INK: StyleDef = {
  id: 'ink',
  about: 'pen and iron-gall ink on parchment: outlines where tones meet, hatching that crosses as it darkens, a ruled border',
  paint: makePaint({
    mode: 'flat',
    roles: {
      skin: 'parchment',
      hair: 'hatch-dark',
      cloth: 'parchment',
      cloth2: 'hatch-light',
      cloak: 'hatch-mid',
      metal: 'hatch-mid',
      gold: 'hatch-light',
      leather: 'hatch-mid',
      wood: 'hatch-mid',
      stone: 'hatch-light',
      marble: 'parchment',
      plant: 'hatch-mid',
      water: 'hatch-light',
      fire: 'parchment',
      dark: 'hatch-dark',
      pale: 'parchment',
      accent: 'hatch-mid',
      beast: 'hatch-mid',
      beast2: 'hatch-light',
      sail: 'parchment',
      rope: 'hatch-light',
      earth: 'hatch-light',
    },
    body: 'iron-gall',
    ink: 'iron-gall',
    incise: 'iron-gall',
    incision: 0,
    rim: '',
    rimWidth: 0,
    shade: '',
    paper: 'parchment',
    outline: 0.5,
  }),
  world: { sky: 'natural', fog: true, ground: 'natural' },
  post: {
    frag: INK_FRAG,
    uniforms: { uParch: rgb('parchment'), uParchDark: rgb('parchment-dark'), uInk: rgb('iron-gall'), uFaded: rgb('sepia-wash') },
    grain: 0.015,
    vignette: 0.15,
  },
  words: 'hand',
  frame: 'border',
  into: 'ink',
};

// ---------------------------------------------------------------- blueprint

const BLUEPRINT_FRAG = /* glsl */ `
float gridLine(vec2 q, float n, float w) {
  vec2 f = abs(fract(q * n + 0.5) - 0.5) / n;
  return 1.0 - smoothstep(w * 0.5, w * 1.5, min(f.x, f.y));
}

vec4 post(vec2 uv) {
  vec2 c0 = centred(uv);
  vec2 hs = halfSize();
  vec2 q = sq(uv);
  vec2 px = onePx();
  float S = shortSide();
  float onepx = 1.0 / S;
  // the drawing's lines, a little bled into the paper and chalky in strength
  vec3 sc = texture2D(tScene, uv).rgb;
  vec3 s1 = texture2D(tScene, uv + vec2(1.2, 0.0) * px).rgb;
  vec3 s2 = texture2D(tScene, uv - vec2(0.0, 1.2) * px).rgb;
  float lit = luma(sc) - luma(uPaper);
  float bled = (luma(s1) + luma(s2)) * 0.5 - luma(uPaper);
  float lineAmt = max(smoothstep(0.06, 0.4, lit), smoothstep(0.08, 0.5, bled) * 0.45);
  float chalk = 0.75 + 0.25 * vnoise(q * 260.0);
  // the cyanotype: an uneven blue, the paper's tooth, a deeper blue toward the edges
  vec3 paper = mix(uDark, uPaper, 0.72 + 0.28 * fbm3(q * 2.5));
  paper *= 0.95 + 0.07 * vnoise(q * 330.0);
  float d = edgeDist(c0);
  paper = mix(uDark, paper, smoothstep(0.0, 0.15, d) * 0.4 + 0.6);
  // squared paper: a fine grid and a stronger one every fifth line
  float g1 = gridLine(q, 50.0, onepx);
  float g2 = gridLine(q, 10.0, onepx * 1.6);
  paper = mix(paper, uGrid, g1 * 0.35 + g2 * 0.45);
  // the setting out: two faint compass circles, dashed, with their centres marked, as an
  // architect strikes them before drawing
  for (int i = 0; i < 2; i++) {
    vec2 cc = i == 0 ? vec2(-0.22 * hs.x, 0.1) : vec2(0.34 * hs.x, -0.08);
    float rr = i == 0 ? 0.36 : 0.22;
    float dd = abs(length(c0 - cc) - rr);
    float ang = atan(c0.y - cc.y, c0.x - cc.x);
    float dash = step(0.45, fract(ang * rr * 60.0));
    paper = mix(paper, uFaint, (1.0 - smoothstep(onepx * 0.4, onepx * 1.4, dd)) * dash * 0.35);
    vec2 m = abs(c0 - cc);
    float cross1 = (1.0 - smoothstep(onepx * 0.4, onepx * 1.3, min(m.x, m.y))) * step(max(m.x, m.y), 0.018);
    paper = mix(paper, uFaint, cross1 * 0.6);
  }
  vec3 col = mix(paper, uLine * chalk, lineAmt);
  // the sheet's border: a double rule, with a measured scale along the foot and the left side
  float fw = 0.045;
  float r1 = 1.0 - smoothstep(onepx * 0.8, onepx * 2.0, abs(d - fw));
  float r2 = 1.0 - smoothstep(onepx * 0.4, onepx * 1.2, abs(d - fw - 0.007));
  col = mix(col, uLine, max(r1, r2 * 0.7) * 0.9);
  float outer = 1.0 - step(fw, d);
  float by = c0.y + hs.y;
  float lx = c0.x + hs.x;
  float tickX = abs(fract(c0.x * 50.0) - 0.5) / 50.0;
  float tickY = abs(fract(c0.y * 50.0) - 0.5) / 50.0;
  float longX = 1.0 - step(0.011, abs(fract(c0.x * 10.0 + 0.5) - 0.5));
  float longY = 1.0 - step(0.011, abs(fract(c0.y * 10.0 + 0.5) - 0.5));
  float tx = (1.0 - smoothstep(onepx * 0.5, onepx * 1.5, tickX)) * step(fw - mix(0.012, 0.024, longX), by) * step(by, fw);
  float ty = (1.0 - smoothstep(onepx * 0.5, onepx * 1.5, tickY)) * step(fw - mix(0.012, 0.024, longY), lx) * step(lx, fw);
  col = mix(col, uFaint, max(tx, ty) * outer * 0.9);
  // the title block in the lower right corner: a ruled box with a few lines of lettering
  vec2 tb = vec2(hs.x - fw - 0.012, -hs.y + fw + 0.012);
  vec2 tbs = vec2(min(0.32, hs.x * 0.45), 0.09);
  vec2 tp = c0 - (tb + vec2(-tbs.x, tbs.y) * 0.5);
  float box = abs(sdBox(tp, tbs * 0.5, 0.0));
  float boxLine = 1.0 - smoothstep(onepx * 0.6, onepx * 1.6, box);
  float inBox = step(sdBox(tp, tbs * 0.5, 0.0), 0.0);
  float letters = step(0.45, vnoise(vec2(tp.x * 260.0, floor((tp.y + tbs.y * 0.5) / tbs.y * 3.0) * 5.0)));
  float text = inBox * letters * (1.0 - smoothstep(0.12, 0.2, abs(fract((tp.y + tbs.y * 0.5) / tbs.y * 3.0) - 0.5)))
    * step(abs(tp.x), tbs.x * 0.42);
  col = mix(col, paper * 0.92, inBox * 0.6);
  col = mix(col, uLine, boxLine * 0.9);
  col = mix(col, uFaint, text * 0.7);
  return vec4(col, 1.0);
}
`;

export const BLUEPRINT: StyleDef = {
  id: 'blueprint',
  about: "an architect's sheet: pale chalky lines on cyanotype blue, squared paper, a measured border and a title block",
  paint: makePaint({
    mode: 'line',
    roles: allRoles('blueprint', { fire: 'blueprint-faint' }),
    body: 'blueprint-line',
    ink: 'blueprint-line',
    incise: 'blueprint-line',
    incision: 0,
    rim: '',
    rimWidth: 0,
    shade: '',
    paper: 'blueprint',
    outline: 0,
  }),
  world: { sky: 'flat', field: 'blueprint', fog: false, ground: 'line' },
  post: {
    frag: BLUEPRINT_FRAG,
    uniforms: {
      uPaper: rgb('blueprint'),
      uDark: rgb('blueprint-dark'),
      uLine: rgb('blueprint-line'),
      uGrid: rgb('blueprint-grid'),
      uFaint: rgb('blueprint-faint'),
    },
    grain: 0.02,
    vignette: 0.12,
  },
  words: 'hand',
  frame: 'border',
  into: 'wipe',
};

// ---------------------------------------------------------------- woodcut

const WOODCUT_FRAG = /* glsl */ `
vec4 post(vec2 uv) {
  vec2 c0 = centred(uv);
  vec2 q = sq(uv);
  vec2 px = onePx();
  vec2 pp = uv * uRes;
  vec3 sc = texture2D(tScene, uv).rgb;
  float l = luma(sc);
  // paper: laid lines and tooth
  vec3 paper = uPaper * paperTex(q);
  // the one colour block: anything strongly red keeps it
  float red = smoothstep(0.34, 0.42, sc.r - max(sc.g, sc.b)) * (1.0 - smoothstep(0.32, 0.45, sc.g));
  // tone, nought for the paper to one for black; the light quarter is left as paper
  float t = smoothstep(0.2, 0.95, clamp(1.0 - l / luma(uPaper), 0.0, 1.0));
  // the cutter's lines run level, bending a little with the hand
  float sp = 6.5 * sqrt(uRes.x * uRes.y) / 1138.0;
  float ang = 0.06 + (fbm3(q * 0.8) - 0.5) * 0.22;
  vec2 dir = vec2(cos(ang), sin(ang));
  float coord = dot(pp, vec2(-dir.y, dir.x)) / sp + (vnoise(q * 6.0) - 0.5) * 0.35;
  float dd = abs(fract(coord) - 0.5) * 2.0;
  // what the block keeps: lines thicker the darker the tone, closing up in the darkest
  float key = (1.0 - smoothstep(t - 0.07, t + 0.07, dd)) * smoothstep(0.08, 0.16, t);
  // even in solid black the cutter ran a few fine white lines, so the black has a sheen
  float c3 = abs(fract(coord / 3.0) - 0.5) * 2.0;
  float dash = step(0.3, fract(dot(pp, dir) / (sp * 11.0) + hash12(vec2(mod(floor(coord / 3.0), 289.0), 5.0)) * 3.0));
  key *= 1.0 - (1.0 - smoothstep(0.05, 0.1, c3)) * smoothstep(0.84, 0.96, t) * dash;
  // bold outlines where the drawing's tones meet
  float e = sobel(tScene, uv, px * 1.3);
  key = max(key, smoothstep(0.3, 0.55, e));
  // the tone block, printed a hair out of register, under the key
  vec3 sc2 = texture2D(tScene, uv + vec2(2.0, -1.5) * px).rgb;
  float t2 = smoothstep(0.2, 0.95, clamp(1.0 - luma(sc2) / luma(uPaper), 0.0, 1.0));
  float toneB = smoothstep(0.12, 0.26, t2);
  vec3 col = mix(paper, paper * uTone / max(uPaper, vec3(0.05)), toneB * 0.55);
  col = mix(col, paper * uRed / max(uPaper, vec3(0.05)), red * 0.85);
  // the ink sits unevenly: squashed at the edges, thin where the block was dry
  float squash = 0.86 + 0.14 * vnoise(q * 160.0);
  float dry = smoothstep(0.3, 0.75, vnoise(q * 40.0 + 9.0));
  col = mix(col, uInk, key * squash * (0.86 + 0.14 * dry));
  // the print's border: a thick rule and a thin one inside it, then the paper's margin
  float d = edgeDist(c0);
  float fw = 0.04;
  float rule = 1.0 - smoothstep(0.0, 0.002, abs(d - fw) - 0.005);
  float thin = 1.0 - smoothstep(0.0, 0.0015, abs(d - fw - 0.013) - 0.0012);
  col = mix(col, uInk, max(rule, thin) * squash);
  col = mix(col, uPaper * paperTex(q), 1.0 - step(fw - 0.0055, d));
  return vec4(col, 1.0);
}
`;

export const WOODCUT: StyleDef = {
  id: 'woodcut',
  about: 'a print from a carved block: black lines and gouges, one tone block a hair out of register, a red for the accent, on laid paper',
  paint: makePaint({
    mode: 'flat',
    roles: withRoles(NATURAL, {
      skin: 'print-paper',
      hair: 'print-ink',
      cloth: 'print-paper',
      cloth2: 'print-tone',
      cloak: 'print-tone',
      metal: 'print-tone',
      gold: 'print-tone',
      leather: 'print-ink',
      wood: 'print-tone',
      stone: 'print-tone',
      marble: 'print-paper',
      plant: 'print-ink',
      water: 'print-tone',
      fire: 'print-red',
      dark: 'print-ink',
      pale: 'print-paper',
      accent: 'print-red',
      beast: 'print-tone',
      beast2: 'print-paper',
      sail: 'print-paper',
      rope: 'print-tone',
      earth: 'print-tone',
    }),
    body: 'print-ink',
    ink: 'print-ink',
    incise: 'print-ink',
    incision: 0,
    rim: '',
    rimWidth: 0,
    shade: '',
    paper: 'print-paper',
    outline: 0.7,
  }),
  world: { sky: 'natural', fog: true, ground: 'natural' },
  post: {
    frag: WOODCUT_FRAG,
    uniforms: { uPaper: rgb('print-paper'), uInk: rgb('print-ink'), uTone: rgb('print-tone'), uRed: rgb('print-red') },
    grain: 0.015,
    vignette: 0.1,
  },
  words: 'serif',
  frame: 'border',
  into: 'ink',
};
