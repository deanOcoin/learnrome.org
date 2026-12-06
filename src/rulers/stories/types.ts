import type { Story } from '../../stage/script';
import type { QA } from '../types';

/** what a featured ruler's story module exports by default: the story and the questions after it */
export interface RulerStory {
  readonly story: Story;
  readonly qa: readonly QA[];
}
