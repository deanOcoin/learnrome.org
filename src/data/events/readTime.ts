// minutes to read an entry in full: its body and why it matters, at 230 words a minute, never
// under one. the corpus build stores the answer in the light index (READ_MINUTES), so the reader
// can say how long an entry is before its text has arrived

import type { RomeEvent } from '../../types';

const words = (s: string | undefined) => (s ? s.split(/\s+/).filter(Boolean).length : 0);

export function readMinutes(e: Pick<RomeEvent, 'body' | 'whyItMatters'>): number {
  return Math.max(1, Math.round((words(e.body) + words(e.whyItMatters)) / 230));
}
