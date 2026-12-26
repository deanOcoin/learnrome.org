import { aside, dolly, far, fig, k, keys, say, stage, title, view } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';
import { drawing, hall, lamp, man, outdoors, paintedWall, SERVIUS, TARQUIN, tomb, torchlight, TULLIA } from './look';

/**
 * the hook in a painted tomb at Tarquinii, then the seizure of the throne: Servius in the senate
 * house, and his daughter's carriage on the way home. the killing and the body are never shown:
 * the words say what happened, the picture stops at the driver pulling up.
 */

// the street runs across the view; the carriage drives in from the left, stops as the words come
// to the body in the road, and goes on
const STOP = 8.2;
const ON = 13.4;
const STREET_DUR = 18.7;

/**
 * a place riding with the carriage: dx along the street, y up, dz across it. it rolls at a steady
 * walking pace, slows over the last second into the stop and gathers pace again after it, so the
 * team's stride keeps up with the ground under it
 */
const ride = (dx: number, y: number, dz: number) =>
  keys<Vec3>(
    [0, [-12 + dx, y, -5 + dz]],
    [STOP - 1.2, [-2.42 + dx, y, -5 + dz], 'linear'],
    [STOP, [-1.6 + dx, y, -5 + dz], 'out'],
    [ON, [-1.6 + dx, y, -5 + dz]],
    [ON + 1.2, [-0.63 + dx, y, -5 + dz], 'in'],
    [STREET_DUR, [6 + dx, y, -5 + dz], 'linear'],
  );

/** the carriage, its team, its driver and Tullia, all moving as one */
function carriage(): CastSpec[] {
  const horse = (dx: number, dz: number, colour: string, seed: number): CastSpec =>
    fig({ kit: 'horse', v: { colour }, seed }, ride(dx, 0, dz), {
      pose: keys<string>([0, 'walk'], [STOP - 0.5, 'rear'], [STOP + 1.3, 'stand'], [ON, 'walk']),
      motion: { kind: 'walk', speed: 1.45 },
    });
  const driver = man('driver', 41);
  const seat = (from: number, to: number, face: 1 | -1, pose: string): CastSpec => fig(driver, ride(1.05, 0.86, -0.08), { h: 2, face, pose, show: drawing(from, to < STREET_DUR ? to : undefined) });
  // a bare team (the kit has no harness, and a saddle says riding horse), near enough that the
  // pole runs in behind the near horse
  return [
    horse(3.45, -0.7, 'white', 1),
    fig({ kit: 'tarquin-the-proud-carriage' }, ride(0, 0, 0), { pose: keys<string>([0, 'roll'], [STOP, 'still'], [ON, 'roll']) }),
    horse(2.6, 0.35, 'bay', 2),
    // Tullia stands in the box under the hood
    fig(TULLIA, ride(-0.3, 0.86, -0.12), { h: 2.05, face: 1, pose: keys<string>([0, 'stand'], [STOP + 1.6, 'point'], [ON + 0.6, 'stand']) }),
    // the driver sits up front, turns round to her when he pulls up, and turns back to drive on
    seat(0, STOP - 0.4, 1, 'stand'),
    seat(STOP - 0.4, ON - 0.2, -1, 'point'),
    seat(ON - 0.2, STREET_DUR, 1, 'stand'),
  ];
}

const TORCH = [lamp([-4.4, 0, -6.4], 1), lamp([5, 0, -6.6], 2)];

export const THRONE: readonly Scene[] = [
  // the hook: the painted wall of a tomb, a torch moving along it
  stage('tomb', 13.8, {
    chapter: 'A king from Tarquinii',
    into: { kind: 'fade', dur: 1.2 },
    set: tomb(),
    camera: { ...dolly({ from: [-2.2, 2.7, 3.2], to: [2.2, 2.8, 2], look: [[-2.4, 2.9, -10], [2.4, 3, -10]], t1: 13.8, fov: 40 }), keep: [9, 5] },
    cast: [...paintedWall([0, 0, -10], 'dancers', 6)],
    fx: [torchlight(keys<Vec3>([0, [-5.5, 2.6, -8.6]], [13.8, [4.5, 2.8, -8.6], 'inOut']), 0.75)],
    captions: [
      title(0.6, 3.4, 'Tarquinii, in Etruria'),
      say(1.2, 6.1, 'Look inside an Etruscan tomb at Tarquinii. On the walls people feast, play music and dance.'),
      say(7.4, 6.3, "Tradition puts the family of Rome's last king here. The Romans remember him as a tyrant."),
    ],
    sources: ['Livy 1.34', 'Dionysius of Halicarnassus 3.46-48', 'the painted tombs of Tarquinia (the Tomb of the Leopards and the Tomb of the Triclinium, about 480 to 470 BCE)'],
  }),

  // the senate house: the son-in-law on the throne, the old king coming in to stop him
  stage('throne', 14.7, {
    into: { kind: 'dip' },
    set: hall(),
    camera: { ...dolly({ from: [-0.6, 1.45, 3.6], to: [0.4, 1.5, 2.8], look: [[0, 1.55, -6], [0.8, 1.55, -6]], t1: 14.7, fov: 38 }), keep: [5.2, 3.4] },
    cast: [
      ...paintedWall([0, 0, -10], 'feast', 5.2, 2),
      // the senators on their benches along the back
      ...[-4.4, -3.2, -2, 3.8, 5].map((x, i) => fig(man('noble', 50 + i, { seat: 'stool' }), [x, 0, -7.6], { pose: 'sit', face: x < 0 ? 1 : -1 })),
      // the throne near the middle, so a phone keeps both men clear of the frame's edges
      fig({ ...TARQUIN, v: { ...TARQUIN.v, seat: 'throne' } }, [1.75, 0, -5.4], { pose: 'sit', face: -1 }),
      // Servius waits out of sight and hurries in with the words that say so, at a steady pace
      // his stride keeps up with, slowing only in the last second
      fig(SERVIUS, keys<Vec3>([0, [-7.4, 0, -4.8]], [6.6, [-7.4, 0, -4.8]], [9.8, [-1.48, 0, -4.8], 'linear'], [10.8, [-0.55, 0, -4.8], 'out']), { pose: keys<string>([0, 'walk'], [10.8, 'point']), motion: { kind: 'walk', speed: 1.85 } }),
      ...TORCH.map((t) => t.cast),
    ],
    fx: TORCH.map((t) => t.light),
    captions: [
      title(0.6, 3.4, 'Rome, 534 BCE'),
      say(1.0, 6.3, "Livy tells it this way. Tarquin sits down in the senate house on his father-in-law's throne."),
      say(7.5, 6.6, 'In rushes old King Servius. Tarquin flings him down the steps, then orders his murder in the street.'),
    ],
    sources: ['Livy 1.46-48', 'Dionysius of Halicarnassus 4.38-39'],
    still: 11.6,
  }),

  // the street: the carriage, the driver pulling up, and the order to drive on. nothing in the road is drawn
  stage('street', STREET_DUR, {
    into: { kind: 'dip' },
    set: outdoors({ preset: 'dusk', sun: { az: -60, el: 6 } }, { far: [far('hills', -420, { seed: 6 }), far('hills', -1300, { seed: 9 })] }),
    camera: {
      // the camera keeps pace with the carriage, waits with it, and lets it go
      keys: [
        k(0, view([-7, 1.4, 4.4], [-7.2, 1.7, -5], 38)),
        k(STOP + 0.6, view([-0.8, 1.4, 4], [-0.5, 1.75, -5], 38), 'inOut'),
        k(ON, view([-0.4, 1.45, 3.4], [-0.2, 1.75, -5], 38), 'linear'),
        k(STREET_DUR, view([3.4, 1.5, 3.6], [4.2, 1.8, -5], 38), 'inOut'),
      ],
      keep: [9, 4.4],
    },
    cast: [
      fig('house-greek', [-13, 0, -20], { h: 6 }),
      fig({ kit: 'house-greek', seed: 2 }, [-1, 0, -24], { h: 6.5, face: -1 }),
      fig({ kit: 'house-greek', seed: 3 }, [12, 0, -21], { h: 6 }),
      fig('tree-cypress', [-7, 0, -16], { h: 9 }),
      fig({ kit: 'tree-cypress', seed: 2 }, [6, 0, -17], { h: 10 }),
      ...carriage(),
    ],
    captions: [
      say(0.8, 6.2, 'Tullia, daughter of Servius and wife of Tarquin, drives to the Forum to hail the new king first.'),
      say(7.4, 6.3, "On her way home she sees her father's body in the road and orders the driver over it."),
      aside(14.1, 4.1, "From then on, Livy says, it's the Wicked Street."),
    ],
    sources: ['Livy 1.48.5-7', 'Dionysius of Halicarnassus 4.39', 'Ovid, Fasti 6.587-610'],
    still: 10.2,
  }),
];
