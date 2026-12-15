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
