import { k, say, stage, title, view } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { baseRelief, LEDGE, RELIEF_Z, tablet } from './look';

/**
 * the hook: the obelisk in the old Hippodrome, the camera coming down its shaft to the base and the
 * relief carved on it in 390, where the emperor stands in his box holding out the wreath.
 */

export const OPENING: readonly Scene[] = [
  stage('base', 12.4, {
    chapter: 'The emperor in his box',
    still: 10.6,
    set: tablet(),
    // down the shaft from its top to the relief, slowing as the box comes into view
    camera: {
      keys: [
        k(0, view([0, 23.5, 12], [0, 23.5, RELIEF_Z], 40)),
        k(1.2, view([0, 23.3, 12], [0, 23.3, RELIEF_Z], 40), 'linear'),
        k(7.2, view([0, LEDGE + 4.6, 9.6], [0, LEDGE + 4.6, RELIEF_Z], 40), 'inOut'),
        k(12.4, view([0, LEDGE + 2.1, 3.2], [0, LEDGE + 2.15, RELIEF_Z], 40), 'inOut'),
      ],
      keep: [8.4, 5.6],
    },
    cast: baseRelief(),
    captions: [
      title(0.6, 3.4, 'Istanbul, the old Hippodrome'),
      say(1.0, 5.4, 'You can still see this Egyptian obelisk. Look down at the marble base, carved in 390.'),
      say(6.8, 5.6, "On the base, Theodosius stands in the emperor's box, holding out the wreath for the winner."),
    ],
    sources: ['The obelisk of Theodosius, Istanbul (At Meydani), its marble base carved about 390', 'Gerda Bruns, Der Obelisk und seine Basis auf dem Hippodrom zu Konstantinopel (1935)'],
  }),
];
