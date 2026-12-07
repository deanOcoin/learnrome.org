import { dolly, fig, fx, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Scene, Vec3 } from '../../../stage/script';
import { arrive, file, panel, some } from './altar';

/**
 * how it ended: a quiet death and two stone chests under the Janiculum, one for the king and one
 * for his books. then, five centuries on, one long frieze: the chests dug up, the books read, and
 * the books burned in front of the people.
 */

/** the funeral's pace, metres a second */
const PACE = 0.42;

/** one of the senators carrying the bier, walking at its pace */
function bearer(art: ArtRef, at: Vec3): CastSpec {
  return fig(art, at, { pose: 'walk', motion: { kind: 'walk', speed: PACE, dir: [1, 0, 0] } });
}

// cypresses, the trees Romans planted by their dead, on the slope of the Janiculum
const RIDGE = [
  fig('tree-cypress', [-11.5, 0, -13], { h: 9 }),
  fig('tree-cypress', [-8.2, 0, -16], { h: 11, face: -1 }),
  fig('tree-cypress', [-4.4, 0, -14], { h: 9.5 }),
  fig('tree-cypress', [8.4, 0, -15], { h: 10.5, face: -1 }),
];

export const BOOKS: readonly Scene[] = [
  stage('burial', 12.6, {
    chapter: 'The books',
    set: panel({ far: [{ kind: 'hills', z: -200, h: 30, seed: 7 }] }),
    camera: { ...dolly({ from: [-2.6, 1.6, 8], to: [2.4, 1.7, 7.6], look: [[-2.2, 1.7, -2], [2.6, 1.8, -2]], t1: 12.6, fov: 37 }), keep: [6, 4.6] },
    cast: [
      ...RIDGE,
      // on relief's ground line with the procession, which passes behind them (nearer, they floated
      // under the line and the captions, the second cut by the frame)
      fig('numa-arca', [2.2, 0, -1.8], { h: 1.1 }),
      fig({ kit: 'numa-arca', seed: 4 }, [4.6, 0, -2.0], { h: 1.1 }),
      // Plutarch's funeral: senators shoulder the bier, two on the near side and two beyond it, all
      // at one pace so the poles stay on their shoulders
      fig({ kit: 'numa-bier' }, [-1.2, 1.4, -2.75], { motion: { kind: 'walk', speed: PACE, dir: [1, 0, 0] } }),
      bearer({ kit: 'senator', seed: 31 }, [0.1, 0, -2.5]),
      bearer({ kit: 'senator', seed: 33 }, [-2.5, 0, -2.5]),
      bearer({ kit: 'senator', seed: 35, v: { age: 'old' } }, [0.4, 0, -3.0]),
      bearer({ kit: 'senator', seed: 37 }, [-2.2, 0, -3.0]),
      // and after it the priests he is said to have made
      ...file([{ kit: 'priest', seed: 3 }, ...some('numa-flamen', 2, 14), ...some('vestal', 3, 21), { kit: 'priest', v: { staff: true }, seed: 8 }], {
        x0: -3.8,
        z: -2.6,
        gap: 1.3,
        speed: PACE,
      }),
    ],
    captions: [
      say(0.8, 4.6, 'He dies of old age, past eighty, Plutarch says.'),
      say(5.8, 6.6, 'His books are buried beside him in a second stone chest. He has taught the priests what is in them.'),
    ],
    sources: ['Plutarch, Numa 21-22', 'Dionysius of Halicarnassus 2.76', 'Livy 1.21.5'],
    still: 7,
  }),

  // 181 BCE as one frieze, read left to right: the dig, the praetor reading, the fire
  // the camera comes to rest at 18.6 and holds on the fire while the last line is read
  stage('found', 19.2, {
    set: panel({ far: [{ kind: 'hills', z: -200, h: 30, seed: 7 }] }),
    camera: { ...dolly({ from: [-8.2, 1.6, 7.6], to: [7.6, 1.7, 7.2], look: [[-7.6, 1.6, -2.4], [8.2, 1.9, -2.4]], t1: 18.6, fov: 38 }), keep: [6, 4.6] },
    cast: [
      fig('tree-cypress', [-12.6, 0, -14], { h: 9.5 }),
      fig('tree-cypress', [-15.6, 0, -17], { h: 11, face: -1 }),
      // clear of the frame's left edge by the still (at -3 a sliver of it stood at the border)
      fig('tree-cypress', [-4.4, 0, -15], { h: 10.5 }),
      // the farm workers at the open chests
      fig({ kit: 'numa-arca', v: { lid: 'off' } }, [-8.6, 0, -3], { h: 1.15 }),
      fig({ kit: 'numa-arca', v: { lid: 'off', books: true }, seed: 4 }, [-5.4, 0, -3.3], { h: 1.15 }),
      fig({ kit: 'worker', seed: 3 }, [-10.6, 0, -2.2], { pose: 'work' }),
      fig({ kit: 'worker', seed: 9 }, [-3.4, 0, -2.4], { pose: 'stand', face: -1 }),
      fig('rock', [-11.6, 0, -3.4], { h: 0.7 }),
      // the praetor reads them, the scribe who owns the land at his side
      fig({ kit: 'numa-praetor', seed: 22 }, [0.4, 0, -2.4]),
      fig({ kit: 'scholar', seed: 5 }, [1.6, 0, -2.6], { face: -1 }),
      // the attendants carry the books to the fire in the Comitium, the people watching
      // (waiting to the praetor's right, clear of him and the scribe, and stopping short of the flames)
      arrive({ kit: 'scholar', seed: 11 }, [2.6, 0, -1.7], [5.2, 0, -1.7], 9.8, 16.2),
      arrive({ kit: 'scholar', seed: 13 }, [3.5, 0, -1.9], [6.1, 0, -1.9], 10.2, 16.6),
      fig({ kit: 'scroll', v: { open: false } }, [6.1, 0, -2.2], { h: 0.3 }),
      fig({ kit: 'scroll', v: { open: false }, seed: 2 }, [6.4, 0.22, -2.25], { h: 0.3, face: -1 }),
      fig({ kit: 'crowd-person', seed: 50 }, [9.0, 0, -4.4], { face: -1 }),
      fig({ kit: 'crowd-person', seed: 51 }, [10.0, 0, -4.0], { face: -1, pose: 'raise' }),
      fig({ kit: 'crowd-person', seed: 52 }, [10.3, 0, -4.5], { face: -1 }),
      fig({ kit: 'crowd-person', seed: 53 }, [11.4, 0, -3.9], { face: -1 }),
      fig({ kit: 'crowd-person', seed: 54 }, [12.4, 0, -4.3], { face: -1, pose: 'point' }),
      fig({ kit: 'crowd-person', seed: 55 }, [10.6, 0, -5.6], { face: -1 }),
      fig({ kit: 'crowd-person', seed: 56 }, [11.9, 0, -5.8], { face: -1 }),
    ],
    fx: [
      fx('fire', [7.2, 0, -2.6], { size: 1.7, width: 1.5, embers: 0.3, glow: 0.5 }),
      fx('smoke', [7.2, 1.6, -2.6], { size: 0.9, height: 14, amount: 0.35, wind: 0.4, rise: 0.9 }),
    ],
    captions: [
      title(0.6, 3.4, 'The Janiculum, 181 BCE'),
      say(1.2, 6.6, "Five centuries on, farm workers dig up two stone chests. One, inscribed as Numa's grave, is empty."),
      say(8.0, 6.6, 'The other holds fourteen books, Livy says. A praetor reads them and calls them a danger to religion.'),
      say(14.8, 4.4, 'The senate has them burned in the Comitium, in front of the people.'),
    ],
    sources: ['Livy 40.29', 'Plutarch, Numa 22', 'Pliny the Elder, Natural History 13.84-87'],
    still: 15.4,
  }),
];
