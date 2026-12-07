import { crowd, fig, fx, globe, k, keys, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { ARLES, CONSENTIA, MAINZ, NARBONNE, ROMA as ROMA_ART, ROME, TARRACO, TOULOUSE, yard } from './look';

/**
 * the last years: the rival emperors put down by Constantius and the Goths, Galla Placidia carried off and
 * married to the Goths' king, the Goths given Aquitaine in 418; then the death in 423 and a coda
 * on what the reign lost, in the yard where the story began, leading into the questions.
 */

export const END: readonly Scene[] = [
  globe('usurpers', 18.2, {
    chapter: 'The last years',
    // the still: Alaric dead, the Goths' road to Narbonne drawn, the wedding's place named
    still: 12,
    year: keys([0, 410], [3.4, 411], [7.6, 414], [14, 418]),
    roman: keys([0, 'britain-exit-410ce'], [14, 'visigoth-settlement-418ce']),
    shots: [
      k(0, { at: [3.6, 45.6], d: 0.5 }),
      k(6.8, { at: [4, 45], d: 0.5 }),
      k(9.2, { at: [9.6, 42.4], d: 0.5 }, 'inOut'),
      k(12.6, { at: [6.4, 43.4], d: 0.46 }, 'inOut'),
      k(18.2, { at: [1.4, 44.2], d: 0.38 }, 'inOut'),
    ],
    routes: [
      { id: 'goths-south', path: [ROME, [14.2, 41], CONSENTIA], from: 7.4, to: 8.4, ink: 'rival', dashed: true },
      { id: 'goths-gaul', path: [CONSENTIA, [14.2, 41], ROME, [10.4, 43.7], [7.3, 43.7], NARBONNE], from: 8.4, to: 11.4, ink: 'rival', dashed: true },
    ],
    marks: [
      { id: 'constantine', at: ARLES, text: 'Constantine III', glyph: 'crown', from: 0.8, to: 6.8 },
      { id: 'jovinus', at: MAINZ, text: 'Jovinus', glyph: 'crown', from: 2, to: 6.8 },
      { id: 'maximus', at: TARRACO, text: 'Maximus', glyph: 'crown', from: 3.2, to: 6.8 },
      { id: 'consentia', at: CONSENTIA, text: 'Alaric dies', glyph: 'death', from: 8.2, to: 12.6 },
      { id: 'narbonne', at: NARBONNE, text: 'Narbonne, 414', glyph: 'city', from: 11.2 },
      { id: 'toulouse', at: TOULOUSE, text: 'Toulouse, 418', glyph: 'city', from: 14.4 },
    ],
    // the settlement of 418 gets its own line: a pulse on the map with no words under it read as noise
    lit: [{ target: { polity: 'visigoths' }, from: 14.2, ink: 'rival', pulse: true }],
    names: 'story',
    captions: [
      say(0.6, 6.6, 'Rivals take the purple in Gaul and Spain. One by one they fall, to his general Constantius or the Goths.'),
      say(7.4, 6.4, 'His half-sister Galla Placidia, taken from Rome by the Goths, marries their king at Narbonne in 414.'),
      say(14, 4, "In 418 the Goths are settled in Aquitaine, as Rome's allies."),
    ],
    sources: ['Olympiodorus, in Photius, Library 80', 'Orosius, Histories 7.40-43', 'Hydatius, Chronicle', 'Prosper of Aquitaine, Chronicle 418'],
  }),

  stage('dropsy', 14.6, {
    still: 8,
    set: yard({ sky: { preset: 'afternoon', sun: { az: -60, el: 14 }, clouds: 0.5 }, ground: { kind: 'marble' }, fog: { density: 0.35 } }),
    // close by the bier, between the lamps
    camera: { keys: [k(0, { pos: [-1.6, 1.6, -3.4], look: [0, 1.1, -9], fov: 38 }), k(14.6, { pos: [-0.9, 1.5, -4.6], look: [0, 1.05, -9], fov: 36 }, 'inOut')], keep: [5.4, 2.6] },
    cast: [
      ...[-6.4, -3.2, 3.2, 6.4].map((x) => fig('gallery-column', [x, 0, -13], { h: 8 })),
      fig({ kit: 'bier', v: { body: true } }, [0, 0, -9], { h: 1.6 }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [-2.2, 0, -9.4], { pose: 'burn', h: 2.1 }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [2.2, 0, -9.4], { pose: 'burn', h: 2.1 }),
      crowd('courtier-front', [0.4, 0, -11.6], 5, { spread: 1.5, seed: 41, h: 2.1 }),
      fig({ kit: 'bishop', seed: 7 }, [-3.4, 0, -10.2], { face: 1 }),
    ],
    fx: [fx('light-shaft', [-8, 13, -10], { angle: 26, length: 18, width: 3.6, strength: 0.42, shafts: 3 })],
    captions: [
      title(0.6, 3.4, 'Ravenna, 15 August 423'),
      say(1.2, 5.6, 'Honorius dies of dropsy at thirty-eight, with no son to follow him.'),
      say(7.4, 7, 'He has reigned twenty-eight years. Of the emperors before him, only Augustus and Constantine ruled longer.'),
    ],
    sources: ['Philostorgius, Church History 12.13', 'Olympiodorus, in Photius, Library 80', 'Socrates Scholasticus, Church History 7.22-23'],
  }),

  // the coda: the yard of the opening at the end of a day, and one bird in it. the words say what the
  // reign lost and that the city still stands; the picture says the same of the other Roma
  stage('roma-coda', 9.4, {
    into: { kind: 'fade', dur: 1.4 },
    still: 5,
    set: yard({ sky: { preset: 'afternoon', sun: { az: -55, el: 9 }, clouds: 0.45 }, fog: { density: 0.34 }, light: { from: 'left', strength: 1 } }),
    camera: { keys: [k(0, { pos: [0.6, 0.55, 2.4], look: [-0.2, 0.6, -6], fov: 36 }), k(9.4, { pos: [0.2, 0.5, 1.6], look: [-0.3, 0.6, -6], fov: 34 }, 'inOut')], keep: [4, 2.2] },
    cast: [
      fig('basilica', [-10, 0, -48], { h: 22 }),
      fig('church', [26, 0, -64], { h: 20, face: -1 }),
      fig('well', [-5.4, 0, -12], { h: 2.2 }),
      fig('tree-cypress', [8.5, 0, -22], { h: 10 }),
      fig(ROMA_ART, [0, 0, -2.2], { h: 0.88, face: -1, pose: keys([0, 'stand'], [3.4, 'look'], [6.4, 'peck']) }),
    ],
    captions: [say(0.8, 7, 'In his years Britain goes, and Goths, Vandals and Sueves settle in Gaul and Spain. Rome itself still stands.')],
    sources: ['Zosimus, New History 6.5 and 6.10', 'Hydatius, Chronicle', 'Prosper of Aquitaine, Chronicle 418', 'Bryan Ward-Perkins, The Fall of Rome and the End of Civilization (2005)'],
  }),
];
