import { army, aside, dolly, crane, fadeIn, fig, fx, globe, k, keys, pushIn, ride, say, stage, title } from '../../../stage/dsl';
import type { CastSpec, Scene, SetSpec } from '../../../stage/script';
import { ACT3B } from './act3b';
import {
  ALEXANDER,
  ALEXANDER_CHLAMYS,
  BABYLON,
  COMPANION,
  DARIUS,
  GAUGAMELA,
  HOLD_REINS,
  IMMORTAL,
  MEMPHIS,
  PERSIAN,
  PHALANX,
  THAPSACUS,
  TIGRIS,
  TYRE,
  riding,
  vase,
} from './look';

/**
 * act 3, king of Asia (331 to 326 BCE): the road to Gaugamela, the scythed chariots, the charge at
 * Darius (first person), Babylon, Persepolis burning, Darius dead by the road, the far east on the
 * globe, Cleitus, the night crossing of the Hydaspes in the storm (first person), Porus, and the
 * army that will go no further at the Hyphasis. the far east and India are in act3b.ts, spread in
 * at the end here, so the act stays one array for index.ts
 */

// the plain at Gaugamela in the afternoon, the sun low ahead and to the right: everything that
// comes at you is black against the dust it raises
const GAUGAMELA_PLAIN: SetSpec = {
  sky: { preset: 'afternoon', sun: { az: 30, el: 14 }, clouds: 0.2, tint: 'saffron' },
  ground: { kind: 'dry', tint: 'dry-grass' },
  fog: { density: 0.5 },
  weather: { kind: 'dust', amount: 0.85 },
  far: [
    { kind: 'hills', z: -900, h: 80, seed: 6 },
    { kind: 'mountains', z: -3200, h: 600, seed: 8 },
  ],
  light: { from: 'right' },
};

// where you ride at Gaugamela: 95 m in 15 s, through the gap in the Persian line at about 9.4 s
const CHARGE_LINE = -10;

/** the companions either side of you in the charge, keeping pace six metres ahead of your eye */
function alongside(x: number, seed: number): CastSpec {
  return fig({ ...COMPANION, seed }, keys([0, [x, 0, 44]], [15, [x, 0, -51], 'linear']), { pose: 'gallop', motion: { kind: 'gallop', speed: 6.3 } });
}

export const ACT3: readonly Scene[] = [
  globe('road-to-gaugamela', 15, {
    chapter: 'Gaugamela',
    into: { kind: 'fade', dur: 1.2 },
    still: 11.6,
    // the world as it stands before the battle (the layer's 331 already has Babylon and Susa), then
    // Mesopotamia lit as his at the battle's mark
    year: keys([0, -332], [11, -331]),
    roman: 'alexander-336bce',
    shots: [k(0, { at: [33, 31.5], d: 0.6 }), k(7, { at: [38.6, 35], d: 0.62 }, 'inOut'), k(15, { at: [43.2, 36.4], d: 0.3 }, 'inOut')],
    routes: [{ id: 'east-331', path: [MEMPHIS, TYRE, THAPSACUS, TIGRIS, GAUGAMELA], from: 1, to: 11, ink: 'accent' }],
    marks: [
      { id: 'euphrates', at: THAPSACUS, text: 'the Euphrates', glyph: 'dot', from: 7.8 },
      { id: 'tigris', at: TIGRIS, text: 'the Tigris', glyph: 'dot', from: 10.5 },
      { id: 'gaugamela', at: GAUGAMELA, text: 'Gaugamela, 331', glyph: 'battle', from: 11 },
      { id: 'babylon', at: BABYLON, text: 'Babylon', glyph: 'city', from: 12 },
    ],
    lit: [
      { target: { polity: 'argead-macedon' }, from: 0.4, ink: 'accent' },
      { target: { polity: 'achaemenid' }, from: 2, to: 11, ink: 'rival' },
      { target: { polity: 'achaemenid' }, from: 11, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.8, "For two years Darius has gathered troops from all over the east. He's leveled a plain for his chariots."),
      say(7.8, 7, 'Eleven nights before battle the moon goes dark. Astronomers in Babylon record the eclipse, giving us the date.'),
    ],
    sources: ['Arrian, Anabasis 3.6-3.8 (3.7.6 for the eclipse)', 'Plutarch, Alexander 31', 'Curtius 4.9-10', 'A. J. Sachs and H. Hunger, Astronomical Diaries 1, no. -330'],
  }),

  stage('chariots', 14.6, {
    set: vase({ weather: { kind: 'dust', amount: 0.35 } }),
    camera: { ...dolly({ from: [6, 1.5, 10], to: [-1, 1.6, 9.4], look: [[5, 1.8, 0], [-1, 1.8, 0]], t1: 14.6, fov: 38 }), keep: [7.4, 4.4] },
    cast: [
      // the phalanx in two blocks with a lane between them (x -3.4 to -1.1) that the chariots run down
      army(PHALANX, [-6.4, 0, -0.4], 7, { kind: 'stand', shape: 'line', gap: [0.85, 0], pose: 'fight', seed: 61, to: 8.75 }),
      army(PHALANX, [1.5, 0, -0.4], 6, { kind: 'stand', shape: 'line', gap: [0.85, 0], pose: 'fight', seed: 62, to: 8.75 }),
      // then the whole line moves off to the right
      army(PHALANX, [-6.4, 0, -0.4], 7, { kind: 'march', shape: 'line', gap: [0.85, 0], speed: 0.7, dir: [1, 0, 0], seed: 61, from: 8.5 }),
      army(PHALANX, [1.5, 0, -0.4], 6, { kind: 'march', shape: 'line', gap: [0.85, 0], speed: 0.7, dir: [1, 0, 0], seed: 62, from: 8.5 }),
      // three scythed chariots charging in from the right, down the lane and out behind the line
      fig({ kit: 'chariot', v: { kind: 'scythed' }, seed: 63 }, keys([3, [14, 0, 0.3]], [11, [-9, 0, 0.3], 'linear']), { face: -1, pose: 'gallop', motion: { kind: 'gallop', speed: 2.9 }, to: 11.4 }),
      fig({ kit: 'chariot', v: { kind: 'scythed' }, seed: 64 }, keys([3.8, [14, 0, 0.5]], [11.8, [-9, 0, 0.5], 'linear']), { face: -1, pose: 'gallop', motion: { kind: 'gallop', speed: 2.9 }, to: 12.2 }),
      fig({ kit: 'chariot', v: { kind: 'scythed' }, seed: 65 }, keys([4.6, [14, 0, 0.7]], [12.6, [-9, 0, 0.7], 'linear']), { face: -1, pose: 'gallop', motion: { kind: 'gallop', speed: 2.9 }, to: 13 }),
      // grooms behind the line run out to catch a team
      fig({ kit: 'worker', seed: 7 }, keys([9.6, [-6.6, 0, 0.6]], [14.6, [-8.4, 0, 0.6], 'linear']), { face: -1, pose: 'run', motion: { kind: 'run', speed: 0.4 }, from: 9.6 }),
      fig({ kit: 'worker', seed: 8 }, keys([9.6, [-7.4, 0, 0.6]], [14.6, [-9.2, 0, 0.6], 'linear']), { face: -1, pose: 'run', motion: { kind: 'run', speed: 0.4 }, from: 9.6 }),
    ],
    fx: [fx('dust-cloud', [3, 0, -1.2], { width: 16, size: 2.2, amount: 0.4, drift: -1 }, { from: 3 })],
    captions: [
      title(0.6, 3.5, 'Gaugamela, 1 October 331 BCE'),
      say(1.2, 6.8, 'Chariots with scythes charge. The phalanx parts to let them through. Grooms catch the horses.'),
      say(8.2, 6.2, 'Alexander edges his line to the right. The Persians stretch to follow him until a gap opens.'),
    ],
    sources: ['Arrian, Anabasis 3.11-14 (3.13.5-6 for the lanes)', 'Curtius 4.15.14-17', 'Diodorus 17.57-58'],
  }),

  stage('charge', 15, {
    style: 'cinema',
    still: 12,
    set: GAUGAMELA_PLAIN,
    camera: ride({
      path: [[0, 0, 50], [0.4, 0, CHARGE_LINE], [0, 0, -45]],
      t1: 15,
      rig: 'gallop',
      hold: [HOLD_REINS],
      fov: 52,
      shake: keys([0, 0.2], [8.6, 0.35], [9.4, 0.85], [11, 0.3], [15, 0.2]),
    }),
    cast: [
      // Companions either side, where the edges of the picture see them
      alongside(-3.4, 4),
      alongside(3.6, 5),
      fig({ ...COMPANION, seed: 6 }, keys([0, [-7.2, 0, 40]], [15, [-7.2, 0, -55], 'linear']), { pose: 'gallop', motion: { kind: 'gallop', speed: 6.3 } }),
      // the Persian line ahead, the gap in it
      army(IMMORTAL, [-9.6, 0, CHARGE_LINE], 9, { kind: 'stand', shape: 'line', gap: [1.15, 0], pose: 'fight', seed: 71 }),
      army(PERSIAN, [9.6, 0, CHARGE_LINE], 9, { kind: 'stand', shape: 'line', gap: [1.15, 0], pose: 'fight', face: -1, seed: 72 }),
      // one who stands in the gap, and falls as you reach him: a falling pose loops, so it plays
      // once from its own start and he lies where he fell
      fig({ ...PERSIAN, seed: 73 }, [-1.9, 0, CHARGE_LINE - 1], { face: 1, pose: 'fight', to: 9.25 }),
      fig({ ...PERSIAN, seed: 73 }, [-1.9, 0, CHARGE_LINE - 1], { face: 1, pose: 'fall', from: 9, to: 10.2 }),
      fig({ ...PERSIAN, seed: 73 }, [-1.9, 0, CHARGE_LINE - 1], { face: 1, pose: 'lie', from: 9.95 }),
      // the ground going by
      ...([[5, 30, 0.8], [-6, 12, 1.1], [4.4, -24, 0.9], [-2.6, 24, 0.6], [2.2, -16, 0.7], [-3.8, -34, 0.8]] as const).map(([x, z, h], i) => fig('rock', [x, 0, z], { h, face: i % 2 ? -1 : 1 })),
      ...([[-4.4, 38], [6.5, 18], [-5.5, -2], [3.2, -30], [-7, -40]] as const).map(([x, z], i) => fig('bush', [x, 0, z], { h: 1.1, face: i % 2 ? -1 : 1 })),
      // beyond the gap, small against the dust: Darius turning in his chariot, fleeing off to the right
      fig(DARIUS, keys([8.6, [4.4, 0, -26]], [11.6, [6.6, 0, -43], 'linear'], [15, [24, 0, -68], 'linear']), { pose: 'gallop', motion: { kind: 'gallop', speed: 8 }, from: 8.6, show: fadeIn(8.6, 0.6) }),
    ],
    fx: [
      fx('dust-cloud', [0, 0, CHARGE_LINE - 6], { width: 46, size: 3, amount: 0.6, drift: 0.6 }),
      fx('dust-cloud', [14, 0, -60], { width: 40, size: 4, amount: 0.5, drift: 1.4 }, { from: 9 }),
    ],
    captions: [say(1.4, 5.6, 'He sends the Companions through it, aiming straight at Darius.'), say(8.6, 5.8, 'The men fight hand to hand. Again Darius wheels his chariot and flees.')],
    sources: ['Arrian, Anabasis 3.14.1-3', 'Plutarch, Alexander 32.6-33', 'Curtius 4.15.18-33', 'Diodorus 17.60'],
  }),

  stage('babylon', 15, {
    set: vase({ weather: { kind: 'petals', amount: 0.16 } }),
    camera: { ...dolly({ from: [-5, 1.6, 10], to: [1, 1.8, 9], look: [[-4, 1.7, 0], [1, 1.82, 0]], t1: 15, fov: 38 }), keep: [7, 4.6] },
    cast: [
      fig('alexander-2-ishtar', [0, 0, -2.4], { h: 9 }),
      fig('ziggurat', [8, 0, -40], { h: 20 }),
      // the people of Babylon either side of the road
      army('crowd-person', [4.4, 0, -0.4], 7, { kind: 'stand', pose: 'cheer', shape: 'line', gap: [0.8, 0.4], face: -1, seed: 81 }),
      army('crowd-person', [-9.4, 0, -0.4], 6, { kind: 'stand', pose: 'cheer', shape: 'line', gap: [0.8, 0.4], seed: 82 }),
      // the priests burning incense at the altars
      fig('altar', [3.4, 0, -0.8], { pose: 'burn', h: 1 }),
      fig('altar', [-8.2, 0, -0.8], { pose: 'burn', h: 1 }),
      fig({ kit: 'philosopher', seed: 2 }, [2.6, 0, -0.2], { face: -1, pose: 'raise' }),
      fig({ kit: 'philosopher', seed: 3 }, [-7.4, 0, -0.2], { pose: 'raise' }),
      // he rides in at a walk, bareheaded
      fig(riding({ arm: 'reins', helmet: false }), keys([0, [-6.4, 0, 0.2]], [15, [-0.4, 0, 0.2], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 0.4 } }),
    ],
    fx: [
      fx('smoke', [3.4, 1, -0.8], { size: 0.18, height: 2.6, rise: 0.35, wind: -0.12, amount: 0.24, colour: 'ash' }),
      fx('smoke', [-8.2, 1, -0.8], { size: 0.15, height: 2.4, rise: 0.33, wind: -0.12, amount: 0.2, colour: 'ash' }),
    ],
    captions: [
      title(0.6, 3.5, 'Babylon, October 331 BCE'),
      say(1.2, 6.6, 'Babylon opens its gates. Curtius describes flowers carpeting the road past altars burning incense.'),
      aside(8.2, 6.4, 'At Gaugamela Arrian counts 300,000 Persian dead, an impossible figure. Curtius puts it at 40,000.'),
    ],
    sources: ['Arrian, Anabasis 3.15.6 and 3.16.3', 'Curtius 4.16.26 and 5.1.17-23', 'Diodorus 17.64'],
  }),

  stage('persepolis', 15, {
    // the whole roof alight, inside the second line: the middle fell on that line's first instant
    still: 11.6,
    chapter: 'The end of Persia',
    set: vase({ weather: { kind: 'embers', amount: 0.6 } }),
    camera: { ...crane({ at: [0, 10], y: [1.4, 2.6], look: [[0, 2.2, -8], [0, 3.6, -8]], t1: 15, fov: [38, 37] }), keep: [9.6, 6] },
    cast: [
      fig('persepolis', [0, 0, -12], { h: 12 }),
      // revellers with torches at its foot
      ...[-5, -3.2, -1.4, 1.8, 3.6].map((x, i) => fig({ kit: 'crowd-person', seed: 41 + i }, [x, 0, -1], { pose: 'cheer', face: i % 2 ? -1 : 1 })),
      fig({ kit: 'lampstand', v: { kind: 'torch' } }, [-4.1, 0, -1.2], { pose: 'burn' }),
      fig({ kit: 'lampstand', v: { kind: 'torch' } }, [2.8, 0, -1.2], { pose: 'burn' }),
      // Thais, her arms raised, and the king beside her
      fig({ kit: 'woman', seed: 31 }, [-0.4, 0, -0.6], { pose: 'raise', face: -1 }),
      fig(ALEXANDER_CHLAMYS, [-2.2, 0, -0.6], { pose: 'point' }),
    ],
    fx: [
      fx('fire', [-5, 6.9, -12], { size: 2.4, width: 2, embers: 0.8 }, { from: 4 }),
      fx('fire', [0.6, 7.3, -12], { size: 2.8, width: 2.4, embers: 0.8 }, { from: 4.8 }),
      fx('fire', [5.6, 6.9, -12], { size: 2.4, width: 2, embers: 0.8 }, { from: 5.6 }),
      // and then the whole roof
      fx('fire', [-2.6, 7.6, -12.2], { size: 3.2, width: 2.8, embers: 0.9 }, { from: 8.6 }),
      fx('fire', [3.2, 7.6, -12.2], { size: 3.2, width: 2.8, embers: 0.9 }, { from: 9.4 }),
      fx('fire', [-7.6, 7.2, -12.2], { size: 2.6, width: 2.2, embers: 0.8 }, { from: 10.4 }),
      fx('fire', [7.8, 7.2, -12.2], { size: 2.6, width: 2.2, embers: 0.8 }, { from: 11 }),
      fx('smoke', [0, 10, -13], { size: 5, height: 40, amount: 0.5 }, { from: 6 }),
      fx('smoke', [-6, 10, -13], { size: 4, height: 40, amount: 0.4 }, { from: 9.6 }),
    ],
    captions: [
      title(0.6, 3.5, 'Persepolis, spring 330 BCE'),
      say(1.2, 6.4, 'His men strip the ceremonial capital of the Persian kings. Before he leaves, the palace goes up in flames.'),
      say(8, 6.8, 'Arrian says Alexander set the fire to avenge Athens. Plutarch blames a drunken party and a woman called Thais.'),
    ],
    sources: ['Arrian, Anabasis 3.18.10-12', 'Plutarch, Alexander 37-38', 'Diodorus 17.70-72', 'Curtius 5.6-7'],
  }),

  stage('darius', 12, {
    still: 10,
    set: vase(),
    camera: { ...pushIn({ pos: [0, 1.4, 7], look: [0.4, 1.1, 0], t1: 12, by: 0.12, fov: 36 }), keep: [5.4, 3.2] },
    cast: [
      fig('tree-oak', [4.4, 0, -0.8], { h: 4.6 }),
      // the wagon by the road, and the dead king lying in it
      fig('cart', [1, 0, -0.2], { h: 2.2 }),
      fig({ kit: 'alexander-2-laid', v: { who: 'darius' }, seed: 8 }, [1.2, 0.98, -0.1], { h: 2.3 }),
      fig(ALEXANDER, keys([0, [-4, 0, 0.2]], [3, [-1.2, 0, 0.2], 'out']), { pose: keys([0, 'walk'], [3, 'stand'], [7.6, 'kneel']), motion: { kind: 'walk', speed: 0.9 } }),
      // his own cloak laid over the body
      fig({ kit: 'alexander-2-cloak' }, [1.5, 1.02, 0], { h: 0.5, show: fadeIn(8, 0.8), flat: true }),
    ],
    captions: [
      say(0.8, 6.6, 'Darius flees east. That summer his nobles, led by Bessus, stab him and leave him beside the road.'),
      say(7.6, 4, 'Alexander covers the body with his cloak, Plutarch says.'),
    ],
    sources: ['Arrian, Anabasis 3.21-22 (3.22.1, buried with the kings)', 'Plutarch, Alexander 42-43 (43.5 for the cloak)', 'Curtius 5.13'],
  }),

  ...ACT3B,
];
