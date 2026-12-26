import { army, fig, fx, k, keys, say, stage } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec3 } from '../../../stage/script';
import { TITUS } from './look';

/**
 * Rome, 71 to 79: the guard's harsh commander whom people take for another Nero, and Berenice,
 * whom he sends away when he becomes emperor. told at the harbour at dawn, as she goes aboard.
 */

const BERENICE: ArtRef = { kit: 'woman', v: { veil: true, seat: 'none' }, seed: 28 };
const MAID: ArtRef = { kit: 'woman', v: { seat: 'none' }, seed: 31 };

// she walks along the quay to the ship and stops at its side
const walk = (from: Vec3, to: Vec3, t1: number) => keys<Vec3>([0, from], [t1, to, 'out']);

export const ROME_SCENES: readonly Scene[] = [
  stage('berenice', 14.2, {
    chapter: 'Another Nero',
    still: 10,
    set: {
      sky: { preset: 'dawn', sun: { az: 28, el: 2 }, clouds: 0.3 },
      // the quay, the harbour's water across the end of it, and the sea beyond to the horizon. the
      // band is kept narrow so its edge wanders only a few metres (a third of its width either way):
      // the ship floats on it and the women stop on the stone
      ground: { kind: 'stone', river: { at: -57, width: 40, along: 'z' } },
      fog: { density: 0.3 },
      far: [{ kind: 'sea', z: -900, seed: 5 }],
      light: { from: 'right', strength: 1 },
    },
    camera: { keys: [k(0, { pos: [-2, 1.6, 4.2], look: [1.4, 2.2, -20], fov: 40 }), k(14.2, { pos: [-1.4, 1.65, 3.4], look: [2, 2.3, -20], fov: 39 }, 'inOut')], keep: [9.5, 5] },
    cast: [
      // the ship that takes her east, moored at the end of the quay
      fig('merchant', [12, 0, -48], { h: 16, face: -1, motion: { kind: 'float', speed: 0.12, amount: 0.15 } }),
      fig('amphora', [6.6, 0, -27]),
      fig('amphora', [7.3, 0, -27.6], { face: -1 }),
      fig({ kit: 'chest', v: { open: false } }, [5.4, 0, -26.2]),
      // Berenice and her women walking away along the quay to the ship
      fig(BERENICE, walk([1.2, 0, -19], [6, 0, -28], 11), { pose: keys<string>([0, 'walk'], [11, 'stand']), motion: { kind: 'walk', speed: 0.6 } }),
      fig(MAID, walk([-0.4, 0, -18.4], [4.4, 0, -27.6], 11.6), { pose: keys<string>([0, 'walk'], [11.6, 'stand']), motion: { kind: 'walk', speed: 0.6 } }),
      fig({ ...MAID, seed: 33 }, walk([-1.6, 0, -17.8], [3.2, 0, -27.2], 12), { pose: keys<string>([0, 'walk'], [12, 'stand']), motion: { kind: 'walk', speed: 0.6 } }),
      // the emperor stands where she left him, near, his guards back by the warehouse wall
      fig(TITUS, [-1.5, 0, -4.4], { face: 1 }),
      army({ kit: 'legionary', v: { shield: 'imperial-purple' } }, [-9.5, 0, -15], 3, { kind: 'stand', pose: 'stand', shape: 'line', gap: [1.4, 1], face: 1, seed: 9 }),
    ],
    fx: [fx('ripples', [11, 0, -50], { size: 6, every: 2.4 })],
    captions: [
      say(0.8, 6.8, "In Rome Titus leads his father's guard harshly. He lives with Berenice, sister of the Jewish king Agrippa."),
      say(7.6, 6.6, 'Romans fear another Nero. Once emperor, Titus sends her away. Suetonius says neither wanted to part.'),
    ],
    sources: ['Suetonius, Titus 6-7', 'Cassius Dio 66.15.3-4 and 66.18.1', 'Tacitus, Histories 2.2'],
  }),
];
