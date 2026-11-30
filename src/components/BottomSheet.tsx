// the drag writes the element's height directly and React only hears the final
// snap, so the heavy content inside costs nothing per frame.

import { createContext, useCallback, useContext, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type Ref, type RefObject } from 'react';
import { useApp, type AppState } from '../lib/useAppState';
import { peekProse } from '../lib/prose';
import { noteReadingTop } from '../lib/readingPlace';

export type SnapId = 'peek' | 'half' | 'full';

/** fraction of the available height visible at each snap */
const SNAP_FRACTION: Record<SnapId, number> = {
  peek: 0.2,
  half: 0.55,
  full: 0.92,
};

const ORDER: SnapId[] = ['peek', 'half', 'full'];

// past this the flick direction wins over proximity
const FLICK_VELOCITY = 0.45; // px per ms
const RUBBER = 0.35; // resistance past the top stop

export interface BottomSheetHandle {
  snapTo: (id: SnapId) => void;
}

// what is inside the sheet can move it: the reader's region rows open a history that has to be
// read, so they lift the sheet back up after the globe's request has folded it to a peek
const SheetContext = createContext<BottomSheetHandle | null>(null);
/** the sheet this content sits in, or null in the side reader */
export const useSheet = () => useContext(SheetContext);

// the header sits outside the scroller but follows it (the title, the progress line)
const ScrollerContext = createContext<HTMLElement | null>(null);
/** the sheet's reading scroller, for its header */
export const useSheetScroller = () => useContext(ScrollerContext);

/** what the reader has open, as a key: `event:<id>`, `region:<id>` or `polity:<id>` */
export function readingKey(app: Pick<AppState, 'selectedRegion' | 'selectedPolity' | 'event'>): string {
  return app.selectedRegion ? `region:${app.selectedRegion}` : app.selectedPolity ? `polity:${app.selectedPolity}` : `event:${app.event.id}`;
}

/**
 * a new event, region or polity opens at the top; Short and Full keep your place. while a
 * region's history is open, jumping along it changes the event but keeps your place in the list.
 * coming back from a history to the event you left puts you where you were reading it, and so do
 * Back and Forward
 */
export function useNewReadingAtTop(ref: RefObject<HTMLElement | null>) {
  const app = useApp();
  const reading = readingKey(app);
  const restore = app.restore;
  const event = app.event;
  // the place has to be noted as you read: by the layout effect the shorter history has
  // already clamped it. listened for on the document because the side reader's scroller
  // remounts when it is folded and opened again
  // a scroller that remounted (the side reader folded and opened) starts at the top with no
  // scroll event, so a place noted on the old one no longer holds: keep which element it was
  const last = useRef<{ el: HTMLElement | null; top: number }>({ el: null, top: 0 });
  const left = useRef<{ id: string; top: number } | null>(null);
  // what is open as of this render: a scroll event can arrive after the reading has changed but
  // before the listener below has been swapped for the new reading's
  const readingNow = useRef(reading);
  readingNow.current = reading;
  useEffect(() => {
    if (!reading.startsWith('event:')) return;
    const id = reading.slice(6);
    const onScroll = (e: Event) => {
      if (e.target !== ref.current || !ref.current) return;
      last.current = { el: ref.current, top: ref.current.scrollTop };
      // for the history entry and the reader's place. not the scroll a history makes as it opens
      // at its top: that one still reached this listener, and wrote the event's place as 0
      if (readingNow.current === reading) noteReadingTop(id, ref.current.scrollTop);
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => document.removeEventListener('scroll', onScroll, { capture: true });
  }, [reading, ref]);
  const holding = useRef<(() => void) | null>(null);
  useEffect(() => () => holding.current?.(), []);
  const prevKey = useRef(reading);
  useLayoutEffect(() => {
    const was = prevKey.current;
    prevKey.current = reading;
    const el = ref.current;
    if (was === reading) return;
    holding.current?.();
    holding.current = null;
    let top = 0;
    if (was.startsWith('event:') && !reading.startsWith('event:')) {
      left.current = { id: was.slice(6), top: last.current.el === el ? last.current.top : 0 };
    } else if (reading.startsWith('event:')) {
      if (left.current && reading === `event:${left.current.id}`) top = left.current.top;
      left.current = null;
      if (restore && reading === `event:${restore.id}`) top = restore.top;
    }
    if (el) el.scrollTop = top;
    last.current = { el, top };
    // the text of an entry can still be on its way when Back returns to it (after a reload, say):
    // hold the place until it has come. a place reached at once is held too, for a moment: webkit's
    // scroll anchoring moved it 25px as the reading settled under it
    if (el && top > 0) holding.current = holdPlace(el, top, () => !!peekProse(event));
    // the restore and the event are read as they stand when the reading changes, not a reason to
    // scroll again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reading, ref]);
}

/**
 * keeps putting a scroller back at `top` while its content grows into reach. the text is what
 * grows it, and on a slow line it took 9 s to come: the hold lasts until `arrived` says it is in,
 * then 2 s more for what comes with it, and never more than 15 s. once the place is reached it
 * holds a moment longer and lets go. whatever the reader does with the scroller first wins, and so
 * does anything else that scrolls it (a scrollbar, a search in the page, a screen reader).
 * returns the way to stop early.
 *
 * the browser's scroll anchoring is off while it holds (data-holding, reader-shell.css). webkit
 * anchored the reading as it settled under a place just restored and moved it up 25px, with no
 * script involved: a scroll that left both the bottom and the place, so the hold took it for the
 * reader's and gave up at the skeleton's foot, and the text came in with the reader 3000px short
 */
function holdPlace(el: HTMLElement, top: number, arrived: () => boolean): () => void {
  const kinds = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
  el.setAttribute('data-holding', '');
  // where the hold last put it. until the text is in, that is the bottom, and the bottom moves
  // when the content or the sheet does; a scroll that leaves both is somebody else's
  let put = el.scrollTop;
  let grace = 0;
  let settle = 0;
  // once the text is in, the last 2 s start
  const lastStretch = () => {
    if (!grace && arrived()) grace = window.setTimeout(stop, 2000);
  };
  // the place is reached: what settles under it in the next moment can't move it
  const reached = () => {
    if (!settle) settle = window.setTimeout(stop, 400);
  };
  const ro = new ResizeObserver(() => {
    el.scrollTop = top;
    put = el.scrollTop;
    if (put >= top - 1) reached();
    else lastStretch();
  });
  // the scroller itself too: a sheet dragged taller or shorter changes how far down it can go
  ro.observe(el);
  for (const c of Array.from(el.children)) ro.observe(c);
  const onScroll = () => {
    if (el.scrollTop < el.scrollHeight - el.clientHeight - 1 && Math.abs(el.scrollTop - put) > 1) stop();
  };
  const cap = window.setTimeout(stop, 15000);
  lastStretch();
  kinds.forEach((k) => el.addEventListener(k, stop, { passive: true }));
  el.addEventListener('scroll', onScroll, { passive: true });
  function stop() {
    ro.disconnect();
    el.removeAttribute('data-holding');
    window.clearTimeout(grace);
    window.clearTimeout(settle);
    window.clearTimeout(cap);
    kinds.forEach((k) => el.removeEventListener(k, stop));
    el.removeEventListener('scroll', onScroll);
  }
  return stop;
}

const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

/**
 * someone who starts reading during playback wants to read, so their own scrolling pauses it.
 * only what a person does counts (the wheel, a drag, a key): the scroller moving on its own, as
 * it does for every new event, must not
 */
export function usePauseOnRead(el: HTMLElement | null) {
  const { playing, setPlaying } = useApp();
  useEffect(() => {
    if (!el || !playing) return;
    const pause = () => setPlaying(false);
    // a sideways swipe on a trackpad doesn't scroll the reading
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) pause();
    };
    let y0 = 0;
    const onTouchStart = (e: TouchEvent) => {
      y0 = e.touches[0]?.clientY ?? 0;
    };
    // a tap is not a scroll, and a finger never lands perfectly still
    const onTouchMove = (e: TouchEvent) => {
      if (Math.abs((e.touches[0]?.clientY ?? y0) - y0) > 6) pause();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey || !SCROLL_KEYS.has(e.key)) return;
      // Space on a button in the reading presses it
      if (e.key === ' ' && (e.target as Element | null)?.closest?.('button, summary, [role="button"]')) return;
      pause();
    };
    el.addEventListener('wheel', onWheel, { passive: true });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('keydown', onKey);
    };
  }, [el, playing, setPlaying]);
}

interface Props {
  children: ReactNode;
  /** doubles as the drag handle */
  header?: ReactNode;
  footer?: ReactNode;
  initial?: SnapId;
  onSnapChange?: (id: SnapId, heightPx: number) => void;
  onHeightChange?: (heightPx: number) => void;
  label?: string;
  handleRef?: Ref<BottomSheetHandle>;
  // horizontal flicks on the grab area step events. they live here and not on
  // the map because the map owns horizontal drag for panning
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
}

const AXIS_LOCK = 8; // px of travel before we commit to an axis
const SWIPE_MIN = 56; // px of horizontal travel that counts as a flick

export default function BottomSheet({
  children,
  header,
  footer,
  initial = 'half',
  onSnapChange,
  onHeightChange,
  label = 'Event details',
  handleRef,
  onSwipeLeft,
  onSwipeRight,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  // the scroller as state too, so the header's observers attach once it exists
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const scrollerRef = useCallback((el: HTMLDivElement | null) => {
    scrollRef.current = el;
    setScroller(el);
  }, []);
  const grabRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const [snap, setSnap] = useState<SnapId>(initial);
  const [dragging, setDragging] = useState(false);
  // the first height isn't a move: the sheet is drawn where it settles and glides only after that
  const [placed, setPlaced] = useState(false);

  // live drag bookkeeping, kept out of React state on purpose
  const drag = useRef({
    active: false,
    axis: 'undecided' as 'undecided' | 'x' | 'y',
    startX: 0,
    startY: 0,
    startH: 0,
    lastY: 0,
    lastT: 0,
    velocity: 0,
    dx: 0,
    pointerId: -1,
  });

  const availH = () => window.innerHeight;
  // a peek is exactly the header and the timeline under it, whatever the screen: any more showed
  // a sliver of half-cut text, and the room is the globe's. neither peek nor half may climb over
  // the top bar
  const heightFor = useCallback((id: SnapId) => {
    const H = availH();
    const h = Math.round(H * SNAP_FRACTION[id]);
    const root = rootRef.current;
    const border = root ? root.offsetHeight - root.clientHeight : 0;
    const chrome = (grabRef.current?.offsetHeight ?? 0) + (footRef.current?.offsetHeight ?? 0) + border;
    if (id === 'full') return h;
    if (id === 'peek') return Math.min(H - 56, chrome);
    return Math.min(H - 56, Math.max(h, chrome));
  }, []);

  const applyHeight = useCallback(
    (px: number) => {
      const el = rootRef.current;
      if (!el) return;
      el.style.height = `${px}px`;
      onHeightChange?.(px);
    },
    [onHeightChange]
  );

  // how tall the header was when the sheet last settled, for the watch on it below
  const settledGrip = useRef(0);
  const settle = useCallback(
    (id: SnapId) => {
      setSnap(id);
      const px = heightFor(id);
      settledGrip.current = grabRef.current?.offsetHeight ?? 0;
      applyHeight(px);
      onSnapChange?.(id, px);
    },
    [applyHeight, heightFor, onSnapChange]
  );
  const settleRef = useRef(settle);
  settleRef.current = settle;

  // before the first paint, so the page opens with the sheet where it belongs
  useLayoutEffect(() => {
    settle(initial);
    // taken in before the transition comes on: a height and a transition changed in the same
    // style pass would still glide from the fallback, on load
    rootRef.current?.getBoundingClientRect();
    setPlaced(true);
    const onResize = () => settle(snapRef.current);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the resize listener above closes over nothing, it reads the current snap from here
  const snapRef = useRef<SnapId>(initial);
  useEffect(() => {
    snapRef.current = snap;
  }, [snap]);

  useImperativeHandle(handleRef, () => ({ snapTo: settle }), [settle]);
  const handle = useMemo<BottomSheetHandle>(() => ({ snapTo: settle }), [settle]);

  // the header can gain a row (the way back) and lose it again. a peek is exactly the header and
  // the timeline, so the sheet settles again whenever the header is not the height it last
  // settled at. not mid-drag: the finger has the height then, and the drag's own end settles it.
  // one observer for the sheet's life, measured against the last settle: set up afresh on each
  // render, it began from the height the header already had, and never saw the row come or go
  useEffect(() => {
    const el = grabRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (el.offsetHeight !== settledGrip.current && !drag.current.active) settleRef.current(snapRef.current);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useNewReadingAtTop(scrollRef);
  usePauseOnRead(scroller);

  const endDrag = useCallback(() => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    setDragging(false);
    rootRef.current?.removeAttribute('data-lift');

    if (d.axis === 'x') {
      if (d.dx <= -SWIPE_MIN) onSwipeLeft?.();
      else if (d.dx >= SWIPE_MIN) onSwipeRight?.();
      return; // height was never touched
    }

    const el = rootRef.current;
    const current = el ? el.getBoundingClientRect().height : heightFor(snapRef.current);

    // a decisive flick goes one stop that way, otherwise snap to the nearest
    let target: SnapId;
    if (Math.abs(d.velocity) > FLICK_VELOCITY) {
      const dir = d.velocity < 0 ? 1 : -1; // dragging up grows the sheet
      const i = ORDER.indexOf(snapRef.current);
      target = ORDER[Math.max(0, Math.min(ORDER.length - 1, i + dir))];
    } else {
      target = ORDER.reduce((best, id) =>
        Math.abs(heightFor(id) - current) < Math.abs(heightFor(best) - current) ? id : best
      );
    }
    settle(target);
  }, [heightFor, settle]);

  // the drag is followed from the window: a mouse can leave the header before the drag commits,
  // and a finger starts out captured to whatever child it landed on. capture is only taken once
  // the movement is clearly a drag, so a plain press on a header button stays a click
  const detach = useRef<(() => void) | null>(null);
  useEffect(() => () => detach.current?.(), []);

  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d.active) return;

    d.dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    // commit to one axis once, so a sloppy diagonal can't do both
    if (d.axis === 'undecided') {
      if (Math.abs(d.dx) < AXIS_LOCK && Math.abs(dy) < AXIS_LOCK) return;
      d.axis = Math.abs(d.dx) > Math.abs(dy) ? 'x' : 'y';
      if (d.axis === 'x' && !onSwipeLeft && !onSwipeRight) d.axis = 'y';
      try {
        grabRef.current?.setPointerCapture(e.pointerId);
      } catch {
        /* capture is an enhancement */
      }
      // a sheet lifted from a peek shows its reading as it comes up, not only once it lands.
      // an attribute React doesn't own, so the drag still costs no render
      if (d.axis === 'y') rootRef.current?.setAttribute('data-lift', '');
    }
    if (d.axis === 'x') return;

    const dt = e.timeStamp - d.lastT;
    if (dt > 0) d.velocity = (e.clientY - d.lastY) / dt;
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;

    let next = d.startH - dy;
    const max = heightFor('full');
    const min = 44; // never fully vanish, the handle stays grabbable
    if (next > max) next = max + (next - max) * RUBBER; // rubber-band past the top
    if (next < min) next = min;
    applyHeight(next);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const el = rootRef.current;
    if (!el || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const d = drag.current;
    d.active = true;
    d.axis = 'undecided';
    d.pointerId = e.pointerId;
    d.startX = e.clientX;
    d.startY = e.clientY;
    d.startH = el.getBoundingClientRect().height;
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;
    d.velocity = 0;
    d.dx = 0;
    setDragging(true);

    detach.current?.();
    const id = e.pointerId;
    const move = (ev: PointerEvent) => {
      if (ev.pointerId === id) onMove(ev);
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      stop();
      endDrag();
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      detach.current = null;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    detach.current = stop;
  };

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label={label}
      // what the reading does at a peek (it fades away) and the sheet's fill at full live in
      // reader-shell.css
      data-snap={snap}
      // h-[55dvh] is only a fallback until the imperative style.height lands
      className="reader-sheet glass-strong pad-x-safe absolute inset-x-0 bottom-0 z-20 flex h-[55dvh] flex-col rounded-t-3xl border-b-0"
      // height is deliberately not in this style object: settle() and the drag write it
      // directly, and a React-owned value would snap the sheet back on any re-render
      style={{
        // no transition mid-drag, the finger is the animation, nor on the first paint
        transition: dragging || !placed ? 'none' : 'height 260ms cubic-bezier(0.2, 0.7, 0.3, 1)',
        willChange: 'height',
      }}
    >
      <ScrollerContext.Provider value={scroller}>
        {/* touch-none so the browser doesn't claim the gesture */}
        <div
          ref={grabRef}
          className="sheet-grip touch-none shrink-0 cursor-grab active:cursor-grabbing"
          onPointerDown={onPointerDown}
        >
          <div className="flex h-6 items-center justify-center" aria-hidden="true">
            <span className="sheet-grab h-1 w-10 rounded-full" />
          </div>
          {header}
        </div>

        {/* focusable so a keyboard can scroll the reading, and the app's keys leave it to do so. at a
            peek it can't be seen, so it can't be reached either: Tab and a screen reader go past it
            (the header's middle button brings it up) */}
        <div
          ref={scrollerRef}
          tabIndex={0}
          role="region"
          aria-label="Reading"
          data-reader-scroll=""
          inert={snap === 'peek'}
          className="sheet-scroll scroll-slim min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <SheetContext.Provider value={handle}>{children}</SheetContext.Provider>
        </div>
      </ScrollerContext.Provider>

      {footer && (
        // the border keeps its pixel (the peek is measured with it); reader-shell.css draws it as a
        // hairline that fades at both ends
        <div ref={footRef} className="sheet-foot pad-bottom-safe shrink-0 border-t">
          {footer}
        </div>
      )}
    </div>
  );
}

export { SNAP_FRACTION };
