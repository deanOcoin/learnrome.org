import { army, fig, globe, k, lines, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { ANTIOCH, BARBALISSOS, CTESIPHON, DURA, LEGIONARY, NICOMEDIA, people, rock, TRAPEZUS } from './look';

/**
 * the east: a new Persian dynasty that takes cities and keeps them, Antioch sacked, Valerian come
 * to hold the line while Dura falls and Gothic fleets raid behind him. then the edicts against the
 * Christians, told plainly, and Cyprian at Carthage.
 */

export const EAST: readonly Scene[] = [
  globe('east', 15, {
    chapter: 'The east',
    into: { kind: 'dip' },
    year: [k(0, 253), k(7, 256), k(10.5, 257)],
    roman: 'abritus-251ce',
    // the last view lands before the still: reduced motion shows the key in force there, and the
    // raids' names sit off the top of the one before it
    shots: [k(0, { at: [41, 35], d: 0.42 }), k(7.5, { at: [39, 36], d: 0.4 }, 'inOut'), k(13.4, { at: [37, 37.6], d: 0.48 }, 'inOut')],
    routes: [
      { id: 'shapur-253', path: [CTESIPHON, [42.6, 34.4], DURA, [39.4, 35.6], BARBALISSOS, [37.2, 36.1], ANTIOCH], from: 0.8, to: 5.6, ink: 'rival' },
      // the raids are drawn and named by 13, a beat before the dip into Carthage starts at 13.8
      { id: 'goths-257', path: [[34.2, 44.4], [37.6, 42.6], TRAPEZUS], from: 9.8, to: 12.4, ink: 'rival', dashed: true },
    ],
    marks: [
      { id: 'barbalissos', at: BARBALISSOS, text: 'Barbalissos', glyph: 'battle', from: 3.6 },
      { id: 'antioch', at: ANTIOCH, text: 'Antioch', glyph: 'siege', from: 5.4 },
      { id: 'dura', at: DURA, text: 'Dura-Europos', glyph: 'siege', from: 8.6 },
      { id: 'trapezus', at: TRAPEZUS, text: 'Trapezus', glyph: 'ship', from: 12 },
      { id: 'nicomedia', at: NICOMEDIA, text: 'Nicomedia', glyph: 'ship', from: 12.6 },
    ],
    lit: [{ target: { polity: 'sasanian' }, from: 0.6, ink: 'rival' }],
    names: 'story',
    captions: lines(
      0.6,
      'Persia has new kings, who take cities and keep them. Shapur I beats a Roman army and sacks Antioch.',
      'Valerian comes east to hold the line. Dura-Europos falls, and Gothic fleets raid the coasts behind him.',
    ),
    still: 13.6,
    sources: ['Shapur I, inscription on the Kaaba of Zoroaster (the Res Gestae Divi Saporis), lines on the second campaign', 'Zosimus 1.27-36', 'Simon James, The Roman Military Base at Dura-Europos (2019)'],
  }),

  // 257 and 258: the edicts, and the bishop of Carthage on the field where he was killed
  stage('cyprian', 18, {
    chapter: 'The edicts',
    into: { kind: 'dip' },
    set: rock(),
    camera: { keys: [k(0, { pos: [-1.2, 1.6, 9], look: [-0.6, 1.5, -2], fov: 40 }), k(18, { pos: [0.3, 1.3, 6.8], look: [0.2, 1.25, -2], fov: 40 }, 'inOut')], keep: [4.4, 3] },
    cast: [
      // the palms of the African coast, whose tall clean shapes carve better than an olive's clumps
      fig('tree-palm', [-7.2, 0, -6], { h: 7.4 }),
      fig('tree-palm', [6.6, 0, -7.2], { h: 6.6, face: -1 }),
      // the faithful who came out with him, and spread cloths before him
      army('crowd-person', [-4.2, 0, -3.6], 9, { kind: 'stand', pose: 'stand', rows: 2, gap: [0.9, 0.9], seed: 12, variants: people('crowd-person', 9, 20) }),
      // the proconsul's soldiers
      army(LEGIONARY, [4.4, 0, -3.6], 6, { kind: 'stand', pose: 'stand', rows: 2, gap: [1, 0.9], face: -1, seed: 9 }),
      // Cyprian in his linen, kneeling to pray, his cloak laid by
      fig({ kit: 'citizen', seed: 14 }, [0.2, 0, -1.6], { pose: 'kneel', face: 1 }),
      fig({ kit: 'citizen', seed: 3 }, [-1.5, 0, -2], { pose: 'stand', face: 1 }),
      fig('centurion', [2.1, 0, -2], { pose: 'stand', face: -1 }),
    ],
    captions: [
      say(0.7, 5.4, '257. Valerian bans Christian meetings and orders the clergy to sacrifice.'),
      say(6.5, 5.2, '258. A second edict orders bishops, priests and deacons put to death.'),
      say(12.1, 5.6, 'At Carthage the bishop Cyprian hears his sentence. Thanks be to God, he says.'),
    ],
    still: 14,
    sources: ['Acts of the martyrdom of Cyprian (Acta proconsularia) 1-5', 'Cyprian, Letter 80', 'Eusebius, Church History 7.10-11'],
  }),
];
