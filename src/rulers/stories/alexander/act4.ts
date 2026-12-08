import { army, aside, card, dolly, fadeIn, fig, fx, globe, k, keys, pushIn, quote, say, stage, title, view } from '../../../stage/dsl';
import type { CastSpec, Scene, SetSpec } from '../../../stage/script';
import { ACT4B } from './act4b';
import {
  ALEXANDER_PERSIAN,
  ARABIS,
  BABYLON,
  ECBATANA,
  GEDROSIA_NOON,
  HARMOZEIA,
  HEPHAESTION,
  HOLD_POUR,
  HOLD_SHIELD,
  HOLD_SWORD,
  HOLD_WATER,
  HYDASPES,
  HYPHASIS,
  INDUS_MOUTH,
  MALLI,
  OPIS,
  PASARGADAE,
  PATALA,
  PERSEPOLIS,
  PHALANX,
  PURA,
  SALMOUS,
  SUSA,
  THEBAN,
  vase,
} from './look';

/**
 * act 4, the way back (326 to 323 BCE) and after: down the Indus, the leap into the Malli town
 * (first person), the Gedrosian desert and the helmet of water poured into the sand (first
 * person), Susa, Hephaestion, the death at Babylon, the count, the successors on the globe, and the
 * Romans who remembered him, told in the mosaic's stones: Caesar, Pompey, Octavian, Caracalla. the
 * successors and Rome's coda are in act4b.ts, spread in at the end here
 */

// the Malli town in the afternoon: the sun ahead and to the left, so the wall and the men inside
// stand dark against it
const MALLI_TOWN: SetSpec = {
  sky: { preset: 'afternoon', sun: { az: -30, el: 22 }, clouds: 0.25 },
  ground: { kind: 'dry' },
  fog: { density: 0.4 },
  weather: { kind: 'dust', amount: 0.4 },
  far: [{ kind: 'hills', z: -1200, h: 70, seed: 12 }],
  light: { from: 'left' },
};

// the camera's keys in the Malli town: up the ladder, on the wall, the leap, the fight, the arrow
const CLIMB_TOP = 6.4;

/** a stretch of the town wall, three tiles of cut stone side by side */
function wallRow(z: number, face: 1 | -1, o: { from?: number; to?: number }): CastSpec[] {
  return [-14.4, 0, 14.4].map((x, i) => fig({ kit: 'wall', v: { kind: 'greek' }, seed: 30 + i }, [x, 0, z], { h: CLIMB_TOP, face, flat: true, ...o }));
}

/** the march home on the coast road, where the fleet sailed beside it at sea */
const COAST: readonly (readonly [number, number])[] = [INDUS_MOUTH, [65.4, 24.7], [63.4, 24.95], [61.4, 24.9], [59.4, 25.2], [57.6, 25.45], HARMOZEIA];

/**
 * the scouts who brought the water, and the army round you in the desert: men with spears and
 * shields, not the phalanx, whose pikes ran off the top of the frame like a puppet's strings
 */
const DESERT_CAST: readonly CastSpec[] = [
  army(THEBAN, [-8, 0, -10], 8, { kind: 'stand', rows: 2, gap: [1.2, 1.4], seed: 3 }),
  army(THEBAN, [8, 0, -12], 8, { kind: 'stand', rows: 2, gap: [1.2, 1.4], face: -1, seed: 4 }),
  fig({ kit: 'archer', seed: 81 }, [1.7, 0, -3.2], { face: -1 }),
  fig({ kit: 'archer', seed: 82 }, [-1.5, 0, -3.6], { face: 1 }),
];

/** a bride for each man at Susa, veiled, facing him */
const bride = (seed: number, x: number): CastSpec => fig({ kit: 'woman', v: { veil: true }, seed }, [x, 0, 0], { face: -1 });

export const ACT4: readonly Scene[] = [
  globe('indus', 14, {
    chapter: 'The way back',
    into: { kind: 'fade', dur: 1.2 },
    still: 12,
    year: keys([0, -326], [6, -325]),
    roman: 'alexander-336bce',
    shots: [k(0, { at: [73, 31.5], d: 0.5 }), k(14, { at: [69.4, 27], d: 0.62 }, 'inOut')],
    routes: [{ id: 'rivers-326', path: [HYPHASIS, HYDASPES, MALLI, PATALA, INDUS_MOUTH], from: 0.8, to: 10, ink: 'accent' }],
    marks: [
      { id: 'hyphasis', at: HYPHASIS, text: 'the Hyphasis', glyph: 'dot', from: 0.4 },
      { id: 'ganges', at: [84.5, 26], text: 'the Nanda kingdom', glyph: 'dot', from: 0.6, to: 4.4 },
      { id: 'fleet', at: HYDASPES, text: 'the fleet', glyph: 'ship', from: 2.2 },
      { id: 'malli', at: MALLI, text: 'the Malli', glyph: 'siege', from: 4.8 },
      { id: 'patala', at: PATALA, text: 'Patala', glyph: 'city', from: 8.9 },
      { id: 'ocean', at: [67, 23.6], text: 'the Indian Ocean', glyph: 'ship', from: 10.2 },
    ],
    lit: [
      { target: { polity: 'argead-macedon' }, from: 0, ink: 'accent' },
      { target: { polity: 'nanda' }, from: 0.4, to: 4.4, ink: 'rival' },
    ],
    names: 'story',
    captions: [
      say(0.6, 7, 'He sails down the rivers to the sea in a fleet built on the Hydaspes, fighting the peoples on the banks.'),
      say(7.8, 5.6, 'At a town of the Malli, perhaps Multan, he is first up the ladder.'),
    ],
    sources: ['Arrian, Anabasis 6.1-20', 'Arrian, Indica 18-19', 'Curtius 9.3-9', 'Diodorus 17.95-104'],
  }),

  stage('malli', 18, {
    style: 'cinema',
    // down inside the wall, the arrow just come, under the line that tells it (9.6 fell before that line)
    still: 12.4,
    set: MALLI_TOWN,
    camera: {
      keys: [
        // up the ladder, the shield over your head, looking up it at the sky over the wall: level
        // with the rungs, they pass the eye as flat bars and the picture stops reading
        k(0, view([0, 1.6, 1.5], [0, 7.4, -0.8], 50)),
        k(4.8, view([0, 5.3, 1.0], [0, 9.2, -2.2], 50), 'inOut'),
        // on the wall, looking down inside at the men waiting for you
        k(6.6, view([0, 7.1, 0.3], [0.2, 2, -10], 50, 1), 'inOut'),
        k(8.2, view([0, 7.2, 0.1], [0.4, 0, -10], 50, 2), 'linear'),
        // the leap
        k(9, view([0.2, 1.4, -2.4], [0.2, 1.4, -16], 50, -2), 'in'),
        // facing them, alone
        k(11.2, view([0.2, 1.55, -2.6], [0, 1.6, -16], 50), 'out'),
        // the arrow
        k(11.8, view([0.1, 1.05, -2.6], [0, 1.4, -16], 52, -6), 'out'),
        k(18, view([0.1, 0.95, -2.6], [0, 1.7, -16], 52, -5), 'inOut'),
      ],
      rig: { kind: 'walk', amount: 0.5, hold: [HOLD_SHIELD, HOLD_SWORD] },
      shake: keys([0, 0.1], [8.9, 0.1], [9.1, 0.9], [9.8, 0.2], [11.4, 0.2], [11.7, 0.85], [13, 0.1]),
      keep: [4.4, 3.2],
    },
    cast: [
      // the wall as you climb it, and the ladder
      ...wallRow(-0.2, 1, { to: 9 }),
      fig({ kit: 'alexander-2-ladder' }, [0, 0, 0.25], { h: 6.9, flat: true, to: 9 }),
      // inside: the town's houses, and its defenders, hidden by the wall until you are over it
      ...[-9, -2.4, 4.6, 11].map((x, i) => fig('house-greek', [x, 0, -24 - (i % 2) * 3], { h: 5, face: i % 2 ? -1 : 1, from: 3 })),
      ...[-5.6, -3.2, -1, 1.4, 3.6, 5.8].map((x, i) => fig({ kit: 'archer', seed: 61 + i }, [x, 0, -12 - (i % 3) * 1.6], { face: x < 0 ? 1 : -1, pose: 'fight', from: 3 })),
      fig({ kit: 'persian', seed: 67 }, [-2.2, 0, -8.4], { face: 1, pose: 'fight', from: 3 }),
      // he falls once and lies where he fell (a falling pose loops, so it gets a cast of its own)
      fig({ kit: 'persian', seed: 68 }, [2.6, 0, -9.2], { face: -1, pose: 'fight', from: 3, to: 10.4 }),
      fig({ kit: 'persian', seed: 68 }, [2.6, 0, -9.2], { face: -1, pose: 'fall', from: 10.4, to: 11.6 }),
      fig({ kit: 'persian', seed: 68 }, [2.6, 0, -9.2], { face: -1, pose: 'lie', from: 11.5 }),
      // Peucestas, over you with the shield from Troy
      fig({ kit: 'hoplite', v: { shield: 'painted', device: 'star' }, seed: 71 }, keys([12.2, [-3.2, 0, -5.2]], [13.6, [-0.5, 0, -4.8], 'out']), { face: 1, pose: keys([12.2, 'run'], [13.6, 'fight']), motion: { kind: 'run', speed: 1.7 }, from: 12.2, show: fadeIn(12.2, 0.4) }),
    ],
    fx: [fx('arrows', [0, 0, 0], { from: [0, 1.6, -14], to: [0, 1.8, -2.6], n: 18, spread: 3, every: 1.6, flight: 1.1, height: 3, volleys: 5 }, { from: 9.4 })],
    captions: [
      say(1.4, 6.2, 'The ladders break under the men behind him. Almost alone, he jumps down inside the wall.'),
      say(9.8, 7, 'An arrow goes through his breastplate into his chest. Peucestas covers him with the shield from Troy.'),
    ],
    sources: ['Arrian, Anabasis 6.9-11', 'Plutarch, Alexander 63', 'Curtius 9.4.26-9.5.30', 'Diodorus 17.98-99'],
  }),

  globe('gedrosia', 14, {
    into: { kind: 'fade', dur: 1.2 },
    still: 12.6,
    year: keys([0, -325], [10, -324]),
    roman: 'alexander-336bce',
    shots: [k(0, { at: [67, 25], d: 0.5 }), k(8.6, { at: [61, 26.6], d: 0.6 }, 'inOut'), k(14, { at: [53, 29.6], d: 0.78 }, 'inOut')],
    routes: [
      { id: 'desert-325', path: [PATALA, ARABIS, PURA, SALMOUS], from: 0.8, to: 9.4, ink: 'accent' },
      { id: 'fleet-325', path: COAST, from: 1.6, to: 11, ink: 'sea', dashed: true },
      // and on home through Persis to Susa, Ecbatana and Babylon
      { id: 'home-324', path: [SALMOUS, PASARGADAE, PERSEPOLIS, SUSA, OPIS, ECBATANA, BABYLON], from: 9.6, to: 12.4, ink: 'accent' },
    ],
    marks: [
      { id: 'pura', at: PURA, text: 'Pura', glyph: 'dot', from: 7.2 },
      { id: 'nearchus', at: HARMOZEIA, text: 'Nearchus', glyph: 'ship', from: 11 },
      { id: 'susa', at: SUSA, text: 'Susa', glyph: 'city', from: 10.9 },
      { id: 'babylon', at: BABYLON, text: 'Babylon', glyph: 'city', from: 12.2 },
    ],
    // his empire lit, as on every beat of the march
    lit: [{ target: { polity: 'argead-macedon' }, from: 0, ink: 'accent' }],
    names: 'story',
    captions: [
      say(0.6, 6.8, 'He leads the army home through the Gedrosian desert, while Nearchus takes the fleet along the coast.'),
      say(7.6, 6.2, 'Thousands die of thirst. One night a flash flood sweeps away most of the women and children.'),
    ],
    sources: ['Arrian, Anabasis 6.22-26 (6.25.5 for the flood)', 'Plutarch, Alexander 66.4-5', 'Strabo 15.2.5-7', 'Arrian, Indica 20-36'],
  }),

  stage('water', 9, {
    style: 'cinema',
    set: GEDROSIA_NOON,
    camera: { keys: [k(0, view([0, 1.65, 0], [0, 1.2, -20], 48)), k(9, view([0, 1.6, -0.3], [0, 0.9, -20], 48), 'inOut')], rig: { kind: 'stand', amount: 0.5, hold: [HOLD_WATER] }, keep: [5, 3] },
    cast: DESERT_CAST,
    captions: [say(1.2, 6.6, 'Scouts find a trickle of water in a gully and bring him what they can carry in a helmet.')],
    sources: ['Arrian, Anabasis 6.26.1-3'],
  }),

  stage('poured', 9, {
    style: 'cinema',
    into: { kind: 'cut' },
    still: 4,
    set: GEDROSIA_NOON,
    camera: {
      keys: [k(0, view([0, 1.6, -0.3], [0, 0.9, -20], 48)), k(4, view([0, 1.6, -0.3], [0, 0.3, -8], 48, 2), 'inOut'), k(9, view([0, 1.62, -0.3], [0, 1.1, -20], 48), 'inOut')],
      rig: { kind: 'stand', amount: 0.4, hold: [HOLD_POUR] },
      keep: [5, 3],
    },
    cast: DESERT_CAST,
    // the water reaching the sand where the stream falls, a little at a time
    fx: [1.3, 2.1, 2.9, 3.7, 4.5, 5.4].map((t, i) => fx('splash', [-0.85 + (i % 2) * 0.1, 0, -4.1], { size: 0.45, drops: 16, colour: 'sand' }, { from: t })),
    captions: [say(1.2, 6.8, 'He thanks them and pours it out on the sand. Arrian says it is as if every man there had drunk it.')],
    sources: ['Arrian, Anabasis 6.26.1-3 (who notes that others set it elsewhere)', 'Curtius 7.5.10-12 (in Sogdiana)', 'Plutarch, Alexander 42.7-10 (a like story from 330)'],
  }),

  stage('susa', 14, {
    chapter: 'The last year',
    set: vase(),
    camera: { ...dolly({ from: [-4, 1.5, 8], to: [2, 1.6, 7.6], look: [[-3, 1.6, 0], [2, 1.6, 0]], t1: 14, fov: 36 }), keep: [7, 3.6] },
    cast: [
      fig({ kit: 'tent', v: { kind: 'command' } }, [0, 0, -3], { h: 3.6 }),
      // each man facing his veiled bride
      fig(ALEXANDER_PERSIAN, [-3.4, 0, 0]),
      bride(97, -2.6),
      fig(HEPHAESTION, [-1.2, 0, 0]),
      bride(98, -0.4),
      fig({ kit: 'general', v: { helmet: false }, seed: 101 }, [1, 0, 0]),
      bride(91, 1.8),
      fig({ kit: 'general', v: { helmet: false, beard: 'short' }, seed: 102 }, [2.8, 0, 0]),
      bride(92, 3.6),
    ],
    captions: [
      title(0.6, 3.5, 'Susa, spring 324 BCE'),
      say(1.2, 6.4, 'He and about eighty of his officers marry Persian noblewomen in one ceremony, in the Persian way.'),
      say(8, 5.6, "Hephaestion weds the sister of Alexander's bride, so that their children will be cousins."),
    ],
    sources: ['Arrian, Anabasis 7.4.4-8', 'Plutarch, Alexander 70.3', 'Diodorus 17.107.6'],
  }),

  stage('hephaestion', 13, {
    set: vase(),
    camera: { ...pushIn({ pos: [0, 1.2, 6.4], look: [0, 0.9, 0], t1: 13, by: 0.14, fov: 34 }), keep: [5, 3] },
    cast: [
      fig('couch', [0.4, 0, -0.2], { h: 1.1 }),
      fig({ kit: 'alexander-2-laid', v: { who: 'hephaestion' }, seed: 6 }, [0.5, 0.62, -0.1]),
      fig(ALEXANDER_PERSIAN, [-1.5, 0, 0.1], { pose: 'kneel' }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [-3, 0, -0.4], { pose: 'burn' }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [3.4, 0, -0.4], { pose: 'burn' }),
    ],
    fx: [
      fx('glow', [-3, 2.2, -0.4], { size: 3, strength: 0.5, colour: 'fire', flicker: 0.3 }),
      fx('glow', [3.4, 2.2, -0.4], { size: 3, strength: 0.5, colour: 'fire', flicker: 0.3 }),
    ],
    captions: [
      say(0.8, 6.6, 'At Ecbatana that autumn Hephaestion dies of a fever. Alexander lies on the body all day, some say.'),
      say(7.8, 4.8, 'Others say he cuts off his hair over it, as Achilles did for Patroclus.'),
    ],
    sources: ['Arrian, Anabasis 7.14 (7.14.3-4)', 'Plutarch, Alexander 72', 'Diodorus 17.110.8 and 17.114-115'],
  }),

  stage('babylon-end', 16.8, {
    still: 9,
    set: vase(),
    camera: { ...dolly({ from: [3, 1.3, 7], to: [-0.8, 1.3, 6.4], look: [[2, 1, 0], [-0.6, 0.9, 0]], t1: 16.8, fov: 34 }), keep: [6, 3.2] },
    cast: [
      fig('couch', [-1, 0, -0.2], { h: 1.1 }),
      fig(ALEXANDER_PERSIAN, [-0.9, 0.6, -0.1], { pose: 'lie' }),
      fig({ kit: 'general', v: { helmet: false }, seed: 112 }, [-3, 0, -0.1], { pose: 'stand' }),
      // his soldiers file past his bed one by one, from the right, behind it so that he stays in sight
      army(PHALANX, [9, 0, -0.9], 8, { kind: 'walk', shape: 'line', gap: [1.5, 0], speed: 0.62, dir: [-1, 0, 0], face: -1, seed: 111 }),
    ],
    captions: [
      title(0.6, 3.5, 'Babylon, June 323 BCE'),
      say(1.2, 6, 'After a long night of drinking he falls ill with a fever. In a few days he cannot speak.'),
      say(7.4, 5.6, 'His soldiers file past his bed. He greets each of them, Arrian says, with his eyes.'),
      quote(13.2, 3.5, 'To the strongest.', 'Alexander, asked who should have the kingdom, as some told it (Arrian, Anabasis 7.26.3; Diodorus 17.117.4)'),
    ],
    sources: ['Arrian, Anabasis 7.24-28 (7.26.1 for the soldiers)', 'Plutarch, Alexander 75-77', 'Diodorus 17.117', 'the Babylonian astronomical diary for 323'],
  }),

  card('count', 14, {
    // inside the second line: the middle fell on a line's first or last instant, when it shows no words
    still: 10.5,
    into: { kind: 'fade', dur: 1.4 },
    set: vase(),
    card: {
      // the roster's coin: his head in an elephant's scalp, as Ptolemy struck him
      emblem: { kit: 'coin', v: { beard: 'none', hair: 'long', crown: 'elephant', nose: 'straight', age: 'young', face: 'lean', metal: 'silver' } },
      // kept short: under an emblem the card hangs from the middle of the screen, clear of the captions
      figure: {
        value: 'about 490,000',
        label: "enemy dead in his battles and sieges, added up from his historians' figures",
        note: "With Curtius's figure for Gaugamela, about 230,000.",
      },
    },
    captions: [
      say(0.6, 6.4, 'He dies on 10 or 11 June 323 BCE. He has been king for twelve years and eight months.'),
      aside(7.3, 6.7, 'No ancient writer gives a total, and the battle figures are impossible. The killing is real all the same.'),
    ],
    sources: ['Arrian, Anabasis 1.16, 2.11, 2.24, 3.15, 5.18, 5.24 and 7.28 (7.28.1 for the reign)', 'Diodorus 17.14', 'Curtius 4.6 (Gaza) and 4.16.26 (Gaugamela)'],
  }),

  ...ACT4B,
];
