import { army, fig, k, keys, quote, say, stage, title, view } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { CINEAS, GREEK, OLD_WOMAN, PIKEMAN, PYRRHUS_ROBE, PYRRHUS_RIDER, PYRRHUS_SHIELD, room, streets, WOMAN } from './look';

/**
 * the hook: the end first, a tile lifted over a street in Argos. then who he was: Alexander's
 * second cousin, copying him where it counted (Plutarch, Pyrrhus 8), and the talk with Cineas
 * about what comes after the conquests, which Plutarch tells as a joke on him (Pyrrhus 14).
 */

// her house: the roof she stands on is 0.86 of its height up, a third of the way along it
const HOUSE_AT: Vec3 = [-0.4, 0, -10.4];
const HOUSE_H = 5.4;
const ROOF: Vec3 = [HOUSE_AT[0] - HOUSE_H * 1.5 * (0.5 - 1 / 3), HOUSE_H * 0.863, HOUSE_AT[2] + 0.1];

export const OPENING: readonly Scene[] = [
  stage('tile', 10, {
    chapter: 'A tile in Argos',
    still: 7.5,
    set: streets(),
    // up from the fight in the street to the roof over it, where she lifts the tile. a phone's tall
    // view keeps the fight below her at the end
    camera: {
      keys: [k(0, view([1, 1.2, 0.6], [1.2, 1.6, -8.4], 40)), k(1.6, view([1, 1.2, 0.6], [1.2, 1.6, -8.4], 40)), k(10, view([-1.5, 5.3, -4.7], [-1.75, 5.75, -10.3], 38), 'inOut')],
      keep: [3.2, 3],
    },
    cast: [
      fig({ kit: 'pyrrhus-house', seed: 1 }, HOUSE_AT, { h: HOUSE_H }),
      fig({ kit: 'pyrrhus-house', seed: 2 }, [9.6, 0, -16], { h: 5.8, face: -1 }),
      fig({ kit: 'pyrrhus-house', seed: 3 }, [-10.4, 0, -15.4], { h: 5.6 }),
      fig(OLD_WOMAN, ROOF, { pose: keys([0, 'stand'], [5.6, 'lift']) }),
      // the other women on the roofs, watching
      fig({ ...WOMAN, seed: 7 }, [8.2, 4.9, -16.1], { face: -1, pose: 'watch' }),
      fig({ ...WOMAN, v: { veil: false }, seed: 9 }, [-11.2, 4.8, -15.5], { pose: 'mourn' }),
      // in the street, the king on his horse and the young Argive who has wounded him
      fig(PYRRHUS_RIDER, [2.6, 0, -8.4], { pose: 'rear', face: -1 }),
      fig({ ...GREEK, seed: 11 }, [0.2, 0, -8.1], { pose: 'fight' }),
      army(PIKEMAN, [-5.4, 0, -8.8], 4, { kind: 'stand', pose: 'fight', shape: 'line', gap: [1.1, 0], seed: 4 }),
    ],
    captions: [title(0.5, 3.2, 'Argos, 272 BCE'), say(1.1, 7, 'An old woman looks down from a roof in Argos. Her son is fighting a king. She lifts a tile.')],
    sources: ['Plutarch, Pyrrhus 34', 'Pausanias 1.13.8'],
  }),

  stage('cousin', 15, {
    chapter: "Alexander's cousin",
    into: { kind: 'turn', dur: 1.2 },
    still: 5,
    set: streets({ sky: { preset: 'morning' }, ground: { kind: 'dry' }, far: [{ kind: 'hills', z: -380, h: 24, seed: 11 }, { kind: 'mountains', z: -2600, h: 200, seed: 2 }], light: { from: 'left' } }),
    // the pot turns: the camera keeps pace with the king as he goes from the statue to his war
    camera: {
      keys: [k(0, view([-1, 1.1, 0.2], [-1.2, 1.5, -9], 40)), k(6.2, view([-0.4, 1.1, 0.2], [-0.5, 1.45, -9], 40), 'inOut'), k(15, view([6.8, 1.1, 0.4], [7, 1.4, -9], 40), 'inOut')],
      keep: [4.6, 4.2],
    },
    cast: [
      // Alexander in bronze on his pedestal, the spear raised, as Lysippus made him
      fig({ kit: 'statue-hero', v: { holds: 'spear' } }, [-2.8, 0, -12], { h: 4.8 }),
      // the king looks up at him, then turns and goes to war at the head of his men
      fig(PYRRHUS_SHIELD, [0, 0, -7.6], { face: -1, show: keys([0, 1], [6.6, 0, 'hold']) }),
      // a steady pace, as his men keep (eased, he would reach three times theirs mid-way)
      fig(PYRRHUS_SHIELD, keys<Vec3>([6.6, [0, 0, -7.6]], [15, [7.4, 0, -7.6], 'linear']), { pose: 'march', motion: { kind: 'march', speed: 0.9 }, show: keys([0, 0], [6.6, 1, 'hold']) }),
      // his men march in from the left while he looks, so they come up behind him rather than
      // appearing there (at 6.6 they stand where they used to begin: -12.54 + 0.9 x 6.6 = -6.6)
      army(PIKEMAN, [-12.54, 0, -9.2], 8, { kind: 'march', rows: 2, gap: [1.2, 1.1], speed: 0.9, seed: 21 }),
      army({ ...GREEK, seed: 5 }, [-12.6, 0, -8.6], 4, { kind: 'march', shape: 'line', gap: [1.3, 0], speed: 0.9, seed: 22, from: 6.6 }),
    ],
    captions: [
      say(0.8, 6, 'At twelve Pyrrhus first takes the throne of Epirus. Alexander the Great is his second cousin.'),
      say(7.2, 7, "Kings imitate Alexander's purple and the tilt of his head. Pyrrhus fights like him, Plutarch says."),
    ],
    sources: ['Plutarch, Pyrrhus 1-4 and 8', 'Justin 17.3'],
  }),

  stage('cineas', 17, {
    chapter: 'Then we shall rest',
    into: { kind: 'turn', dur: 1.2 },
    still: 14.5,
    set: room(),
    // the two at their wine; when the king has made his plan, the camera drifts to Cineas for his
    // question
    camera: {
      keys: [k(0, view([-0.05, 0.72, 0.6], [0.1, 0.78, -4.2], 38)), k(11.6, view([0.08, 0.72, 0.4], [0.14, 0.78, -4.2], 38), 'inOut'), k(14, view([0.18, 0.72, 0.3], [0.22, 0.8, -4.2], 38), 'inOut'), k(17, view([0.2, 0.72, 0.22], [0.24, 0.8, -4.2], 38), 'inOut')],
      // the king's stool and Cineas's back both inside a phone's width, with room to spare: at 4.3
      // the king's back sat on the edge at the punchline
      keep: [4.7, 2],
    },
    cast: [
      // the king and his envoy at their wine, the jar between them and a boy with the jug
      fig(PYRRHUS_ROBE, [-1.3, 0, -4], { pose: 'sit' }),
      fig(CINEAS, [1.55, 0, -4], { pose: 'sit', face: -1 }),
      fig('amphora', [0.12, 0, -4.4], { h: 1.15 }),
      fig({ kit: 'child', seed: 3 }, [0.75, 0, -5], { face: -1 }),
      fig({ kit: 'lampstand', pose: 'burn', seed: 2 }, [-3.2, 0, -5.4]),
      fig({ kit: 'lampstand', pose: 'burn', seed: 3 }, [3.6, 0, -5.6]),
    ],
    captions: [
      say(0.6, 6.8, 'His adviser Cineas asks what comes after Rome falls. All Italy, says Pyrrhus. Then Sicily, Carthage, Greece.'),
      quote(7.8, 4.6, 'Then, my friend, we shall rest, and drink every day, and talk.', 'Pyrrhus as Plutarch tells it, laughing (Pyrrhus 14)'),
      quote(13.2, 3.8, 'What stops us doing that now?', 'Cineas (Plutarch, Pyrrhus 14)'),
    ],
    sources: ['Plutarch, Pyrrhus 14'],
  }),
];
