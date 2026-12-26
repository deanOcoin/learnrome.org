import { aside, crowd, fig, keys, pushIn, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { CARACALLA, erased, GETA, JULIA, tablet } from './look';

/**
 * 211: the brothers in a palace split in two, their mother between them; the meeting she was asked
 * to call, told as Dio tells it and never shown past the door opening (Dio 78.2). then the purge,
 * and the name cut from the stone: on their father's arch in the Forum the line that named Geta is
 * hacked out and filled with new words, which is how it reads today.
 */

const Z = -7.2;
// Geta turns from his side of the room and goes to her, then kneels at her side
const GETA_TURN = 7.8;
const GETA_THERE = 10.8;
const KNEEL = 13.8;

export const BROTHERS: readonly Scene[] = [
  stage('mother', 19, {
    chapter: 'Two brothers',
    still: 17.4,
    set: tablet({ sky: { preset: 'interior' } }),
    // close enough that the mother and her sons are the picture, and clear of the caption band under them
    camera: { ...pushIn({ pos: [0, 1.6, 2.8], look: [0, 1.5, -8], t1: 19, by: 0.1, fov: 38 }), keep: [8.6, 4.4] },
    cast: [
      // their mother in the middle, between her sons' two halves of the palace
      fig(JULIA, [0, 0, Z - 0.4], { pose: 'sit' }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [-1.6, 0, Z - 0.8], { pose: 'still' }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [1.7, 0, Z - 0.8], { pose: 'still' }),
      // Caracalla on his side, his back to his brother; then he too comes to her, and is there, standing,
      // when his centurions come in (Dio: Geta went in with him)
      fig(CARACALLA, [-3.1, 0, Z], { face: -1, to: GETA_TURN + 0.25 }),
      fig(CARACALLA, keys<Vec3>([GETA_TURN, [-3.1, 0, Z]], [GETA_THERE, [-1.05, 0, Z + 0.3], 'inOut']), {
        from: GETA_TURN,
        face: 1,
        pose: keys<string>([GETA_TURN, 'walk'], [GETA_THERE, 'stand']),
        motion: { kind: 'walk', speed: 0.7 },
      }),
      fig({ kit: 'legionary', v: { shield: 'imperial-purple' }, seed: 41 }, keys<Vec3>([0, [-4.2, 0, Z - 0.6]], [GETA_TURN, [-4.2, 0, Z - 0.6]], [GETA_TURN + 3, [-9.8, 0, Z - 0.6]]), {
        face: -1,
        pose: keys<string>([0, 'stand'], [GETA_TURN, 'walk']),
        motion: { kind: 'walk', speed: 1.8 },
      }),
      // Geta on his, turned away; then he comes to her, and kneels by her when the centurions come
      fig(GETA, [3.1, 0, Z], { face: 1, to: GETA_TURN + 0.25 }),
      fig(GETA, keys<Vec3>([GETA_TURN, [3.1, 0, Z]], [GETA_THERE, [1.15, 0, Z + 0.3], 'inOut']), {
        from: GETA_TURN,
        face: -1,
        pose: keys<string>([GETA_TURN, 'walk'], [GETA_THERE, 'stand'], [KNEEL, 'kneel']),
        motion: { kind: 'walk', speed: 0.65 },
      }),
      // his guard goes out the other way: their mother asks them to come without their men (Dio 78.2.2)
      fig({ kit: 'legionary', v: { shield: 'malachite' }, seed: 42 }, keys<Vec3>([0, [4.3, 0, Z - 0.6]], [GETA_TURN, [4.3, 0, Z - 0.6]], [GETA_TURN + 3, [9.8, 0, Z - 0.6]]), {
        face: 1,
        pose: keys<string>([0, 'stand'], [GETA_TURN, 'walk']),
        motion: { kind: 'walk', speed: 1.8 },
      }),
      // the centurions come in from Caracalla's side as the caption says so, and stop
      fig({ kit: 'centurion', seed: 43 }, keys<Vec3>([13.2, [-9.2, 0, Z + 0.2]], [16.4, [-2.5, 0, Z + 0.2], 'out']), {
        from: 13.2,
        pose: keys<string>([13.2, 'walk'], [16.4, 'stand']),
        motion: { kind: 'walk', speed: 2 },
      }),
      fig({ kit: 'centurion', seed: 44 }, keys<Vec3>([13.6, [-10, 0, Z - 0.5]], [16.8, [-3.6, 0, Z - 0.5], 'out']), {
        from: 13.6,
        pose: keys<string>([13.6, 'walk'], [16.8, 'stand']),
        motion: { kind: 'walk', speed: 2 },
      }),
    ],
    // her titles, as the dedications of these years give them: to Julia Augusta, mother of the emperors and of the camps.
    // in three short lines, so the chapter's title at the top left leaves them clear on a wide screen
    fx: [erased('IVLIAE AVGVSTAE|MATRI AVGG|ET CASTRORVM', { line: -1, y: 0.235, size: 0.05 })],
    captions: [
      title(0.6, 3.2, 'Rome, December 211'),
      say(1.0, 6.6, 'In February their father died in Britain, leaving both sons the empire. They split the palace in two.'),
      say(7.8, 5.8, 'Caracalla asks Julia Domna, their mother, to bring them to her rooms for peace talks.'),
      say(13.8, 5, 'Centurions rush in. Dio says Geta runs to his mother and dies in her arms.'),
    ],
    sources: ['Cassius Dio 77.15.2 and 78.2.1-5', 'Herodian 4.1.5 and 4.4.3'],
  }),

  stage('erased', 19, {
    into: { kind: 'dip', dur: 1.4 },
    still: 15,
    set: tablet({ far: [{ kind: 'city', z: -500, h: 40, v: { city: 'rome' }, seed: 6 }] }),
    camera: { ...pushIn({ pos: [0, 1.7, 9], look: [0, 4.6, -24], t1: 19, by: 0.1, fov: 40 }), keep: [16, 9] },
    cast: [
      // the arch the senate set up for Severus and his sons in 203, between the Forum's temples
      fig({ kit: 'arch', v: { bays: 3 } }, [0, 0, -26], { h: 9.6 }),
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [-15, 0, -34], { h: 9.4 }),
      fig('curia', [15, 0, -36], { h: 9, face: -1 }),
      crowd('citizen', [0, 0, -14], 9, { spread: 1.6, seed: 45, variants: ['citizen', { kit: 'citizen', v: { woman: true } }, 'senator'] }),
    ],
    fx: [
      // the arch's text cut short to its first lines, the father in them: the new plural, princes,
      // takes in father and son
      erased('IMP CAES L SEPTIMIO SEVERO PIO AVG|ET IMP CAES M AVRELIO ANTONINO AVG|ET P SEPTIMIO GETAE NOBILISS CAESARI', {
        line: 2,
        start: 1.6,
        time: 4.6,
        recut: 'OPTIMIS FORTISSIMISQVE PRINCIPIBVS',
        restart: 8.4,
        retime: 4.4,
        y: 0.19,
        size: 0.044,
      }),
    ],
    captions: [
      say(0.8, 6.4, "Julia is forbidden to cry for him. Dio says some 20,000 of Geta's followers are killed."),
      say(7.6, 6.6, "Look at their father's arch in the Forum. Masons cut out the line naming Geta and carve another."),
      aside(14.4, 4.4, 'Father and son now stand together as the best and bravest of princes.'),
    ],
    sources: ['Cassius Dio 78.2.5-6, 78.4.1 and 78.12.5-6', 'Herodian 4.6.1-3', 'The Arch of Septimius Severus, Rome (203), CIL VI 1033'],
  }),
];
