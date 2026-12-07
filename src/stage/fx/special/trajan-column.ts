import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, Group, Mesh, ShaderMaterial, SphereGeometry, TorusGeometry, Vector3, Vector4, type IUniform } from 'three';
import { pig, type RGB } from '../../engine/colour';
import { FOG_GLSL, NOISE_GLSL } from '../../engine/glsl';
import { premultiplied } from '../../engine/particles';
import type { Sprite } from '../../engine/sprites';
import type { FxSpec } from '../../script';
import { hash1 } from '../../timeline/noise';
import { pBool, pNum, registerFx, type FxCtx, type FxFrame } from '../registry';

/**
 * Trajan's Column, standing at `at`: the pedestal with its door and inscription, the laurel at the
 * foot, the shaft with its frieze winding up twenty-three times, the capital, and Trajan on top.
 *
 * the frieze is the kit's own drawings, each a strip of quads bent round the shaft, so a soldier
 * on the column is the same soldier as on the stage, in the scene's paint. the band's ledge, its
 * rocky ground and its water are drawn by the shaft's shader from the same numbers the carvings
 * are placed by, so the two always meet. the programme follows the real column: the Danube and its
 * river god at the foot, Tapae, the submission of 102, the Victory between the wars, the bridge at
 * Drobeta, Sarmizegetusa, Decebalus under his tree, and the Dacians led away at the top.
 *
 * a story climbs it with the camera: the band's floor at winding w and angle a (radians, 0 facing
 * +z, growing toward +x) stands at y = foot + pitch * (w + a / 2pi); trajanBand() says where.
 */

/** the column's measures, which a story needs to aim its camera at the band */
export const COLUMN = {
  radius: 1.85,
  /** the shaft's foot and its height, metres above the ground */
  foot: 6.7,
  shaft: 26,
  turns: 23,
  pedestal: 5.3,
} as const;

/** the band's floor at winding w (fractional) on a column of the default measures */
export function trajanBand(w: number): number {
  return COLUMN.foot + (COLUMN.shaft / COLUMN.turns) * w;
}

const TAU = Math.PI * 2;

/* ------------------------------------------------------------------ the frieze's programme */

interface Carving {
  readonly art: string;
  readonly pose?: string;
  readonly v?: Readonly<Record<string, string | number | boolean>>;
  /** metres along the band from its start at the foot */
  readonly s: number;
  /** the drawing box's height on the band, metres; people at the frieze's scale when left out */
  readonly box?: number;
  /** a multiplier on the frieze's scale for people */
  readonly k?: number;
  readonly face: 1 | -1;
  /** metres above the band's ground */
  readonly lift: number;
  readonly frame: number;
  /** a row further back: drawn first, a little higher and smaller, as the frieze shows depth */
  readonly back: boolean;
}

type Opts = Partial<Omit<Carving, 'art' | 's'>>;

const ROMAN = { dress: 'cuirass', crown: 'laurel' } as const;

/**
 * what is carved where: windings from the foot (0) to the top (23). episodes are placed by
 * winding, so they can be found again by a camera (and by the story that names them)
 */
function programme(C: number): { carvings: Carving[]; water: [number, number][] } {
  const out: Carving[] = [];
  const water: [number, number][] = [];
  const w = (n: number) => n * C;
  const put = (art: string, s: number, o: Opts = {}) =>
    out.push({ art, s, face: o.face ?? 1, lift: o.lift ?? 0, frame: o.frame ?? 0, back: !!o.back, ...(o.pose ? { pose: o.pose } : {}), ...(o.v ? { v: o.v } : {}), ...(o.box ? { box: o.box } : {}), ...(o.k ? { k: o.k } : {}) });
  // a file of the same figure, each a step further on and at another moment of its stride
  const file = (art: string, s0: number, n: number, gap: number, o: Opts = {}) => {
    for (let i = 0; i < n; i++) put(art, s0 + i * gap + (hash1(i, Math.round(s0 * 10)) - 0.5) * gap * 0.25, { ...o, frame: (o.frame ?? 0) + i * 3 });
  };
  const march = (s0: number, n: number, o: Opts = {}) => file('legionary', s0, n, 0.4, { pose: 'march', ...o });
  const trees = (s0: number, n: number, gap = 0.9) => {
    for (let i = 0; i < n; i++) put('tree-oak', s0 + i * gap, { box: 0.95 + hash1(i, 77) * 0.2, back: true, lift: 0.04 });
  };

  // the Danube, 101: watchtowers on the bank, boats with stores, the river god rising from the water
  // to let the army over, and the legions crossing on a bridge of boats
  water.push([w(0.1), w(0.78)]);
  put('tower', w(0.03), { box: 1.02 });
  put('camp', w(0.13), { box: 0.5, back: true });
  put('boat', w(0.19), { pose: 'row', box: 0.3, lift: -0.04, frame: 2 });
  put('boat', w(0.27), { pose: 'row', box: 0.3, lift: -0.02, frame: 5, face: -1 });
  put('boat', w(0.335), { pose: 'row', box: 0.3, lift: -0.03, frame: 1 });
  put('river-god', w(0.42), { box: 1.05, lift: -0.06 });
  put('boat', w(0.505), { pose: 'row', box: 0.28, lift: -0.03, frame: 6 });
  put('bridge', w(0.66), { v: { kind: 'pontoon' }, box: 0.5, lift: -0.06 });
  file('legionary', w(0.55), 5, 0.42, { pose: 'march', lift: 0.17 });
  put('legionary', w(0.82), { pose: 'march', v: { carry: 'eagle' }, lift: 0.05 });
  put('legionary', w(0.86), { pose: 'march', v: { carry: 'signum' } });
  march(w(0.9), 5);

  // the council, the address and the lustration; then the first camp is dug
  put('emperor', w(1.12), { v: ROMAN, pose: 'point', lift: 0.06 });
  put('legionary', w(1.09), { pose: 'stand', v: { carry: 'vexillum' }, back: true });
  file('legionary', w(1.17), 5, 0.34, { pose: 'stand', face: -1 });
  file('legionary', w(1.18), 4, 0.42, { pose: 'raise', face: -1, back: true });
  put('priest', w(1.36), { pose: 'stand' });
  put('altar', w(1.4), { pose: 'burn', box: 0.4 });
  put('musician', w(1.45), { pose: 'stand', face: -1 });
  put('camp', w(1.6), { box: 0.55, back: true });
  file('worker', w(1.53), 6, 0.36, { pose: 'work' });
  trees(w(1.82), 2, 0.7);
  march(w(1.9), 6, { v: { pack: true } });
  file('cavalry', w(2.1), 3, 0.75, { pose: 'walk' });

  // Tapae: the lines meet in the forest
  for (const b of [2.4, 3.45]) {
    file('legionary', w(b), 7, 0.36, { pose: 'fight' });
    file('legionary', w(b) + 0.15, 6, 0.42, { pose: 'stand', back: true });
    file('dacian', w(b) + 2.9, 7, 0.4, { pose: 'fight', face: -1 });
    put('draco-standard', w(b) + 3.6, { box: 0.9, face: -1, back: true, pose: 'fly' });
    file('dacian', w(b) + 3.1, 4, 0.55, { pose: 'stand', face: -1, back: true });
    put('dacian', w(b) + 2.6, { pose: 'fall', frame: 3, face: -1 });
    trees(w(b) + 5.9, 2, 0.6);
  }
  file('cavalry', w(4.15), 4, 0.8, { pose: 'gallop' });
  file('dacian', w(4.15) + 3.4, 4, 0.5, { pose: 'run' });

  // the winter of 101: the Dacians and their allies strike at the forts; the cavalry rides them down
  put('camp', w(4.75), { box: 0.6, back: true });
  file('legionary', w(4.7), 4, 0.42, { pose: 'fight', face: -1, lift: 0.05 });
  file('dacian', w(4.7) - 2.0, 5, 0.38, { pose: 'fight' });
  file('cataphract', w(5.15), 3, 0.85, { pose: 'gallop', face: -1 });
  file('cavalry', w(5.45), 4, 0.8, { pose: 'gallop', face: -1 });
  trees(w(5.95), 3, 0.75);
  march(w(6.2), 8);
  file('worker', w(6.55), 5, 0.36, { pose: 'work' });
  put('camp', w(6.62), { box: 0.55, back: true });
  put('emperor', w(6.95), { v: ROMAN, pose: 'stand' });
  file('dacian-unarmed', w(7.0), 3, 0.4, { pose: 'kneel', face: -1 });
  march(w(7.25), 7, { v: { carry: 'pilum' } });

  // the second year: villages burned, the people fleeing, the mountain forts taken one by one
  trees(w(7.85), 2, 0.7);
  file('woman', w(8.0), 3, 0.38, { pose: 'walk' });
  file('child', w(8.05), 2, 0.5, { pose: 'walk', k: 0.95 });
  file('dacian', w(8.4), 3, 0.42, { pose: 'run' });
  file('cavalry', w(8.6), 4, 0.8, { pose: 'gallop' });
  put('wall', w(9.1), { v: { kind: 'greek' }, box: 0.72, back: true });
  file('dacian', w(9.1) + 0.3, 4, 0.45, { pose: 'fight', face: -1, lift: 0.4, k: 0.85 });
  file('legionary', w(8.95), 6, 0.36, { pose: 'fight' });
  put('ballista', w(9.0), { box: 0.38, back: true });
  march(w(9.55), 8);
  trees(w(9.9), 3, 0.7);

  // 102: Decebalus asks for peace; the Dacians kneel before Trajan
  put('legionary', w(10.35), { pose: 'stand', v: { carry: 'eagle' }, back: true });
  put('legionary', w(10.38), { pose: 'stand', v: { carry: 'signum' } });
  put('emperor', w(10.45), { v: ROMAN, pose: 'stand', lift: 0.05 });
  file('dacian-unarmed', w(10.45) + 0.85, 7, 0.4, { pose: 'kneel', face: -1 });
  file('dacian-unarmed', w(10.45) + 1.0, 6, 0.46, { pose: 'plead', face: -1, back: true });
  trees(w(10.95), 2, 0.6);

  // between the wars: Victory writes on a shield between two trophies
  put('trophy', w(11.2), { box: 1.0 });
  put('victory', w(11.3), { box: 1.08 });
  put('trophy', w(11.41), { box: 1.0, face: -1 });

  // 105: the emperor sails, lands, and sacrifices before the great bridge at Drobeta
  water.push([w(11.5), w(11.88)]);
  put('liburnian', w(11.58), { pose: 'row', box: 0.95, frame: 1, lift: -0.06 });
  put('liburnian', w(11.78), { pose: 'row', box: 0.85, frame: 4, lift: 0.02, back: true });
  file('citizen', w(11.95), 4, 0.36, { pose: 'cheer', face: -1 });
  put('emperor', w(12.22), { v: ROMAN, pose: 'raise' });
  put('altar', w(12.29), { pose: 'burn', box: 0.4 });
  put('priest', w(12.33), { pose: 'stand', face: -1 });
  water.push([w(12.4), w(12.98)]);
  put('bridge', w(12.68), { v: { kind: 'danube' }, box: 0.85, lift: -0.05 });
  file('legionary', w(12.48), 6, 0.4, { pose: 'march', lift: 0.5, k: 0.8 });

  // the second war: roads cut through the forest, forts, marches
  trees(w(13.1), 4, 0.6);
  file('worker', w(13.2), 4, 0.42, { pose: 'work' });
  march(w(13.6), 9, { v: { pack: true } });
  file('cavalry', w(14.0), 3, 0.8, { pose: 'walk' });
  put('camp', w(14.35), { box: 0.55, back: true });
  file('legionary', w(14.3), 4, 0.4, { pose: 'stand', face: -1 });
  put('emperor', w(14.62), { v: ROMAN, pose: 'point', face: -1 });
  trees(w(14.85), 3, 0.8);
  file('legionary', w(15.15), 7, 0.36, { pose: 'fight' });
  file('dacian', w(15.15) + 2.8, 6, 0.42, { pose: 'fight', face: -1 });
  put('dacian', w(15.15) + 2.5, { pose: 'fall', frame: 3, face: -1 });
  trees(w(15.75), 2, 0.7);
  march(w(15.95), 7);

  // 106: Sarmizegetusa. the walls, the assault, the city burning
  put('wall', w(16.5), { v: { kind: 'greek' }, box: 0.8, back: true });
  put('wall', w(16.72), { v: { kind: 'greek' }, box: 0.8, back: true });
  file('dacian', w(16.45), 6, 0.45, { pose: 'fight', face: -1, lift: 0.46, k: 0.8 });
  file('legionary', w(16.2), 8, 0.36, { pose: 'fight' });
  put('ballista', w(16.15), { box: 0.4, back: true });
  put('siege-tower', w(16.4), { box: 1.05, back: true });
  file('dacian', w(17.1), 4, 0.42, { pose: 'stand', face: -1 });
  file('dacian-unarmed', w(17.35), 3, 0.42, { pose: 'kneel', face: -1 });
  march(w(17.6), 8);
  trees(w(18.0), 3, 0.7);

  // the flight north, and the cavalry after it
  file('dacian', w(18.3), 5, 0.42, { pose: 'run' });
  file('cavalry', w(18.6), 4, 0.85, { pose: 'gallop' });
  trees(w(18.95), 3, 0.7);
  file('dacian', w(19.2), 4, 0.42, { pose: 'run' });
  file('cavalry', w(19.45), 4, 0.85, { pose: 'gallop' });
  trees(w(19.85), 2, 0.7);

  // Decebalus, at bay under an oak; the troopers ride at him
  file('cavalry', w(20.05), 3, 0.8, { pose: 'gallop' });
  put('tree-oak', w(20.32), { box: 1.08, back: true });
  put('dacian', w(20.3), { pose: 'kneel', face: -1 });
  trees(w(20.5), 2, 0.6);

  // the end of the band: the Dacians led away with what they can carry, the land left empty
  file('legionary', w(20.7), 3, 0.45, { pose: 'march' });
  file('dacian-unarmed', w(20.85), 5, 0.4, { pose: 'walk' });
  file('woman', w(20.95), 4, 0.42, { pose: 'walk' });
  file('child', w(21.0), 3, 0.5, { pose: 'walk', k: 0.95 });
  file('legionary', w(21.35), 3, 0.45, { pose: 'march' });
  file('dacian-unarmed', w(21.6), 4, 0.42, { pose: 'walk' });
  file('woman', w(21.7), 3, 0.42, { pose: 'walk' });
  trees(w(22.05), 6, 0.75);

  // the real band leaves no room empty: wherever the episodes leave a gap, the army marches on,
  // building, felling and standing guard as it does between every scene of the Column
  const front = out.filter((c) => !c.back).sort((a, b) => a.s - b.s);
  const fills: Carving[] = [];
  for (let i = 1; i < front.length; i++) {
    const a = front[i - 1].s + 0.45;
    const b = front[i].s - 0.45;
    if (b - a < 0.8 || inWater(water, a) || inWater(water, b)) continue;
    const n = Math.floor((b - a) / 0.42);
    const kind = Math.floor(hash1(Math.round(a * 10), 5) * 4);
    for (let j = 0; j <= n; j++) {
      const s = a + ((b - a) * j) / Math.max(1, n);
      if (kind === 3 && j % 3 === 1) fills.push({ art: 'tree-oak', s, box: 0.95, face: 1, lift: 0.04, frame: 0, back: true });
      else if (kind === 2) fills.push({ art: 'worker', s, pose: 'work', face: j % 2 ? 1 : -1, lift: 0, frame: j * 3, back: false });
      else fills.push({ art: 'legionary', s, pose: 'march', ...(j % 5 === 2 ? { v: { pack: true } } : {}), face: 1, lift: 0, frame: j * 3, back: false });
    }
  }
  return { carvings: [...out, ...fills], water };
}

function inWater(water: readonly (readonly [number, number])[], s: number): boolean {
  return water.some(([a, b]) => s >= a && s <= b);
}

// the frieze's ground: a rocky line that rises and falls along the band (in band heights)
function groundOf(s: number): number {
  return 0.075 + 0.03 * Math.sin(s * 0.9) + 0.018 * Math.sin(s * 2.3 + 1.7);
}

/* ------------------------------------------------------------------ shaders */

const STONE_VERT = /* glsl */ `
varying vec3 vP;
varying vec3 vN;
varying vec3 vWorld;
void main() {
  vP = position;
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

// one marble for the whole column; the shaft draws its band, the pedestal its door and tablet
const STONE_FRAG = /* glsl */ `
${NOISE_GLSL}
${FOG_GLSL}
uniform float uKind;    // 0 plain, 1 the shaft, 2 the pedestal, 3 the laurel
uniform float uR;
uniform float uFoot;
uniform float uPitch;
uniform float uTurns;
uniform vec3 uBase;     // the band's ground between the figures
uniform vec3 uMarble;
uniform vec3 uLit;
uniform vec3 uDeep;
uniform vec3 uLightDir;
uniform float uFogOn;
uniform vec4 uWater[4];
varying vec3 vP;
varying vec3 vN;
varying vec3 vWorld;
const float TAU = 6.2831853;

float ground(float s) { return 0.075 + 0.03 * sin(s * 0.9) + 0.018 * sin(s * 2.3 + 1.7); }

bool wet(float s) {
  for (int i = 0; i < 4; i++) if (s >= uWater[i].x && s <= uWater[i].y) return true;
  return false;
}

vec3 shaft() {
  float th = atan(vP.x, vP.z);
  if (th < 0.0) th += TAU;
  float q = (vP.y - uFoot) / uPitch - th / TAU;
  float band = floor(q);
  float v = fract(q);
  if (band < 0.0 || band >= uTurns) return uMarble;
  float s = (band + th / TAU) * TAU * uR;
  vec3 c = uBase;
  // the band's own background: faint chisel marks, a little lighter toward the top
  c *= 0.96 + 0.06 * v + (vnoise(vec2(s * 9.0, v * 30.0)) - 0.5) * 0.05;
  float g = ground(s);
  if (wet(s)) {
    // water: long ripples under the boats and the bridge
    if (v < g + 0.08) {
      float r = sin((v * 60.0 + sin(s * 3.0) * 0.6)) * 0.5 + 0.5;
      c = mix(uBase * 0.9, uMarble, smoothstep(0.55, 0.95, r) * 0.55);
    }
  } else if (v < g) {
    // the rocky ground the figures stand on: cut in strata, its top edge catching the light
    float strata = sin(v * 140.0 + vnoise(vec2(s * 2.0, 1.0)) * 4.0) * 0.5 + 0.5;
    c = mix(uBase * 0.82, uBase * 0.98, strata);
    c = mix(c, uLit, smoothstep(g - 0.012, g, v) * 0.5);
  }
  // the ledge between the windings: lit along its top, a shadow cut under it
  c = mix(c, uLit, 1.0 - smoothstep(0.012, 0.03, v));
  c = mix(c, uDeep, smoothstep(0.955, 0.99, v) * 0.75);
  return c;
}

vec3 pedestal() {
  vec3 c = uMarble;
  vec3 a = abs(vP);
  // which face, and where on it: x across, y up
  vec2 f = a.x > a.z ? vec2(vP.z * sign(vP.x), vP.y) : vec2(vP.x * -sign(vP.z), vP.y);
  float front = step(a.x, a.z) * step(0.0, vP.z);
  // the heaped Dacian arms on every face: shields and helmets in low relief
  vec2 cell = floor(f * vec2(2.2, 2.6));
  vec2 inC = fract(f * vec2(2.2, 2.6)) - 0.5;
  float h = hash12(cell + 7.0);
  float shield = 1.0 - smoothstep(0.32, 0.38, length(inC * vec2(1.0, 0.75 + h * 0.5)));
  float rim = smoothstep(0.26, 0.3, length(inC * vec2(1.0, 0.75 + h * 0.5))) * shield;
  float panel = step(0.7, f.y) * step(f.y, 4.6) * step(abs(f.x), 2.35);
  c = mix(c, uBase, panel * shield * 0.55);
  c = mix(c, uDeep, panel * rim * 0.6);
  // the door, and over it the tablet with the inscription, on the front
  float door = front * step(abs(f.x), 0.62) * step(f.y, 2.5);
  float tab = front * step(abs(f.x), 1.55) * step(2.95, f.y) * step(f.y, 4.25);
  float letters = step(0.55, vnoise(vec2(f.x * 22.0, floor(f.y * 7.0) * 3.1))) * step(abs(fract(f.y * 7.0) - 0.5), 0.22);
  c = mix(c, uMarble, tab);
  c = mix(c, uDeep, tab * letters * step(abs(f.x), 1.4) * step(3.1, f.y) * step(f.y, 4.1) * 0.7);
  c = mix(c, uDeep * 0.6, door);
  // a moulding at the foot and the top
  c = mix(c, uLit, (1.0 - smoothstep(0.0, 0.05, abs(f.y - 0.45))) * 0.5);
  c = mix(c, uLit, (1.0 - smoothstep(0.0, 0.05, abs(f.y - 4.85))) * 0.5);
  return c;
}

void main() {
  vec3 c = uMarble;
  if (uKind > 0.5 && uKind < 1.5) c = shaft();
  else if (uKind > 1.5 && uKind < 2.5) c = pedestal();
  else if (uKind > 2.5) {
    // the laurel: leaves laid along the torus, overlapping like scales
    float a = atan(vP.x, vP.z);
    float t = atan(vN.y, length(vN.xz));
    float leaf = sin(a * 90.0 + t * 4.0) * 0.5 + 0.5;
    c = mix(uBase, uLit, smoothstep(0.2, 0.9, leaf));
  }
  // weathered marble, and a soft light from the scene's side so it reads in every look
  c *= 0.95 + 0.07 * fbm3(vWorld.xy * 0.6 + vWorld.z * 0.3);
  float lam = max(dot(normalize(vN), uLightDir), 0.0);
  c *= 0.74 + 0.34 * lam;
  vec4 o = vec4(c, 1.0);
  if (uFogOn > 0.5) o = fogged(o, vWorld);
  gl_FragColor = o;
}
`;

// a carving: its quad bent round the shaft at the band's place for it
const CARVE_VERT = /* glsl */ `
attribute vec4 aQuad;   // s along the band, the anchor's height, the box's height, facing
attribute vec2 aLocal;  // where on the drawing, 0..1 from the bottom left
attribute float aFrame;
uniform float uR;
uniform float uSurf;
uniform vec4 uQuad;     // the sprite's quad per metre: width, height, and its anchor
uniform vec4 uCell;     // cell width and height, stride across and down, in uv
uniform float uCols;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vWorld;
void main() {
  float W = uQuad.x * aQuad.z;
  float H = uQuad.y * aQuad.z;
  float s = aQuad.x + (aLocal.x - uQuad.z) * W * aQuad.w;
  float y = aQuad.y + (aLocal.y - uQuad.w) * H;
  float th = s / uR;
  vec3 n = vec3(sin(th), 0.0, cos(th));
  vec3 p = n * uSurf + vec3(0.0, y, 0.0);
  float col = mod(aFrame, uCols);
  float row = floor(aFrame / uCols);
  vUv = vec2(col * uCell.z + aLocal.x * uCell.x, 1.0 - row * uCell.w - uCell.y + aLocal.y * uCell.y);
  vN = normalize(mat3(modelMatrix) * n);
  vec4 w = modelMatrix * vec4(p, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const CARVE_FRAG = /* glsl */ `
${FOG_GLSL}
uniform sampler2D uMap;
uniform vec3 uLightDir;
uniform float uFogOn;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vWorld;
void main() {
  vec4 c = texture2D(uMap, vUv);
  if (c.a < 0.01) discard;
  float lam = max(dot(normalize(vN), uLightDir), 0.0);
  c.rgb *= 0.78 + 0.3 * lam;
  if (uFogOn > 0.5) c = fogged(c, vWorld);
  gl_FragColor = c;
}
`;

// the statue on the top, turned to face the camera about the upright
const STATUE_VERT = /* glsl */ `
uniform vec3 uTop;
uniform vec4 uQuad;
uniform vec4 uCell;
uniform float uH;
uniform vec3 uSide;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vec2 q = (uv - uQuad.zw) * vec2(uQuad.x, uQuad.y) * uH;
  vec3 p = uTop + uSide * q.x + vec3(0.0, q.y, 0.0);
  vUv = vec2(uv.x * uCell.x, 1.0 - uCell.y + uv.y * uCell.y);
  vec4 w = modelMatrix * vec4(p, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const STATUE_FRAG = /* glsl */ `
${FOG_GLSL}
uniform sampler2D uMap;
uniform float uFogOn;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vec4 c = texture2D(uMap, vUv);
  if (c.a < 0.01) discard;
  if (uFogOn > 0.5) c = fogged(c, vWorld);
  gl_FragColor = c;
}
`;

/* ------------------------------------------------------------------ the effect */

const v3 = (c: RGB) => new Vector3(c[0], c[1], c[2]);

// people on the frieze: about two thirds of a band tall
const FIGURE_K = 0.37;
const SEGS = 6;

// one drawing's carvings (or the statue): its sprite, and the mesh that bends it round the shaft
interface Carved {
  readonly sprite: Sprite;
  readonly mesh: Mesh;
  readonly mat: ShaderMaterial;
}

function stoneMaterial(ctx: FxCtx, kind: number, o: { R: number; foot: number; pitch: number; turns: number; water: readonly [number, number][]; fog: boolean }): ShaderMaterial {
  const marble = pig('marble');
  const base = pig('marble-mid');
  const shadow = pig('marble-shadow');
  // the band's background a step below the figures, so a carving stands proud of it in a relief
  const ground: RGB = [base[0] * 0.6 + shadow[0] * 0.4, base[1] * 0.6 + shadow[1] * 0.4, base[2] * 0.6 + shadow[2] * 0.4];
  // up to four stretches of water (from, to in metres along the band); the rest never match
  const water = Array.from({ length: 4 }, (_, i) => {
    const r = o.water[i];
    return r ? new Vector4(r[0], r[1], 0, 0) : new Vector4(-1, -2, 0, 0);
  });
  const uniforms: Record<string, IUniform> = {
    ...ctx.shared,
    uKind: { value: kind },
    uR: { value: o.R },
    uFoot: { value: o.foot },
    uPitch: { value: o.pitch },
    uTurns: { value: o.turns },
    uBase: { value: v3(ground) },
    uMarble: { value: v3(marble) },
    uLit: { value: v3(pig('marble-light')) },
    uDeep: { value: v3(pig('marble-deep')) },
    uLightDir: { value: new Vector3(-0.55, 0.45, 0.7).normalize() },
    uFogOn: { value: o.fog ? 1 : 0 },
    uWater: { value: water },
  };
  return new ShaderMaterial({ vertexShader: STONE_VERT, fragmentShader: STONE_FRAG, uniforms });
}

registerFx({
  kind: 'trajan-column',
  create(spec: FxSpec, ctx: FxCtx) {
    const R = pNum(spec, 'radius', COLUMN.radius);
    const H = pNum(spec, 'shaft', COLUMN.shaft);
    const turns = Math.max(1, Math.round(pNum(spec, 'turns', COLUMN.turns)));
    const foot = COLUMN.foot;
    const pitch = H / turns;
    const C = TAU * R;
    const fog = pBool(spec, 'fog', true);
    const px = pNum(spec, 'px', ctx.small ? 150 : 280);
    const root = new Group();
    const { carvings, water } = programme(C);
    const stoneOpts = { R, foot, pitch, turns, water, fog };
    const mats: ShaderMaterial[] = [];
    const geos: BufferGeometry[] = [];
    const add = (geo: BufferGeometry, kind: number, y: number) => {
      const mat = stoneMaterial(ctx, kind, stoneOpts);
      geo.translate(0, y, 0);
      const m = new Mesh(geo, mat);
      m.frustumCulled = false;
      root.add(m);
      mats.push(mat);
      geos.push(geo);
      return m;
    };

    // the pedestal, its plinth, the laurel, the shaft, the capital and the drum the statue stands on
    const P = COLUMN.pedestal;
    if (pBool(spec, 'pedestal', true)) {
      add(new BoxGeometry(5.6, P, 5.6), 2, P / 2);
      add(new BoxGeometry(6.0, 0.35, 6.0), 0, 0.175);
      add(new BoxGeometry(5.8, 0.3, 5.8), 0, P - 0.15);
    }
    add(new BoxGeometry(4.6, 0.5, 4.6), 0, P + 0.25);
    const torus = new TorusGeometry(R + 0.2, 0.42, 14, 96);
    torus.rotateX(Math.PI / 2);
    add(torus, 3, P + 0.95);
    add(new CylinderGeometry(R, R, H, 128, 1, true), 1, foot + H / 2);
    const top = foot + H;
    const echinus = new TorusGeometry(R + 0.12, 0.34, 12, 72);
    echinus.rotateX(Math.PI / 2);
    add(echinus, 0, top + 0.3);
    add(new BoxGeometry(4.3, 0.6, 4.3), 0, top + 0.85);
    add(new CylinderGeometry(1.25, 1.35, 2.3, 48, 1, false), 0, top + 2.3);
    const dome = new SphereGeometry(1.25, 32, 12, 0, TAU, 0, Math.PI / 2);
    dome.scale(1, 0.35, 1);
    add(dome, 0, top + 3.45);

    // the carvings, grouped by drawing so each is one draw
    const groups = new Map<string, { list: Carving[]; art: string; pose?: string; v?: Carving['v']; back: boolean }>();
    for (const c of carvings) {
      const key = `${c.art}|${c.pose ?? ''}|${c.v ? JSON.stringify(c.v) : ''}|${c.back ? 'b' : 'f'}`;
      let g = groups.get(key);
      if (!g) groups.set(key, (g = { list: [], art: c.art, pose: c.pose, v: c.v, back: c.back }));
      g.list.push(c);
    }
    const carved: Carved[] = [];
    for (const g of groups.values()) {
      const art = ctx.art(g.art);
      const people = art.kind === 'figure' || art.kind === 'rider' || art.kind === 'animal';
      const n = g.list.length;
      const verts = (SEGS + 1) * 2;
      const quad = new Float32Array(n * verts * 4);
      const local = new Float32Array(n * verts * 2);
      const frame = new Float32Array(n * verts);
      const pos = new Float32Array(n * verts * 3);
      const index: number[] = [];
      const frames = Math.max(1, art.poses[g.pose ?? ''] ?? Object.values(art.poses)[0] ?? 1);
      g.list.forEach((c, i) => {
        const box = (c.box ?? (people ? art.h * FIGURE_K * (c.k ?? 1) : 1)) * (c.back ? 0.86 : 1);
        const floor = foot + (pitch * c.s) / C;
        const y = floor + groundOf(c.s) * pitch + c.lift + (c.back ? pitch * 0.16 : 0);
        for (let j = 0; j <= SEGS; j++) {
          for (let k = 0; k < 2; k++) {
            const vi = i * verts + j * 2 + k;
            quad.set([c.s, y, box, c.face], vi * 4);
            local.set([j / SEGS, k], vi * 2);
            frame[vi] = Math.min(frames - 1, c.frame % frames);
          }
          if (j < SEGS) {
            const a = i * verts + j * 2;
            index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
          }
        }
      });
      const geo = new BufferGeometry();
      // the shader places every vertex from aQuad and aLocal; position only gives three a count
      geo.setAttribute('position', new BufferAttribute(pos, 3));
      geo.setAttribute('aQuad', new BufferAttribute(quad, 4));
      geo.setAttribute('aLocal', new BufferAttribute(local, 2));
      geo.setAttribute('aFrame', new BufferAttribute(frame, 1));
      geo.setIndex(index);
      // the screen height a carving needs when the camera stands close to the band
      const tallest = Math.max(...g.list.map((c) => c.box ?? (people ? art.h * FIGURE_K * (c.k ?? 1) : 1)));
      const sprite = ctx.sprite(art, Math.max(48, px * tallest), { ...(g.pose ? { pose: g.pose } : {}), ...(g.v ? { v: g.v } : {}) });
      const mat = premultiplied({
        vertexShader: CARVE_VERT,
        fragmentShader: CARVE_FRAG,
        uniforms: {
          ...ctx.shared,
          uR: { value: R },
          uSurf: { value: R + (g.back ? 0.012 : 0.03) },
          uQuad: { value: [1, 1, 0.5, 0] },
          uCell: { value: [1, 1, 1, 1] },
          uCols: { value: 1 },
          uMap: { value: null },
          uLightDir: { value: new Vector3(-0.55, 0.45, 0.7).normalize() },
          uFogOn: { value: fog ? 1 : 0 },
        },
        depthTest: true,
      });
      // a carving that faces left is its quad mirrored, which winds the other way round
      mat.side = DoubleSide;
      const mesh = new Mesh(geo, mat);
      mesh.frustumCulled = false;
      mesh.visible = false;
      // the back rows first, so the front ones lie over them
      mesh.renderOrder = g.back ? 1 : 2;
      root.add(mesh);
      carved.push({ sprite, mesh, mat });
      geos.push(geo);
    }

    // Trajan on the top, in armour, his arm raised
    let statue: Carved | null = null;
    const statueH = 4.3;
    if (pBool(spec, 'statue', true)) {
      const art = ctx.art('emperor');
      const sprite = ctx.sprite(art, Math.max(64, px * 1.6), { pose: 'raise', v: { dress: 'cuirass', crown: 'laurel' } });
      const geo = new BufferGeometry();
      geo.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3));
      geo.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
      geo.setIndex([0, 1, 2, 0, 2, 3]);
      const mat = premultiplied({
        vertexShader: STATUE_VERT,
        fragmentShader: STATUE_FRAG,
        uniforms: {
          ...ctx.shared,
          uTop: { value: new Vector3(0, top + 3.85, 0) },
          uQuad: { value: [1, 1, 0.5, 0] },
          uCell: { value: [1, 1, 1, 1] },
          uH: { value: statueH },
          uSide: { value: new Vector3(1, 0, 0) },
          uMap: { value: null },
          uFogOn: { value: fog ? 1 : 0 },
        },
        depthTest: true,
      });
      const mesh = new Mesh(geo, mat);
      mesh.frustumCulled = false;
      mesh.visible = false;
      mesh.renderOrder = 2;
      root.add(mesh);
      statue = { sprite, mesh, mat };
      geos.push(geo);
    }

    const side = new Vector3();
    const toCam = new Vector3();
    const set4 = (u: IUniform, a: number, b: number, c: number, d: number) => {
      const x = u.value as number[];
      x[0] = a;
      x[1] = b;
      x[2] = c;
      x[3] = d;
    };
    const light = (dir: Vector3) => {
      // the scene's light where it has one, kept in front of the column so its face is never dark
      const s = ctx.shared.uSunDir.value;
      if (s.lengthSq() > 0.01) dir.set(s.x, Math.max(0.25, s.y), Math.max(0.35, s.z)).normalize();
    };

    return {
      object: root,
      update(f: FxFrame) {
        root.position.set(f.at[0], f.at[1], f.at[2]);
        for (const g of carved) {
          const s = g.sprite;
          g.mesh.visible = s.ready && !!s.tex;
          if (!g.mesh.visible) continue;
          g.mat.uniforms.uMap.value = s.tex;
          set4(g.mat.uniforms.uQuad, s.rw, s.rh, s.ax, s.ay);
          set4(g.mat.uniforms.uCell, s.cellU, s.cellV, s.strideU, s.strideV);
          g.mat.uniforms.uCols.value = s.cols;
          light(g.mat.uniforms.uLightDir.value as Vector3);
        }
        for (const m of mats) light(m.uniforms.uLightDir.value as Vector3);
        if (statue) {
          const s = statue.sprite;
          statue.mesh.visible = s.ready && !!s.tex;
          if (statue.mesh.visible) {
            const u = statue.mat.uniforms;
            u.uMap.value = s.tex;
            set4(u.uQuad, s.rw, s.rh, s.ax, s.ay);
            set4(u.uCell, s.cellU, s.cellV, s.strideU, s.strideV);
            // square to the camera about the upright, as every cut-out on the stage stands
            toCam.set(f.camera.position.x - f.at[0], 0, f.camera.position.z - f.at[2]);
            if (toCam.lengthSq() < 1e-6) toCam.set(0, 0, 1);
            toCam.normalize();
            side.set(toCam.z, 0, -toCam.x);
            (u.uSide.value as Vector3).copy(side);
          }
        }
      },
      ready() {
        for (const g of carved) if (!g.sprite.ready) return false;
        return !statue || statue.sprite.ready;
      },
      dispose() {
        for (const g of geos) g.dispose();
        for (const m of mats) m.dispose();
        for (const g of carved) g.mat.dispose();
        statue?.mat.dispose();
      },
    };
  },
});
