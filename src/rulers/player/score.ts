import type { Story } from '../../stage/script';
import type { Layout } from '../../stage/timeline/layout';
import type { Accent, Music, Passage, ScorePlan } from '../../lib/scorePlan';
import { CROWNS } from './scores/crowns';
import { PALACES } from './scores/palaces';
import { ROADS } from './scores/roads';

// a caption number follows the words if an editor moves them. a drawing
// uses the scene time of the gesture, splash or blow.
type Mark = [Accent, caption: number] | [Accent, seconds: number, 's'];
export type Score = readonly [scene: string, music: Music | 'theme' | 'silence', level: number, ...marks: Mark[]][];
export const scores = { ...CROWNS, ...PALACES, ...ROADS };

export function storyScore(story: Story, layout: Layout, rate = 1): ScorePlan {
  const passages: Passage[] = [];
  const accents: ScorePlan['accents'] = [];
  const rows = scores[story.id] ?? [];
  const turns = new Map<Music, number>();
  for (const [i, [id, music, level, ...marks]] of rows.entries()) {
    const scene = story.scenes[i];
    if (scene?.id !== id) continue;
    const { start, end } = layout.scenes[i];
    for (const [name, point, unit] of marks) {
      const at = unit === 's' ? point : scene.captions[point]?.at;
      if (at != null) accents.push({ name, at: start + at });
    }
    if (music === 'silence') continue;
    // the ruler's own theme frames the story. the last scene has a
    // second setting of the same tune, recorded with the first.
    const closing = i === rows.length - 1;
    const theme = music === 'theme';
    const file = theme ? 'theme-' + story.id : music;
    const last = passages[passages.length - 1];
    if (last?.file === file && last.end === start) {
      last.end = end;
      last.levels.push([start, level]);
      continue;
    }
    // enter a returning movement at a different phrase
    const turn = theme ? 0 : turns.get(music) ?? 0;
    if (!theme) turns.set(music, turn + 1);
    const offset = theme ? 0 : music === 'legions' ? [0, 10, 20][turn % 3] : [0, 28, 13, 43][turn % 4];
    passages.push({ file, start, end, levels: [[start, level]], offset, loop: !theme, closing });
  }
  // the two statements of the theme share a take, with two seconds
  // between them. at a slower pace let the middle movements play longer.
  if (rate < 1 && passages.length >= 3) {
    const [first, next] = passages;
    const [before, last] = passages.slice(-2);
    const out = Math.max(0, first.start - 1.1) + (first.end - first.start) * rate;
    const into = last.end - (last.end - last.start) * rate;
    if (next.start === first.end) next.start = out;
    if (before.end === last.start) before.end = into;
    first.end = out;
    last.start = into;
  }
  return { length: layout.length, passages, accents };
}
