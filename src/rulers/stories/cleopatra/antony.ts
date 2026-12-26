import { army, dolly, fig, fx, globe, k, keys, pushIn, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec3 } from '../../../stage/script';
import { ALEXANDRIA, ANTONY, band, CLEO_SEATED, MAID, PHILIPPI, row, TARSUS, wall } from './look';

/**
 * 42 to 34: Antony at Tarsus and the barge on the Cydnus as Plutarch paints it, the town running to
 * the river and leaving him alone; the pearl in the vinegar, as Pliny tells it; and the Donations
 * of Alexandria on the globe, kingdoms handed to children, some of them no Roman held.
 */

// the barge rows up the Cydnus to the right; who is aboard rides with it
const B_DUR = 15.8;
const B0: Vec3 = [-9, 0.2, -3];
const B1: Vec3 = [2, 0.2, -3];
const aboard = (dx: number, dy: number, dz = 0.05) => keys<Vec3>([0, [B0[0] + dx, B0[1] + dy, B0[2] + dz]], [B_DUR, [B1[0] + dx, B1[1] + dy, B1[2] + dz], 'linear']);

const PEOPLE: ArtRef[] = Array.from({ length: 8 }, (_, i) => ({ kit: 'crowd-person', seed: 60 + i }));
const SERVANTS: ArtRef[] = [
  { kit: 'egyptian', seed: 31 },
  { kit: 'egyptian', seed: 32 },
  { kit: 'musician', seed: 5 },
  { kit: 'egyptian', seed: 34 },
];
const PLANCUS: ArtRef = { kit: 'senator', v: { age: 'old' }, seed: 14 };

// the pearl scene: the cup on its stand between them
const CUP_AT: Vec3 = [0.2, 0, -2];
const DROP = 6.0;

export const ANTONY_SCENES: readonly Scene[] = [
  globe('to-tarsus', 8, {
    chapter: 'The barge on the Cydnus',
    year: keys([0, -42], [3.6, -41]),
    roman: 'philippi-42bce',
    shots: [k(0, { at: [26.5, 38.4], d: 0.5 }), k(8, { at: [31.6, 34.8], d: 0.52 }, 'inOut')],
    routes: [
      { id: 'antony', path: [PHILIPPI, [27.34, 37.94], [31.5, 36.9], TARSUS], from: 0.8, to: 4, ink: 'rome' },
      { id: 'queen', path: [ALEXANDRIA, [33.2, 33.3], [35.3, 35.1], [35.1, 36.5], TARSUS], from: 4.4, to: 7.6, ink: 'accent' },
    ],
    marks: [
      { id: 'philippi', at: PHILIPPI, text: 'Philippi', glyph: 'battle', from: 0.4 },
      { id: 'tarsus', at: TARSUS, text: 'Tarsus', glyph: 'city', from: 3.6 },
      { id: 'alexandria', at: ALEXANDRIA, text: 'Alexandria', glyph: 'crown', from: 4 },
    ],
    still: 6.4,
    names: 'story',
    captions: [
      say(0.6, 7, "In 42 Antony defeats Caesar's killers at Philippi. Now master of the east, he calls Cleopatra to Tarsus."),
    ],
    sources: ['Plutarch, Antony 22-25', 'Appian, Civil Wars 5.8', 'Cassius Dio 48.24'],
  }),

  stage('barge', B_DUR, {
    into: { kind: 'wipe', dur: 1 },
    set: wall(),
    camera: { ...dolly({ from: [-12.6, 3.1, 11.5], to: [-1.4, 3.1, 11.5], look: [[-12.6, 3.1, -3], [-1.4, 3.1, -3]], t1: B_DUR, fov: 36, ease: 'linear' }), keep: [8.4, 6.4] },
    cast: [
      // the water behind the hull, so the silver oars show dipping into it
      ...band('water', 1.3, -3.4, -30, 30, 1.3),
      fig({ kit: 'barge' }, aboard(0, 0, 0), { h: 8.2, pose: 'row', flat: true }),
      // the queen under the gold canopy, two boys as Cupids fanning her, her maids at the steering oar
      fig(CLEO_SEATED, aboard(-5.0, 1.8), { pose: 'sit', h: 2, flat: true }),
      fig({ kit: 'child', seed: 3 }, aboard(-3.7, 1.8), { pose: 'raise', h: 1.3, face: -1, flat: true }),
      fig({ kit: 'child', seed: 4 }, aboard(-6.4, 1.8), { pose: 'raise', h: 1.3, flat: true }),
      fig(MAID, aboard(-9.2, 2.2), { pose: 'stand', h: 2, flat: true }),
      fig({ ...MAID, seed: 25 }, aboard(1.6, 1.8), { pose: 'raise', h: 2, face: -1, flat: true }),
      // the bank of the Cydnus, and the town running along it to see
      ...band('ground', 4.4, -5, -30, 30, 0.3),
      army(PEOPLE[0], [-14, 4.4, -5.1], 9, { kind: 'run', speed: 1.6, dir: [1, 0, 0], shape: 'line', gap: [1.5, 0], variants: PEOPLE, seed: 61, jitter: 0.3 }),
      fig('tree-palm', [-11, 4.4, -5.3], { h: 4.2, flat: true }),
      fig('tree-palm', [6, 4.4, -5.3], { h: 4.6, face: -1, flat: true }),
      fig({ kit: 'temple-greek' }, [14, 4.4, -6], { h: 4.4, flat: true }),
    ],
    // the incense on the deck, its smoke drifting to the banks
    fx: [fx('smoke', aboard(-7.6, 2.6, 0.1), { size: 0.6, height: 5, rise: 0.8, wind: -0.7, amount: 0.3, colour: 'ash' })],
    captions: [
      title(0.6, 3.4, 'The river Cydnus, Tarsus, 41 BCE'),
      say(1.2, 7, 'Up the river comes her barge. Plutarch describes the gilded stern, the purple sails and the silver oars.'),
      say(8.6, 7, 'Under a canopy of gold she sits dressed as Aphrodite. Boys playing Cupids wave fans over her.'),
    ],
    still: 9,
    sources: ['Plutarch, Antony 26.1-3', 'Shakespeare, Antony and Cleopatra 2.2 (from Plutarch, in North’s translation)'],
  }),

  stage('tribunal', 9.2, {
    into: { kind: 'cut' },
    set: wall(),
    camera: { ...pushIn({ pos: [1.6, 2.2, 9], look: [1.8, 2.2, -2], t1: 9.2, by: 0.3, fov: 34 }), keep: [5.2, 3.6] },
    cast: [
      ...band('blocks', 0.3, -2, -20, 20, 0.3),
      // the market place, empty, but for the last of the town running off to the river
      fig({ kit: 'tribunal', v: { kind: 'stone' } }, [2.4, 0.3, -2.2], { flat: true }),
      // set back under his hips, so its seat ends at his knees rather than standing out before them
      fig('curule-chair', [2.62, 1.7, -2.15], { flat: true }),
      fig(ANTONY, [2.4, 1.7, -2.1], { pose: 'sit', face: -1, flat: true }),
      // the last of them run past him while the line is read, then he sits alone a beat
      army(PEOPLE[3], [8.5, 0.3, -2], 3, { kind: 'run', speed: 2.6, dir: [-1, 0, 0], face: -1, shape: 'line', gap: [1.8, 0], variants: PEOPLE.slice(2, 5), seed: 64, to: 6.2 }),
      fig('tree-palm', [-4.6, 0.3, -2.6], { h: 4.6, flat: true }),
      fig({ kit: 'temple-greek' }, [-10, 0, -40], { h: 16 }),
      fig({ kit: 'theatre-greek' }, [26, 0, -70], { h: 18, face: -1 }),
      ...band('sky', 5.6, -2, -20, 20, 0.4),
    ],
    captions: [
      say(1.2, 6.5, 'The whole town of Tarsus runs to the river. Antony sits alone on his tribunal.'),
    ],
    still: 7,
    sources: ['Plutarch, Antony 26.2-3'],
  }),

  stage('pearl', 15.6, {
    set: wall(),
    // from the three of them in to the cup, close enough to see the pearl go
    camera: {
      keys: [
        k(0, { pos: [0.2, 1.8, 10], look: [0.2, 1.6, -2], fov: 36 }),
        k(5.4, { pos: [0.2, 1.12, -1.0], look: [0.2, 1.1, -2], fov: 30 }, 'inOut'),
        k(8.4, { pos: [0.2, 1.12, -1.1], look: [0.2, 1.1, -2], fov: 30 }, 'linear'),
        // back out to the judge, his hand on the other pearl
        k(15.6, { pos: [0.3, 2.5, 7.4], look: [0.3, 2.5, -2.6], fov: 36 }, 'inOut'),
      ],
    },
    cast: [
      ...band('blocks', 0.3, -2.4, -20, 20, 0.3),
      fig(ANTONY, [-1.7, 0.3, -2.2], { pose: keys([0, 'point'], [DROP, 'stand']), h: 2.5, flat: true }),
      fig(CLEO_SEATED, [2.1, 0.3, -2.2], { pose: 'sit', face: -1, flat: true }),
      // Plancus, the judge of the bet, behind them
      fig(PLANCUS, [-1.2, 0.3, -3.6], { pose: keys([0, 'stand'], [DROP + 3.4, 'point']), flat: true }),
      fig({ kit: 'cleopatra-stand' }, [CUP_AT[0], 0, CUP_AT[2]], { flat: true }),
      fig({ kit: 'cleopatra-cup' }, [CUP_AT[0], 1.0, CUP_AT[2] + 0.02], { pose: keys([0, 'still'], [DROP, 'drop'], [DROP + 1.2, 'gone']), flat: true }),
      ...band('blocks', 3.4, -3.4, -20, 20, 0.3),
      ...row(SERVANTS, -3.6, 2, 3.4, -3.4, { pose: 'raise', h: 2 }),
      ...band('sky', 6.2, -3.4, -20, 20, 0.4),
    ],
    captions: [
      say(0.8, 7, 'Pliny says she wins a bet with Antony by dropping a pearl from her ear into vinegar and drinking it.'),
      say(8.2, 7, 'Plancus, the judge, saves the other pearl. Its two halves become earrings for the Venus in the Pantheon.'),
    ],
    still: 6.4,
    sources: ['Pliny the Elder, Natural History 9.119-121', 'Macrobius, Saturnalia 3.17.14-18'],
  }),

  globe('donations', 14.6, {
    into: { kind: 'fade', dur: 1.2 },
    year: -34,
    roman: 'donations-34bce',
    shots: [k(0, { at: [31, 31.6], d: 0.4 }), k(6.6, { at: [38.5, 34.5], d: 0.92 }, 'inOut'), k(14.6, { at: [38, 34], d: 0.95 }, 'inOut')],
    // who gets what, named as each land lights (Plutarch, Antony 54.4; Dio 49.41 for Selene)
    marks: [
      { id: 'alexandria', at: ALEXANDRIA, text: 'Alexandria', glyph: 'crown', from: 0.4 },
      // anchored west and on different lines, so a phone's narrower globe keeps all three whole
      { id: 'ptolemy', at: [36.9, 34.3], text: 'Ptolemy Philadelphus', glyph: 'crown', from: 9.4 },
      { id: 'selene', at: [21.8, 31.9], text: 'Cleopatra Selene', glyph: 'crown', from: 9.8 },
      { id: 'helios', at: [42.8, 39.7], text: 'Alexander Helios', glyph: 'crown', from: 10.4 },
    ],
    lit: [
      { target: { region: 'aegyptus' }, from: 7.4, ink: 'rival' },
      { target: { region: 'cyprus' }, from: 7.4, ink: 'rival' },
      { target: { region: 'syria' }, from: 9.4, ink: 'rival', pulse: true },
      { target: { region: 'cilicia' }, from: 9.4, ink: 'rival', pulse: true },
      { target: { region: 'cyrenaica' }, from: 9.8, ink: 'rival', pulse: true },
      { target: { region: 'armenia' }, from: 10.4, ink: 'rival', pulse: true },
      { target: { region: 'media' }, from: 10.4, ink: 'rival', pulse: true },
      { target: { region: 'parthia-core' }, from: 10.6, ink: 'rival', pulse: true },
    ],
    names: 'story',
    still: 12,
    captions: [
      say(0.6, 6.4, 'In 34 Cleopatra dresses as Isis. She and Antony sit on golden thrones in Alexandria.'),
      say(7.4, 7, "They hail Caesarion as Caesar's true son. Her children receive kingdoms, even Parthia, which Rome never held."),
    ],
    sources: ['Plutarch, Antony 54.3-6', 'Cassius Dio 49.41', 'Adrian Goldsworthy, Antony and Cleopatra (2010)'],
  }),
];
