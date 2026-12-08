import { card, fig, globe, k, keys, ride, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec2, Vec3 } from '../../../stage/script';
import { tablet } from './look';

/**
 * 216 and 217: the Parthian war on the globe; the ride out of Edessa in first person; the roadside,
 * told plainly as Dio tells it and never shown (his killer walks behind the rock where the emperor
 * has gone, and comes out running); then what came after, over his own coin.
 */

const ANTIOCH: Vec2 = [36.16, 36.2];
const EDESSA: Vec2 = [38.79, 37.16];
const ARBELA: Vec2 = [44.01, 36.19];
const CARRHAE: Vec2 = [39.03, 36.87];

// Martialis: a veteran of the guard by Dio, a centurion of the bodyguard by Herodian. drawn as an
// officer, the crest across his helmet and no shield or javelin: a legionary in marching kit was
// neither man's Martialis
const MARTIALIS: ArtRef = { kit: 'centurion', v: { shield: false }, seed: 94 };

// the roadside: the riderless horse, the rock he has stepped behind, the guard keeping its distance
const ROCK: Vec3 = [-3.6, 0, -7.4];

export const END: readonly Scene[] = [
  globe('parthia', 13, {
    chapter: 'The road to Carrhae',
    // the invasion, the road back to winter quarters and Carrhae all on the map at once
    still: 11.4,
    year: keys<number>([0, 216], [9.6, 217]),
    roman: 'citizenship-212ce',
    shots: [k(0, { at: [37.4, 36.4], d: 0.5 }), k(6, { at: [40.6, 36.6], d: 0.42 }, 'inOut'), k(13, { at: [39.4, 36.9], d: 0.3 }, 'inOut')],
    routes: [
      { id: 'invade', path: [ANTIOCH, EDESSA, [42.2, 36.9], ARBELA], from: 1.2, to: 6.8, ink: 'rome' },
      { id: 'winter', path: [ARBELA, [42.2, 36.9], EDESSA], from: 7.6, to: 10, ink: 'rome', dashed: true },
    ],
    marks: [
      { id: 'edessa', at: EDESSA, text: 'Edessa', glyph: 'city', from: 2 },
      { id: 'arbela', at: ARBELA, text: 'Arbela', glyph: 'battle', from: 6.4 },
      { id: 'carrhae', at: CARRHAE, text: 'Carrhae', glyph: 'dot', from: 10.6 },
    ],
    lit: [{ target: { polity: 'parthia' }, from: 0.6, ink: 'rival' }],
    names: 'story',
    captions: [
      say(0.6, 5.8, 'In 216 he asks to marry the Parthian king’s daughter. Refused, Dio says, he invades.'),
      say(6.8, 5.6, 'At Arbela he breaks open the Parthian kings’ tombs. He winters at Edessa.'),
    ],
    sources: ['Cassius Dio 79.1.1-3', 'Herodian 4.10-11', 'Historia Augusta, Caracalla 6.6 (the winter at Edessa)'],
  }),

  stage('road', 12.8, {
    into: { kind: 'dip', dur: 1 },
    still: 6,
    set: tablet({ far: [{ kind: 'hills', z: -700, h: 36, seed: 7 }, { kind: 'city', z: -1400, h: 30, v: { city: 'generic' }, seed: 9 }] }),
    // first person in the saddle, the guard riding with him
    camera: ride({ path: [[0, 0, 22], [0, 0, 0]], t1: 12.8, rig: 'ride', hold: [{ kit: 'hold-reins', pose: 'walk' }], eye: 2.5, ahead: 40, fov: 50, amount: 0.7 }),
    cast: [
      fig({ kit: 'horse-archer', v: { colour: 'grey' }, seed: 91 }, keys<Vec3>([0, [-4.6, 0, 14]], [12.8, [-4.6, 0, -8]]), { pose: 'walk', motion: { kind: 'walk', speed: 1.7 } }),
      // two of the guard ride just ahead and to the right, close enough in that an upright phone's
      // narrow view has them too: the caption says he rides with his guard
      fig({ kit: 'cavalry', v: { colour: 'bay' }, seed: 92 }, keys<Vec3>([0, [2.6, 0, 9]], [12.8, [2.6, 0, -13]]), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: 1.7 } }),
      fig({ kit: 'cavalry', v: { colour: 'black' }, seed: 93 }, keys<Vec3>([0, [4.6, 0, 3]], [12.8, [4.6, 0, -19]]), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: 1.7 } }),
      fig('rock', [-8, 0, -30], { h: 2.6 }),
      fig('bush', [7, 0, -44]),
      fig('tree-palm', [-16, 0, -70], { h: 12 }),
    ],
    captions: [
      title(0.6, 3.2, 'Near Carrhae, 8 April 217'),
      // short enough for three lines in first person on an upright phone
      say(1.0, 6.2, 'He rides out of Edessa with his guard, for the Moon’s temple at Carrhae.'),
      say(7.6, 4.8, 'On the way he dismounts, and steps aside to relieve himself.'),
    ],
    sources: ['Cassius Dio 79.5.4 (from Edessa)', 'Herodian 4.13.3-4 (the temple of the Moon)', 'Historia Augusta, Caracalla 6.6'],
  }),

  stage('roadside', 12.4, {
    still: 3,
    set: tablet({ far: [{ kind: 'hills', z: -700, h: 36, seed: 7 }, { kind: 'city', z: -1500, h: 34, v: { city: 'generic' }, seed: 9 }] }),
    camera: { ...dollyIn(), keep: [9.4, 4.6] },
    cast: [
      fig('rock', ROCK, { h: 2.6 }),
      fig('bush', [-1.8, 0, -7], { h: 1.4 }),
      // his horse, left standing by the road
      fig({ kit: 'horse', v: { colour: 'white', tack: true } }, [0.8, 0, -6.4], { face: -1 }),
      // the guard, turned away to give him room
      fig({ kit: 'horse-archer', v: { colour: 'grey' }, seed: 91 }, [4.4, 0, -8.8], { pose: 'stand' }),
      fig({ kit: 'cavalry', v: { colour: 'bay' }, seed: 92 }, [7, 0, -9.4], { pose: 'stand' }),
      fig({ kit: 'cavalry', v: { colour: 'black' }, seed: 93 }, [9.6, 0, -9], { pose: 'stand' }),
      // Martialis walks up in front of the horse, where we can see him, and goes behind the rock
      fig(MARTIALIS, keys<Vec3>([0, [5.0, 0, -6.9]], [3.6, [-0.6, 0, -5.7], 'linear'], [5.6, [-3.4, 0, -8.2], 'linear']), {
        face: -1,
        to: 5.8,
        pose: 'walk',
        motion: { kind: 'walk', speed: 2.1 },
      }),
      // and comes out running, the camera going with him; a rider of the guard wheels after him
      fig(MARTIALIS, keys<Vec3>([7.8, [-3.4, 0, -7.2]], [12.4, [-9.8, 0, -6.6], 'linear']), {
        from: 7.8,
        face: -1,
        pose: 'run',
        motion: { kind: 'run', speed: 1.4 },
      }),
      // with a spear in his hand, as Dio has it a javelin, not a bow
      fig({ kit: 'cavalry', v: { colour: 'grey' }, seed: 95 }, keys<Vec3>([7.8, [7.6, 0, -5.6]], [12.4, [-9.6, 0, -5.2], 'linear']), {
        from: 7.8,
        face: -1,
        pose: 'gallop',
        motion: { kind: 'gallop', speed: 2 },
      }),
    ],
    captions: [
      say(0.8, 6.4, 'A soldier, Julius Martialis, comes up as if to speak to him, and stabs him with a small dagger.'),
      say(7.4, 5, 'Martialis runs. A Scythian guard brings him down with a javelin, Dio says.'),
    ],
    sources: ['Cassius Dio 79.5.2-5', 'Herodian 4.13.1-6 (in his telling the German horsemen cut Martialis down)'],
  }),

  card('after', 13.2, {
    into: { kind: 'fade', dur: 1.4 },
    card: {
      title: 'Caracalla, 188 to 217',
      // the coin he brought in in 215, the antoninianus, worth two denarii with the silver of one and a half
      emblem: { kit: 'coin', v: { beard: 'stubble', hair: 'short', crown: 'radiate', nose: 'straight' } },
    },
    captions: [
      say(0.8, 6.4, 'His prefect Macrinus, who was behind the plot, becomes the first emperor who was never a senator.'),
      say(7.6, 5.4, 'Caracalla is 29. His baths stay open until the Goths cut the aqueducts in 537.'),
    ],
    sources: ['Cassius Dio 79.4-7 and 79.11-14', 'Procopius, Wars 5.19.13'],
  }),
];

/** the roadside's camera: a slow drift toward the rock from across the road, then along the road with the chase */
function dollyIn() {
  return {
    keys: [
      k(0, { pos: [1.8, 1.5, 4.6] as Vec3, look: [0.8, 1.9, -8] as Vec3, fov: 40 }),
      k(7.4, { pos: [1.2, 1.5, 4] as Vec3, look: [0.4, 1.9, -8] as Vec3, fov: 40 }, 'inOut'),
      k(12.4, { pos: [-7, 1.5, 3.6] as Vec3, look: [-8.6, 1.9, -8] as Vec3, fov: 40 }, 'inOut'),
    ],
  };
}
