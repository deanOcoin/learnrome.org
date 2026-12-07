import { fig, k, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { capri, galley, ground, hillsFar, moon, SCREEN, TIBERIUS, waves } from './screen';

const SHIP = galley(-3.7);

/**
 * the hook: Capri's cliff on 18 October 31, the day of the letter, and the old man on the top of it watching the dark
 * across the water for a fire. the story goes back to how he came to be there, and returns to the
 * cliff when the signals are lit (Suetonius says signals; a fire is the one a night would show).
 */

// the summit's edge, where he stands: the headland's anchor at x = 2.6, the cliff's lip 2.4 m left
export const SUMMIT_Y = 3.62;

export const OPENING: readonly Scene[] = [
  stage('cliff', 14.6, {
    chapter: 'The signal',
    set: SCREEN,
    // up the cliff from the sea to the man on its top
    camera: {
      keys: [k(0, { pos: [-0.2, 0.9, 9.6], look: [-0.4, 1.3, -2], fov: 34 }), k(14.6, { pos: [0.3, 2.25, 9.2], look: [0.2, 2.6, -2], fov: 33 }, 'inOut')],
      keep: [7.2, 3.8],
    },
    cast: [
      ...hillsFar(),
      capri([2.6, 0, -2], 5),
      fig(TIBERIUS, [0.5, SUMMIT_Y, -1.95], { h: 0.62, face: -1 }),
      SHIP[0],
      ...waves(-1.2, -0.3, 0.8, -22, 8, 3),
      ...ground('sea', -0.7, 2, -0.12, true),
      moon([-9.5, 8.6, -30], 2.6),
    ],
    fx: [SHIP[1]],
    captions: [
      title(2.4, 3.6, 'Capri, 18 October 31 CE'),
      say(1.2, 6.4, 'High on Capri’s cliffs, the emperor of Rome watches the dark across the water.'),
      say(7.9, 6.6, 'He waits for signals from Rome, Suetonius says, with ships ready below to carry him to his armies.'),
    ],
    sources: ['Suetonius, Tiberius 65', 'Tacitus, Annals 4.67'],
    still: 10,
  }),
];
