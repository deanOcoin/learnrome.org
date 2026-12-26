import { army, fig, fx, globe, k, keys, pushIn, quote, ride, say, stage } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { cave, wall } from './look';

/**
 * 68 and after: Vindex and Galba on the globe, the ride out of Rome before dawn in first person,
 * the villa (the death told, never shown), the false Neros of the east, and the painted rooms
 * buried, where the story began.
 */

const ROME: Vec2 = [12.48, 41.9];
const MOGONTIACUM: Vec2 = [8.27, 49.99];
const VESONTIO: Vec2 = [6.02, 47.24];
const CARTHAGO_NOVA: Vec2 = [-0.98, 37.6];

// the way down to the picture of the lyre-player on the buried wall, and back out from it
const PICTURE: Vec3 = [0, 3.1, -8];

export const END: readonly Scene[] = [
  globe('revolt', 15.2, {
    chapter: 'The end',
    year: 68,
    roman: 'nero-death-68ce',
    shots: [k(0, { at: [9.5, 44.8], d: 0.6 }), k(7, { at: [4.5, 45.8], d: 0.52 }, 'inOut'), k(15.2, { at: [3, 42.2], d: 0.56 }, 'inOut')],
    routes: [
      { id: 'rhine', path: [MOGONTIACUM, [7.35, 48.1], VESONTIO], from: 3.6, to: 6.4, ink: 'accent' },
      { id: 'galba', path: [CARTHAGO_NOVA, [0.9, 41.1], [3.0, 43.18], [7.3, 43.7], [10.4, 43.7], ROME], from: 9, to: 14.6, ink: 'rival', dashed: true },
    ],
    marks: [
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 0.4 },
      { id: 'vesontio', at: VESONTIO, text: 'Vesontio', glyph: 'battle', from: 6 },
      { id: 'carthago-nova', at: CARTHAGO_NOVA, text: 'Galba', glyph: 'crown', from: 8.4 },
    ],
    lit: [
      { target: { region: 'gallia-lugdunensis' }, from: 1, to: 7.4, ink: 'rival', pulse: true },
      { target: { region: 'hispania-tarraconensis' }, from: 8.4, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 7, 'Back home in 68 he hears of a revolt in Gaul. The Rhine legions crush the rebel governor Vindex.'),
      say(8, 7, "Galba, the old governor of Spain, declares for the senate and people. Nero's supporters slip away."),
    ],
    sources: ['Suetonius, Nero 40-47 and Galba 9-11', 'Plutarch, Galba 4-7', 'Cassius Dio 63.22-26'],
  }),

  stage('flight', 15, {
    into: { kind: 'dip', dur: 1 },
    set: {
      // the last of the night, the sky paling behind the hills ahead
      sky: { preset: 'dawn', sun: { az: 10, el: -7 }, stars: 0.6, clouds: 0.35 },
      ground: { kind: 'dry' },
      fog: { density: 0.42 },
      weather: { kind: 'mist', amount: 0.3 },
      far: [
        { kind: 'hills', z: -600, h: 70, seed: 3 },
        { kind: 'mountains', z: -2800, h: 700, seed: 9 },
      ],
      light: { from: 'right', strength: 0.8 },
    },
    // first person in the saddle, out along the road past the guard's camp; Suetonius has the
    // earth shake and lightning flash in his face as they go
    camera: ride({ path: [[0, 0, 26], [0.6, 0, 0], [-0.4, 0, -24]], t1: 15, rig: 'ride', hold: [{ kit: 'hold-reins', pose: 'walk' }], eye: 2.5, ahead: 30, fov: 50, shake: keys<number>([0, 0], [4.6, 0], [5, 0.6], [6.4, 0.1], [7, 0]) }),
    cast: [
      fig({ kit: 'rider-emperor', v: { beard: 'short', crown: 'none' }, seed: 3 }, keys<Vec3>([0, [-6.8, 0, 8]], [15, [-7.2, 0, -42]]), { pose: 'walk', motion: { kind: 'walk', speed: 3.4 } }),
      fig({ kit: 'rider-emperor', v: { beard: 'none', crown: 'none' }, seed: 6 }, keys<Vec3>([0, [7, 0, 4]], [15, [6.8, 0, -46]]), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: 3.4 } }),
      // the guard's camp off to the left, its men cheering for Galba round their fires
      fig('camp', [-30, 0, -54], { h: 6 }),
      army({ kit: 'legionary', v: { shield: 'imperial-purple' } }, [-18, 0, -42], 9, { kind: 'stand', pose: 'cheer', shape: 'line', gap: [1.7, 1], seed: 17 }),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn' }, [-13.5, 0, -41.4]),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 2 }, [-22.5, 0, -42.6]),
      fig('tree-cypress', [4.6, 0, 6], { h: 12 }),
      fig('tree-cypress', [-4.8, 0, -6], { h: 13 }),
      fig('tree-cypress', [5.2, 0, -20], { h: 12 }),
      fig('tree-cypress', [-5.4, 0, -40], { h: 13 }),
      fig('tree-pine', [14, 0, -58], { h: 15, face: -1 }),
    ],
    fx: [
      fx('glow', [-13.5, 2.1, -41.4], { size: 4.5, colour: 'fire', strength: 0.75, flicker: 0.5 }),
      fx('glow', [-22.5, 2.1, -42.6], { size: 4.5, colour: 'fire', strength: 0.75, flicker: 0.5 }),
      fx('lightning', [70, 0, -480], { height: 360, every: 9, strength: 0.8 }, { from: 4.6 }),
    ],
    captions: [
      say(0.8, 7, 'In June 68 the guard joins Galba. Before daybreak Nero rides out of Rome with four companions.'),
      say(8.2, 6.5, "Riding past the guard's camp he hears soldiers cheering for Galba, Suetonius says."),
    ],
    sources: ['Suetonius, Nero 47-48', 'Cassius Dio 63.27-28'],
  }),

  stage('artist', 19.2, {
    into: { kind: 'dip', dur: 1 },
    set: {
      sky: { preset: 'dawn', sun: { az: 40, el: 2 }, clouds: 0.3 },
      ground: { kind: 'grass' },
      fog: { density: 0.5 },
      weather: { kind: 'mist', amount: 0.45 },
      far: [{ kind: 'hills', z: -900, h: 110, seed: 7 }],
      light: { from: 'right', strength: 0.9 },
    },
    camera: { ...pushIn({ pos: [-2, 1.3, 10], look: [3, 2.2, -50], t1: 19.2, by: 0.1, fov: 38 }), keep: [30, 10] },
    cast: [
      // Phaon's villa, four miles out of Rome, in the half light
      fig('villa', [6, 0, -55], { h: 13 }),
      fig('tree-cypress', [-14, 0, -48], { h: 14 }),
      fig('tree-cypress', [22, 0, -60], { h: 15 }),
      // an olive by the path, near, framing the view
      fig('tree-olive', [-5.6, 0, -3.5], { h: 5.6 }),
      // the horsemen sent to take him alive, coming up the road
      // in front of the villa and near enough to the middle that a phone sees them come, at a walk,
      // reaching its door as he dies. there from the start rather than appearing at 5 s beside the
      // olive, and slower, so a phone has them in view while the caption says they are coming
      army('cavalry', [-20.6, 0, -49], 6, { kind: 'walk', rows: 2, gap: [3.2, 2.6], speed: 1.3, dir: [1, 0, 0], seed: 11 }),
    ],
    fx: [fx('glow', [4, 4.2, -54], { size: 4, strength: 0.5, flicker: 0.3 })],
    captions: [
      quote(0.8, 4.4, 'What an artist dies in me!', 'Nero at the villa as Suetonius tells it (Nero 49)'),
      say(5.6, 6.8, 'A letter arrives. The senate has named him a public enemy. Horsemen are coming up the road.'),
      say(12.8, 6.3, "As they approach, his secretary guides his hand and Nero kills himself. He's thirty."),
    ],
    still: 12,
    sources: ['Suetonius, Nero 49', 'Cassius Dio 63.29'],
  }),

  globe('false-neros', 13, {
    chapter: 'After him',
    into: { kind: 'fade', dur: 1.4 },
    year: [k(0, 69), k(5, 80), k(9, 88)],
    roman: 'four-emperors-69ce',
    // east far enough by the time Parthia is named to hold all three; reduced motion cuts there,
    // so this key keeps the whole of Parthia's label on a phone
    shots: [k(0, { at: [25, 38.2], d: 0.4 }), k(8.2, { at: [36.4, 36.6], d: 0.78 }, 'inOut'), k(13, { at: [36.5, 36.5], d: 0.78 }, 'inOut')],
    marks: [
      { id: 'cythnus', at: [24.43, 37.4], text: 'Cythnus, 69', glyph: 'dot', from: 1 },
      // somewhere in the province of Asia (Dio names no town), set inland so its name keeps clear of Cythnus's
      { id: 'asia', at: [29.4, 38.7], text: 'Asia, about 80', glyph: 'dot', from: 4.6 },
      { id: 'parthia', at: [44.58, 33.09], text: 'Parthia, 88', glyph: 'crown', from: 8.4 },
    ],
    lit: [{ target: { polity: 'parthia' }, from: 8.4, ink: 'rival' }],
    names: 'story',
    // Parthia backs the one of about 80 (Dio 66.19.3) and the one of 88 (Suetonius, Nero 57.2)
    captions: [
      say(0.6, 4.9, 'People bring flowers to his tomb for years, Suetonius says.'),
      say(5.9, 6.7, "In twenty years three men in the east claim to be Nero. Two have Parthia's backing."),
    ],
    // all three named, Parthia in view
    still: 11,
    sources: ['Suetonius, Nero 57', 'Tacitus, Histories 1.2 and 2.8-9', 'Cassius Dio 66.19.3'],
  }),

  // the coda: back under the Esquiline, from the painted lyre-player out to the buried wall
  stage('buried', 14.8, {
    into: { kind: 'fade', dur: 1.4 },
    set: cave(),
    camera: { keys: [k(0, { pos: [0, 3.1, -3.2], look: PICTURE, fov: 40 }), k(14.8, { pos: [0.4, 2.4, 6.5], look: [0, 3.6, -8], fov: 46 }, 'inOut')], keep: [12, 6] },
    cast: [...wall([0, 0, -8], 'white', { buried: true })],
    fx: [fx('light-shaft', [-2.66, 7.3, -7.7], { angle: 6, length: 7.5, width: 1.4, strength: 0.5, colour: 'lime-white', shafts: 2 }), fx('glow', [1.5, 2.6, -7.4], { size: 6, colour: 'fire', strength: 0.5, flicker: 0.4 })],
    captions: [
      say(0.8, 6.4, 'Later emperors drain his lake to build the Colosseum. Baths cover these rooms.'),
      say(7.6, 7, 'Fourteen centuries later painters copy the walls. The Italian for caves, *grotte*, gives us grotesque.'),
    ],
    sources: ['Martial, On the Spectacles 2', 'Suetonius, Vespasian 9', 'Giorgio Vasari, Lives of the Artists (Giovanni da Udine)'],
  }),
];
