import { aside, army, dolly, far, fig, quote, say, stage } from '../../../stage/dsl';
import type { ArtRef, CameraSpec, CastSpec, Scene } from '../../../stage/script';
import { carve, LIVIA, PRINCEPS, tablet } from './stone';

/**
 * the city: Rome of brick cut in rough limestone, then a wipe across the same street into marble
 * (the relief look: the city turns to marble as the wipe passes), and the Altar of Augustan Peace,
 * its family walking to the sacrifice in marble as they still do on its wall.
 */

// one street seen in both looks: the camera runs on from the brick scene into the marble one
const STREET_CAM = (t1: number, from: number, to: number): CameraSpec => ({
  ...dolly({ from: [from, 1.6, 10], to: [to, 1.7, 9.6], look: [[from, 4.6, -30], [to, 4.8, -30]], t1, fov: 42 }),
  keep: [20, 12],
});

// the brick city: tenements and an old temple of tufa and painted clay in scaffolding, men at work
const BRICK: readonly CastSpec[] = [
  fig('insula', [-24, 0, -44], { h: 15 }),
  fig({ kit: 'tarquin-the-proud-temple', v: { built: 'rising' } }, [-7, 0, -52], { h: 13 }),
  fig('insula', [9, 0, -46], { h: 14 }),
  fig('insula', [25, 0, -52], { h: 18, face: -1 }),
  fig({ kit: 'wall', v: { kind: 'roman' } }, [0, 0, -70], { h: 10 }),
  army('worker', [-6, 0, -16], 6, { kind: 'stand', pose: 'stand', shape: 'line', gap: [2.6, 1], seed: 61 }),
  army('worker', [6, 0, -18], 5, { kind: 'stand', pose: 'stand', shape: 'line', gap: [2.6, 1], seed: 62 }),
  fig('cart', [12, 0, -14], { face: -1 }),
];

// the marble city in the same places: temples, the Forum of Augustus, Agrippa's Pantheon
const MARBLE: readonly CastSpec[] = [
  fig({ kit: 'temple-roman', v: { columns: 8 } }, [-23, 0, -48], { h: 17 }),
  fig('pantheon', [-6, 0, -56], { h: 18 }),
  fig({ kit: 'temple-roman', v: { columns: 6 } }, [10, 0, -46], { h: 16, face: -1 }),
  fig({ kit: 'arch', v: { bays: 3 } }, [26, 0, -52], { h: 16 }),
  fig('basilica', [0, 0, -80], { h: 14 }),
  army('citizen', [-6, 0, -16], 6, { kind: 'walk', shape: 'line', gap: [2.6, 1], speed: 0.6, seed: 63, variants: ['citizen', 'senator', 'woman', 'citizen'] }),
  army('citizen', [6, 0, -18], 5, { kind: 'walk', shape: 'line', gap: [2.6, 1], speed: 0.5, dir: [-1, 0, 0], face: -1, seed: 64, variants: ['woman', 'citizen', 'child'] }),
];

// the procession on the altar's south wall, walking left to the sacrifice above its band of
// acanthus, as it is carved: flat to the wall, a slow walk. the band is 1.25 m tall; they stand on it
const BAND = 1.25;
const walker = (art: ArtRef, x: number, z: number, face: 1 | -1 = -1): CastSpec =>
  fig(art, [x, BAND, z], { face, flat: true, motion: { kind: 'walk', speed: 0.22, dir: [-1, 0, 0] } });
const PROCESSION: readonly CastSpec[] = [
  walker({ kit: 'priest', seed: 1 }, -6.4, -6.2),
  walker({ kit: 'priest', seed: 2 }, -5.1, -6.25),
  // he wears the laurel on the frieze, which is how he can be told from the priests
  walker({ ...PRINCEPS, v: { ...PRINCEPS.v, crown: 'laurel' } }, -3.7, -6.15),
  walker({ kit: 'priest', seed: 4 }, -2.3, -6.25),
  walker({ kit: 'priest', seed: 5 }, -1.0, -6.2),
  walker({ kit: 'priest', seed: 11 }, 0.5, -6.15),
  // a little boy holds on to Agrippa's toga, and looks back
  walker({ kit: 'child', seed: 3 }, 0.95, -6.1, 1),
  walker(LIVIA, 2.4, -6.25),
  walker({ kit: 'senator', seed: 7 }, 3.7, -6.2),
  walker({ kit: 'woman', v: { veil: true, seat: 'none' }, seed: 9 }, 5, -6.25),
  walker({ kit: 'child', v: { girl: true }, seed: 6 }, 5.9, -6.1),
  walker({ kit: 'senator', seed: 8 }, 7.1, -6.2),
  walker({ kit: 'priest', seed: 12 }, 8.4, -6.25),
];

// the band of acanthus under them, stretches side by side, far enough left for the end of the dolly
const ACANTHUS: readonly CastSpec[] = [-2, -1, 0, 1, 2].map((i) =>
  fig({ kit: 'augustus-acanthus', seed: i + 2 }, [i * 4 * 1.0, 0, -6], { flat: true, h: BAND }),
);

export const MARBLE_SCENES: readonly Scene[] = [
  stage('brick', 14, {
    chapter: 'I restored eighty-two temples',
    set: tablet({ far: [far('hills', -600, { h: 40, seed: 3 })] }),
    camera: STREET_CAM(14, -3, 0),
    cast: BRICK,
    fx: [carve('DVO ET OCTOGINTA TEMPLA DEVM IN VRBE|CONSVL SEXTVM REFECI', { from: 0.6, time: 5.4 })],
    captions: [
      quote(0.8, 6.6, 'In my sixth consulship I restored eighty-two temples of the gods in the city, neglecting none.', 'Augustus, Res Gestae 20'),
      say(7.6, 6.2, "Rome is plain for an empire's capital, Suetonius says, and given to floods and fires."),
    ],
    sources: ['Res Gestae 19-21', 'Suetonius, Augustus 28.3-29', 'Strabo 5.3.7-8'],
  }),

  stage('marble', 15, {
    into: { kind: 'wipe', dur: 2.6 },
    style: 'relief',
    still: 5.4,
    set: tablet({ far: [far('hills', -600, { h: 40, seed: 3 })] }),
    camera: STREET_CAM(15, 0, 3),
    cast: MARBLE,
    captions: [
      say(0.8, 6.4, 'He could boast, Suetonius says, that he found Rome a city of brick and left it a city of marble.'),
      // augustan walls are concrete faced with tufa; fired brick comes in later
      aside(7.8, 6.6, 'Much of it is a marble skin on concrete and local stone. Dio says he meant the empire, made to last.'),
    ],
    sources: ['Suetonius, Augustus 28.3', 'Cassius Dio 56.30.3-4', 'Vitruvius, On Architecture 2.8'],
  }),

  stage('ara', 19, {
    into: { kind: 'fade', dur: 1.2 },
    style: 'relief',
    still: 9,
    set: tablet(),
    // walking with the procession, far enough forward that Augustus himself is in it, at the left
    camera: { ...dolly({ from: [0.6, 1.95, 1.6], to: [-3.2, 1.95, 1.3], look: [[0.4, 1.95, -6], [-3.4, 1.95, -6]], t1: 19, fov: 44 }), keep: [7.5, 3.6] },
    cast: [...ACANTHUS, ...PROCESSION],
    fx: [carve('ARAM PACIS AVGVSTAE SENATVS PRO REDITV MEO|CONSACRANDAM CENSVIT', { from: 0.6, time: 5.6 })],
    captions: [
      quote(0.8, 6.6, 'For my return the senate voted to consecrate an altar of Augustan Peace, by the Field of Mars.', 'Augustus, Res Gestae 12'),
      say(7.6, 5.2, "His family walks to the sacrifice. A small boy holds on to Agrippa's toga."),
      aside(13.1, 5.8, 'It is voted in 13 BCE. The consuls that year are Tiberius and Publius Quinctilius Varus.'),
    ],
    sources: ['Res Gestae 12.2', 'Cassius Dio 54.25.3', 'Ovid, Fasti 1.709-722', 'The Ara Pacis Augustae, Rome (dedicated 30 January 9 BCE)'],
  }),
];
