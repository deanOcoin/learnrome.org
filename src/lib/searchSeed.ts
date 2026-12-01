// words search opens with already typed, left by whatever opened it (a power's panel asks search
// for its own name). in memory only: nothing here outlives the page

let seed = '';

/** search opens with this already typed */
export function seedSearch(query: string): void {
  seed = query;
}

export function peekSearchSeed(): string {
  return seed;
}

export function clearSearchSeed(): void {
  seed = '';
}
