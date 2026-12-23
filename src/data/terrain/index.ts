// the rivers, with their courses, and the seas, straits and ranges, as one file the globe
// fetches once it is up. never with the first paint

import courses from './generated/rivers.gen.json';
import { FEATURES } from './features';
import { RIVERS } from './rivers';

export type { At, Feature, River } from './types';

export { FEATURES, RIVERS };

/** each river's lines by its id, every line a flat run of lon, lat. the file has them as a first
 *  point and the steps from it, in thousandths of a degree (scripts/build-rivers.mjs) */
export const COURSES: Record<string, number[][]> = Object.fromEntries(
  Object.entries((courses as unknown as { rivers: Record<string, number[][]> }).rivers).map(([id, lines]) => [
    id,
    lines.map((steps) => {
      const sum = [0, 0];
      return steps.map((d, i) => (sum[i % 2] += d) / 1000);
    }),
  ])
);
