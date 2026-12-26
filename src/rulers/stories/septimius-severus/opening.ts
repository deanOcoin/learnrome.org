import { crowd, dolly, fig, layers, morning, pushIn, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { backWall, lamp, room, tondo } from './look';

/**
 * the hook: the round panel as it survives, a lamp moving light over four faces and the place
 * where the fifth should be; then the African port where the father was born.
 */

const PANEL_LAMP = lamp([-2.9, 0, -5.2], 2, 0.75);

export const OPENING: readonly Scene[] = [
  stage('tondo', 13.6, {
    chapter: 'The painted panel',
    set: room({ fog: { density: 0.35 }, weather: { kind: 'dust', amount: 0.15 } }),
    // in to the four faces, ending on the scraped one
    camera: { ...pushIn({ pos: [0.2, 2.75, 3.2], look: [-0.15, 2.7, -6], t1: 13.6, by: 0.4, fov: [40, 38] }), keep: [3.6, 3.6] },
    cast: [backWall(-6.5, 'black'), tondo([0, 1.05, -6], 3.3, { face: 'scraped', age: 'old' }), PANEL_LAMP.cast],
    fx: [PANEL_LAMP.light],
    captions: [
      say(0.8, 6.4, 'A painter working around 200 fits an emperor, his wife and both their sons onto this round panel.'),
      say(7.6, 5.7, "Someone has scraped away one boy's face. The father is Septimius Severus."),
    ],
    still: 9,
    sources: ['The Severan tondo, tempera on wood, about 200 (Antikensammlung, Berlin)', 'Eric R. Varner, Mutilation and Transformation: Damnatio Memoriae and Roman Imperial Portraiture (2004)'],
  }),

  stage('lepcis', 12.4, {
    chapter: 'Africa',
    into: { kind: 'fade', dur: 1.2 },
    set: morning({
      ground: { kind: 'stone', tint: 'limestone' },
      far: layers(['sea', -260], ['hills', -900]),
      light: { from: 'right', strength: 1.05 },
    }),
    camera: { ...dolly({ from: [-7, 2.4, 14], to: [3, 2.2, 12], look: [[-4, 4, -20], [3, 4.5, -20]], t1: 12.4, fov: 42 }), keep: [22, 12] },
    cast: [
      fig('harbour', [0, 0, -28], { h: 12 }),
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [-14, 0, -44], { h: 16 }),
      fig({ kit: 'tree-palm', pose: 'sway', seed: 3 }, [-11, 0, -14], { h: 11 }),
      fig({ kit: 'tree-palm', pose: 'sway', seed: 5 }, [10.5, 0, -15], { h: 12.5 }),
      fig({ kit: 'tree-palm', pose: 'sway', seed: 8 }, [16, 0, -24], { h: 10 }),
      fig({ kit: 'merchant', seed: 4 }, [9, -0.4, -60], { h: 9, motion: { kind: 'float', speed: 0.2, amount: 0.15 } }),
      crowd('crowd-person', [0, 0, -9], 9, { spread: 2.6, seed: 145 }),
    ],
    captions: [
      title(0.6, 3.4, 'Lepcis Magna, 145'),
      say(1, 6.7, "He's born in a wealthy port on the African coast. His family is an old one, of Punic descent."),
      say(8.1, 3.9, "By 193 he's governor of a Danube province."),
    ],
    sources: ['Historia Augusta, Severus 1-4', 'Cassius Dio 74.14.3-4', 'Anthony Birley, Septimius Severus: The African Emperor (1988), chapters 1-2'],
  }),
];
