// the Roman words a reading marks and explains (src/data/glossary.ts), each marked once an entry,
// the first time it appears, with its note a press away. this file is all of it that first paint
// carries: it asks for the rest (lib/termNotes.tsx: the notes, how a term is found, the mark and
// the card) after the page has settled, and until that is here nothing is marked. never import
// termNotes.tsx from here or from the reading except as a type

import { useEffect, useSyncExternalStore, type ComponentType } from 'react';
import { useApp } from './useAppState';
import type { Term as Gloss } from '../data/glossary';

export type { Gloss };

/** a piece of text, or a term it uses */
export type TermPiece = string | { text: string; term: Gloss };

/** where the story itself explains a term (src/data/terms.ts): the entry, and how a link names it */
export interface TermPointer {
  event: string;
  label: string;
}

/** what Inline needs to mark terms in one entry's text */
export interface TermLinks {
  /** the ids of the terms already marked in this entry, filled as the text is laid out */
  readonly seen: Set<string>;
  /** the mark itself: the word, and its note when it is open */
  readonly Mark: ComponentType<{ text: string; term: Gloss; terms: TermLinks }>;
  /** a plain stretch of the entry cut at the terms it marks. `where` names the stretch (its
   * paragraph and its place in it), so the same stretch laid out again marks the same words */
  cut(text: string, where: string): TermPiece[];
  /** the term whose note is open in this entry, if one is: told through subscribe */
  openId(): string | null;
  subscribe(f: () => void): () => void;
  /** open a term's note (closing any other), or close it if it is the open one */
  toggle(id: string): void;
  close(): void;
  /** the entry where the story explains this term, unless the reader is on it */
  pointer(id: string): TermPointer | undefined;
  /** go to that entry, as a link in the reading does */
  follow(event: string, from: HTMLElement): void;
}

type LinksFor = (key: string, follow: TermLinks['follow']) => TermLinks;
let linksFor: LinksFor | null = null;
let asked = false;
const listeners = new Set<() => void>();

function load() {
  void import('./termNotes').then(
    (m) => {
      linksFor = m.linksFor;
      listeners.forEach((f) => f());
    },
    // a miss leaves the text as it was, and the next entry asks again
    () => {
      asked = false;
    }
  );
}

// a visit's first seconds belong to the globe's own files, as the rulers' index waits (rulers.ts):
// nothing waits on the notes, and when they come only an underline is added
function loadWhenSettled() {
  if (asked || linksFor) return;
  asked = true;
  if (performance.now() > 4000) return load();
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  window.setTimeout(() => (w.requestIdleCallback ? w.requestIdleCallback(load, { timeout: 4000 }) : load()), 2500);
}

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
};

/**
 * the terms for one entry (`key` names it: the event's id), or undefined while the notes have not
 * arrived. a new object every render, as an entry's place links are, so the first mention is the
 * marked one however often the text is laid out
 */
export function useTermLinks(key: string): TermLinks | undefined {
  const app = useApp();
  const make = useSyncExternalStore(
    subscribe,
    () => linksFor,
    () => null
  );
  useEffect(loadWhenSettled, []);
  return make?.(key, (event, from) => {
    // focus goes to the reading, as it does from any link in it, and the entry opens with a way back
    (from.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });
    app.jumpToEventId(event, { trail: true });
  });
}
