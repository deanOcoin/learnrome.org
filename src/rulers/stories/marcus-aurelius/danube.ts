import { army, crowd, dolly, far, fig, fx, globe, k, keys, quote, say, aside, stage } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec2 } from '../../../stage/script';
import { atTable, camp, campNight, LEGION, legion, people } from './look';

/**
 * the war on the Danube, about 167 to 175: the invasion of Italy on the globe, the palace's
 * treasures sold to pay for it, the notebook in the tent, the rain miracle as Dio tells it, and
 * the same moment carved on his column in Rome.
 */

const BOHEMIA: Vec2 = [14.6, 49.6];
const CROSSING: Vec2 = [16.4, 48.2];
const POETOVIO: Vec2 = [15.87, 46.42];
const EMONA: Vec2 = [14.51, 46.05];
const AQUILEIA: Vec2 = [13.37, 45.77];
const OPITERGIUM: Vec2 = [12.5, 45.78];
const CARNUNTUM: Vec2 = [16.87, 48.11];
const GRANUA: Vec2 = [18.65, 48.05];

const CAMP = camp();

/** the Quadi along the ridge: waiting, then breaking as the lightning falls among them */
const QUADI = (pose: string): CastSpec[] => [army('german', [0, 0, -24], 26, { kind: 'stand', shape: 'line', gap: [2.3, 1], jitter: 0.5, seed: 61, pose })];

/** the Roman square, parched, then faces and arms up to the rain */
const SQUARE = (pose: string): CastSpec[] => [
  army(LEGION, [-6.4, 0, -5], 9, { kind: 'stand', rows: 3, gap: [1.5, 1.8], seed: 62, jitter: 0.3, pose, variants: legion(5, 60) }),
  army(LEGION, [7.4, 0, -5.6], 9, { kind: 'stand', rows: 3, gap: [1.5, 1.8], seed: 63, jitter: 0.3, pose, face: -1, variants: legion(5, 70) }),
  fig({ ...LEGION, seed: 71 }, [-2.6, 0, 2.8], { face: 1, pose: pose === 'stand' ? 'kneel' : pose }),
  fig({ ...LEGION, seed: 72 }, [2.8, 0, 2.2], { face: -1, pose }),
  // two of them near, in the middle, where a phone's narrow view still finds them
  fig({ ...LEGION, seed: 73 }, [-0.9, 0, 0.2], { face: 1, pose: pose === 'stand' ? 'kneel' : pose }),
  fig({ ...LEGION, seed: 74 }, [1.1, 0, -0.6], { face: -1, pose }),
  fig('eagle-standard', [-0.6, 0, -6.2]),
];

export const DANUBE: readonly Scene[] = [
  globe('danube', 15, {
    chapter: 'The Danube',
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 167], [4, 170], [10, 172]),
    roman: 'marcomannic-166ce',
    shots: [k(0, { at: [14.4, 47.2], d: 0.36 }), k(7, { at: [14.6, 46.9], d: 0.31 }, 'inOut'), k(15, { at: [16.8, 47.6], d: 0.3 }, 'inOut')],
    routes: [
      { id: 'raid', path: [BOHEMIA, CROSSING, POETOVIO, EMONA, AQUILEIA, OPITERGIUM], from: 0.8, to: 6.4, ink: 'rival', dashed: true },
      { id: 'north', path: [AQUILEIA, EMONA, POETOVIO, CARNUNTUM, GRANUA], from: 8.6, to: 13.4, ink: 'rome' },
    ],
    marks: [
      { id: 'aquileia', at: AQUILEIA, text: 'Aquileia', glyph: 'siege', from: 5.2 },
      { id: 'opitergium', at: OPITERGIUM, text: 'Opitergium', glyph: 'death', from: 6.2 },
      { id: 'carnuntum', at: CARNUNTUM, text: 'Carnuntum', glyph: 'crown', from: 11.4 },
      { id: 'granua', at: GRANUA, text: 'the Granua', glyph: 'dot', from: 13 },
    ],
    lit: [
      { target: { region: 'pannonia' }, from: 1, to: 9, ink: 'rival', pulse: true },
      { target: { region: 'noricum' }, from: 1.6, to: 9, ink: 'rival', pulse: true },
      { target: { region: 'venetia' }, from: 4.8, to: 9, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.8, 'About 170 the Marcomanni and Quadi break across the Danube, cross the Alps and lay siege to Aquileia.'),
      say(7.8, 7, 'No foreign army has stood in Italy for nearly three centuries. Marcus goes north to the river, and stays.'),
    ],
    still: 12,
    sources: ['Cassius Dio 72.3 and 72.11-21', 'Ammianus Marcellinus 29.6.1', 'Historia Augusta, Marcus 14 and 22', 'Lucian, Alexander 48'],
  }),

  stage('auction', 13.4, {
    into: { kind: 'ink', dur: 1.2 },
    set: {
      sky: { preset: 'afternoon', sun: { az: -30, el: 16 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.25 },
      far: [far('city', -700, { h: 80, v: { city: 'rome' }, seed: 7 })],
      light: { from: 'left', strength: 1.15 },
    },
    camera: { ...dolly({ from: [-3, 1.25, 6.4], to: [1.6, 1.35, 5.8], look: [[-1.4, 1.9, -8], [1.2, 2.1, -8]], t1: 13.4, fov: 40 }), keep: [10, 5] },
    cast: [
      // Trajan's Forum: his column, his basilica
      fig('column-trajan', [-13, 0, -46]),
      fig('basilica', [22, 0, -66], { face: -1 }),
      // the crier on his stand, the treasures laid out in front of him: the cups, the crystal and the
      // silk robe the caption names on a table in the middle, where a phone keeps them
      fig({ kit: 'tribunal', v: { kind: 'timber' } }, [0.4, 0, -7.4], { h: 1.4 }),
      fig({ kit: 'citizen', seed: 17 }, [0.4, 1.0, -7.5], { pose: [k(0, 'point'), k(5, 'raise')], face: -1 }),
      fig('marcus-aurelius-treasures', [0.1, 0, -3.2]),
      fig({ kit: 'chest', v: { open: true } }, [-2.2, 0, -3.5]),
      fig({ kit: 'amphora', seed: 3 }, [1.9, 0, -3.7]),
      fig({ kit: 'amphora', seed: 4 }, [2.5, 0, -4], { face: -1 }),
      fig('couch', [3.6, 0, -4.4], { face: -1 }),
      fig({ kit: 'statue', v: { kind: 'god' } }, [-3.4, 0, -4.6], { h: 2.4 }),
      fig({ kit: 'lampstand', pose: 'still' }, [5.2, 0, -4.8]),
      // the bidders, round the stand and either side
      crowd('crowd-person', [0.6, 0, -9.4], 12, { pose: 'raise', spread: 1.2, seed: 41, variants: people(6, 40) }),
      crowd('crowd-person', [-6.4, 0, -5.4], 5, { pose: 'raise', spread: 1.3, seed: 42, variants: people(4, 50) }),
      crowd('crowd-person', [7.4, 0, -6], 5, { spread: 1.3, seed: 43, variants: people(4, 60) }),
    ],
    captions: [
      say(0.8, 7, 'To pay for the war without new taxes, he auctions the palace treasures: gold cups, crystal, silk robes.'),
      quote(8.2, 5, 'A purple robe: sheep’s wool, dyed in the blood of a shellfish.', 'Marcus, Meditations 6.13'),
    ],
    still: 7,
    sources: ['Historia Augusta, Marcus 17.4-5 and 21.9', 'Eutropius 8.13', 'Marcus Aurelius, Meditations 6.13'],
  }),

  // the same table, further into the war: through the door, beyond the river, a village burns
  stage('granua', 14, {
    into: { kind: 'dip', dur: 1.2 },
    set: campNight(),
    camera: atTable(14, 'write', [1.4, 0.8]),
    // the huts stand in front of the fire, so they show against it as the column's burning huts do
    cast: [...CAMP.cast, fig('marcus-aurelius-huts', [11, 0, -125])],
    // the village right of the door's middle, clear of the lamp's flame below it
    fx: [
      ...CAMP.fx,
      fx('fire', [11, 0, -128], { size: 7, width: 12, embers: 0.5, glow: 1 }),
      fx('smoke', [11, 6, -128], { size: 8, height: 80, rise: 2, wind: 2.4, amount: 0.6 }),
      fx('glow', [11, 5, -126], { size: 30, strength: 0.6, colour: 'ember', flicker: 0.4 }),
    ],
    captions: [
      say(0.8, 5.8, 'He never writes of a battle. One book ends: among the Quadi, on the river Granua.'),
      quote(7, 6.8, 'A spider is proud to catch a fly, one man a hare, another Sarmatians. Are they not all robbers?', 'Marcus, Meditations 10.10'),
    ],
    still: 10,
    // the column shows Roman soldiers burning the villages north of the river, scene after scene
    sources: ['Marcus Aurelius, Meditations 1.17 and 10.10', 'Column of Marcus Aurelius, Rome (the burning villages)'],
  }),

  stage('thirst', 8.4, {
    into: { kind: 'ink', dur: 1.2 },
    set: {
      sky: { preset: 'noon', sun: { az: 20, el: 60 }, clouds: 0.05 },
      ground: { kind: 'dry' },
      fog: { density: 0.25 },
      weather: { kind: 'dust', amount: 0.5 },
      far: [far('hills', -320, { h: 46, seed: 8 }), far('mountains', -2400, { h: 600, seed: 3 })],
      light: { from: 'right', strength: 1.2 },
    },
    // in the ranks, looking out at the enemy along the ridge
    camera: { keys: [k(0, { pos: [0, 1.7, 6.2], look: [3, 2.4, -40], fov: 44 }), k(8.4, { pos: [0, 1.7, 5.6], look: [1, 2.6, -40], fov: 44 }, 'inOut')], rig: { kind: 'stand', amount: 0.5 }, keep: [30, 10] },
    cast: [...QUADI('stand'), ...SQUARE('stand')],
    captions: [say(0.8, 7, 'Summer, about 172. The Quadi trap a Roman army in the heat without water, Dio says, and wait for thirst.')],
    still: 5,
    sources: ['Cassius Dio 72.8'],
  }),

  // the sky breaks on a flash: the same ranks in the downpour, looking up, the lightning on the ridge
  stage('storm', 8.8, {
    into: { kind: 'flash', dur: 0.5 },
    set: {
      sky: { preset: 'storm', clouds: 0.9 },
      ground: { kind: 'mud' },
      fog: { density: 0.4 },
      weather: { kind: 'rain', amount: 0.95 },
      far: [far('hills', -320, { h: 46, seed: 8 }), far('mountains', -2400, { h: 600, seed: 3 })],
      light: { from: 'right', strength: 1 },
    },
    camera: {
      keys: [k(0, { pos: [0, 1.62, 5.6], look: [0.6, 16, -40], fov: 50 }), k(3, { pos: [0, 1.62, 5.6], look: [0.8, 14, -40], fov: 50 }, 'inOut'), k(8.8, { pos: [0, 1.62, 5.3], look: [2.2, 4, -40], fov: 48 }, 'inOut')],
      // his own helmet held out to catch it
      rig: { kind: 'stand', amount: 0.7, hold: [{ kit: 'marcus-aurelius-helmet', pose: 'fill' }] },
      shake: keys([0, 0.4], [1.2, 0.05], [8.8, 0]),
      keep: [30, 12],
    },
    cast: [...QUADI('run'), ...SQUARE('raise')],
    fx: [
      fx('lightning', [-24, 0, -64], { height: 90, every: 2.2, strength: 1 }, { from: 0.2 }),
      fx('lightning', [26, 0, -60], { height: 80, every: 3.1, strength: 0.9 }, { from: 1.4 }),
    ],
    captions: [say(0.8, 7, 'A storm breaks over them. They drink rain from their helmets as hail and lightning fall on the enemy.')],
    still: 6,
    sources: ['Cassius Dio 72.8-10', 'Column of Marcus Aurelius, scene 16'],
  }),

  stage('column', 14, {
    into: { kind: 'ink', dur: 1.4 },
    set: {
      sky: { preset: 'afternoon', sun: { az: -50, el: 24 } },
      ground: { kind: 'none' },
      fog: { density: 0.08 },
      light: { from: 'left', strength: 1.2 },
    },
    // up the band from the soldiers to the god's face
    camera: { keys: [k(0, { pos: [0.3, 1.5, 1.6], look: [0, 1.7, -8.4], fov: 46 }), k(14, { pos: [0, 3.5, 2.2], look: [0, 3.6, -8.4], fov: 44 }, 'inOut')], keep: [7.4, 4.4] },
    cast: [
      fig('marcus-aurelius-shaft', [0, -5.33, -8.6], { flat: true }),
      fig({ kit: 'marcus-aurelius-rain-god', pose: 'pour' }, [0.2, 0, -8.5], { flat: true }),
      // the soldiers under the rain, shields up, and the drowned enemy at the god's other hand
      ...([-4.4, -3.3, -2.2, -1.1, 0] as const).map((x, i): CastSpec => fig({ ...LEGION, seed: 81 + i }, [x, 0, -8.3 + (i % 2) * 0.05], { flat: true, h: 2.9, pose: i % 2 ? 'raise' : 'kneel' })),
      // he falls once as the ink settles, then lies by the other, as the column carves its drowned:
      // a falling pose loops, so the fall gets a cast of its own
      fig({ kit: 'german', seed: 3 }, [2.2, 0, -8.3], { flat: true, h: 2.9, pose: 'fight', face: -1, to: 1.8 }),
      fig({ kit: 'german', seed: 3 }, [2.2, 0, -8.3], { flat: true, h: 2.9, pose: 'fall', face: -1, from: 1.8, to: 3 }),
      fig({ kit: 'german', seed: 3 }, [2.2, 0, -8.3], { flat: true, h: 2.9, pose: 'lie', face: -1, from: 2.9 }),
      // lying the same way as the one who falls, so the two never lie head to head
      fig({ kit: 'german', seed: 5 }, [3.9, 0, -8.28], { flat: true, h: 2.9, pose: 'lie', face: -1 }),
      // the band above, the march goes on: the emperor on horseback at the head of his men
      fig({ kit: 'rider-emperor', v: { beard: 'full', crown: 'none' }, seed: 61 }, [3.4, 5.36, -8.3], { flat: true, h: 3.2 }),
      ...([-4.8, -3.7, -2.6, -1.5, -0.4, 0.7] as const).map((x, i): CastSpec => fig({ ...LEGION, seed: 91 + i }, [x, 5.36, -8.3], { flat: true, h: 2.6 })),
      // and the band below, where a tall phone sees it: more of the army, carved standing still
      ...([-3.6, -2.4, -1.2, 0, 1.2, 2.4] as const).map((x, i): CastSpec => fig({ ...LEGION, seed: 101 + i }, [x, -5.3, -8.3], { flat: true, h: 2.6 })),
    ],
    captions: [
      say(0.8, 6.8, 'On his column in Rome, the rain is a god: an old man with spread wings, the water pouring off him.'),
      aside(8, 5.6, 'Dio credits an Egyptian magician. Christians later said the prayers were theirs.'),
    ],
    still: 9,
    sources: ['Column of Marcus Aurelius, Rome, scene 16', 'Cassius Dio 72.8-10', 'Eusebius, Church History 5.5', 'Tertullian, Apology 5.6'],
  }),
];
