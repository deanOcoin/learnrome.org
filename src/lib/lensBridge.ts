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
}

// not 'learnrome:...', which is the shape of a storage key (security.test.ts keeps those on a list)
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
export function subscribeLens(fn: () => void): () => void {
  subs.add(fn);
  return () => subs.delete(fn);
}
