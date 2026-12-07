import { describe, expect, it } from 'vitest';
import type { CameraKey, Key, Scene, Story } from '../script';
import { EASE_NAMES, ease, EASES } from './ease';
import { captionsAt, chapterAt, layoutStory, sceneAt, stillAt, stillTime, TRANSITION_SECONDS } from './layout';
import { heldFloor, holdsSomething } from './held';
import { fbm1, hash1, hash2, noise1, rng } from './noise';
import { cameraAt, evalTrack, isKeyed, lerpNumber, numberAt, stringAt, stringSince, stringsOf, vec2At, vec3At } from './tracks';

const stage = (id: string, dur: number, extra: Partial<Scene> = {}): Scene =>
  ({
    kind: 'stage',
    id,
    dur,
    captions: [],
    sources: ['test'],
    set: { sky: { preset: 'noon' } },
    camera: { keys: [{ t: 0, v: { pos: [0, 2, 10], look: [0, 1, 0] } }] },
    cast: [],
    ...extra,
  }) as Scene;

const story = (scenes: Scene[]): Story => ({ id: 'test', style: 'cinema', scenes, sources: [] });

describe('eases', () => {
  it('every ease starts at 0 and ends at 1', () => {
    for (const name of EASE_NAMES) {
      expect(ease(name, 0), name).toBeCloseTo(name === 'hold' ? 0 : 0, 5);
      expect(ease(name, 1), name).toBeCloseTo(1, 5);
    }
  });
  it('clamps outside 0..1', () => {
    expect(ease('linear', -2)).toBe(0);
    expect(ease('linear', 3)).toBe(1);
  });
  it('in is slow then fast, out fast then slow, inOut symmetric', () => {
    expect(ease('in', 0.5)).toBeLessThan(0.5);
    expect(ease('out', 0.5)).toBeGreaterThan(0.5);
    expect(ease('inOut', 0.5)).toBeCloseTo(0.5, 6);
    expect(ease('inOut', 0.25) + ease('inOut', 0.75)).toBeCloseTo(1, 6);
  });
  it('hold stays until the key, outBack and spring overshoot, inBack dips first', () => {
    expect(ease('hold', 0.999)).toBe(0);
    expect(Math.max(...[0.6, 0.7, 0.8, 0.9].map((x) => EASES.outBack(x)))).toBeGreaterThan(1);
    expect(Math.min(...[0.1, 0.2, 0.3].map((x) => EASES.inBack(x)))).toBeLessThan(0);
    expect(Math.max(...[0.2, 0.25, 0.3, 0.35].map((x) => EASES.spring(x)))).toBeGreaterThan(1);
  });
  it('defaults to inOut when a key names none', () => {
    expect(ease(undefined, 0.3)).toBe(ease('inOut', 0.3));
  });
});

describe('tracks', () => {
  it('knows when a pose came in, so a fall plays from its first frame', () => {
    const pose: Key<string>[] = [
      { t: 0, v: 'stand' },
      { t: 4, v: 'fall' },
      { t: 6, v: 'fall' },
      { t: 8, v: 'lie' },
    ];
    expect(stringSince(pose, 2)).toBe(-Infinity);
    expect(stringSince(pose, 5)).toBe(4);
    // a key that names the word it already holds is no new start
    expect(stringSince(pose, 7)).toBe(4);
    expect(stringSince(pose, 9)).toBe(8);
    expect(stringSince('fall', 3)).toBe(-Infinity);
    expect(stringSince(undefined, 3)).toBe(-Infinity);
  });

  const keys: Key<number>[] = [
    { t: 1, v: 10 },
    { t: 3, v: 30, ease: 'linear' },
    { t: 5, v: 0, ease: 'hold' },
  ];
  it('tells a keyed track from a fixed value, vectors included', () => {
    expect(isKeyed(5)).toBe(false);
    expect(isKeyed([1, 2, 3])).toBe(false);
    expect(isKeyed(keys)).toBe(true);
    expect(isKeyed([])).toBe(true);
  });
  it('holds the first key before it and the last after it', () => {
    expect(numberAt(keys, -4, 99)).toBe(10);
    expect(numberAt(keys, 0.5, 99)).toBe(10);
    expect(numberAt(keys, 9, 99)).toBe(0);
  });
  it('travels by the later key\'s ease', () => {
    expect(numberAt(keys, 2, 0)).toBeCloseTo(20, 6);
    expect(numberAt(keys, 4.9, 0)).toBe(30);
    expect(numberAt(keys, 5, 0)).toBe(0);
  });
  it('a fixed value is the value; nothing is the fallback', () => {
    expect(numberAt(7, 3, 0)).toBe(7);
    expect(numberAt(undefined, 3, 4)).toBe(4);
    expect(numberAt([], 3, 4)).toBe(4);
  });
  it('mixes vectors component by component', () => {
    const v = vec3At(
      [
        { t: 0, v: [0, 0, 0] },
        { t: 2, v: [2, 4, -6], ease: 'linear' },
      ],
      1,
      [9, 9, 9],
    );
    expect(v).toEqual([1, 2, -3]);
    expect(vec2At([5, 6], 1, [0, 0])).toEqual([5, 6]);
  });
  it('holds words and switches them at the key', () => {
    const pose = [
      { t: 0, v: 'stand' },
      { t: 2, v: 'raise' },
      { t: 4, v: 'stand' },
    ];
    expect(stringAt(pose, 1.99, 'x')).toBe('stand');
    expect(stringAt(pose, 2, 'x')).toBe('raise');
    expect(stringAt(pose, 5, 'x')).toBe('stand');
    expect(stringAt('walk', 5, 'x')).toBe('walk');
    expect(stringsOf(pose)).toEqual(['stand', 'raise']);
  });
  it('eases a camera: position, look, field of view and roll', () => {
    const keysC: Key<CameraKey>[] = [
      { t: 0, v: { pos: [0, 2, 10], look: [0, 1, 0], fov: 30 } },
      { t: 4, v: { pos: [4, 2, 10], look: [4, 1, 0], fov: 50, roll: 10 }, ease: 'linear' },
    ];
    const c = cameraAt(keysC, 1);
    expect(c.pos[0]).toBeCloseTo(1, 6);
    expect(c.look[0]).toBeCloseTo(1, 6);
    expect(c.fov).toBeCloseTo(35, 6);
    expect(c.roll).toBeCloseTo(2.5, 6);
    expect(cameraAt([{ t: 0, v: { pos: [1, 2, 3], look: [0, 0, 0] } }], 9).fov).toBe(40);
  });
  it('evalTrack takes any mix', () => {
    expect(evalTrack([{ t: 0, v: 1 }, { t: 1, v: 3, ease: 'linear' }], 0.5, lerpNumber, 0)).toBe(2);
  });
});

describe('noise', () => {
  it('is the same every time and spread over 0..1', () => {
    expect(hash1(42, 7)).toBe(hash1(42, 7));
    expect(hash1(42, 7)).not.toBe(hash1(43, 7));
    expect(hash2(3, 4, 1)).toBe(hash2(3, 4, 1));
    const xs = Array.from({ length: 2000 }, (_, i) => hash1(i, 3));
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...xs)).toBeLessThan(1);
    expect(mean).toBeGreaterThan(0.45);
    expect(mean).toBeLessThan(0.55);
  });
  it('noise is smooth and bounded', () => {
    let worst = 0;
    for (let x = 0; x < 20; x += 0.01) {
      const a = noise1(x, 5);
      expect(Math.abs(a)).toBeLessThanOrEqual(1);
      worst = Math.max(worst, Math.abs(noise1(x + 0.01, 5) - a));
    }
    expect(worst).toBeLessThan(0.05);
    expect(Math.abs(fbm1(3.3, 2))).toBeLessThanOrEqual(1);
  });
  it('rng is seeded', () => {
    const a = rng(9);
    const b = rng(9);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe('layout', () => {
  const s = story([
    stage('one', 10, { chapter: 'The start', captions: [{ at: 1, dur: 4, text: 'first' }, { at: 6, dur: 3.5, text: 'second' }] }),
    stage('two', 8, { into: { kind: 'fade', dur: 2 }, captions: [{ at: 0.5, dur: 4, text: 'third' }] }),
    stage('three', 6, { chapter: 'The end', into: { kind: 'cut' } }),
    stage('four', 5, { into: { kind: 'ink' }, still: 1 }),
  ]);
  const L = layoutStory(s);

  it('lays scenes end to end; transitions add no time', () => {
    expect(L.length).toBe(29);
    expect(L.scenes.map((x) => [x.start, x.end])).toEqual([
      [0, 10],
      [10, 18],
      [18, 24],
      [24, 29],
    ]);
    expect(L.scenes[0].into).toBeNull();
    expect(L.scenes[1].into).toEqual({ kind: 'fade', dur: 2, colour: undefined });
    expect(L.scenes[2].into?.dur).toBe(0);
  });
  it('caps a transition at 40% of either scene', () => {
    // ink wants 1.5 s; the scene before is 6 s (2.4 max) and this one 5 s (2 max)
    expect(L.scenes[3].into?.dur).toBe(TRANSITION_SECONDS.ink);
    const short = layoutStory(story([stage('a', 2, { chapter: 'x' }), stage('b', 10, { into: { kind: 'dip', dur: 3 } })]));
    expect(short.scenes[1].into?.dur).toBeCloseTo(0.8, 6);
  });
  it('takes the style\'s own transition when a scene names none', () => {
    const l = layoutStory(story([stage('a', 5, { chapter: 'x' }), stage('b', 5)]), { styleInto: () => 'turn' });
    expect(l.scenes[1].into?.kind).toBe('turn');
    expect(layoutStory(story([stage('a', 5, { chapter: 'x' }), stage('b', 5)])).scenes[1].into?.kind).toBe('dip');
  });
  it('chapters run to the next', () => {
    expect(L.chapters).toEqual([
      { index: 0, title: 'The start', start: 0, end: 18, scene: 0 },
      { index: 1, title: 'The end', start: 18, end: 29, scene: 2 },
    ]);
    expect(chapterAt(L, 5)?.title).toBe('The start');
    expect(chapterAt(L, 18)?.title).toBe('The end');
    expect(chapterAt(L, 100)?.title).toBe('The end');
  });
  it('finds the scene, its time, and a transition overlapping the end of the scene before', () => {
    expect(sceneAt(L, 3)).toEqual({ index: 0, u: 3 });
    const mid = sceneAt(L, 9);
    expect(mid.index).toBe(1);
    expect(mid.u).toBeCloseTo(-1, 6);
    expect(mid.into?.from).toBe(0);
    expect(mid.into?.fromU).toBeCloseTo(9, 6);
    expect(mid.into?.p).toBeCloseTo(0.5, 6);
    expect(mid.into?.kind).toBe('fade');
    expect(sceneAt(L, 10)).toEqual({ index: 1, u: 0 });
    // a cut has no overlap
    expect(sceneAt(L, 17.9).into).toBeUndefined();
    expect(sceneAt(L, 18).index).toBe(2);
    // clamped to the story
    expect(sceneAt(L, -5)).toEqual({ index: 0, u: 0 });
    expect(sceneAt(L, 999)).toEqual({ index: 3, u: 5 });
  });
  it('shows captions in their time, fading in and out', () => {
    expect(captionsAt(s, L, 0.5)).toEqual([]);
    const c = captionsAt(s, L, 3);
    expect(c.map((x) => x.caption.text)).toEqual(['first']);
    expect(c[0].o).toBe(1);
    expect(captionsAt(s, L, 1.2)[0].o).toBeCloseTo(0.5, 6);
    expect(captionsAt(s, L, 7)[0].key).toBe('0:1');
    // the scene before still speaks during the transition, and the next scene's first caption
    // waits for its own time
    expect(captionsAt(s, L, 8.5).map((x) => x.caption.text)).toEqual(['second']);
    expect(captionsAt(s, L, 11).map((x) => x.caption.text)).toEqual(['third']);
  });
  it('knows each scene\'s still', () => {
    expect(stillTime(s.scenes[0])).toBe(5);
    expect(stillTime(s.scenes[3])).toBe(1);
    expect(stillAt(L, s, 3)).toBe(25);
  });
  it('copes with an empty story', () => {
    const e = layoutStory(story([]));
    expect(e.length).toBe(0);
    expect(sceneAt(e, 3).index).toBe(-1);
    expect(chapterAt(e, 0)).toBeNull();
  });
});

describe('one globe beat into another', () => {
  const beat = (id: string, extra: Partial<Scene> = {}): Scene =>
    ({ kind: 'globe', id, dur: 10, captions: [], sources: ['test'], year: -50, shots: [{ t: 0, v: { at: [12, 42], d: 0.3 } }], ...extra }) as Scene;
  it("fades, whatever the look's own way between scenes, unless the scene names its own", () => {
    const L = layoutStory(story([stage('a', 8), beat('b'), beat('c'), beat('d', { into: { kind: 'dip' } })]), { styleInto: () => 'ink' });
    expect(L.scenes[1].into?.kind).toBe('ink');
    expect(L.scenes[2].into?.kind).toBe('fade');
    expect(L.scenes[2].into?.dur).toBe(TRANSITION_SECONDS.fade);
    expect(L.scenes[3].into?.kind).toBe('dip');
  });
});

describe('first person on a screen held upright', () => {
  it('stands what is held on a floor about a sixth of the screen tall, and only upright', () => {
    expect(heldFloor(390, 844)).toBeGreaterThanOrEqual(112);
    expect(heldFloor(390, 844)).toBeLessThanOrEqual(170);
    expect(heldFloor(1440, 900)).toBe(0);
    expect(heldFloor(844, 390)).toBe(0);
    expect(heldFloor(800, 900)).toBe(0);
    expect(heldFloor(0, 0)).toBe(0);
  });
  it('grows the floor to hold the scene\'s longest caption over the frame\'s foot, one height a scene', () => {
    const rig = { keys: [{ t: 0, v: { pos: [0, 1.7, 0], look: [0, 1.7, -5] } }], rig: { kind: 'walk', hold: [{ kit: 'hold-reins' }] } };
    const short = stage('a', 9, { camera: rig, captions: [{ at: 1, dur: 4, text: 'He rides out at dawn.' }] } as Partial<Scene>);
    const long = stage('b', 9, {
      camera: rig,
      captions: [{ at: 1, dur: 6, text: 'At the tomb, Herodian says, he lays down his purple cloak, his jewelled rings and his belt.' }],
    } as Partial<Scene>);
    const frame = { left: 53, right: 53, bottom: 36 };
    expect(heldFloor(390, 844, short, frame)).toBe(heldFloor(390, 844));
    expect(heldFloor(390, 844, long, frame)).toBeGreaterThan(heldFloor(390, 844));
    expect(heldFloor(390, 844, long, frame)).toBeLessThanOrEqual(844 * 0.3);
    expect(heldFloor(1440, 900, long, frame)).toBe(0);
  });
  it('only a stage scene seen in first person with something held has one', () => {
    const rig = { keys: [{ t: 0, v: { pos: [0, 1.7, 0], look: [0, 1.7, -5] } }], rig: { kind: 'ride', hold: [{ kit: 'hold-reins' }] } };
    expect(holdsSomething(stage('a', 5, { camera: rig } as Partial<Scene>))).toBe(true);
    expect(holdsSomething(stage('b', 5, { camera: { ...rig, rig: { kind: 'ride' } } } as Partial<Scene>))).toBe(false);
    expect(holdsSomething(stage('c', 5))).toBe(false);
    expect(holdsSomething(undefined)).toBe(false);
  });
});
