import { army, dolly, far, fig, fx, globe, ground, k, pushIn, say, stage } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { boards, curtainUp, GUARD, guards, MAESA, PRIEST, STONE, storyteller } from './look';

/**
 * act one: the stone and its dancing priest at Emesa, the grandmother's money and the legion's
 * dawn, and the battle near Antioch on the globe.
 */

const HOOK_CAM: Vec3 = [-0.3, 1.55, 7.4];
const HOOK_DESK = storyteller([-2.4, 0, 0.3], { lit: 0.35, lamp: 'behind' });

const EMESA: Vec2 = [36.71, 34.73];
const RAPHANEA: Vec2 = [36.33, 34.98];
const ANTIOCH: Vec2 = [36.16, 36.2];
const NICOMEDIA: Vec2 = [29.92, 40.77];
const ROME: Vec2 = [12.49, 41.89];

export const RISE: readonly Scene[] = [
  // the hook: the purple curtain rises on a black stone in one shaft of light, and the boy dances in
  stage('stone', 14.4, {
    chapter: 'The priest of Emesa',
    set: boards({ light: { from: 'left', strength: 1.25 } }),
    camera: { ...pushIn({ pos: HOOK_CAM, look: [-0.1, 1.5, -2.4], t1: 14.4, by: 0.2, fov: 36 }), keep: [5.4, 3.6] },
    cast: [
      fig(STONE, [0, 0, -2.6], { h: 3.2 }),
      fig({ kit: 'altar', pose: 'burn' }, [-1.5, 0, -1.7], { h: 1.1 }),
      fig({ kit: 'altar', pose: 'burn', seed: 2 }, [2.1, 0, -1.6], { h: 1.1 }),
      // he dances in from the wings to music, as the soldiers saw him at the altars (Herodian 5.3.8)
      fig(PRIEST, [k(0, [5.6, 0, -0.9]), k(4.2, [5.6, 0, -0.9]), k(8.2, [1.3, 0, -0.8], 'out'), k(11.2, [0.8, 0, -0.7], 'inOut'), k(14.4, [1.2, 0, -0.8], 'inOut')], {
        pose: [k(0, 'walk'), k(8.2, 'cheer')],
        face: -1,
        motion: { kind: 'bob', speed: 1.4, amount: 0.035 },
      }),
      fig({ kit: 'musician', seed: 6 }, [3.7, 0, -3.4], { face: -1, motion: { kind: 'bob', speed: 1.4, amount: 0.02 } }),
      ...HOOK_DESK.cast,
    ],
    fx: [
      curtainUp(HOOK_CAM, { ahead: 4.6, width: 16, height: 9, delay: 0.5, time: 2.8 }),
      fx('light-shaft', [0, 9, -2.6], { angle: 4, length: 9.4, width: 2.2, shafts: 1, strength: 0.75, colour: 'footlight' }),
      fx('glow', [0, 1.6, -2.4], { size: 3.6, colour: 'footlight', strength: 0.45, flicker: 0.1 }),
      // the sun behind its stone: a slow gold halo on the backcloth
      fx('glow', [0, 2.3, -3.4], { size: 6.5, colour: 'gold-light', strength: 0.32, flicker: 0.04 }),
      fx('glow', [-1.5, 1.3, -1.7], { size: 1.8, colour: 'fire', strength: 0.55, flicker: 0.45 }),
      fx('glow', [2.1, 1.3, -1.6], { size: 1.8, colour: 'fire', strength: 0.55, flicker: 0.45 }),
      ...HOOK_DESK.fx,
    ],
    captions: [
      say(1.6, 6.6, 'At Emesa in Syria the sun god Elagabal is a black stone. They say it fell from the sky.'),
      say(8.6, 5.7, "The boy dancing here is his high priest. He's fourteen. Soon he'll rule Rome."),
    ],
    sources: ['Herodian 5.3.2-8', 'Cassius Dio 79.30-31'],
    still: 10,
  }),

  // the legion's camp by night: the grandmother, her gold, and the boy among the soldiers
  stage('raphanea', 14.4, {
    set: {
      sky: { preset: 'night', stars: 0.8, moon: { az: -30, el: 20, phase: 0.6 } },
      ground: ground('dry'),
      far: [far('camp', -70, { h: 5 }), far('hills', -600, { seed: 4 })],
      fog: { density: 0.26 },
      light: { from: 'right', strength: 1.2 },
    },
    // in close on the grandmother and her open chest, then along to the soldiers as they hail him
    camera: { ...dolly({ from: [-2.4, 1.45, 5.4], to: [0.3, 1.6, 5.7], look: [[-1.5, 1.2, -2], [-0.7, 1.4, -2.4]], t1: 14.4, fov: 36 }), keep: [4.8, 2.9] },
    cast: [
      fig({ kit: 'tent', v: { kind: 'command' } }, [-7.5, 0, -10]),
      fig({ kit: 'tent' }, [6.5, 0, -12], { face: -1 }),
      fig('eagle-standard', [3.4, 0, -5.4], { h: 3.4 }),
      // the legion, won over: they cheer as the second line says they hail him
      { ...army(GUARD, [1.6, 0, -4.4], 14, { kind: 'stand', pose: 'stand', shape: 'arc', gap: [1.1, 1], jitter: 0.3, face: -1, seed: 7, variants: guards(5) }), pose: [k(0, 'stand'), k(9.6, 'cheer')] },
      fig(MAESA, [-1.9, 0, -2.2], { face: 1, pose: 'point' }),
      fig({ kit: 'chest', v: { open: true } }, [-0.6, 0, -1.8], { h: 0.8 }),
      fig({ kit: 'coin-pile' }, [-0.2, 0, -1.5], { h: 0.3 }),
      fig(PRIEST, [-2.5, 0, -2.6], { face: 1 }),
      fig({ kit: 'brazier', pose: 'burn' }, [0.9, 0, -0.8], { h: 1.1 }),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 3 }, [-3.7, 0, -3]),
    ],
    fx: [
      fx('glow', [0.9, 1.1, -0.8], { size: 4.6, colour: 'fire', strength: 0.8, flicker: 0.45 }),
      fx('glow', [-3.7, 2.05, -3], { size: 3.8, colour: 'fire', strength: 0.75, flicker: 0.45 }),
      fx('glow', [-0.45, 0.55, -1.6], { size: 2.4, colour: 'gold-light', strength: 0.8, flicker: 0.2 }),
    ],
    // Herodian has the grandmother spread the tale; Dio has a courtier smuggle the boy into the
    // camp without her knowing, and gives the day
    captions: [
      say(0.8, 6.7, "His grandmother Julia Maesa tells the soldiers the boy is Caracalla's son, Herodian says."),
      say(7.9, 6.3, "It's almost certainly false. Maesa's money helps. The troops hail him emperor on 16 May 218."),
    ],
    sources: ['Herodian 5.3.9-12', 'Cassius Dio 79.31'],
    still: 10.4,
  }),

  globe('antioch', 15, {
    year: 218,
    roman: 'debasement-215ce',
    names: 'story',
    shots: [k(0, { at: [36.5, 35.2], d: 0.16 }), k(7, { at: [36.3, 35.6], d: 0.2 }, 'inOut'), k(13.4, { at: [24, 40.2], d: 0.7 }, 'inOut')],
    routes: [
      { id: 'to-antioch', path: [EMESA, RAPHANEA, [36.4, 35.6], ANTIOCH], from: 0.8, to: 5.2, ink: 'accent' },
      { id: 'to-nicomedia', path: [ANTIOCH, [34.9, 36.92], [34.75, 37.35], [32.86, 39.93], NICOMEDIA], from: 7.6, to: 10.4, ink: 'accent', dashed: true },
      { id: 'to-rome', path: [NICOMEDIA, [28.98, 41.01], [24.75, 42.15], [21.9, 43.32], [19.6, 44.97], [13.37, 45.77], ROME], from: 10.4, to: 13.2, ink: 'accent', dashed: true },
    ],
    marks: [
      { id: 'emesa', at: EMESA, text: 'Emesa', glyph: 'crown', from: 0.3 },
      { id: 'raphanea', at: RAPHANEA, text: 'Raphanea', glyph: 'dot', from: 1.2 },
      { id: 'antioch', at: ANTIOCH, text: 'Near Antioch, June 218', glyph: 'battle', from: 4.8 },
      { id: 'nicomedia', at: NICOMEDIA, text: 'Nicomedia', glyph: 'dot', from: 10 },
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 12.6 },
    ],
    lit: [{ target: { region: 'syria' }, from: 0.6, to: 9, ink: 'accent', pulse: true }],
    // the battle first, while the camera is still on Antioch; the flight and the road after it
    captions: [
      say(0.8, 7, 'Near Antioch in June 218, Dio says, the boy rides in, sword drawn. His mother and grandmother rally his men.'),
      say(8.2, 5.9, "Emperor Macrinus runs for his life. He's hunted down. The boy sets off for Rome."),
    ],
    sources: ['Cassius Dio 79.37-40', 'Herodian 5.4.5-12'],
    still: 6.4,
  }),
];
