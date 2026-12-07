import { dolly, fig, fx, k, keys, lines, pushIn, quote, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { hall, lamp, NERO_CROWNED, wall } from './look';

/**
 * the Golden House: the park and its lake with the colossus, then the round dining room inside,
 * its painted heavens turning over the guests and its ceiling letting fall flowers.
 */

const DINING_LAMPS = [lamp([-7.6, 0, -7.2], 3, 0.55), lamp([7.8, 0, -7.4], 4, 0.55)];

export const HOUSE: readonly Scene[] = [
  stage('domus', 15.3, {
    chapter: 'The Golden House',
    set: {
      sky: { preset: 'afternoon', sun: { az: -35, el: 14 }, clouds: 0.25 },
      ground: { kind: 'water', tint: 'sea' },
      fog: { density: 0.25 },
      // the lake's far shore, and the hills of the city beyond it
      far: [
        { kind: 'hills', z: -190, h: 14, seed: 2 },
        { kind: 'hills', z: -700, h: 90, seed: 4 },
      ],
      light: { from: 'left', strength: 1.1 },
    },
    camera: { ...dolly({ from: [-8, 2.2, 14], to: [5, 2.6, 12], look: [[-8, 9, -120], [6, 10, -120]], t1: 15.3, fov: 40 }), keep: [60, 26] },
    cast: [
      // seen from the house's own portico
      fig('gallery-column', [0.82, -3.6, -1.4], { on: 'camera', h: 6, face: -1 }),
      // the far shore of his lake, the palace along it and the bronze colossus at its door, towering
      // over the roofs and kept in the middle, where a phone sees it
      fig('palace', [10, 0, -150], { h: 36 }),
      fig('nero-colossus', [-3, 0, -112], { h: 46 }),
      fig('tree-pine', [-26, 0, -100], { h: 16 }),
      fig('tree-cypress', [-52, 0, -104], { h: 18 }),
      fig('tree-cypress', [44, 0, -118], { h: 16 }),
      fig('tree-pine', [60, 0, -126], { h: 18, face: -1 }),
    ],
    captions: lines(
      0.8,
      'On land the fire cleared he lays out the Golden House, a palace and park of more than a hundred acres.',
      // Suetonius rings the lake with buildings like towns; the fields and woods lie beyond it
      'A lake among fields and woods, and at its door a bronze statue of himself over a hundred feet tall.',
    ),
    sources: ['Suetonius, Nero 31', 'Tacitus, Annals 15.42', 'Pliny the Elder, Natural History 34.45'],
  }),

  stage('cenatio', 13.6, {
    into: { kind: 'dip', dur: 1 },
    set: hall({ fog: { density: 0.18 }, weather: { kind: 'petals', amount: keys<number>([0, 0], [5, 0], [7.5, 0.75]) } }),
    // wide enough for the turning heavens overhead and the diners whole above the captions
    camera: { ...pushIn({ pos: [0, 1.3, 7.5], look: [0, 4.3, -10], t1: 13.6, by: 0.08, fov: 54 }), keep: [12, 10] },
    cast: [
      ...wall([0, 0, -10], 'gold'),
      // the painted heavens over the room, turning
      fig('nero-heavens', [0, 9.6, -9.7], { h: 7, flat: true, turn: [k(0, 0), k(13.6, -28, 'linear')] }),
      fig('couch', [-4.8, 0, -5.6]),
      fig('couch', [4.6, 0, -5.8], { face: -1 }),
      fig({ kit: 'crowd-person', seed: 3 }, [-5.4, 0.45, -5.9], { pose: 'sit' }),
      fig({ kit: 'crowd-person', seed: 8 }, [5.2, 0.45, -6.1], { pose: 'sit', face: -1 }),
      fig(NERO_CROWNED, [0.6, 0, -4.2], { pose: keys<string>([0, 'stand'], [8.2, 'raise']), face: -1 }),
      ...DINING_LAMPS.map((l) => l.cast),
    ],
    fx: [...DINING_LAMPS.map((l) => l.light), fx('glow', [0, 9.6, -9.5], { size: 5, strength: 0.35, colour: 'flame', flicker: 0.1 })],
    captions: [
      // Suetonius has the flowers fall from the ivory ceilings of the dining rooms, and the chief of
      // them round and turning; and Nero's word on moving in is that he is housed at last like a man
      ...lines(0.8, 'Ivory ceilings rain flowers, Suetonius says, and the main dining room is round and turns like the sky.'),
      quote(8.4, 4.8, 'At last I am housed like a human being.', 'Nero, moving in (Suetonius, Nero 31)'),
    ],
    sources: ['Suetonius, Nero 31', 'Seneca, Letters 90.15'],
  }),
];
