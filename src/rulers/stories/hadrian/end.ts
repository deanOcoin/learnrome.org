import { fig, k, quote, say, stage, view } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { draft, site } from './look';

/**
 * the end: Baiae in 138, the poem to his soul in first person, a pen on a last sheet (the poem as
 * the Historia Augusta gives it, said to be his); then the coda, his tomb by the Tiber drawn up,
 * and redrawn over the centuries as the castle it became.
 */

const TOMB_AT = [0, 0, -95] as const;

export const END: readonly Scene[] = [
  stage('animula', 21, {
    chapter: 'Little soul',
    into: { kind: 'wipe', dur: 1.4 },
    set: site({
      sky: { preset: 'night', moon: { az: 20, el: 14, phase: 0.6 } },
      ground: { kind: 'stone' },
      far: [
        { kind: 'sea', z: -500, seed: 3 },
        { kind: 'hills', z: -1400, h: 160, seed: 9 },
      ],
    }),
    // first person at a table by the sea, writing
    camera: { keys: [k(0, view([0, 1.25, 4], [0, 0.9, -30], 46)), k(21, view([0, 1.2, 3.2], [0, 0.95, -30], 46), 'inOut')], rig: { kind: 'stand', amount: 0.25, hold: [{ kit: 'hadrian-hold-pen', pose: 'write' }] }, keep: [14, 6] },
    cast: [
      // a crescent reads as the moon on a line drawing; a half moon reads as a letter D
      fig({ kit: 'moon', v: { phase: 'crescent' } }, [-60, 70, -420], { h: 30 }),
      fig('tree-pine', [16, 0, -34], { h: 12, face: -1 }),
    ],
    captions: [
      say(0.8, 6.4, 'Ill for two painful years, he begs for poison or a sword. He dies at Baiae in July 138.'),
      quote(7.4, 6.8, '*Animula vagula blandula*: little soul, little wanderer, little charmer, guest and friend of my body,', 'Hadrian as the Historia Augusta gives it, dying (Hadrian 25.9)'),
      quote(14.4, 6.4, 'where will you go now, to places pale and cold and bare, and make no jokes as you used to?', 'the same poem'),
    ],
    still: 11,
    sources: ['Historia Augusta, Hadrian 24-25', 'Cassius Dio 69.17 and 69.22'],
  }),

  stage('castle', 15, {
    into: { kind: 'wipe', dur: 1.4 },
    set: site({ far: [{ kind: 'city', z: -520, h: 44, v: { city: 'rome' }, seed: 7 }] }),
    camera: { keys: [k(0, view([0, 10, 38], [0, 21, -95], 40)), k(15, view([0, 13, 22], [0, 23, -95], 40), 'inOut')], keep: [86, 50] },
    cast: [fig({ kit: 'bridge', v: { kind: 'stone' } }, [-62, 0, -94], { h: 9 })],
    fx: [
      draft('mausoleum', TOMB_AT, { h: 45, mode: 'up', dur: 4.8, opts: 'kind=hadrian', to: 7.6 }),
      // the centuries redraw it: the tomb goes, the castle comes
      draft('mausoleum', [0, 0, -95.02], { h: 45, mode: 'down', dur: 3.2, opts: 'kind=hadrian', erase: true, from: 7.6 }),
      draft('hadrian-castle', [0, 0, -94.9], { h: 50, mode: 'up', dur: 4, from: 7.8, ghost: 0 }),
    ],
    captions: [
      say(0.8, 6.2, 'Across the Tiber his ashes rest in the great round tomb he built, complete with its own bridge.'),
      say(7.4, 6.6, "The tomb becomes a fortress, then a prison and a refuge for popes. We know it as Castel Sant'Angelo."),
    ],
    still: 13.4,
    sources: ['Historia Augusta, Hadrian 19.11 and Antoninus Pius 5.1', 'Cassius Dio 69.23', 'Procopius, Wars 5.22'],
  }),
];
