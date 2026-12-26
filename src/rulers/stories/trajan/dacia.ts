import { army, card, fig, fx, globe, k, ride, say, stage } from '../../../stage/dsl';
import type { Scene, SetSpec } from '../../../stage/script';
import { AT, climb, climbPath } from './column';

/**
 * the two Dacian wars, told as the Column tells them: the camera climbs the band where each
 * episode is carved, the globe shows where the armies went, and twice the frieze comes alive:
 * Apollodorus's bridge at Drobeta, and the ride after Decebalus.
 */

const ROMAN = { dress: 'cuirass', crown: 'laurel' } as const;

// the column seen up close: the background is the city's skyline, carved shallow behind it
const onColumn = (more: Partial<SetSpec> = {}): SetSpec => ({
  sky: { preset: 'morning' },
  ground: { kind: 'none' },
  fog: { density: 0.1 },
  far: [{ kind: 'city', z: -300, seed: 3, h: 40 }],
  light: { from: 'left' },
  ...more,
});

// places, lon and lat
const VIMINACIUM: readonly [number, number] = [21.21, 44.74];
const LEDERATA: readonly [number, number] = [21.47, 44.78];
const TIBISCUM: readonly [number, number] = [22.18, 45.46];
const TAPAE: readonly [number, number] = [22.62, 45.49];
const SARMIZEGETUSA: readonly [number, number] = [23.31, 45.62];
const DROBETA: readonly [number, number] = [22.66, 44.63];
const BOSTRA: readonly [number, number] = [36.48, 32.52];

export const DACIA: readonly Scene[] = [
  // the band begins at the foot, on the Danube: the river god lets the army over
  stage('danube', 15.5, {
    // inside the second line, the river god up: the middle fell in the gap between the two
    still: 11.5,
    chapter: 'The first war',
    into: { kind: 'fade', dur: 1 },
    set: onColumn(),
    camera: climb({ w0: -0.12, w1: 0.8, t1: 15.5, dist: [4.8, 3.7], rise: -0.4, lookUp: 0.3, keep: [5, 2.6] }),
    // the climbs are seen from the libraries' galleries: one of their columns frames the picture
    cast: [fig('gallery-column', [-0.8, -3.15, -1.4], { on: 'camera', h: 3.6 })],
    fx: [fx('trajan-column', AT)],
    captions: [
      say(0.6, 7, 'Follow the carving. It wraps around the column twenty-three times, starting on the Danube in 101.'),
      say(8, 7, 'The legions cross a bridge of boats. Out of the water rises the Danube himself, a bearded god.'),
    ],
    sources: ["Trajan's Column, scenes I to IV (Lepper and Frere's numbering)", 'Cassius Dio 68.6'],
  }),

  // where the first war went: over the river, up into the mountains, Tapae
  globe('first-war', 15, {
    // inside the second line: the middle fell on a line's first or last instant, when it shows no words
    still: 10.5,
    into: { kind: 'dip' },
    year: 101,
    roman: 'nerva-trajan-96ce',
    shots: [k(0, { at: [22.4, 44.6], d: 0.3 }), k(9, { at: [22.4, 45.2], d: 0.16 }, 'inOut'), k(15, { at: [22.7, 45.35], d: 0.14 }, 'inOut')],
    routes: [{ id: 'march-101', path: [VIMINACIUM, LEDERATA, [21.62, 45.05], TIBISCUM, TAPAE], from: 1.5, to: 10, ink: 'rome' }],
    marks: [
      { id: 'danube', at: [21.9, 44.55], text: 'Danube', glyph: 'dot', from: 0.6 },
      { id: 'tapae', at: TAPAE, text: 'Tapae', glyph: 'battle', from: 9.5 },
      { id: 'sarmizegetusa', at: SARMIZEGETUSA, text: 'Sarmizegetusa', glyph: 'city', from: 4 },
    ],
    lit: [{ target: { polity: 'dacians' }, from: 1, to: 15, ink: 'rival' }],
    names: 'story',
    captions: [
      say(0.6, 6.5, "Under Domitian's treaty Rome pays Decebalus, king of Dacia, every year. Trajan means to stop."),
      say(7.5, 6.5, 'Marching on the Dacian capital, Sarmizegetusa, the legions win a bloody battle at Tapae.'),
    ],
    sources: ['Cassius Dio 68.6-8', "Trajan's Column, scenes XXIV to XXV"],
  }),

  // Tapae on the Column: the war from one side
  stage('tapae', 14.5, {
    into: { kind: 'dip' },
    set: onColumn(),
    camera: climb({ w0: 2.32, w1: 3.5, t1: 14.5, dist: 3.7, rise: -0.7, lookUp: 0.35, keep: [5, 2.6] }),
    cast: [fig('gallery-column', [-0.8, -3.15, -1.4], { on: 'camera', h: 3.6 })],
    fx: [fx('trajan-column', AT)],
    still: 5,
    captions: [
      say(0.6, 6.1, "Look for a Roman losing a fight on the Column. You won't find one."),
      say(7.1, 6.9, 'That winter the Dacians strike back across the Danube. It costs Rome dearly to drive them back.'),
    ],
    sources: ["Trajan's Column, scenes XXIV to XLVII", 'Cassius Dio 68.8-9'],
  }),

  // 102: the Dacians kneel; then the Victory between the wars; and on up the band to the
  // sacrifice before the bridge, where the next scene takes the carving to life
  stage('submission', 15.5, {
    into: { kind: 'fade', dur: 1 },
    set: onColumn(),
    camera: climbPath({ points: [[0, 10.32], [9.6, 11.3], [15.5, 12.3]], dist: 3.7, rise: -0.7, lookUp: 0.35, keep: [5, 2.6] }),
    cast: [fig('gallery-column', [0.8, -3.15, -1.4], { on: 'camera', h: 3.6, face: -1 })],
    fx: [fx('trajan-column', AT)],
    still: 3.8,
    captions: [
      say(0.6, 7, 'In 102 Decebalus submits to Rome as a client king. He keeps his throne and starts rearming at once.'),
      say(8, 6.8, "Between two trophies, Victory writes on a shield. We're halfway up the Column, at the end of the first war."),
    ],
    sources: ["Trajan's Column, scenes LXXV to LXXVIII", 'Cassius Dio 68.9-10'],
  }),

  // 103 to 105: the bridge at Drobeta, the frieze come to life
  stage('bridge', 20, {
    chapter: 'The second war',
    into: { kind: 'wipe' },
    set: {
      sky: { preset: 'morning', clouds: 0.25 },
      ground: { kind: 'water' },
      fog: { density: 0.25 },
      far: [
        { kind: 'hills', z: -420, seed: 7, h: 60 },
        { kind: 'mountains', z: -1500, seed: 3 },
      ],
      light: { from: 'left' },
    },
    camera: {
      keys: [
        k(0, { pos: [-2.4, 1.7, 17.5], look: [-2.6, 2.1, 10], fov: 40 }),
        k(4.5, { pos: [-2.2, 1.9, 19.5], look: [-2.2, 2.6, 6], fov: 40 }, 'inOut'),
        k(20, { pos: [5, 4.2, 31], look: [3, 7, -36], fov: 44 }, 'inOut'),
      ],
      keep: [9, 5],
    },
    cast: [
      fig({ kit: 'bridge', v: { kind: 'danube' } }, [-30, 0, -46], { h: 17 }),
      fig({ kit: 'bridge', v: { kind: 'danube' } }, [38, 0, -46], { h: 17 }),
      fig({ kit: 'bridge', v: { kind: 'danube' } }, [120, 0, -150], { h: 17 }),
      army('legionary', [-52, 13.6, -45], 44, { shape: 'column', rows: 2, speed: 1.3, dir: [1, 0, 0], seed: 12, h: 2.6 }),
      fig('boat', [8, 0, -26], { pose: 'row', motion: { kind: 'row', speed: 0.5 } }),
      fig('boat', [-16, 0, -32], { pose: 'row', face: -1, motion: { kind: 'row', speed: 0.45 } }),
      fig({ kit: 'emperor', v: ROMAN }, [-4.6, 0, 11], { pose: 'raise' }),
      fig('altar', [-3, 0, 11.3], { pose: 'burn' }),
      fig('priest', [-1.6, 0, 11], { face: -1 }),
      fig('musician', [-0.4, 0, 10.4], { face: -1 }),
      army('legionary', [-11.5, 0, 9], 10, { kind: 'stand', pose: 'stand', rows: 2, seed: 15 }),
    ],
    fx: [fx('smoke', [-3, 1.6, 11.3], { size: 0.8, height: 16, amount: 0.4, wind: 0.4 }), fx('ripples', [8, 0, -26], { size: 5 })],
    captions: [
      say(0.6, 6.5, 'Drobeta, 105 CE. On the Column you can see Trajan making a sacrifice by his new bridge.'),
      say(7.5, 7, 'Apollodorus of Damascus sets twenty stone piers in the Danube and spans them with wooden arches.'),
      say(14.9, 4.4, 'A thousand years pass before anyone builds a longer bridge.'),
    ],
    sources: ['Cassius Dio 68.13', 'Procopius, Buildings 4.6', "Trajan's Column, scenes XCVIII to XCIX"],
  }),

  // 105 to 106: the second war on the globe, and Dacia made a province (Arabia the same year)
  globe('second-war', 20, {
    into: { kind: 'dip' },
    year: [k(0, 105), k(11, 106)],
    roman: [k(0, 'nerva-trajan-96ce'), k(11.5, 'dacian-wars-101ce')],
    shots: [k(0, { at: [22.9, 45.0], d: 0.18 }), k(10, { at: [23.0, 45.3], d: 0.15 }, 'inOut'), k(13.5, { at: [28, 40], d: 0.55 }, 'inOut'), k(20, { at: [31, 38], d: 0.62 }, 'inOut')],
    routes: [
      { id: 'over-the-bridge', path: [DROBETA, [23.0, 44.95], [23.3, 45.2], SARMIZEGETUSA], from: 1, to: 8.5, ink: 'rome' },
      { id: 'from-the-west', path: [LEDERATA, TIBISCUM, TAPAE, SARMIZEGETUSA], from: 2, to: 9.5, ink: 'rome', dashed: true },
    ],
    marks: [
      { id: 'drobeta', at: DROBETA, text: 'Drobeta', glyph: 'dot', from: 0.6 },
      { id: 'sarmizegetusa', at: SARMIZEGETUSA, text: 'Sarmizegetusa', glyph: 'siege', from: 6 },
      { id: 'bostra', at: BOSTRA, text: 'Bostra', glyph: 'city', from: 14 },
    ],
    lit: [
      { target: { region: 'dacia' }, from: 11.5, ink: 'rome', pulse: true },
      { target: { region: 'arabia-petraea' }, from: 14.5, ink: 'rome', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.7, 'Decebalus breaks the peace in 105. Trajan sends his armies up into the mountains after him.'),
      say(7.7, 4.8, 'Sarmizegetusa falls in 106. Rome makes Dacia a province.'),
      say(12.9, 6.5, 'That same year Rome takes Nabataea with far less trouble and makes it the province of Arabia.'),
    ],
    sources: ['Cassius Dio 68.10-14', 'Ammianus Marcellinus 14.8.13'],
  }),

  // first person: a trooper of the patrol that ran Decebalus down
  stage('pursuit', 15, {
    // inside the second line: the middle fell on a line's first or last instant, when it shows no words
    still: 10.5,
    into: { kind: 'dip' },
    set: {
      sky: { preset: 'afternoon', clouds: 0.3 },
      ground: { kind: 'grass' },
      fog: { density: 0.4 },
      far: [
        { kind: 'forest', z: -170, seed: 2 },
        { kind: 'mountains', z: -1300, seed: 8 },
      ],
      weather: { kind: 'leaves', amount: 0.35 },
      light: { from: 'left' },
    },
    camera: ride({ path: [[0, 0, 44], [1, 0, 8], [-1, 0, -34]], t1: 15, rig: 'gallop', hold: [{ kit: 'hold-reins', pose: 'gallop' }], eye: 2.4, ahead: 40 }),
    cast: [
      fig('cavalry', [-3.6, 0, 30], { pose: 'gallop', motion: { kind: 'gallop', speed: 5.2, dir: [0, 0, -1] } }),
      fig('cavalry', [4.2, 0, 24], { pose: 'gallop', face: -1, motion: { kind: 'gallop', speed: 5.0, dir: [0, 0, -1] } }),
      fig('tree-oak', [-8, 0, 20], { h: 13 }),
      fig('tree-oak', [9, 0, 6], { h: 15, face: -1 }),
      fig('tree-oak', [-10, 0, -10], { h: 14 }),
      fig('tree-oak', [11, 0, -26], { h: 13, face: -1 }),
      fig('tree-oak', [-7, 0, -44], { h: 12 }),
      fig('forest', [-26, 0, -60], { h: 18 }),
      fig('forest', [28, 0, -44], { h: 20, face: -1 }),
      fig('dacian', [-2, 0, -20], { pose: 'run', motion: { kind: 'run', speed: 3.2, dir: [0.1, 0, -1] } }),
      fig('dacian', [3, 0, -26], { pose: 'run', motion: { kind: 'run', speed: 3.4, dir: [-0.05, 0, -1] } }),
      fig('tree-oak', [5.5, 0, -66], { h: 13, face: -1 }),
      fig('dacian', [3.4, 0, -63], { pose: 'kneel', face: -1 }),
    ],
    captions: [
      say(0.6, 6.4, "A trooper we know by name rides with the patrol hunting Decebalus. He's Tiberius Claudius Maximus."),
      say(7.4, 6.5, 'Before the riders can reach him, Decebalus kills himself. Maximus takes his head to Trajan.'),
    ],
    sources: ['The tombstone of Tiberius Claudius Maximus, from Philippi (AE 1969/70, 583)', 'Cassius Dio 68.14', "Trajan's Column, scene CXLV"],
  }),

  // the treasure, and what it paid for
  card('treasure', 15, {
    // inside the second line: the middle fell in the gap between the two
    still: 10.5,
    into: { kind: 'fade', dur: 1 },
    set: { sky: { preset: 'morning' }, ground: { kind: 'none' }, fog: { density: 0.1 } },
    card: {
      title: "Dacia's gold",
      figure: { value: '123 days', label: 'of games for the victory, as Dio counts them', note: 'He adds 11,000 animals killed and 10,000 gladiators.' },
      emblem: { kit: 'coin-pile' },
    },
    captions: [
      say(0.6, 6.8, "A Dacian noble shows the Romans where to find the king's treasure, under a river diverted to hide it."),
      say(7.8, 6.6, 'The treasure pays for 123 days of games, Dio says, and for the forum where our column stands.'),
    ],
    sources: ['Cassius Dio 68.14-15', 'Cassius Dio 68.16.3'],
  }),
];
