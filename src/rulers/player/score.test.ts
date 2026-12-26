import { describe, expect, it } from 'vitest';
import { hushAt, levelAt } from '../../lib/scorePlan';
import { PACES } from '../../lib/watchLog';
import type { RulerStory } from '../stories/types';
import { layoutStory } from '../../stage/timeline/layout';
import { scores, storyScore } from './score';

const modules = import.meta.glob<RulerStory>('../stories/*/index.ts', { eager: true, import: 'default' });
const stories = Object.values(modules).map((m) => m.story);
const music = import.meta.glob('../../music/*.mp3');

describe('the score', () => {
  it('has a part for every story and a recording for every part', () => {
    expect(Object.keys(scores).sort()).toEqual(stories.map((s) => s.id).sort());
    const files = new Set(['prologue', 'accents']);
    for (const story of stories) {
      for (const part of storyScore(story, layoutStory(story)).passages) files.add(part.file);
    }
    expect([...files].map((f) => '../../music/' + f + '.mp3').sort()).toEqual(Object.keys(music).sort());
  });

  for (const story of stories) {
    const layout = layoutStory(story);
    it(story.id + ' follows its drawings and words at every pace', () => {
      const rows = scores[story.id];
      expect(rows.map(([id]) => id)).toEqual(story.scenes.map((s) => s.id));
      const expected = rows.flatMap(([, , , ...marks], i) => marks.map(([name, point, unit]) => {
        const scene = story.scenes[i];
        const at = unit === 's' ? point : scene.captions[point]?.at;
        expect(at, scene.id).toBeGreaterThanOrEqual(0);
        expect(at, scene.id).toBeLessThan(scene.dur);
        return { name, at: layout.scenes[i].start + at };
      }));
      expect(expected.length).toBeGreaterThan(0);
      for (const pace of PACES) {
        const { passages, accents } = storyScore(story, layout, pace);
        expect(accents).toEqual(expected);
        const themes = passages.filter((p) => !p.loop);
        expect(themes.map((p) => p.file)).toEqual(['theme-' + story.id, 'theme-' + story.id]);
        const [first, last] = themes;
        expect(last.closing).toBe(true);
        expect(last.end).toBe(layout.length);
        const opening = layout.scenes.find((s) => s.start === first.start)!;
        const played = (first.end + 0.7 - Math.max(0, first.start - 1.1)) / pace;
        expect(played).toBeLessThan(opening.end - opening.start + 2);
        expect((last.end - last.start) / pace).toBeLessThanOrEqual(story.scenes[story.scenes.length - 1].dur + 0.001);
        expect(levelAt(last, layout.length, layout.length)).toBe(0);
        for (const [i, part] of passages.entries()) {
          expect(part.start).toBeGreaterThanOrEqual(passages[i - 1]?.end ?? 0);
          expect(part.end).toBeGreaterThan(part.start);
        }
      }
    });
  }

  it('falls silent on the chosen word and returns gradually, including after a seek', () => {
    expect([0, 1, 2, 3, 5].map((t) => hushAt(1, t))).toEqual([1, 0, 0, expect.closeTo(0.395, 2), 1]);
  });
});
