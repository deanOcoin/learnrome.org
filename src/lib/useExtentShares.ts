// the timeline's silhouette of Rome's reach (extentShape.ts), asked for once the page is idle and
// kept for the page's life: null until then, and for good if its chunk never comes

import { useEffect, useState } from 'react';

let shares: number[] | null = null;
let asked: Promise<void> | null = null;

export function useExtentShares(): number[] | null {
  const [s, setS] = useState(shares);
  useEffect(() => {
    if (s) return;
    let live = true;
    const go = () => {
      asked ??= import('./extentShape')
        .then((m) => {
          shares = m.extentShares();
        })
        .catch(() => undefined);
      void asked.then(() => live && setS(shares));
    };
    // after the globe's own first seconds, which the first paint and the planet need more
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const t = window.setTimeout(() => (w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 3000 }) : go()), 3500);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [s]);
  return s;
}

/**
 * the silhouette as svg paths: `line` along its top, `area` down to the baseline. a step at each
 * event rather than a slope between them: what Rome held stays as it was until the next event
 * changes it, and a slope said it grew or shrank gradually in between. xs is each event's x on
 * the strip; points further than 40px past either end are left out and the rest held inside it.
 * here and not in extentShape.ts, which is a chunk of its own (the regions' shapes and d3)
 */
export function reachPath(
  xs: readonly number[],
  shares: readonly number[],
  o: { lo: number; hi: number; base: number; height: number }
): { line: string; area: string } | null {
  const n = Math.min(xs.length, shares.length);
  const pts: [number, number][] = [];
  let lastY: number | null = null;
  for (let i = 0; i < n; i++) {
    const px = xs[i];
    if (px < o.lo - 40 || px > o.hi + 40) continue;
    const x = Math.min(o.hi, Math.max(o.lo, px));
    const y = o.base - 1 - Math.min(1, Math.max(0, shares[i])) * o.height;
    if (lastY != null && y !== lastY) pts.push([x, lastY]);
    if (lastY == null || y !== lastY) pts.push([x, y]);
    lastY = y;
  }
  if (lastY == null) return null;
  // the last state runs on to the strip's end, or as far as its last event's x when that is the end
  const endX = pts.length ? Math.max(pts[pts.length - 1][0], Math.min(o.hi, xs[n - 1] ?? o.hi)) : o.hi;
  if (pts[pts.length - 1][0] < endX) pts.push([endX, lastY]);
  if (pts.length < 2) return null;
  const f = (v: number) => (Math.round(v * 10) / 10).toString();
  const line = pts.map(([px, py], k) => `${k ? 'L' : 'M'}${f(px)} ${f(py)}`).join('');
  return { line, area: `${line}L${f(pts[pts.length - 1][0])} ${f(o.base)}L${f(pts[0][0])} ${f(o.base)}Z` };
}
