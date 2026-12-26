import { aside, dolly, fig, fx, pushIn, say, stage } from '../../../stage/dsl';
import type { ArtRef, Scene } from '../../../stage/script';
import { band, CLEO_SEATED, king, queen, row, wall } from './look';

/**
 * the hook: a temple wall in three registers, the Ptolemies in a row as the temples paint them, the
 * queens above them and Egyptians in adoration below; the camera reads along the row to the last of
 * them. then the queen at eighteen, receiving envoys in their own languages.
 */

const Z = -2;
// the kings' crowns by turns, so the row reads as many men and one manner. the queens above and
// the adorers below run on past the last king: only her row ends with her
const KINGS: ArtRef[] = Array.from({ length: 9 }, (_, i) => king(31 + i, { crown: ['double', 'nemes', 'blue'][i % 3], carry: i % 2 ? 'ankh' : 'staff' }));
const QUEENS: ArtRef[] = Array.from({ length: 12 }, (_, i) => queen({ carry: i % 2 ? 'ankh' : 'sistrum' }));
const ADORERS: ArtRef[] = Array.from({ length: 15 }, (_, i) => ({ kit: 'egyptian', seed: 40 + i }));

// some of the peoples Plutarch lists (Antony 27.3), in their own dress: an Ethiopian and an Arab (the
// kit's egyptian figure stands in for both), a Mede, a Parthian, a Hebrew
const ENVOYS: ArtRef[] = [
  { kit: 'egyptian', seed: 2 },
  { kit: 'persian', v: { immortal: true }, seed: 5 },
  { kit: 'parthian', seed: 3 },
  { kit: 'scholar', seed: 8 },
  { kit: 'egyptian', seed: 11 },
];

const MORE: ArtRef[] = [{ kit: 'camel-rider', seed: 4 }, { kit: 'citizen', seed: 12 }, { kit: 'egyptian', seed: 21 }, { kit: 'citizen', seed: 15 }, { kit: 'egyptian', seed: 23 }, { kit: 'persian', v: { immortal: true }, seed: 9 }];

export const OPENING: readonly Scene[] = [
  stage('ptolemies', 14, {
    chapter: 'The last of the Ptolemies',
    set: wall(),
    // reading along the row from the first Ptolemy to the last of the line
    camera: { ...dolly({ from: [-11, 4.6, 10.5], to: [5.6, 4.6, 10.5], look: [[-11, 4.6, Z], [5.6, 4.6, Z]], t1: 14, fov: 42, ease: 'inOut' }), keep: [7, 9.6] },
    cast: [
      ...band('blocks', 0.4, Z, -24, 24, 0.4),
      ...row(ADORERS, -19, 2.2, 0.4, Z, { face: -1, pose: 'raise', h: 2.1 }),
      ...band('blocks', 2.8, Z, -24, 24, 0.4),
      ...row(KINGS, -14.4, 2.4, 2.8, Z, { face: -1 }),
      // the last of the line, a step behind the kings, her sistrum raised
      fig(queen({ carry: 'sistrum' }), [7.4, 2.8, Z], { flat: true, face: -1 }),
      ...band('blocks', 5.8, Z, -24, 24, 0.4),
      ...row(QUEENS, -16, 2.6, 5.8, Z, { face: -1 }),
      ...band('sky', 8.9, Z, -24, 24, 0.5),
    ],
    // the scroll opens on the first picture of the story; the last rolls it shut
    fx: [fx('scroll-unroll', [0, 0, 0], { dur: 2.6 }, { from: 0.2 })],
    captions: [
      say(0.8, 7, "Alexander's general Ptolemy leaves Egypt a dynasty of Macedonian Greeks. They rule for three centuries."),
      say(8.2, 5.3, 'Temple walls show them as pharaohs. Every king bears the name Ptolemy.'),
    ],
    still: 12,
    sources: ['Plutarch, Antony 27', 'Strabo, Geography 17.1.11', 'Diodorus 18.14', 'Hölbl, A History of the Ptolemaic Empire (2001)'],
  }),

  stage('tongues', 21, {
    set: wall(),
    camera: { ...pushIn({ pos: [1.6, 3.1, 10.5], look: [1.6, 2.9, Z], t1: 21, by: 0.24, fov: 42 }), keep: [7.2, 6.2] },
    cast: [
      ...band('blocks', 0.35, Z, -16, 16, 0.35),
      // the envoys in a row before her, as tribute bearers stand on a wall
      ...row(ENVOYS, -4.6, 1.6, 0.35, Z, { pose: 'stand' }),
      // drawn larger than those who come before her, as the walls draw a ruler
      fig(CLEO_SEATED, [3.5, 0.35, Z], { pose: 'sit', face: -1, h: 3.1, flat: true }),
      // her fan bearer behind the throne
      fig({ kit: 'egyptian', seed: 6 }, [4.9, 0.35, Z - 0.05], { pose: 'raise', face: -1, flat: true }),
      ...band('blocks', 3.1, Z, -16, 16, 0.35),
      // and more of the peoples Plutarch names coming on behind: Arabs, Syrians, Ethiopians
      ...row(MORE, -13.5, 2.2, 3.1, Z, { pose: 'walk', motion: { kind: 'walk', speed: 0.55, dir: [1, 0, 0] } }),
      ...band('sky', 6.3, Z, -16, 16, 0.4),
    ],
    captions: [
      say(0.8, 6.5, 'In 51 BCE Cleopatra, about eighteen, is queen alongside her brother Ptolemy XIII, aged ten.'),
      say(7.7, 7, "Plutarch says she's the first in her family to learn Egyptian. She speaks to envoys in their own languages."),
      aside(15.2, 5.7, 'Her beauty, he says, might pass without much notice. Once she spoke, she held you.'),
    ],
    still: 10,
    sources: ['Plutarch, Antony 27.2-4', "Caesar, Civil War 3.103 and 3.108 (her father's will)", 'Cassius Dio 42.35'],
  }),
];
