import { dolly, fig, fx, k, keys, pushIn, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { arrive, file, garlands, NUMA, NUMA_VEILED, panel, some } from './altar';

/**
 * the opening: the procession at the altar, every figure in it something Numa is said to have
 * founded; then Cures, and the Sabine who doesn't want the throne; then the augur on the citadel.
 */

export const SABINE: readonly Scene[] = [
  // the hook: the camera walks beside the procession to the altar where the king sacrifices
  stage('altar', 14.8, {
    chapter: 'A Sabine for king',
    into: { kind: 'fade', dur: 1.2 },
    set: panel(),
    camera: { ...dolly({ from: [-3.6, 1.55, 7.6], to: [3.3, 1.65, 7.1], look: [[-3.3, 1.7, -1.6], [4.3, 1.8, -1.6]], t1: 14.8, fov: 36 }), keep: [7.2, 4.4] },
    cast: [
      ...garlands(-16, 5, 3.15, -6.5),
      ...file([...some('numa-salius', 3, 1), ...some('numa-flamen', 2, 4), ...some('vestal', 3, 1), { kit: 'priest', v: { staff: true }, seed: 2 }, ...some('numa-flamen', 1, 9)], {
        x0: -0.6,
        z: -1.5,
        gap: 1.3,
        speed: 0.36,
      }),
      fig('altar', [5.6, 0, -1.3], { pose: 'burn', h: 1.35 }),
      fig(NUMA_VEILED, [6.75, 0, -1.45], { face: -1, pose: 'point' }),
      fig({ kit: 'child', seed: 4 }, [7.85, 0, -1.9], { face: -1 }),
      fig({ kit: 'priest', seed: 6 }, [8.9, 0, -2.2], { face: -1 }),
    ],
    fx: [fx('smoke', [5.6, 1.4, -1.3], { size: 0.45, height: 9, amount: 0.32, wind: 0.25, rise: 0.6 })],
    captions: [
      title(0.6, 3.4, 'Rome, 715 BCE, by tradition'),
      say(1.2, 6.3, "After Romulus the fighter, Rome's legends give it a king who never goes to war."),
      say(7.9, 6.6, 'They credit him with its priests, rites and calendar, the whole rulebook for dealing with the gods.'),
    ],
    sources: ['Livy 1.19-21', 'Plutarch, Numa 8', "Augustus's Altar of Peace (Ara Pacis), 13-9 BCE, its friezes"],
    still: 12,
  }),

  // Cures: the envoys come up from Rome to a man who would rather stay where he is
  stage('chosen', 14.6, {
    set: panel({ far: [{ kind: 'hills', z: -240, h: 20, seed: 2 }] }),
    camera: { ...dolly({ from: [-3.2, 1.6, 7.2], to: [0.2, 1.65, 6.8], look: [[-2.8, 1.6, -2], [0.5, 1.7, -2]], t1: 14.6, fov: 34 }), keep: [5.8, 4.2] },
    cast: [
      fig('house-greek', [7.4, 0, -10], { h: 4.2 }),
      // birds crossing the Sabine sky, as they cross it in any augur's watch
      fig('birds', [k(0, [-9, 5.6, -14]), k(14.6, [5, 6.4, -14], 'linear')], { pose: 'fly', h: 1.6 }),
      // behind the house, its top over the roof (further right it showed as a sliver at the frame's edge)
      fig('tree-cypress', [6.2, 0, -12.5], { h: 7 }),
      fig('tree-cypress', [-11, 0, -13], { h: 8.5, face: -1 }),
      // the senators who come for him, in file, and stop before him
      arrive({ kit: 'senator', seed: 3 }, [-9.6, 0, -1.7], [-2.2, 0, -1.7], 0, 7.4),
      arrive({ kit: 'senator', seed: 5, v: { age: 'old' } }, [-11, 0, -2.05], [-3.6, 0, -2.05], 0, 7.4),
      arrive({ kit: 'senator', seed: 8 }, [-12.4, 0, -1.8], [-5.0, 0, -1.8], 0, 7.4),
      arrive({ kit: 'senator', seed: 12 }, [-13.8, 0, -2.15], [-6.4, 0, -2.15], 0, 7.4),
      fig(NUMA, [1.5, 0, -1.6], { face: -1, pose: keys([0, 'stand'], [8.6, 'raise'], [12.2, 'stand']) }),
      // his father and his kinsman Marcius, who talk him round
      fig({ kit: 'senator', v: { age: 'old' }, seed: 9 }, [2.8, 0, -2.2], { face: -1 }),
      fig({ kit: 'senator', v: { age: 'old' }, seed: 14 }, [3.9, 0, -2.5], { face: -1, pose: keys([0, 'stand'], [11.6, 'point']) }),
    ],
    captions: [
      title(0.6, 3.4, 'Cures, in the Sabine hills'),
      say(1.2, 6.4, 'A year passes with no king. Then Rome sends to Cures for a Sabine known for justice and piety.'),
      say(8.0, 6.4, 'Rome needs a soldier, he answers, Plutarch says. His kinsmen say Rome may be ready for peace.'),
    ],
    sources: ['Livy 1.17-18', 'Plutarch, Numa 3 and 5-6', 'Dionysius of Halicarnassus 2.58'],
    still: 9.4,
  }),

  // the inauguration on the citadel, as Livy tells it: the king on a stone, the augur's hand on his
  // head, the people waiting below, and then the birds
  stage('augury', 12.4, {
    set: panel({ far: [{ kind: 'hills', z: -260, h: 24, seed: 4 }] }),
    camera: { ...pushIn({ pos: [0.4, 1.45, 7.2], look: [0.6, 1.6, -2], t1: 12.4, by: 0.14, fov: 34 }), keep: [5.2, 4.2] },
    cast: [
      fig('rock', [-0.12, 0, -2.2], { h: 0.62 }),
      fig(NUMA, [0, 0, -2], { pose: 'sit' }),
      // the augur, veiled, with the curved staff, laying his right hand on the king's head
      fig({ kit: 'priest', v: { staff: true }, seed: 5 }, [0.5, 0, -2.3], { face: -1, pose: keys([0, 'stand'], [1.8, 'point']) }),
      fig({ kit: 'crowd-person', seed: 61 }, [-2.5, 0, -3.4]),
      fig({ kit: 'crowd-person', seed: 62 }, [-3.4, 0, -3.8], { pose: 'kneel' }),
      fig({ kit: 'crowd-person', seed: 63 }, [3.3, 0, -3.6], { face: -1 }),
      fig({ kit: 'crowd-person', seed: 64 }, [4.2, 0, -3.2], { face: -1, pose: 'kneel' }),
      // the sign
      fig('birds', [k(0, [-12, 4.3, -16]), k(6.2, [-12, 4.3, -16]), k(12.4, [9, 4.9, -16], 'linear')], { pose: 'fly', h: 1.8, show: [k(0, 0), k(6.2, 0), k(6.8, 1)] }),
    ],
    captions: [
      say(0.6, 6.6, 'Livy says an augur leads him up to the citadel, lays a hand on his head and asks Jupiter for a sign.'),
      say(7.6, 4.2, 'The sign comes, and he walks down a king.'),
    ],
    sources: ['Livy 1.18.6-10', 'Plutarch, Numa 7'],
    still: 9,
  }),
];
