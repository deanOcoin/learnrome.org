import { army, dolly, fadeIn, fadeOut, fig, fx, globe, k, keys, pushIn, quote, say, stage, title, view } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Scene, SetSpec } from '../../../stage/script';
import {
  ALEXANDER,
  ALEXANDER_PERSIAN,
  ARBELA,
  BABYLON,
  BACTRA,
  BAGRAM,
  BUCEPHALAS,
  DARIUS_DEATH,
  ECBATANA,
  ESCHATE,
  FARAH,
  GAUGAMELA,
  HECATOMPYLOS,
  HERAT,
  HYDASPES,
  KANDAHAR,
  KHAWAK,
  MARACANDA,
  PERSEPOLIS,
  PERSIAN_GATES,
  PHALANX,
  PORUS_WOUNDED,
  RHAGAE,
  SUSA,
  TAXILA,
  TERMEZ,
  WAR_ELEPHANT,
  alexanderWith,
  riding,
  vase,
} from './look';

/**
 * the second half of act 3 (330 to 326 BCE): the far east on the globe, Cleitus, the night
 * crossing of the Hydaspes in the storm (first person), Porus, Bucephala, and the army that will
 * go no further at the Hyphasis. act3.ts spreads these in after Darius's death
 */

// the Hydaspes at night in the storm, an army's camp far off on the far bank
const STORM_RIVER: SetSpec = {
  sky: { preset: 'night', stars: 0, clouds: 1 },
  ground: { kind: 'water' },
  fog: { density: 0.55 },
  weather: { kind: 'rain', amount: 0.85 },
  far: [
    { kind: 'camp', z: -1400, h: 40, seed: 2 },
    { kind: 'hills', z: -2200, h: 160, seed: 9 },
  ],
  light: { from: 'right' },
};

// Cleitus, the old cavalry commander, drawn the same in every pose he takes
const CLEITUS: ArtRef = { kit: 'general', v: { helmet: false, beard: 'full' }, seed: 9 };

/** the boats crossing with you in the dark, each with a rower, keeping pace */
function boat(x: number, z0: number, seed: number, face: 1 | -1): CastSpec[] {
  const at = keys<readonly [number, number, number]>([0, [x, 0, z0]], [18, [x + 0.6, 0, z0 - 46], 'linear']);
  return [
    fig({ kit: 'boat', seed }, at, { pose: 'row', face, motion: { kind: 'row', speed: 0.6 } }),
    fig({ kit: 'rower', seed: seed + 1 }, keys([0, [x - 0.4, 0.3, z0 + 0.1]], [18, [x + 0.2, 0.3, z0 - 45.9], 'linear']), { pose: 'row', face, h: 1.9 }),
  ];
}

export const ACT3B: readonly Scene[] = [
  globe('east', 22, {
    chapter: 'The far side of the world',
    into: { kind: 'fade', dur: 1.2 },
    // the still has the whole march to the Hydaspes, for a reader who asked for less motion
    still: 20.6,
    year: keys([0, -330], [11.4, -329], [15.4, -328], [17.4, -327], [18.8, -326]),
    roman: 'alexander-336bce',
    shots: [k(0, { at: [47, 33], d: 0.8 }), k(8, { at: [60, 35], d: 1 }, 'inOut'), k(22, { at: [68, 35], d: 0.95 }, 'inOut')],
    routes: [
      { id: 'persia-331', path: [GAUGAMELA, ARBELA, BABYLON, SUSA, PERSIAN_GATES, PERSEPOLIS, ECBATANA], from: 0.4, to: 3.6, ink: 'accent' },
      { id: 'east-330', path: [ECBATANA, RHAGAE, HECATOMPYLOS, HERAT, FARAH, KANDAHAR, BAGRAM, KHAWAK, BACTRA, TERMEZ, MARACANDA, ESCHATE], from: 3.8, to: 14, ink: 'accent' },
      // reaching the Hydaspes early enough for its mark to be read before the page turns. Taxila
      // has no mark of its own: on a phone its name sat on the Hydaspes, close by to the south
      { id: 'india-327', path: [ESCHATE, MARACANDA, BACTRA, BAGRAM, TAXILA, HYDASPES], from: 14.6, to: 18.8, ink: 'accent' },
    ],
    marks: [
      { id: 'persepolis', at: PERSEPOLIS, text: 'Persepolis', glyph: 'city', from: 2.5 },
      // no year: the globe's own year says 330, and the shorter name clears Bactra's icon on a phone
      { id: 'darius-dies', at: DARIUS_DEATH, text: 'Darius dies', glyph: 'death', from: 5.5 },
      { id: 'herat', at: HERAT, text: 'Alexandria in Aria', glyph: 'founding', from: 7.8 },
      { id: 'kandahar', at: KANDAHAR, text: 'Kandahar', glyph: 'founding', from: 9.6 },
      { id: 'hindu-kush', at: KHAWAK, text: 'the Hindu Kush', glyph: 'dot', from: 11.3 },
      { id: 'bactra', at: BACTRA, text: 'Bactra', glyph: 'city', from: 12.3 },
      { id: 'maracanda', at: MARACANDA, text: 'Maracanda', glyph: 'city', from: 13.2 },
      { id: 'eschate', at: ESCHATE, text: 'Alexandria the Farthest', glyph: 'founding', from: 14 },
      { id: 'hydaspes', at: HYDASPES, text: 'the Hydaspes, 326', glyph: 'battle', from: 18.8 },
    ],
    lit: [{ target: { polity: 'argead-macedon' }, from: 0.4, ink: 'accent' }],
    names: 'story',
    captions: [
      say(0.6, 6.8, "Across Bactria and Sogdiana he spends three years on raids and sieges, in today's Afghanistan and Uzbekistan."),
      say(8, 6.8, "At the Sogdian Rock they jeer that he'll need men with wings. By dawn his climbers stand above them."),
      say(15.2, 6.8, 'He founds cities, probably including Herat and Kandahar, and marries Roxane, a Sogdian noblewoman.'),
    ],
    sources: ['Arrian, Anabasis 3.23-4.22 (4.18.4-4.19.6 for the Rock and Roxane)', 'Curtius 7-8', 'Strabo 11.11.4'],
  }),

  stage('cleitus', 14, {
    set: vase(),
    camera: { ...dolly({ from: [-3, 1.3, 7], to: [1, 1.4, 6.6], look: [[-2, 1.3, 0], [1, 1.4, 0]], t1: 14, fov: 36 }), keep: [6, 3.4] },
    cast: [
      // a drinking party by lamplight
      ...[-3.6, 2.4].map((x) => fig('couch', [x, 0, -0.6], { show: fadeOut(10.2, 0.6) })),
      fig('couch', [-0.6, 0, -0.6]),
      ...[-3.6, -0.6, 2.4].map((x, i) => fig({ kit: 'general', v: { helmet: false, beard: i === 1 ? 'short' : 'full' }, seed: 51 + i }, [x + 0.2, 0.42, -0.5], { pose: 'sit', face: i === 2 ? -1 : 1, show: fadeOut(10.2, 0.6) })),
      fig('amphora', [4.4, 0, -0.4], { show: fadeOut(10.2, 0.6) }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [-5.2, 0, -0.8], { pose: 'burn' }),
      // Cleitus on his feet, the king's guard by the wall
      // the fall plays once and holds on its last frame (kneeling back); then he lies where he fell
      fig(CLEITUS, [1.2, 0, 0], { face: -1, pose: keys([0, 'point'], [8.6, 'raise']), to: 9.45 }),
      fig(CLEITUS, [1.2, 0, 0], { face: -1, pose: 'fall', from: 9.2, to: 10.4, show: fadeOut(10.2, 0.6) }),
      fig(CLEITUS, [1.2, 0, 0], { face: -1, pose: 'lie', from: 10.15, show: fadeOut(10.2, 0.6) }),
      fig({ kit: 'phalangite', seed: 52 }, [-4.4, 0, -0.2], { pose: 'stand', h: 5.4, show: fadeOut(10.2, 0.6) }),
      fig(ALEXANDER_PERSIAN, [-1.8, 0, 0.1], { to: 7.85 }),
      fig(alexanderWith(ALEXANDER_PERSIAN, 'spear'), [-1.8, 0, 0.1], { pose: 'fight', from: 7.6, show: fadeOut(10.2, 0.6) }),
      // the morning after
      fig(ALEXANDER_PERSIAN, [-0.6, 0.42, -0.4], { pose: 'sit', from: 10.4, show: fadeIn(10.4, 0.8) }),
    ],
    fx: [fx('glow', [-5.2, 2.2, -0.8], { size: 3.2, strength: 0.5, colour: 'fire', flicker: 0.35 })],
    captions: [
      title(0.6, 3.5, 'Maracanda, 328 BCE'),
      say(1.2, 6.4, 'Over drinks Cleitus mocks his new Persian ways. This is the man who saved his life at the Granicus.'),
      say(7.8, 6.2, "Drunk, Alexander grabs a guard's spear and kills Cleitus. He lies three days without eating."),
    ],
    sources: ['Arrian, Anabasis 4.8-9', 'Plutarch, Alexander 50-52', 'Curtius 8.1.19-8.2.12'],
  }),

  stage('hydaspes', 18, {
    chapter: 'India',
    style: 'cinema',
    still: 12.5,
    set: STORM_RIVER,
    camera: {
      keys: [k(0, view([0, 2, 30], [0, 1.6, -60], 52)), k(18, view([0.6, 2, -18], [0.4, 1.8, -90], 52), 'linear')],
      rig: { kind: 'boat', amount: 1, hold: [{ kit: 'alexander-2-bow' }] },
      shake: 0.15,
    },
    cast: [
      ...boat(-6.5, 16, 21, 1),
      ...boat(7.5, 13, 23, -1),
      ...boat(-15, 6, 25, 1),
      // horses swimming beside a raft of hides, only their heads above the water
      ...[-3.4, 4.2].map((x, i) => fig({ kit: 'horse', v: { colour: 'bay' }, seed: 31 + i }, keys([0, [x, -1, 21 - i * 2.5]], [18, [x + 0.6, -1, -25 - i * 2.5], 'linear']), { pose: 'walk', h: 2.8 })),
      // the island ahead, which they take for the far bank
      fig('rock', [-14, 0, -26], { h: 1.6, flat: true }),
      fig('rock', [-6, 0, -27], { h: 1.2, flat: true, face: -1 }),
      fig('rock', [4, 0, -26.4], { h: 1.4, flat: true }),
      fig('rock', [13, 0, -27], { h: 1.8, flat: true, face: -1 }),
      fig('reeds', [-10, 0, -25.4], { crowd: { n: 9, shape: 'line', gap: [3, 0], seed: 4 }, motion: { kind: 'sway', speed: 0.5, amount: 6 } }),
      fig('tree-oak', [-17, 0, -30], { h: 8, motion: { kind: 'sway', speed: 0.4, amount: 4 } }),
      fig('tree-oak', [16, 0, -31], { h: 7, face: -1, motion: { kind: 'sway', speed: 0.45, amount: 4 } }),
      // the true far bank beyond
      fig('river-bank', [0, 0, -100], { crowd: { n: 9, shape: 'line', gap: [14, 0], jitter: 0, seed: 7 } }),
    ],
    fx: [
      fx('lightning', [40, 0, -400], { height: 300, every: 5, strength: 0.9 }),
      fx('lightning', [-120, 0, -600], { height: 360, every: 7.3, strength: 0.7 }, { from: 2.4 }),
      // the strike that shows them the bank ahead is an island
      fx('lightning', [8, 0, -240], { height: 220, every: 30, strength: 1 }, { from: 9.7 }),
      fx('flash', [0, 0, 0], { screen: true, strength: 0.55, decay: 0.9, colour: 'snow' }, { from: 9.75 }),
      fx('ripples', [-9, 0, 4], { size: 5, every: 1.4 }),
      fx('ripples', [11, 0, 0], { size: 5, every: 1.6 }),
      fx('splash', [0, 0, 24], { size: 1.6, drops: 40 }, { from: 2 }),
      fx('splash', [0.3, 0, 13], { size: 1.6, drops: 40 }, { from: 6 }),
      fx('splash', [0.4, 0, 2], { size: 1.6, drops: 40 }, { from: 10 }),
    ],
    captions: [
      title(0.8, 3.5, 'The Hydaspes, spring 326 BCE'),
      say(1.6, 6.8, 'In a thunderstorm before dawn he crosses upstream. His men use boats and rafts of straw-stuffed hides.'),
      say(9.6, 6.4, 'The far bank turns out to be an island. They wade the last channel chest-deep in water.'),
    ],
    sources: ['Arrian, Anabasis 5.9-13 (5.12.3-4 and 5.13.2-3)', 'Plutarch, Alexander 60.1-8 (his letter)', 'Curtius 8.13'],
  }),

  stage('porus', 17, {
    still: 11,
    set: vase({ weather: { kind: 'dust', amount: 0.3 } }),
    camera: { ...dolly({ from: [5, 1.9, 12], to: [-0.4, 2, 11], look: [[4, 2.4, 0], [-0.4, 2.4, 0]], t1: 17, fov: 38 }), keep: [7.4, 5] },
    cast: [
      // the elephants come on, trampling, and the phalangites meet them with their pikes
      fig(WAR_ELEPHANT, keys([0, [7.4, 0, -0.4]], [8.4, [4.4, 0, -0.4], 'linear']), { face: -1, pose: 'walk', motion: { kind: 'walk', speed: 0.36 }, to: 8.4, show: fadeOut(8.4, 0.6) }),
      fig({ ...WAR_ELEPHANT, seed: 11 }, keys([0, [11.4, 0, -0.8]], [8.4, [8.6, 0, -0.8], 'linear']), { face: -1, pose: 'walk', motion: { kind: 'walk', speed: 0.34 }, to: 8.4, show: fadeOut(8.4, 0.6) }),
      army(PHALANX, [1.2, 0, 0.4], 5, { kind: 'stand', shape: 'line', gap: [0.85, 0], pose: 'fight', seed: 91, to: 8.4, show: fadeOut(8.4, 0.6) }),
      // then Porus, wounded and taken, before Alexander
      fig(PORUS_WOUNDED, [2.6, 0, -0.4], { face: -1, pose: 'stand', from: 8, show: fadeIn(8, 0.8) }),
      fig(riding({ arm: 'reins', helmet: false }), [-1.2, 0, 0.2], { pose: 'stand', from: 8, show: fadeIn(8, 0.8) }),
    ],
    captions: [
      say(0.8, 6.6, 'Arrian puts two hundred elephants on the far bank with Porus. They trample men in both armies.'),
      quote(8.6, 3.8, 'Treat me like a king.', 'Porus, wounded and taken, asked how he wished to be treated (Arrian, Anabasis 5.19.2)'),
      say(12.8, 3.8, 'Alexander returns the kingdom and adds to it.'),
    ],
    sources: ['Arrian, Anabasis 5.14-19', 'Plutarch, Alexander 60', 'Diodorus 17.87-89', 'Curtius 8.14'],
  }),

  stage('bucephala', 11, {
    set: vase(),
    camera: { ...pushIn({ pos: [0, 1.5, 7], look: [0, 1.5, 0], t1: 11, by: 0.12, fov: 36 }), keep: [5.4, 3.4] },
    cast: [
      // the city he founds on the bank, rising as the horse fades
      fig({ kit: 'wall', v: { kind: 'greek' } }, [0, 0, -3], { h: 3, show: fadeIn(6.4, 1.4), from: 6.4 }),
      fig({ ...BUCEPHALAS, v: { coat: 'vase', tack: 'none' } }, [0.9, -0.22, 0], { face: -1, pose: 'stand', show: fadeOut(9, 2.4) }),
      fig(ALEXANDER, [-1.6, 0, 0.2], { pose: keys([0, 'stand'], [3.6, 'kneel']) }),
    ],
    captions: [
      say(0.8, 6.2, 'After the battle Bucephalas dies, aged about thirty. Arrian says the years and the work wore him out.'),
      say(7.2, 3.8, 'He founds a riverside city and calls it Bucephala.'),
    ],
    sources: ['Arrian, Anabasis 5.19.4-6', 'Plutarch, Alexander 61 (Onesicritus: of his wounds)', 'Diodorus 17.95.5'],
  }),

  stage('hyphasis', 15, {
    set: vase({ weather: { kind: 'rain', amount: 0.55 } }),
    camera: { ...pushIn({ pos: [0, 1.5, 9], look: [0, 1.6, 0], t1: 15, by: 0.14, fov: 36 }), keep: [6.8, 4.2] },
    cast: [
      // the twelve altars on the bank behind, from the second caption
      ...Array.from({ length: 12 }, (_, i) => fig('altar', [-6 + i * (12 / 11), 0, -4], { h: 1.4, from: 9.6, show: fadeIn(9.6 + i * 0.08, 1.2) })),
      // the army standing silent, facing him
      army(PHALANX, [3, 0, -0.6], 12, { kind: 'stand', rows: 2, gap: [0.85, 0.7], pose: 'stand', face: -1, seed: 95 }),
      fig({ kit: 'general', v: { helmet: false, beard: 'short' }, seed: 21 }, keys([0, [0.4, 0, 0]], [4, [0.4, 0, 0]], [5.4, [-0.4, 0, 0], 'out']), { face: -1, pose: keys([0, 'stand'], [4, 'walk'], [5.4, 'point']), motion: { kind: 'walk', speed: 0.6 } }),
      fig(ALEXANDER, [-2.2, 0, 0.1]),
    ],
    captions: [
      title(0.6, 3.5, 'The Hyphasis, 326 BCE'),
      say(1.2, 6.8, "Eight years from home, the men refuse to march another step. Diodorus says it's rained for seventy days."),
      say(8.4, 6.4, 'He shuts himself in his tent. Three days later he sets up twelve altars here and turns back.'),
    ],
    sources: ['Arrian, Anabasis 5.25-29 (5.27 for Coenus)', 'Diodorus 17.93-95 (17.94.3 for the rain)', 'Curtius 9.2-3', 'Plutarch, Alexander 62'],
  }),
];
