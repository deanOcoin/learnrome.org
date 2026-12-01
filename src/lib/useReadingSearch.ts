// search's look into the reading. the words of all 224 entries are about 300 KB gzipped, so they
// are asked for only once a query has three letters and typing has paused, never at idle; once
// here they stay for the visit (prose.ts keeps them) and so does the index built from them

import { useEffect, useState } from 'react';
import { loadAllProse } from './prose';
import { buildReadingIndex, queryWords, searchReading, type ReadingHit, type ReadingIndex } from './readingSearch';
import { parseDateInput } from './dateParser';
import { TERMS } from '../data/terms';
import type { RomeEvent } from '../types';

export type ReadingState = 'off' | 'waiting' | 'loading' | 'ready' | 'failed';

const PAUSE_MS = 250;
// one answer for "nothing", so the list built from it doesn't rebuild on every render
const OFF: { state: ReadingState; hits: ReadingHit[] } = { state: 'off', hits: [] };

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

const LETTERS = /[\p{L}\p{N}]/gu;
// fewer than three letters or digits, a year, or nothing but question words: the reading has
// nothing to say, so nothing is fetched
const asks = (query: string) => {
  const q = query.trim();
  return (q.match(LETTERS)?.length ?? 0) >= 3 && parseDateInput(q).kind === 'text' && queryWords(q).length > 0;
};

export function useReadingSearch(query: string, events: readonly RomeEvent[]): { state: ReadingState; hits: ReadingHit[] } {
  const on = asks(query);
  // the hits of the last query answered, kept while the next one waits, so the group at the
  // bottom of the list doesn't blink out on every key
  const [result, setResult] = useState(OFF);

  useEffect(() => {
    if (!on) {
      setResult(OFF);
      return;
    }
    let live = true;
    setResult((r) => ({ state: 'waiting', hits: r.state === 'ready' ? r.hits : [] }));
    const t = window.setTimeout(() => {
      if (built) {
        setResult({ state: 'ready', hits: searchReading(built, query, TERMS) });
        return;
      }
      setResult((r) => ({ ...r, state: 'loading' }));
      readingIndex(events).then(
        (index) => {
          if (live) setResult({ state: 'ready', hits: searchReading(index, query, TERMS) });
        },
        () => {
          if (live) setResult({ state: 'failed', hits: [] });
        }
      );
    }, PAUSE_MS);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [on, query, events]);

  return on ? result : OFF;
}
