// the Roman words a reading marks and explains (src/data/glossary.ts): which of them an entry has
// already marked, so each is marked once, the first time it appears. the notes themselves are
// fetched after the page has settled, never with first paint; until they are here nothing is marked

/** what Inline needs to mark terms in one entry's text */
export interface TermLinks {
  /** the ids of the terms already marked in this entry, filled as the text is laid out */
  readonly seen: Set<string>;
}

/**
 * the terms for one entry (`key` names it: the event's id), or undefined while the notes have not
 * arrived. a new object every render, as an entry's place links are, so the first mention is the
 * marked one however often the text is laid out
 */
export function useTermLinks(key: string): TermLinks | undefined {
  void key;
  return undefined;
}
