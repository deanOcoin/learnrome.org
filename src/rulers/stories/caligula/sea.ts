import { army, crowd, dolly, far, fig, globe, ground, k, pushIn, quote, ride, say, stage } from '../../../stage/dsl';
import type { CastSpec, Scene, SetSpec, Vec3 } from '../../../stage/script';
import { curtainUp, LEGION, legion, people, wings } from './stagecraft';

/**
 * act three: the road across the bay at Baiae, the march north, and the war on the Ocean that
 * ends with an army picking up shells.
 */

/** the stage's wave machine: rows of painted waves rolling, each row its own depth */
function waves(rows: readonly (readonly [number, number, number])[]): CastSpec[] {
  // [x of the first, z, how many]: each wave flat is about 9.6 m wide, hung square to the house
  return rows.flatMap(([x0, z, n], r) => Array.from({ length: n }, (_, i) => fig({ kit: 'wave', seed: r * 7 + i }, [x0 + i * 9.4, 0, z], { pose: 'roll', face: r % 2 ? -1 : 1, flat: true })));
}

const BAY: SetSpec = {
  sky: { preset: 'afternoon', sun: { az: -150, el: 26 }, clouds: 0.35 },
  ground: ground('water'),
  far: [far('sea', -320, { seed: 5 }), far('hills', -1400, { seed: 7 }), far('mountains', -3200, { seed: 2 })],
  fog: { density: 0.3 },
  light: { from: 'left', strength: 1.15 },
};

const RIDER = { kit: 'rider-emperor', v: { beard: 'none', crown: 'laurel' }, seed: 9 } as const;
const DECK = 3.5;
const BRIDGE_Z = -16;
const BRIDGE_CAM: Vec3 = [-12, 3.2, 12];
const PONTOON = { kit: 'bridge', v: { kind: 'pontoon' } } as const;
const GUARD_RIDERS = [1, 2, 3].map((seed) => ({ kit: 'cavalry', seed: 13 + seed }));

const BEACH: SetSpec = {
  sky: { preset: 'overcast', clouds: 0.7 },
  ground: ground('sand', { river: { at: 74, width: 104 } }),
  far: [far('sea', -170, { seed: 3 }), far('hills', -1100, { seed: 11 })],
  fog: { density: 0.45 },
  weather: { kind: 'mist', amount: 0.25 },
  light: { from: 'right', strength: 0.85 },
};

const GAIUS_ARMED = { kit: 'emperor', v: { dress: 'cuirass', age: 'young', seat: 'none' }, seed: 9 } as const;

export const SEA: readonly Scene[] = [
  stage('bridge', 15, {
    chapter: 'The bay and the Ocean',
    set: BAY,
    camera: { ...dolly({ from: BRIDGE_CAM, to: [3, 3.1, 11.5], look: [[-12, 5.2, BRIDGE_Z], [4, 5.3, BRIDGE_Z]], t1: 15, fov: 34 }), keep: [12, 7] },
    cast: [
      fig(PONTOON, [-24, 0, BRIDGE_Z - 0.6], { flat: true }),
      fig(PONTOON, [40, 0, BRIDGE_Z - 0.6], { flat: true }),
      fig(RIDER, [k(0, [-15, DECK, BRIDGE_Z + 1.2]), k(15, [5, DECK, BRIDGE_Z + 1.2], 'linear')], { pose: 'walk', motion: { kind: 'walk', speed: 1.33 } }),
      // the guard rides behind him
      army('cavalry', [-21, DECK, BRIDGE_Z + 0.6], 6, { kind: 'walk', shape: 'column', rows: 1, gap: [4.2, 1], speed: 1.33, dir: [1, 0, 0], seed: 13, variants: GUARD_RIDERS }),
      ...waves([
        [-48, -8, 11],
        [-52, -26, 12],
      ]),
      crowd('crowd-person', [-15, 0, 3.5], 10, { cheer: true, spread: 1.2, seed: 33, variants: people(6, 60) }),
    ],
    fx: [curtainUp(BRIDGE_CAM, { ahead: 4.5, width: 20, height: 12 })],
    captions: [
      say(0.8, 7, 'In 39 he has a road laid across two rows of ships anchored in the bay at Baiae.'),
      say(8.2, 6.4, "He rides across wearing what he claims is Alexander the Great's breastplate, Dio says."),
    ],
    sources: ['Suetonius, Caligula 19.1-2, 52', 'Cassius Dio 59.17'],
  }),

  // a still beat on the rider halfway over, then the reason
  stage('bridge-why', 9.4, {
    into: { kind: 'cut' },
    set: BAY,
    camera: { ...pushIn({ pos: [1, 4, 5], look: [2.6, 5.5, BRIDGE_Z], t1: 9.4, by: 0.12, fov: 30 }), keep: [8, 5.5] },
    cast: [
      fig(PONTOON, [-24, 0, BRIDGE_Z - 0.6], { flat: true }),
      fig(PONTOON, [40, 0, BRIDGE_Z - 0.6], { flat: true }),
      fig(RIDER, [2.6, DECK, BRIDGE_Z + 1.2], { pose: 'stand' }),
      army('cavalry', [-5, DECK, BRIDGE_Z + 0.6], 2, { kind: 'stand', pose: 'stand', shape: 'column', rows: 1, gap: [4.2, 1], seed: 13, variants: GUARD_RIDERS }),
      ...waves([
        [-40, -6, 10],
        [-44, -26, 11],
      ]),
    ],
    captions: [say(1.6, 7, "Suetonius heard that Tiberius's astrologer gave Gaius as much chance of ruling as of riding across this bay.")],
    sources: ['Suetonius, Caligula 19.3'],
    still: 6,
  }),

  globe('north', 15.6, {
    into: { kind: 'dip' },
    year: [k(0, 39), k(10, 40)],
    roman: 'caligula-37ce',
    names: 'story',
    shots: [k(0, { at: [11.6, 45.2], d: 0.36 }), k(6.5, { at: [7.4, 48.3], d: 0.3 }), k(13, { at: [3.6, 49.6], d: 0.22 })],
    routes: [
      { id: 'to-the-rhine', path: [[12.49, 41.89], [11.25, 43.77], [9.19, 45.46], [8.6, 47.4], [8.27, 49.99]], from: 0.8, to: 6.4, ink: 'rome' },
      { id: 'to-the-channel', path: [[8.27, 49.99], [6.18, 49.6], [4.03, 49.25], [2.3, 49.9], [1.6, 50.73]], from: 8.2, to: 12.6, ink: 'rome' },
    ],
    marks: [
      { id: 'rome', at: [12.49, 41.89], text: 'Rome', glyph: 'city', from: 0.3 },
      { id: 'mogontiacum', at: [8.27, 49.99], text: 'Mogontiacum', glyph: 'dot', from: 5.8 },
      { id: 'gesoriacum', at: [1.6, 50.73], text: 'Gesoriacum', glyph: 'ship', from: 12.2 },
    ],
    lit: [
      { target: { polity: 'germanic-peoples' }, from: 6, to: 11, ink: 'rival' },
      { target: { polity: 'britons' }, from: 12, ink: 'rival', pulse: true },
    ],
    captions: [
      say(0.8, 6.9, 'That fall, in 39, he leads a vast army north to the Rhine and on to the Channel.'),
      say(8.1, 7, 'In need of an enemy, Gaius hides his German guards across the Rhine and claims victory, Suetonius says.'),
    ],
    sources: ['Suetonius, Caligula 43-45', 'Cassius Dio 59.21-22'],
  }),

  stage('beach', 13.2, {
    into: { kind: 'dip' },
    set: BEACH,
    camera: { ...dolly({ from: [-13, 2.7, 13], to: [-9, 2.5, 12], look: [[4, 1.5, -8], [6.5, 1.5, -8]], t1: 13.2, fov: 40 }), keep: [14, 6] },
    cast: [
      army(LEGION, [-5, 0, -9], 72, { kind: 'stand', pose: 'stand', rows: 6, gap: [1.05, 1.3], seed: 41, jitter: 0.2, variants: legion(5, 40) }),
      fig('eagle-standard', [-3.5, 0, -6], { h: 3.4 }),
      fig('vexillum', [-7.5, 0, -11], { h: 3.6, pose: 'sway' }),
      fig('ballista', [7, 0, -3.5]),
      fig('ballista', [9.5, 0, -9]),
      fig('catapult', [6.5, 0, -14.5]),
      fig('ballista', [10, 0, -19]),
      fig(GAIUS_ARMED, [-0.5, 0, -1.8], { pose: 'point' }),
      ...waves([
        [22, -2, 2],
        [24, -12, 3],
        [21, -26, 4],
      ]),
      wings([-10.5, 0, 0.6]),
    ],
    captions: [
      say(0.8, 7, 'In spring 40 the army draws up for battle on the shore facing Britain. Even the artillery is ready.'),
      say(8.2, 4.5, 'Suetonius says nobody can guess what comes next.'),
    ],
    sources: ['Suetonius, Caligula 46', 'Cassius Dio 59.25.1-2'],
  }),

  // first person: on your knees on the sand, your helmet in your hands
  stage('shells', 18, {
    into: { kind: 'cut' },
    set: { ...BEACH, ground: ground('sand', { river: { at: -40, width: 46, along: 'z' } }) },
    camera: ride({ path: [[0, 0, 3], [0.35, 0, 2.3]], t1: 18, rig: 'kneel', eye: 1.05, ahead: 22, hold: [{ kit: 'hold-helmet', pose: 'breathe' }], fov: 52 }),
    cast: [
      crowd('shell', [0.2, 0, -2.8], 80, { spread: 0.5, seed: 5, h: 0.18 }),
      crowd('shell', [-1.5, 0, -7.5], 90, { spread: 0.9, seed: 6, h: 0.18 }),
      crowd(LEGION, [0.5, 0, -9.5], 18, { pose: 'kneel', spread: 2.6, seed: 31, variants: legion(5, 50) }),
      crowd(LEGION, [-2, 0, -13.5], 10, { pose: 'stand', spread: 3, seed: 32, variants: legion(3, 60) }),
      fig('ballista', [-7, 0, -14]),
      fig('ballista', [5.5, 0, -15.5], { face: -1 }),
      fig(GAIUS_ARMED, [-10.5, 0, -11], { pose: 'point' }),
      ...waves([
        [-30, -17, 7],
        [-34, -26, 8],
        [-38, -38, 9],
      ]),
    ],
    captions: [
      say(0.8, 6.6, 'His order is to gather seashells, enough to fill their helmets and the folds of their tunics.'),
      quote(7.8, 4.6, 'Spoils of the Ocean, owed to the Capitol and the Palatine.', 'Gaius as Suetonius tells it'),
      say(12.8, 5.2, 'He promises a hundred denarii apiece. “Go happy,” he tells them, “go rich.”'),
    ],
    sources: ['Suetonius, Caligula 46', 'Cassius Dio 59.25.2-3'],
    still: 9,
  }),
];
