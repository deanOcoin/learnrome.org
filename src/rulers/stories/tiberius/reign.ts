import { army, fig, globe, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene } from '../../../stage/script';
import { drift, ground, KEEP, SCREEN, SEJANUS, TIBERIUS, torch } from './screen';

/**
 * the accession he would not accept, then Germanicus: over the Rhine, called home, sent east, dead
 * at Antioch, and his ashes carried home through a silent crowd. Sejanus is already at the edge
 * of the picture.
 */

const ROME: readonly [number, number] = [12.49, 41.89];
const VETERA: readonly [number, number] = [6.45, 51.65];
const ANTIOCH: readonly [number, number] = [36.16, 36.2];

/** senators on their benches, each his own drawing */
const benches = (n: number, from: number): ArtRef[] => Array.from({ length: n }, (_, i) => ({ kit: 'senator', v: { seat: 'stool' }, seed: from + i }));

const AGRIPPINA: ArtRef = { kit: 'woman', v: { veil: true }, seed: 17 };
const MOURNERS = [torch([-7.35, 0, -1.9], 1), torch([-3.95, 0, -2], 2)];

export const REIGN: readonly Scene[] = [
  stage('senate', 16.8, {
    into: { kind: 'dip', dur: 0.9 },
    set: SCREEN,
    camera: { keys: [k(0, { pos: [0.2, 1.4, 9.8], look: [0.2, 1.45, -2], fov: 34 }), k(16.8, { pos: [0.6, 1.4, 9], look: [0.6, 1.45, -2], fov: 33 }, 'inOut')], keep: KEEP },
    cast: [
      // the senate house, and a statue of the dead Augustus, both held back toward the lamp
      fig('curia', [17, -13, -90], { h: 34 }),
      fig({ kit: 'statue', v: { kind: 'emperor' } }, [-7.6, -4.6, -30], { h: 11 }),
      army({ kit: 'senator', v: { seat: 'stool' } }, [-4.6, 0, -1.4], 4, { kind: 'stand', pose: 'sit', shape: 'line', gap: [1.15, 1], face: 1, variants: benches(4, 60), seed: 2 }),
      army({ kit: 'senator', v: { seat: 'stool' } }, [3.5, 0, -1.4], 2, { kind: 'stand', pose: 'sit', shape: 'line', gap: [1.15, 1], face: -1, variants: benches(2, 70), seed: 3 }),
      // Tiberius in the middle, protesting
      fig({ ...TIBERIUS, v: { ...TIBERIUS.v, crown: 'none' } }, [-0.4, 0, -1], { pose: 'raise', face: 1 }),
      // Asinius Gallus on his feet
      fig({ kit: 'senator', seed: 81 }, [1.9, 0, -1.05], { pose: keys([0, 'sit'], [8, 'point']), face: -1 }),
      // and in the doorway, the guard's new prefect
      fig(SEJANUS, [5.3, 0, -1.7], { face: -1, h: 2.5 }),
      ...ground('floor', -2.6, 6),
    ],
    captions: [
      title(0.6, 3.4, 'Rome, September 14 CE'),
      say(1.2, 7, "Tiberius already has the dead emperor's powers. In the senate he says only Augustus could carry that weight."),
      quote(8.4, 4.4, 'Which part of the state, Caesar, do you want entrusted to you?', 'Asinius Gallus, in Tacitus (Annals 1.12)'),
      say(13, 3.8, 'Finally he agrees. Tacitus thinks it was all an act.'),
    ],
    sources: ['Tacitus, Annals 1.11-13', 'Suetonius, Tiberius 24-25', 'Cassius Dio 57.2-3', 'Velleius Paterculus 2.124'],
    still: 9,
  }),

  globe('rhine', 13.5, {
    chapter: 'Germanicus',
    into: { kind: 'dip' },
    year: keys([0, 14], [4.6, 16], [8.6, 17], [11, 19]),
    roman: keys([0, 'augustus-dies-14ce'], [8.6, 'tiberius-14ce']),
    shots: [k(0, { at: [8.4, 51.2], d: 0.3 }), k(6, { at: [9, 49.5], d: 0.45 }, 'inOut'), k(13.5, { at: [27, 40.5], d: 0.78 }, 'inOut')],
    routes: [
      { id: 'over-the-rhine', path: [VETERA, [7.6, 52.1], [8.4, 52.4], [9.1, 52.25]], from: 0.8, to: 4.2, ink: 'rome' },
      { id: 'east', path: [ROME, [19.0, 40.4], [23.7, 37.98], [27.2, 38.4], ANTIOCH], from: 8.8, to: 12.4, ink: 'rome', dashed: true },
    ],
    marks: [
      { id: 'teutoburg', at: [8.4, 52.4], text: 'Varus’s eagles', glyph: 'battle', from: 2.6 },
      { id: 'antioch', at: ANTIOCH, text: 'Antioch', glyph: 'death', from: 12.2 },
    ],
    lit: [
      { target: { region: 'germania-magna' }, from: 5.2, ink: 'rival' },
      { target: { region: 'cappadocia' }, from: 8.6, ink: 'rome', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.4, "Germanicus, his adopted son, crosses the Rhine with eight legions and recovers two of Varus's eagles."),
      say(7.3, 6.1, 'In 16 Tiberius decides Germany costs too much. He recalls Germanicus and sends him east.'),
    ],
    sources: ['Tacitus, Annals 1.49-71 and 2.5-26', 'Tacitus, Annals 2.41-43', 'Suetonius, Tiberius 37 and Caligula 1-2', 'Cassius Dio 57.18'],
  }),

  // Brundisium: the widow comes down from the ship with the urn, through the crowd that came to see
  stage('ashes', 14.5, {
    into: { kind: 'dip', dur: 0.8 },
    set: SCREEN,
    camera: drift([1.6, 1.4, -2], [-0.8, 1.4, -2], 14.5),
    cast: [
      fig({ kit: 'trireme', v: { sail: false } }, [7.4, -0.5, -2.2], { h: 3.8, face: -1, flat: true, motion: { kind: 'float', speed: 0.15, amount: 0.04 } }),
      // the harbour water, in front of the quay's edge and under the ship
      ...[-13.2, 17.2].map((x) => fig({ kit: 'tiberius-ground', v: { edge: 'sea' }, seed: 12, pose: 'roll' }, [x, -0.22, -1.9], { flat: true })),
      // she walks from the ship with the urn held to her, the children after her
      fig(AGRIPPINA, keys([0, [4.2, 0, -1]], [13, [-1.4, 0, -1], 'linear']), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: 0.43 } }),
      fig('amphora', keys([0, [3.97, 1.1, -0.96]], [13, [-1.63, 1.1, -0.96], 'linear']), { h: 0.4, flat: true }),
      fig({ kit: 'child', seed: 3 }, keys([0, [5.2, 0, -1.05]], [13, [-0.4, 0, -1.05], 'linear']), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: 0.43 } }),
      fig({ kit: 'child', v: { girl: true }, seed: 6 }, keys([0, [5.9, 0, -1.1]], [13, [0.3, 0, -1.1], 'linear']), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: 0.43 } }),
      // the crowd, silent, with its torches: two knots of people with a torch between them
      army('crowd-person', [-5.6, 0, -1.8], 3, { kind: 'stand', pose: 'stand', shape: 'line', gap: [0.9, 1], face: 1, variants: [1, 2, 3].map((s) => ({ kit: 'crowd-person', seed: 90 + s })), seed: 5 }),
      army('crowd-person', [-2.3, 0, -1.8], 3, { kind: 'stand', pose: 'stand', shape: 'line', gap: [0.9, 1], face: 1, variants: [4, 5, 6].map((s) => ({ kit: 'crowd-person', seed: 90 + s })), seed: 6 }),
      ...MOURNERS.map((m) => m[0]),
      // Sejanus watches from the quay
      fig(SEJANUS, [5.2, 0, -1.6], { face: -1, h: 2.5 }),
      ...ground('rock', -2.6, 7),
    ],
    fx: MOURNERS.map((m) => m[1]),
    captions: [
      say(0.8, 6.4, 'In 19 Germanicus falls ill at Antioch. He dies convinced Piso, the governor of Syria, poisoned him.'),
      say(7.5, 6.7, "Agrippina brings the ashes home. Many blame Tiberius. Even Tacitus says there's no proof of poisoning."),
    ],
    sources: ['Tacitus, Annals 2.69-73, 3.1-2 and 3.14', 'Suetonius, Caligula 1-2', 'The senate’s decree on Piso, 20 CE (Senatus consultum de Cn. Pisone patre)'],
    still: 7,
  }),
];
