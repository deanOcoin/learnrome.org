import { army, crowd, dolly, far, fig, fx, ground, k, pushIn, say, stage } from '../../../stage/dsl';
import type { Scene, SetSpec, Vec3 } from '../../../stage/script';
import { boards, curtainUp, LEGION, legion, people, wings } from './stagecraft';

/**
 * acts one and two: the boots that named him, the Rhine camp, the adored new emperor, and the
 * illness after which the stories change.
 */

const HOOK_CAM: Vec3 = [0.1, 0.42, 1.25];

const CAMP: SetSpec = {
  sky: { preset: 'morning', clouds: 0.35, sun: { az: 150, el: 24 } },
  ground: ground('grass', { river: { at: -95, width: 36, along: 'z' } }),
  far: [far('camp', -60, { h: 5 }), far('forest', -150, { seed: 4 }), far('hills', -520, { seed: 3 })],
  fog: { density: 0.3 },
  light: { from: 'right', strength: 1.1 },
};

const RANK = army(LEGION, [-1.5, 0, -3.6], 12, { kind: 'stand', pose: 'stand', shape: 'line', gap: [1.35, 1], seed: 5, jitter: 0.25, variants: legion(4) });

export const RISE: readonly Scene[] = [
  // the hook: a bare stage, one light, a soldier's boots cut for a toddler beside a grown man's
  stage('boots', 12.4, {
    chapter: 'Little boot',
    set: boards({ light: { from: 'left', strength: 1.3 } }),
    camera: { ...pushIn({ pos: HOOK_CAM, look: [0.12, 0.23, -1.2], t1: 12.4, by: 0.22, fov: 34 }), keep: [1.7, 0.9] },
    cast: [fig('caligae', [0.05, 0, -1.2], { h: 0.3 }), fig({ ...LEGION, seed: 3 }, [0.95, 0, -1.55], { face: -1 })],
    fx: [
      curtainUp(HOOK_CAM, { ahead: 1.3, width: 6, height: 3.2, folds: 12, delay: 0.5, time: 2.8 }),
      fx('light-shaft', [0.05, 6, -1.2], { angle: 3, length: 6.2, width: 1.1, shafts: 1, strength: 0.8, colour: 'footlight' }),
      fx('glow', [0.05, 0.12, -1.2], { size: 1.6, colour: 'footlight', strength: 0.6, flicker: 0.1 }),
    ],
    captions: [
      say(2.7, 5.1, "A pair of soldier's boots, small enough for a two-year-old."),
      say(8.2, 3.5, "Their owner is Rome's third emperor."),
    ],
    sources: ['Suetonius, Caligula 9', 'Tacitus, Annals 1.41'],
    still: 8,
  }),

  stage('rhine', 15, {
    set: CAMP,
    camera: { ...dolly({ from: [-5.2, 1.1, 6.6], to: [1.6, 1.2, 6.2], look: [[-4.2, 0.95, -1.4], [2.2, 1.15, -1.4]], t1: 15, fov: 38 }), keep: [6.5, 3.5] },
    cast: [
      fig({ kit: 'tent', v: { kind: 'command' } }, [5.2, 0, -13], { face: -1 }),
      fig('eagle-standard', [-1.5, 0, -6.5], { h: 3.4 }),
      // the men who made him their mascot, a rank of giants to a boy of two
      RANK,
      crowd(LEGION, [3, 0, -7.5], 9, { cheer: true, spread: 1.6, seed: 12, variants: legion(3, 20) }),
      fig({ kit: 'general', v: { helmet: false }, seed: 7 }, [4.6, 0, -1.9], { face: -1 }),
      fig({ kit: 'woman', v: { veil: true }, seed: 4 }, [5.6, 0, -2.5], { face: -1 }),
      // the boy, marching in step
      fig('boy-soldier', [k(0, [-6.2, 0, 0.3]), k(15, [2.4, 0, 0.3], 'linear')], { pose: 'march', motion: { kind: 'march', speed: 1.15 } }),
    ],
    captions: [
      say(0.8, 6.7, 'The boy grows up in the camps along the Rhine. His father Germanicus commands the legions there.'),
      say(7.9, 7, "He wears a soldier's uniform down to his tiny boots. The men call him Caligula, little boot."),
    ],
    sources: ['Tacitus, Annals 1.31, 1.40-41', 'Suetonius, Caligula 8-9'],
  }),

  // the same camp: the camera finds a young officer standing apart
  stage('chaerea', 8.2, {
    into: { kind: 'cut' },
    set: CAMP,
    camera: { ...pushIn({ pos: [-9.4, 1.7, 5.2], look: [-8.6, 1.5, -1], t1: 8.2, by: 0.22, fov: 34 }), keep: [5, 3.5] },
    cast: [fig({ kit: 'centurion', seed: 41 }, [-8.6, 0, -1.2], { face: 1 }), RANK, fig('eagle-standard', [-1.5, 0, -6.5], { h: 3.4 })],
    captions: [
      say(0.7, 6.9, 'Tacitus singles out a young officer on the Rhine for his ferocity. His name is Cassius Chaerea.'),
    ],
    sources: ['Tacitus, Annals 1.32'],
  }),

  // Rome as a stage set of flats: a temple, a basilica and the senate house, all standing in 37
  stage('accession', 14.6, {
    chapter: 'The darling of Rome',
    set: {
      sky: { preset: 'afternoon', clouds: 0.25 },
      ground: ground('stone'),
      far: [far('hills', -500, { seed: 6 }), far('mountains', -2400, { seed: 3 })],
      fog: { density: 0.25 },
      weather: { kind: 'petals', amount: 0.6 },
      light: { from: 'left', strength: 1.1 },
    },
    camera: { ...pushIn({ pos: [0, 1.9, 10], look: [0.2, 1.8, -3], t1: 14.6, by: 0.22, fov: 38 }), keep: [8, 4.5] },
    cast: [
      fig('temple-roman', [3, 0, -46], { h: 17, flat: true }),
      fig('basilica', [-30, 0, -44], { h: 16, flat: true }),
      fig('curia', [25, 0, -42], { h: 14, flat: true }),
      crowd('crowd-person', [-5.6, 0, -4.4], 18, { cheer: true, spread: 0.95, seed: 3, variants: people(8, 0) }),
      crowd('crowd-person', [5.8, 0, -4.2], 18, { cheer: true, spread: 0.95, seed: 8, variants: people(8, 10) }),
      crowd('crowd-person', [0.4, 0, -10], 26, { cheer: true, spread: 1.25, seed: 17, variants: people(8, 20) }),
      fig({ kit: 'emperor', v: { dress: 'toga', age: 'young', seat: 'none' }, seed: 9 }, [k(0, [-2.6, 0, -1.6]), k(14.6, [1.2, 0, -1.6], 'linear')], { pose: 'walk', motion: { kind: 'walk', speed: 0.3 } }),
      wings([-4.5, 0, -0.6]),
    ],
    fx: [curtainUp([0, 1.9, 10], { ahead: 4.2, width: 18, height: 10 })],
    captions: [
      say(1.4, 6.5, 'Tiberius dies in March 37. Rome adores its new emperor Gaius, son of Germanicus.'),
      say(8.3, 5.8, 'Their star, their chick, their baby. So the crowds call him, Suetonius says.'),
    ],
    sources: ['Suetonius, Caligula 13-14', 'Philo, Embassy to Gaius 8-13', 'Cassius Dio 59.6'],
  }),

  stage('illness', 15.4, {
    into: { kind: 'dip' },
    set: {
      sky: { preset: 'night', stars: 0.8, moon: { az: -22, el: 24, phase: 0.45 } },
      ground: ground('stone'),
      far: [far('hills', -700, { seed: 2 })],
      fog: { density: 0.3 },
      light: { from: 'right', strength: 0.9 },
    },
    camera: { ...dolly({ from: [-3, 1.35, 7.2], to: [1.5, 1.9, 10.5], look: [[0, 3.4, -30], [0.5, 4.2, -30]], t1: 15.4, fov: 40 }), keep: [14, 6] },
    cast: [
      // the palace up on its hill, lit, and the city keeping watch below it
      fig('palace', [3, 0, -150], { h: 40, flat: true }),
      crowd('crowd-person', [0, 0, -6.5], 30, { spread: 1.1, seed: 21, pose: 'stand', variants: people(10, 30) }),
      crowd('crowd-person', [-1, 0, -12], 22, { spread: 1.35, seed: 22, pose: 'kneel', variants: people(8, 50) }),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn' }, [-3.4, 0, -6.2]),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 2 }, [2.6, 0, -7.6]),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 3 }, [0.4, 0, -12.6]),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 4 }, [-5.6, 0, -13.2]),
      wings([-6.4, 0, -1.4]),
    ],
    fx: [
      fx('glow', [-3.4, 2.1, -6.2], { size: 3.4, colour: 'fire', strength: 0.7, flicker: 0.5 }),
      fx('glow', [2.6, 2.1, -7.6], { size: 3.4, colour: 'fire', strength: 0.7, flicker: 0.5 }),
      fx('glow', [0.4, 2.1, -12.6], { size: 3, colour: 'fire', strength: 0.6, flicker: 0.5 }),
      fx('glow', [-5.6, 2.1, -13.2], { size: 3, colour: 'fire', strength: 0.6, flicker: 0.5 }),
      fx('smoke', [-3.4, 2.1, -6.2], { size: 0.25, height: 2.4, rise: 0.52, wind: 0.18, amount: 0.22, colour: 'ash' }),
      fx('smoke', [2.6, 2.1, -7.6], { size: 0.3, height: 2.8, rise: 0.54, wind: 0.18, amount: 0.2, colour: 'ash' }),
      fx('glow', [3, 16, -150], { size: 44, colour: 'ember', strength: 0.3, flicker: 0.15 }),
    ],
    captions: [
      say(0.8, 6.6, "Seven months later he's desperately ill. Crowds stand watch all night outside the palace."),
      say(7.8, 7, 'He gets well. Within a year his cousin Gemellus and the prefect Macro are forced to die, Philo says.'),
    ],
    sources: ['Philo, Embassy to Gaius 14-21, 22-65', 'Suetonius, Caligula 14.2, 23.3, 26.1', 'Cassius Dio 59.8, 59.10'],
  }),
];
