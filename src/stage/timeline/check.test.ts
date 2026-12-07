import { describe, expect, it } from 'vitest';
import { FX_KINDS } from '../fx/kinds';
import { BASIC } from '../kit/basic';
import type { KitArt } from '../kit/types';
import type { GlobeScene, Scene, StageScene, Story } from '../script';
import { checkStory } from './check';

const STYLES = ['cinema', 'vase-red', 'fresco'];

// a kit of the two test drawings plus one with options and one far layer, so every rule can be met
const extra: KitArt[] = [
  {
    id: 'soldier',
    kind: 'figure',
    h: 1.8,
    aspect: 0.5,
    anchor: [0.5, 1],
    poses: { stand: 1, march: 8 },
    options: { shield: ['round', 'oval'], plume: [true, false] },
    about: 'a test soldier',
    draw() {},
  },
  { id: 'far-hills', kind: 'far', h: 80, aspect: 6, anchor: [0.5, 1], poses: { still: 1 }, about: 'test hills', draw() {} },
];
// a kit of its own, so what is missing stays missing whatever the real kit draws next
const kit = new Map<string, KitArt>([...BASIC, ...extra].map((a) => [a.id, a] as const));
const opts = { kit, styles: STYLES, fx: FX_KINDS };

function stageScene(over: Partial<StageScene> = {}): StageScene {
  return {
    kind: 'stage',
    id: 'field',
    dur: 10,
    chapter: 'The field',
    captions: [{ at: 1, dur: 4, text: 'The legions form up.' }],
    sources: ['Polybius 6.19'],
    set: { sky: { preset: 'dawn', tint: 'saffron' }, ground: { kind: 'grass' }, far: [{ kind: 'hills', z: -400 }], fog: { density: 0.4 } },
    camera: {
      keys: [
        { t: 0, v: { pos: [0, 2, 12], look: [0, 1.5, 0] } },
        { t: 10, v: { pos: [3, 2, 9], look: [0, 1.5, 0], fov: 35 } },
      ],
    },
    cast: [
      { id: 'legion', art: { kit: 'soldier', pose: 'march', v: { shield: 'oval' } }, at: [0, 0, -10], crowd: { n: 300, rows: 6 }, motion: { kind: 'march' } },
      { art: { kit: 'test-post' }, at: [2, 0, -3], pose: [{ t: 0, v: 'still' }, { t: 5, v: 'sway' }] },
    ],
    fx: [{ kind: 'fire', at: [0, 0, -30], from: 1, to: 9, p: { size: 3, colour: 'fire' } }],
    ...over,
  };
}

function globeScene(over: Partial<GlobeScene> = {}): GlobeScene {
  return {
    kind: 'globe',
    id: 'map',
    dur: 8,
    captions: [],
    sources: ['Arrian 3.15'],
    year: [
      { t: 0, v: -334 },
      { t: 4, v: -333 },
    ],
    shots: [
      { t: 0, v: { at: [22, 40], d: 0.4 } },
      { t: 8, v: { at: [36, 36], d: 0.3 } },
    ],
    routes: [{ id: 'march', path: [[22, 40], [26, 40], [36, 36]], from: 1, to: 7 }],
    marks: [{ id: 'issus', at: [36.2, 36.8], glyph: 'battle', from: 6 }],
    ...over,
  };
}

const story = (scenes: Scene[], over: Partial<Story> = {}): Story => ({ id: 'alexander', style: 'cinema', scenes, sources: ['Arrian'], ...over });

describe('checkStory', () => {
  it('passes a story that keeps every rule', () => {
    expect(checkStory(story([stageScene(), { ...globeScene(), into: { kind: 'ink', colour: 'ink' } }]), opts)).toEqual([]);
  });

  it('wants a chapter on the first scene and unique kebab-case ids', () => {
    const p = checkStory(story([stageScene({ chapter: undefined }), stageScene(), stageScene({ id: 'Bad Id' })]), opts);
    expect(p.some((m) => m.includes('first scene must open a chapter'))).toBe(true);
    expect(p.some((m) => m.includes('two scenes share this id'))).toBe(true);
    expect(p.some((m) => m.includes('Bad Id: the scene id is not kebab-case'))).toBe(true);
  });

  it('wants durations above zero, keys in order and inside the scene', () => {
    const p = checkStory(
      story([
        stageScene({
          dur: 0,
          camera: {
            keys: [
              { t: 3, v: { pos: [0, 2, 12], look: [0, 1, 0] } },
              { t: 1, v: { pos: [0, 2, 10], look: [0, 1, 0] } },
              { t: 30, v: { pos: [0, 2, 10], look: [0, 1, 0] } },
            ],
          },
          captions: [],
          cast: [],
          fx: [],
        }),
      ]),
      opts,
    );
    expect(p.some((m) => m.includes('duration 0 must be more than zero'))).toBe(true);
    expect(p.some((m) => m.includes('comes before the key before it'))).toBe(true);
    expect(p.some((m) => m.includes('key 3 at 30 is outside'))).toBe(true);
  });

  it('keeps captions inside their scene and short', () => {
    const long = 'x'.repeat(111);
    const p = checkStory(
      story([
        stageScene({
          captions: [
            { at: 8, dur: 4, text: 'runs past the end' },
            { at: 0, dur: 3, text: long },
            { at: 1, dur: 3, text: 'he said', kind: 'quote' },
          ],
        }),
      ]),
      opts,
    );
    expect(p.some((m) => m.includes('caption 1 runs 8 to 12'))).toBe(true);
    expect(p.some((m) => m.includes('caption 2 is 111 characters'))).toBe(true);
    expect(p.some((m) => m.includes('caption 3 is a quote but says nobody'))).toBe(true);
  });

  it('knows the kit: ids, poses and options', () => {
    const p = checkStory(
      story([
        stageScene({
          cast: [
            { art: { kit: 'no-such-thing' }, at: [0, 0, 0] },
            { art: { kit: 'soldier', pose: 'dance' }, at: [0, 0, 0] },
            { art: { kit: 'soldier', v: { shield: 'square', crest: true } }, at: [0, 0, 0] },
            { art: { kit: 'soldier' }, at: [0, 0, 0], pose: [{ t: 0, v: 'stand' }, { t: 2, v: 'fly' }] },
          ],
          set: { sky: { preset: 'noon' }, far: [{ kind: 'alps', z: -900 }] },
        }),
      ]),
      opts,
    );
    expect(p.some((m) => m.includes('"no-such-thing", which is not in the kit'))).toBe(true);
    expect(p.some((m) => m.includes('soldier has no pose "dance"'))).toBe(true);
    expect(p.some((m) => m.includes("soldier's shield cannot be square"))).toBe(true);
    expect(p.some((m) => m.includes('soldier has no option "crest"'))).toBe(true);
    expect(p.some((m) => m.includes('soldier has no pose "fly"'))).toBe(true);
    expect(p.some((m) => m.includes('"far-alps", which is not in the kit'))).toBe(true);
  });

  it('knows the styles and the effects', () => {
    const p = checkStory(
      story([stageScene({ style: 'vaporwave' as never, fx: [{ kind: 'confetti' }] })], { style: 'oil' as never }),
      opts,
    );
    expect(p.some((m) => m.includes('"oil" is not a style'))).toBe(true);
    expect(p.some((m) => m.includes('"vaporwave" is not a style'))).toBe(true);
    expect(p.some((m) => m.includes('no effect called "confetti"'))).toBe(true);
  });

  it("checks a land the story draws itself", () => {
    const ring: [number, number][] = [[21, 38.4], [23.3, 38.2], [23.3, 36.2], [21, 36.2]];
    expect(checkStory(story([stageScene(), globeScene({ lit: [{ target: { area: { id: 'morea', ring, border: [[[22.9, 37.95], [23.05, 37.9]]] } }, from: 1 }] })]), opts)).toEqual([]);
    const p = checkStory(
      story([
        stageScene(),
        globeScene({
          lit: [
            { target: { area: { id: 'two', ring: ring.slice(0, 2) } }, from: 1 },
            { target: { area: { id: 'off', ring: [...ring, [400, 0]], border: [[[22.9, 37.95]]] } }, from: 1 },
          ],
        }),
      ]),
      opts,
    );
    expect(p.some((m) => m.includes('"two" needs a ring of three points'))).toBe(true);
    expect(p.some((m) => m.includes('a point of the lit area "off"'))).toBe(true);
    expect(p.some((m) => m.includes('a border of the lit area "off" needs two points'))).toBe(true);
  });

  it('keeps the globe to real years and places', () => {
    const p = checkStory(
      story([
        stageScene(),
        globeScene({
          year: [
            { t: 0, v: 0 },
            { t: 2, v: -1200 },
            { t: 3, v: 1500 },
          ],
          shots: [{ t: 0, v: { at: [200, 40], d: 0.4 } }],
          routes: [
            { id: 'r', path: [[10, 10]], from: 3, to: 2 },
            { id: 'r', path: [[10, 10], [12, 95]], from: 1, to: 2 },
          ],
        }),
      ]),
      opts,
    );
    expect(p.some((m) => m.includes('the year 0 does not exist'))).toBe(true);
    expect(p.some((m) => m.includes('the year -1200 is outside'))).toBe(true);
    expect(p.some((m) => m.includes('the year 1500 is outside'))).toBe(true);
    expect(p.some((m) => m.includes('shot 1 is at 200,40'))).toBe(true);
    expect(p.some((m) => m.includes('needs two or more points'))).toBe(true);
    expect(p.some((m) => m.includes('must start (3) before it ends (2)'))).toBe(true);
    expect(p.some((m) => m.includes('two routes share the id "r"'))).toBe(true);
    expect(p.some((m) => m.includes('point 2 of the route "r" is not a longitude'))).toBe(true);
  });

  it('refuses colours written out, and pigments that are not pigments', () => {
    const p = checkStory(
      story([
        stageScene({
          set: { sky: { preset: 'dusk', tint: '#ff8800' }, fog: { density: 0.5, colour: 'purple-haze' } },
          into: { kind: 'dip', colour: 'rgb(0, 0, 0)' },
        }),
      ]),
      opts,
    );
    expect(p.some((m) => m.includes('the sky tint "#ff8800" is not a pigment'))).toBe(true);
    expect(p.some((m) => m.includes('the fog colour "purple-haze" is not a pigment'))).toBe(true);
    expect(p.some((m) => m.includes('a colour is written out at story.scenes[0].set.sky.tint'))).toBe(true);
    expect(p.some((m) => m.includes('a colour is written out at story.scenes[0].into.colour'))).toBe(true);
  });

  it('checks cards and their emblems', () => {
    const p = checkStory(
      story([stageScene(), { kind: 'card', id: 'end', dur: 6, captions: [], sources: ['x'], card: { emblem: { kit: 'coin-of-nobody' } } }]),
      opts,
    );
    expect(p.some((m) => m.includes('end: the card says nothing'))).toBe(true);
    expect(p.some((m) => m.includes('end: the emblem draws "coin-of-nobody"'))).toBe(true);
  });

  it("takes a river's wobble as a share of its width, a straight shore included", () => {
    const river = (wobble?: number) => stageScene({ set: { sky: { preset: 'dusk' }, ground: { kind: 'sand', river: { at: -410, width: 780, along: 'z', ...(wobble === undefined ? {} : { wobble }) } } } });
    expect(checkStory(story([river()]), opts)).toEqual([]);
    expect(checkStory(story([river(0)]), opts)).toEqual([]);
    expect(checkStory(story([river(0.02)]), opts)).toEqual([]);
    expect(checkStory(story([river(-1)]), opts).some((m) => m.includes('the river wobble'))).toBe(true);
  });
});
