import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { drawCoinPortrait } from '../../stage/kit/figures/coin';
import { DUR, play } from '../../lib/motion';
import type { Coin as CoinFeatures } from '../types';

/**
 * a ruler's coin, struck by code (the kit's coin portrait) into a canvas at the screen's own
 * density, so it is as sharp on a phone as on a desktop. each coin is drawn once per size, density
 * and tone and copied after that: a re-sorted list mounts its rows again, and ninety-five coins
 * drawn afresh each time would hold the sort up. coins out of view wait until they come near it,
 * a few per frame, so opening the sheet never stalls on the ones below the fold
 */

/* ------------------------------------------------------------------ the screen's density */

// one listener for every coin. the resolution query changes when the window moves to another
// screen or the page is zoomed, and the coins are struck again for the new density
let dpr = typeof window === 'undefined' ? 1 : Math.min(3, Math.max(1, window.devicePixelRatio || 1));
const dprListeners = new Set<() => void>();
let unwatch: (() => void) | null = null;

function watchDensity() {
  if (typeof window === 'undefined' || !window.matchMedia) return;
  unwatch?.();
  const mq = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
  const on = () => {
    dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    watchDensity();
    dprListeners.forEach((f) => f());
  };
  mq.addEventListener('change', on, { once: true });
  unwatch = () => mq.removeEventListener('change', on);
}

function subscribeDensity(f: () => void) {
  if (!dprListeners.size) watchDensity();
  dprListeners.add(f);
  return () => {
    dprListeners.delete(f);
    if (!dprListeners.size) {
      unwatch?.();
      unwatch = null;
    }
  };
}

function useDensity(): number {
  return useSyncExternalStore(subscribeDensity, () => dpr, () => 1);
}

/* ------------------------------------------------------------------ struck once, copied after */

const struck = new Map<string, HTMLCanvasElement>();

function strike(key: string, coin: CoinFeatures, px: number, density: number, grey: boolean): HTMLCanvasElement {
  const have = struck.get(key);
  if (have) return have;
  const c = document.createElement('canvas');
  const n = Math.round(px * density);
  c.width = n;
  c.height = n;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.scale(n / px, n / px);
    drawCoinPortrait(ctx, px, coin, { grey });
  }
  struck.set(key, c);
  return c;
}

/* ------------------------------------------------------------------ near the view, a few a frame */

const waiting = new Map<Element, () => void>();
/** the coins on screen or close to it, and the ones struck ahead of a scroll: those only ever go
 *  once the first are done. in one queue a sheet opened on empty places while the whole roster,
 *  put in line first, was struck ahead of the coins the reader was looking at */
const due: (() => void)[] = [];
const ahead: (() => void)[] = [];
let frame = 0;
let seen: IntersectionObserver | null = null;

function pump() {
  frame = 0;
  const t0 = performance.now();
  // about half a frame's budget, so a fast scroll stays smooth while the coins catch up
  while ((due.length || ahead.length) && performance.now() - t0 < 7) (due.shift() ?? ahead.shift())!();
  if (due.length || ahead.length) frame = requestAnimationFrame(pump);
}

function whenNear(el: Element, draw: () => void): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    draw();
    return () => undefined;
  }
  seen ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const d = waiting.get(e.target);
        if (!d) continue;
        waiting.delete(e.target);
        seen?.unobserve(e.target);
        due.push(d);
      }
      if (due.length && !frame) frame = requestAnimationFrame(pump);
    },
    // rootMargin reaches past the window only; the list scrolls in a box of its own, whose reach is
    // scrollMargin (a browser without it ignores it)
    { rootMargin: '320px 0px', scrollMargin: '320px 0px' } as IntersectionObserverInit,
  );
  waiting.set(el, draw);
  seen.observe(el);
  return () => {
    waiting.delete(el);
    seen?.unobserve(el);
    const i = due.indexOf(draw);
    if (i >= 0) due.splice(i, 1);
  };
}

/** a coin at px css pixels square. grey: flat and grey, for the rulers in grey */
export default function Coin({ coin, px, grey = false, className = '' }: { coin: CoinFeatures; px: number; grey?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const density = useDensity();
  const n = Math.round(px * density);
  const key = `${JSON.stringify(coin)}|${px}|${density}|${grey ? 'g' : 'c'}`;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const copy = () => {
      const ctx = el.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.drawImage(strike(key, coin, px, density, grey), 0, 0);
      el.dataset.struck = '';
    };
    // already struck: copied before the frame is drawn, so a re-sorted row never shows a blank
    if (struck.has(key)) {
      copy();
      return;
    }
    // until then a quiet disc in its place (.rl-coin), and the face comes up out of it
    delete el.dataset.struck;
    return whenNear(el, () => {
      copy();
      play(el, [{ opacity: 0.12, offset: 0 }], DUR.move);
    });
    // the key holds the coin's features
  }, [key]);
  return <canvas ref={ref} width={n} height={n} className={`rl-coin ${className}`} style={{ width: px, height: px }} aria-hidden="true" />;
}

/** warm the coins a list is about to show, at idle, so the first scroll finds them struck */
export function strikeAhead(list: readonly { coin: CoinFeatures; grey: boolean; px: number }[]) {
  const d = dpr;
  for (const { coin, grey, px } of list) {
    const key = `${JSON.stringify(coin)}|${px}|${d}|${grey ? 'g' : 'c'}`;
    if (!struck.has(key)) ahead.push(() => void strike(key, coin, px, d, grey));
  }
  if (ahead.length && !frame && typeof requestAnimationFrame !== 'undefined') frame = requestAnimationFrame(pump);
}
