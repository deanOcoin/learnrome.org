import { fig, fx, k, keys, say, stage, title, view } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { nave } from './fall';
import { JANISSARY, SULTAN } from './look';

/**
 * after: Mehmed in Hagia Sophia that afternoon; the legend of the marble emperor, told as a
 * legend; and the coda, the film giving way to the gold of the dome.
 */

export const AFTER: readonly Scene[] = [
  stage('mehmed', 16, {
    chapter: 'After',
    into: { kind: 'fade', dur: 1.4 },
    // the sultan stopping the soldier at the floor, inside the first caption
    still: 6.5,
    set: {
      sky: { preset: 'interior' },
      ground: { kind: 'marble' },
      fog: { density: 0.4 },
      light: { from: 'left', strength: 1.1 },
    },
    // on the floor with him, then up to the dome as the church becomes a mosque
    camera: { keys: [k(0, view([-0.8, 1.6, 15], [0, 8, -60], 46)), k(7.6, view([-0.6, 1.6, 12], [0, 9, -60], 46), 'inOut'), k(16, view([-0.4, 1.7, 9], [0, 34, -60], 50), 'inOut')], keep: [20, 14] },
    cast: [
      ...nave(-62, 'day'),
      fig(SULTAN, [0.5, 0, -4], { face: -1, pose: keys<string>([0, 'stand'], [4.2, 'point']) }),
      fig({ ...JANISSARY, seed: 4 }, [-1.6, 0, -5.4], { pose: 'kneel', face: 1 }),
      fig({ ...JANISSARY, seed: 7 }, [4.6, 0, -11.6], { pose: 'stand', face: -1 }),
      fig({ ...JANISSARY, seed: 9 }, [6, 0, -12.4], { pose: 'stand', face: -1 }),
    ],
    fx: [
      fx('light-shaft', [-8, 44, -50], { angle: 24, length: 52, width: 6, strength: 0.55, colour: 'flame', shafts: 4 }),
      fx('light-shaft', [8, 44, -48], { angle: 18, length: 50, width: 5, strength: 0.4, colour: 'flame', shafts: 3 }),
      fx('glow', [0, 30, -60], { size: 40, strength: 0.3, colour: 'flame', flicker: 0.05 }),
    ],
    captions: [
      title(0.8, 3.6, 'The afternoon of 29 May'),
      say(1.4, 7, 'Doukas says a soldier starts hacking at the floor of Hagia Sophia. Mehmed stops him. The buildings are his.'),
      say(8.8, 6.4, 'He turns the church into a mosque. Later that week the first Friday prayers sound under its dome.'),
    ],
    sources: ['Doukas, History (Mehmed in the Great Church)', 'Tursun Beg, History of the Conqueror', 'Kritoboulos, History of Mehmed the Conqueror 1'],
  }),

  stage('marble', 15, {
    into: { kind: 'fade', dur: 1.4 },
    // the sleeper close, his profile against the light behind him
    still: 13,
    set: {
      sky: { preset: 'moonlit', moon: { az: 24, el: 22, phase: 0.95 }, stars: 0.6, clouds: 0.25 },
      ground: { kind: 'stone' },
      fog: { density: 0.45 },
      weather: { kind: 'mist', amount: 0.4 },
      light: { from: 'right', strength: 0.8 },
    },
    // from the Golden Gate in the moonlight down to the mouth of a cave at its foot, and in to the
    // sleeper while the second caption tells of him: low, so his profile stands against the light
    camera: {
      keys: [
        k(0, view([0, 2.6, 30], [0, 10, -22], 40)),
        k(6.5, view([0, 2, 7], [0, 1.6, -40], 40), 'inOut'),
        k(12.5, view([0, 0.68, -4.6], [0, 0.82, -12], 40), 'inOut'),
        k(15, view([0, 0.66, -5.2], [0, 0.82, -12], 40), 'linear'),
      ],
      keep: [4, 2.4],
    },
    cast: [
      // the gate stands right behind the cave, so its masonry closes the cave at the back
      fig('constantine-xi-golden-gate', [0, 0, -22], { h: 24, flat: true }),
      fig('constantine-xi-cave', [0, 0, -7.6], { h: 6.4, flat: true }),
      fig('constantine-xi-marble', [0, 0, -11.5], { h: 1.4 }),
      fig('rock', [-6.4, 0, -6], { h: 1.4 }),
      fig('bush', [6.2, 0, -6.2], { h: 1.6, face: -1 }),
    ],
    fx: [
      // the light behind him in the cave, so he reads as a profile against it
      fx('glow', [0, 1.1, -13.2], { size: 6.5, strength: 0.75, colour: 'silver', flicker: 0.05 }),
      fx('glow', [0, 0.9, -11.5], { size: 4, strength: 0.3, colour: 'silver', flicker: 0.05 }),
      fx('light-shaft', [0.6, 4, -10], { angle: 10, length: 5, width: 1.6, strength: 0.35, colour: 'silver', shafts: 2 }),
    ],
    captions: [
      say(0.8, 6.6, 'Under Ottoman rule Greeks tell how an angel turned Constantine to marble as his city fell.'),
      say(8, 6.6, 'He sleeps by the Golden Gate in a cave, they say, until the angel wakes him to reclaim Constantinople.'),
    ],
    sources: ['Donald M. Nicol, The Immortal Emperor (1992), on the legend of the marble emperor', 'Nikolaos Politis, Paradoseis (1904)'],
  }),

  stage('dome', 16.5, {
    style: 'gold-mosaic',
    into: { kind: 'fade', dur: 1.8 },
    still: 9,
    set: {
      sky: { preset: 'gold' },
      // a grey floor rather than white marble: an upright phone shows it under the dome, where the
      // captions sit, and white words on white stones were hard to read
      ground: { kind: 'floor' },
      fog: { density: 0.1 },
      light: { from: 'left', strength: 1 },
    },
    // looking up into the dome, rising slowly into its gold
    camera: { keys: [k(0, view([0, 30, 46], [0, 30, -2], 46)), k(16.5, view([0, 30, 34], [0, 30, -2], 46), 'inOut')], keep: [44, 36] },
    // the dome turns slowly overhead, as it does when you stand under it and look up
    cast: [fig('constantine-xi-dome', [0, 30, -2], { h: 36, flat: true, turn: [k(0, 0), k(16.5, 14, 'linear')] })],
    captions: [
      say(1, 6.6, 'From his new Ottoman capital, Constantinople, Mehmed claims the title Kayser-i Rum, Caesar of Rome.'),
      say(8.4, 6.8, 'Rome has had emperors for some 1,480 years, from the first Augustus to the last Constantine.'),
    ],
    sources: ['Halil Inalcik, The Ottoman Empire: The Classical Age 1300-1600 (1973)', 'Anthony Kaldellis, Romanland (2019)', 'Procopius, Buildings 1.1'],
  }),
];
