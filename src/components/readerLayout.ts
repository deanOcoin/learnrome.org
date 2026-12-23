// how the reading measures its own lines, and brings the reader back to a link once the globe has
// shown what it names

import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { motionOK } from '../lib/motion';

/**
 * what the three hooks below share: measure now, again when `watch` changes size (a frame later
 * where `late`, outside the observer's callback) and once more when the fonts are in (a late font
 * can move a word to the other row without changing any size). `setup` hands back the measurement,
 * or nothing where there is nothing to measure
 */
function useMeasured(watch: RefObject<HTMLElement | null>, key: unknown, setup: () => (() => void) | undefined, late = false) {
  useLayoutEffect(() => {
    const seen = watch.current;
    const mark = seen ? setup() : undefined;
    if (!seen || !mark) return;
    mark();
    let raf = 0;
    const ro = new ResizeObserver(
      late
        ? () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(mark);
          }
        : () => mark()
    );
    ro.observe(seen);
    let live = true;
    document.fonts?.ready.then(() => live && mark());
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
    // setup is made anew each render and reads only refs: the key says when to measure again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch, key]);
}

/**
 * on touch, rows of the meta line that put a button over a button are spaced a finger apart
 * (data-stacked), so each reaches 44px without taking the other's taps. a wrapped row of plain
 * words needs no room: spacing every wrap that wide left '3 min read' stranded on a line of its own
 */
export function useStackedRows(ref: RefObject<HTMLElement | null>, key: unknown) {
  // the line itself is watched, and measured in the observer's own callback
  useMeasured(ref, key, () => {
    const el = ref.current;
    if (!el || !window.matchMedia?.('(pointer: coarse)').matches) return;
    return () => {
      const reach = [...el.querySelectorAll('button')].map((b) => {
        const r = b.getBoundingClientRect();
        const half = Math.max(r.width, 44) / 2;
        const mid = r.left + r.width / 2;
        return { top: r.top, bottom: r.bottom, left: mid - half, right: mid + half };
      });
      el.toggleAttribute('data-stacked', reach.some((a) => reach.some((b) => b.top >= a.bottom && b.left < a.right && b.right > a.left)));
    };
  });
}

/**
 * the reading time ends the meta line where it fits on a row with something else. where it would
 * wrap onto a row of its own (a narrow phone, a short side reader, two long themes) it isn't shown
 * (data-lone; a screen reader still hears it): a row for three words pushed the headline under the
 * fold. measured with the time in place. a change of column is seen through the heading's width,
 * never the line's own size, which this changes, and acted on a frame later, outside the
 * observer's callback
 */
export function useLoneLength(line: RefObject<HTMLElement | null>, column: RefObject<HTMLElement | null>, key: unknown) {
  useMeasured(
    column,
    key,
    () => {
      const el = line.current;
      if (!el) return;
      return () => {
        el.removeAttribute('data-lone');
        const len = el.querySelector('[data-length]');
        const before = len?.previousElementSibling;
        // it's the last item, so once it wraps it's alone on its row
        if (len && before) el.toggleAttribute('data-lone', len.getBoundingClientRect().top >= before.getBoundingClientRect().bottom);
      };
    },
    true
  );
}

/**
 * how long a span lasted follows its dates where it fits on their last line. where it would make
 * the line taller (a narrow phone, a long date beside the Short and Full switch) it isn't shown
 * (data-lone; its twin is still heard), so the line never changes height. measured both ways
 * rather than by where the words land: the duration can take the date's last word down with it.
 * a change of column is seen through the heading's width, as useLoneLength sees it
 */
export function useLoneLasted(line: RefObject<HTMLElement | null>, column: RefObject<HTMLElement | null>, key: unknown) {
  useMeasured(
    column,
    key,
    () => {
      const el = line.current;
      if (!el || !el.querySelector('[data-lasted]')) return;
      return () => {
        el.removeAttribute('data-lone');
        const withIt = el.getBoundingClientRect().height;
        el.setAttribute('data-lone', '');
        const without = el.getBoundingClientRect().height;
        if (withIt <= without + 0.5) el.removeAttribute('data-lone');
      };
    },
    true
  );
}

/**
 * a place pressed with the phone sheet at full brings the sheet down to half, so the globe can be
 * seen turning (AppShell), and the word went down with it, under the fold. once the sheet has
 * settled, the reading brings the word back into view a third of the way down what shows, so the
 * lines before it come too. a wheel, a touch or a key in the reading meanwhile is the reader's
 * own move and stops it, and so does another event
 */
export function useBringBack(key: string) {
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), [key]);
  // foot: its foot set just above the reading's foot (an open row's actions, with its text over them)
  return (el: HTMLElement, foot = false) => {
    stop.current?.();
    const sc = el.closest<HTMLElement>('[data-reader-scroll]');
    if (!sc) return;
    const kinds = ['wheel', 'touchstart', 'keydown'] as const;
    const t0 = performance.now();
    let raf = 0;
    let last = -1;
    let still = 0;
    const end = () => {
      cancelAnimationFrame(raf);
      kinds.forEach((k) => sc.removeEventListener(k, end));
      if (stop.current === end) stop.current = null;
    };
    const tick = () => {
      // settled: the sheet's 260 ms are over and the reading has kept its height for two frames
      // (a busy phone can run late)
      const h = sc.clientHeight;
      still = h === last ? still + 1 : 0;
      last = h;
      const waited = performance.now() - t0;
      if (waited < 300 || (still < 2 && waited < 1200)) {
        raf = requestAnimationFrame(tick);
        return;
      }
      end();
      if (!el.isConnected) return;
      const s = sc.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      // the side reader's strip covers its top, and its scroll padding says how far
      const top = s.top + (parseFloat(getComputedStyle(sc).scrollPaddingTop) || 0);
      if (r.top >= top && r.bottom <= s.bottom) return;
      // the actions' foot to the reading's, but never the row's own name above the reading's top:
      // where the whole row is taller than the window it stays at the top and reads down
      const head = el.closest('li')?.getBoundingClientRect().top ?? r.top;
      const by = foot ? Math.min(r.bottom - s.bottom + 12, head - top) : r.top - top - (s.bottom - top - r.height) / 3;
      sc.scrollTo({ top: sc.scrollTop + by, behavior: motionOK() ? 'smooth' : 'auto' });
    };
    kinds.forEach((k) => sc.addEventListener(k, end, { passive: true }));
    raf = requestAnimationFrame(tick);
    stop.current = end;
  };
}
