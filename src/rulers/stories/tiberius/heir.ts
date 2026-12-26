import { fig, globe, k, keys, quote, say, stage } from '../../../stage/dsl';
import type { ArtRef, Scene } from '../../../stage/script';
import { AUGUSTUS, drift, ground, SCREEN } from './screen';

/**
 * the heir nobody planned on: twenty years of Augustus's wars on the Rhine and the Danube, the
 * marriage he was made to give up, the walk away to Rhodes, and the adoption when everyone else
 * was dead.
 */

const VERONA: readonly [number, number] = [10.99, 45.44];
const SISCIA: readonly [number, number] = [16.37, 45.48];
const MOGONTIACUM: readonly [number, number] = [8.27, 50.0];

// the young general, bareheaded, and the woman he had to leave
const GENERAL: ArtRef = { kit: 'general', v: { helmet: false, beard: 'none' }, seed: 14 };
const TIBERIUS_TOGA: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', age: 'grown', beard: 'none', seat: 'none' }, seed: 14 };
const VIPSANIA: ArtRef = { kit: 'woman', v: { veil: true }, seed: 22 };
const LIVIA: ArtRef = { kit: 'woman', v: { veil: true }, seed: 9 };
const GERMANICUS: ArtRef = { kit: 'general', v: { helmet: false, beard: 'none' }, seed: 5 };
const GRANDSON: ArtRef = { kit: 'citizen', seed: 61 };

export const HEIR: readonly Scene[] = [
  globe('general', 14.5, {
    chapter: 'The reluctant heir',
    still: 13.5,
    year: keys([0, -15], [4, -12], [7.5, -9], [10.5, 4], [12, 6]),
    roman: keys([0, 'second-settlement-23bce'], [3.2, 'danube-frontier-16bce'], [7.5, 'germania-campaigns-12bce']),
    shots: [k(0, { at: [11.5, 46.6], d: 0.5 }), k(7.5, { at: [12, 48.8], d: 0.52 }, 'inOut'), k(14.5, { at: [15.4, 46.2], d: 0.44 }, 'inOut')],
    routes: [
      { id: 'alps', path: [VERONA, [11.12, 46.07], [11.5, 47.0], [9.4, 47.6]], from: 1, to: 3.6, ink: 'rome' },
      { id: 'pannonia', path: [[13.37, 45.77], [14.5, 46.05], SISCIA, [19.61, 44.97]], from: 4, to: 6.8, ink: 'rome' },
      { id: 'germany', path: [MOGONTIACUM, [9.5, 51.3], [11.63, 52.13]], from: 7.4, to: 9.8, ink: 'rome' },
      { id: 'illyricum', path: [SISCIA, [17.6, 44.6], [18.4, 43.86]], from: 10.8, to: 13.2, ink: 'rome' },
    ],
    marks: [
      { id: 'at-raetia', at: [10.2, 47.25], text: 'The Alps', glyph: 'dot', from: 3 },
      { id: 'at-pannonia', at: [17.6, 45.7], text: 'Pannonia', glyph: 'battle', from: 6.2 },
      { id: 'at-elbe', at: [11.63, 52.13], text: 'The Elbe', glyph: 'dot', from: 9.4 },
      { id: 'at-illyricum', at: [18.1, 44.2], text: 'Illyricum rises', glyph: 'battle', from: 12.8 },
    ],
    lit: [
      { target: { region: 'raetia' }, from: 3.4, ink: 'rome', pulse: true },
      { target: { region: 'pannonia' }, from: 6.6, ink: 'rome', pulse: true },
      { target: { region: 'dalmatia' }, from: 13, ink: 'rome', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.2, "Tiberius is born in 42 BCE. He's three when his mother Livia marries Octavian, the future Augustus."),
      say(7.4, 6.8, 'He fights for Augustus for twenty years in the Alps, Pannonia and Germany and against rebels in Illyricum.'),
    ],
    sources: ['Velleius Paterculus 2.94-97 and 2.104-115', 'Suetonius, Tiberius 4-9 and 16-20', 'Cassius Dio 54.22, 54.31, 55.6-8 and 55.28-56.17'],
  }),

  // Rome on the left, Rhodes on the right: the screen slides from one to the other
  stage('rhodes', 15, {
    set: SCREEN,
    camera: drift([-3.6, 1.4, -2], [2.6, 1.45, -2], 15),
    cast: [
      // Rhodes held back toward the lamp: a temple on its rock above the sea, as at Lindos
      fig('cliff', [30, -34, -250], { h: 64 }),
      fig({ kit: 'temple-greek', v: { ruined: false } }, [30, 24.6, -250.5], { h: 16 }),
      fig({ kit: 'far-hills', seed: 6 }, [-30, -40, -330], { h: 80 }),
      // the wife he must leave
      fig(VIPSANIA, [-6.4, 0, -1.2], { face: 1, pose: 'stand' }),
      // he walks away from her to Rhodes in his general's dress, and sits down among the students in a
      // plain tunic: on the island he puts off Roman dress (Suetonius, Tiberius 13). the seed is a
      // clean-shaven one (the scholar always has a beard)
      fig(GENERAL, keys([0, [-5.2, 0, -1]], [1.2, [-5.2, 0, -1]], [8.4, [1.4, 0, -1], 'linear']), { pose: keys([0, 'stand'], [1.2, 'walk'], [8.4, 'stand']), motion: { kind: 'walk', speed: 0.9 }, show: [k(0, 1), k(8.3, 1), k(9, 0)], to: 9 }),
      fig({ kit: 'citizen', seed: 8 }, [1.5, 0, -1.1], { pose: 'sit', from: 8.4, show: [k(8.4, 0), k(9.1, 1)] }),
      fig({ kit: 'crowd-person', seed: 41 }, [2.5, 0, -1.2], { pose: 'sit' }),
      fig({ kit: 'crowd-person', seed: 44 }, [3.4, 0, -1.25], { pose: 'sit' }),
      // the professor, near enough the students that an upright phone keeps him
      fig({ kit: 'scholar', seed: 3 }, [4.5, 0, -1.1], { pose: 'point', face: -1 }),
      fig('tree-olive', [6.8, 0, -1.6], { h: 4, flat: true }),
      fig('tree-cypress', [-8.6, 0, -1.8], { h: 4.6, flat: true }),
      ...ground('grass', -2.6, 4),
    ],
    captions: [
      say(0.8, 6.4, "He loves Vipsania. Augustus forces him to divorce her and marry Julia, the emperor's daughter."),
      say(7.6, 6.8, "In 6 BCE, at his career's height, he leaves for Rhodes. He attends lectures like a private citizen."),
    ],
    sources: ['Suetonius, Tiberius 7.2-3 and 10-13', 'Cassius Dio 55.9', 'Velleius Paterculus 2.99'],
    still: 11,
  }),

  stage('adoption', 11.6, {
    into: { kind: 'dip', dur: 0.9 },
    set: SCREEN,
    camera: drift([-0.6, 1.4, -2], [0.2, 1.42, -2], 11.6),
    cast: [
      // the Mausoleum where Augustus's grandsons lie, held back, cypresses of mourning by it
      fig('mausoleum', [-16, -10, -70], { h: 22 }),
      fig('tree-cypress', [-25, -10, -66], { h: 19 }),
      fig('tree-cypress', [-6.5, -10, -66], { h: 18 }),
      fig(AUGUSTUS, [1.9, 0, -1.1], { pose: 'sit', face: -1 }),
      // the grandsons, Gaius and Lucius, drawn away from the lamp one after the other
      fig(GRANDSON, [3, 0, -1.25], { face: -1, show: [k(0, 1), k(1.4, 1), k(3.6, 0, 'in')] }),
      fig({ ...GRANDSON, seed: 62 }, [3.9, 0, -1.3], { face: -1, show: [k(0, 1), k(2.6, 1), k(4.8, 0, 'in')] }),
      fig(LIVIA, [4.9, 0, -1.35], { face: -1 }),
      // he comes home, and stands before the old man
      fig(TIBERIUS_TOGA, keys([0, [-4.4, 0, -1]], [4.8, [0.1, 0, -1], 'out']), { pose: keys([0, 'walk'], [4.8, 'stand']), motion: { kind: 'walk', speed: 0.85 }, face: 1 }),
      // and the heir after him, his nephew Germanicus, whom he must adopt in turn
      fig(GERMANICUS, [-1.4, 0, -1.2], { face: 1, show: [k(0, 0), k(7, 0), k(8.4, 1, 'out')] }),
      ...ground('floor', -2.6, 5),
    ],
    captions: [
      say(0.8, 5.8, "He's allowed home in 2 CE. By 4 CE both grandsons Augustus chose as heirs have died."),
      quote(6.9, 4.5, 'I do this for the sake of the state.', 'Augustus, adopting Tiberius in 4 CE (Velleius Paterculus 2.104)'),
    ],
    sources: ['Velleius Paterculus 2.103-104', 'Suetonius, Tiberius 15 and 21', 'Cassius Dio 55.10a-13'],
    still: 9,
  }),
];
