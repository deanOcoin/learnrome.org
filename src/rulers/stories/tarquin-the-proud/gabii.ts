import { dolly, far, fig, k, keys, say, stage } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';
import { drawing, man, outdoors, SEXTUS, TARQUIN } from './look';

/**
 * Gabii: the son inside the town that holds out, the messenger, and the king's answer in the
 * poppy bed. Livy has it from Herodotus's tale of two Greek tyrants and a field of wheat; the
 * questions say so.
 */

const GARDEN_DUR = 15.4;
const Z = -4.1;
// the king walks the bed from left to right and stops at each clump to strike its tallest heads
const CLUMPS = [-6.6, -4.3, -2, 0.3, 2.6, 4.9];
const SPEED = 1.4;
const STRIKE = 0.6;

function walk(): { at: [number, Vec3][]; pose: [number, string][]; cuts: number[] } {
  let t = 0.8;
  let x = -8.6;
  const at: [number, Vec3][] = [[0, [x, 0, Z]]];
  const pose: [number, string][] = [[0, 'stand'], [t, 'walk']];
  const cuts: number[] = [];
  at.push([t, [x, 0, Z]]);
  for (const cx of CLUMPS) {
    const sx = cx - 0.95;
    t += (sx - x) / SPEED;
    x = sx;
    at.push([t, [x, 0, Z]]);
    pose.push([t, 'fight']);
    cuts.push(t + STRIKE * 0.5);
    t += STRIKE;
    at.push([t, [x, 0, Z]]);
    pose.push([t, 'walk']);
  }
  at.push([GARDEN_DUR, [x + (GARDEN_DUR - t) * SPEED, 0, Z]]);
  return { at, pose, cuts };
}
const PLAN = walk();

/** a clump of poppies at x, whole until the king's stick strikes it at `cut` */
function clump(x: number, z: number, seed: number, cut: number, h = 1.3): CastSpec[] {
  return [
    fig({ kit: 'tarquin-the-proud-poppies', seed }, [x, 0, z], { h, pose: 'sway', show: drawing(0, cut) }),
    fig({ kit: 'tarquin-the-proud-poppies', v: { cut: true }, seed }, [x, 0, z], { h, pose: 'sway', show: drawing(cut) }),
  ];
}

// the bed the king walks along, and the rows behind it, untouched
// three drawings of a clump between them, so the bed costs three sprite sheets and not twenty
const BED = CLUMPS.flatMap((x, i) => clump(x, -4.8, (i % 3) + 1, PLAN.cuts[i]));
const EDGE = [-9, 7.2, 9.4].map((x, i) => fig({ kit: 'tarquin-the-proud-poppies', seed: ((i + 1) % 3) + 1 }, [x, 0, -4.8], { h: 1.3, pose: 'sway', face: -1 }));
const BACK = [-9.5, -7, -4.5, -2, 0.5, 3, 5.5, 8, 10.5].map((x, i) => fig({ kit: 'tarquin-the-proud-poppies', seed: 4 + (i % 2) }, [x, 0, -8.5 - (i % 2) * 0.8], { h: 1.08, pose: 'sway', face: i % 3 ? 1 : -1 }));

export const GABII: readonly Scene[] = [
  // the walls of Gabii, and the king's son walking up to its gate alone
  stage('gabii', 8.4, {
    chapter: 'Poppies',
    into: { kind: 'dip' },
    set: outdoors({ preset: 'afternoon', sun: { az: -40, el: 18 } }, { far: [far('hills', -500, { seed: 4 }), far('hills', -1500, { seed: 2 })] }),
    camera: { ...dolly({ from: [-3.4, 1.5, 1.6], to: [-1.6, 1.55, 0.8], look: [[-1.2, 2.6, -16], [0.4, 2.8, -16]], t1: 8.4, fov: 40 }), keep: [10, 5] },
    cast: [
      fig({ kit: 'wall', v: { kind: 'greek' } }, [-14, 0, -22], { h: 7, flat: true }),
      // an archaic town's gate (the shared one is the empire's Porta Appia)
      fig('tarquin-the-proud-gate', [2, 0, -22.4], { h: 9, flat: true }),
      fig({ kit: 'wall', v: { kind: 'greek' }, seed: 2 }, [18, 0, -22], { h: 7, flat: true }),
      // the men of Gabii at their gate, and Sextus coming up the road
      ...[1.2, 2.2, 3.4, 4.6].map((x, i) => fig(man('noble', 70 + i), [x, 0, -14.6 + (i % 2) * 0.5], { face: -1, pose: i === 0 ? 'point' : 'stand' })),
      fig(SEXTUS, keys<Vec3>([0, [-7.4, 0, -13.6]], [6.2, [-1, 0, -13.6], 'linear'], [7.4, [-0.4, 0, -13.6], 'out']), { pose: keys<string>([0, 'walk'], [7.4, 'stand']), motion: { kind: 'walk', speed: 1.03 } }),
    ],
    captions: [say(0.8, 7, "Gabii, a Latin town, resists Rome. Tarquin's son Sextus fakes a quarrel with him and soon leads Gabii's army.")],
    sources: ['Livy 1.53.4-1.54.5', 'Dionysius of Halicarnassus 4.53-56'],
  }),

  // the garden: the messenger waits, and the king answers with his stick
  stage('poppies', GARDEN_DUR, {
    into: { kind: 'cut' },
    set: outdoors({ preset: 'afternoon', sun: { az: -30, el: 30 } }, { far: [far('hills', -600, { seed: 5 })], ground: { kind: 'grass', tint: 'green-earth' } }),
    camera: { ...dolly({ from: [-9.2, 1.5, 3.4], to: [6.2, 1.55, 3], look: [[-9, 1.08, -5], [6.4, 1.08, -5]], t1: GARDEN_DUR, fov: 36, ease: 'linear' }), keep: [6, 3.2] },
    cast: [
      fig('tree-olive', [-9, 0, -14], { h: 6 }),
      fig('tree-cypress', [8, 0, -15], { h: 9 }),
      fig({ kit: 'tree-cypress', seed: 2 }, [11, 0, -17], { h: 8 }),
      ...BACK,
      // Sextus's man follows the king round the garden, as Livy has it, waiting for an answer
      // that does not come: two paces behind (near enough to share a phone's view), stopping
      // when he stops
      fig(man('driver', 77), PLAN.at.map(([t, v], i) => k(t, [v[0] - 1.6, 0, v[2]] as Vec3, i === 0 ? undefined : 'linear')), {
        face: 1,
        pose: PLAN.pose.map(([t, v]) => k(t, v === 'fight' ? 'stand' : v)),
        motion: { kind: 'walk', speed: SPEED },
      }),
      fig({ ...TARQUIN, v: { ...TARQUIN.v, stick: true } }, PLAN.at.map(([t, v], i) => k(t, v, i === 0 ? undefined : 'linear')), {
        face: 1,
        pose: PLAN.pose.map(([t, v]) => k(t, v)),
        motion: { kind: 'walk', speed: SPEED },
      }),
      ...BED,
      ...EDGE,
    ],
    captions: [
      say(0.8, 7, 'Sextus sends a messenger for orders. Silently Tarquin lops the heads off the tallest poppies with his stick.'),
      say(8.2, 6.6, 'Sextus understands. He has the leading men of Gabii killed or exiled. Rome takes the town.'),
    ],
    sources: ['Livy 1.54.5-10', 'Dionysius of Halicarnassus 4.56-58', 'Herodotus 5.92 (Thrasybulus and Periander, with ears of wheat)'],
    still: 7.2,
  }),
];

