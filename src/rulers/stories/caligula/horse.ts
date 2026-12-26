import { aside, far, fig, fx, ground, k, pushIn, say, stage } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';
import { boards, curtainUp, LEGION, wings } from './stagecraft';

/**
 * act four: the horse, what the sources claim for him and what they don't, and the emperor's own
 * turn on a stage at midnight.
 */

const INCITATUS = { kit: 'horse', v: { dressed: 'consul', colour: 'grey' }, seed: 3 } as const;
const STALL_CAM: Vec3 = [0.3, 1.9, 6.4];

/** a bronze lamp stand, and the light it throws */
const lamp = (at: Vec3, seed = 1): { cast: CastSpec; light: ReturnType<typeof fx> } => ({
  cast: fig({ kit: 'lampstand', pose: 'burn', seed }, at),
  light: fx('glow', [at[0], 2.2, at[2]], { size: 3.2, colour: 'fire', strength: 0.6, flicker: 0.35 }),
});

const STALL_LAMPS = [lamp([-3.3, 0, -5.6], 1), lamp([3.9, 0, -5.4], 2)];
const DANCE_LAMPS = [lamp([-5.4, 0, -5.2], 3), lamp([4.6, 0, -5.4], 4)];

export const HORSE: readonly Scene[] = [
  stage('incitatus', 15.8, {
    chapter: 'A horse and a stage',
    set: { sky: { preset: 'interior' }, ground: ground('marble'), fog: { density: 0.2 }, light: { from: 'left', strength: 1.1 } },
    camera: { ...pushIn({ pos: STALL_CAM, look: [0.2, 1.8, -6], t1: 15.8, by: 0.18, fov: 36 }), keep: [7.5, 4.6] },
    cast: [
      fig('stall', [0.2, 0, -7.2], { flat: true }),
      fig(INCITATUS, [-0.5, 0, -6.1], { pose: 'stand' }),
      ...STALL_LAMPS.map((l) => l.cast),
      // the men posted to keep the street quiet for him
      fig({ ...LEGION, seed: 21 }, [-3.9, 0, -2.6], { face: -1 }),
      fig({ ...LEGION, seed: 22 }, [4.3, 0, -2.4], { face: 1 }),
    ],
    fx: [...STALL_LAMPS.map((l) => l.light), curtainUp(STALL_CAM, { ahead: 4, width: 18, height: 10 })],
    captions: [
      say(0.9, 7, 'His racehorse Incitatus has a stall of marble, an ivory manger, purple blankets and a collar set with jewels.'),
      say(8.3, 7, 'Before a race, soldiers demand silence from the whole neighborhood. Incitatus needs his rest.'),
    ],
    sources: ['Suetonius, Caligula 55.3', 'Cassius Dio 59.14.7'],
  }),

  // the horse and a senator, eye to eye: the claim, and the evidence for it
  stage('consul', 15.5, {
    set: {
      sky: { preset: 'afternoon', clouds: 0.3 },
      ground: ground('stone'),
      far: [far('hills', -500, { seed: 4 }), far('mountains', -2400, { seed: 5 })],
      fog: { density: 0.25 },
      light: { from: 'left', strength: 1.1 },
    },
    camera: { ...pushIn({ pos: [0.3, 1.8, 7.4], look: [0.3, 1.7, -4], t1: 15.5, by: 0.16, fov: 36 }), keep: [7, 4.2] },
    cast: [
      fig('curia', [0.6, 0, -19], { h: 17, flat: true }),
      fig('temple-roman', [-17, 0, -30], { h: 20, flat: true }),
      fig({ kit: 'senator', v: { age: 'old' }, seed: 6 }, [-5.4, 0, -8.5], { face: 1 }),
      fig({ kit: 'senator', seed: 7 }, [-4.4, 0, -9.2], { face: -1 }),
      fig(INCITATUS, [-1.9, 0, -4], { pose: 'stand' }),
      fig({ kit: 'senator', v: { seat: 'curule' }, seed: 8 }, [2.4, 0, -4], { face: -1, pose: 'sit' }),
    ],
    captions: [
      say(0.8, 6.8, 'Suetonius and Dio say he plans to make the horse a consul. Neither says he goes through with it.'),
      aside(8.0, 7, 'No list of consuls names Incitatus. Was Gaius hinting that even his horse could do their job?'),
    ],
    sources: ['Suetonius, Caligula 55.3', 'Cassius Dio 59.14.7', 'the lists of consuls for 37 to 41 (the fasti)'],
    still: 10,
  }),

  stage('dance', 15, {
    into: { kind: 'dip' },
    set: boards({ light: { from: 'right', strength: 1.15 } }),
    camera: { ...pushIn({ pos: [-0.4, 1.6, 7.6], look: [-0.4, 1.35, -4], t1: 15, by: 0.16, fov: 36 }), keep: [8, 4] },
    cast: [
      // three former consuls on a stage at midnight, shaking
      fig({ kit: 'senator', v: { seat: 'curule', age: 'old' }, seed: 11 }, [-3.3, 0, -4.1], { pose: 'sit', motion: { kind: 'tremble', amount: 0.012 } }),
      fig({ kit: 'senator', v: { seat: 'curule' }, seed: 12 }, [-1.95, 0, -4.3], { pose: 'sit', motion: { kind: 'tremble', amount: 0.012 } }),
      fig({ kit: 'senator', v: { seat: 'curule', age: 'old' }, seed: 13 }, [-0.6, 0, -4.1], { pose: 'sit', motion: { kind: 'tremble', amount: 0.012 } }),
      fig({ kit: 'musician', seed: 2 }, [-4.9, 0, -6.8], { motion: { kind: 'bob', speed: 1.2, amount: 0.03 } }),
      ...DANCE_LAMPS.map((l) => l.cast),
      // and in he comes, dancing
      fig({ kit: 'emperor', v: { dress: 'robe', age: 'young', seat: 'none' }, seed: 9 }, [k(0, [6.8, 0, -3.6]), k(8.6, [6.8, 0, -3.6]), k(10, [2.2, 0, -3.6], 'out'), k(12.6, [1.6, 0, -3.6]), k(14.6, [7.2, 0, -3.6], 'in')], {
        pose: 'cheer',
        face: -1,
        motion: { kind: 'spin', speed: 0.75 },
        show: [k(0, 0), k(8.5, 0), k(8.8, 1, 'linear')],
      }),
      wings([3.7, 0, -1.4]),
    ],
    fx: DANCE_LAMPS.map((l) => l.light),
    captions: [
      say(0.8, 6.7, 'Three former consuls get a summons to the palace one night. They come prepared to die.'),
      say(7.9, 7, 'He seats them on a stage. To flutes and clappers, he sweeps in, dances for them and goes.'),
    ],
    sources: ['Suetonius, Caligula 54.2'],
  }),
];
