import { army, dolly, fig, fx, keys, pushIn, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { CLOAKED, tablet } from './look';

/**
 * the hook: a mason hacking a name out of a dedication to two emperors, the chisel's hollow
 * running along the line as he works his way along it, a step at a time. then who the emperor is:
 * born in Gaul, and named by Rome after the Gallic cloak he wore and handed out.
 */

// the dedication stands in the world, a panel low enough to work from the street; its third line is Geta's
const PANEL: Vec3 = [0, 2.2, -8];
const HACK0 = 1.2;
const HACK = 6.8;
const MZ = -7.5;
// the mason works at one place, steps along, works again: never sliding while he swings
const STATIONS: readonly (readonly [number, number, number])[] = [
  // [x, from, to]: where he stands and from when to when he works there; a second's walk between
  // (in 0.4 s the 1.6 m was a scurry)
  [-2.1, 1.0, 3.0],
  [-0.5, 4.0, 5.6],
  [1.1, 6.6, 8.2],
];

function masonAt(): ReturnType<typeof keys<Vec3>> {
  const out: [number, Vec3][] = [[0, [STATIONS[0][0], 0, MZ]]];
  STATIONS.forEach(([x, from, to]) => {
    out.push([from, [x, 0, MZ]], [to, [x, 0, MZ]]);
  });
  return keys<Vec3>(...out.map(([t, v], i) => (i > 1 && i % 2 === 1 ? ([t, v, 'inOut'] as const) : ([t, v] as const))));
}

function masonPose(): ReturnType<typeof keys<string>> {
  const out: [number, string][] = [[0, 'stand']];
  STATIONS.forEach(([, from, to], i) => {
    out.push([from, 'work']);
    out.push([to, i < STATIONS.length - 1 ? 'walk' : 'stand']);
  });
  return keys<string>(...out);
}

export const OPENING: readonly Scene[] = [
  stage('chisel', 12.6, {
    chapter: 'A name cut out',
    still: 8.8,
    set: tablet(),
    camera: { ...pushIn({ pos: [0, 1.9, 0.2], look: [0, 2.05, -8], t1: 12.6, by: 0.1, fov: 40 }), keep: [6.8, 4.6] },
    cast: [
      // the mason with his hammer and chisel, working his way along the line
      fig({ kit: 'worker', v: { tool: 'pick' }, seed: 9 }, masonAt(), { pose: masonPose(), face: 1, motion: { kind: 'walk', speed: 1.1 } }),
      // people in the street go by without looking up; the woman stops at the right, inside a wide
      // frame and just outside a phone's, so neither cuts her in half
      fig({ kit: 'citizen', seed: 31 }, keys<Vec3>([0, [-4.0, 0, -6.4]], [12.6, [-1.6, 0, -6.4]]), { pose: 'walk', motion: { kind: 'walk', speed: 0.34 } }),
      fig({ kit: 'citizen', v: { woman: true }, seed: 32 }, keys<Vec3>([0, [4.0, 0, -6.6]], [7, [2.75, 0, -6.6], 'linear']), { pose: keys<string>([0, 'walk'], [7, 'stand']), face: -1, motion: { kind: 'walk', speed: 0.35 } }),
    ],
    fx: [
      fx('caracalla-erasure', PANEL, { text: 'IMPP CAESS|M AVRELIO ANTONINO|ET P SEPTIMIO GETAE|AVGG', line: 2, start: HACK0, time: HACK, world: true, width: 5.2 }),
    ],
    captions: [
      title(0.6, 3.4, 'The Roman empire, 212 CE'),
      say(1.2, 5.6, 'All over the empire, masons are chiselling one name out of the stone.'),
      say(7.2, 5.2, 'The name is Geta’s. He was the emperor’s brother, and the emperor had him killed.'),
    ],
    sources: ['Cassius Dio 78.12.5-6', 'The Arch of Septimius Severus in the Forum, CIL VI 1033, among the many inscriptions with Geta cut out'],
  }),

  stage('cloak', 14, {
    chapter: 'The Gallic cloak',
    still: 9,
    set: tablet({ far: [{ kind: 'city', z: -500, h: 40, v: { city: 'rome' }, seed: 4 }] }),
    camera: { ...dolly({ from: [-1.4, 1.5, 3.2], to: [0.2, 1.5, 2.6], look: [[-1, 2.1, -8], [0.2, 2.1, -8]], t1: 14, fov: 38 }), keep: [8, 4.2] },
    cast: [
      fig('insula', [-14, 0, -30], { h: 13 }),
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [2, 0, -36], { h: 13 }),
      fig('insula', [16, 0, -32], { h: 12, face: -1 }),
      // he hands the cloaks out from a pile on a cart; the people already in theirs, hoods up and down
      fig('cart', [-3.9, 0, -7.8], { h: 1.6 }),
      fig('caracalla-cloaks', [-4.1, 0.95, -7.7], { h: 0.62 }),
      // a folded cloak over his hand, held out each time: with an empty hand he only pointed at them
      fig({ ...CLOAKED, v: { ...CLOAKED.v, giving: true } }, [-2.2, 0, -7], { pose: keys<string>([0, 'stand'], [2.4, 'point'], [6, 'stand'], [8.4, 'point'], [11.6, 'stand']) }),
      army({ kit: 'caracalla-cloaked', v: { who: 'man', hood: 'up' } }, [2.6, 0, -7.4], 7, {
        kind: 'stand',
        shape: 'line',
        gap: [1.05, 0.6],
        face: -1,
        seed: 33,
        variants: [
          { kit: 'caracalla-cloaked', v: { who: 'man', hood: 'up' } },
          { kit: 'caracalla-cloaked', v: { who: 'man', hood: 'down' } },
          { kit: 'citizen', v: { woman: true } },
          { kit: 'caracalla-cloaked', v: { who: 'man', hood: 'up' } },
        ],
      }),
      fig({ kit: 'citizen', seed: 34 }, [-0.5, 0, -6.6], { pose: keys<string>([0, 'walk'], [2.6, 'raise'], [6, 'stand']), face: -1 }),
    ],
    captions: [
      say(0.8, 6.4, 'He is born in 188 at Lugdunum in Gaul, where his father is governor, and named Bassianus.'),
      say(7.6, 6, 'Rome nicknames him Caracalla, after the long hooded Gallic cloak he wears and hands out.'),
    ],
    sources: [
      'Cassius Dio 79.3.3 and 79.6 (his age)',
      'Epitome de Caesaribus 21.1-2 (born at Lugdunum, named for his grandfather, the cloaks)',
      'Aurelius Victor, On the Caesars 21.1',
      'Historia Augusta, Caracalla 9.7-8 and Severus 3.8-9',
      'Anthony Birley, Septimius Severus: The African Emperor (1988)',
    ],
  }),
];

