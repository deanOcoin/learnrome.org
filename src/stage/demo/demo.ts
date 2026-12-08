import { army, card, crowd, dolly, fig, fx, globe, k, orbit, pushIn, ride, say, stage, still, title } from '../dsl';
import { KIT } from '../kit';
import type { ArtRef, CastSpec, Story } from '../script';

/**
 * the stage's own test story: every sky, every transition, crowds marching, a first-person ride
 * with what the rider holds, fire, smoke and weather, a globe beat with cut-outs over the map, a
 * card, and three looks. it reads the kit when it is built, so it runs whatever the kit holds
 * then (the shared drawings, and the stories' own where they have been loaded: the workbench
 * loads them all first): a drawing not there is stood in for by the test post or block.
 */

/** the first of these ids the kit has, else the stand-in */
function pick(fallback: 'test-post' | 'test-block', ...ids: string[]): string {
  for (const id of ids) if (KIT.has(id)) return id;
  return fallback;
}

/** the first drawing of a kind the kit has */
function firstOfKind(kind: string): string | null {
  for (const a of KIT.values()) if (a.kind === kind) return a.id;
  return null;
}

export function demoStory(): Story {
  const soldier = pick('test-post', 'legionary');
  const officer = pick('test-post', 'centurion', 'general', 'legionary');
  const hoplite = pick('test-post', 'hoplite', 'phalangite');
  const phalanx = pick('test-post', 'phalangite', 'hoplite');
  const enemy = pick('test-post', 'gaul', 'german', 'persian', 'dacian');
  const archer = pick('test-post', 'archer', 'persian');
  const citizen = pick('test-post', 'citizen', 'crowd-person', 'senator');
  const woman = pick('test-post', 'woman', 'vestal', 'citizen');
  const priest = pick('test-post', 'priest', 'senator', 'citizen');
  const temple = pick('test-block', 'temple-greek', 'temple-roman');
  const romanTemple = pick('test-block', 'temple-roman', 'temple-greek');
  const tent = pick('test-block', 'tent', 'camp');
  const cypress = pick('test-post', 'tree-cypress', 'tree-pine');
  const olive = pick('test-post', 'tree-olive', 'tree-oak', 'bush');
  const rock = pick('test-block', 'rock', 'cliff');
  const statue = pick('test-post', 'statue', 'column-trajan');
  const ship = pick('test-block', 'trireme', 'galley', 'ship', 'boat', 'harbour');
  const rider = pick('test-post', 'cavalry', 'rider', 'horseman', 'companion', 'cataphract');
  const hold = KIT.has('hold-reins') ? 'hold-reins' : firstOfKind('hold');
  const emblem = firstOfKind('emblem');
  const variantsRoman = [soldier, officer].filter((v, i, a) => a.indexOf(v) === i);
  // a standard carried beside the rider, fixed to the view, when the kit has one
  const hand: CastSpec[] = KIT.has('standard') ? [{ id: 'standard', art: { kit: 'standard' }, at: [0.55, -0.6, -1.4], h: 1.2, on: 'camera', turn: -6 }] : [];
  const holds: ArtRef[] = hold ? [{ kit: hold }] : [];

  return {
    id: 'stage-demo',
    style: 'cinema',
    sources: ['the stage builder, 2026'],
    scenes: [
      stage('dawn-march', 9, {
        chapter: 'Skies and crowds',
        set: { sky: { preset: 'dawn', clouds: 0.35 }, ground: { kind: 'dry' }, fog: { density: 0.5 }, far: [{ kind: 'mountains', z: -2600, seed: 3 }, { kind: 'hills', z: -900, seed: 2 }, { kind: 'hills', z: -350, seed: 5, h: 40 }], light: { from: 'right' } },
        camera: dolly({ from: [-14, 2.2, 22], to: [6, 1.6, 18], look: [[-2, 1.6, -10], [4, 1.4, -12]], t1: 9, fov: [38, 34] }),
        cast: [
          army(soldier, [-20, 0, -14], 300, { rows: 6, variants: variantsRoman, speed: 1.4, seed: 4, id: 'legion' }),
          fig(cypress, [-26, 0, -40], { h: 14 }),
          fig(cypress, [18, 0, -55], { h: 16, face: -1 }),
          fig(officer, [-4, 0, 6], { pose: 'point', h: 1.85, face: -1 }),
        ],
        fx: [fx('dust-cloud', [-12, 0, -16], { width: 60, size: 4, amount: 0.6 })],
        captions: [title(0.6, 4, 'Dawn: three hundred men, one draw call'), say(5, 3.6, 'Each copy keeps step, in its own place and size.')],
        sources: ['test'],
      }),
      stage('morning-camp', 7, {
        into: { kind: 'dip' },
        set: { sky: { preset: 'morning', clouds: 0.4, sun: { az: -10, el: 11 } }, ground: { kind: 'grass' }, fog: { density: 0.35 }, far: [{ kind: 'forest', z: -260, seed: 4 }, { kind: 'hills', z: -1200, seed: 8 }] },
        camera: pushIn({ pos: [0, 1.7, 16], look: [0, 1.6, -4], t1: 7, by: 0.2 }),
        cast: [
          fig(tent, [-7, 0, -8]),
          fig(tent, [-1, 0, -12]),
          fig(tent, [6, 0, -9], { face: -1 }),
          crowd(soldier, [1, 0, -3], 14, { variants: variantsRoman, pose: 'stand', seed: 11 }),
        ],
        fx: [fx('fire', [2.5, 0, -5], { size: 1.2 }), fx('smoke', [2.5, 0.6, -5], { size: 1.2, height: 18, amount: 0.5 })],
        captions: [say(0.5, 4.5, 'Morning: a dip to dark, a camp fire, smoke drifting downwind.')],
        sources: ['test'],
      }),
      stage('noon-temple', 7, {
        into: { kind: 'fade' },
        style: 'fresco',
        set: { sky: { preset: 'noon' }, ground: { kind: 'stone' }, fog: { density: 0.2 }, far: [{ kind: 'city', z: -500, seed: 2 }] },
        camera: orbit({ centre: [0, 3, -10], radius: 24, height: 1.5, from: -18, to: 14, t1: 7, fov: 38 }),
        cast: [fig(temple, [0, 0, -14]), fig(olive, [-9, 0, -6]), fig(olive, [10, 0, -8], { face: -1 }), crowd(citizen, [0, 0, -3], 22, { variants: [citizen, woman, priest], pose: 'stand', seed: 3 }), fig(statue, [-5, 0, -9])],
        captions: [say(0.5, 4.5, 'Noon, drawn as a fresco: the same drawings in another paint.')],
        sources: ['test'],
      }),
      stage('afternoon-ride', 9, {
        chapter: 'First person',
        into: { kind: 'wipe' },
        set: { sky: { preset: 'afternoon', clouds: 0.25 }, ground: { kind: 'dry', river: { at: -8, width: 12, along: 'z' } }, fog: { density: 0.3 }, weather: { kind: 'dust', amount: 0.5 }, far: [{ kind: 'hills', z: -420, seed: 6 }, { kind: 'mountains', z: -2000, seed: 1 }] },
        camera: ride({ path: [[0, 0, 40], [2, 0, 10], [-2, 0, -22]], t1: 9, rig: 'gallop', hold: holds, eye: 2.4, ahead: 30 }),
        cast: [
          army(rider, [-6, 0, -4], 18, { kind: 'gallop', rows: 3, speed: 7, dir: [0, 0, -1], seed: 5 }),
          army(soldier, [16, 0, -30], 80, { kind: 'stand', rows: 4, pose: 'stand', face: -1, seed: 8 }),
          fig(rock, [-12, 0, 5]),
          fig(cypress, [9, 0, -15], { h: 12 }),
          ...hand,
        ],
        captions: [say(0.5, 4, 'A gallop in first person: the rig rocks the view.'), say(4.8, 4, 'What the rider holds stays with the view.')],
        sources: ['test'],
      }),
      stage('dusk-battle', 8, {
        into: { kind: 'iris' },
        set: { sky: { preset: 'dusk', clouds: 0.3 }, ground: { kind: 'grass' }, fog: { density: 0.4 }, far: [{ kind: 'hills', z: -600, seed: 9 }, { kind: 'alps', z: -3200, seed: 2 }], light: { from: 'left' } },
        camera: dolly({ from: [-2, 3, 30], to: [3, 2.2, 20], look: [0, 1.5, -6], t1: 8, fov: 36 }),
        cast: [
          army(soldier, [-16, 0, -6], 120, { rows: 5, speed: 0.9, seed: 21, variants: variantsRoman }),
          army(enemy, [16, 0, -8], 120, { rows: 5, speed: 0.9, face: -1, seed: 22 }),
          army(archer, [26, 0, -22], 30, { kind: 'stand', pose: 'stand', rows: 2, face: -1, seed: 23 }),
        ],
        fx: [fx('arrows', [0, 0, 0], { from: [24, 1.5, -22], to: [-14, 0, -6], n: 40, volleys: 3, every: 2.4, flight: 1.9, height: 14, spread: 8 }, { from: 0.5 })],
        captions: [say(0.6, 4, 'Dusk: two lines close; volleys arc over them.')],
        sources: ['test'],
      }),
      stage('night-city', 8, {
        chapter: 'Fire and weather',
        into: { kind: 'ink' },
        set: { sky: { preset: 'night', stars: 1, clouds: 0.15 }, ground: { kind: 'dry' }, fog: { density: 0.35 }, weather: { kind: 'embers', amount: 0.7 }, far: [{ kind: 'city', z: -180, seed: 7, h: 30 }, { kind: 'walls', z: -120, seed: 3 }, { kind: 'hills', z: -900, seed: 4 }] },
        camera: pushIn({ pos: [0, 2, 22], look: [0, 6, -100], t1: 8, by: 0.08, fov: 42 }),
        cast: [crowd(citizen, [0, 0, 4], 16, { variants: [citizen, woman], pose: 'stand', seed: 9 }), fig(cypress, [-11, 0, 8], { h: 9 })],
        fx: [
          fx('fire', [-20, 0, -104], { size: 14, width: 26 }),
          fx('fire', [24, 0, -106], { size: 10, width: 16 }),
          fx('smoke', [-20, 10, -104], { size: 14, height: 90, rise: 3, wind: 2, amount: 0.8 }),
          fx('glow', [0, 20, -130], { size: 120, colour: 'ember', strength: 0.6, flicker: 0.4 }),
        ],
        captions: [say(0.6, 4.5, 'Night under the stars, a city burning: fire, smoke, embers.')],
        sources: ['test'],
      }),
      stage('moonlit-sea', 7, {
        into: { kind: 'flash' },
        set: { sky: { preset: 'moonlit', moon: { az: 10, el: 22, phase: 0.6 }, stars: 0.8 }, ground: { kind: 'water' }, fog: { density: 0.3 }, weather: { kind: 'mist', amount: 0.6 }, far: [{ kind: 'sea', z: -400, seed: 1 }, { kind: 'mountains', z: -2400, seed: 6 }] },
        camera: still([0, 3, 24], [0, 2, -10], 40, { shake: 0 }),
        cast: [fig(ship, [-6, 0, -12], { motion: { kind: 'row', speed: 0.4 } }), fig(ship, [10, 0, -30], { face: -1, motion: { kind: 'float', speed: 0.15, amount: 0.25 } })],
        fx: [fx('ripples', [-6, 0, -12], { size: 6, every: 1.4 }), fx('splash', [3, 0, -8], { size: 2.5 }, { from: 2.5 })],
        captions: [say(0.6, 4.5, 'Moonlight on water, a crescent, mist on the swell.')],
        sources: ['test'],
      }),
      stage('storm', 8, {
        into: { kind: 'turn' },
        set: { sky: { preset: 'storm' }, ground: { kind: 'mud' }, fog: { density: 0.6 }, weather: { kind: 'rain', amount: [k(0, 0.4), k(4, 1)] }, far: [{ kind: 'forest', z: -220, seed: 3 }, { kind: 'hills', z: -800, seed: 6 }] },
        camera: { ...dolly({ from: [-4, 1.8, 16], to: [2, 1.7, 12], look: [0, 1.6, -8], t1: 8, fov: 42 }), shake: [k(0, 0), k(3, 0), k(3.3, 0.8), k(4.5, 0.1)] },
        cast: [army(soldier, [-24, 0, -10], 90, { shape: 'column', rows: 3, speed: 1.1, seed: 31 })],
        fx: [fx('lightning', [18, 0, -260], { height: 160, every: 3.2 }, { from: 2.9 })],
        captions: [say(0.6, 4, 'A storm: rain thickens, the page turned in, a strike and a shake.')],
        sources: ['test'],
      }),
      stage('overcast-snow', 7, {
        into: { kind: 'cut' },
        set: { sky: { preset: 'overcast' }, ground: { kind: 'snow' }, fog: { density: 0.55 }, weather: { kind: 'snow', amount: 0.8 }, far: [{ kind: 'alps', z: -1400, seed: 4 }, { kind: 'forest', z: -300, seed: 8 }] },
        camera: dolly({ from: [8, 2.5, 20], to: [-6, 2.2, 16], look: [0, 1.4, -10], t1: 7, fov: 40 }),
        cast: [army(soldier, [10, 0, -10], 60, { shape: 'column', rows: 2, face: -1, speed: 0.8, seed: 41 }), fig(pick('test-post', 'tree-pine', 'tree-cypress'), [-10, 0, -4], { h: 10 })],
        captions: [say(0.6, 4.5, 'A hard cut to snow: a column crossing the pass.')],
        sources: ['test'],
      }),
      stage('fire-sky', 7, {
        into: { kind: 'dip', colour: 'wine' },
        set: { sky: { preset: 'fire' }, ground: { kind: 'stone' }, fog: { density: 0.45 }, weather: { kind: 'ash', amount: 0.6 }, far: [{ kind: 'city', z: -240, seed: 5 }] },
        camera: still([0, 1.6, 14], [0, 3, -20], 44),
        cast: [fig(romanTemple, [8, 0, -26], { face: -1 }), crowd(citizen, [-3, 0, -2], 10, { variants: [citizen, woman, priest], pose: 'stand', seed: 12 })],
        fx: [fx('flash', [0, 30, -200], { size: 200, decay: 1.2 }, { from: 2.5 }), fx('smoke', [10, 4, -60], { size: 10, height: 80, rise: 2.4, wind: 1.5 })],
        captions: [say(0.6, 4.5, 'The fire sky, ash falling, a dip through wine-dark red.')],
        sources: ['test'],
      }),
      stage('eclipse', 7, {
        chapter: 'Signs and looks',
        into: { kind: 'fade', dur: 1.4 },
        set: { sky: { preset: 'eclipse', stars: 0.5, sun: { az: 6, el: 16, size: 3 } }, ground: { kind: 'dry' }, fog: { density: 0.3 }, far: [{ kind: 'dunes', z: -500, seed: 2 }, { kind: 'mountains', z: -2600, seed: 5 }] },
        camera: still([0, 1.2, 16], [0, 6, -20], 46),
        cast: [crowd(citizen, [0, 0, -4], 28, { variants: [citizen, woman, priest], pose: 'raise', seed: 13 })],
        captions: [say(0.6, 4.5, 'An eclipse: the sun a dark ring, stars at noon.')],
        sources: ['test'],
      }),
      stage('gold-sign', 8, {
        into: { kind: 'flash' },
        style: 'relief',
        set: { sky: { preset: 'gold' }, ground: { kind: 'marble' }, fog: { density: 0.2 }, far: [{ kind: 'hills', z: -700, seed: 3 }] },
        camera: dolly({ from: [0, 1.8, 26], to: [0, 2.4, 20], look: [[0, 4, -20], [0, 9, -40]], t1: 8, fov: 42 }),
        cast: [army(soldier, [0, 0, -12], 60, { kind: 'stand', pose: 'raise', rows: 3, seed: 51 })],
        fx: [fx('sign', [0, 38, -160], { size: 34 }, { from: 0.8 }), fx('light-shaft', [0, 60, -120], { angle: 10, length: 90, width: 20, strength: 0.6 })],
        captions: [say(0.6, 4.5, 'A sign in a sky of gold, in the look of carved relief.')],
        sources: ['test'],
      }),
      stage('vase-hoplites', 7, {
        into: { kind: 'turn' },
        style: 'vase-red',
        set: { sky: { preset: 'interior' }, ground: { kind: 'floor' }, fog: { density: 0.1 } },
        camera: dolly({ from: [-4, 1.4, 12], to: [4, 1.4, 12], look: [[-4, 1.2, 0], [4, 1.2, 0]], t1: 7, fov: 32 }),
        cast: [army(phalanx, [-6, 0, 0], 9, { shape: 'line', speed: 0.9, seed: 61 }), fig(hoplite, [6, 0, 0], { face: -1, pose: 'fight' })],
        captions: [say(0.6, 4.5, 'Red-figure: a field of clay, figures standing on a painted line.')],
        sources: ['test'],
      }),
      globe('globe-route', 8, {
        chapter: 'The globe',
        into: { kind: 'dip' },
        year: -334,
        shots: [k(0, { at: [22, 40], d: 0.5 }), k(8, { at: [33, 38], d: 0.4 })],
        routes: [{ id: 'march', path: [[22.5, 40.6], [26.4, 40.2], [27.4, 39.3], [36.2, 36.8]], from: 1, to: 7 }],
        marks: [{ id: 'granicus', at: [27.3, 40.3], text: 'Granicus', glyph: 'battle', from: 3 }],
        over: [army(phalanx, [-8, 0, -18], 40, { rows: 4, speed: 1.4, seed: 71 })],
        captions: [say(0.6, 4.5, 'A globe beat: only the cut-outs are drawn, over a clear frame.')],
        sources: ['test'],
      }),
      card('card-end', 7, {
        into: { kind: 'iris' },
        set: { sky: { preset: 'interior' }, ground: { kind: 'none' }, fog: { density: 0.2 } },
        card: { title: 'The end of the demo', lines: ['Every sky, every transition.'], figure: { value: '300', label: 'men in one draw' }, ...(emblem ? { emblem: { kit: emblem } } : {}) },
        captions: [say(0.6, 4, 'A card: words over a drawn backdrop.')],
        sources: ['test'],
      }),
    ],
  };
}

/** the skies the demo shows, for a check that it shows them all */
export const DEMO_SKIES = ['dawn', 'morning', 'noon', 'afternoon', 'dusk', 'night', 'moonlit', 'storm', 'overcast', 'fire', 'eclipse', 'gold', 'interior'] as const;

