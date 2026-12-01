// search's look into the reading. the words of all 224 entries are about 300 KB gzipped, so they
// are asked for only once a query has three letters and typing has paused, never at idle; once
// here they stay for the visit (prose.ts keeps them) and so does the index built from them

import { useEffect, useState } from 'react';
import { loadAllProse } from './prose';
import { buildReadingIndex, readingAsks, searchReading, type ReadingHit, type ReadingIndex } from './readingSearch';
import { TERMS } from '../data/terms';
import type { RomeEvent } from '../types';

export type ReadingState = 'off' | 'waiting' | 'loading' | 'ready' | 'failed';

const PAUSE_MS = 250;
// one answer for "nothing", so the list built from it doesn't rebuild on every render
const OFF: { state: ReadingState; hits: ReadingHit[] } = { state: 'off', hits: [] };
const WAITING: { state: ReadingState; hits: ReadingHit[] } = { state: 'waiting', hits: [] };

let built: ReadingIndex | null = null;
let building: Promise<ReadingIndex> | null = null;

function readingIndex(events: readonly RomeEvent[]): Promise<ReadingIndex> {
  if (built) return Promise.resolve(built);
  building ??= loadAllProse().then(
    (prose) => (built = buildReadingIndex(events, prose)),
    (err) => {
      // the next query asks again; eras that did arrive are kept by prose.ts
      building = null;
      throw err;
    }
  );
  return building;
}

export function useReadingSearch(query: string, events: readonly RomeEvent[]): { state: ReadingState; hits: ReadingHit[] } {
  const on = readingAsks(query);
  // each answer remembers the query it is for: rows found for the last query must never stand
  // under the next one, not even for the render before the effect below runs, or Enter opens
  // a sentence the reader never asked for and the count announces it
  const [result, setResult] = useState<{ query: string; state: ReadingState; hits: ReadingHit[] }>({ query: '', ...OFF });

  useEffect(() => {
    if (!on) return;
    let live = true;
    const answer = (state: ReadingState, hits: ReadingHit[]) => {
      if (live) setResult({ query, state, hits });
    };
    const t = window.setTimeout(() => {
      if (built) return answer('ready', searchReading(built, query, TERMS));
      answer('loading', []);
      readingIndex(events).then(
        (index) => answer('ready', searchReading(index, query, TERMS)),
        () => answer('failed', [])
      );
    }, PAUSE_MS);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [on, query, events]);

  if (!on) return OFF;
  return result.query === query ? result : WAITING;
}
