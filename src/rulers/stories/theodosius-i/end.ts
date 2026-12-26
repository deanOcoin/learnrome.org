import { army, fig, globe, k, keys, quote, say, stage, view } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { AMBROSE, baseRelief, HONORIUS, RELIEF_Z, tablet } from './look';

/**
 * how it ended: the bier at Milan and the bishop's funeral speech; his two sons on the globe, one
 * empire with two courts, and no one to rule both again; and the coda back on the base of the
 * obelisk, where he still holds out the wreath.
 */

const CONSTANTINOPLE: Vec2 = [28.98, 41.01];
const MILAN: Vec2 = [9.19, 45.46];
// the two halves as they were shared in 395, whole: a few provinces each read as a patchwork, not
// as halves. eastern Illyricum (Moesia, Macedonia, Achaea) went with the east, Dalmatia and
// Pannonia with the west, Libya with Egypt
const EAST = [
  'moesia', 'thracia', 'macedonia', 'illyricum-north', 'epirus', 'achaea', 'creta', 'rhodes-aegean', 'cyprus',
  'asia', 'bithynia-pontus', 'lycia-pamphylia', 'galatia', 'cappadocia', 'cilicia', 'syria', 'commagene', 'osroene', 'middle-euphrates', 'judaea', 'arabia-petraea', 'aegyptus', 'cyrenaica',
];
const WEST = [
  'liguria', 'cisalpina', 'venetia', 'etruria', 'umbria', 'picenum', 'latium', 'campania', 'samnium', 'apulia', 'lucania-bruttium', 'magna-graecia', 'sicilia', 'sardinia-corsica',
  'raetia', 'noricum', 'pannonia', 'dalmatia', 'gallia-narbonensis', 'gallia-aquitania', 'gallia-lugdunensis', 'gallia-belgica', 'germania-superior', 'germania-inferior',
  'britannia-south', 'hispania-tarraconensis', 'hispania-interior', 'asturia-gallaecia', 'hispania-baetica', 'lusitania', 'baleares',
  'mauretania-tingitana', 'mauretania-caesariensis', 'numidia', 'africa-proconsularis',
];

export const END: readonly Scene[] = [
  stage('milan', 13.6, {
    chapter: 'Milan',
    still: 10,
    set: tablet(),
    // the keep holds Ambrose, the bier and the boy on a phone, inside the carved frame
    camera: { keys: [k(0, { pos: [0, 1.7, 1.8], look: [0.1, 1.45, -9], fov: 40 }), k(13.6, { pos: [0.3, 1.65, 0.6], look: [0.2, 1.45, -9], fov: 39 }, 'inOut')], keep: [10, 4] },
    cast: [
      // the mourners in the gallery behind, over its lattice rail, as the base carves the court
      fig('theodosius-i-rail', [0, 0, -11.2], { h: 3.4, flat: true }),
      army('crowd-front', [0, 1.5, -11.6], 11, { kind: 'stand', shape: 'line', gap: [0.92, 0], pose: 'stand', jitter: 0.1, seed: 211, variants: [1, 2, 3, 4, 5, 6].map((i) => ({ kit: 'crowd-front', seed: 211 + i })) }),
      // the bier, lamps at its ends
      fig({ kit: 'bier', v: { body: true } }, [0, 0, -8.6], { h: 1.45 }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' }, pose: 'burn', seed: 5 }, [-2.1, 0, -8.8], { h: 2 }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' }, pose: 'burn', seed: 6 }, [2.1, 0, -8.8], { h: 2 }),
      // Ambrose at the left, speaking over him
      fig(AMBROSE, [-2.9, 0, -9.2], { pose: keys<string>([0, 'stand'], [7.6, 'raise']), face: 1 }),
      // the boy Honorius, ten, with Stilicho behind him, and the guard
      fig(HONORIUS, [2.65, 0, -9], { h: 1.75, face: -1 }),
      fig({ kit: 'general', v: { helmet: false, beard: 'short' }, seed: 395 }, [3.55, 0, -9.4], { face: -1 }),
      army({ kit: 'guard-late', v: { shield: 'imperial-purple' } }, [4.65, 0, -9.8], 2, { kind: 'stand', shape: 'line', gap: [0.75, 0], pose: 'stand', face: -1, seed: 203 }),
    ],
    captions: [
      say(0.8, 6.6, 'They behead Eugenius. Four months later, in January 395, Theodosius falls ill in Milan and dies.'),
      quote(7.8, 5.6, 'I loved a man who valued one who rebuked him more than one who flattered him.', 'Ambrose, at the funeral (On the Death of Theodosius 34)'),
    ],
    sources: ['Ambrose, On the Death of Theodosius 33-35', 'Socrates, Church History 5.25-26', 'Zosimus 4.58-59'],
  }),

  globe('sons', 13.6, {
    year: 395,
    roman: 'theodosius-division-395ce',
    shots: [k(0, { at: [17.5, 41.2], d: 1.25 }), k(13.6, { at: [18, 41.6], d: 1.1 }, 'inOut')],
    marks: [
      { id: 'constantinople', at: CONSTANTINOPLE, text: 'Arcadius, 17', glyph: 'crown', from: 1.4 },
      { id: 'milan', at: MILAN, text: 'Honorius, 10', glyph: 'crown', from: 3.6 },
    ],
    lit: [
      ...EAST.map((region) => ({ target: { region }, from: 1.6, ink: 'accent' as const })),
      ...WEST.map((region) => ({ target: { region }, from: 3.8, ink: 'ink' as const })),
    ],
    names: 'story',
    still: 10.4,
    captions: [
      say(0.6, 6.6, 'His sons take over. Arcadius is seventeen and rules from Constantinople. Honorius is ten and rules the west.'),
      say(7.6, 5.8, 'Rome has often had two emperors sharing one empire. No one will rule both halves again.'),
    ],
    sources: ['Zosimus 4.59 and 5.1', 'Claudian, Against Rufinus 2', 'Peter Heather, The Fall of the Roman Empire (2005)'],
  }),

  stage('wreath', 9, {
    into: { kind: 'fade', dur: 1.4 },
    still: 6.6,
    set: tablet(),
    // back on the base, its other face: from the emperor out to the barbarians kneeling below him
    // (a phone, standing further back to keep the box, sees the obelisk over it too)
    camera: {
      keys: [k(0, view([0, 2.2, 4.2], [0, 2.2, RELIEF_Z], 40)), k(9, view([0, 3.4, 11], [0, 3.4, RELIEF_Z], 40), 'inOut')],
      keep: [11, 11],
    },
    cast: baseRelief('tribute'),
    captions: [say(0.8, 6.6, 'On another face of the base, men from beyond the frontier kneel with gifts. Romans called them barbarians.')],
    sources: ['The obelisk of Theodosius, Istanbul (At Meydani), and the reliefs of its base', 'Gerda Bruns, Der Obelisk und seine Basis auf dem Hippodrom zu Konstantinopel (1935)'],
  }),
];
