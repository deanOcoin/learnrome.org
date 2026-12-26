import { army, aside, dolly, fig, fx, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { ELEPHANT, field, PIKEMAN, PYRRHUS_SHIELD, ROMAN, ROMAN_STANDARD } from './look';

/**
 * Asculum, 279: the second victory and the remark that named the thing (Plutarch, Pyrrhus 21).
 * the frieze runs the length of the fighting, the pikes pressing the Roman line back, and the
 * camp behind the Romans filling again as fast as it empties.
 */

export const ASCULUM_SCENES: readonly Scene[] = [
  stage('asculum', 19.8, {
    chapter: 'One more such victory',
    into: { kind: 'turn', dur: 1.2 },
    still: 11,
    set: field({ weather: { kind: 'dust', amount: 0.4 }, light: { from: 'right' } }),
    // the pot turns along the fighting, from the pikes to the Roman line and the fresh men behind it
    camera: { ...dolly({ from: [-5, 0.9, 1.4], to: [5.4, 0.9, 1.2], look: [[-5, 1.5, -8], [5.6, 1.5, -8]], t1: 19.8, fov: 40, ease: 'inOut' }), keep: [8, 5] },
    cast: [
      // the elephants behind the phalanx, their towers over the pikes
      fig(ELEPHANT, [-10.6, 0, -15], { pose: 'walk', motion: { kind: 'walk', speed: 0.25 } }),
      fig({ ...ELEPHANT, seed: 4 }, [-3.2, 0, -17], { pose: 'trumpet' }),
      // the phalanx, pikes down, pressing slowly right; the king in its front rank
      army(PIKEMAN, [-6.4, 0, -7.6], 14, { kind: 'walk', pose: 'fight', rows: 2, gap: [1.05, 1.1], speed: 0.16, dir: [1, 0, 0], seed: 51 }),
      // linear: he keeps his place in the rank, which presses on at its own steady pace
      fig(PYRRHUS_SHIELD, keys<Vec3>([0, [-1.4, 0, -6.4]], [19.8, [1.75, 0, -6.4], 'linear']), { pose: 'fight' }),
      // the Roman line giving ground, its standards up; fresh men coming up behind it
      army(ROMAN, [4.6, 0, -7.4], 12, { kind: 'stand', pose: 'fight', rows: 2, gap: [1.15, 1.1], face: -1, seed: 52, variants: [ROMAN, ROMAN, ROMAN_STANDARD] }),
      army(ROMAN, [15, 0, -10.6], 10, { kind: 'march', rows: 2, gap: [1.2, 1.2], speed: 0.5, dir: [-1, 0, 0], face: -1, seed: 53 }),
      fig({ kit: 'tent', v: { kind: 'command' } }, [21, 0, -22], { face: -1 }),
      fig('tent', [26, 0, -26], { crowd: { n: 6, shape: 'block', rows: 2, gap: [6, 6], seed: 7 } }),
    ],
    fx: [
      fx('dust-cloud', [-2, 0, -9], { width: 26, size: 3, amount: 0.45, drift: 1.5 }),
      fx('arrows', [0, 0, 0], { from: [12, 1.5, -12], to: [-4, 2, -8], n: 18, spread: 6, flight: 1.4, height: 7, every: 2.6, volleys: 3 }, { from: 2 }),
    ],
    captions: [
      title(0.5, 3.2, 'Asculum, 279 BCE'),
      say(1.1, 6.2, 'A year later the armies fight two days at Asculum. Again Pyrrhus wins with pikes and elephants.'),
      quote(7.8, 5.4, 'If we win one more battle against the Romans, we are finished.', 'Pyrrhus, to a man who congratulates him (Plutarch, Pyrrhus 21)'),
      aside(13.6, 6, "Many of his veterans lie dead. Rome's camp fills again, Plutarch says, like water from a spring."),
    ],
    sources: ['Plutarch, Pyrrhus 21', 'Dionysius of Halicarnassus 20.1-3', 'Cassius Dio 10 (Zonaras 8.5)'],
  }),
];
