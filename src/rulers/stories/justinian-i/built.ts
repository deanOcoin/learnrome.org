import { card, fig, fx, k, say, stage, title, view } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { wall } from './look';

/**
 * what he built after the riot: the new Hagia Sophia, walked into in first person and looked up
 * at, and the law, boiled down from a thousand years of jurists into the books still read today.
 */

// the church's inside, looking east: the great arch, the half-dome, the dome on its forty windows
const NAVE_Z = -50;

export const BUILT: readonly Scene[] = [
  stage('dome', 18, {
    chapter: 'The dome and the law',
    into: { kind: 'fade', dur: 1.4 },
    still: 13.4,
    set: wall({ ground: { kind: 'marble', tint: 'smalt-silver' } }),
    // first person: in at the west door, along the nave, and the eyes go up to the dome
    camera: {
      keys: [
        k(0, view([0, 1.65, 8], [0, 13, NAVE_Z], 50)),
        k(7, view([0, 1.65, 0], [0, 18, NAVE_Z], 50), 'inOut'),
        k(14, view([0, 1.65, -8.5], [0, 29, NAVE_Z], 54), 'inOut'),
        k(18, view([0, 1.65, -10], [0, 30, NAVE_Z], 54), 'inOut'),
      ],
      rig: { kind: 'walk', amount: 0.5 },
      keep: [24, 30],
    },
    cast: [
      fig('justinian-i-dome', [0, 0, NAVE_Z], { h: 60, flat: true }),
      // the lamps hung low on their chains over the floor
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' }, pose: 'burn' }, [-4.6, 0, -2]),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' }, pose: 'burn', seed: 2 }, [4.6, 0, -5]),
    ],
    fx: [
      // daylight through the ring of windows, falling across the nave
      fx('light-shaft', [-10, 44, NAVE_Z + 4], { angle: -24, length: 50, width: 4, strength: 0.3, colour: 'smalt-gold-light', shafts: 5 }),
      fx('light-shaft', [10, 44, NAVE_Z + 4], { angle: 24, length: 50, width: 4, strength: 0.3, colour: 'smalt-gold-light', shafts: 5 }),
      fx('glow', [-4.6, 2.3, -2], { size: 2.6, colour: 'fire', strength: 0.6, flicker: 0.3 }),
      fx('glow', [4.6, 2.3, -5], { size: 2.6, colour: 'fire', strength: 0.6, flicker: 0.3 }),
    ],
    captions: [
      title(0.6, 3.4, 'Hagia Sophia, 27 December 537'),
      say(1.2, 6, 'Weeks after the riot he begins a new Hagia Sophia. In under six years it is finished.'),
      say(7.8, 7, 'Its golden dome, Procopius writes, seems not to rest on stone at all, but to hang from heaven.'),
    ],
    sources: ['Procopius, Buildings 1.1.20-78 (the dome hung from heaven at 1.1.46)', 'Paul the Silentiary, Description of Hagia Sophia', 'Chronicon Paschale, years 532 and 537', 'Robert Mark and Ahmet Cakmak, Hagia Sophia from the Age of Justinian to the Present (1992)'],
  }),

  card('law', 14.8, {
    into: { kind: 'fade', dur: 1.2 },
    card: {
      emblem: { kit: 'justinian-i-codex' },
      figure: {
        value: '150,000 lines',
        label: 'kept in the Digest, out of some 2,000 books of the jurists running to more than 3,000,000, by Justinian’s own count',
        note: 'He says so in Tanta, the law of 533 that put the Digest in force.',
      },
    },
    captions: [
      say(0.8, 6.8, 'Tribonian and his lawyers boil a thousand years of Roman law down into the Code, Digest and Institutes.'),
      say(8, 6.6, 'Found again in Italy five centuries later, they become the base of the law across much of Europe.'),
    ],
    still: 10.5,
    sources: ['Justinian, constitution Tanta (Digest, preface) 1', 'Justinian, constitutions Deo auctore and Imperatoriam', 'Peter Stein, Roman Law in European History (1999)'],
  }),
];
