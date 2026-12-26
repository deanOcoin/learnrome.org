import { army, crowd, fig, fx, k, keys, pushIn, quote, say, stage, view } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { CINEAS, ELEPHANT, FABRICIUS, PYRRHUS_BARE, room } from './look';

/**
 * between the battles: the peace Cineas brings to Rome and the old blind man who turns it away
 * (Plutarch, Pyrrhus 18-19; Appian, Samnite History 10), then Fabricius in the king's tent, offered
 * gold one day and an elephant the next (Plutarch, Pyrrhus 20).
 */

// the curtain behind Fabricius parts, and the elephant's trunk goes up over his head
const PART = 10.2;

export const FABRICIUS_SCENES: readonly Scene[] = [
  stage('senate', 12.8, {
    chapter: 'Rome says no',
    into: { kind: 'turn', dur: 1.2 },
    still: 10.5,
    set: room(),
    // on Cineas and the benches while the senate wavers, then along to the door as the old man is
    // carried in, and held there while he speaks
    camera: {
      keys: [k(0, view([1.7, 1, 1.2], [1.6, 1.3, -4.6], 38)), k(6.4, view([-1.05, 1, 1.1], [-1.2, 1.3, -4.6], 38), 'inOut'), k(12.8, view([-0.7, 1, 1], [-0.8, 1.3, -4.6], 38), 'inOut')],
      keep: [6, 3],
    },
    cast: [
      // the senators on their benches, the envoy standing before them
      army('senator', [3.5, 0, -5.4], 8, { kind: 'stand', pose: 'sit', rows: 2, gap: [1.05, 1.1], face: -1, seed: 41, variants: [{ kit: 'senator', seed: 1 }, { kit: 'senator', v: { age: 'old' }, seed: 2 }, { kit: 'senator', seed: 3 }] }),
      // the envoy making his case to the benches, his hand out to them
      fig(CINEAS, [0.7, 0, -4], { pose: keys([0, 'point'], [5.6, 'stand']), face: 1 }),
      // old Appius Claudius, blind, carried in on a litter by his sons, set down, and standing up
      // out of it to speak
      // the litter and its bearers keep one pace, so the sons end at the poles' ends where they
      // stand when it is set down (a line is centred on its anchor: -9.43 + 0.94 x 6.2 = -3.6)
      fig('claudius-litter', keys<Vec3>([0, [-9.4, 1.05, -4.9]], [6.2, [-3.6, 1.05, -4.9], 'linear'], [7.2, [-3.6, 0.55, -4.9], 'inOut']), { pose: keys([0, 'sway'], [6.2, 'still']), h: 1.6 }),
      army({ kit: 'citizen', seed: 4 }, [-9.43, 0, -4.4], 2, { kind: 'walk', shape: 'line', gap: [2.4, 0], speed: 0.94, dir: [1, 0, 0], jitter: 0, seed: 42, show: keys([0, 1], [6.2, 0, 'hold']) }),
      fig({ kit: 'citizen', seed: 4 }, [-4.8, 0, -4.4], { show: keys([0, 0], [6.2, 1, 'hold']) }),
      fig({ kit: 'citizen', seed: 5 }, [-2.4, 0, -4.4], { show: keys([0, 0], [6.2, 1, 'hold']), face: -1 }),
      fig({ kit: 'senator', v: { age: 'old' }, seed: 9 }, [-1.5, 0, -4.1], { pose: keys([0, 'stand'], [9.6, 'point']), from: 7.6, show: [k(7.6, 0), k(8.4, 1)] }),
    ],
    captions: [
      say(0.8, 5.4, 'Pyrrhus sends Cineas to offer peace. In Rome the senate wavers.'),
      say(6.6, 6.2, 'Old, blind Appius Claudius has himself carried in. No peace, he says, while an enemy stands in Italy.'),
    ],
    sources: ['Plutarch, Pyrrhus 18-19', 'Appian, Samnite History 10', 'Cicero, On Old Age 16'],
  }),

  stage('fabricius', 18.4, {
    into: { kind: 'turn', dur: 1.2 },
    still: 12,
    set: room(),
    // a small start when the beast trumpets: the camera's, not his
    camera: {
      ...pushIn({ pos: [0.7, 0.9, -0.4], look: [0.7, 1.4, -8], t1: 18.4, by: 0.08, fov: 40 }),
      keep: [6, 4],
      shake: keys<number>([0, 0], [PART + 0.4, 0], [PART + 0.7, 0.3], [PART + 1.8, 0, 'out']),
    },
    cast: [
      // the largest of his elephants, in its war gear, waits behind the hanging, right behind
      // where the Roman will stand
      fig(ELEPHANT, [-1.9, 0, -10.2], { pose: keys([0, 'stand'], [PART + 0.4, 'trumpet']) }),
      // the two leaves of the hanging, drawn apart at a sign
      fig('pyrrhus-curtain', keys<Vec3>([0, [-3.3, 0, -9.1]], [PART, [-3.3, 0, -9.1]], [PART + 1.4, [-8.6, 0, -9.1], 'out']), { pose: 'sway' }),
      fig('pyrrhus-curtain', keys<Vec3>([0, [-0.2, 0, -9]], [PART, [-0.2, 0, -9]], [PART + 1.6, [7.8, 0, -9], 'out']), { pose: 'sway', face: -1 }),
      // the gold he will not take, gone by the next day
      fig({ kit: 'chest', v: { open: true } }, [1.4, 0, -6.6], { show: [k(0, 1), k(6.4, 1), k(7.4, 0)] }),
      fig('coin-pile', [0.95, 0, -6.2], { show: [k(0, 1), k(6.4, 1), k(7.4, 0)] }),
      // Fabricius, unmoved, right under where the trunk comes up; the king, watching his face
      fig(FABRICIUS, [-0.15, 0, -7.6], { face: 1 }),
      fig(PYRRHUS_BARE, [2.6, 0, -7.4], { face: -1, pose: keys([0, 'point'], [5, 'stand']) }),
      fig({ kit: 'lampstand', pose: 'burn', seed: 4 }, [4.4, 0, -8.6]),
      crowd({ kit: 'hoplite', seed: 3 }, [6.4, 0, -9.8], 2, { spread: 1.2 }),
    ],
    fx: [fx('glow', [4.4, 2.15, -8.6], { size: 3, colour: 'fire', strength: 0.4, flicker: 0.3 })],
    captions: [
      say(0.8, 6, 'Gaius Fabricius comes to buy the prisoners back. Pyrrhus offers him gold. Fabricius turns it down.'),
      say(7.2, 6.6, 'Next day an elephant waits behind a curtain. One signal and it trumpets, trunk raised over his head.'),
      quote(14.2, 4.2, 'Your gold did not move me yesterday, nor does your beast today.', 'Fabricius, smiling, in Plutarch (Pyrrhus 20)'),
    ],
    sources: ['Plutarch, Pyrrhus 20', 'Dionysius of Halicarnassus 19.13-18', 'Eutropius 2.12'],
  }),
];
