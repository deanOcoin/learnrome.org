import { army, crowd, dolly, fig, pushIn, quote, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';

/** Rome, 46 to 44: the triumphs, the calendar, the dictatorship for life and the crown refused */

export const ROME_SCENES: readonly Scene[] = [
  stage('triumph', 18.6, {
    chapter: 'Caesar is made dictator for life',
    set: {
      sky: { preset: 'afternoon', sun: { az: -24, el: 5 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.3 },
      far: [{ kind: 'city', z: -650, h: 70, v: { city: 'rome', era: 'republic' }, seed: 2 }],
      light: { from: 'left' },
    },
    camera: dolly({ from: [-8, 1.3, 8], to: [3, 1.5, 7.5], look: [[-7, 2.6, -14], [4, 2.8, -14]], t1: 18.6, fov: 38 }),
    cast: [
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [-24, 0, -62]),
      fig('basilica', [46, 0, -120], { face: -1 }),
      // the general in his chariot behind four white horses, his army marching after him
      fig({ kit: 'chariot', v: { kind: 'triumph' } }, [-13, 0, -10], { pose: 'walk', motion: { kind: 'walk', speed: 1.1, dir: [1, 0, 0] } }),
      army({ kit: 'legionary', v: { era: 'republic' } }, [-30, 0, -11], 36, { kind: 'march', rows: 3, gap: [1.4, 1.5], speed: 1.1, variants: [{ kit: 'legionary', v: { era: 'republic' } }, { kit: 'legionary', v: { era: 'republic', carry: 'signum' } }], seed: 61 }),
      // the crowd along the Sacred Way
      crowd('crowd-person', [0, 0, -22], 44, { cheer: true, spread: 1.4, seed: 62 }),
      crowd('crowd-person', [-11, 0, -3.5], 10, { cheer: true, spread: 1.2, seed: 63 }),
      crowd('crowd-person', [11, 0, -4], 10, { cheer: true, spread: 1.2, seed: 64 }),
    ],
    captions: [
      say(0.8, 4.8, '46 BCE: four triumphs, for Gaul, Egypt, Pontus and Africa.'),
      quote(6, 5.2, 'Romans, lock up your wives. We bring the bald adulterer.', "his soldiers' song in the Gallic triumph (Suetonius, Caesar 51)"),
      say(11.6, 6.8, 'He also mends the calendar: 46 BCE runs to 445 days, and from then on a year is 365 days and a quarter.'),
    ],
    sources: ['Suetonius, Caesar 37, 40 and 49-51', 'Plutarch, Caesar 55', 'Censorinus, The Birthday 20.8', 'Macrobius, Saturnalia 1.14'],
  }),

  stage('perpetuo', 21.6, {
    into: { kind: 'iris', dur: 1.4 },
    // a cutaway to the coin itself, his head in silver: the first living Roman's on Rome's money
    style: 'coin',
    set: { sky: { preset: 'interior' }, ground: { kind: 'none' }, fog: { density: 0 } },
    camera: pushIn({ pos: [0, 0, 10], look: [0, 0, 0], t1: 21.6, by: 0.08, fov: 30 }),
    cast: [fig({ kit: 'coin', v: { beard: 'none', hair: 'short', crown: 'laurel', nose: 'hooked', age: 'old', face: 'lean', metal: 'silver' } }, [0, 0, 0], { h: 7.4, flat: true })],
    captions: [
      say(0.8, 6.4, "Early in 44 he is made dictator for life. His head goes on the coins, the first living Roman's."),
      say(7.6, 6.6, 'Of all his honours, Suetonius says, he liked best the right to wear a laurel wreath. He was going bald.'),
      say(14.6, 6.8, 'At a festival in February, Antony offers him a crown three times. The crowd groans, and he refuses it.'),
    ],
    sources: ['Suetonius, Caesar 45 and 76-79', 'Cicero, Philippics 2.84-87', 'Plutarch, Caesar 57 and 61', 'Crawford, Roman Republican Coinage 480'],
  }),
];
