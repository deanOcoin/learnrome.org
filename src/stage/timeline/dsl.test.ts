import { describe, expect, it } from 'vitest';
import { army, card, crowd, dawn, dolly, fig, fx, globe, k, keys, lines, night, orbit, pushIn, readTime, ride, say, stage, still, storm } from '../dsl';
import { FX_KINDS } from '../fx/kinds';
import { BASIC } from '../kit/basic';
import type { Story } from '../script';
import { checkStory } from './check';

describe('the story helpers', () => {
  it('make keys', () => {
    expect(k(2, 5)).toEqual({ t: 2, v: 5 });
    expect(k(2, 5, 'out')).toEqual({ t: 2, v: 5, ease: 'out' });
    expect(keys([0, 1], [3, 2, 'linear'])).toEqual([{ t: 0, v: 1 }, { t: 3, v: 2, ease: 'linear' }]);
  });

  it('move cameras: a dolly, a push in, an orbit that keeps its radius', () => {
    const d = dolly({ from: [0, 2, 10], to: [4, 2, 8], look: [[0, 1, 0], [2, 1, 0]], t1: 6, fov: [40, 30] });
    expect(d.keys.map((x) => x.t)).toEqual([0, 6]);
    expect(d.keys[1].v.look).toEqual([2, 1, 0]);
    expect(d.keys[1].v.fov).toBe(30);
    const p = pushIn({ pos: [0, 2, 10], look: [0, 2, 0], t1: 5, by: 0.5 });
    expect(p.keys[1].v.pos).toEqual([0, 2, 5]);
    const o = orbit({ centre: [0, 0, 0], radius: 10, height: 2, from: -30, to: 30, t1: 8, steps: 6 });
    expect(o.keys.length).toBe(7);
    for (let i = 1; i < o.keys.length; i++) expect(o.keys[i].t).toBeGreaterThan(o.keys[i - 1].t);
    for (const key of o.keys) expect(Math.hypot(key.v.pos[0], key.v.pos[2])).toBeCloseTo(10, 6);
    expect(still([0, 1, 5], [0, 1, 0]).keys.length).toBe(1);
  });

  it('ride: eyes above the path, looking along it, paced by distance, with the rig and what is held', () => {
    const r = ride({ path: [[0, 0, 30], [0, 0, 10], [10, 0, 0]], t1: 10, rig: 'gallop', hold: [{ kit: 'hold-reins' }] });
    expect(r.rig).toEqual({ kind: 'gallop', hold: [{ kit: 'hold-reins' }] });
    expect(r.keys[0].v.pos[1]).toBeCloseTo(2.5, 6);
    expect(r.keys[0].v.look[2]).toBeLessThan(r.keys[0].v.pos[2]);
    const total = 20 + Math.hypot(10, 10);
    expect(r.keys[1].t).toBeCloseTo((10 * 20) / total, 6);
    expect(r.keys[2].t).toBe(10);
  });

  it('dress sets from the presets, merging what is asked', () => {
    const s = dawn({ sky: { clouds: 0.8 }, ground: { kind: 'sand' } });
    expect(s.sky).toEqual({ preset: 'dawn', clouds: 0.8 });
    expect(s.ground?.kind).toBe('sand');
    expect(storm().weather?.kind).toBe('rain');
    expect(night().sky.preset).toBe('night');
  });

  it('raise armies and crowds', () => {
    const a = army('legionary', [0, 0, -10], 300, { rows: 6 });
    expect(a.crowd).toMatchObject({ n: 300, rows: 6, shape: 'block' });
    expect(a.motion?.kind).toBe('march');
    expect(army('legionary', [0, 0, 0], 10, { kind: 'stand' }).motion).toBeUndefined();
    const c = crowd('citizen', [0, 0, 0], 20, { cheer: true, variants: ['woman'] });
    expect(c.crowd?.shape).toBe('scatter');
    expect(c.motion?.kind).toBe('cheer');
    expect(c.crowd?.variants).toEqual([{ kit: 'woman' }]);
  });

  it('time narration at reading pace, one line after another', () => {
    expect(readTime('short')).toBe(3.5);
    expect(readTime('x'.repeat(200))).toBe(7);
    const l = lines(1, 'The legions form up at dawn.', 'Caesar rides along the line.');
    expect(l[0].at).toBe(1);
    expect(l[1].at).toBeCloseTo(1 + l[0].dur + 0.4, 6);
  });

  it('write a story that passes checkStory', () => {
    const s: Story = {
      id: 'dsl-test',
      style: 'cinema',
      sources: ['a test'],
      scenes: [
        stage('field', 8, {
          chapter: 'The field',
          set: dawn(),
          camera: dolly({ from: [0, 2, 12], to: [2, 2, 10], look: [0, 1, 0], t1: 8 }),
          cast: [army('test-post', [0, 0, -6], 40, { rows: 2 }), fig('test-block', [6, 0, -12])],
          fx: [fx('fire', [2, 0, -4], { size: 1.5 }, { from: 1, to: 7 })],
          captions: [say(1, 4, 'A test field at dawn.')],
          sources: ['a test'],
        }),
        globe('map', 6, { year: -216, shots: [k(0, { at: [16, 41], d: 0.3 })], sources: ['a test'] }),
        card('end', 5, { card: { title: 'The end' }, sources: ['a test'] }),
      ],
    };
    const kit = new Map(BASIC.map((a) => [a.id, a] as const));
    expect(checkStory(s, { kit, styles: ['cinema'], fx: FX_KINDS })).toEqual([]);
  });
});
