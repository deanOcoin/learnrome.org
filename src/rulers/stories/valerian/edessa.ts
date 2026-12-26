import { army, fig, globe, k, quote, say, stage } from '../../../stage/dsl';
import type { CastSpec, Scene } from '../../../stage/script';
import { ANTIOCH, CARRHAE, EDESSA, NISIBIS, rock, SAMOSATA, SHAPUR } from './look';

/**
 * 260: the march to Edessa with the plague in the ranks; the parley in first person, on foot up
 * to the king on his horse, then a cut on his own words to under the horse, your arm raised and
 * his hand on it; then the king's account, on the tower that faces the cliff.
 */

/**
 * the parley's field: the king's lancers drawn up behind him, his foot guard to either side. the
 * king is a figure in it as you walk up; at the grip he is in what you hold (valerian-hold-wrist),
 * his hand and your wrist one drawing, so the field stands without him
 */
function parleyCast(king: boolean): CastSpec[] {
  return [
    // at the grip the lancers stand to the right of him only: one behind his hand put a lance in it
    king
      ? army('cataphract', [1.5, 0, -16], 7, { kind: 'stand', pose: 'stand', shape: 'line', gap: [3.2, 1], face: -1, seed: 4 })
      : army('cataphract', [8, 0, -16], 5, { kind: 'stand', pose: 'stand', shape: 'line', gap: [3.2, 1], face: -1, seed: 4 }),
    army({ kit: 'persian', v: { immortal: true } }, [-5.4, 0, -7.6], 8, { kind: 'stand', pose: 'stand', rows: 2, gap: [1, 1], face: 1, seed: 6 }),
    army('persian', [6.6, 0, -6.4], 6, { kind: 'stand', pose: 'stand', rows: 2, gap: [1, 1], face: -1, seed: 8 }),
    // the king on his horse, his near hand on the reins
    ...(king ? [fig({ ...SHAPUR, v: { hand: 'reins' } }, [-1.8, 0, -1.6], { face: 1, pose: 'stand' })] : []),
  ];
}

export const EDESSA_SCENES: readonly Scene[] = [
  globe('edessa', 15, {
    chapter: 'Edessa',
    into: { kind: 'dip' },
    year: 260,
    roman: [k(0, 'abritus-251ce'), k(11.8, 'valerian-260ce')],
    // the close view lands before the still, so reduced motion shows it too, with the names apart
    shots: [k(0, { at: [38.2, 36.9], d: 0.24 }), k(12.8, { at: [38.8, 37.0], d: 0.17 }, 'inOut')],
    routes: [
      { id: 'shapur-260', path: [NISIBIS, [40.2, 37.0], CARRHAE], from: 0.6, to: 4, ink: 'rival' },
      { id: 'valerian-260', path: [ANTIOCH, [36.9, 36.7], SAMOSATA, [38.6, 37.3], EDESSA], from: 4.4, to: 10.6, ink: 'rome' },
    ],
    marks: [
      { id: 'antioch', at: ANTIOCH, text: 'Antioch', glyph: 'city', from: 0.4 },
      { id: 'carrhae', at: CARRHAE, text: 'Carrhae', glyph: 'siege', from: 3.6 },
      { id: 'edessa', at: EDESSA, text: 'Edessa', glyph: 'siege', from: 4.2 },
      { id: 'taken', at: [38.45, 36.6], text: 'Valerian taken', glyph: 'battle', from: 11.8 },
    ],
    lit: [
      { target: { region: 'osroene' }, from: 12, ink: 'rival', pulse: true },
      { target: { region: 'mesopotamia-north' }, from: 12, ink: 'rival', pulse: true },
      { target: { region: 'middle-euphrates' }, from: 12, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 7, '260. Shapur lays siege to Edessa and Carrhae. Valerian, now past sixty, marches to their rescue.'),
      say(8, 6.5, 'Plague has already struck his army, says Zosimus. The ranks thin as they march.'),
    ],
    still: 13,
    sources: ['Zosimus 1.36', 'Shapur I, inscription on the Kaaba of Zoroaster, the third campaign'],
  }),

  // first person: on foot to the parley, the king waiting on his horse before his guard
  stage('parley', 9, {
    into: { kind: 'dip', dur: 1 },
    set: rock(),
    camera: {
      // from nearer, and looking a little lower, so the king fills more of the stone above him
      // (from 14 m he was a thin band across the middle, with empty stone over him at the still)
      keys: [
        k(0, { pos: [0.2, 1.7, 10.5], look: [-1.0, 1.58, -1.6], fov: 48 }),
        k(9, { pos: [-0.2, 1.6, 5.0], look: [-1.4, 1.37, -1.6], fov: 45 }, 'inOut'),
      ],
      rig: { kind: 'walk', amount: 0.5 },
      keep: [4.6, 4.6],
    },
    cast: parleyCast(true),
    captions: [say(0.8, 6.6, 'Valerian asks for talks, Zosimus says. Only a handful of men go with him to meet the king.')],
    still: 7,
    sources: ['Zosimus 1.36'],
  }),

  // a cut on the king's words: close under the horse, his hand round your wrist
  stage('grip', 7, {
    into: { kind: 'cut' },
    set: rock(),
    camera: {
      keys: [
        k(0, { pos: [-0.5, 1.3, 2.7], look: [-1.75, 1.6, -1.6], fov: 50 }),
        k(7, { pos: [-0.55, 1.3, 2.4], look: [-1.75, 1.6, -1.6], fov: 50 }, 'inOut'),
      ],
      rig: { kind: 'stand', amount: 0.6, hold: [{ kit: 'valerian-hold-wrist' }] },
      keep: [3.6, 3.4],
    },
    cast: parleyCast(false),
    captions: [quote(0.4, 6.2, 'We took Valerian Caesar prisoner with our own hands.', 'Shapur I, whose inscription calls it a great battle')],
    still: 4,
    sources: ['Shapur I, inscription on the Kaaba of Zoroaster, the third campaign', 'Eutropius 9.7'],
  }),

  // the tower that faces the cliff, and what the king had written on it
  stage('kaaba', 15.6, {
    chapter: "In the king's words",
    into: { kind: 'wipe' },
    set: rock({ ground: { kind: 'none' } }),
    camera: {
      keys: [
        k(0, { pos: [-3, 7.5, 36], look: [0, 7, -8], fov: 42 }),
        // down to the foot of the tower, where the inscription runs either side of the stair
        k(15.6, { pos: [0.6, 1.9, 7.4], look: [0, 2.3, -8], fov: 40 }, 'inOut'),
      ],
      keep: [10, 14],
    },
    cast: [
      fig('valerian-cliff', [14, 0, -70], { h: 28, flat: true }),
      fig('valerian-kaaba', [0, 0, -8], { flat: true }),
      fig({ kit: 'persian', seed: 3 }, [-5.6, 0, -6.4], { pose: 'stand', face: 1 }),
      fig({ kit: 'persian', v: { immortal: true }, seed: 5 }, [5.2, 0, -6.2], { pose: 'stand', face: -1 }),
    ],
    captions: [
      say(0.8, 7, "On a stone tower facing the cliff, you can read Shapur's account in Persian, Parthian and Greek."),
      say(8.2, 7, "It puts Valerian's army at 70,000 men and lists their home provinces, from Germany to Mesopotamia."),
    ],
    still: 4,
    sources: ['Shapur I, inscription on the Kaaba of Zoroaster (the Res Gestae Divi Saporis)', 'Beate Dignas and Engelbert Winter, Rome and Persia in Late Antiquity (2007)'],
  }),
];
