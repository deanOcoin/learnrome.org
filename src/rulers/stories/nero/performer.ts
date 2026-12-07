import { army, dolly, fig, fx, keys, pushIn, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { people, SINGER, wall } from './look';

/**
 * the singer and the charioteer: Naples in 64, where an earthquake doesn't stop the song (the stage
 * front painted as his own walls are, open on the bay), and the circus, its sand strewn green to
 * match the colours he drove in.
 */

// the earthquake comes as the caption reaches it
const QUAKE = 4.2;
const DUR = 9.6;

export const PERFORMER: readonly Scene[] = [
  stage('naples', DUR, {
    chapter: 'The singer',
    set: {
      sky: { preset: 'afternoon', sun: { az: -40, el: 16 }, clouds: 0.25 },
      ground: { kind: 'floor', tint: 'stage-board' },
      fog: { density: 0.2 },
      weather: { kind: 'dust', amount: keys<number>([0, 0], [QUAKE - 0.2, 0], [QUAKE + 0.4, 0.75], [DUR, 0.2]) },
      // the bay and the mountain, seen through the stage front's open middle
      far: [
        { kind: 'sea', z: -400, seed: 3 },
        { kind: 'mountains', z: -2600, h: 900, seed: 7 },
      ],
      light: { from: 'left', strength: 1.1 },
    },
    // from the back rows, over the heads of the audience, to the singer
    camera: {
      ...pushIn({ pos: [0.2, 2.9, 9.5], look: [0.2, 2.4, -9], t1: DUR, by: 0.12, fov: 40 }),
      shake: keys<number>([0, 0], [QUAKE - 0.2, 0], [QUAKE + 0.3, 0.6], [QUAKE + 2.4, 0.3], [DUR, 0.05]),
      keep: [12, 6],
    },
    cast: [
      // the stage front, painted as his own walls are, open in the middle on the bay
      ...wall([0, 0, -9], 'red', { window: true, seed: 5 }),
      // he plays on through it, swaying with his song
      fig(SINGER, [0.4, 0, -4.2], { motion: { kind: 'bob', speed: 0.6, amount: 0.02 } }),
      // the audience, row behind row, trembling in their seats
      army('crowd-person', [0, 0, 1.6], 18, { kind: 'stand', pose: 'sit', shape: 'line', gap: [1.15, 1], jitter: 0.3, seed: 8, variants: people(9, 0) }),
      army('crowd-person', [0.5, 0, 4], 20, { kind: 'stand', pose: 'sit', shape: 'line', gap: [1.15, 1], jitter: 0.3, seed: 18, variants: people(9, 9) }),
    ],
    captions: [title(0.6, 3.2, 'Naples, 64'), say(1, 7, 'At Naples he first sings on a public stage. Suetonius says he sings on through an earthquake.')],
    still: 6,
    sources: ['Tacitus, Annals 15.33-34', 'Suetonius, Nero 20'],
  }),

  stage('circus', 9.2, {
    set: {
      sky: { preset: 'afternoon', sun: { az: 30, el: 14 }, clouds: 0.2 },
      // Pliny's green: the sand strewn with chrysocolla, a copper green, for the day he drives
      ground: { kind: 'sand', tint: 'malachite' },
      fog: { density: 0.25 },
      light: { from: 'right', strength: 1.1 },
    },
    // the camera runs with his team down the straight
    camera: { ...dolly({ from: [-18, 1.5, 7], to: [18, 1.6, 7], look: [[-16, 2.2, -14], [21, 2.2, -14]], t1: 9.2, fov: 36, ease: 'linear' }), keep: [12, 5] },
    cast: [
      fig('circus', [0, 0, -90], { h: 34 }),
      // the crowd at the rail on the far side of the track
      army('crowd-person', [0, 0, -34], 60, { kind: 'stand', pose: 'cheer', shape: 'line', gap: [1.3, 1], jitter: 0.4, seed: 14, variants: people(8, 20) }),
      fig({ kit: 'chariot', v: { kind: 'racing' }, seed: 7 }, keys<Vec3>([0, [-25, 0, -19]], [9.2, [15, 0, -19]]), { pose: 'gallop', motion: { kind: 'gallop', speed: 4.3 } }),
      // his own team, nearest, in the Greens' colour he wore to drive
      fig({ kit: 'nero-greens', seed: 54 }, keys<Vec3>([0, [-20, 0, -14]], [9.2, [24, 0, -14]]), { pose: 'gallop', motion: { kind: 'gallop', speed: 4.8 } }),
    ],
    fx: [fx('dust-cloud', keys<Vec3>([0, [-27, 0, -16]], [9.2, [15, 0, -16]]), { width: 12, size: 2.2, amount: 0.5, drift: -1, colour: 'green-earth' })],
    captions: [say(0.8, 7, 'He races chariots too. Pliny saw the Circus sand strewn green with copper dust, to match his colours.')],
    sources: ['Tacitus, Annals 14.14', 'Suetonius, Nero 22', 'Pliny the Elder, Natural History 33.90'],
  }),
];
