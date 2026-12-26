import { army, fig, fx, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { CastSpec, Key, Scene, Vec3 } from '../../../stage/script';
import { carve, tablet } from './look';

/**
 * 390 in Constantinople: the obelisk raised by capstans, as the lower relief of its base shows it,
 * with the base's own verse cut over the picture; then the laws of 391 and 392 that close the
 * temples and forbid every offering, the altar's fire going out.
 */

/* ------------------------------------------------------------------ the raising */

const Z = -14;
// the base stands right of the middle: the capstans need the room at the left
const BX = 4;
const FOOT: Vec3 = [BX, 1.8, Z - 0.05];
// carved shorter than the stone's twenty metres, as the base's own relief carves it
const LEN = 15;
const T0 = 1.6;
const T1 = 12.4;
// how far it leans at the start, degrees, and which way a cast's turn tips it (toward +x here)
const LEAN = 62;
const TIP = -1;

/** the lean at scene time t: eased from LEAN to upright between T0 and T1 */
function lean(t: number): number {
  const u = Math.min(1, Math.max(0, (t - T0) / (T1 - T0)));
  const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  return LEAN * (1 - e);
}

/** where the ropes take hold, a share of the way up the shaft, at scene time t */
function grip(t: number, share = 0.72): readonly [number, number] {
  const a = (lean(t) * Math.PI) / 180;
  return [FOOT[0] + Math.sin(a) * LEN * share, FOOT[1] + Math.cos(a) * LEN * share];
}

/** a rope from a capstan's drum to the stone, its slant and length kept on the stone as it rises */
function rope(from: readonly [number, number], z: number, longest: number): CastSpec {
  const turn: Key<number>[] = [];
  const grow: Key<number>[] = [];
  for (let t = 0; t <= 15.6 + 1e-6; t += 0.4) {
    const [gx, gy] = grip(t);
    const dx = gx - from[0];
    const dy = gy - from[1];
    const ang = (Math.atan2(dx, dy) * 180) / Math.PI;
    turn.push(k(Math.round(t * 10) / 10, TIP * ang, t === 0 ? undefined : 'linear'));
    grow.push(k(Math.round(t * 10) / 10, Math.hypot(dx, dy) / longest, t === 0 ? undefined : 'linear'));
  }
  return fig('theodosius-i-rope', [from[0], from[1], z], { h: longest, turn, grow, flat: true });
}

// the capstans and their crews carved big beside the stone, as the base's relief carves them: at
// life size, twenty metres off, they were specks under the obelisk
const CAP = 1.6;
const CREW_H = 3.2;

/** a capstan and the two men at its bars, walking it round, then resting */
function capstan(x: number, z: number, seed: number): CastSpec[] {
  const pose = keys<string>([0, 'stand'], [T0, 'walk'], [T1, 'stand']);
  return [
    fig('theodosius-i-capstan', [x, 0, z], { h: 2.4 * CAP, pose: keys<string>([0, 'still'], [T0, 'turn'], [T1, 'still']), flat: true }),
    fig({ kit: 'worker', v: { tool: 'none' }, seed }, [x - 2.2, 0, z + 0.3], { h: CREW_H, pose, flat: true }),
    fig({ kit: 'worker', v: { tool: 'none' }, seed: seed + 1 }, [x + 1.7, 0, z + 0.35], { h: CREW_H, pose, flat: true }),
  ];
}

const CAPSTANS: readonly (readonly [number, number])[] = [
  [-4.4, Z + 1.2],
  [-11.2, Z + 0.6],
];
// where the rope leaves the drum, off the capstan's right side (its drawing, scaled)
const ROPE_OFF: readonly [number, number] = [1.8 * CAP, 1.64 * CAP];

/* ------------------------------------------------------------------ the altar */

export const OBELISK: readonly Scene[] = [
  stage('raising', 15.6, {
    chapter: 'Raised in thirty days',
    // after the verse is cut to its last letter (8 + 5.6 s), so the still never ends on half a word
    still: 14,
    set: tablet(),
    camera: { keys: [k(0, { pos: [0.4, 6.8, 23.5], look: [0.6, 6.9, Z], fov: 40 }), k(15.6, { pos: [0.8, 6.6, 21.5], look: [0.8, 6.8, Z], fov: 40 }, 'inOut')], keep: [17, 19] },
    cast: [
      fig('circus', [0, 0, -70], { h: 14 }),
      fig('theodosius-i-cornice', [BX, 0, Z], { flat: true }),
      fig('theodosius-i-obelisk', FOOT, { h: LEN, turn: keys<number>([0, TIP * LEAN], [T0, TIP * LEAN], [T1, 0, 'inOut']), flat: true }),
      ...CAPSTANS.flatMap(([x, z], i) => [...capstan(x, z, 161 + i * 2), rope([x + ROPE_OFF[0], ROPE_OFF[1]], z - 0.02, 26)]),
      // the people watching it go up, at the crews' scale and turned to it, who cheer once it stands
      // (the kit's face-on crowd is drawn too plainly to read at this distance)
      {
        ...army('citizen', [13.2, 0, Z + 1.6], 6, {
          kind: 'stand',
          shape: 'line',
          h: 3,
          gap: [1.25, 0],
          pose: 'stand',
          face: -1,
          seed: 171,
          variants: [1, 2, 3, 4, 5].map((i) => ({ kit: 'citizen', v: { woman: i % 3 === 0 }, seed: 171 + i })),
        }),
        pose: keys<string>([0, 'stand'], [T1 + 0.3, 'cheer']),
      },
    ],
    fx: [carve('OMNIA THEODOSIO CEDVNT|SVBOLIQVE PERENNI|TER DENIS SIC VICTVS EGO|DOMITVSQVE DIEBVS', { from: 8, time: 5.6, x: 0.3, y: 0.22, width: 0.4, size: 0.034 })],
    captions: [
      title(0.6, 3.4, 'Constantinople, 390'),
      say(1.0, 7, 'His prefect sets up an obelisk in the Hippodrome. Thutmose III raised it in Egypt over 1,800 years earlier.'),
      quote(8.1, 7, 'All things yield to Theodosius and his line for ever. Tamed in thirty days, I was raised to the sky.', 'the obelisk, in the verse on its base; the Greek on the other face says thirty-two days'),
    ],
    sources: ['The Latin and Greek verses on the obelisk base, Istanbul', 'Gerda Bruns, Der Obelisk und seine Basis auf dem Hippodrom zu Konstantinopel (1935)'],
  }),

  stage('temples', 10.6, {
    chapter: 'The old gods',
    still: 6.4,
    set: tablet(),
    camera: { keys: [k(0, { pos: [0.8, 1.9, 3.4], look: [-0.2, 3.1, -14], fov: 40 }), k(10.6, { pos: [0.3, 1.9, 2.4], look: [-0.4, 3.2, -14], fov: 39 }, 'inOut')], keep: [6.4, 6] },
    cast: [
      // its doors shut and barred (the kit's temple stands open, its dark porch cut deep and stained red)
      fig('theodosius-i-temple', [0, 0, -24], { h: 9.8 }),
      // the altar before the steps, its fire going out: set back toward the temple, where it stands
      // clear above the captions (nearer, half of it sat under them)
      fig('altar', [-1.1, 0, -11.5], { pose: keys<string>([0, 'burn'], [4.2, 'still']) }),
      // the priest at it, who turns and walks away once the fire is out. close at its side, where an
      // upright phone still has him while the fire burns
      fig({ kit: 'priest', seed: 181 }, [-2.1, 0, -11.3], { pose: 'stand', face: 1, show: keys([0, 1], [5, 0, 'hold']) }),
      fig({ kit: 'priest', seed: 181 }, keys<Vec3>([5, [-2.1, 0, -11.3]], [10.6, [-6.6, 0, -10.9], 'inOut']), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: 0.8 }, show: keys([0, 0], [5, 1, 'hold']) }),
      // the law posted up on a board, and people reading it
      fig({ kit: 'inscription', v: { kind: 'board', lines: 8, heading: true } }, [3.2, 0, -9.4], { h: 2.3 }),
      fig({ kit: 'citizen', seed: 182 }, [1.9, 0, -8.8], { face: 1 }),
      fig({ kit: 'citizen', v: { woman: true }, seed: 183 }, [4.6, 0, -8.9], { face: -1 }),
    ],
    fx: [
      fx('smoke', [-1.1, 1.6, -11.5], { size: 0.5, rise: 0.8, wind: 0.3, amount: 0.5, height: 7 }, { to: 5.6 }),
      // the law of 391 cut over the picture: no one shall stain himself with sacrifice, no one kill an innocent victim
      carve('NEMO SE HOSTIIS POLLVAT|NEMO INSONTEM VICTIMAM CAEDAT', { from: 1, time: 5 }),
    ],
    captions: [say(0.8, 7, 'His laws of 391 and 392 close the temples. All offerings are forbidden, even incense for the household gods.')],
    sources: ['Theodosian Code 16.10.10-12', 'Alan Cameron, The Last Pagans of Rome (2011)'],
  }),
];
