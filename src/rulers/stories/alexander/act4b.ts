import { army, aside, dolly, fadeIn, fig, fx, globe, k, keys, pushIn, quote, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { ALEXANDRIA, BABYLON, IPSUS, LYSIMACHIA, PELLA, SELEUCIA, vase } from './look';

/**
 * the end of act 4: the successors on the globe, and the Romans who remembered him, told in the
 * mosaic's stones (Caesar at Gades, Pompey) and on the pot (Octavian at the tomb), ending with
 * Caracalla's Macedonians and the question nobody could answer. act4.ts spreads these in last
 */

export const ACT4B: readonly Scene[] = [
  globe('successors', 15, {
    chapter: 'After him',
    into: { kind: 'fade', dur: 1.2 },
    still: 12,
    year: keys([0, -323], [6, -301]),
    roman: 'alexander-death-323bce',
    shots: [k(0, { at: [50, 32], d: 1.4 }), k(15, { at: [38, 33], d: 1.25 }, 'inOut')],
    marks: [
      { id: 'babylon', at: BABYLON, text: 'Babylon', glyph: 'death', from: 0.6, to: 6 },
      { id: 'ipsus', at: IPSUS, text: 'Ipsus, 301', glyph: 'battle', from: 6.4 },
      { id: 'ptolemies', at: ALEXANDRIA, text: 'the Ptolemies', glyph: 'crown', from: 8 },
      { id: 'seleucids', at: SELEUCIA, text: 'the Seleucids', glyph: 'crown', from: 8.6 },
      { id: 'macedon', at: PELLA, text: 'Macedon', glyph: 'crown', from: 9.2 },
      { id: 'lysimachus', at: LYSIMACHIA, text: 'Lysimachus', glyph: 'crown', from: 9.8 },
    ],
    lit: [
      { target: { polity: 'argead-macedon' }, from: 0, to: 6, ink: 'accent' },
      // the kingdoms after Ipsus, each its own colour, so the empire is seen to come apart
      ...(
        [
          ['ptolemaic', 'accent'],
          ['seleucid', 'sea'],
          ['lysimachus', 'rival'],
          ['antipatrid-macedon', 'ink'],
          ['antigonus', 'ink'],
        ] as const
      ).map(([polity, ink]) => ({ target: { polity }, from: 6.2, ink, pulse: true })),
      { target: { polity: 'maurya' }, from: 9, ink: 'ink' },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.8, 'Within fourteen years both heirs are murdered, his half-brother and the son Roxane bore after his death.'),
      say(7.8, 7, 'For twenty years his generals fight over the empire. Ipsus in 301 BCE leaves the kingdoms Rome will face.'),
    ],
    sources: ['Diodorus 18-20', 'Plutarch, Demetrius 28-29', 'Justin 13-15', 'Arrian, Events after Alexander (in Photius)'],
  }),

  stage('gades', 12, {
    chapter: 'Rome remembers',
    style: 'mosaic',
    set: { sky: { preset: 'interior' }, ground: { kind: 'floor' }, fog: { density: 0.5 }, light: { from: 'right' } },
    // framed tight: a mosaic's stones are a fixed size on the screen, and a small figure turns to gravel
    // Caesar big in the near ground and clear of the captions, looking up at the statue whole
    camera: { ...pushIn({ pos: [-0.2, 1.7, 7.2], look: [0, 1.2, -0.6], t1: 12, by: 0.05, fov: 38 }), keep: [5.8, 4.8] },
    cast: [
      // Alexander in bronze in the temple of Hercules, as Caesar's story has him
      fig({ kit: 'statue-hero', v: { holds: 'spear' } }, [1.4, 0, -2.6], { h: 3.9, face: -1 }),
      fig({ kit: 'senator', seed: 5 }, [-1.5, 0, 1], { face: 1 }),
      // the altar at its full height and nearer than the statue: at 1.2 m and further back its
      // mouldings and letters were a handful of dark stones in the mosaic
      fig('altar', [3.5, 0, -0.9], { pose: 'burn', h: 1.6 }),
    ],
    fx: [fx('glow', [3.5, 1.7, -0.9], { size: 2.4, strength: 0.6, flicker: 0.35 })],
    captions: [
      title(0.6, 3.5, 'Gades, Spain, 69 BCE'),
      say(1.2, 6.8, "Caesar sighs at Alexander's statue here, Suetonius says. By Caesar's age Alexander had conquered the world."),
      aside(8.2, 3.6, 'In Plutarch, a book about Alexander makes Caesar weep.'),
    ],
    sources: ['Suetonius, Caesar 7.1', 'Plutarch, Caesar 11.5-6', 'Cassius Dio 37.52.2'],
  }),

  stage('magnus', 12.6, {
    style: 'mosaic',
    set: { sky: { preset: 'morning', sun: { az: -30, el: 20 } }, ground: { kind: 'stone' }, fog: { density: 0.3 }, far: [{ kind: 'city', z: -600, h: 60, v: { city: 'rome', era: 'republic' }, seed: 3 }], light: { from: 'left' } },
    camera: { ...dolly({ from: [-1.4, 1.9, 8.6], to: [0.8, 1.9, 8.4], look: [[-1.2, 1.7, 0], [0.8, 1.7, 0]], t1: 12.6, fov: 36 }), keep: [6.6, 4.4] },
    cast: [
      // Pompey in his triumph, and a few of the crowd
      ...[[-5.2, 1, -1.4], [4.4, -1, -1.2], [5.4, -1, -1.8]].map(([x, face, z], i) => fig({ kit: 'crowd-person', seed: 121 + i }, [x, 0, z], { pose: 'cheer', face: face as 1 | -1 })),
      fig({ kit: 'chariot', v: { kind: 'triumph' }, seed: 120 }, keys([0, [-1.8, 0, 0]], [12.6, [0.6, 0, 0], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 0.19 } }),
    ],
    captions: [
      say(0.8, 6.6, "They call Pompey Magnus, the Great. Even his hair sweeps up like Alexander's, Plutarch says."),
      aside(7.6, 5, "Was the cloak he wore in his triumph really Alexander's? Appian doubts it."),
    ],
    sources: ['Plutarch, Pompey 2.1-2 and 13.4-5', 'Appian, Mithridatic Wars 117'],
  }),

  // painted on the pot, not laid in stones: at this size a mosaic's stones lose a body on its bier
  stage('nose', 16, {
    // his hand at the face, inside the line that tells it: the middle fell on that line's first instant
    still: 10.2,
    into: { kind: 'fade', dur: 1 },
    set: vase(),
    camera: { ...pushIn({ pos: [-0.3, 1.2, 6.4], look: [-0.3, 0.95, 0], t1: 16, by: 0.14, fov: 34 }), keep: [5.2, 3] },
    cast: [
      fig('couch', [0.4, 0, -0.2], { h: 1.1 }),
      fig({ kit: 'alexander-2-laid', v: { who: 'alexander' }, seed: 3 }, [0.5, 0.62, -0.1]),
      // he lays the crown, then goes to the head of the bier and kneels to touch the face
      fig({ kit: 'emperor', v: { dress: 'toga', crown: 'none', beard: 'none', age: 'young', seat: 'none' }, seed: 63 }, keys([0, [-1.25, 0, 0.15]], [6.3, [-1.25, 0, 0.15]], [7.3, [-0.62, 0, 0.15], 'out']), {
        pose: keys([0, 'stand'], [3, 'point'], [5.6, 'stand'], [6.3, 'walk'], [7.3, 'kneel']),
        motion: { kind: 'walk', speed: 0.63 },
      }),
      // the gold crown he lays on the body
      fig('crown', [-0.3, 0.8, 0.05], { h: 0.26, show: fadeIn(3.6, 0.6), from: 3.6 }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [-3.2, 0, -0.4], { pose: 'burn' }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [3.4, 0, -0.4], { pose: 'burn' }),
    ],
    fx: [
      fx('glow', [-3.2, 2.2, -0.4], { size: 3, strength: 0.5, colour: 'fire', flicker: 0.3 }),
      fx('glow', [3.4, 2.2, -0.4], { size: 3, strength: 0.5, colour: 'fire', flicker: 0.3 }),
    ],
    captions: [
      title(0.6, 3.5, 'Alexandria, 30 BCE'),
      say(1.2, 6.4, 'Octavian, soon to be Augustus, sends for the body. He sets a gold crown on it and scatters flowers.'),
      say(7.8, 4.4, 'He touches the face. A piece of the nose breaks off, Dio says.'),
      quote(12.4, 3.5, 'I wished to see a king, not corpses.', 'Octavian, asked to view the Ptolemies too (Suetonius, Augustus 18)'),
    ],
    sources: ['Suetonius, Augustus 18.1', 'Cassius Dio 51.16.3-5', 'Strabo 17.1.8'],
  }),

  stage('caracalla', 14, {
    style: 'mosaic',
    still: 9,
    set: { sky: { preset: 'afternoon', sun: { az: 40, el: 14 } }, ground: { kind: 'dry' }, fog: { density: 0.35 }, far: [{ kind: 'city', z: -800, h: 60, v: { city: 'alexandria' }, seed: 4 }], light: { from: 'right' } },
    into: { kind: 'fade', dur: 1 },
    // a slow drift, not a push: the statue whole in the frame and Caracalla clear of the captions
    camera: { ...dolly({ from: [-0.6, 1.7, 7.6], to: [0.2, 1.7, 7.4], look: [[-0.4, 1.2, 0], [0.2, 1.2, 0]], t1: 14, fov: 38 }), keep: [6.4, 4.6] },
    cast: [
      // one of the statues of Alexander he set up, in bronze
      fig({ kit: 'statue-hero', v: { holds: 'spear' } }, [1.5, 0, -2], { h: 3.8, face: -1 }),
      // his Macedonians marching past behind: bronze shields and long spears, as Dio describes them
      army({ kit: 'hoplite', v: { shield: 'bronze', device: 'star' } }, [9, 0, -3.4], 4, { kind: 'march', shape: 'line', gap: [1.6, 0], speed: 0.7, dir: [-1, 0, 0], face: -1, seed: 213 }),
      fig({ kit: 'emperor', v: { dress: 'cuirass', crown: 'laurel', beard: 'short' }, seed: 211 }, [-1.4, 0, 1.6], { pose: keys([0, 'stand'], [2, 'point'], [6, 'stand']) }),
    ],
    captions: [
      say(0.8, 7, 'Dio says Caracalla forms a phalanx of 16,000 Macedonians and crowds Rome with statues of Alexander.'),
      quote(8.2, 5.6, 'Tell me, where is the tomb of Alexander?', 'John Chrysostom, preaching about 390, when no one could say (Homilies on 2 Corinthians 26)'),
    ],
    sources: ['Cassius Dio 78.7-8 (77.7-8 in older editions)', 'Herodian 4.8.1-9', 'Cassius Dio 76.13.2 (Severus closes the tomb)', 'John Chrysostom, Homilies on 2 Corinthians 26'],
  }),
];
