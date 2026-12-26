import { army, fig, fx, k, say, stage, title, view } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { AGRIPPINA, BURRUS, cave, GUARD, hall, lamp, NERO_BOY, SENECA, wall } from './look';

/**
 * the hook: a painter's torch under the Esquiline, about 1480, finding the painted rooms of the
 * Golden House; then the same walls new, in 54, behind a boy of sixteen and the two men who
 * steer him.
 */

// the hole the painters came down through is drawn 112 units across the wall's 300: 2.66 m left of
// its middle, at its top
const HOLE: Vec3 = [-2.66, 7.3, -7.7];
// square on to the wall's middle picture, 4.6 m off it: where the hook ends and the court begins
const PICTURE_VIEW: Vec3 = [0, 3.05, -3.4];
const COURT_LAMPS = [lamp([-6.6, 0, -6.4], 1), lamp([7.4, 0, -6.6], 2)];

export const OPENING: readonly Scene[] = [
  stage('grotto', 15, {
    chapter: 'The painted caves',
    set: cave(),
    // drifting along the buried wall to the painter at work by his torch, then in to the picture
    // at the wall's heart, which the next scene finds new
    camera: {
      keys: [
        k(0, view([-4.6, 2.2, 4.2], [-3.6, 3, -8], 44)),
        k(10.6, view([1.4, 2.15, 3.4], [1.8, 2.9, -8], 44), 'inOut'),
        k(15, view(PICTURE_VIEW, [0, 3.05, -8], 40), 'inOut'),
      ],
      keep: [8, 5.5],
    },
    cast: [
      ...wall([0, 0, -8], 'white', { buried: true }),
      // a painter copying what he sees, his torch planted in the fill beside him
      fig({ kit: 'scholar', seed: 14 }, [2.6, 0, -5.4], { face: -1, pose: 'stand' }),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 3 }, [3.7, 0, -5.9]),
      fig({ kit: 'crowd-person', seed: 23 }, [-6.2, 0, -6.4], { pose: 'point', face: 1 }),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 4 }, [-7.1, 0, -6.6]),
    ],
    fx: [
      // the torches' light on the painting
      fx('glow', [3.7, 2.2, -5.9], { size: 7, colour: 'fire', strength: 0.8, flicker: 0.45 }),
      fx('glow', [-7.1, 2.2, -6.6], { size: 6, colour: 'fire', strength: 0.65, flicker: 0.45 }),
      // daylight down the hole in the vault, where the rope hangs
      fx('light-shaft', HOLE, { angle: 6, length: 7.5, width: 1.4, strength: 0.5, colour: 'lime-white', shafts: 2 }),
    ],
    captions: [
      title(0.6, 3.4, 'Rome, about 1480'),
      say(1.2, 6.3, 'Painters with torches lower themselves on ropes into caves beneath the Esquiline hill.'),
      say(7.9, 7, "The torchlight picks out painted rooms. They think these are the Baths of Titus. It's Nero's palace."),
    ],
    sources: ['Giorgio Vasari, Lives of the Artists (Morto da Feltro; Giovanni da Udine)', 'Nicole Dacos, La Découverte de la Domus Aurea et la formation des grotesques à la Renaissance (1969)'],
  }),

  stage('court', 15.3, {
    chapter: 'Sixteen',
    into: { kind: 'fade', dur: 1.4 },
    set: hall(),
    // out of the same picture, new, and back into the room of 54. once out, the camera looks at the
    // people rather than the wall, so a phone's keep box holds the four the captions name
    camera: {
      keys: [
        k(0, view([0, 3.05, -4.4], [0, 3.05, -9], 40)),
        k(1.4, view([0, 3.05, -4.4], [0, 3.05, -9], 40), 'linear'),
        k(7, view([0.4, 1.85, 5.6], [0.2, 2.18, -3.6], 38), 'inOut'),
        k(15.3, view([0.4, 1.7, 4.6], [0.2, 2.03, -3.6], 38), 'inOut'),
      ],
      keep: [7.5, 4.5],
    },
    cast: [
      ...wall([0, 0, -9], 'red'),
      // his mother at the side, watching; the tutor and the soldier either side of the boy
      fig(AGRIPPINA, [-3.3, 0, -4.6], { face: 1 }),
      fig(SENECA, [-1.6, 0, -3.5], { face: 1 }),
      fig(NERO_BOY, [0.3, 0, -3.2], { face: -1 }),
      fig(BURRUS, [2.1, 0, -3.7], { face: -1 }),
      army(GUARD, [5.2, 0, -6], 3, { kind: 'stand', pose: 'stand', shape: 'line', gap: [1.2, 1], face: -1, seed: 5 }),
      ...COURT_LAMPS.map((l) => l.cast),
    ],
    fx: COURT_LAMPS.map((l) => l.light),
    captions: [
      title(0.6, 3.4, 'Rome, October 54'),
      say(1, 7, 'Claudius dies. Most ancient writers blame his wife Agrippina for poisoning him. Her son Nero is sixteen.'),
      say(8.4, 6.9, 'His tutor Seneca and the guard commander Burrus guide the new emperor. The first years go well.'),
    ],
    sources: ['Tacitus, Annals 12.66-69 and 13.2', 'Suetonius, Claudius 44 and Nero 8-10', 'Aurelius Victor, On the Caesars 5.2-4'],
  }),
];
