import { army, far, fig, fx, globe, ground, k, pushIn, say, stage } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec2, Vec3 } from '../../../stage/script';
import { boards, COUSIN, curtainDown, curtainUp, GUARD, guards, MAESA, PRIEST, SOAEMIAS, STONE, storyteller } from './look';

/**
 * the last act: the cousin adopted and preferred, the guard's camp (the curtain comes down before
 * anything is shown), the god sent home on the globe, and the bare stage again, the stone alone and
 * the storyteller's lamp, for his own last word.
 */

const HALL_CAM: Vec3 = [0.2, 1.65, 7];
const CAMP_CAM: Vec3 = [0, 1.7, 7.6];
const LAST_CAM: Vec3 = [-0.8, 1.5, 7.2];
// near enough the stone that a phone's frame holds them both: the caption is about him
const LAST_DESK = storyteller([-2.3, 0, -1.2], { lit: 0.9 });
const LAST_STONE: Vec3 = [1, 0, -2.8];

const ROME: Vec2 = [12.49, 41.89];
const EMESA: Vec2 = [36.71, 34.73];

/** a torch on its stand, and its light */
const torch = (at: Vec3, seed: number) => ({
  cast: fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed }, at),
  light: fx('glow', [at[0], 2.05, at[2]], { size: 3.4, colour: 'fire', strength: 0.75, flicker: 0.5 }),
});
const GATE_TORCHES = [torch([-3.2, 0, -6.4], 1), torch([3.6, 0, -6.8], 2)];

/** a line of the guard that stands, then steps in toward the middle from 5.4 s */
function closing(x: number, z: number, face: 1 | -1, seed: number): CastSpec {
  const line = army(GUARD, [x, 0, z], 4, { kind: 'stand', pose: 'stand', shape: 'line', gap: [1.1, 1], face, seed, variants: guards(4, seed - 1) });
  return {
    ...line,
    at: [k(0, [x, 0, z]), k(5.4, [x, 0, z]), k(7.6, [x + face * 1.5, 0, z + 0.6], 'inOut')],
    pose: [k(0, 'stand'), k(5.4, 'walk'), k(7.6, 'stand')],
    motion: { kind: 'walk', speed: 0.7 },
  };
}

export const FALL: readonly Scene[] = [
  stage('cousin', 14.8, {
    chapter: 'Curtain',
    set: { sky: { preset: 'interior' }, ground: ground('marble'), fog: { density: 0.25 }, light: { from: 'left', strength: 1.05 } },
    camera: {
      // the guard's choice draws the eye away from the emperor to the boy on the right
      keys: [
        k(0, { pos: HALL_CAM, look: [0.2, 1.4, -3], fov: 36 }),
        k(6.8, { pos: [0.15, 1.6, 6.4], look: [0.2, 1.35, -3], fov: 36 }, 'inOut'),
        k(14.8, { pos: [1.3, 1.55, 4.6], look: [1.2, 1.2, -3], fov: 33 }, 'inOut'),
      ],
      keep: [5.4, 3.4],
    },
    cast: [
      fig('palace', [0, 0, -60], { h: 30, flat: true }),
      fig(PRIEST, [-1.6, 0, -2.6], { face: 1 }),
      fig(MAESA, [0.2, 0, -3], { pose: [k(0, 'stand'), k(3.8, 'point'), k(8, 'stand')] }),
      // smaller than the emperor: he is twelve, the emperor seventeen
      fig(COUSIN, [1.6, 0, -2.4], { face: -1, h: 1.85 }),
      // the guard at the back, watching which of the two it likes
      army(GUARD, [0.4, 0, -12.5], 7, { kind: 'stand', pose: 'stand', shape: 'line', gap: [1.6, 1], face: -1, seed: 21, variants: guards(4, 20) }),
    ],
    fx: [curtainUp(HALL_CAM, { ahead: 4, width: 16, height: 10 })],
    captions: [
      say(0.8, 6.6, 'In 221 his grandmother persuades him to adopt a younger cousin, the future Severus Alexander.'),
      say(7.8, 6.4, 'The guard likes the cousin better. When the emperor tries to get rid of him, the men riot.'),
    ],
    sources: ['Cassius Dio 80.17-19', 'Herodian 5.7.1-5.8.7'],
    still: 6,
  }),

  // the camp at night; the curtain comes down on what happens next
  stage('camp', 15, {
    into: { kind: 'dip' },
    set: {
      sky: { preset: 'night', stars: 0.6 },
      ground: ground('stone'),
      far: [far('hills', -700, { seed: 8 })],
      fog: { density: 0.3 },
      light: { from: 'right', strength: 0.95 },
    },
    camera: { ...pushIn({ pos: CAMP_CAM, look: [0, 1.6, -3], t1: 15, by: 0.2, fov: 36 }), keep: [6, 3.6] },
    cast: [
      fig('gate', [0.8, 0, -13], { h: 13, flat: true }),
      // the lines of the guard close in on the two of them as the curtain comes down
      closing(-3.6, -4.6, 1, 31),
      closing(3.8, -4.8, -1, 41),
      fig(SOAEMIAS, [k(0, [-7.2, 0, -2.6]), k(6.4, [-0.9, 0, -2.6], 'out')], { pose: [k(0, 'walk'), k(6.4, 'stand')], motion: { kind: 'walk', speed: 1 } }),
      fig(PRIEST, [k(0, [-6.2, 0, -2.2]), k(6.8, [0.4, 0, -2.2], 'out')], { pose: [k(0, 'walk'), k(6.8, 'stand')], motion: { kind: 'walk', speed: 1 } }),
      ...GATE_TORCHES.map((t) => t.cast),
    ],
    fx: [...GATE_TORCHES.map((t) => t.light), curtainUp(CAMP_CAM, { ahead: 4, width: 16, height: 10 }), curtainDown(CAMP_CAM, 7.6, { ahead: 4, width: 16, height: 10, time: 1.6 })],
    captions: [
      say(0.8, 7, "March 222. At the guard's camp soldiers turn on the emperor. They kill him and his mother Julia Soaemias."),
      say(8.6, 5.6, "He's eighteen. They drag his body through Rome and throw it in the Tiber."),
    ],
    sources: ['Cassius Dio 80.20', 'Herodian 5.8.8-10'],
    still: 6,
  }),

  globe('home', 14, {
    into: { kind: 'fade', dur: 1.2 },
    year: [k(0, 222), k(6.9, 272)],
    roman: [k(0, 'debasement-215ce'), k(6.9, 'aurelian-270ce')],
    names: 'story',
    shots: [k(0, { at: [20, 40.5], d: 0.55 }), k(6, { at: [30, 37.6], d: 0.6 }, 'inOut'), k(14, { at: [35.8, 35.4], d: 0.3 }, 'inOut')],
    routes: [{ id: 'home', path: [ROME, [15.6, 38.2], [22.4, 36.2], [28.2, 36.1], [34.5, 35.6], EMESA], from: 0.8, to: 5.4, ink: 'accent', dashed: true }],
    marks: [
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 0.2 },
      { id: 'emesa', at: EMESA, text: 'Emesa', glyph: 'crown', from: 5 },
      { id: 'aurelian', at: [36.5, 34.5], text: 'Aurelian, 272', glyph: 'battle', from: 7.6 },
    ],
    captions: [
      say(0.6, 5.9, 'Dio says Rome banishes the god. The stone probably goes back to Emesa.'),
      say(6.9, 7, 'Fifty years later Aurelian wins a battle at Emesa and builds Rome a temple to the Unconquered Sun.'),
    ],
    sources: ['Cassius Dio 80.21.2', 'Herodian 6.1.3', 'Zosimus 1.52-53, 1.61'],
    still: 11,
  }),

  // the coda: the bare stage, the stone alone again, the storyteller's lamp, and the curtain
  stage('dedication', 10.2, {
    into: { kind: 'fade', dur: 1.2 },
    set: boards({ light: { from: 'left', strength: 1.15 } }),
    camera: { ...pushIn({ pos: LAST_CAM, look: [-0.8, 1.4, -2.4], t1: 10.2, by: 0.16, fov: 36 }), keep: [6.6, 3.6] },
    cast: [fig(STONE, LAST_STONE, { h: 3.2 }), ...LAST_DESK.cast],
    fx: [
      fx('light-shaft', [LAST_STONE[0], 9, LAST_STONE[2]], { angle: 4, length: 9.4, width: 2.2, shafts: 1, strength: 0.6, colour: 'footlight' }),
      ...LAST_DESK.fx,
      curtainDown(LAST_CAM, 7.8, { ahead: 4.2, width: 16, height: 10, time: 2.2 }),
    ],
    captions: [
      say(0.8, 7, 'The storyteller dedicates his Life of the boy to Constantine. By then Constantine was probably long dead.'),
    ],
    sources: ['Historia Augusta, Heliogabalus 34.1, 35.1', 'Ronald Syme, Emperors and Biography (1971)'],
    still: 5,
  }),
];
