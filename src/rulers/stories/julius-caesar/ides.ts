import { card, crane, crowd, fig, fx, k, keys, pushIn, say, aside, stage, title } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';

/**
 * how it ended, told with restraint: the Ides in first person until he covers his face, the hall
 * empty after, the funeral, and the comet at his games. nothing is shown of the killing itself.
 */

/** a senator who walks up to him from `from` and stands at `to` */
function closing(from: Vec3, to: Vec3, t0: number, t1: number, seed: number): CastSpec {
  const face: 1 | -1 = to[0] >= from[0] ? 1 : -1;
  return fig({ kit: 'senator', seed }, keys([0, from], [t0, from], [t1, to, 'inOut']), {
    pose: keys([0, 'stand'], [t0, 'walk'], [t1, 'stand']),
    motion: { kind: 'walk', speed: 1 },
    face,
  });
}

// the same two lights pick out Pompey's statue before and after the hall empties
function pompey(x: number, z: number) {
  const lamps = [x - 3.8, x + 3.8];
  return {
    cast: [
      fig({ kit: 'statue-hero', v: { holds: 'globe', metal: false } }, [x, 0, z], { h: 7.5, face: -1 }),
      ...lamps.map((at) => fig('brazier', [at, 0, z - 0.5], { h: 1.45, pose: 'burn' })),
    ],
    fx: lamps.map((at) => fx('glow', [at, 1, z - 0.45], { size: 3.6, colour: 'fire', strength: 0.52, flicker: 0.24 })),
  };
}

const HALL = pompey(7.5, -17);
const EMPTY = pompey(2.6, -12.5);

export const IDES: readonly Scene[] = [
  stage('ides', 19.6, {
    chapter: 'Caesar goes to the senate',
    // a still for readers who asked for less motion: the senators gathered close
    still: 12.6,
    set: {
      sky: { preset: 'interior' },
      ground: { kind: 'marble' },
      fog: { density: 0.55 },
      light: { from: 'right' },
    },
    // first person, seated: the eye of a man in his chair as the senators gather round
    camera: {
      keys: [k(0, { pos: [0, 1.25, 3.2], look: [0.6, 1.6, -12], fov: 46 }), k(19.6, { pos: [0, 1.25, 2.3], look: [0, 1.7, -12], fov: 46 }, 'inOut')],
      rig: { kind: 'stand', amount: 0.8 },
    },
    cast: [
      ...HALL.cast,
      crowd('senator', [-7, 0, -14], 9, { spread: 1.8, seed: 71 }),
      crowd('senator', [8, 0, -12], 7, { spread: 1.8, seed: 72 }),
      closing([-7, 0, -13], [-1.8, 0, -3.6], 2.5, 11, 1),
      closing([6, 0, -14], [1.6, 0, -3.2], 3.5, 11.6, 2),
      closing([-2, 0, -18], [-0.2, 0, -4.4], 4.5, 12.2, 3),
      closing([10, 0, -9], [3.2, 0, -2.6], 5.5, 12.4, 4),
      closing([-11, 0, -7], [-3.4, 0, -2.4], 6.5, 12.8, 5),
      // the fold of his own toga, drawn up over his eyes
      fig('toga-fold', keys([0, [0, -2.9, -1]], [15.2, [0, -2.9, -1]], [17.6, [0, -1.25, -1], 'out']), { on: 'camera' }),
    ],
    fx: [fx('light-shaft', [9, 16, -10], { angle: 28, length: 24, width: 5, strength: 0.6, shafts: 4 }), ...HALL.fx],
    captions: [
      title(2.6, 3.6, 'Rome, 15 March 44 BCE'),
      say(1.2, 6.4, "The senate meets in a hall of Pompey's theater. Caesar plans to march on Parthia in three days."),
      say(8, 6.4, 'Some sixty senators close around him as if to ask a favor. Under their togas they carry daggers.'),
      say(14.8, 4.8, 'Seeing the blades, he draws his toga over his head, Suetonius says.'),
    ],
    sources: ['Suetonius, Caesar 80-82', 'Plutarch, Caesar 66', 'Appian, Civil Wars 2.111-117', 'Nicolaus of Damascus, Life of Augustus 24'],
  }),

  stage('statue', 14.6, {
    into: { kind: 'dip', dur: 1.6, colour: 'letterbox' },
    set: {
      sky: { preset: 'interior' },
      ground: { kind: 'marble' },
      fog: { density: 0.5 },
      light: { from: 'right' },
    },
    camera: crane({ at: [-1.5, 3], y: [3.4, 1.0], look: [[2.4, 5.2, -12.5], [1.2, 1.3, -10]], t1: 14.6, fov: 40 }),
    cast: [
      ...EMPTY.cast,
      fig('curule-chair', [0.6, 0, -9.4], { turn: 96, h: 1.1 }),
      crowd('senator', [-12, 0, -22], 14, { spread: 1.6, seed: 73, pose: 'walk' }),
    ],
    fx: [fx('light-shaft', [8, 15, -8], { angle: 30, length: 22, width: 4, strength: 0.7, shafts: 3 }), ...EMPTY.fx],
    captions: [
      say(1.2, 6.4, "He falls beneath Pompey's statue, wounded twenty-three times. The killers rush out crying liberty."),
      aside(7.9, 6.5, 'Shakespeare wrote *Et tu, Brute?* Suetonius reports a rumor that Caesar said in Greek, “You too, child?”'),
    ],
    sources: ['Suetonius, Caesar 82', 'Plutarch, Caesar 66 and Brutus 17', 'Appian, Civil Wars 2.117-119', 'Shakespeare, Julius Caesar 3.1'],
  }),

  stage('funeral', 15.5, {
    set: {
      sky: { preset: 'night', stars: 0.4, clouds: 0.45 },
      ground: { kind: 'stone' },
      fog: { density: 0.45 },
      weather: { kind: 'embers', amount: 0.55 },
      far: [{ kind: 'city', z: -520, h: 60, v: { city: 'rome', era: 'republic' }, seed: 3 }],
    },
    camera: pushIn({ pos: [0.5, 1.8, 10], look: [0, 4.2, -26], t1: 15.5, by: 0.12, fov: 42 }),
    cast: [
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [-21, 0, -48]),
      fig('basilica', [24, 0, -54], { face: -1 }),
      fig('couch', [0, 0.4, -24], { h: 1.8 }),
      crowd('crowd-person', [0, 0, -15], 46, { spread: 1.45, seed: 81, variants: ['crowd-person', 'citizen'] }),
      crowd('crowd-person', [-1, 0, -4.5], 12, { spread: 1.3, seed: 82, pose: 'raise' }),
    ],
    fx: [
      fx('fire', [0, 0, -24], { size: 4.8, width: 5.2, embers: 1, glow: 0.8 }),
      fx('smoke', [0, 4, -24], { size: 5, height: 90, rise: 2.4, wind: 1.2, amount: 0.7 }),
      fx('glow', [0, 3.5, -24], { size: 32, strength: 0.55, colour: 'ember', flicker: 0.5 }),
    ],
    captions: [
      say(0.8, 6.8, "Antony shows the crowd Caesar's torn toga at the funeral. They build a pyre and burn him in the Forum."),
      say(8, 6.8, "Caesar's will leaves his gardens to the people. He adopts his great-nephew Octavius, eighteen, as his son."),
    ],
    sources: ['Suetonius, Caesar 83-85', 'Appian, Civil Wars 2.143-148', 'Plutarch, Caesar 68'],
  }),

  stage('comet', 16, {
    chapter: 'A star appears for seven days',
    set: {
      sky: { preset: 'dusk', sun: { az: 80, el: -4 }, stars: 0.5, clouds: 0.15 },
      ground: { kind: 'dry' },
      fog: { density: 0.35 },
      far: [
        { kind: 'city', z: -760, h: 70, v: { city: 'rome', era: 'republic' }, seed: 5 },
        { kind: 'hills', z: -2600, h: 220, seed: 8 },
      ],
      light: { from: 'right' },
    },
    camera: { keys: [k(0, { pos: [1, 1.5, 9], look: [-4, 3, -40], fov: 42 }), k(16, { pos: [0.5, 1.9, 7.5], look: [-9, 12, -40], fov: 46 }, 'inOut')] },
    cast: [
      crowd('crowd-person', [1, 0, -9], 30, { spread: 1.5, seed: 91, pose: 'raise', variants: ['crowd-person', 'citizen', 'crowd-person'] }),
      fig({ kit: 'temple-roman', v: { columns: 4 } }, [24, 0, -70], { face: -1 }),
      fig('tree-pine', [-18, 0, -34], { h: 14 }),
    ],
    fx: [fx('comet', [-170, 150, -760], { size: 380, tail: 10, curve: 0.5, width: 0.34, rise: 4 }, { from: 0.4 })],
    captions: [
      title(2.6, 3.6, 'Rome, July 44 BCE'),
      say(1.2, 6.8, "A comet shines for seven days during Caesar's victory games. Romans say it's his soul among the gods."),
      say(8.6, 6.2, "Pliny quotes the heir's memoir. In private, Octavius thought the comet had risen for him."),
    ],
    sources: ['Suetonius, Caesar 88', 'Pliny the Elder, Natural History 2.93-94', 'Cassius Dio 45.7'],
  }),

  card('name', 15, {
    into: { kind: 'fade', dur: 1.6 },
    set: {
      sky: { preset: 'dawn', sun: { az: 38, el: 1 }, clouds: 0.4 },
      ground: { kind: 'dry' },
      fog: { density: 0.45 },
      far: [{ kind: 'city', z: -900, h: 70, v: { city: 'rome', era: 'republic' }, seed: 4 }],
    },
    card: { title: 'Caesar' },
    captions: [
      say(0.8, 6.4, "The Republic never returns. Caesar's heir becomes Rome's first emperor and takes the name Caesar."),
      say(7.6, 7, 'Later emperors take that name as a title. You can still hear it in German *Kaiser* and Russian *tsar*.'),
    ],
    sources: ['Suetonius, Augustus 7', 'Cassius Dio 47.18-19', 'Tacitus, Annals 1.1-2'],
  }),
];
