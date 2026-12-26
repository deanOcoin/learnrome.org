import { army, dolly, fig, fx, k, keys, quote, say, stage, title, view } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { column, JULIAN, people, sheet } from './look';

/**
 * the emperor and the gods, 362 to 363: the temples opened and the sacrifices back, the law that
 * kept Christians from teaching the classics (his letter on it beside the picture), and Antioch:
 * the feast at Daphne with its one goose, the laughter at his beard, and the satire he posted
 * up in answer.
 */

export const GODS: readonly Scene[] = [
  stage('temples', 13.6, {
    chapter: 'The old gods',
    // Constantine's city as it stood in 362 (his column, a basilica, a plain wall), not the
    // kit's default, which is Justinian's with the great dome and the Theodosian walls
    set: sheet({ far: [{ kind: 'city', z: -400, h: 34, v: { city: 'constantinople', era: 'early' }, seed: 3 }] }),
    // reading along the roll: the sacrifice at the temple, then his letter and the teachers
    camera: { ...dolly({ from: [-6.5, 2.4, 10.5], to: [5.5, 2.3, 10.5], look: [[-6.5, 2.4, -3], [5.5, 2.2, -3]], t1: 13.6, fov: 38, ease: 'inOut' }), keep: [5.5, 5] },
    cast: [
      fig({ kit: 'temple-greek' }, [-8, 0, -12], { h: 8 }),
      fig({ kit: 'sun-disc', pose: 'turn' }, [-8, 9.4, -12.2], { h: 2.2, flat: true }),
      fig({ kit: 'altar', pose: 'burn' }, [-6, 0, -4], { h: 1.3 }),
      fig(JULIAN, [-7.6, 0, -3.6], { pose: 'raise', face: 1 }),
      fig({ kit: 'priest', seed: 3 }, [-4.2, 0, -3.8], { face: -1 }),
      fig({ kit: 'bull', v: { garland: true }, seed: 2 }, keys<Vec3>([0, [-1.2, 0, -4.4]], [6, [-3.0, 0, -4.4], 'out']), { face: -1, pose: keys<string>([0, 'walk'], [6, 'stand']), motion: { kind: 'walk', speed: 0.4 } }),
      // the letter, posted up over the schoolroom, and a teacher of Homer walking out of it to a church
      column(2.6, -3.3, 4.4, 21, { letter: true, y: 1.3 }),
      fig({ kit: 'scholar', seed: 14 }, keys<Vec3>([0, [5.2, 0, -3.4]], [7, [5.2, 0, -3.4]], [13.6, [8.2, 0, -3.6], 'linear']), { pose: keys<string>([0, 'stand'], [7, 'walk']), motion: { kind: 'walk', speed: 0.45 } }),
      fig({ kit: 'child', seed: 21 }, [4.6, 0, -3.2], { h: 1.25, pose: 'sit', face: 1 }),
      fig({ kit: 'child', seed: 22 }, [5.8, 0, -3.1], { h: 1.2, pose: 'sit', face: -1 }),
      fig({ kit: 'scroll', v: { open: true } }, [5.2, 0.38, -2.9], { h: 0.4 }),
      fig('church', [12, 0, -14], { h: 7, face: -1 }),
    ],
    fx: [fx('smoke', [-6, 1.4, -4], { size: 0.5, rise: 0.9, wind: 0.3, amount: 0.4, height: 6 })],
    captions: [
      title(0.6, 3.4, 'Constantinople, 362'),
      say(0.8, 6, 'As emperor, Julian reopens the temples and worships the old gods in public.'),
      quote(7.2, 5.9, 'Let them go to the churches of the Galileans to expound Matthew and Luke.', 'Julian, barring Christians from teaching the classics (Letter 36)'),
    ],
    still: 10,
    sources: ['Ammianus Marcellinus 22.5 and 22.10.7', 'Julian, Letter 36 (on teachers)', 'Theodosian Code 13.3.5', 'Julian, Hymn to King Helios'],
  }),

  stage('antioch', 14.4, {
    set: sheet({ far: [{ kind: 'hills', z: -800, h: 120, seed: 3 }] }),
    // along the roll: the grove at Daphne, held until the goose has come (a phone's narrow view keeps
    // the emperor and the priest in it), then the laughing city and the satire posted up
    camera: {
      keys: [k(0, view([-7.4, 2.3, 10.5], [-7.4, 2.2, -3], 38)), k(4.8, view([-7.4, 2.3, 10.5], [-7.4, 2.2, -3], 38)), k(14.4, view([8, 2.4, 10.5], [8, 2.4, -3], 38), 'inOut')],
      keep: [5.5, 4.5],
    },
    cast: [
      // Apollo's grove of cypresses at Daphne, his temple, the emperor waiting at the altar
      fig({ kit: 'temple-greek' }, [-10, 0, -14], { h: 7 }),
      fig('tree-cypress', [-13.5, 0, -9], { h: 8 }),
      fig('tree-cypress', [-5.2, 0, -10], { h: 9 }),
      fig('tree-cypress', [-3.6, 0, -12], { h: 7 }),
      fig(JULIAN, [-8.9, 0, -3.6], { face: 1 }),
      fig({ kit: 'altar' }, [-7.9, 0, -3.8], { h: 1.2 }),
      // the priest, with the city's whole offering under his arm
      fig({ kit: 'priest', seed: 7 }, keys<Vec3>([0, [-3.6, 0, -3.4]], [5, [-6.4, 0, -3.4], 'out']), { face: -1, pose: keys<string>([0, 'walk'], [5, 'stand']), motion: { kind: 'walk', speed: 0.6 } }),
      fig({ kit: 'julian-goose', seed: 2 }, keys<Vec3>([0, [-2.6, 0, -2.4]], [5, [-5.4, 0, -2.4], 'out']), { h: 0.75, face: -1, pose: keys<string>([0, 'walk'], [5, 'honk']), motion: { kind: 'walk', speed: 0.6 } }),
      // the city laughing at him
      army('crowd-person', [3.2, 0, -4.4], 9, { kind: 'stand', pose: 'point', rows: 2, gap: [0.9, 0.7], jitter: 0.5, seed: 31, variants: people(8, 60) }),
      fig({ kit: 'crowd-person', seed: 77 }, [1.4, 0, -3.6], { pose: 'cheer', motion: { kind: 'cheer', speed: 0.8 } }),
      // and his answer, posted up for them to read
      column(6.8, -3.4, 4.6, 33),
      fig({ kit: 'julian-head', v: { beard: 'long' }, seed: 6 }, [9.2, 2.2, -3.45], { h: 2.2, flat: true, face: -1 }),
      column(11.4, -3.4, 4.6, 34),
    ],
    captions: [
      title(0.6, 3.4, 'Antioch, 362'),
      say(0.8, 6.3, "For Apollo's feast at Daphne the priest has just one offering, a goose from home."),
      say(7.5, 6.4, "Antioch mocks his goat's beard. He answers in that satire, the *Misopogon*, the Beard-Hater."),
    ],
    still: 13,
    sources: ['Julian, Misopogon 361d-362b and 364b-c', 'Ammianus Marcellinus 22.12-14', 'John Malalas, Chronicle 13.19'],
  }),
];
