import { fig, fx, globe, k, keys, pushIn, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { file, NUMA, panel } from './altar';

/**
 * the doors of Janus shut, and forty-three years in which Rome's map doesn't move while the
 * Greeks plant Croton in the south: the city Romans later tied him to through Pythagoras.
 */

const ROME: readonly [number, number] = [12.48, 41.89];
const CURES: readonly [number, number] = [12.7, 42.22];
const CROTON: readonly [number, number] = [17.13, 39.08];

export const PEACE: readonly Scene[] = [
  stage('janus', 14.4, {
    set: panel(),
    // aimed at the shrine as before, but the look point is where the people walk, so relief's ground
    // line runs under their feet and the shrine stands back on the field behind them
    camera: { ...pushIn({ pos: [0.2, 1.75, 10.4], look: [0.2, 2.05, -3.0], t1: 14.4, by: 0.22, fov: 40 }), keep: [6.2, 5.2] },
    cast: [
      fig('tree-cypress', [-9, 0, -11], { h: 10 }),
      fig('tree-cypress', [9.6, 0, -12], { h: 10.5, face: -1 }),
      // the shrine with an empty doorway; the doors themselves swing shut in depth (numa-doors)
      fig({ kit: 'numa-janus', pose: 'bare' }, [0.2, 0, -6], { h: 6.2, flat: true }),
      fig(NUMA, [-2.3, 0, -3.2], { pose: keys([0, 'stand'], [4.6, 'raise'], [7.6, 'stand']) }),
      // Rome going about its business, at peace
      ...file([{ kit: 'citizen', seed: 4 }, { kit: 'woman', seed: 2 }, { kit: 'child', seed: 3 }, { kit: 'senator', seed: 10 }, { kit: 'citizen', seed: 12 }, { kit: 'woman', seed: 7 }], {
        // the last of them is past the doorway by 4.5 s, so nobody hides the doors as they shut
        x0: 6.6,
        z: -2.8,
        gap: 1.4,
        speed: 0.42,
      }),
    ],
    // the doorway's foot is 14 of the drawing's 100 units up, its width 30 of them, its height 39.5
    fx: [fx('numa-doors', [0.2, 0.868, -5.97], { width: 1.86, height: 2.45, open: 78, time: 2.2 }, { from: 4.9 })],
    captions: [
      say(0.8, 6.6, 'He gives Janus a shrine whose doors stand open while Rome is at war, and shut when it is at peace.'),
      say(7.8, 6, 'In his forty-three years, Plutarch says, they are not seen open for a single day.'),
    ],
    sources: ['Livy 1.19.2-3', 'Plutarch, Numa 20', 'Procopius, Wars 5.25'],
    still: 9.6,
  }),

  // the map in his reign: Rome stays as it is, and the Greeks found Croton far to the south
  globe('croton', 14.4, {
    into: { kind: 'dip' },
    // 710 BCE, the year the app's own Croton appears, as its mark does
    year: keys([0, -715], [5.6, -710], [9.6, -690], [13.2, -673]),
    roman: 'numa-religion-715bce',
    shots: [k(0, { at: [12.6, 42.0], d: 0.1 }), k(6.4, { at: [14.6, 40.6], d: 0.36 }, 'inOut'), k(14.4, { at: [15.4, 40.2], d: 0.42 }, 'inOut')],
    marks: [
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 0.4 },
      { id: 'cures', at: CURES, text: 'Cures', glyph: 'dot', from: 0.8, to: 6 },
      { id: 'croton', at: CROTON, text: 'Croton', glyph: 'founding', from: 5.6 },
    ],
    lit: [{ target: { polity: 'magna-graecia' }, from: 5.2, ink: 'ink' }],
    names: 'story',
    captions: [
      say(0.6, 6.6, "Rome's patch of Latium doesn't grow in his reign. Far to the south, Greeks found the city of Croton."),
      say(7.4, 6.6, 'Later Romans will claim Pythagoras taught Numa. Livy points out he came more than a century too late.'),
    ],
    sources: ['Strabo, Geography 6.1.12', 'Livy 1.18.2', 'Dionysius of Halicarnassus 2.59', 'Plutarch, Numa 1 and 8'],
    // with Croton marked and the Greek coast lit, under the Pythagoras caption (the middle fell
    // between the two captions)
    still: 10,
  }),
];
