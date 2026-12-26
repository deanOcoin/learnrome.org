import { army, far, fig, fx, ground, k, pushIn, say, stage, title } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';
import { boards, curtainDown, curtainUp, LEGION } from './stagecraft';

/**
 * acts five and six: the officer from the wings walks on, the passage under the palace, the
 * empty stage after, and the uncle found behind a curtain. the killing itself is never shown:
 * the curtain comes down on it.
 */

const CHAEREA = { kit: 'general', v: { beard: 'short' }, seed: 41 } as const;
const GAIUS = { kit: 'emperor', v: { dress: 'toga', age: 'young', seat: 'none' }, seed: 9 } as const;
const GATE_CAM: Vec3 = [0, 1.75, 7.2];
const PASSAGE_CAM: Vec3 = [0, 1.7, 7.6];
const BOOTS_CAM: Vec3 = [0, 0.55, 2.1];
const PALACE_CAM: Vec3 = [0, 1.55, 7.2];

/** a torch on its stand, and its light */
const torch = (at: Vec3, seed = 1): [CastSpec, ReturnType<typeof fx>] => [
  fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed }, at),
  fx('glow', [at[0], 2.05, at[2]], { size: 3.4, colour: 'fire', strength: 0.75, flicker: 0.5 }),
];

/** a guardsman who shakes with laughing */
const laughing = (at: Vec3, seed: number, face: 1 | -1 = 1): CastSpec => fig({ ...LEGION, seed }, at, { face, motion: { kind: 'bob', speed: 2.2, amount: 0.035 } });

const GATE_TORCHES = [torch([-3, 0, -6.6], 1), torch([4.2, 0, -7], 2)];
const PALACE_TORCH = torch([-3.1, 0, -2.4], 3);

// the boys from Asia, each his own drawing
const BOYS = [1, 2, 3, 4, 5].map((seed) => ({ kit: 'child', seed }));

export const FALL: readonly Scene[] = [
  stage('watchword', 15.8, {
    chapter: 'The corridor',
    set: {
      sky: { preset: 'night', stars: 0.6 },
      ground: ground('stone'),
      far: [far('hills', -700, { seed: 8 })],
      fog: { density: 0.3 },
      light: { from: 'right', strength: 0.95 },
    },
    camera: { ...pushIn({ pos: GATE_CAM, look: [0, 1.6, -2.6], t1: 15.8, by: 0.2, fov: 34 }), keep: [8, 4.5] },
    cast: [
      fig('gate', [0.8, 0, -13], { h: 13, flat: true }),
      fig(CHAEREA, [-1.5, 0, -2.4], { face: 1 }),
      fig(GAIUS, [1.8, 0, -2.6], { face: -1, pose: 'point' }),
      laughing([-3.8, 0, -4.2], 51),
      laughing([-4.9, 0, -4.8], 52),
      laughing([4.4, 0, -4.6], 53, -1),
      ...GATE_TORCHES.map((t) => t[0]),
    ],
    fx: [...GATE_TORCHES.map((t) => t[1]), curtainUp(GATE_CAM, { ahead: 4, width: 16, height: 10 })],
    captions: [
      say(1, 6.9, "Remember young Cassius Chaerea on the Rhine? He's an aging officer now, a tribune of the guard."),
      say(8.3, 7, 'When Chaerea asks for the watchword, Gaius picks words meant to make his fellow guards laugh at him.'),
    ],
    sources: ['Suetonius, Caligula 56.2', 'Josephus, Jewish Antiquities 19.21-31', 'Cassius Dio 59.29.2'],
  }),

  stage('passage', 18, {
    into: { kind: 'dip' },
    set: { sky: { preset: 'interior' }, ground: ground('stone'), fog: { density: 0.35 }, light: { from: 'left', strength: 0.85 } },
    camera: { ...pushIn({ pos: PASSAGE_CAM, look: [-0.4, 1.6, -4], t1: 18, by: 0.2, fov: 38 }), keep: [8, 4.5] },
    cast: [
      fig({ kit: 'passage', pose: 'burn' }, [0, 0, -9.5], { flat: true }),
      // the boys from Asia, rehearsing
      { art: { kit: 'child' }, at: [3.2, 0, -5], crowd: { n: 7, shape: 'arc', gap: [0.72, 0.5], jitter: 0.3, seed: 4, variants: BOYS }, face: -1, motion: { kind: 'bob', speed: 0.9, amount: 0.025 } },
      fig(GAIUS, [k(0, [-7.5, 0, -3.8]), k(4.6, [-7.5, 0, -3.8]), k(9.2, [-1.2, 0, -3.8], 'out')], { pose: [k(0, 'walk'), k(9.2, 'stand')], motion: { kind: 'walk', speed: 1.2 } }),
      // the officers come out of the dark behind him
      fig(CHAEREA, [k(0, [-10.5, 0, -2.9]), k(11.8, [-10.5, 0, -2.9]), k(15.4, [-3.6, 0, -2.9], 'out')], { pose: [k(0, 'walk'), k(15.4, 'stand')], motion: { kind: 'walk', speed: 1.6 } }),
      army({ kit: 'general', seed: 43 }, [-12, 0, -4.4], 2, { kind: 'walk', shape: 'column', rows: 1, gap: [1.3, 1], speed: 1.6, from: 12.2, seed: 44 }),
    ],
    fx: [
      fx('glow', [-5.6, 4.2, -9.2], { size: 3.4, colour: 'fire', strength: 0.55, flicker: 0.5 }),
      fx('glow', [5.6, 4.2, -9.2], { size: 3.4, colour: 'fire', strength: 0.55, flicker: 0.5 }),
      fx('glow', [0, 3.2, -9.4], { size: 4, colour: 'footlight', strength: 0.35, flicker: 0.1 }),
      curtainDown(PASSAGE_CAM, 15.2, { ahead: 4, width: 16, height: 10, time: 1.4 }),
    ],
    captions: [
      title(0.6, 3.6, '24 January 41'),
      say(4.6, 6.8, 'On his way to lunch from the games he takes a covered passage. Boys from Asia are rehearsing a song.'),
      say(11.8, 5.6, 'He stops to watch the boys. Chaerea and his men close in.'),
    ],
    sources: ['Suetonius, Caligula 58', 'Josephus, Jewish Antiquities 19.75-113', 'Cassius Dio 59.29.5-7'],
    still: 13,
  }),

  // the curtain rises again on the bare stage, and the boots
  stage('after', 13.6, {
    into: { kind: 'cut' },
    set: boards({ light: { from: 'left', strength: 1.2 } }),
    camera: { ...pushIn({ pos: BOOTS_CAM, look: [0.05, 0.23, -1.2], t1: 13.6, by: 0.18, fov: 34 }), keep: [2.4, 1.2] },
    cast: [fig('caligae', [0.05, 0, -1.2], { h: 0.3 })],
    fx: [
      curtainUp(BOOTS_CAM, { ahead: 1.5, width: 6, height: 3.4, folds: 12, delay: 0.8, time: 3.6 }),
      fx('light-shaft', [0.05, 6, -1.2], { angle: 3, length: 6.2, width: 1.1, shafts: 1, strength: 0.7, colour: 'footlight' }),
      fx('glow', [0.05, 0.12, -1.2], { size: 1.6, colour: 'footlight', strength: 0.5, flicker: 0.1 }),
    ],
    captions: [
      say(1.6, 6, "Within the hour an officer kills Caesonia, Gaius's wife, and their baby daughter."),
      say(8, 5.3, 'Gaius dies at twenty-eight, three years and ten months into his reign.'),
    ],
    sources: ['Suetonius, Caligula 59', 'Josephus, Jewish Antiquities 19.190-200'],
    still: 9,
  }),

  stage('claudius', 19.8, {
    chapter: 'Behind the curtain',
    set: { sky: { preset: 'interior' }, ground: ground('marble'), fog: { density: 0.3 }, light: { from: 'left', strength: 0.9 } },
    camera: { ...pushIn({ pos: PALACE_CAM, look: [0.2, 1.1, -4], t1: 19.8, by: 0.16, fov: 36 }), keep: [7.5, 4.2] },
    cast: [
      fig('palace', [0, 0, -60], { h: 30, flat: true }),
      // the uncle, hiding: only his feet show under the hanging
      fig({ kit: 'senator', v: { age: 'old' }, seed: 12 }, [0.7, 0, -4.45], { face: -1, motion: { kind: 'tremble', amount: 0.015 } }),
      fig({ ...LEGION, seed: 61 }, [k(0, [-6.4, 0, -3]), k(4.2, [-2.3, 0, -3], 'out')], { pose: [k(0, 'walk'), k(4.2, 'point')], motion: { kind: 'walk', speed: 1.1 } }),
      fig({ ...LEGION, seed: 62 }, [k(0, [-8.2, 0, -5.2]), k(6, [-3.6, 0, -5.2], 'out')], { pose: [k(0, 'walk'), k(6, 'stand'), k(10, 'cheer')], motion: { kind: 'walk', speed: 1.1 } }),
      fig({ ...LEGION, seed: 63 }, [4.6, 0, -5.6], { face: -1, pose: [k(0, 'stand'), k(10.2, 'cheer')] }),
      PALACE_TORCH[0],
    ],
    fx: [
      fx('stage-curtain', [0.7, 0, -4], { width: 3.4, height: 3.6, hem: 0.42, folds: 5, move: 'part', delay: 7.6, time: 1.8, colour: 'imperial-purple', sway: 0.5, rod: true }),
      PALACE_TORCH[1],
      fx('glow', [4.2, 2.6, -6], { size: 2.6, colour: 'fire', strength: 0.6, flicker: 0.4 }),
      curtainDown(PALACE_CAM, 15.8, { ahead: 3.6, width: 16, height: 10, time: 2.6 }),
    ],
    captions: [
      say(0.6, 4.9, 'As soldiers sack the palace, they see two feet under a curtain.'),
      say(5.9, 6.3, "Behind it hides Gaius's uncle Claudius. The guard takes him to camp and hails him emperor."),
      say(12.6, 7, 'Nearly all these tales come from his enemies, men of the class he spent four years humiliating.'),
    ],
    sources: ['Suetonius, Claudius 10', 'Josephus, Jewish Antiquities 19.212-247', 'Cassius Dio 60.1'],
  }),
];
