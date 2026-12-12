import { crowd, fig, globe, k, say, stage, view } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { HERCULES, ROME } from './look';

/**
 * Hercules: the colossus by the amphitheatre given his head, a club and a bronze lion; then Rome
 * renamed for him on the globe, and the year's months after his names.
 */

export const HERCULES_SCENES: readonly Scene[] = [
  stage('colossus', 15.6, {
    chapter: 'Hercules',
    into: { kind: 'dip', dur: 1 },
    set: {
      sky: { preset: 'afternoon', sun: { az: -50, el: 20 }, clouds: 0.2 },
      ground: { kind: 'stone' },
      fog: { density: 0.22 },
      far: [{ kind: 'city', z: -600, h: 60, v: { city: 'rome' }, seed: 7 }],
      light: { from: 'left', strength: 1.1 },
    },
    // the man in the street first, in his lion's skin; then back and up to the bronze face that is now his
    camera: {
      keys: [
        k(0, view([-6.8, 1.5, -2.2], [-5.6, 1.65, -8], 40)),
        k(6.8, view([-4.4, 1.55, -2], [-3.4, 1.7, -8], 40), 'inOut'),
        k(11.4, view([-1.2, 1.8, 5.4], [-2.4, 10, -30], 44), 'inOut'),
        k(15.6, view([-0.6, 2.2, 5], [-2.8, 16, -30], 44), 'inOut'),
      ],
      keep: [4, 3.6],
    },
    cast: [
      fig('colosseum', [40, 0, -130], { face: -1 }),
      fig({ kit: 'commodus-emperor', v: { dress: 'bronze', holds: 'club' }, seed: 1 }, [-3, 0, -30], { h: 30 }),
      // the bronze lion at its feet, on the plinth
      fig('lion', [1.6, 3.75, -29.6], { h: 4.2, pose: 'stand', face: -1 }),
      // people in the street looking up, and the man himself going by, dressed as the statue is
      crowd('citizen', [5, 0, -13], 10, { spread: 1.6, seed: 81, pose: 'point' }),
      crowd('crowd-person', [-8, 0, -14], 8, { spread: 1.5, seed: 82 }),
      fig(HERCULES, [k(0, [-7.4, 0, -8]), k(15.6, [-1.2, 0, -8], 'linear')], { pose: 'walk', motion: { kind: 'walk', speed: 0.4 } }),
    ],
    captions: [
      say(0.8, 6.8, "He calls himself Hercules, son of Jupiter, Herodian says, and goes about in a lion's skin with a club."),
      say(8.2, 6.8, 'On the colossus by the amphitheater he puts his own head, Dio says, with a club and a bronze lion.'),
    ],
    still: 13,
    sources: ['Herodian 1.14.8', 'Cassius Dio 73.15.2-6 and 73.22.3', 'Historia Augusta, Commodus 17.9-10'],
  }),

  globe('colonia', 14, {
    into: { kind: 'fade', dur: 1 },
    year: 192,
    roman: 'commodus-180ce',
    shots: [k(0, { at: [16, 40.5], d: 1.25 }), k(8, { at: [12.8, 41.8], d: 0.34 }, 'inOut'), k(14, { at: [12.55, 41.88], d: 0.13 }, 'inOut')],
    marks: [{ id: 'colonia', at: ROME, text: 'Colonia Commodiana', glyph: 'crown', from: 3.6 }],
    lit: [{ target: { region: 'latium' }, from: 4.4, ink: 'accent' }],
    names: 'story',
    // close over Rome, its new name on it
    still: 12,
    captions: [
      say(0.6, 6.4, 'He renames Rome itself Colonia Commodiana, his colony, Dio says, and the legions Commodian.'),
      say(7.4, 6.4, 'The months take his twelve names: Amazonius, Invictus, Felix, Pius, Herculeus and the rest.'),
    ],
    sources: ['Cassius Dio 73.15.2-5', 'Historia Augusta, Commodus 8.6-9 and 11.8'],
  }),
];
