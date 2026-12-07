import { fig, fx, k, keys, pushIn, quote, say, stage } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { COMPANION, JOLT, land, PHILIP, STRUCK } from './look';

/**
 * the gold: what the mines pay for, and his saying about the donkey. then one day in 356, outside
 * Potidaea, when three messengers come in turn, as Plutarch tells it.
 */

// the messengers ride in one after another and draw up before him, each as the caption names
// his news: the battle, the race, the son
const RIDERS: readonly (readonly [number, Vec3, Vec3])[] = [
  [3.6, [-14, 0, -6.2], [-1.3, 0, -6.2]],
  [5.6, [-15, 0, -7.6], [-2.9, 0, -7.6]],
  [7.6, [-16, 0, -9], [-4.3, 0, -9]],
];

export const GOLD: readonly Scene[] = [
  stage('donkey', 12.4, {
    chapter: 'Gold',
    into: STRUCK,
    set: land({ far: [{ kind: 'hills', z: -160, h: 22, seed: 12 }, { kind: 'mountains', z: -1800, h: 520, seed: 6 }] }),
    // a coin's type: the donkey alone in the field, its panniers heaped with gold, plodding on
    // toward a strong place's gate behind
    camera: { ...pushIn({ pos: [0.2, 1.2, 1.8], look: [0.4, 1.78, -6.4], t1: 12.4, by: 0.08, fov: 40 }), shake: JOLT, keep: [6.4, 6.4] },
    cast: [
      // the walls of a strong place, the gate standing open
      fig({ kit: 'wall', v: { kind: 'greek' } }, [-12.4, 0, -22.4], { h: 7, flat: true }),
      fig({ kit: 'wall', v: { kind: 'greek' } }, [17.2, 0, -22.4], { h: 7, flat: true }),
      fig('philip-ii-gate', [2.6, 0, -22], { h: 7.4, flat: true }),
      // the donkey with its panniers of gold, in the field from the first (it started outside the
      // coin and only came into it halfway through), plodding up to the open gate by the end. its
      // amble plants a hoof for 0.51 m at this size, so the walk's speed is twice the ground it
      // covers (2.9 m in 12.4 s): at that the hooves hold the ground instead of skating
      fig('philip-ii-donkey', keys([0, [-1.9, 0, -6.4]], [12.4, [1.0, 0, -6.4]]), { h: 1.9, pose: 'walk', motion: { kind: 'walk', speed: 0.47 } }),
      fig('tree-cypress', [-7.4, 0, -16], { h: 7 }),
    ],
    captions: [
      say(0.8, 6.2, 'The mines pay him over 1,000 talents a year, Diodorus says, to hire soldiers and buy friends.'),
      quote(7.2, 5.0, 'Any fortress can be stormed if a donkey laden with gold can climb up to it.', 'Philip’s saying, as Cicero and Plutarch pass it on'),
    ],
    still: 9.4,
    sources: ['Diodorus 16.8.6-7 and 16.53-54', 'Cicero, Letters to Atticus 1.16.12', 'Plutarch, Sayings of Kings and Commanders: Philip'],
  }),

  stage('news', 16.4, {
    into: STRUCK,
    // the walls of Potidaea behind the camp, on the ground (left out, their foot was a hard shelf)
    set: land({ far: [{ kind: 'walls', z: -90, h: 9, seed: 4 }, { kind: 'sea', z: -500, seed: 2 }] }),
    // a wider field than the riders alone need, so the king at the end of the line keeps inside the
    // coin on a phone (at 8 m his shoulder and feet ran into the rim)
    camera: { ...pushIn({ pos: [-0.4, 1.5, 5], look: [-0.8, 2.05, -6], t1: 16.4, by: 0.08, fov: 40 }), shake: JOLT, keep: [9.2, 9.2] },
    cast: [
      // his tent behind him, back far enough that it stays a tent and not a house over him
      fig({ kit: 'tent', v: { kind: 'command' } }, [4.2, 0, -20], { pose: 'flap' }),
      // the king at his tent: at the third he throws up his hands
      fig(PHILIP, [0.7, 0, -3.4], { face: -1, pose: keys([0, 'stand'], [12.1, 'raise']) }),
      ...RIDERS.map(([t, a, b], i) =>
        fig({ ...COMPANION, seed: 11 + i }, keys([0, a], [t, a], [t + 2.6, b, 'out']), {
          pose: keys([0, 'gallop'], [t + 2.2, 'walk'], [t + 2.7, 'stand']),
          motion: { kind: 'gallop', speed: 8 },
          show: [k(0, 0), k(t, 0), k(t + 0.3, 1)],
        }),
      ),
    ],
    fx: [fx('dust-cloud', keys<Vec3>([0, [-16, 0, -7.5]], [3.6, [-15, 0, -7.5]], [10.4, [-3, 0, -7.5]]), { width: 8, size: 1.4, amount: 0.35, drift: 1 })],
    captions: [
      say(0.8, 5.0, 'In 356, Plutarch says, three messengers reach him on one day, at Potidaea.'),
      say(6.0, 6.0, 'Parmenion has beaten the Illyrians, his horse has won at Olympia, and his son is born.'),
      quote(12.1, 4.3, 'Fortune, send me some small misfortune to set against all this!', 'Philip, as Plutarch tells it'),
    ],
    still: 12.8,
    sources: ['Plutarch, Alexander 3.8', 'Plutarch, Consolation to Apollonius 6 (Moralia 105A)', 'Diodorus 16.8.3-5'],
  }),
];
