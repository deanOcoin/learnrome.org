import { fadeIn, fadeOut, fig, k, keys, pushIn, quote, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, CameraSpec, Scene } from '../../../stage/script';
import { EMPEROR, FIELD, land } from './look';

/**
 * 79: the joke at the first touch of fever, the last effort to stand, told and not drawn past the
 * moment he is on his feet; then the coin his son had struck when the senate made him a god.
 */

const HELPER: ArtRef = { kit: 'citizen', seed: 23 };
const HELPER_2: ArtRef = { kit: 'citizen', seed: 41 };

// he rises from the couch as the caption says he must
const RISE = 8.4;

/** the god's coin: the head set a little high for a phone's lens, as the heads of 69 are */
function struck(dur: number): CameraSpec {
  return { ...pushIn({ pos: [0, -0.3, 10], look: [0, -0.3, 0], t1: dur, by: 0.06, fov: 30 }), keep: [5.4, 5.4] };
}

export const END: readonly Scene[] = [
  stage('standing', 15.6, {
    chapter: 'An emperor should die standing',
    // the Sabine hills behind, where he was born and where he dies, as the story's first coin has them
    set: land({ far: [{ kind: 'hills', z: -140, h: 15, seed: 3 }, { kind: 'mountains', z: -1500, h: 360, seed: 8 }] }, true),
    camera: { ...pushIn({ pos: [-0.2, 1.3, -1.6], look: [-0.2, 1.2, -6.4], t1: 15.6, by: 0.06, fov: 40 }), keep: [3.7, 3.7] },
    cast: [
      fig('couch', [0.5, 0, -7.2], { h: 1.3 }),
      // on the couch, then on his feet where he sat: the one fades as the other comes, quickly, so
      // he rises rather than doubles
      fig(EMPEROR, [0, 0.45, -7.0], { face: -1, pose: 'sit', show: [k(0, 1), ...fadeOut(RISE + 0.2, 0.5)] }),
      fig(EMPEROR, [-0.08, 0, -6.3], { face: -1, show: fadeIn(RISE - 0.1, 0.5), turn: keys<number>([0, 0], [RISE + 0.6, 0], [RISE + 2.2, 5, 'inOut']) }),
      // the two who hold him up, pressed close behind him on either side as he sags, their arms
      // hidden by him
      fig(HELPER, keys([0, [-2.1, 0, -6.7]], [RISE - 0.4, [-2.1, 0, -6.7]], [RISE + 1.4, [-0.44, 0, -6.7], 'out']), { face: 1, pose: keys<string>([0, 'stand'], [RISE - 0.4, 'walk'], [RISE + 1.4, 'stand']), motion: { kind: 'walk', speed: 1.0 } }),
      fig(HELPER_2, keys([0, [2.0, 0, -6.85]], [RISE - 0.2, [2.0, 0, -6.85]], [RISE + 1.6, [0.17, 0, -6.85], 'out']), { face: -1, pose: keys<string>([0, 'stand'], [RISE - 0.2, 'walk'], [RISE + 1.6, 'stand']), motion: { kind: 'walk', speed: 1.0 } }),
    ],
    captions: [
      title(0.4, 3.4, 'Aquae Cutiliae, June 79'),
      quote(0.8, 5.6, 'Dear me, I think I am becoming a god.', 'Vespasian at the first attack of his illness (Suetonius, Vespasian 23.4)'),
      say(7.2, 7, 'An emperor, he says, ought to die standing. Struggling to rise, he dies in the arms of the men holding him.'),
    ],
    still: 11,
    sources: ['Suetonius, Vespasian 23.4-24', 'Cassius Dio 66.17'],
  }),

  stage('divus', 13.4, {
    set: FIELD,
    camera: struck(13.4),
    cast: [fig({ kit: 'vespasian-head', v: { who: 'vespasian', legend: 'divus' } }, [0, 0, 0], { h: 3.9, flat: true })],
    captions: [
      say(0.8, 5.6, 'Titus succeeds him, the first emperor to follow his own father to the throne.'),
      say(6.8, 6.2, 'Rome votes the muleteer a god, and the mint strikes his head once more as *Divus Vespasianus*.'),
    ],
    sources: ['Suetonius, Vespasian 25 and Titus 6-11', 'Roman Imperial Coinage II, Titus: the coins of the deified Vespasian'],
  }),
];
