import { army, aside, card, fig, fx, globe, k, keys, pushIn, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Scene } from '../../../stage/script';

/**
 * Gaul, 58 to 50 BCE: the eight years on the globe, Alesia's two rings of works, the surrender,
 * and Pliny's count of the dead with what historians make of it.
 */

// his marches through Gaul as the Gallic War tells them (lon, lat): the first seasons, 58 to 55,
// up from Geneva to the Channel; then the great revolt of 52, from Avaricum to Alesia
const MARCH: readonly (readonly [number, number])[] = [
  [6.14, 46.2], // Geneva, 58: the Helvetii
  [4.04, 46.92], // Bibracte
  [7.35, 47.85], // against Ariovistus
  [4.03, 49.26], // 57: the Belgae, Durocortorum
  [3.9, 50.28], // the Sambre
  [1.61, 50.72], // the coast, 55 and 54
  [1.4, 51.22], // Britain
];
const REVOLT: readonly (readonly [number, number])[] = [
  [2.4, 47.08], // 52: Avaricum
  [3.12, 45.71], // Gergovia
  [4.5, 47.54], // Alesia
];

/**
 * copies of a strip that tiles, side by side and square to the view, each a little nearer than the
 * one to its left: the light is from the right, so each lit right edge is covered by its neighbour
 */
function row(art: ArtRef, x0: number, z: number, n: number, gap: number): CastSpec[] {
  return Array.from({ length: n }, (_, i) => fig({ ...art, seed: (art.seed ?? 0) + i }, [x0 + i * gap, 0, z + i * 0.4], { flat: true }));
}

export const GAUL: readonly Scene[] = [
  globe('gaul', 20.6, {
    chapter: 'All Gaul is divided into three parts',
    year: keys([0, -58], [5, -57], [8, -56], [11, -55], [13.6, -54], [15.6, -52]),
    roman: keys([0, 'caesar-consul-59bce'], [2, 'gallic-wars-58bce'], [18.4, 'alesia-52bce']),
    shots: [k(0, { at: [9, 44.5], d: 0.6 }), k(5, { at: [3.4, 48.2], d: 0.34 }, 'inOut'), k(20.6, { at: [3.6, 48.1], d: 0.3 }, 'inOut')],
    routes: [
      { id: 'march', path: MARCH, from: 2, to: 15.2, ink: 'rome' },
      { id: 'revolt', path: REVOLT, from: 15.7, to: 18.4, ink: 'rome' },
    ],
    marks: [
      { id: 'bibracte', at: [4.04, 46.92], text: 'Bibracte', glyph: 'battle', from: 3.2 },
      { id: 'rhine', at: [7.4, 50.43], text: 'Rhine bridge', glyph: 'dot', from: 13.6 },
      { id: 'britain', at: [1.4, 51.22], text: 'Britain', glyph: 'ship', from: 15 },
      { id: 'avaricum', at: [2.4, 47.08], text: 'Avaricum', glyph: 'siege', from: 15.8 },
      { id: 'gergovia', at: [3.12, 45.71], text: 'Gergovia', glyph: 'battle', from: 17 },
      { id: 'alesia', at: [4.5, 47.54], text: 'Alesia', glyph: 'siege', from: 18.3 },
    ],
    lit: [
      { target: { region: 'gallia-lugdunensis' }, from: 18.5, ink: 'rome', pulse: true },
      { target: { region: 'gallia-belgica' }, from: 18.5, ink: 'rome', pulse: true },
      { target: { region: 'gallia-aquitania' }, from: 18.5, ink: 'rome', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.4, "In 58 BCE he goes north to govern Rome's frontier provinces. No one has asked him to conquer Gaul."),
      say(7.4, 6.2, 'He spends eight years doing just that. He writes as he goes, calling himself Caesar.'),
      say(14, 6.4, 'He bridges the Rhine in ten days and lands twice in Britain. Rome keeps no land in either place.'),
    ],
    sources: ['Caesar, Gallic War 1-7', 'Plutarch, Caesar 18-27', 'Cicero, Brutus 262'],
  }),

  stage('alesia', 19.6, {
    set: {
      sky: { preset: 'dusk', sun: { az: 52, el: 4 }, clouds: 0.45 },
      ground: { kind: 'grass' },
      fog: { density: 0.42 },
      weather: { kind: 'mist', amount: 0.35 },
      far: [
        { kind: 'camp', z: -1500, h: 60, seed: 3 },
        { kind: 'hills', z: -2300, h: 190, seed: 5 },
        { kind: 'hills', z: -3400, h: 320, seed: 9 },
      ],
      light: { from: 'right' },
    },
    // from behind the traps, rising over the outer ring until the inner one and the town show
    camera: { keys: [k(0, { pos: [-3.5, 1.0, 10.5], look: [4, 7, -400], fov: 34 }), k(19.6, { pos: [-2.5, 11.5, 6], look: [8, 11, -500], fov: 34 }, 'inOut')] },
    cast: [
      // the town on its hill, smoke over its roofs
      fig('oppidum', [60, 0, -1150]),
      // the inner ring, facing the town
      ...row({ kit: 'siege-line', seed: 4 }, -270, -430, 14, 42.5),
      army('legionary', [6, 0, -250], 120, { kind: 'stand', rows: 4, gap: [1.6, 2], pose: 'stand', variants: [{ kit: 'legionary', v: { era: 'republic' } }], seed: 21 }),
      fig('tent', [-30, 0, -200], { crowd: { n: 12, shape: 'block', rows: 2, gap: [9, 8], seed: 6 } }),
      // the outer ring, facing out at the army coming to save the town
      ...row({ kit: 'siege-line', seed: 8 }, -106, -60, 6, 42.5),
      army('legionary', [-2, 3.4, -61.5], 26, { kind: 'stand', shape: 'line', gap: [3.2, 0], pose: 'stand', variants: [{ kit: 'legionary', v: { era: 'republic' } }], seed: 22 }),
      fig('eagle-standard', [6, 3.4, -61.2]),
      fig('vexillum', [-17, 3.4, -61.2], { motion: { kind: 'sway', speed: 0.3, amount: 3 } }),
      // the traps laid in front of the outer ring, row on row, the nearest close enough to touch
      fig('stakes', [-2, 0, 5.2], { crowd: { n: 4, shape: 'line', gap: [8.2, 0], jitter: 0, seed: 2 } }),
      fig('stakes', [3, 0, 2.5], { crowd: { n: 3, shape: 'line', gap: [8.2, 0], jitter: 0, seed: 3 } }),
      fig('stakes', [0, 0, -22], { crowd: { n: 12, shape: 'line', gap: [8.2, 0], jitter: 0.1, seed: 5 } }),
      fig('stakes', [4, 0, -31], { crowd: { n: 14, shape: 'line', gap: [8.2, 0], jitter: 0.1, seed: 6 } }),
      fig('stakes', [-3, 0, -40], { crowd: { n: 16, shape: 'line', gap: [8.2, 0], jitter: 0.1, seed: 7 } }),
    ],
    fx: [
      fx('smoke', [40, 150, -1150], { size: 22, height: 160, rise: 2, wind: 4, amount: 0.3, colour: 'ash' }),
      fx('fire', [-120, 4.8, -428], { size: 3, width: 2, embers: 0.3 }),
      fx('fire', [40, 4.8, -425], { size: 3, width: 2, embers: 0.3 }),
      fx('fire', [190, 4.8, -422], { size: 3, width: 2, embers: 0.3 }),
      // the last day: the relieving army's volleys fall on the outer ring as the town attacks the inner
      fx('arrows', [0, 0, 0], { from: [-16, 1.5, -12], to: [4, 4, -62], n: 46, spread: 14, flight: 1.7, height: 16, every: 1.9, volleys: 3 }, { from: 13.4 }),
      fx('arrows', [0, 0, 0], { from: [24, 1.5, -16], to: [10, 4, -62], n: 34, spread: 12, flight: 1.6, height: 14, every: 2.1, volleys: 3 }, { from: 14.2 }),
      fx('fire', [-38, 4.2, -59.4], { size: 2.4, width: 3, embers: 0.5 }, { from: 15 }),
    ],
    captions: [
      title(0.6, 3.4, 'Alesia, 52 BCE'),
      say(1.2, 6.6, 'Gaul rises under Vercingetorix. Caesar traps him on his hill behind eleven miles of siege works.'),
      say(8.2, 5.8, 'Caesar builds a second ring facing out. All Gaul is sending an army to break the siege.'),
      say(14.3, 5.2, 'Both armies attack at once. In his red cloak Caesar leads the last reserves.'),
    ],
    sources: ['Caesar, Gallic War 7.68-89', 'Plutarch, Caesar 27'],
  }),

  stage('surrender', 14, {
    // the still shows the end of it: the Gaul kneeling, his sword on the ground
    still: 10.5,
    set: {
      sky: { preset: 'dawn', sun: { az: -44, el: 4 }, clouds: 0.35 },
      ground: { kind: 'grass' },
      fog: { density: 0.45 },
      far: [{ kind: 'hills', z: -2500, h: 200, seed: 5 }],
      light: { from: 'left' },
    },
    camera: pushIn({ pos: [-0.8, 1.2, 4.5], look: [1.2, 2.3, -10], t1: 14, by: 0.12, fov: 38 }),
    cast: [
      fig('oppidum', [-160, 0, -1100]),
      army('legionary', [11, 0, -24], 64, { kind: 'stand', rows: 4, gap: [1.4, 1.8], pose: 'stand', face: -1, variants: [{ kit: 'legionary', v: { era: 'republic' } }, 'centurion'], seed: 23 }),
      fig('eagle-standard', [6.4, 0, -13.4]),
      fig('vexillum', [9, 0, -15], { motion: { kind: 'sway', speed: 0.3, amount: 3 } }),
      // Caesar seated, waiting
      fig({ kit: 'general', v: { helmet: false }, seed: 4 }, [4.2, 0, -10.5], { pose: 'sit', face: -1 }),
      // the horse stays where he dismounts. he walks the last few steps and kneels on the toll
      fig({ kit: 'cavalry', v: { colour: 'grey' } }, keys([0, [-30, 0, -26]], [6.5, [-1.5, 0, -10.6], 'out']), { pose: 'walk', motion: { kind: 'walk', speed: 1.4 }, to: 6.8 }),
      fig({ kit: 'horse', v: { colour: 'grey', tack: true } }, [-1.5, 0, -10.6], { pose: 'stand', from: 6.5 }),
      fig({ kit: 'gaul', seed: 9 }, keys([6.8, [-1.35, 0, -10.2]], [8.6, [0.9, 0, -10.2], 'linear']), {
        pose: keys([0, 'walk'], [8.6, 'kneel']), motion: { kind: 'walk', speed: 1.25 }, from: 6.5,
      }),
      fig('sword', [2.3, 0, -10.0], { from: 8.6 }),
    ],
    captions: [
      say(0.8, 6.8, "Plutarch has Vercingetorix ride out in his finest armor and lay his weapons at Caesar's feet."),
      say(8.2, 5.2, "They hold him six years to walk in Caesar's triumph, then put him to death."),
    ],
    sources: ['Plutarch, Caesar 27.8-10', 'Caesar, Gallic War 7.89', 'Cassius Dio 40.41 and 43.19'],
  }),

  card('pliny', 15, {
    into: { kind: 'fade', dur: 1.4 },
    set: {
      // a quiet field under the moon: the number is a grave one
      sky: { preset: 'moonlit', moon: { az: 18, el: 14, phase: 0.5 }, stars: 0.5, clouds: 0.4 },
      ground: { kind: 'grass' },
      fog: { density: 0.6 },
      far: [{ kind: 'hills', z: -900, seed: 4 }],
      weather: { kind: 'mist', amount: 0.6 },
    },
    card: {
      figure: {
        value: '1,192,000',
        label: "enemy dead in his battles, by Pliny's count, the civil wars left out",
        note: 'Historians think it inflated, but the killing was real and vast: in 55 BCE he massacred two migrating peoples, the Usipetes and Tencteri.',
      },
    },
    captions: [
      say(0.8, 6.6, "Pliny the Elder totals the dead in Caesar's battles. He refuses to count them toward Caesar's glory."),
      aside(8, 6.2, 'Three million fought him, Plutarch says. A million were killed and a million taken as slaves.'),
    ],
    sources: ['Pliny the Elder, Natural History 7.91-92', 'Plutarch, Caesar 15', 'Caesar, Gallic War 4.14-15', 'Velleius Paterculus 2.47'],
  }),
];

