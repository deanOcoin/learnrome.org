import { army, fig, globe, k, keys, ride, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { ARMOURED, BYZANTIUM, EASTERN, FIELD, HORSE, land, PALMYRA, struck, STRUCK } from './look';

/**
 * 272: Zenobia's coins, which first share the boy's titles with Aurelian's head and then drop him;
 * the march across Asia Minor; the armoured horsemen worn out at Immae; and in first person, the
 * ride after her camel to the Euphrates.
 */

const ANCYRA: Vec2 = [32.85, 39.93];
const TYANA: Vec2 = [34.61, 37.83];
const GATES: Vec2 = [34.77, 37.28];
const IMMAE: Vec2 = [36.69, 36.24];
const ANTIOCH: Vec2 = [36.16, 36.2];
const EMESA: Vec2 = [36.72, 34.73];

// at Immae his riders turn on the armoured horsemen as the caption says so
const TURN = 7;

// the ride to the river, in metres a second; the camel slower than us, so we close on her
const RIDE = 15;

export const EAST: readonly Scene[] = [
  stage('antioch', 7.6, {
    chapter: 'The queen of the east',
    into: STRUCK,
    set: FIELD,
    camera: struck(7.6),
    cast: [fig({ kit: 'aurelian-head', v: { who: 'vabalathus', legend: 'own' } }, [0, 0, 0], { h: 3.9, flat: true })],
    captions: [say(0.6, 6.6, 'Zenobia rules for her son Vaballathus. His coins put the boy on one face and Aurelian on the other.')],
    sources: ['Roman Imperial Coinage V.2, Vabalathus (the coins of Antioch, 270 to 272)', 'Zosimus 1.39 and 1.44', 'Historia Augusta, Thirty Tyrants 27 and 30'],
  }),

  stage('augusta', 7.2, {
    into: STRUCK,
    set: FIELD,
    camera: struck(7.2),
    cast: [fig({ kit: 'aurelian-head', v: { who: 'zenobia', legend: 'own' } }, [0, 0, 0], { h: 3.9, flat: true })],
    captions: [say(0.5, 6.4, 'In 272 her mints make the boy Augustus, and her Augusta. Aurelian marches east.')],
    sources: ['Roman Imperial Coinage V.2, Zenobia and Vabalathus as Augusta and Augustus (Antioch and Alexandria, 272)'],
  }),

  globe('east', 15.4, {
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 271], [12.4, 272]),
    roman: 'claudius-ii-268ce',
    shots: [k(0, { at: [31, 39.5], d: 0.75 }), k(15.4, { at: [35.6, 36.4], d: 0.52 }, 'inOut')],
    routes: [
      { id: 'march', path: [BYZANTIUM, [30.3, 40.6], ANCYRA, TYANA, GATES, IMMAE], from: 0.8, to: 7.4, ink: 'rome' },
      { id: 'south', path: [IMMAE, ANTIOCH, [36.4, 35.6], EMESA, PALMYRA], from: 8, to: 12.2, ink: 'rome' },
    ],
    marks: [
      { id: 'ancyra', at: ANCYRA, text: 'Ancyra', glyph: 'city', from: 3 },
      { id: 'tyana', at: TYANA, text: 'Tyana', glyph: 'siege', from: 4.4 },
      { id: 'immae', at: IMMAE, text: 'Immae', glyph: 'battle', from: 7.4 },
      { id: 'emesa', at: EMESA, text: 'Emesa', glyph: 'battle', from: 10.4 },
      { id: 'palmyra', at: PALMYRA, text: 'Palmyra', glyph: 'siege', from: 12.2 },
    ],
    // the east he takes back, province by province as he passes, the queen's last ground cool
    lit: [
      { target: { polity: 'palmyrene-empire' }, from: 0.4, to: 12.4, ink: 'rival' },
      { target: { region: 'cappadocia' }, from: 4.4, ink: 'rome', pulse: true },
      { target: { region: 'cilicia' }, from: 6.2, ink: 'rome', pulse: true },
      ...EASTERN.filter((r) => r !== 'cappadocia' && r !== 'cilicia').map((region) => ({ target: { region }, from: 10.6, ink: 'rome' as const, pulse: true })),
    ],
    names: 'story',
    captions: [
      say(0.6, 6.4, 'He crosses Asia Minor. Ancyra opens its gates to him, and Tyana falls after a siege.'),
      say(7.4, 7, 'Her army meets him at Immae, near Antioch, and again at Emesa. He wins both, and besieges Palmyra.'),
    ],
    still: 13.2,
    sources: ['Zosimus 1.50-54', 'Historia Augusta, Aurelian 22-26', 'Eutropius 9.13', 'Festus, Breviarium 24'],
  }),

  stage('immae', 13.4, {
    into: { kind: 'turn', dur: 0.9 },
    set: land({ far: [{ kind: 'hills', z: -160, h: 12, seed: 4 }] }, true),
    // a battle as a die cuts one: the two cavalries face to face in the middle of the field, his
    // riders drawing the armoured horsemen on, then wheeling on them as they slow
    camera: { keys: [k(0, { pos: [0, 1.6, 4.6], look: [0, 1.4, -9.5], fov: 40 }), k(13.4, { pos: [0, 1.6, 3.6], look: [0, 1.4, -9.5], fov: 40 }, 'inOut')], keep: [11.2, 10.2] },
    cast: [
      // the palms of Syria behind the fight, inside the beads (further out the rim cut them to stubs)
      fig('tree-palm', [-6.8, 0, -30], { h: 9 }),
      fig('tree-palm', [7.6, 0, -34], { h: 10, face: -1 }),
      // his riders: away at the gallop first, then turned and charging; two in front and one in
      // the rank behind, between them, so a horse never hides a horse
      army(HORSE, [2.85, 0, -9.0], 2, { kind: 'stand', pose: 'gallop', shape: 'line', gap: [2.1, 0], seed: 3, to: TURN }),
      army(HORSE, [2.85, 0, -10.6], 1, { kind: 'stand', pose: 'gallop', seed: 4, to: TURN }),
      army(HORSE, [1.95, 0, -9.0], 2, { kind: 'stand', pose: 'gallop', shape: 'line', gap: [2.1, 0], face: -1, seed: 3, from: TURN }),
      army(HORSE, [1.95, 0, -10.6], 1, { kind: 'stand', pose: 'gallop', face: -1, seed: 4, from: TURN }),
      // the armoured horsemen at the gallop behind them, a clear length of field between the two
      // sides, then blown, at a walk, as his riders come round on them
      army(ARMOURED, [-2.55, 0, -10], 2, { kind: 'stand', pose: 'gallop', shape: 'line', gap: [2.1, 0], seed: 5, to: TURN, variants: [ARMOURED, { kit: 'cataphract', seed: 9 }] }),
      army(ARMOURED, [-2.85, 0, -10], 2, { kind: 'stand', pose: 'walk', shape: 'line', gap: [2.1, 0], seed: 5, from: TURN, variants: [ARMOURED, { kit: 'cataphract', seed: 9 }] }),
    ],
    captions: [
      say(0.6, 6.5, 'Her horsemen ride armoured from head to hoof. At Immae his lighter cavalry ride away from them.'),
      say(7.3, 6, 'In the heat the armoured horses tire, and his riders turn on them, Zosimus says.'),
    ],
    still: 9,
    sources: ['Zosimus 1.50', 'Festus, Breviarium 24'],
  }),

  stage('euphrates', 15.2, {
    // out of the coin, at dusk, in first person at the gallop after her camel to the river
    style: 'cinema',
    into: { kind: 'dip', dur: 1 },
    set: {
      sky: { preset: 'dusk', sun: { az: 6, el: 3 }, clouds: 0.3 },
      ground: { kind: 'sand', river: { at: -RIDE * 2.4 - 14, width: 26, along: 'z', wobble: 0.15 } },
      fog: { density: 0.3 },
      weather: { kind: 'dust', amount: 0.35 },
      far: [
        { kind: 'dunes', z: -700, h: 40, seed: 3 },
        { kind: 'hills', z: -2400, h: 160, seed: 6 },
      ],
      light: { from: 'right' },
    },
    camera: ride({ path: [[0, 0, 12], [0.4, 0, -RIDE * 2.4]], t1: 15.2, rig: 'gallop', amount: 0.7, eye: 2.4, ahead: 30, fov: 50, hold: [{ kit: 'hold-reins', pose: 'gallop' }] }),
    cast: [
      // the camel and its rider, robed, running for the river
      fig('camel-rider', keys<Vec3>([0, [1.6, 0, -16]], [15.2, [2.0, 0, -RIDE * 2.4 - 7], 'linear']), { pose: 'gallop', motion: { kind: 'gallop', speed: 2.4 }, face: -1 }),
      // the riders with us, a length to either side
      fig(HORSE, keys<Vec3>([0, [-3.8, 0, 8]], [15.2, [-3.6, 0, -RIDE * 2.4 + 0.5], 'linear']), { pose: 'gallop', motion: { kind: 'gallop', speed: 2.6 }, face: -1 }),
      fig({ ...HORSE, seed: 7 }, keys<Vec3>([0, [4.4, 0, 6]], [15.2, [4.8, 0, -RIDE * 2.4 - 1.5], 'linear']), { pose: 'gallop', motion: { kind: 'gallop', speed: 2.6 }, face: -1 }),
      // the palms of the bank, going by
      ...[-10, -26, -42].map((z, i) => fig('tree-palm', [-8 - (i % 2) * 2.5, 0, z], { h: 9 + (i % 3), face: i % 2 ? -1 : 1 })),
      ...[-2, -18, -34].map((z, i) => fig('tree-palm', [9 + (i % 2) * 2.5, 0, z], { h: 9.5 + (i % 2), face: i % 2 ? 1 : -1 })),
      // the reeds of the far side, and the boat she hoped to cross in
      fig('reeds', [-6, 0, -RIDE * 2.4 - 2], { crowd: { n: 5, shape: 'line', gap: [3.4, 0], seed: 4 }, motion: { kind: 'sway', speed: 0.3, amount: 3 } }),
      fig('boat', [5.4, 0, -RIDE * 2.4 - 3], { h: 1.6 }),
    ],
    captions: [
      title(0.5, 3.4, 'The Euphrates, 272'),
      say(1.0, 6.4, 'Besieged in Palmyra, Zenobia slips out on a racing camel, making for Persia and help.'),
      say(8.0, 6.6, 'His riders catch her at the Euphrates, about to cross, Zosimus says. Palmyra surrenders.'),
    ],
    still: 10,
    sources: ['Zosimus 1.54-56', 'Historia Augusta, Aurelian 26-28 and Thirty Tyrants 30'],
  }),
];
