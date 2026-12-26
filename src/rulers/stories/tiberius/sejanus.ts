import { army, fadeIn, fig, fx, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene } from '../../../stage/script';
import { capri, drift, ground, moon, SCREEN, SEJANUS, shadowOf, waves } from './screen';

/**
 * Sejanus: the guard gathered into one camp and its prefect's shadow growing over Rome; the old
 * man gone to his island; the letter read out in the senate, which pulls the shadow away from the
 * lamp; and back on the cliff, the fires across the water.
 */

/** the guard: Rome's soldiers, shields in a warm red, as Rome is warm on the map */
const GUARD: ArtRef = { kit: 'legionary', v: { shield: 'sienna' } };
const guards = (n: number, from: number): ArtRef[] => Array.from({ length: n }, (_, i) => ({ ...GUARD, seed: from + i }));

/** a senator who sits by Sejanus, then gets up and goes as the letter turns */
function leaving(x: number, to: number, t0: number, seed: number) {
  const face: 1 | -1 = to > x ? 1 : -1;
  return fig({ kit: 'senator', v: { seat: 'stool' }, seed }, keys([0, [x, 0, -1.05]], [t0, [x, 0, -1.05]], [t0 + 3.4, [to, 0, -1.05], 'out']), {
    pose: keys([0, 'sit'], [t0, 'walk'], [t0 + 3.4, 'stand']),
    motion: { kind: 'walk', speed: 0.48 },
    face,
  });
}

export const SEJANUS_SCENES: readonly Scene[] = [
  stage('camp', 13.6, {
    chapter: 'Sejanus',
    into: { kind: 'dip', dur: 0.9 },
    set: SCREEN,
    camera: drift([-0.8, 1.5, -2], [0.6, 1.7, -2], 13.6),
    cast: [
      // his shadow rises behind the camp, a puppet drawn close to the lamp
      shadowOf(9, { h: 285, foot: -150, z: -260, grow: keys([0, 0.75], [13.6, 1, 'inOut']), show: fadeIn(0.4, 3.5) }),
      // the guard's new camp at the edge of the city: its brick wall and gate tower
      fig({ kit: 'wall', v: { kind: 'roman' } }, [-9.6, 0, -4.2], { h: 3.4, flat: true }),
      fig({ kit: 'wall', v: { kind: 'roman' } }, [1.3, 0, -4.2], { h: 3.4, flat: true }),
      fig({ kit: 'wall', v: { kind: 'roman' } }, [12.2, 0, -4.2], { h: 3.4, flat: true }),
      // the cohorts march in and halt before him
      {
        art: GUARD,
        at: keys([0, [-11.6, 0, -1.5]], [6.4, [-5.4, 0, -1.5], 'out']),
        pose: keys([0, 'march'], [6.4, 'stand']),
        motion: { kind: 'march', speed: 1 },
        face: 1,
        crowd: { n: 7, shape: 'line', gap: [0.95, 1], variants: guards(7, 10), seed: 4 },
      },
      fig({ ...GUARD, v: { ...GUARD.v, carry: 'signum' }, seed: 30 }, keys([0, [-6.8, 0, -1.45]], [6.4, [-0.6, 0, -1.45], 'out']), { pose: keys([0, 'march'], [6.4, 'stand']), motion: { kind: 'march', speed: 1 }, face: 1 }),
      fig(SEJANUS, [1.6, 0, -1.1], { pose: 'point', face: -1 }),
      ...ground('floor', -2.6, 8),
    ],
    captions: [
      say(0.8, 6.2, "Sejanus, the guard's prefect, brings all nine cohorts together in one camp on the edge of Rome."),
      quote(7.6, 4.6, 'My partner in my labors.', 'Tiberius on Sejanus, in Tacitus (Annals 4.2)'),
    ],
    sources: ['Tacitus, Annals 4.1-3', 'Suetonius, Tiberius 37.1', 'Cassius Dio 57.19.6'],
    still: 9,
  }),

  stage('capri', 14, {
    into: { kind: 'dip', dur: 1 },
    set: SCREEN,
    camera: drift([-1.2, 1.6, -2], [0.4, 1.7, -2], 14),
    cast: [
      // across the water, far off, Rome, and over it the shadow
      // the city before the amphitheatre, the column and the dome (the skyline's republic)
      fig({ kit: 'far-city', v: { city: 'rome', era: 'republic' }, seed: 4 }, [70, -40, -330], { h: 64 }),
      shadowOf(60, { h: 330, foot: -175, z: -330 }),
      // turned this way the lighthouse would stand cut in half at the frame's edge: it is left out here
      capri([-3.6, 0, -2], 5.4, { face: 1, tower: 'none' }),
      // the boat that brings him, and its oars
      fig('boat', keys([0, [7.4, -0.2, -1.4]], [14, [2.4, -0.2, -1.4], 'out']), { pose: 'row', h: 0.8, face: -1, motion: { kind: 'row', speed: 0.6 } }),
      fig({ kit: 'rower', seed: 2 }, keys([0, [7.5, -0.05, -1.42]], [14, [2.5, -0.05, -1.42], 'out']), { pose: 'row', h: 0.62, face: -1, motion: { kind: 'row', speed: 0.6 } }),
      moon([0.8, 10.4, -30], 2.2),
      ...waves(-1.1, -0.3, 0.75, -20, 9, 5),
      ...ground('sea', -0.6, 3, -0.14, true),
    ],
    captions: [
      say(0.8, 6.4, 'Tiberius quits Rome for good in 26. From Capri he governs by letter. Sejanus speaks for him in Rome.'),
      say(7.5, 6.4, "Suetonius tells lurid tales of Capri. He's writing ninety years later, using gossip nobody can check."),
    ],
    sources: ['Tacitus, Annals 4.57-59 and 4.67', 'Suetonius, Tiberius 39-45', 'Cassius Dio 58.1-5'],
    still: 8,
  }),

  // the senate in the temple of Apollo: the letter read, the men round Sejanus getting up one by one
  stage('letter', 21, {
    chapter: 'The letter',
    into: { kind: 'dip', dur: 0.9 },
    set: SCREEN,
    camera: drift([-0.5, 1.4, -2], [0.5, 1.42, -2], 21, { keep: [7.6, 3.6] }),
    cast: [
      // the temple of Apollo where the senate sits, held back toward the lamp
      fig('temple-greek', [0.5, -24, -180], { h: 40 }),
      // the shadow sinks as the letter turns, the puppet pulled back from the lamp
      shadowOf(0.6, { h: 215, foot: -112, z: -200, grow: keys([0, 1], [6.5, 1], [16.5, 0.35, 'inOut']), show: keys([0, 1], [6.5, 1], [17, 0.25, 'in']) }),
      fig(SEJANUS, [0.2, 0, -1], { pose: 'sit', face: -1 }),
      leaving(-1.05, -2.5, 8.4, 51),
      leaving(-2.2, -3.4, 9.6, 52),
      leaving(1.4, 3.3, 9, 53),
      leaving(2.6, 4.5, 10.4, 54),
      // the new prefect's men at the door
      army(GUARD, [7.4, 0, -1.6], 3, { kind: 'walk', shape: 'column', rows: 1, gap: [1.1, 1], speed: 0.8, dir: [-1, 0, 0], face: -1, variants: guards(3, 40), seed: 6, from: 15 }),
      ...ground('floor', -2.6, 9),
      // the consul reading it out
      fig({ kit: 'scholar', seed: 7 }, [-4.7, 0, -1.2], { face: 1 }),
    ],
    captions: [
      title(0.6, 3.4, 'Rome, 18 October 31'),
      say(1.2, 6.2, 'Sejanus expects new honors in the senate. The senators hear a long letter from Capri.'),
      say(7.7, 6.6, 'The letter wanders from criticism of Sejanus to other business and back, says Dio. Men near him edge away.'),
      say(14.6, 6.3, "The last lines order his arrest. That day he's strangled and the crowd tears down his statues."),
    ],
    sources: ['Cassius Dio 58.9-11', 'Juvenal, Satires 10.56-107', 'Suetonius, Tiberius 65'],
    still: 13.5,
  }),

  // back on the cliff, through his eyes: between the loggia's columns, the fires across the water
  stage('beacon', 11.4, {
    into: { kind: 'dip', dur: 1 },
    set: SCREEN,
    // he looks straight out (a turned head would tilt the near columns and beam into a skewed frame),
    // and an upright phone widens to keep both columns: the view stays a window in the dark loggia
    camera: {
      keys: [k(0, { pos: [0, 1.45, 9.6], look: [0, 1.45, -2], fov: 36 }), k(11.4, { pos: [-0.25, 1.45, 9.3], look: [-0.25, 1.45, -2], fov: 35 }, 'inOut')],
      rig: { kind: 'stand', amount: 0.5 },
      keep: [9, 3.8],
    },
    cast: [
      // the far shore, soft in the lamp's light, and the moonlit sea between
      fig({ kit: 'far-hills', seed: 3 }, [-40, -6, -420], { h: 70 }),
      // the galley waiting far below
      fig({ kit: 'liburnian', v: { sail: false } }, [3.2, -2.75, -20], { h: 0.9, face: -1, flat: true, motion: { kind: 'float', speed: 0.14, amount: 0.02 } }),
      moon([5.5, 8.6, -30], 2.2),
      // the lip of the cliff at his feet, the loggia's columns either side of him, and its dark
      // ceiling over the beam (the ground strip turned over), which a phone's tall view shows
      ...ground('rock', 3.2, 14, 0.2),
      fig({ kit: 'tiberius-ground', v: { edge: 'floor' }, seed: 15 }, [-0.1, 3.14, 3.62], { flat: true, turn: 180 }),
      fig('tiberius-column', [-2.45, -0.1, 3.6], { h: 3.3, flat: true }),
      fig('tiberius-column', [2.2, -0.1, 3.6], { h: 3.3, flat: true, face: -1 }),
    ],
    fx: [
      fx('fire', [-9, -1.4, -120], { size: 2.6, width: 1.8, embers: 0.3, glow: 1 }, { from: 0.8 }),
      fx('fire', [-24, -1.4, -125], { size: 2.6, width: 1.8, embers: 0.3, glow: 1 }, { from: 2.6 }),
      fx('fire', [-37, -1.4, -130], { size: 2.8, width: 2, embers: 0.3, glow: 0.9 }, { from: 4.4 }),
      // a little light reaches the water below each signal
      fx('glow', [-9, -4, -119], { size: 3.6, colour: 'fire', strength: 0.36, flicker: 0.45 }, { from: 0.8 }),
      fx('glow', [-24, -4, -124], { size: 3.6, colour: 'fire', strength: 0.36, flicker: 0.45 }, { from: 2.6 }),
      fx('glow', [-37, -4, -129], { size: 3.6, colour: 'fire', strength: 0.36, flicker: 0.45 }, { from: 4.4 }),
    ],
    captions: [
      say(0.6, 4.7, 'Across the water the signals Tiberius ordered flare up, one for each deed.'),
      say(5.5, 5.8, "They execute Sejanus's young children too. Then they begin hunting down his friends."),
    ],
    sources: ['Suetonius, Tiberius 61 and 65', 'Tacitus, Annals 5.9 and 6.2-4', 'Cassius Dio 58.11-12'],
    still: 7,
  }),
];
