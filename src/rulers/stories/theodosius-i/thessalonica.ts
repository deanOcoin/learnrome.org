import { army, fadeIn, fadeOut, fig, fx, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, CameraKey, CastSpec, Key, Scene, Vec3 } from '../../../stage/script';
import { AMBROSE_FRONT, THEO_BARE, tablet } from './look';

/**
 * the turn, told with restraint: the stands of the hippodrome at Thessalonica full, soldiers filing
 * in, the stands empty; nothing of the killing is drawn. then Milan: the bishop's letter, and the
 * door as Theodoret tells it, in first person, the emperor walking up between his guards until
 * the bishop stands in his way; and the penance, the diadem laid on the floor.
 */

/* ------------------------------------------------------------------ the hippodrome */

/** a tier of the stands: people face on, as the base carves the crowd, each its own drawing */
function tier(y: number, z: number, n: number, seed: number, gone: number): CastSpec {
  const people: ArtRef[] = Array.from({ length: 6 }, (_, i) => ({ kit: 'crowd-front', v: { holding: i % 4 === 1 ? 'palm' : 'none' }, seed: seed + i }));
  return army('crowd-front', [0, y, z], n, { kind: 'stand', shape: 'line', gap: [0.8, 0], pose: 'sway', jitter: 0.12, seed, variants: people, show: fadeOut(gone, 2.2) });
}

/** a soldier filing in from one side to his place in the line, then standing */
function filing(x0: number, x1: number, t0: number, t1: number, seed: number): CastSpec {
  const face: 1 | -1 = x1 > x0 ? 1 : -1;
  return fig({ kit: 'guard-late', seed }, keys<Vec3>([0, [x0, 0, -6.4]], [t0, [x0, 0, -6.4]], [t1, [x1, 0, -6.4], 'out']), {
    pose: keys<string>([0, 'walk'], [t1, 'stand']),
    motion: { kind: 'walk', speed: 1.4 },
    face,
    show: fadeIn(t0, 0.3),
  });
}

/* ------------------------------------------------------------------ the door */

const DOOR_Z = -18;
// where the bishop stops on the steps, and where the emperor stops before him
const BISHOP_Z = DOOR_Z + 2.4;
const STOP_Z = BISHOP_Z + 4.4;
const STOP = 8.8;

/**
 * a slow walk up to the church on foot: each step a small dip of the head and a sway from side to
 * side, dying away as he slows and stops where the bishop bars the way
 */
function approach(): Key<CameraKey>[] {
  const z0 = -1.6;
  const out: Key<CameraKey>[] = [];
  // match the last footfall to the cross rising, without stopping at every step
  const step = STOP / 28;
  for (let t = 0; t <= STOP + 1e-6; t += step) {
    const u = Math.min(1, t / STOP);
    // walking at first, slowing to a stand
    const e = 1 - Math.pow(1 - u, 1.7);
    const z = z0 + (STOP_Z - z0) * e;
    const pace = 1 - u * u;
    const n = Math.round(t / step);
    const y = 1.7 - (n % 2 ? 0.03 : 0) * pace;
    const x = (n % 4 === 1 ? 0.035 : n % 4 === 3 ? -0.035 : 0) * pace;
    out.push(k(Math.round(t * 100) / 100, { pos: [x, y, z], look: [0, 2.45 - u * 1.05, DOOR_Z], fov: 50 }, t === 0 ? undefined : 'linear'));
  }
  out.push(k(16, { pos: [0, 1.71, STOP_Z - 0.25], look: [0, 1.32, DOOR_Z], fov: 48 }, 'inOut'));
  return out;
}

/**
 * his guard drawn up either side of the way to the door, a file down each side that the walk
 * passes between (an army's column runs across the way, not along it)
 */
const LINE = (x: number, face: 1 | -1, seed: number): CastSpec[] =>
  [-5.2, -7.2, -9.2].map((z, i) => fig({ kit: 'guard-late', v: { shield: 'imperial-purple' }, seed: seed + i }, [x, 0, z], { pose: 'stand', face }));

export const THESSALONICA: readonly Scene[] = [
  stage('circus', 15, {
    chapter: 'Thessalonica',
    // the soldiers drawn up before the full stands: while they still file in, a phone sees none
    still: 12,
    set: tablet(),
    camera: { keys: [k(0, { pos: [0, 2.1, 7.2], look: [0, 2.4, -10], fov: 40 }), k(15, { pos: [0, 2.3, 5.6], look: [0, 2.6, -10], fov: 39 }, 'inOut')], keep: [6.6, 5] },
    cast: [
      // the hippodrome's gallery above the stands, its arches carved on the wall and not cut through
      // it: the kit's circus has them as openings, which this look paints red, over these people
      fig('theodosius-i-stands', [0, 0, -46], { h: 13 }),
      // the stands: three tiers of people at the races, the back ones higher
      tier(2.7, -11.2, 16, 81, 13.4),
      tier(1.35, -10.4, 15, 91, 13.2),
      tier(0, -9.6, 14, 101, 13),
      // the soldiers file in from both ends and stand in a line before the stands
      ...[-1.1, -2.3, -3.5, -4.7].map((x, i) => filing(-14 - i * 1.4, x, 7.6 + i * 0.25, 10.8 + i * 0.25, 111 + i)),
      ...[1.1, 2.3, 3.5, 4.7].map((x, i) => filing(14 + i * 1.4, x, 7.8 + i * 0.25, 11 + i * 0.25, 121 + i)),
    ],
    fx: [fx('dust-cloud', [0, 0, -9], { width: 16, size: 2.4, amount: 0.4, drift: -0.6 }, { from: 12.4 })],
    captions: [
      title(0.6, 3.4, 'Thessalonica, 390'),
      say(1.0, 6.6, 'The garrison jails a charioteer. A riot breaks out and the crowd kills Butheric, the commander.'),
      say(8.0, 6.6, 'Furious, Theodosius orders reprisals. Theodoret says seven thousand summoned to the races are slaughtered.'),
    ],
    sources: ['Sozomen, Church History 7.25', 'Theodoret, Church History 5.17', 'Rufinus, Church History 11.18', 'Paulinus, Life of Ambrose 24'],
  }),

  stage('door', 16, {
    still: 11.6,
    set: tablet(),
    // first person: up the approach between his guards to the church, slowing to a stop
    camera: { keys: approach(), rig: { kind: 'stand', amount: 0.6 }, keep: [3.8, 4.4] },
    cast: [
      fig({ kit: 'theodosius-i-church', v: { door: 'shut' } }, [0, 0, DOOR_Z - 0.3], { h: 16 }),
      // the bishop is cut into the stone at the doorway, comes down to the steps, and holds up his cross
      fig(AMBROSE_FRONT, keys<Vec3>([0, [0, 0, DOOR_Z + 0.3]], [5.4, [0, 0, DOOR_Z + 0.3]], [8.6, [0, 0, BISHOP_Z], 'out']), {
        h: 2.5,
        pose: keys<string>([0, 'stand'], [8.8, 'raise']),
        show: fadeIn(4.4, 1),
        flat: true,
      }),
      ...LINE(-2.3, 1, 131),
      ...LINE(2.3, -1, 141),
    ],
    captions: [
      title(0.6, 3.4, 'Milan, 390'),
      quote(1.0, 6, 'I dare not offer the sacrifice if you intend to be present.', 'Ambrose, bishop of Milan, in a letter to Theodosius in his own hand (Letter 51.13)'),
      say(7.6, 7, "In Theodoret's account, written decades later, Ambrose stops the emperor at the church door."),
    ],
    sources: ['Ambrose, Letter 51 (Extra collectionem 11)', 'Theodoret, Church History 5.17-18', 'Neil McLynn, Ambrose of Milan (1994)'],
  }),

  stage('penance', 13.8, {
    into: { kind: 'fade', dur: 1.2 },
    still: 9,
    set: tablet(),
    // stood back far enough for the court and the people at the sides on a wide screen. the keep
    // is only the emperor, his diadem and the bishop, the look between the two of them: kept as
    // wide as the court, a phone drew the whole row as a thin band a fifth of the way up the stone
    camera: { keys: [k(0, { pos: [-0.7, 1.35, -0.2], look: [-0.5, 1.05, -9], fov: 40 }), k(13.8, { pos: [-0.55, 1.3, -1.0], look: [-0.5, 1.0, -9], fov: 39 }, 'inOut')], keep: [4.6, 3.2] },
    cast: [
      // the lattice screen before the altar, and the bishop come out in front of it, lamps either side
      fig('theodosius-i-rail', [0.9, 0, -10.4], { h: 2.3, flat: true }),
      fig(AMBROSE_FRONT, [0.9, 0, -9.4], { h: 2.6, pose: 'hold', flat: true }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' }, pose: 'burn', seed: 3 }, [-0.4, 0, -9.1], { h: 2.1 }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' }, pose: 'burn', seed: 4 }, [2.3, 0, -9.1], { h: 2.1 }),
      // the emperor on his knees without the diadem, which lies on the floor before him
      fig(THEO_BARE, [-1.9, 0, -8.2], { pose: 'kneel', face: 1 }),
      fig('theodosius-i-diadem', [-0.85, 0, -8.0], { h: 0.24 }),
      // his court behind him, standing
      fig({ kit: 'courtier-front', v: { tablion: true }, seed: 37 }, [-3.2, 0, -9.3], { h: 2.4, flat: true }),
      fig({ kit: 'courtier-front', v: { tablion: true }, seed: 38 }, [-3.9, 0, -9.6], { h: 2.4, flat: true }),
      // and the people of Milan at the other side
      army('crowd-front', [3.05, 0, -9.6], 2, { kind: 'stand', shape: 'line', gap: [0.7, 0], pose: 'stand', seed: 151, variants: [{ kit: 'crowd-front', seed: 152 }, { kit: 'crowd-front', seed: 153 }] }),
    ],
    // the famous retort about David ("you followed him in sin, follow him in repentance") is not in
    // Theodoret's text, only in later retellings. the letter makes the point in Ambrose's own words
    captions: [
      quote(0.8, 5.6, 'Are you ashamed, O Emperor, to do what the royal prophet David did?', 'Ambrose, in the same letter, on David’s repentance (Letter 51.7)'),
      say(6.8, 7, 'Without his imperial finery he does public penance. At Christmas Ambrose admits him to communion again.'),
    ],
    sources: ['Ambrose, Letter 51.7 (Extra collectionem 11)', 'Sozomen, Church History 7.25', 'Theodoret, Church History 5.17-18', 'Ambrose, On the Death of Theodosius 34', 'Augustine, City of God 5.26'],
  }),
];
