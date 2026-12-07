import { army, crowd, dolly, fig, fx, k, keys, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec3 } from '../../../stage/script';

/**
 * the favourites who ran the empire while he played: Perennis, then Cleander, the freed slave
 * who sold the consulships outside the senate house; and the hungry crowd of 190 that marched on
 * the emperor's villa and got Cleander given up to it.
 */

const CLEANDER: ArtRef = { kit: 'emperor', v: { dress: 'robe', crown: 'none', beard: 'short', age: 'grown', seat: 'curule' }, seed: 31 };

export const FAVOURITES: readonly Scene[] = [
  stage('consuls', 14.6, {
    chapter: 'Others rule for him',
    into: { kind: 'dip', dur: 1 },
    set: {
      sky: { preset: 'afternoon', sun: { az: -40, el: 18 }, clouds: 0.25 },
      ground: { kind: 'stone' },
      fog: { density: 0.25 },
      far: [{ kind: 'city', z: -520, h: 60, v: { city: 'rome' }, seed: 4 }],
      light: { from: 'left', strength: 1.05 },
    },
    // along the queue to its head, where the seller sits: on a phone he is in frame by the time he is named
    camera: { ...dolly({ from: [0.6, 1.5, 1.8], to: [-2.1, 1.45, 2.1], look: [[0.4, 1.8, -6.5], [-2.3, 1.7, -6.5]], t1: 14.6, fov: 38 }), keep: [5.4, 3.4] },
    cast: [
      // the senate house behind, and the man who sells its seats in front of it
      fig('curia', [-3, 0, -40], { h: 22 }),
      fig('basilica', [36, 0, -70], { face: -1 }),
      fig(CLEANDER, [-3.4, 0, -6.4], { pose: 'sit', face: 1 }),
      fig({ kit: 'chest', v: { open: true } }, [-4.7, 0, -6.9]),
      fig('coin-pile', [-1.9, 0, -5.7], { h: 0.5 }),
      // the queue of men who want to be consul, the first holding out his purse
      fig({ kit: 'senator', seed: 61 }, [-0.4, 0, -6.6], { pose: 'raise', face: -1 }),
      army('senator', [4.6, 0, -7.4], 6, { kind: 'stand', shape: 'line', gap: [1.25, 0.6], pose: 'stand', face: -1, jitter: 0.3, seed: 62, variants: [{ kit: 'senator', seed: 63 }, { kit: 'senator', v: { age: 'old' }, seed: 64 }, { kit: 'senator', seed: 65 }] }),
      crowd('citizen', [2, 0, -18], 10, { spread: 1.8, seed: 66 }),
    ],
    captions: [
      say(0.8, 6.8, 'He leaves the work to favourites: first the guard prefect Perennis, then Cleander, a freed slave.'),
      say(8.2, 6.3, 'Cleander sells offices, Dio says, so briskly that the year 190 has twenty-five consuls.'),
    ],
    still: 11,
    sources: ['Cassius Dio 73.9-12', 'Herodian 1.8-1.12', 'Historia Augusta, Commodus 6.9'],
  }),

  stage('riot', 15.8, {
    into: { kind: 'dip', dur: 1 },
    set: {
      sky: { preset: 'afternoon', sun: { az: 50, el: 12 }, clouds: 0.3 },
      ground: { kind: 'dry' },
      fog: { density: 0.35 },
      weather: { kind: 'dust', amount: 0.4 },
      far: [
        { kind: 'hills', z: -700, h: 70, seed: 9 },
        { kind: 'mountains', z: -2600, h: 500, seed: 3 },
      ],
      light: { from: 'right', strength: 1.05 },
    },
    camera: { ...dolly({ from: [-5, 1.5, 4], to: [0, 1.6, 3.5], look: [[-4, 2.2, -14], [0.4, 2.4, -14]], t1: 15.8, fov: 40 }), keep: [10, 5] },
    cast: [
      // the emperor's villa on the Appian Way, an aqueduct striding past behind it
      fig('villa', [14, 0, -44], { h: 11, face: -1 }),
      fig('aqueduct', [-30, 0, -120], { h: 18 }),
      fig('tree-pine', [-9, 0, -36], { h: 13 }),
      fig('tree-cypress', [26, 0, -40], { h: 14 }),
      // the crowd coming up the road, shouting for Cleander
      army('crowd-person', [-19, 0, -11], 24, { kind: 'run', speed: 1.6, dir: [1, 0, 0], shape: 'scatter', gap: [1.5, 1.4], jitter: 0.6, seed: 71, to: 9 }),
      army('crowd-person', [-4.6, 0, -11], 24, { kind: 'stand', pose: 'raise', shape: 'scatter', gap: [1.5, 1.4], jitter: 0.6, seed: 71, from: 9, to: 13.4, show: [k(12.4, 1), k(13.4, 0)] }),
      // and once he has given Cleander up, they turn and go home (motion runs from the scene's start, hence the far start)
      army('crowd-person', [-4.6 + 1.1 * 12.4, 0, -11], 24, { kind: 'walk', speed: 1.1, dir: [-1, 0, 0], face: -1, shape: 'scatter', gap: [1.5, 1.4], jitter: 0.6, seed: 71, from: 12.4, show: [k(12.4, 0), k(13.4, 1)] }),
      // Cleander's horsemen ride out at them, then go back
      army('cavalry', [23.4, 0, -16], 8, { kind: 'gallop', rows: 2, gap: [2.6, 2.6], speed: 3, dir: [-1, 0, 0], face: -1, seed: 73, to: 7 }),
      army('cavalry', [2.4, 0, -16], 8, { kind: 'stand', pose: 'stand', rows: 2, gap: [2.6, 2.6], face: -1, seed: 73, from: 7, to: 13.4, show: [k(12.4, 1), k(13.4, 0)] }),
      army('cavalry', [2.4 - 1.2 * 12.4, 0, -16], 8, { kind: 'walk', rows: 2, gap: [2.6, 2.6], speed: 1.2, dir: [1, 0, 0], face: 1, seed: 73, from: 12.4, show: [k(12.4, 0), k(13.4, 1)] }),
    ],
    fx: [fx('dust-cloud', keys<Vec3>([0, [-18, 0, -13]], [9, [-4, 0, -13]]), { width: 20, size: 2.2, amount: 0.45, drift: 1 }), fx('dust-cloud', keys<Vec3>([0, [24, 0, -17]], [7, [4, 0, -17]]), { width: 14, size: 2.4, amount: 0.5, drift: -1 }, { to: 9 })],
    captions: [
      title(0.6, 3.4, 'Outside Rome, 190'),
      say(1.2, 6.6, 'The bread runs short, and the crowd blames Cleander. They march on the emperor at his villa.'),
      say(8.6, 6.8, 'Dio says it is his mistress Marcia who tells him. He has Cleander killed, and the crowd goes home.'),
    ],
    still: 9.6,
    sources: ['Cassius Dio 73.13', 'Herodian 1.12-1.13'],
  }),
];
