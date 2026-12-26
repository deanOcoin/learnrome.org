import { army, fig, k, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { DRACO, EAGLE, GALLIENUS, LEGIONARY, rock, VALERIAN, VEXILLUM } from './look';

/**
 * the hook: the cliff at Naqsh-e Rustam, the old Persian kings' tombs high in it and, below, the
 * relief Shapur had cut of his greatest day. then back to 253 and the old senator the soldiers
 * made emperor, his son beside him: a Roman pair hand in hand, the gesture the cliff will answer.
 */

export const OPENING: readonly Scene[] = [
  stage('relief', 15, {
    chapter: 'The cliff',
    into: { kind: 'fade', dur: 1.2 },
    // no ground line: the cliff itself is the field the panel is cut in
    set: rock({ ground: { kind: 'none' } }),
    // from the whole cliff, its tombs high up, down and in to the king and the two Romans
    camera: {
      keys: [
        k(0, { pos: [1.4, 8, 50], look: [1.4, 10.5, -60], fov: 44 }),
        k(15, { pos: [0.9, 1.6, 4.9], look: [0.9, 1.45, -2], fov: 40 }, 'inOut'),
      ],
      keep: [4.8, 3.6],
    },
    cast: [
      // sunk, so from where the camera ends its foot lines up with the panel's ground
      fig('valerian-cliff', [0, -12, -60], { h: 34, flat: true }),
      fig('valerian-triumph', [0, 0, -2], { flat: true }),
    ],
    captions: [
      title(0.6, 3.6, 'Naqsh-e Rustam, Persia'),
      say(1.4, 6.4, "Shapur I chooses this cliff for a carving of his greatest victory, below the tombs of Persia's old kings."),
      say(8.3, 6.4, 'Shapur grips Valerian by the wrist. No enemy had ever taken a Roman emperor alive before.'),
    ],
    still: 13,
    sources: ['The relief of Shapur I at Naqsh-e Rustam (Naqsh-e Rustam 6)', 'Matthew Canepa, The Two Eyes of the Earth (2009)'],
  }),

  // 253: the Rhine armies hail him on the march; he makes his son emperor with him
  stage('hailed', 15.6, {
    chapter: 'Father and son',
    set: rock(),
    camera: { keys: [k(0, { pos: [-0.8, 1.6, 8.4], look: [-0.4, 1.5, -2], fov: 40 }), k(15.6, { pos: [0.4, 1.4, 6.6], look: [0.1, 1.35, -2], fov: 40 }, 'inOut')], keep: [4.6, 3.6] },
    cast: [
      // the legions behind, cheering, standards up
      army(LEGIONARY, [-0.4, 0, -6.4], 22, { kind: 'stand', pose: 'cheer', rows: 2, gap: [1.15, 1.2], seed: 7, variants: [LEGIONARY, LEGIONARY, EAGLE, LEGIONARY, VEXILLUM, DRACO] }),
      // father and son face each other, hands joined
      fig(VALERIAN, [-0.62, 0, -1.6], { pose: 'point', face: 1 }),
      fig(GALLIENUS, [0.62, 0, -1.6], { pose: 'point', face: -1 }),
      // two of the guard close by, framing them
      fig({ ...LEGIONARY, seed: 3 }, [-3.4, 0, -0.6], { pose: 'stand', face: 1 }),
      fig({ ...VEXILLUM, seed: 5 }, [3.4, 0, -0.6], { pose: 'stand', face: -1 }),
    ],
    captions: [
      say(0.8, 7, '253 CE. The Rhine armies march south under Valerian, a senior senator. On the way they hail him emperor.'),
      say(8.2, 7, 'Valerian makes his son Gallienus emperor alongside him. He leaves Gallienus the west and heads east.'),
    ],
    still: 11,
    sources: ['Zosimus 1.28-30', 'Aurelius Victor, On the Caesars 32', 'Eutropius 9.7'],
  }),
];
