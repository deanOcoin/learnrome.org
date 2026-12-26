import { dolly, fig, fx, globe, k, keys, say, stage } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec3 } from '../../../stage/script';
import { ALEXANDRIA, ASCALON, band, CAESAR, CLEO_SEATED, PELUSIUM, PHARSALUS, row, wall } from './look';

/**
 * 49 to 47: thrown out by her brother's regents, back with an army, and in to Caesar in a sack
 * for bedding, in first person from inside it; the six months shut in the palace; the Nile.
 */

const LEGION: ArtRef = { kit: 'legionary', v: { era: 'republic' } };

// the hall the sack is carried through, a lamp at each column, and where it is set down
const LAMPS: readonly Vec3[] = [
  [-2.6, 0, 6],
  [2.6, 0, 3],
  [-2.6, 0, 0],
  [2.6, 0, -3],
];

// the barge on the Nile, rowing upstream to the right
const NILE_DUR = 14.6;
const boatAt = (dx: number, y: number): Vec3[] => [
  [-8 + dx, y, -3],
  [4 + dx, y, -3],
];

export const CAESAR_SCENES: readonly Scene[] = [
  globe('exile', 14.3, {
    chapter: 'Carried in to Caesar',
    year: keys([0, -49], [7, -48]),
    roman: keys([0, 'rubicon-49bce'], [7, 'pharsalus-48bce']),
    shots: [k(0, { at: [32.4, 31.6], d: 0.3 }), k(6.6, { at: [28.6, 34.8], d: 0.62 }, 'inOut'), k(14.3, { at: [30.8, 32.4], d: 0.4 }, 'inOut')],
    routes: [
      { id: 'out', path: [ALEXANDRIA, PELUSIUM, ASCALON], from: 1, to: 3.4, ink: 'accent', dashed: true },
      { id: 'back', path: [ASCALON, [33.6, 31.3], PELUSIUM], from: 3.8, to: 5.8, ink: 'accent' },
      { id: 'pompey', path: [PHARSALUS, [26.5, 39.1], [32.4, 34.7], PELUSIUM], from: 7.8, to: 10.6, ink: 'rival', dashed: true },
      { id: 'caesar', path: [PHARSALUS, [28.2, 36.4], ALEXANDRIA], from: 11, to: 13.8, ink: 'rome' },
    ],
    marks: [
      { id: 'alexandria', at: ALEXANDRIA, text: 'Alexandria', glyph: 'crown', from: 0.4 },
      { id: 'ascalon', at: ASCALON, text: 'Ascalon', glyph: 'dot', from: 3 },
      { id: 'pharsalus', at: PHARSALUS, text: 'Pharsalus', glyph: 'battle', from: 7.6 },
      { id: 'pelusium', at: PELUSIUM, text: 'Pelusium', glyph: 'death', from: 10.2 },
    ],
    lit: [{ target: { polity: 'ptolemaic' }, from: 0.6, ink: 'rival' }],
    still: 12.4,
    names: 'story',
    captions: [
      say(0.6, 7, "Driven out by her brother's regents in 49, she gathers troops in Syria to face him at Pelusium."),
      say(8, 6, "Pelusium is where Pompey lands after losing at Pharsalus. He's killed. Caesar follows."),
    ],
    sources: ['Caesar, Civil War 3.103-106', 'Appian, Civil Wars 2.84-90', 'Strabo, Geography 17.1.11', 'Plutarch, Pompey 77-80'],
  }),

  // first person, inside the sack: carried through the hall in the dark, set down, and the cord untied
  stage('sack', 21, {
    into: { kind: 'dip', dur: 1, colour: 'lamp-black' },
    set: wall({ sky: { preset: 'interior' }, ground: { kind: 'floor' }, fog: { density: 0.3 } }),
    camera: {
      keys: [
        k(0, { pos: [0, 1.45, 10], look: [0, 1.4, -10], fov: 48 }),
        k(1.6, { pos: [0.05, 1.38, 8.6], look: [0, 1.35, -10], fov: 48, roll: 1.5 }, 'inOut'),
        k(3.2, { pos: [-0.05, 1.46, 7.2], look: [0, 1.4, -10], fov: 48, roll: -1.2 }, 'inOut'),
        k(4.8, { pos: [0.05, 1.37, 5.8], look: [0, 1.35, -10], fov: 48, roll: 1.4 }, 'inOut'),
        k(6.4, { pos: [0, 1.45, 4.4], look: [0, 1.4, -10], fov: 48, roll: -1 }, 'inOut'),
        // set down on the floor in front of him
        k(8, { pos: [0, 0.45, 3.4], look: [0.2, 1.3, -6], fov: 48, roll: 4 }, 'in'),
        k(9, { pos: [0, 0.5, 3.4], look: [0.3, 1.5, -6], fov: 48, roll: 0 }, 'out'),
        // and a held beat on him, the trick done
        k(21, { pos: [0, 0.56, 3.25], look: [0.45, 2.0, -6], fov: 45 }, 'inOut'),
      ],
      rig: { kind: 'stand', amount: 1.2 },
      shake: keys([0, 0.12], [7.6, 0.12], [8.1, 0.5], [8.6, 0]),
    },
    cast: [
      // the sack's mouth, tied, then opened and spread past the edges of the view
      fig({ kit: 'cleopatra-sack' }, [0, 0, -1], {
        on: 'camera',
        pose: keys([0, 'shut'], [9.6, 'open']),
        grow: keys([0, 0.42], [9.6, 0.42], [10.4, 0.8, 'out'], [13.6, 1.55, 'inOut']),
      }),
      // Caesar, looking down at what her friend Apollodorus has brought
      fig(CAESAR, [0.5, 0, -1.4], { face: -1, pose: 'stand' }),
      fig(LEGION, [-2.4, 0, -3.4], { pose: 'stand' }),
      fig(LEGION, [3.4, 0, -3.8], { pose: 'stand', face: -1 }),
      // the hall: lamps on their stands and the pylon of the palace gate beyond
      ...LAMPS.map((p, i) => fig({ kit: 'lampstand', pose: 'burn', seed: i + 1 }, p)),
      fig('egyptian-palace', [0, 0, -40], { h: 24 }),
    ],
    fx: LAMPS.map((p) => fx('glow', [p[0], 2.15, p[2]], { size: 3.2, colour: 'fire', strength: 0.7, flicker: 0.4 })),
    captions: [
      say(0.8, 6.3, 'At dusk she slips back by small boat with one friend. She needs to reach Caesar unseen.'),
      say(7.5, 7, 'She curls up in a bedding sack. Plutarch says Apollodorus ties it shut and carries her in to Caesar.'),
      say(14.9, 4.7, 'That trick, he says, is what first wins Caesar over.'),
    ],
    still: 16,
    sources: ['Plutarch, Caesar 49.1-3', 'Cassius Dio 42.34-35'],
  }),

  globe('siege', 14, {
    into: { kind: 'fade', dur: 1 },
    year: keys([0, -48], [6.4, -47]),
    roman: 'alexandrian-war-48bce',
    shots: [k(0, { at: [30.15, 31.05], d: 0.1 }), k(14, { at: [31.2, 30.9], d: 0.2 }, 'inOut')],
    routes: [{ id: 'relief', path: [ASCALON, PELUSIUM, [31.2, 30.2], [30.6, 30.66]], from: 6.6, to: 10.4, ink: 'rome' }],
    marks: [
      { id: 'palace', at: ALEXANDRIA, text: 'The palace', glyph: 'siege', from: 0.8 },
      { id: 'nile', at: [30.6, 30.66], text: 'The Nile', glyph: 'battle', from: 10.4 },
    ],
    still: 12.4,
    names: 'story',
    captions: [
      say(0.6, 6, "Caesar backs her. For six months they're trapped together in the palace."),
      say(7, 6.8, 'Relief arrives from the east in 47. Her brother drowns in the Nile. Cleopatra is queen again.'),
    ],
    sources: ['Bellum Alexandrinum 1-33', 'Plutarch, Caesar 48-49', 'Cassius Dio 42.36-44'],
  }),

  stage('nile', NILE_DUR, {
    set: wall(),
    // the camera keeps pace with the two of them under the canopy, so a phone sees them too
    camera: { ...dolly({ from: [-12.5, 3, 11.5], to: [-1, 3, 11.5], look: [[-12.5, 3, -3], [-1, 3, -3]], t1: NILE_DUR, fov: 38, ease: 'linear' }), keep: [7.5, 5] },
    cast: [
      // the river, the barge rowing upstream with the two of them under its canopy
      // the water behind the hull, the oars dipping into it
      ...band('water', 1.2, -3.4, -24, 30, 1.2),
      fig({ kit: 'barge' }, keys(...boatAt(0, 0.15).map((p, i) => [i * NILE_DUR, p] as [number, Vec3])), { h: 6.5, pose: 'row', flat: true }),
      fig(CAESAR, keys(...boatAt(-5.0, 1.58).map((p, i) => [i * NILE_DUR, [p[0], p[1], p[2] + 0.05]] as [number, Vec3])), { pose: 'sit', h: 1.75, flat: true }),
      fig(CLEO_SEATED, keys(...boatAt(-3.3, 1.58).map((p, i) => [i * NILE_DUR, [p[0], p[1], p[2] + 0.05]] as [number, Vec3])), { pose: 'sit', h: 1.75, face: -1, flat: true }),
      // the far bank: palms, an obelisk, a temple's gate, the pyramids far off
      ...band('ground', 3.7, -5, -24, 30, 0.3),
      fig('tree-palm', [-9, 3.7, -5.2], { h: 5, flat: true }),
      fig('tree-palm', [-6.6, 3.7, -5.3], { h: 4.4, face: -1, flat: true }),
      fig('obelisk', [-1, 3.7, -5.4], { h: 5.6, flat: true }),
      fig('egyptian-palace', [4.5, 3.7, -5.6], { h: 4.6, flat: true }),
      fig('tree-palm', [9.6, 3.7, -5.2], { h: 5.2, flat: true }),
      // far off, raised so their feet sit on the far bank's line from the river (the eye is at 3)
      fig({ kit: 'pyramid', v: { casing: true } }, [-34, 14.5, -260], { h: 60 }),
      fig({ kit: 'pyramid', v: { casing: true } }, [4, 16.2, -300], { h: 48 }),
      // the soldiers on the bank, turned for home: they will go no further
      ...row([LEGION, { ...LEGION, v: { era: 'republic', carry: 'signum' } }, LEGION, LEGION], -16.2, 1.1, 3.7, -5.1, { face: -1, pose: 'stand', h: 2.6 }),
      fig('reeds', [-4, 0, -1.2], { h: 1.6, pose: 'sway', flat: true }),
      fig('reeds', [7.5, 0, -1.2], { h: 1.4, pose: 'sway', face: -1, flat: true }),
    ],
    captions: [
      say(0.8, 7, 'They sail up the Nile. Suetonius says Caesar would have gone almost to Ethiopia if his men had agreed.'),
      say(8.2, 5.9, 'In June 47 she bears Ptolemy Caesar, a boy they call Caesarion, little Caesar.'),
    ],
    still: 7.4,
    sources: ['Suetonius, Caesar 52.1', 'Appian, Civil Wars 2.90', 'Plutarch, Caesar 49.10'],
  }),
];
