import { fig, fx, globe, k, keys, quote, say, stage, view } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Scene, Vec2, Vec3 } from '../../../stage/script';
import { people, vesuvius, warship } from './look';

/**
 * 79, as Pliny the Younger told it to Tacitus in two letters: the cloud seen from Misenum, his
 * uncle's ships sailing in under the ash (in first person, from the foredeck), the night and the
 * dark morning on the shore at Stabiae, and the bay on the globe with what became of Pompeii.
 * Pliny the Elder's death is told, never shown.
 */

const MISENUM: Vec2 = [14.08, 40.78];
const HERCULANEUM: Vec2 = [14.35, 40.81];
const POMPEII: Vec2 = [14.49, 40.75];
const STABIAE: Vec2 = [14.48, 40.7];
const VESUVIUS: Vec2 = [14.43, 40.82];

const AFTERNOON = vesuvius([-170, 0, -2600], 330, { tall: 2.9 });

// the deck: the mountain and its cloud grow as the ships sail in under the fall
const DECK_T = 17.8;
const nearing = (z0: number, z1: number, x: number, y = 0): readonly { t: number; v: Vec3 }[] => [k(0, [x, y, z0] as Vec3), k(DECK_T, [x, y, z1] as Vec3, 'linear')];

/** a stone falling into the sea beside the ship at time t */
// big enough to see from the deck: at 0.9 m they read as a speck
const stone = (x: number, z: number, t: number) => fx('splash', [x, 0, z], { size: 1.7, drops: 30, colour: 'ash' }, { from: t });

/** a torch planted in the sand, and its light */
const torch = (x: number, z: number, seed: number) => ({
  cast: fig({ kit: 'torch', pose: 'burn', seed }, [x, 0, z], { h: 2.1 }),
  light: fx('glow', [x, 2, z], { size: 2.2, colour: 'fire', strength: 0.5, flicker: 0.45 }),
});
const TORCHES = [torch(-3.4, -9.4, 1), torch(4.6, -11.6, 2), torch(-9, -14, 3)];
/** someone standing on the shore with a pillow tied on the head */
const pillowed = (art: ArtRef, at: Vec3, face: 1 | -1): CastSpec[] => [
  fig(art, at, { face }),
  fig('titus-pillow', [at[0], at[1] + PILLOW_Y, at[2] + 0.02], { face }),
];
// the crown of a standing figure's head, for the pillow
const PILLOW_Y = 1.6;
const NIGHT_MOUNTAIN = vesuvius([-700, 0, -1900], 330, { lit: true, fire: true, tall: 2.6 });

export const VESUVIUS_SCENES: readonly Scene[] = [
  stage('cloud', 14.4, {
    chapter: 'A cloud like a pine',
    still: 7,
    set: {
      sky: { preset: 'afternoon', sun: { az: -48, el: 20 }, clouds: 0.15 },
      // the garden on the headland, and the bay beyond it to the mountain's foot
      // (the band's edge wanders by a third of its width either way, so it is kept off the terrace)
      ground: { kind: 'grass', river: { at: -1550, width: 1900, along: 'z' } },
      fog: { density: 0.2 },
      far: [
        { kind: 'hills', z: -2750, h: 70, seed: 8 },
        { kind: 'mountains', z: -3600, h: 620, seed: 3 },
      ],
      light: { from: 'left', strength: 1.1 },
    },
    camera: { keys: [k(0, view([-1.5, 1.7, 7], [-60, 330, -2600], 40)), k(14.4, view([0.5, 1.75, 5.6], [-70, 340, -2600], 40), 'inOut')], keep: [1500, 1150] },
    cast: [
      ...AFTERNOON.cast,
      // the fleet putting out from the harbour below
      warship([-60, 0, -760], [-90, 0, -860], 14.4, { seed: 5, h: 16 }),
      warship([90, 0, -860], [60, 0, -960], 14.4, { seed: 6, h: 16 }),
      warship([230, 0, -980], [200, 0, -1080], 14.4, { seed: 7, h: 16 }),
      // an umbrella pine on the terrace, the tree the cloud is like, near enough the middle that a
      // phone keeps it beside the cloud (further out, a phone showed only a dark lump of its crown)
      fig('tree-pine', [-12, 0, -40], { h: 14 }),
      // his mother pointing it out; the boy with the book his uncle set him; the uncle going down to the ships
      fig({ kit: 'woman', v: { veil: true, seat: 'none' }, seed: 12 }, [-2.6, 0, -9], { pose: 'point' }),
      fig({ kit: 'scholar', seed: 17 }, [-0.9, 0, -8.6], { h: 2.05, face: -1 }),
      fig({ kit: 'senator', v: { age: 'old' }, seed: 23 }, keys<Vec3>([0, [2.4, 0, -9.4]], [14.4, [7.6, 0, -11.4]]), { pose: 'walk', motion: { kind: 'walk', speed: 0.4 } }),
    ],
    fx: AFTERNOON.fx,
    captions: [
      quote(0.8, 6.6, 'Like an umbrella pine: it rose high on a kind of trunk, then spread out into branches.', 'Pliny the Younger, seventeen, at Misenum (Letters 6.16)'),
      say(7.6, 6.8, 'His uncle Pliny, who commands the fleet, orders the warships out. The boy stays behind to do his homework.'),
    ],
    sources: ['Pliny the Younger, Letters 6.16.4-8'],
  }),

  stage('deck', DECK_T, {
    into: { kind: 'dip', dur: 0.8 },
    still: 9,
    set: {
      sky: { preset: 'dusk', sun: { az: -38, el: 9 }, clouds: 0.55 },
      ground: { kind: 'water' },
      fog: { density: 0.1 },
      weather: { kind: 'ash', amount: keys<number>([0, 0.55], [DECK_T, 1]) },
      far: [{ kind: 'mountains', z: -3600, h: 620, seed: 3 }],
      light: { from: 'left', strength: 1 },
    },
    // first person on the foredeck, sailing in; the rig rocks the deck under you
    camera: {
      keys: [k(0, view([0, 2.6, 30], [-8, 30, -400], 50)), k(DECK_T, view([0, 2.6, -8], [-6, 34, -440], 50), 'linear')],
      rig: { kind: 'boat', amount: 1.1, hold: [{ kit: 'titus-hold-deck', pose: 'ash' }] },
    },
    cast: [
      // the mountain and the cloud ahead, nearer as they sail
      fig({ kit: 'titus-plume', v: { fall: true } }, nearing(-3204, -2304, -70, 316), { h: 1150 }),
      fig({ kit: 'titus-vesuvius' }, nearing(-3200, -2300, -70), { h: 360 }),
      // the shore under it, choked
      fig({ kit: 'far-hills', seed: 5 }, nearing(-1500, -1100, 0), { h: 60 }),
      // the other ships of the squadron, keeping pace
      fig({ kit: 'trireme', v: { sail: false }, seed: 8 }, nearing(-120, -158, -62), { pose: 'row', h: 13, motion: { kind: 'row', speed: 0.5 } }),
      fig({ kit: 'trireme', v: { sail: false }, seed: 9 }, nearing(-260, -298, 78), { pose: 'row', h: 13, face: -1, motion: { kind: 'row', speed: 0.5 } }),
    ],
    fx: [
      fx('smoke', [-70, 330, -2700], { size: 60, rise: 14, wind: 2, amount: 0.5, height: 500, colour: 'smoke' }),
      stone(-6, -2, 3.2),
      stone(9, -18, 5.6),
      stone(-14, -30, 7.4),
      stone(4, -40, 9.8),
      stone(-9, -52, 12.6),
      stone(12, -66, 15.1),
    ],
    captions: [
      say(0.8, 6.6, 'As they near the mountain, ash falls on the ships, hotter and thicker, then pumice and blackened stones.'),
      // first person wants a slower line: this one ran at 18 characters a second
      say(7.6, 5.9, 'The sea runs shallow and rubble blocks the shore. The helmsman urges him to turn back.'),
      quote(13.6, 4.2, 'Fortune favours the brave. Make for Pomponianus.', 'Pliny the Elder to his helmsman, as his nephew tells it (Letters 6.16)'),
    ],
    sources: ['Pliny the Younger, Letters 6.16.9-12'],
  }),

  stage('stabiae', 20.6, {
    into: { kind: 'dip', dur: 1 },
    still: 16,
    set: {
      // darker than any night, the mountain's glare low on the left through the falling ash
      sky: { preset: 'night', stars: 0, clouds: 0.9, tint: 'wine' },
      // the beach, and the sea beyond it running high
      ground: { kind: 'sand', river: { at: -170, width: 300, along: 'z' } },
      fog: { density: 0.4 },
      weather: { kind: 'ash', amount: 0.7 },
      light: { from: 'left', strength: 0.8 },
    },
    camera: { keys: [k(0, view([1.6, 1.5, 4.5], [-0.6, 1.9, -11], 42)), k(20.6, view([0.6, 1.4, 2.6], [-0.4, 1.8, -11], 41), 'inOut')], keep: [11, 5] },
    cast: [
      ...NIGHT_MOUNTAIN.cast,
      // the ship they cannot sail, riding at anchor
      fig({ kit: 'trireme', v: { sail: false }, seed: 4 }, [-46, 0, -130], { h: 13, turn: [k(0, -3), k(5, 4, 'inOut'), k(10, -4, 'inOut'), k(15, 3, 'inOut'), k(20.6, -2, 'inOut')] }),
      ...TORCHES.map((x) => x.cast),
      // the household on the shore, pillows tied on their heads against the stones
      ...pillowed(people(1, 60)[0], [-4.6, 0, -10.6], -1),
      ...pillowed(people(1, 63)[0], [-6, 0, -12.2], 1),
      ...pillowed(people(1, 66)[0], [5.8, 0, -13], 1),
      fig({ kit: 'worker', v: { tool: 'none' }, seed: 5 }, [-1.2, 0, -8.6], { face: 1 }),
      fig({ kit: 'worker', v: { tool: 'none' }, seed: 6 }, [2.8, 0, -8.9], { face: -1 }),
      // the old man on the sheet spread by the water: standing with them, then lying down
      fig({ kit: 'senator', v: { age: 'old' }, seed: 23 }, [0.8, 0, -9.4], { show: [k(0, 1), k(14.6, 1), k(15.6, 0, 'in')] }),
      fig('titus-resting', [0.9, 0, -9.6], { show: [k(0, 0), k(14.8, 0), k(15.8, 1, 'out')] }),
    ],
    fx: [
      ...NIGHT_MOUNTAIN.fx,
      ...TORCHES.map((x) => x.light),
      // the sea running high on the beach
      fx('splash', [-8, 0, -24], { size: 2.4, drops: 40, colour: 'sea' }, { from: 2 }),
      fx('splash', [6, 0, -26], { size: 2.6, drops: 40, colour: 'sea' }, { from: 6.5 }),
      fx('splash', [-2, 0, -23], { size: 2.4, drops: 40, colour: 'sea' }, { from: 11 }),
      fx('splash', [10, 0, -25], { size: 2.6, drops: 40, colour: 'sea' }, { from: 16 }),
      fx('ripples', [0, 0, -30], { size: 10, every: 1.6 }),
    ],
    captions: [
      say(0.8, 6.8, 'At Stabiae he bathes, dines and goes to bed. People passing his door can hear him snore, his nephew says.'),
      say(8, 6.4, 'By morning it is darker than any night. They go down to the shore with pillows tied on their heads.'),
      // he lies on a sheet; later, roused by the fumes, he stands on two slaves' arms and collapses (6.16.18-19)
      say(14.2, 6.4, 'The sea is too wild to sail. He lies down by the water. When the fumes come, he rises, and collapses.'),
    ],
    sources: ['Pliny the Younger, Letters 6.16.12-20'],
  }),

  globe('campania', 13.4, {
    into: { kind: 'fade', dur: 1.2 },
    year: 79,
    roman: 'vesuvius-79ce',
    shots: [k(0, { at: [14.27, 40.77], d: 0.042 }), k(13.4, { at: [14.31, 40.765], d: 0.03 }, 'inOut')],
    routes: [{ id: 'fleet', path: [MISENUM, [14.2, 40.79], [14.32, 40.79], [14.42, 40.74], STABIAE], from: 0.5, to: 4.4, ink: 'rome' }],
    marks: [
      { id: 'misenum', at: MISENUM, text: 'Misenum', glyph: 'ship', from: 0.3 },
      { id: 'vesuvius', at: VESUVIUS, text: 'Vesuvius', glyph: 'dot', from: 0.3 },
      { id: 'stabiae', at: STABIAE, text: 'Stabiae', glyph: 'death', from: 4.2 },
      { id: 'herculaneum', at: HERCULANEUM, text: 'Herculaneum', glyph: 'city', from: 7.4 },
      { id: 'pompeii', at: POMPEII, text: 'Pompeii', glyph: 'city', from: 7.8 },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.4, 'Across the bay his nephew flees with his mother, in a dark, he writes, like a shut room with the lamp out.'),
      say(7, 6.4, 'At Pompeii most people get away in the hours of falling ash. Surges of burning gas kill those who stay.'),
    ],
    sources: ['Pliny the Younger, Letters 6.20', 'Cassius Dio 66.21-23', 'Mary Beard, Pompeii: The Life of a Roman Town (2008)'],
  }),
];
