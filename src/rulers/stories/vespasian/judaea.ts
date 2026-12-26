import { fig, globe, k, keys, pushIn, quote, say, stage } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec2 } from '../../../stage/script';
import { GENERAL, JOLT, land, LEGIONARY, TITUS } from './look';

/**
 * 66 to 68: the command he was given because he was nobody, the march from Greece to Syria, and
 * Galilee taken town by town; at Jotapata the rebel commander who says he saw the throne coming.
 */

const CORINTH: Vec2 = [22.93, 37.91];
const ANTIOCH: Vec2 = [36.16, 36.2];
const PTOLEMAIS: Vec2 = [35.08, 32.92];
const JOTAPATA: Vec2 = [35.276, 32.838];
const GAMALA: Vec2 = [35.74, 32.9];
const CAESAREA: Vec2 = [34.89, 32.5];
const JERUSALEM: Vec2 = [35.23, 31.78];

/** the rebels' commander in Galilee, a priest of about thirty, taken alive at Jotapata */
const JOSEPHUS: ArtRef = { kit: 'citizen', seed: 6 };
// the camp's tribunal of turf, and its top, where the general stands: the kit's tribunal is
// 1.4 m high in a box of 2.6
const MOUND = 1.0;
const TRIBUNAL = (1.4 * MOUND) / 2.6;

export const JUDAEA: readonly Scene[] = [
  globe('judaea', 14.4, {
    chapter: 'The war in Judaea',
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 67], [11, 68]),
    roman: 'jewish-revolt-66ce',
    // down to Galilee close enough to see it taken town by town, then south with the coast road
    shots: [
      k(0, { at: [29.5, 36.4], d: 0.62 }),
      k(5.2, { at: [35.4, 33.6], d: 0.3 }, 'inOut'),
      k(9.6, { at: [35.35, 32.75], d: 0.15 }, 'inOut'),
      k(14.4, { at: [35.3, 32.25], d: 0.14 }, 'inOut'),
    ],
    routes: [
      // from Nero's court in Greece over the Hellespont to the legions in Syria, then down the coast
      { id: 'command', path: [CORINTH, [26.4, 40.2], [29.9, 39.1], ANTIOCH, PTOLEMAIS], from: 0.8, to: 5.6, ink: 'rome' },
      { id: 'galilee', path: [PTOLEMAIS, JOTAPATA, [35.51, 32.8], GAMALA], from: 6, to: 9.6, ink: 'rome' },
      { id: 'coast', path: [GAMALA, CAESAREA, [35.0, 32.1], [35.44, 31.87]], from: 10.2, to: 13.6, ink: 'rome' },
    ],
    marks: [
      { id: 'antioch', at: ANTIOCH, text: 'Antioch', glyph: 'city', from: 3.4 },
      { id: 'jotapata', at: JOTAPATA, text: 'Jotapata', glyph: 'siege', from: 7 },
      { id: 'jerusalem', at: JERUSALEM, text: 'Jerusalem', glyph: 'city', from: 12.6 },
    ],
    lit: [{ target: { region: 'judaea' }, from: 0.6, ink: 'rival', pulse: true }],
    names: 'story',
    captions: [
      say(0.6, 6.2, 'When Judaea rebels, Nero sends Vespasian. His humble birth makes him seem safe, says Suetonius.'),
      say(7.4, 6.6, 'In 67 his three legions take Galilee town by town. By 68 they control the coast and Jordan valley.'),
    ],
    still: 12,
    sources: ['Suetonius, Vespasian 4.5-5.6', 'Josephus, Jewish War 3.1-8 and 3.29-4.120 (Galilee), 3.414-431 (Joppa), 4.413-490 (Peraea and Jericho)', 'Tacitus, Histories 1.10 and 5.10', 'Cassius Dio 66.1'],
  }),

  stage('josephus', 12.6, {
    set: land({ far: [{ kind: 'hills', z: -160, h: 16, seed: 9 }, { kind: 'mountains', z: -1600, h: 380, seed: 4 }] }, true),
    // a coin's scene of the camp: the general and his son on the tribunal, the prisoner before them
    camera: { ...pushIn({ pos: [0.05, 1.7, -0.2], look: [0.05, 1.4, -6.5], t1: 12.6, by: 0.05, fov: 40 }), shake: JOLT, keep: [4.7, 4.7] },
    cast: [
      // the legion's eagle planted at the tribunal's corner, clear of the beads and of his son
      fig({ kit: 'eagle-standard' }, [-0.24, 0, -6.95], { h: 2.7 }),
      fig({ kit: 'tribunal', v: { kind: 'turf' } }, [-0.95, 0, -6.7], { h: MOUND }),
      fig(TITUS, [-1.4, TRIBUNAL, -6.8], { face: 1 }),
      fig(GENERAL, [-0.6, TRIBUNAL, -6.55], { face: 1 }),
      // the prisoner, his guard at his back; at the prophecy he holds out his hand to the general
      fig(JOSEPHUS, [0.85, 0, -6.4], { face: -1, pose: keys<string>([0, 'stand'], [6.6, 'point']) }),
      fig({ ...LEGIONARY, seed: 12 }, [1.6, 0, -7.0], { face: -1 }),
    ],
    captions: [
      say(0.8, 5.8, 'At Jotapata the rebel commander falls into his hands alive, a young priest called Josephus.'),
      quote(6.9, 5.4, 'You will be Caesar, Vespasian, you will be emperor, you and this son of yours.', 'Josephus as he tells it himself (Jewish War 3.401)'),
    ],
    still: 9,
    sources: ['Josephus, Jewish War 3.340-408', 'Suetonius, Vespasian 5.6', 'Cassius Dio 66.1'],
  }),
];
