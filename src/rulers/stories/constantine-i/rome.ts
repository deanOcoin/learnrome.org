import { aside, crane, crowd, dolly, fig, fx, k, keys, quote, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';

/**
 * Rome after the bridge: the guard disbanded, the senate's arch with its careful words, its
 * carvings taken from older emperors' monuments with the heads recut (seen close, in the relief
 * look they were carved in), and the letter agreed with Licinius at Milan.
 */

export const ROME_SCENES: readonly Scene[] = [
  stage('arch', 14.4, {
    chapter: 'Rome',
    // the arch whole over the crowd, as the senate's words are read
    still: 11,
    set: {
      sky: { preset: 'dusk', sun: { az: 46, el: 3 }, clouds: 0.35 },
      ground: { kind: 'stone' },
      fog: { density: 0.3 },
      // the skyline without its own Colosseum: the real one stands beside the arch
      far: [{ kind: 'city', z: -760, h: 70, v: { city: 'rome', era: 'republic' }, seed: 2 }],
      light: { from: 'right' },
    },
    camera: { ...crane({ at: [-5, 14], y: [1.3, 5], look: [[0, 8, -42], [0, 11.5, -42]], t1: 14.4, fov: [40, 38] }), keep: [30, 24] },
    cast: [
      fig({ kit: 'colosseum', v: { section: 'whole' } }, [-64, 0, -150], { h: 48 }),
      fig({ kit: 'arch', v: { bays: 3 } }, [0, 0, -42], { h: 21 }),
      crowd('crowd-person', [0, 0, -24], 26, { spread: 1.7, seed: 41, variants: ['crowd-person', 'citizen', 'senator'] }),
      crowd('crowd-person', [-9, 0, -12], 8, { spread: 1.4, seed: 43 }),
      fig('tree-pine', [26, 0, -66], { h: 15, face: -1 }),
    ],
    captions: [
      say(0.6, 6.4, 'For three centuries the praetorian guard has made and unmade emperors. In Rome, Constantine disbands it.'),
      say(7.2, 6.8, "In 315 the senate gives him an arch. The inscription credits *instinctu divinitatis*, a divinity's prompting."),
    ],
    sources: ['the Arch of Constantine, its inscription (CIL VI 1139)', 'Aurelius Victor, On the Caesars 40.25', 'Zosimus, New History 2.17'],
  }),

  stage('recut', 13.6, {
    // a cutaway to one of the roundels Hadrian's carvers made, reused on the arch: carved marble
    style: 'relief',
    into: { kind: 'fade', dur: 1 },
    still: 9,
    set: {
      sky: { preset: 'afternoon' },
      ground: { kind: 'none' },
      fog: { density: 0.05 },
      light: { from: 'left' },
    },
    camera: {
      keys: [
        k(0, { pos: [0.4, 1.9, 7.4], look: [0.3, 2, -2], fov: 34 }),
        k(5, { pos: [-0.3, 2.2, 0.4], look: [-0.36, 2.12, -2], fov: 32 }, 'inOut'),
        k(9.4, { pos: [-0.3, 2.2, 0.3], look: [-0.36, 2.12, -2], fov: 32 }, 'linear'),
        k(13.6, { pos: [-0.1, 2.2, 3.6], look: [-0.1, 2.2, -2], fov: 34 }, 'inOut'),
      ],
      // small, so a phone stays close on the head while the chisel works (the wide ends already show more)
      keep: [1.4, 1.1],
    },
    cast: [
      // the emperor on the lion hunt: bearded as Hadrian was, then, as the chisel works, as smooth as Constantine
      fig({ kit: 'rider-emperor', v: { beard: 'full', crown: 'none' } }, [-0.6, 0, -2], { pose: 'stand', show: keys([0, 1], [6.9, 1], [7.2, 0]) }),
      fig({ kit: 'rider-emperor', v: { beard: 'none', crown: 'none' } }, [-0.6, 0, -2], { pose: 'stand', show: keys([0, 0], [6.9, 0], [7.2, 1]) }),
      fig('lion', [1.9, 0, -1.8], { pose: 'roar', face: -1 }),
      fig({ kit: 'cavalry' }, [-2.6, 0, -2.6], { pose: 'stand' }),
      fig('tree-oak', [3.6, 0, -3], { h: 4.2, face: -1 }),
    ],
    fx: [fx('smoke', [-0.42, 2.12, -1.9], { size: 0.2, height: 0.8, rise: 0.3, wind: 0.15, amount: 0.55, colour: 'marble' }, { from: 6.2, to: 8.8 })],
    captions: [
      say(0.8, 6.6, 'Much of the carving comes from monuments to Trajan, Hadrian and Marcus Aurelius. Watch them recut a face.'),
      aside(7.6, 5.6, "An old account says he calls Trajan a wall-weed. Trajan's name covers so many buildings."),
    ],
    sources: ['the Arch of Constantine: the Hadrianic roundels and the Trajanic frieze, recut about 315', 'Epitome de Caesaribus 41.13', 'Ranuccio Bianchi Bandinelli, Rome: The Late Empire (1971)'],
  }),

  stage('letter', 15.2, {
    into: { kind: 'dip', dur: 1 },
    // the readers gathered at the board, the late one among them
    still: 11,
    set: {
      // early, the sun just up behind the street, so the readers stand dark against it
      sky: { preset: 'dawn', sun: { az: 14, el: 4 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.36 },
      weather: { kind: 'dust', amount: 0.15 },
      far: [{ kind: 'city', z: -520, h: 50, v: { city: 'generic' }, seed: 9 }],
      light: { from: 'right' },
    },
    // the letter, posted up in a street of Nicomedia, and the people stopping to read it
    camera: { ...dolly({ from: [1.4, 1.45, -1.6], to: [-0.4, 1.55, -3.4], look: [[0.4, 1.9, -9.4], [-0.2, 2, -9.4]], t1: 15.2, fov: 38 }), keep: [7.4, 3.6] },
    cast: [
      fig({ kit: 'inscription', v: { kind: 'board', lines: 12, heading: true } }, [0, 0, -9.4], { h: 3 }),
      crowd('crowd-person', [-3.3, 0, -8.6], 6, { spread: 1.1, seed: 51, variants: ['crowd-person', 'citizen'] }),
      crowd('crowd-person', [3.4, 0, -8.8], 6, { spread: 1.1, seed: 52, variants: ['citizen', 'crowd-person'] }),
      fig({ kit: 'citizen', seed: 9 }, [-1.5, 0, -8.2], { pose: 'point', face: 1 }),
      fig({ kit: 'citizen', v: { woman: true }, seed: 4 }, keys([0, [9, 0, -11]], [9, [2.2, 0, -10.2], 'out']), { pose: keys([0, 'walk'], [9, 'stand']), motion: { kind: 'walk', speed: 1 }, face: -1 }),
      // a church that is to be given back, and a bishop at its door. built before him, so no cross
      fig({ kit: 'church', v: { cross: false } }, [-24, 0, -64], { h: 15 }),
      fig({ kit: 'bishop', v: { cross: false } }, [-13.2, 0, -40], { pose: 'stand', face: 1 }),
      fig('tree-cypress', [13, 0, -30], { h: 12, face: -1 }),
      fig('tree-cypress', [16, 0, -36], { h: 13 }),
    ],
    captions: [
      say(0.8, 7, 'At Milan in 313 he and his fellow emperor Licinius agree to let everyone worship as they choose.'),
      quote(8, 6.6, 'So that whatever divinity there is in heaven may be kind to us and to all who live under our rule.', 'their letter, posted at Nicomedia in June 313 (Lactantius, On the Deaths of the Persecutors 48)'),
    ],
    sources: ['Lactantius, On the Deaths of the Persecutors 45 and 48', 'Eusebius, Ecclesiastical History 10.5'],
  }),
];
