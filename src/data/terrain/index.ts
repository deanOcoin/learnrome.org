// the rivers, with their courses, and the seas, straits and ranges, as one file the globe
// fetches once it is up. never with the first paint

import courses from './generated/rivers.gen.json';
import { FEATURES } from './features';
import { RIVERS } from './rivers';

export type { At, Feature, River } from './types';

export { FEATURES, RIVERS };

/** each river's lines by its id, every line a flat run of lon, lat (scripts/build-rivers.mjs) */
export const COURSES = (courses as unknown as { rivers: Record<string, number[][]> }).rivers;
