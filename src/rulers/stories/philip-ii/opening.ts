import { army, fig, k, keys, pushIn, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { APOLLO, BOY, EPAMINONDAS, FIELD, JOLT, land, strike, STRUCK, THEBAN } from './look';

/**
 * the hook: his gold stater struck, both faces, Apollo and then the racing chariot over the word
 * *Philippou*; then the boy at Thebes, a hostage in the city with the best army in Greece,
 * watching it drill.
 */

// the die strikes at 0.9 s, and again for the other face. no flash of light here: the coin's
// relief is read from brightness, so a flash would only flatten the face it strikes
const OBVERSE = strike(0.9);
const TURN = 5.6;

// the Thebans file past behind their general, left to right, as the boy watches from the near side
const FILE_Z = -8;

export const OPENING: readonly Scene[] = [
  stage('stater', 13, {
    chapter: 'Of Philip',
    set: FIELD,
    camera: {
      keys: [k(0, { pos: [0, 0.9, 13], look: [0, 1.09, 0], fov: 32 }), k(13, { pos: [0, 0.95, 12.2], look: [0, 1.14, 0], fov: 32 }, 'inOut')],
      shake: [...OBVERSE.shake.slice(0, -1), k(TURN - 0.05, 0), k(TURN + 0.06, 0.6), k(TURN + 0.6, 0, 'out')],
      keep: [7.4, 7.4],
    },
    cast: [
      // the face: Apollo in his laurel, spun onto the anvil and struck at 0.9 s; at the turn it
      // spins again and is gone as the other face is struck (the pose's turns run at the
      // flicker's pace; its amount is nought, so it only sets the pace)
      fig(APOLLO, [0, 1.1, 0], {
        h: 7.6,
        flat: true,
        pose: keys([0, 'spin'], [0.9, 'still'], [TURN - 0.7, 'spin']),
        motion: { kind: 'flicker', speed: 1.6, amount: 0 },
        show: [k(0, 0.85), k(0.88, 0.85), k(0.92, 1), k(TURN - 0.3, 1), k(TURN - 0.02, 0, 'in')],
      }),
      // the back: a two-horse chariot at full gallop over the word, as the die cut it (keyed in
      // place, so the gallop is the horses' legs and never carries it out of the field)
      fig({ kit: 'chariot', v: { kind: 'war' }, seed: 3 }, [k(0, [0.2, 0.3, 0]), k(13, [0.2, 0.3, 0])], { h: 2.6, pose: 'gallop', motion: { kind: 'gallop', speed: 8 }, show: [k(0, 0), k(TURN, 0), k(TURN + 0.04, 1)], flat: true }),
      fig('philip-ii-legend', [0, -0.66, 0.05], { h: 0.84, show: [k(0, 0), k(TURN, 0), k(TURN + 0.04, 1)], flat: true }),
    ],
    captions: [
      say(1.0, 5.8, 'On his gold coins, Apollo, a racing chariot and just one word, *Philippou*, “of Philip”.'),
      say(7.0, 5.8, 'Philip makes a beaten kingdom master of Greece and builds the army his son leads to India.'),
    ],
    still: 9,
    sources: ['Diodorus 16.8.6-7', 'Plutarch, Alexander 4.9', 'G. Le Rider, Le monnayage d’argent et d’or de Philippe II (1977)'],
  }),

  stage('thebes', 13.6, {
    into: STRUCK,
    // the Cadmea, Thebes' citadel, on its hill behind the drill ground. the ground stays in: with
    // it left out the hill's foot was a hard shelf across the coin, and with the boy a step back it
    // no longer swallows his feet
    set: land({ far: [{ kind: 'city', z: -200, h: 46, v: { city: 'generic' }, seed: 5 }, { kind: 'hills', z: -1400, h: 160, seed: 3 }] }),
    // the drill ground as a die would cut it: the files going by behind their general, and near
    // us the boy watching, the one face turned to them
    camera: { ...pushIn({ pos: [0.2, 1.3, 3.6], look: [-0.4, 1.48, -8], t1: 13.6, by: 0.08, fov: 40 }), shake: JOLT, keep: [8, 8] },
    cast: [
      // the Thebans, file behind file, crossing the field at the step
      army(THEBAN, [-6.2, 0, FILE_Z], 15, {
        kind: 'march',
        rows: 3,
        gap: [1.2, 1.25],
        speed: 0.3,
        seed: 21,
        variants: [THEBAN, { kit: 'hoplite', v: { device: 'none' }, seed: 8 }, { kit: 'hoplite', v: { device: 'none' }, seed: 11 }],
      }),
      // Epaminondas, calling the step, the files coming toward him
      fig(EPAMINONDAS, [1.7, 0, FILE_Z + 1.4], { face: -1, pose: keys([0, 'stand'], [2.2, 'point'], [9, 'stand']) }),
      // the hostage, near, watching (a step further back than he was: on a phone his feet ran
      // into the coin's rim)
      fig(BOY, [0.5, 0, -4.2], { h: 1.75, face: -1 }),
    ],
    captions: [
      title(0.6, 3.4, 'Thebes, about 368 BCE'),
      say(1.0, 6.2, "At about fifteen Philip, youngest brother of Macedon's king, is sent as a hostage to Thebes."),
      // Gorgidas raised the Sacred Band and Pelopidas led it (Plutarch, Pelopidas 18-19), so both generals
      say(7.3, 6.2, "Here Epaminondas and Pelopidas command Greece's finest army and its Sacred Band of three hundred."),
    ],
    still: 9,
    sources: ['Plutarch, Pelopidas 18-19 and 26', 'Diodorus 15.67.4 and 16.2.2-3', 'Justin 7.5.2-3'],
  }),
];
