// the two pictures of the whole planet that the globe's curtain waits for, asked for as its code is
// rather than after it: on a slow phone they came in last, behind three.js and everything it then
// asked for. in the first paint, so nothing of the globe's may be imported here but the tiles' names

import earth from './earth.gen.json';

/** a tile's address. its folder is named for the set (vite.config.ts puts it there), so a browser that
 *  kept another release's tiles never lays one of them into this one's */
export const tileUrl = (kind: 'c' | 't', L: number, x: number, y: number) => `/assets/earth-${earth.rev}/${kind}/${L}/${x}/${y}.webp`;

const early = new Map<string, { res: Promise<Response>; ac: AbortController }>();

export function askEarly() {
  for (const x of [0, 1]) {
    const url = tileUrl('c', 0, x, 0);
    const ac = new AbortController();
    const res = fetch(url, { priority: 'high', signal: ac.signal });
    // whoever takes it hears how it went; one nobody takes is nobody's error
    res.catch(() => undefined);
    early.set(url, { res, ac });
  }
}

/** the request already out for this address and what stops it, once: asked again (a retry), it goes to the server */
export function takeEarly(url: string) {
  const sent = early.get(url);
  early.delete(url);
  return sent;
}
