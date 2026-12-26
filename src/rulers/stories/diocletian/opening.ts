import { army, fig, k, quote, say, stage, title, view } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { draft, sheet, site } from './look';

/**
 * the hook: an old man in his garden by the sea, his cabbages drawn up as solemnly as a temple,
 * one of them struck out with the compass at the size of a column (the scale is the joke); then a
 * young soldier of no family at an inn in Gaul, and the Druid woman's prophecy as the Historia
 * Augusta tells it, a book few trust, with the boar inked behind her as she speaks.
 */

export const OPENING: readonly Scene[] = [
  stage('garden', 13.4, {
    chapter: 'A soldier from Dalmatia',
    set: site({ ground: { kind: 'grass' }, far: [{ kind: 'sea', z: -260, seed: 3 }] }),
    // in close on the compass-drawn cabbage, then back to the old man in his rows and the palace
    camera: {
      keys: [k(0, view([3.3, 1.5, 1.2], [3.1, 1.4, -6], 40)), k(13.4, view([1.4, 2.3, 4.8], [1.4, 1.8, -8], 40), 'inOut')],
      keep: [7.6, 5.6],
    },
    cast: [
      // the same two trees frame the garden when he comes back to it
      fig('tree-cypress', [-10, 0, -20], { h: 9 }),
      fig('tree-cypress', [14, 0, -22], { h: 10, face: -1 }),
      // the rows, each cabbage as tall as a child: drawn as he would have them seen
      army({ kit: 'cabbage', seed: 2 }, [-3.4, 0, -9], 10, { kind: 'stand', rows: 2, gap: [1.9, 2.4], h: 1.1, jitter: 0.15, seed: 5 }),
      army({ kit: 'cabbage', seed: 4 }, [-5.2, 0, -4.2], 4, { kind: 'stand', shape: 'line', gap: [2.1, 1], h: 1.25, jitter: 0.2, seed: 7 }),
      // the old man himself, hoeing between the rows
      fig({ kit: 'worker', seed: 46 }, [0.4, 0, -5.2], { face: 1, pose: 'work' }),
    ],
    fx: [
      // the prize, struck out with the compass round its heart, bigger than the man who grew it
      draft('cabbage', [3.2, 0, -6], { h: 2.6, mode: 'radial', cx: 0.5, cy: 0.42, start: 0, dur: 4.6, from: 0.2, ghost: 0.12 }),
      // and measured, as a column would be
      draft('diocletian-measure', [5.3, 0, -6.02], { h: 2.2, mode: 'up', dur: 1.4, from: 4.6, ghost: 0 }),
      // his palace on the shore behind, rising course by course
      draft('diocletian-seafront', [0, 0, -70], { h: 13, mode: 'up', dur: 5, from: 5.4 }),
    ],
    captions: [
      title(0.6, 3.4, 'Dalmatia, after 305'),
      say(1.2, 6.6, 'Most emperors of his century die by the sword. This one walks away from the throne to grow cabbages.'),
      say(8.2, 5, "That's Diocletian. Before he plants his garden he redraws a broken empire."),
    ],
    still: 11,
    sources: ['Epitome de Caesaribus 39.5-6', 'Eutropius 9.27-28', 'Lactantius, On the Deaths of the Persecutors 19'],
  }),

  stage('druid', 19.6, {
    into: { kind: 'wipe', dur: 1.2 },
    set: sheet(),
    // low enough that their feet stay clear of the caption band, the boar still in above them;
    // a phone keeps the two of them, not the jars
    camera: { keys: [k(0, view([0, 1.45, 3.2], [0, 1.5, -6], 40)), k(19.6, view([0.3, 1.55, 2.5], [0.3, 1.6, -6], 40), 'inOut')], keep: [5.6, 5.6] },
    cast: [
      // the inn: its counter and jars, the woman who keeps it, the money on the counter between them
      fig({ kit: 'amphora', seed: 3 }, [3.4, 0, -7.2], { h: 1.1, face: -1 }),
      fig({ kit: 'amphora', seed: 5 }, [2.9, 0, -7.6], { h: 1.2 }),
      fig({ kit: 'woman', v: { veil: true }, seed: 31 }, [1.7, 0, -6.4], { face: -1, pose: [k(0, 'stand'), k(14, 'point')] }),
      fig('diocletian-counter', [0.5, 0, -5.9], { h: 1.15 }),
      fig({ kit: 'coin-pile', seed: 2 }, [-0.1, 0.76, -5.86], { h: 0.2 }),
    ],
    fx: [
      // the young soldier, drawn up from his boots as the caption says who he is
      draft('legionary', [-1.7, 0, -5.2], { h: 2.9, mode: 'up', dur: 3.4, from: 0.6, opts: 'era=late', seed: 46, ghost: 0.08 }),
      // the prophecy, inked on the sheet behind them as she says it
      draft('diocletian-boar', [0.3, 2.4, -8.5], { h: 2.2, mode: 'right', dur: 3, from: 14.6, ghost: 0 }),
    ],
    captions: [
      say(0.8, 6.4, "Born Diocles in Dalmatia about 244, he's a scribe's son, most say. Some call him a freed slave."),
      say(7.4, 6.8, "In one story a Druid innkeeper in Gaul calls him stingy. He jokes he'll be generous once he's emperor."),
      quote(14.4, 5.1, 'Don’t joke, Diocletian. You will be emperor when you have killed a boar.', 'the Druid woman in the Historia Augusta, a book few trust (Carus 14)'),
    ],
    still: 17.4,
    sources: ['Eutropius 9.19', 'Epitome de Caesaribus 39.1', 'Historia Augusta, Carus, Carinus and Numerian 14'],
  }),
];
