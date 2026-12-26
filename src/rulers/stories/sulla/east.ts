import { army, crowd, dolly, fig, fx, globe, k, keys, pushIn, quote, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { AMASEIA, ATHENS, BRUNDISIUM, DYRRACHIUM, PERGAMON, SULLAN, SULLA_ARMED, sullans } from './kit';

/**
 * the east, 88 to 86: Mithridates takes Asia and Athens goes over to him; Sulla besieges it, cuts
 * down Plato's groves for timber and spares the city for its dead; and the Greek thread: the
 * library with most of Aristotle in it goes to Rome by sea.
 */

export const EAST: readonly Scene[] = [
  globe('east', 9.8, {
    chapter: 'Athens',
    year: keys([0, -88], [5, -87], [8.4, -86]),
    roman: 'mithridates-88bce',
    // it opens over Pontus itself, so a phone sees the kingdom before the king's road runs west
    shots: [k(0, { at: [32.6, 40.2], d: 0.5 }), k(5.4, { at: [25.5, 39], d: 0.42 }, 'inOut'), k(9.8, { at: [22.4, 38.7], d: 0.28 }, 'inOut')],
    routes: [
      { id: 'king', path: [AMASEIA, [31, 40.4], PERGAMON, [25.6, 38.4], ATHENS], from: 0.6, to: 4.6, ink: 'rival', dashed: true },
      { id: 'legions', path: [BRUNDISIUM, DYRRACHIUM, [20.9, 39.6], [22.4, 38.9], ATHENS], from: 4.8, to: 8.6, ink: 'rome' },
    ],
    marks: [
      { id: 'pontus', at: AMASEIA, text: 'Pontus', glyph: 'crown', from: 0.4 },
      { id: 'pergamon', at: PERGAMON, text: 'Pergamon', glyph: 'dot', from: 2.2 },
      { id: 'athens', at: ATHENS, text: 'Athens', glyph: 'siege', from: 8.4 },
    ],
    lit: [
      { target: { polity: 'pontus' }, from: 0.4, ink: 'rival' },
      { target: { region: 'asia' }, from: 2, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [say(0.8, 6.8, 'Mithridates of Pontus seizes Roman Asia. In a single day, tradition says, 80,000 Romans and Italians die.')],
    sources: ['Appian, Mithridatic Wars 22-30', 'Plutarch, Sulla 11-12', 'Valerius Maximus 9.2 ext. 3'],
  }),

  stage('athens', 15.2, {
    into: { kind: 'dip' },
    set: {
      sky: { preset: 'morning', sun: { az: -60, el: 16 }, clouds: 0.3 },
      ground: { kind: 'dry' },
      fog: { density: 0.3 },
      // the city itself: the Acropolis rock and the Parthenon over the roofs
      far: [
        { kind: 'city', z: -380, h: 100, v: { city: 'athens' }, seed: 4 },
        { kind: 'mountains', z: -2600, h: 420, seed: 6 },
      ],
      light: { from: 'left' },
    },
    // aimed a little right of the Acropolis so the falling olive and Sulla stay in a phone's keep box
    camera: { ...dolly({ from: [-2.4, 1.3, 4.4], to: [1.2, 1.4, 3.6], look: [[-3.0, 4.4, -30], [0.0, 4.8, -30]], t1: 15.2, fov: 42 }), keep: [17, 6] },
    cast: [
      // the city walls
      fig({ kit: 'wall', v: { kind: 'greek' } }, [-34, 0, -120], { h: 12, flat: true }),
      fig({ kit: 'wall', v: { kind: 'greek' } }, [10, 0, -121], { h: 12, flat: true }),
      // the siege works going up against it
      fig({ kit: 'siege-tower', v: { bridge: 'up' } }, [-31, 0, -78], { h: 19 }),
      fig({ kit: 'siege-tower', v: { bridge: 'up' } }, [17, 0, -78], { h: 18, face: -1 }),
      fig('ram', [4, 0, -58], { h: 4.2 }),
      army(SULLAN, [-3, 0, -46], 24, { kind: 'stand', rows: 2, gap: [1.4, 1.6], pose: 'stand', variants: sullans(5, 10), seed: 11 }),
      // the groves of the Academy coming down for timber: one falls as we watch, in the middle of
      // the picture and while the first line is up, away from the man with the axe
      fig('tree-olive', [-9.5, 0, -15], { h: 6.4 }),
      fig('tree-olive', [-16, 0, -24], { h: 6, face: -1 }),
      fig('tree-olive', [2.2, 0, -15], { h: 6, turn: keys([0, 0], [4.4, 0], [6.4, 84, 'in']) }),
      fig({ kit: 'worker', seed: 2 }, [3.7, 0, -14.6], { pose: 'work', face: -1 }),
      fig({ kit: 'worker', seed: 4 }, [-7.6, 0, -14.6], { pose: 'work', face: -1 }),
      fig({ kit: 'worker', seed: 6 }, [-13.6, 0, -23.4], { pose: 'work', face: -1 }),
      fig('cart', [-2.6, 0, -18], { h: 1.9 }),
      // Sulla in front of the stump, pointing the way the tree goes down, clear of its dark crown
      fig(SULLA_ARMED, [1.0, 0, -6.0], { pose: 'point', face: -1 }),
      // an old olive of the grove, close by, framing the left of the picture
      fig('tree-olive', [-6.2, 0, -1.6], { h: 7.5 }),
    ],
    fx: [fx('dust-cloud', [-1.2, 0, -15.4], { width: 8, size: 2, amount: 0.45, drift: 1 }, { from: 6.1 })],
    captions: [
      title(0.6, 3.4, 'Athens, 87 BCE'),
      say(0.8, 6.6, 'Athens backs the king. Sulla needs wood for the siege, so he fells the groves where Plato taught.'),
      // Plutarch 14.5: the few living Athenians spared for the many famous dead, never the reverse
      quote(7.8, 6.9, 'I forgive the few for the sake of the many, the living for the sake of the dead.', 'Sulla, stopping the killing once his men are in, March 86 (Plutarch, Sulla 14)'),
    ],
    sources: ['Plutarch, Sulla 12-14', 'Appian, Mithridatic Wars 30-40', 'Pausanias 1.20.4-7'],
    still: 9,
  }),

  stage('library', 15, {
    into: { kind: 'ink' },
    still: 11,
    set: {
      sky: { preset: 'morning', sun: { az: 40, el: 12 }, clouds: 0.3 },
      // the quay at the Piraeus, the harbour water beyond it
      ground: { kind: 'stone', river: { at: -24, width: 16, along: 'z' } },
      fog: { density: 0.28 },
      far: [
        { kind: 'city', z: -900, h: 50, v: { city: 'athens' }, seed: 2 },
        { kind: 'hills', z: -1900, h: 160, seed: 8 },
      ],
      light: { from: 'right' },
    },
    // a gentle push: nearer, the boxes fill the bottom of the picture and the rolls' white ends
    // swallow the captions laid over them
    camera: { ...pushIn({ pos: [4.6, 1.15, 6.4], look: [-1.4, 1.05, -12], t1: 15, by: 0.1, fov: 40 }), keep: [9, 4.5] },
    cast: [
      // the ship that will carry the books, moored off the quay
      fig({ kit: 'merchant' }, [-5, 0, -25], { h: 12, motion: { kind: 'float', speed: 0.12, amount: 0.15 } }),
      fig({ kit: 'trireme', v: { sail: false } }, [22, 0, -40], { h: 10, face: -1, motion: { kind: 'float', speed: 0.1, amount: 0.15 } }),
      // the boxes of rolls stacked on the quay, near enough to see the tags
      crowd('sulla-capsa', [2.9, 0, 0.0], 7, { spread: 0.42, seed: 5, h: 0.62 }),
      fig({ kit: 'sulla-capsa', seed: 11 }, [1.2, 0, 0.7], { h: 0.62 }),
      // the scholar who has charge of them, a roll open in his hands, inside a phone's keep box. he
      // stands in the gap between the boxes: straight behind one, its top hid his feet and he
      // seemed to stand on it
      fig({ kit: 'scholar', seed: 5 }, [-0.1, 0, -3.4], { face: 1 }),
      // porters carrying boxes down to the water's edge. the first starts far enough back that his
      // feet clear the near boxes' tops: nearer, he seemed to walk on them
      fig({ kit: 'worker', seed: 3 }, keys([0, [1.8, 0, -8.6]], [15, [-3.6, 0, -16]]), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: 0.6 } }),
      fig({ kit: 'sulla-capsa', seed: 4 }, keys([0, [1.65, 1.62, -8.55]], [15, [-3.75, 1.62, -15.95]]), { h: 0.5 }),
      fig({ kit: 'worker', seed: 8 }, keys([0, [5, 0, -9]], [15, [-0.6, 0, -15.6]]), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: 0.6 } }),
      fig({ kit: 'sulla-capsa', seed: 9 }, keys([0, [4.85, 1.62, -8.95]], [15, [-0.75, 1.62, -15.55]]), { h: 0.5 }),
      fig({ ...SULLAN, seed: 12 }, [4.6, 0, -6.5], { pose: 'stand', face: -1 }),
    ],
    fx: [fx('ripples', [-4, 0, -20], { size: 3, every: 1.8 })],
    captions: [
      // Plutarch 26: after the peace, back at the Piraeus from Ephesus, in 84
      say(0.8, 6.8, "Heading home in 84, Sulla takes a collector's library from Athens. It holds most of Aristotle's writings."),
      say(7.8, 6.8, 'Scholars in Rome edit the books he brings home. Much of the Aristotle we read comes from their edition.'),
    ],
    sources: ['Plutarch, Sulla 26', 'Strabo, Geography 13.1.54', 'Jonathan Barnes, "Roman Aristotle" (1997)'],
  }),
];
