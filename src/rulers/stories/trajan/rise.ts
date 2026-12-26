import { army, crowd, dolly, fig, fx, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { AT, orbitRise } from './column';

/**
 * the opening: the Column in its forum, then the man it was put up for, from the Rhine to the
 * day he walked into Rome.
 */

export const RISE: readonly Scene[] = [
  // the hook: from the foot of the column, looking up its side, the camera rises and draws back
  // until the shaft stands clear over the libraries' roofs with Trajan on the top. the still is
  // that last picture: a climb that stayed close cut the shaft at the capital on a wide screen
  stage('column', 14.5, {
    chapter: 'The column',
    still: 12.8,
    into: { kind: 'fade', dur: 1.2 },
    set: {
      sky: { preset: 'morning' },
      ground: { kind: 'stone' },
      fog: { density: 0.1 },
      far: [
        { kind: 'city', z: -380, seed: 3, h: 46 },
        { kind: 'hills', z: -1300, seed: 5 },
      ],
      light: { from: 'left' },
    },
    camera: orbitRise({ a: [-16, 14], r: [31, 42], y: [1.7, 16], look: [11, 24], t1: 14.5, fov: [50, 50], keep: [14, 24] }),
    cast: [
      fig('library', [-12.5, 0, -3], { h: 17 }),
      fig('library', [12.5, 0, -3], { h: 17, face: -1 }),
      crowd('citizen', [6, 0, 8], 7, { variants: ['citizen', 'senator', 'woman'], pose: 'stand', seed: 5 }),
      crowd('citizen', [-7, 0, 9], 5, { variants: ['citizen', 'child', 'woman'], pose: 'stand', seed: 9 }),
    ],
    fx: [fx('trajan-column', AT)],
    captions: [
      say(0.8, 5.9, "Rome, 113 CE. Here in Trajan's new forum the Senate and people raise a column."),
      say(7.1, 6.9, 'The inscription says they dug away a hill to make room. It stood as high as the column.'),
    ],
    sources: ['The inscription on the pedestal (CIL VI 960)', 'Cassius Dio 68.16.3'],
  }),

  // 97: the general of the Rhine armies, adopted by an emperor his guard had cornered
  stage('rhine', 15, {
    // inside the second line: the middle fell on a line's first or last instant, when it shows no words
    still: 11,
    set: {
      sky: { preset: 'dusk', clouds: 0.3 },
      ground: { kind: 'grass', river: { at: -34, width: 16, along: 'z' } },
      fog: { density: 0.35 },
      far: [
        { kind: 'forest', z: -220, seed: 4 },
        { kind: 'hills', z: -900, seed: 2 },
      ],
      light: { from: 'left' },
    },
    camera: { ...dolly({ from: [2.6, 1.65, 7.5], to: [0.8, 1.75, 5.6], look: [[-3.2, 2.1, -6], [-1.4, 2.2, -6]], t1: 15, fov: 40 }), keep: [11, 4.5] },
    cast: [
      fig('tent', [-14, 0, -22]),
      fig('tent', [-6, 0, -25]),
      fig('tent', [2, 0, -23], { face: -1 }),
      fig({ kit: 'tent', v: { kind: 'command' } }, [9, 0, -17], { face: -1 }),
      army('legionary', [-9.5, 0, -10], 36, { kind: 'stand', pose: 'stand', rows: 4, seed: 3 }),
      army('legionary', [-12, 0, -4.5], 6, { kind: 'stand', pose: 'raise', rows: 1, seed: 7 }),
      fig({ kit: 'legionary', v: { carry: 'eagle' } }, [-3.4, 0, -4.2], { pose: 'stand' }),
      fig({ kit: 'legionary', v: { carry: 'vexillum' } }, [-4.6, 0, -5.4], { pose: 'stand' }),
      fig({ kit: 'legionary', v: { carry: 'signum' } }, [-2.2, 0, -5.8], { pose: 'stand' }),
      fig('general', [1.8, 0, -1.2], { pose: 'point', face: -1 }),
      // two men of the guard close to the camera, framing the picture
      fig({ kit: 'legionary', seed: 3 }, [-3.4, 0, 2.5], { pose: 'stand' }),
      fig({ kit: 'legionary', v: { carry: 'vexillum' }, seed: 5 }, [3.2, 0, 1.2], { pose: 'stand', face: -1 }),
    ],
    fx: [fx('fire', [6.5, 0, -6], { size: 1.3 }), fx('smoke', [6.5, 0.8, -6], { size: 1.4, height: 22, amount: 0.45 })],
    captions: [
      say(0.6, 7, "Trajan is born in 53 at Italica in Spain. He's the first emperor born outside Italy."),
      say(8, 7, 'In 97 the emperor Nerva, an old man cornered by his own guard, adopts Trajan, a general on the Rhine.'),
    ],
    sources: ['Cassius Dio 68.3-4', 'Pliny the Younger, Panegyricus 8-9', 'Eutropius 8.2'],
  }),

  // 99: he walks into Rome on foot, and Pliny watches the roofs
  stage('walks-in', 14, {
    // inside the second line: the middle fell in the gap between the two
    still: 9.5,
    into: { kind: 'wipe' },
    set: {
      sky: { preset: 'morning', clouds: 0.2 },
      ground: { kind: 'stone' },
      fog: { density: 0.2 },
      far: [
        { kind: 'city', z: -160, seed: 6, h: 34 },
        { kind: 'city', z: -520, seed: 2, h: 60 },
      ],
      light: { from: 'left' },
    },
    camera: { ...dolly({ from: [-6.5, 1.5, 7.5], to: [4, 1.6, 7], look: [[-6, 2.3, -4], [4.5, 2.4, -4]], t1: 14, fov: 42 }), keep: [10, 5] },
    cast: [
      fig('insula', [-13, 0, -17]),
      fig('insula', [3, 0, -19], { face: -1 }),
      fig('temple-roman', [17, 0, -21], { face: -1 }),
      crowd('citizen', [-1, 0, -8.5], 40, { cheer: true, variants: ['citizen', 'woman', 'child', 'senator'], spread: 1.3, seed: 21 }),
      // and up on the balconies, as Pliny saw them
      army('citizen', [-13, 6.1, -16.6], 9, { kind: 'stand', pose: 'cheer', shape: 'line', gap: [1.5, 1], variants: ['citizen', 'woman', 'child'], seed: 41 }),
      army('woman', [3, 6.1, -18.6], 9, { kind: 'stand', pose: 'cheer', shape: 'line', gap: [1.5, 1], variants: ['woman', 'citizen', 'child'], seed: 42 }),
      crowd('citizen', [-10.5, 0, 3.2], 4, { cheer: true, variants: ['woman', 'citizen', 'child'], spread: 1.1, seed: 33 }),
      crowd('citizen', [11, 0, 2.6], 4, { cheer: true, variants: ['citizen', 'child', 'woman'], spread: 1.1, seed: 34 }),
      fig({ kit: 'emperor', v: { dress: 'toga', crown: 'none' } }, [-8, 0, -2.2], { h: 2.75, motion: { kind: 'walk', speed: 0.85, dir: [1, 0, 0] } }),
      fig('senator', [-10, 0, -3.4], { motion: { kind: 'walk', speed: 0.85, dir: [1, 0, 0] } }),
      fig('senator', [-11.3, 0, -2.9], { motion: { kind: 'walk', speed: 0.85, dir: [1, 0, 0] } }),
    ],
    captions: [
      say(0.6, 6.3, 'Nerva dies in January 98. Only in 99 does Trajan reach Rome. He walks into the city.'),
      say(7.3, 5.8, 'People crowd onto the roofs until they sag, says Pliny. He was there.'),
    ],
    sources: ['Pliny the Younger, Panegyricus 22-23', 'Cassius Dio 68.4-5'],
  }),
];

