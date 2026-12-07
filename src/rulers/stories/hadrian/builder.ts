import { aside, crowd, fig, fx, k, quote, say, stage, view } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { draft, sheet, site } from './look';

/**
 * the builder: the Pantheon rising on its line with another man's name cut across its front; the
 * temple of Venus and Rome, whose seated goddesses Apollodorus said could never stand up (Dio
 * 69.4, told as Dio tells it); and the villa at Tibur, where his pumpkins were built after all.
 */

const PANTHEON_AT = [0, 0, -70] as const;

export const BUILDER: readonly Scene[] = [
  stage('pantheon', 14.4, {
    chapter: 'The builder',
    into: { kind: 'wipe', dur: 1.2 },
    set: site({ far: [{ kind: 'city', z: -420, h: 40, v: { city: 'rome' }, seed: 4 }] }),
    // wide while it rises, then in to the frieze as the caption reads the words cut there
    camera: { keys: [k(0, view([0, 9, 34], [0, 19, -70], 40)), k(6.8, view([0, 12, 18], [0, 19.4, -70], 40), 'inOut'), k(14.4, view([0, 17.2, -34], [0, 17.4, -70], 40), 'inOut')], keep: [32, 14] },
    // people on the porch steps, for scale, as an architect draws them
    cast: [crowd('crowd-person', [-6, 0, -66], 5, { spread: 2.6, seed: 31 }), crowd('crowd-person', [7, 0, -66], 4, { spread: 2.4, seed: 37 })],
    fx: [
      draft('pantheon', PANTHEON_AT, { mode: 'up', dur: 5.6 }),
      // his predecessor's words, cut across the frieze while the caption reads them
      fx('res-gestae', [0, 17.5, -69.5], { text: 'M AGRIPPA L F COS TERTIVM FECIT', world: true, width: 27, time: 4.2, deepen: 0.6 }, { from: 7.6 }),
    ],
    captions: [
      say(0.6, 6.9, "In Rome he rebuilds the Pantheon, first put up by Agrippa, Augustus's general, about 150 years before."),
      say(7.6, 6.6, "On the front he puts Agrippa's name, not his own: *M. Agrippa, consul for the third time, made this.*"),
    ],
    still: 13,
    sources: ['Historia Augusta, Hadrian 19.9-10', 'Cassius Dio 53.27', 'the inscription on the porch (CIL VI 896)', 'L. Hetland, "Dating the Pantheon", Journal of Roman Archaeology 20 (2007)'],
  }),

  stage('goddesses', 19.2, {
    into: { kind: 'wipe', dur: 1.2 },
    set: sheet(),
    camera: { keys: [k(0, view([0, 3.6, 5.4], [0, 3.3, -12], 40)), k(19.2, view([0, 3.9, 4.2], [0, 3.7, -12], 40), 'inOut')], keep: [13.4, 11.4] },
    fx: [
      draft('hadrian-temple', [0, 0, -12], { h: 10, mode: 'right', dur: 5.2, opts: 'ghost=false' }),
      // the same sheet again, the goddess dashed in standing: she rises through the roof
      draft('hadrian-temple', [0, 0, -11.98], { h: 10, mode: 'up', dur: 3.6, ghost: 0, from: 9, glow: 1.4 }),
    ],
    captions: [
      say(0.6, 7.3, 'As emperor he sends Apollodorus his own plan for a temple of Venus and Rome, to show he can do without him.'),
      quote(8, 5.6, "If the goddesses want to get up and go out, they won't be able to.", 'Apollodorus on the seated statues, as Dio tells it (69.4)'),
      aside(14, 5, 'Dio says Hadrian had him banished, then killed. Many historians doubt it.'),
    ],
    still: 13,
    sources: ['Cassius Dio 69.4', 'A. R. Birley, Hadrian: The Restless Emperor (1997)'],
  }),

  stage('villa', 19.2, {
    into: { kind: 'wipe', dur: 1.2 },
    set: site({
      far: [
        { kind: 'hills', z: -380, h: 70, seed: 3 },
        { kind: 'mountains', z: -1500, h: 260, seed: 5 },
      ],
    }),
    // a longer lens and a lower eye: the buildings fill the sheet and the empty ground below shrinks
    camera: { keys: [k(0, view([-12, 2.8, 20], [-4, 5.4, -42], 34)), k(19.2, view([6, 3.1, 17], [9, 5.8, -42], 34), 'inOut')], keep: [32, 14] },
    cast: [
      fig('tree-cypress', [-44, 0, -43], { h: 13 }),
      fig('tree-cypress', [-39.5, 0, -44], { h: 15 }),
      fig('tree-cypress', [46, 0, -43], { h: 14 }),
      fig('tree-pine', [-52, 0, -48], { h: 14 }),
      crowd('crowd-person', [-14, 0, -42.6], 4, { spread: 2.6, seed: 52 }),
    ],
    fx: [
      draft('villa', [-21, 0, -44], { h: 13, mode: 'up', dur: 5 }),
      // the Canopus, its pool and its colonnade, drawn along
      draft('hadrian-canopus', [8, 0, -42.4], { h: 11, mode: 'right', dur: 4.8, from: 1.6 }),
      // and at its end a ribbed dome: the pumpkin, built
      draft('hadrian-pumpkin', [31, 0, -45], { h: 15, mode: 'up', dur: 4.6, from: 3.4, opts: 'sheet=false' }),
    ],
    captions: [
      say(0.8, 6.6, 'At Tibur, under the hills, he builds himself a villa the size of a town: more than thirty buildings.'),
      say(7.8, 6.4, 'He names its parts for places he has seen: the Academy, the Lyceum, Canopus in Egypt, even Hades.'),
      aside(14.6, 4.4, 'Its ribbed domes may be the pumpkins Apollodorus mocked.'),
    ],
    still: 12,
    sources: ['Historia Augusta, Hadrian 26.5', "W. L. MacDonald and J. A. Pinto, Hadrian's Villa and Its Legacy (1995)", 'Cassius Dio 69.4'],
  }),
];
