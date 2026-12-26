import { crowd, far, fig, fx, ground, k, keys, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene } from '../../../stage/script';

/**
 * the hook, in first person: we are Claudius behind the hanging, seeing only the soldiers' feet
 * go by under its hem, until one pair stops. then the litter to the guard's camp.
 */

/** the guard: Praetorians, shields in purple */
export const GUARD: ArtRef = { kit: 'legionary', v: { shield: 'imperial-purple' } };
const guard = (seed: number): ArtRef => ({ ...GUARD, seed });

// the hanging is a pace in front of his eyes; the room beyond is lit by torches
const HANG_Z = 0;

export const CURTAIN: readonly Scene[] = [
  stage('curtain', 16, {
    chapter: 'Behind the curtain',
    still: 11.5,
    set: {
      sky: { preset: 'interior', sun: { az: 150, el: 40 } },
      ground: ground('marble'),
      fog: { density: 0.3 },
      light: { from: 'right', strength: 1.25 },
    },
    // first person: standing stock still behind the cloth, eyes on the gap under its hem; when it
    // is torn aside he starts back, then falls to his knees and looks up
    camera: {
      keys: [
        k(0, { pos: [0, 1.5, 2.4], look: [0, 0.55, -3], fov: 50 }),
        k(8.2, { pos: [0.02, 1.48, 2.32], look: [0.1, 0.6, -3], fov: 50 }, 'inOut'),
        k(9.3, { pos: [0.08, 1.56, 2.6], look: [0.15, 1.25, -3], fov: 50 }, 'out'),
        k(11.6, { pos: [0.08, 1.56, 2.6], look: [0.2, 1.3, -3], fov: 50 }, 'inOut'),
        k(12.6, { pos: [0.02, 0.98, 2.25], look: [0.3, 1.75, -3], fov: 48 }, 'in'),
        k(16, { pos: [0, 0.96, 2.1], look: [0.3, 1.85, -3], fov: 48 }, 'inOut'),
      ],
      rig: { kind: 'stand', amount: 1.2 },
      // he trembles as the footsteps stop in front of him
      shake: keys([0, 0], [6.4, 0], [7.9, 0.07, 'in'], [8.6, 0.03], [12.6, 0.03], [13.4, 0, 'out']),
      keep: [2.8, 2],
    },
    cast: [
      // soldiers hurrying through the room: only their legs show under the hem
      fig(guard(3), keys([0, [-5.5, 0, -0.9]], [3.6, [5.5, 0, -0.9]]), { pose: 'run', motion: { kind: 'run', speed: 3 }, to: 3.7 }),
      fig(guard(4), keys([1.6, [6, 0, -1.6]], [5.4, [-6, 0, -1.6]]), { pose: 'walk', motion: { kind: 'walk', speed: 3.1 }, face: -1, from: 1.6, to: 5.5 }),
      // the one who stops, and sees the feet
      fig(guard(7), keys([0, [-6, 0, -0.75]], [4.4, [-6, 0, -0.75]], [7.8, [-0.2, 0, -0.75], 'out']), {
        id: 'gratus',
        pose: keys([0, 'walk'], [7.8, 'stand'], [9.4, 'point'], [12.4, 'raise']),
        motion: { kind: 'walk', speed: 1.8 },
      }),
      // the others come running at his shout
      fig(guard(11), keys([10.6, [6.5, 0, -2.6]], [13.2, [1.9, 0, -2.6], 'out']), { pose: keys([0, 'run'], [13.2, 'cheer']), motion: { kind: 'run', speed: 2 }, face: -1, from: 10.6 }),
      fig(guard(12), keys([11.4, [7.5, 0, -3.4]], [14.2, [3.2, 0, -3.4], 'out']), { pose: keys([0, 'run'], [14.2, 'cheer']), motion: { kind: 'run', speed: 2 }, face: -1, from: 11.4 }),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn' }, [2.4, 0, -3.8]),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 2 }, [-3.1, 0, -4.4]),
      // the room's far wall: Gaius's palace, its colonnade and doors
      fig('palace', [0, 0, -40], { h: 20, flat: true }),
    ],
    fx: [
      fx('stage-curtain', [0, 0, HANG_Z], { width: 6, height: 4, hem: 0.72, folds: 7, move: 'part', delay: 8.3, time: 1.1, colour: 'imperial-purple', sway: 0.5, fit: true }),
      fx('glow', [2.4, 2.1, -3.8], { size: 3.6, colour: 'fire', strength: 0.75, flicker: 0.45 }),
      fx('glow', [-3.1, 2.1, -4.4], { size: 3.4, colour: 'fire', strength: 0.7, flicker: 0.45 }),
    ],
    captions: [
      title(0.6, 3.5, 'The palace, 24 January 41'),
      say(1.2, 7, 'Soldiers loot the palace. Caligula lies murdered below. Suetonius says his uncle hides behind this curtain.'),
      say(8.4, 7, 'A soldier sees two feet and draws back the curtain. Claudius falls at his feet. The soldier hails him emperor.'),
    ],
    sources: ['Suetonius, Claudius 10.1-2', 'Josephus, Jewish Antiquities 19.212-220', 'Cassius Dio 60.1.2-3'],
  }),

  // the soldiers carry him off through the streets; the city thinks he is going to his death
  stage('litter', 13, {
    set: {
      sky: { preset: 'overcast', sun: { az: -40, el: 18 }, clouds: 0.55 },
      ground: ground('stone'),
      far: [far('hills', -900, { h: 120, seed: 2 })],
      fog: { density: 0.3 },
      light: { from: 'left', strength: 1.1 },
    },
    // the camera walks with the litter, so it stays in the middle of a phone
    camera: {
      keys: [k(0, { pos: [-10.4, 1.6, 9.5], look: [-9.9, 2.3, -6], fov: 40 }), k(13, { pos: [3.8, 1.7, 9], look: [4.4, 2.4, -6], fov: 40 }, 'linear')],
      keep: [9, 4.6],
    },
    cast: [
      // the palace on its hill behind, where they found him
      fig('palace', [-26, 0, -150], { h: 46, flat: true }),
      fig('insula', [-23, 0, -40]),
      fig({ kit: 'insula', seed: 3 }, [21, 0, -42], { face: -1 }),
      fig({ kit: 'temple-roman', v: { columns: 4 } }, [4, 0, -60], { h: 19 }),
      // the litter on its bearers' shoulders, and the guard round it, at a trot
      fig('claudius-litter', keys([0, [-10.5, 0.98, -3]], [13, [4.3, 0.98, -3], 'linear']), { pose: 'sway', h: 1.9 }),
      fig(guard(21), keys([0, [-12.6, 0, -2.9]], [13, [2.2, 0, -2.9], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 1.14 } }),
      fig(guard(22), keys([0, [-8.4, 0, -2.9]], [13, [6.4, 0, -2.9], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 1.14 } }),
      fig(guard(23), keys([0, [-14.6, 0, -1.6]], [13, [0.2, 0, -1.6], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 1.14 } }),
      fig(guard(24), keys([0, [-7.6, 0, -1.4]], [13, [7.2, 0, -1.4], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 1.14 } }),
      fig({ ...GUARD, v: { shield: 'imperial-purple', carry: 'signum' }, seed: 25 }, keys([0, [-17, 0, -2.4]], [13, [-2.2, 0, -2.4], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 1.14 } }),
      // the street watching, sure it is watching a man led off to die
      crowd('crowd-person', [-2, 0, -9.5], 24, { spread: 1.5, seed: 31, pose: 'stand', variants: ['crowd-person', 'citizen', 'woman'] }),
      crowd('crowd-person', [-9, 0, 3.6], 3, { spread: 1.4, seed: 32, pose: 'point' }),
      crowd('crowd-person', [8.5, 0, 3.4], 3, { spread: 1.4, seed: 33, pose: 'stand' }),
    ],
    captions: [
      say(0.6, 6.7, "A litter bears him through the streets to the guard's camp. Bystanders think he's going to his death."),
      // the figure is Suetonius's (10.4); Josephus gives each man 5,000 drachmas
      say(7.6, 5.4, 'Suetonius says Claudius promises each guardsman 15,000 sesterces. The senate yields.'),
    ],
    sources: ['Suetonius, Claudius 10.2-4', 'Josephus, Jewish Antiquities 19.223-247', 'Cassius Dio 60.1.3-4'],
  }),
];
