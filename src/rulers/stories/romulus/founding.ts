import { dolly, fig, k, keys, pushIn, quote, say, stage } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Scene } from '../../../stage/script';
import { ground, hill, KING, REMUS, rod, ROMULUS, SCREEN } from './shadow';

/**
 * the founding: the twins on their two hills and the birds that come to each, the furrow the
 * plough cuts round the Palatine, and the wall Remus jumps. the killing is not shown: the lamp
 * closes on the leap and opens on Romulus alone.
 */

const VULTURE: ArtRef = { kit: 'romulus-vulture', pose: 'glide' };

/**
 * a flight of vultures drifting in from one side to wheel over a hill, each bird its own puppet in
 * rows across the sky, so the six and the twelve can be counted (a crowd spreads its copies in
 * depth, which stacked them into one dark band)
 */
function flight(n: number, cols: number, from: readonly [number, number], centre: readonly [number, number], t0: number, t1: number, seed: number): CastSpec[] {
  const rows = Math.ceil(n / cols);
  const side = centre[0] > 0 ? 1 : -1;
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    // a loose flock: each row a little off the one above, each bird a little off its place
    const wob = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 0.5;
    const x = centre[0] + (col - (cols - 1) / 2) * 2.45 + (row % 2 ? 0.6 : -0.3) * side + wob * 0.45;
    const y = centre[1] + ((rows - 1) / 2 - row) * 1.45 + wob * 0.35;
    const z = -5 - (i % 3) * 0.3;
    // the near ones arrive first, the rest a beat behind
    const d = (side > 0 ? cols - 1 - col : col) * 0.12 + row * 0.18;
    const to: [number, number, number] = [x, y, z];
    const drift: [number, number, number] = [x - side * 0.6, y + 0.4, z];
    return fig(VULTURE, keys([0, [from[0], from[1], z]], [t0 + d, [from[0], from[1], z]], [t1 + d, to, 'out'], [18.6, drift, 'inOut']), {
      h: 0.95 + ((i * 7) % 3) * 0.07,
      turn: keys([0, side * 7], [t1 + d, -side * (3 + wob * 6), 'out'], [18.6, side * wob * 11, 'inOut']),
      show: [k(0, 0), k(t0 + d, 0), k(t0 + d + 0.6, 1)],
      motion: { kind: 'float', speed: 0.2 + (i % 4) * 0.03, amount: 0.3 },
      flat: true,
    });
  });
}

const PLOUGH_X = (t: number) => -6.4 + 0.5 * t;
const along = (dx: number, z: number, t1: number) => [k(0, [PLOUGH_X(0) + dx, 0, z] as const), k(t1, [PLOUGH_X(t1) + dx, 0, z] as const, 'linear')];

/** the end of the wall Remus jumps, and the huts of the new town behind it */
const WALL_END = fig({ kit: 'romulus-wall', v: { section: true } }, [0, 0, -1.2], { flat: true });
const TOWN = [fig({ kit: 'romulus-hut', pose: 'burn', seed: 3 }, [6.6, 0, -2.2], { h: 4 }), fig({ kit: 'romulus-hut', pose: 'burn', seed: 4 }, [11.5, 0, -2.3], { h: 4.4 })];

export const FOUNDING: readonly Scene[] = [
  // the augury: each twin on his hill, the sky over each, and the birds
  stage('vultures', 18.6, {
    chapter: 'Twelve vultures',
    set: SCREEN,
    camera: { ...pushIn({ pos: [0, 3.4, 21.5], look: [0, 4.3, -2], t1: 18.6, by: 0.06, fov: 36 }), keep: [19, 11] },
    cast: [
      hill(-160, { seed: 21, far: 420 }),
      hill(170, { seed: 22, far: 470, face: -1 }),
      // the Aventine on the left, the Palatine on the right
      // the near hills stand just behind the strip of ground and a little sunk, so its edge hides
      // their feet (their own lower edge drew a lit line across the dark ground)
      fig({ kit: 'romulus-hill', seed: 31 }, [-5.7, -0.45, -2.85], { h: 5.6, flat: true }),
      fig({ kit: 'romulus-hill', seed: 32 }, [5.7, -0.45, -2.75], { h: 5.6, flat: true, face: -1 }),
      fig(REMUS, [-5.7, 3.23, -2.8], { pose: keys([0, 'stand'], [6.8, 'raise']), face: 1 }),
      fig(ROMULUS, [5.7, 3.23, -2.7], { pose: keys([0, 'stand'], [9.6, 'raise']), face: -1 }),
      ...flight(6, 3, [-19, 13], [-5.1, 10.1], 6.6, 9.8, 6),
      ...flight(12, 4, [19, 13.5], [4.8, 9.9], 9.6, 12.8, 12),
      ...ground('grass', -2.6, 0, 21),
    ],
    captions: [
      say(0.8, 6, 'Who gets to found the city? Each brother climbs a hill and watches the sky.'),
      say(7.2, 5.1, 'Six vultures appear over Remus first. Then twelve wheel over Romulus.'),
      say(12.8, 5.7, 'Each claims the gods chose him. Plutarch says some people thought Romulus lied.'),
    ],
    sources: ['Livy 1.6.3-1.7.1', 'Plutarch, Romulus 9.4-9.5', 'Dionysius of Halicarnassus 1.86'],
    still: 14,
  }),

  // the furrow: the founder ploughs, and the wall rises out of the ground where he has passed
  stage('furrow', 15, {
    set: SCREEN,
    camera: { ...dolly({ from: [-6.2, 1.5, 10.6], to: [-1.6, 1.55, 10.2], look: [[-6.2, 1.45, -2], [-1.6, 1.5, -2]], t1: 15, fov: 34 }), keep: [12, 4.5] },
    cast: [
      hill(-80, { seed: 3 }),
      hill(150, { seed: 4, far: 380, face: -1 }),
      // the stretch already built, and the next rising out of the furrow behind the plough
      fig({ kit: 'romulus-wall', seed: 1 }, [-12.6, 0, -1.8], { flat: true }),
      fig({ kit: 'romulus-wall', seed: 2 }, keys([0, [-6.8, -2.1, -1.8]], [9.2, [-6.8, -2.1, -1.8]], [12.6, [-6.8, 0, -1.8], 'out']), { flat: true }),
      // the bull and the cow, yoked; the plough; and the founder behind it, his toga over his head
      fig({ kit: 'bull', seed: 2 }, along(2.9, -0.95, 15), { h: 1.8, pose: 'walk', motion: { kind: 'walk', speed: 0.5 } }),
      fig({ kit: 'romulus-plough', pose: 'cut' }, along(0, -0.5, 15), { flat: true }),
      fig({ kit: 'bull', seed: 1 }, along(2.45, -0.45, 15), { pose: 'walk', motion: { kind: 'walk', speed: 0.5 } }),
      fig({ kit: 'priest', seed: 4 }, along(-1.75, -0.3, 15), { pose: 'walk', motion: { kind: 'walk', speed: 0.5 } }),
      ...ground('grass', -2.6, 0, 23),
    ],
    captions: [
      say(0.6, 7, 'Romulus hitches a bull and a cow to a plow. The bronze blade cuts a furrow around the Palatine.'),
      say(8, 6.9, "The wall will follow that furrow. Romans celebrate this day, 21 April, as their city's birthday."),
    ],
    sources: ['Plutarch, Romulus 11-12', 'Livy 1.7.3', 'Tacitus, Annals 12.24', 'Ovid, Fasti 4.819-836'],
    still: 11,
  }),

  // the leap: Remus jeers at the little wall, runs at it and clears it
  stage('leap', 9.6, {
    set: SCREEN,
    camera: { ...pushIn({ pos: [0.6, 1.45, 10.4], look: [0.6, 1.4, -2], t1: 9.6, by: 0.08, fov: 34 }), keep: [10, 4] },
    cast: [
      hill(-120, { seed: 5 }),
      hill(140, { seed: 6, far: 360, face: -1 }),
      ...TOWN,
      WALL_END,
      fig(KING, [3.6, 0, -0.8], { face: -1 }),
      // Remus on his rod: the puppeteer's stick goes over the wall with him
      rod(keys([0, [-7.2, 1.02, -0.62]], [3.3, [-3.4, 1.02, -0.62], 'out'], [4.8, [-3.4, 1.02, -0.62]], [5.5, [-1.6, 1.02, -0.62], 'in'], [6.15, [-0.1, 2.97, -0.62], 'out'], [6.8, [1.3, 1.72, -0.62], 'in'], [7.05, [1.7, 1.02, -0.62], 'out']), -12, 4),
      fig(REMUS, keys([0, [-7.2, 0, -0.6]], [3.3, [-3.4, 0, -0.6], 'out'], [4.8, [-3.4, 0, -0.6]], [5.5, [-1.6, 0, -0.6], 'in'], [6.15, [-0.1, 1.95, -0.6], 'out'], [6.8, [1.3, 0.7, -0.6], 'in'], [7.05, [1.7, 0, -0.6], 'out']), {
        pose: keys([0, 'walk'], [3.3, 'point'], [4.8, 'run'], [7.05, 'stand']),
        turn: keys([0, 0], [5.4, 0], [6.15, -10, 'out'], [7.05, 4, 'in'], [7.6, 0]),
        motion: { kind: 'walk', speed: 1.1 },
      }),
      ...ground('grass', -2.6, 0, 25),
    ],
    captions: [
      say(0.6, 6.8, 'Remus laughs at the low wall. Who could it keep out? To prove his point, he jumps right over it.'),
    ],
    sources: ['Livy 1.7.2', 'Plutarch, Romulus 10.1-2', 'Ovid, Fasti 4.841-844'],
    still: 6.15,
  }),

  // the lamp opens again on Romulus alone at his wall
  stage('alone', 9.4, {
    into: { kind: 'iris', dur: 1.4 },
    set: SCREEN,
    camera: { ...pushIn({ pos: [1, 1.4, 9.6], look: [1, 1.35, -2], t1: 9.4, by: 0.12, fov: 34 }), keep: [9, 4] },
    cast: [hill(-120, { seed: 5 }), hill(140, { seed: 6, far: 360, face: -1 }), ...TOWN, WALL_END, fig(KING, [1.9, 0, -0.8], { face: -1 }), ...ground('grass', -2.6, 0, 25)],
    captions: [say(0.7, 3.6, 'Furious, Romulus kills his brother.'), quote(4.6, 4.6, 'So perish anyone else who leaps my walls.', 'Romulus as Livy tells it (1.7.2)')],
    sources: ['Livy 1.7.2', 'Plutarch, Romulus 10.2', 'Dionysius of Halicarnassus 1.87'],
    still: 6.6,
  }),
];
