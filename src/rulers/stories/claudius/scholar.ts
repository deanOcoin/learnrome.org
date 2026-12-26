import { aside, card, fig, fx, ground, k, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';

/**
 * the scholar: first person at his desk by lamplight, the histories that are lost, and the three
 * letters he gave the alphabet, which outlived him only on bronze.
 */

export const SCHOLAR: readonly Scene[] = [
  stage('study', 15, {
    chapter: 'The scholar',
    set: {
      sky: { preset: 'interior', sun: { az: -120, el: 30 } },
      ground: ground('floor'),
      fog: { density: 0.25 },
      light: { from: 'left', strength: 1.2 },
    },
    // first person: his own hand at the page, the shelves of his books beyond the lamp
    camera: {
      keys: [k(0, { pos: [0, 1.5, 3.4], look: [0, 2.1, -6], fov: 48 }), k(15, { pos: [0, 1.48, 3], look: [0.25, 2.05, -6], fov: 47 }, 'inOut')],
      rig: { kind: 'stand', amount: 0.2, hold: [{ kit: 'claudius-hold-history', pose: 'write' }] },
      keep: [3.6, 2.4],
    },
    cast: [
      fig('library', [-2.6, 0, -4.4], { h: 4.6, flat: true }),
      fig('library', [7.4, 0, -4.6], { h: 4.6, flat: true }),
      fig({ kit: 'lampstand', pose: 'burn' }, [-2.4, 0, -1.2], { h: 2 }),
    ],
    fx: [
      fx('glow', [-2.4, 1.95, -1.2], { size: 3.6, colour: 'fire', strength: 0.7, flicker: 0.35 }),
      fx('light-shaft', [4.5, 7, -3.5], { angle: -24, length: 9, width: 1.6, strength: 0.3, shafts: 2 }),
    ],
    captions: [
      say(0.8, 6.9, "He limps and stammers. The family keeps him out of sight. To his mother he's a monster nature never finished."),
      // that they are lost is said once, at the end, as the curtain closes on his books. Livy
      // urged on the Latin history of his youth (41.1); the Greek ones came apart from it (42.2)
      say(8, 6.9, 'Livy encourages him to write history. In Greek he writes twenty books on the Etruscans and eight on Carthage.'),
    ],
    sources: ['Suetonius, Claudius 2-4 and 41-42', 'Cassius Dio 60.2'],
  }),

  card('letters', 13.6, {
    into: { kind: 'ink', dur: 1.2 },
    card: { title: 'Three new letters', emblem: { kit: 'claudius-letters' } },
    captions: [
      say(0.6, 7, 'As emperor he adds three letters to the alphabet. Tacitus says they fall out of use when his reign ends.'),
      // in the order the tablet shows them, left to right
      aside(7.9, 5.7, 'Turned F for consonant u. Reversed C for ps. Half H sounds somewhere between i and u.'),
    ],
    sources: ['Tacitus, Annals 11.13-14', 'Suetonius, Claudius 41.3', 'Quintilian, The Orator’s Education 1.7.26'],
  }),
];
