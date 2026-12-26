import { aside, fig, globe, k, keys, say, stage, view } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Scene } from '../../../stage/script';
import { draft, sheet } from './look';

/**
 * 117: Trajan's death and the adoption Dio doubted, the east given back as Trajan's story and the
 * app tell it; then the beard, on a sheet of coin heads, the first emperor to wear one.
 */

const SELINUS: readonly [number, number] = [32.29, 36.27];
const ANTIOCH: readonly [number, number] = [36.16, 36.2];
const CTESIPHON: readonly [number, number] = [44.58, 33.09];

// the faces on the coins before him, as the roster draws them, all shaved; then his
const HEADS: readonly ArtRef[] = [
  { kit: 'coin', v: { beard: 'none', hair: 'short', crown: 'laurel', nose: 'straight', age: 'young', face: 'lean' } },
  { kit: 'coin', v: { beard: 'none', hair: 'short', crown: 'laurel', nose: 'straight', age: 'old', face: 'lean' } },
  { kit: 'coin', v: { beard: 'none', hair: 'short', crown: 'laurel', nose: 'straight', age: 'old', face: 'round' } },
  { kit: 'coin', v: { beard: 'none', hair: 'bald', crown: 'laurel', nose: 'hooked', age: 'old', face: 'round' } },
  { kit: 'coin', v: { beard: 'none', hair: 'short', crown: 'laurel', nose: 'straight', age: 'grown', face: 'round' } },
];
// his own head is struck as the caption names him: drawn round its rim like a compass circle
const HIS = 'beard=full,hair=curls,crown=laurel,nose=straight,age=grown,face=round';

const ROW: CastSpec[] = HEADS.map((a, i) => fig(a, [-10 + i * 3.4, 1.7, -6], { h: 2.6, flat: true }));

export const EMPEROR: readonly Scene[] = [
  globe('given-back', 15, {
    chapter: 'Emperor',
    into: { kind: 'fade', dur: 1.2 },
    year: 117,
    roman: keys([0, 'trajan-parthia-114ce'], [7.6, 'hadrian-117ce']),
    shots: [k(0, { at: [34.5, 36.6], d: 0.3 }), k(6.6, { at: [37, 36], d: 0.42 }, 'inOut'), k(15, { at: [39.5, 35.6], d: 0.66 }, 'inOut')],
    marks: [
      // gone once the caption moves to Antioch: on a phone, standing back, Antioch's crown lands on its name
      { id: 'selinus', at: SELINUS, text: 'Selinus', glyph: 'death', from: 0.6, to: 10 },
      { id: 'antioch', at: ANTIOCH, text: 'Antioch', glyph: 'crown', from: 3 },
      { id: 'ctesiphon', at: CTESIPHON, text: 'Ctesiphon', glyph: 'city', from: 8.4 },
    ],
    lit: [
      { target: { region: 'mesopotamia' }, from: 6.8, to: 9, ink: 'rome', pulse: true },
      { target: { region: 'assyria' }, from: 6.8, to: 9, ink: 'rome', pulse: true },
      { target: { region: 'mesopotamia-north' }, from: 6.8, to: 9, ink: 'rome', pulse: true },
      { target: { region: 'corduene' }, from: 6.8, to: 9, ink: 'rome', pulse: true },
      { target: { region: 'middle-euphrates' }, from: 6.8, to: 9, ink: 'rome', pulse: true },
      { target: { polity: 'parthia' }, from: 9, ink: 'rival' },
    ],
    names: 'story',
    // the still shows the east already given back
    still: 12,
    captions: [
      say(0.6, 7, 'Trajan dies in August 117. Letters signed by his widow name Hadrian as heir. Dio suspects a ruse.'),
      say(8, 6.2, 'Within weeks Hadrian, now emperor at Antioch, hands Mesopotamia and Assyria back to Parthia.'),
    ],
    sources: ['Cassius Dio 68.33 and 69.1', 'Historia Augusta, Hadrian 4-5', 'Eutropius 8.6'],
  }),

  stage('beard', 13.6, {
    into: { kind: 'wipe', dur: 1.2 },
    set: sheet(),
    // the pan ends far enough right that a phone held upright sees his whole coin at the still
    camera: { keys: [k(0, view([-7.2, 1.8, 4.2], [-6.4, 1.75, -6], 40)), k(13.6, view([4.2, 1.8, 6.4], [5.4, 1.75, -6], 40), 'inOut')], keep: [9.6, 4.5] },
    cast: ROW,
    fx: [draft('coin', [7.6, 1.75, -6], { h: 3.6, mode: 'radial', opts: HIS, from: 2.2, dur: 3, ghost: 0.22 })],
    captions: [
      say(0.8, 6.6, 'For a century and a half emperors have shaved. Hadrian, nicknamed the little Greek, has a full beard.'),
      aside(7.8, 5.6, "Many see a philosopher's beard. His biographer says it covered up blemishes."),
    ],
    still: 11,
    sources: ['Historia Augusta, Hadrian 1.5 and 26.1', 'Roman Imperial Coinage II (Hadrian)', 'P. Zanker, The Mask of Socrates (1995)'],
  }),
];
