// a way for the chrome and the reading to open the time lens without importing the globe, which
// would pull three.js into the first paint (invariant 11). the globe listens for this event once it
// is up; before that a request is simply not heard, and the button that sent it is not shown

export interface LensRequest {
  /** open the lens for this entry, over its place, with its default comparison */
  event?: string;
  /** or over a place, at a chosen state of the map */
  at?: [number, number];
  index?: number;
  /** toggle: close it if it is open (a button that opened it closes it) */
  toggle?: boolean;
  /** close it, or let go of one on its way: this never opens one */
  close?: boolean;
}

/**
 * a map this low is a phone's on its side, or a window as short: the glass and its words are placed for it
 * (lensPlace.ts shortMap), and on a phone the reading steps aside for them (AppShell). one number for both:
 * where they differed the words, placed for a desktop, had a phone's map and lay over the glass
 */
export const SHORT_MAP_H = 500;

// named apart from the app's storage keys, which the tests keep on a list and read from the source
const EVENT = 'lr-lens-request';

export function requestLens(req: LensRequest = {}): void {
  window.dispatchEvent(new CustomEvent<LensRequest>(EVENT, { detail: req }));
}

export function onLensRequest(fn: (req: LensRequest) => void): () => void {
  const h = (e: Event) => fn((e as CustomEvent<LensRequest>).detail ?? {});
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}

// whether the lens is open, for the controls that show its button lit; the globe sets it
let open = false;
const subs = new Set<() => void>();
export function setLensOpen(v: boolean): void {
  if (v === open) return;
  open = v;
  for (const s of subs) s();
}
export function lensOpen(): boolean {
  return open;
}
// a window that changes under an open lens takes it away, and the globe places it again once the new
// size has held still: until then it is gone, and not closed
let back = 0;
export function setLensDue(ms: number): void {
  back = performance.now() + ms;
}
/** how long a lens that is gone is still to be waited for, ms: 0 for one that is closed, or open */
export function lensDue(): number {
  return open ? 0 : Math.max(0, back - performance.now());
}
export function subscribeLens(fn: () => void): () => void {
  subs.add(fn);
  return () => subs.delete(fn);
}

/**
 * whether the globe has what the lens chooses with (the region outlines, the world layer and the
 * works): the reading's 'Compare with' row names a year from a table made with all three, and keeps
 * its room until then, so it never names a year the glass would not open on. the globe sets it (and
 * clears it as its context is lost, though data landing in the seconds before a restore can set it
 * again); the same subscribers hear it
 */
let ready = false;
export function setLensReady(v: boolean): void {
  if (v === ready) return;
  ready = v;
  for (const s of subs) s();
}
export function lensReady(): boolean {
  return ready;
}
