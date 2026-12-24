import { aside, crane, crowd, fig, globe, k, keys, say, stage, title } from '../../../stage/dsl';
import type { LitSpec, Scene } from '../../../stage/script';
import { tablet } from './look';

/**
 * 212 and 216: the edict that made nearly every free person in the empire a citizen, shown as the
 * empire's provinces lighting up outward from Rome, as the app's own event tells it (Dio's motive,
 * the papyrus and its thanks for his escape from Geta); and the baths, down from the vaults of the
 * cold hall to its pool, the swimmers and the bathers walking and sitting along its far kerb.
 */

// the provinces of 212 in rings outward from Rome, each ring lit a little after the one before
const RINGS: readonly (readonly string[])[] = [
  ['latium', 'campania', 'etruria', 'umbria', 'picenum', 'samnium'],
  ['apulia', 'lucania-bruttium', 'magna-graecia', 'liguria', 'venetia', 'cisalpina', 'sicilia', 'sardinia-corsica'],
  ['gallia-narbonensis', 'dalmatia', 'africa-proconsularis', 'illyricum-north', 'epirus', 'raetia', 'noricum', 'baleares'],
  ['pannonia', 'gallia-lugdunensis', 'gallia-aquitania', 'hispania-tarraconensis', 'numidia', 'macedonia', 'achaea', 'moesia', 'agri-decumates', 'germania-superior'],
  ['gallia-belgica', 'germania-inferior', 'hispania-interior', 'asturia-gallaecia', 'hispania-baetica', 'lusitania', 'mauretania-caesariensis', 'dacia', 'thracia', 'rhodes-aegean', 'creta', 'cyrenaica', 'asia'],
  ['britannia-south', 'mauretania-tingitana', 'bithynia-pontus', 'galatia', 'lycia-pamphylia', 'cyprus', 'aegyptus'],
  ['britannia-north', 'cappadocia', 'cilicia', 'syria', 'commagene', 'judaea', 'arabia-petraea', 'osroene', 'mesopotamia-north', 'middle-euphrates'],
];
const WAVE: readonly LitSpec[] = RINGS.flatMap((ring, i) => ring.map((region) => ({ target: { region }, from: 2 + i * 0.75, ink: 'accent' as const })));

export const ROME_SCENES: readonly Scene[] = [
  globe('citizens', 18.8, {
    chapter: 'Every free person a citizen',
    year: 212,
    roman: 'citizenship-212ce',
    // close on Rome as the edict goes out, then the whole empire lit
    shots: [k(0, { at: [12.5, 41.9], d: 0.42 }), k(7.4, { at: [17, 40], d: 1.05 }, 'inOut'), k(18.8, { at: [18, 39.5], d: 1.1 }, 'inOut')],
    marks: [{ id: 'rome', at: [12.48, 41.9], text: 'Rome', glyph: 'city', from: 0.4 }],
    lit: WAVE,
    names: 'none',
    captions: [
      say(0.6, 6.6, 'In 212 an edict makes nearly every free person in the empire a Roman citizen, millions at a stroke.'),
      say(7.6, 6, 'Dio says it was for the money. Only citizens pay the inheritance tax, and he doubles it.'),
      aside(13.8, 4.8, 'A papyrus copy thanks the gods for saving him, it seems from Geta’s ‘plot’.'),
    ],
    sources: ['Cassius Dio 78.9.4-6', 'Ulpian, Digest 1.5.17', 'Papyrus Giessen 40 (the edict in Greek)', 'Mary Beard, SPQR (2015)'],
  }),

  stage('baths', 15, {
    chapter: 'The baths',
    still: 13.4,
    set: tablet({ sky: { preset: 'interior' } }),
    // down from the vaults of the great hall to the edge of the cold pool, where the people are
    camera: { ...crane({ at: [0, 7], y: [6.6, 2.2], look: [[0, 10.4, -40], [0, 5.2, -40]], t1: 13, fov: 44 }), keep: [24, 24] },
    cast: [
      fig('caracalla-baths', [0, 0, -40]),
      // a Hercules on his club in the great doorway, as the Farnese Hercules stood in these baths
      fig({ kit: 'statue', v: { kind: 'god' } }, [0, 0, -34], { h: 6.2 }),
      // giant columns down both sides of the hall
      ...[-30, -19].flatMap((z) => [fig('gallery-column', [-13.5, 0, z], { h: 17 }), fig('gallery-column', [13.5, 0, z], { h: 17 })]),
      // bathers on the far side of the hall, under the doorway
      crowd('citizen', [0, 0, -31], 10, { spread: 2.6, seed: 61, variants: ['citizen', 'senator', { kit: 'citizen', seed: 4 }, 'child'] }),
      // and along the pool's far kerb, just behind its edge so they stand and sit on it from any height
      fig({ kit: 'citizen', seed: 62 }, keys([0, [-7.4, 1.75, -4.75]], [15, [-2.8, 1.75, -4.75]]), { pose: 'walk', motion: { kind: 'walk', speed: 0.48 } }),
      fig({ kit: 'citizen', v: { woman: true }, seed: 63 }, keys([0, [6.6, 1.75, -4.75]], [15, [2.8, 1.75, -4.75]]), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: 0.4 } }),
      fig({ kit: 'citizen', seed: 64 }, [1.3, 1.4, -4.7], { pose: 'sit', face: -1 }),
      fig({ kit: 'citizen', seed: 65 }, [-1.3, 1.4, -4.7], { pose: 'sit' }),
      // the cold pool in front, with people swimming in it
      fig({ kit: 'caracalla-pool', seed: 3 }, [0, 0, -4.6], { pose: 'swim', h: 2.2 }),
    ],
    captions: [
      title(0.6, 3.2, 'Rome, 216'),
      // the gardens and libraries in the outer ring came later (Historia Augusta, Elagabalus 17.8-9 and
      // Severus Alexander 25.6), so the opening of 216 is the main block alone
      say(1.0, 6.8, 'His baths open in 216, the grandest Rome has seen, with hot and cold halls, pools and exercise yards.'),
      say(8.2, 5.8, 'Olympiodorus, writing two centuries later, counts 1,600 marble seats for the bathers.'),
    ],
    sources: [
      'Olympiodorus of Thebes, fragment 41.1 (Blockley), in Photius, Bibliotheca 80',
      'Historia Augusta, Caracalla 9.4-9',
      'Eutropius 8.20',
      'Janet DeLaine, The Baths of Caracalla (1997)',
    ],
  }),
];
