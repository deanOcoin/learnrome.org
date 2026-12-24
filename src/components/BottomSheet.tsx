// the drag writes the element's height directly and React only hears the final
// snap, so the heavy content inside costs nothing per frame.

import { createContext, useCallback, useContext, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode, type Ref, type RefObject } from 'react';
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

// the site's bar across the top of the page
const TOP_BAR = 56; // px

// what a browser zoomed to 300 or 400% leaves of a window (427 by 267, 320 by 200): the header, the
// reading and the timeline don't fit in it together, and the reading had no height at all. there
// the timeline steps aside while the sheet is up (reader-shell.css and AppShell ask the same of the
// window). a small phone on its side with its browser's bars showing is this short too, or one that
// shares its screen with another app
const TINY = '(max-height: 319px)';

/**
 * how tall the sheet stands at a stop, in a window `H` tall. a peek is exactly the header and the
 * timeline under it (`chrome`), whatever the screen: any more showed a sliver of half-cut text, and
 * the room is the globe's. neither peek nor half may climb over the top bar. in a tiny window half
 * comes up to that bar and full takes the window
 */
export function stopHeight(id: SnapId, H: number, chrome: number, tiny: boolean): number {
  if (id === 'peek') return Math.min(H - TOP_BAR, chrome);
  if (tiny) return id === 'full' ? H : H - TOP_BAR;
  const h = Math.round(H * SNAP_FRACTION[id]);
  return id === 'full' ? h : Math.min(H - TOP_BAR, Math.max(h, chrome));
}

// past this the flick direction wins over proximity
const FLICK_VELOCITY = 0.45; // px per ms
const RUBBER = 0.35; // resistance past the top stop
// how the sheet settles once let go. in the style and written by hand at a drag's two ends
const SETTLE = 'height 260ms cubic-bezier(0.2, 0.7, 0.3, 1)';

// a finger on the reading: how far it goes before anyone says whose drag it is. more than a
// tap's wobble, and less than the browser's own slop (10 to 15px): the answer has to come before
// the browser starts scrolling the text
const READING_SLOP = 6;
// held still this long, the press is the browser's (it selects a word), and so is what follows
const LONG_PRESS = 500; // ms

/**
 * a finger on the reading has moved: does it move the sheet, or scroll the text? asked once, at
 * the first few pixels, because the browser's scrolling and the sheet's drag can't share a
 * gesture. at half the sheet grows before the text scrolls, and comes down once the text is at
 * its top; at full only a pull down from the very top is the sheet's. sideways is never ours
 */
export function readingDrag(at: { snap: SnapId; top: number; dx: number; dy: number; heldMs: number }): 'wait' | 'sheet' | 'text' {
  const { snap, top, dx, dy } = at;
  if (Math.abs(dx) < READING_SLOP && Math.abs(dy) < READING_SLOP) return 'wait';
  if (Math.abs(dy) <= Math.abs(dx) || at.heldMs >= LONG_PRESS) return 'text';
  // under 1, not 0: webkit reports a top it is bouncing past as negative, and a zoomed page in halves
  const atTop = top < 1;
  if (snap === 'half') return dy < 0 || atTop ? 'sheet' : 'text';
  if (snap === 'full') return dy > 0 && atTop ? 'sheet' : 'text';
  return 'text';
}

// a reading scrolled less than this when the sheet comes down from full goes back to its top
const NEAR_TOP = 64; // px

// a finger that has been still this long when it lifts was holding the sheet, not flicking it
const REST = 150; // ms

/**
 * where a sheet let go of comes to rest. a flick goes to the next stop that way from where the
 * sheet IS, never more than one stop from the one the drag began at: pushed from half nearly to
 * full and flicked back, it returns to half, not to a peek. a slow release, or a finger that
 * rested before lifting (its last speed is old news), goes to the nearest stop, and of two as near
 * the taller: in the smallest windows a peek and half stand as high, and a peek has no reading
 */
export function landing(at: { heights: Record<SnapId, number>; from: SnapId; height: number; velocity: number; restedMs: number }): SnapId {
  const { heights, height } = at;
  if (Math.abs(at.velocity) <= FLICK_VELOCITY || at.restedMs > REST) {
    return ORDER.reduce((best, id) => (Math.abs(heights[id] - height) <= Math.abs(heights[best] - height) ? id : best));
  }
  // dragging up grows the sheet
  const to = at.velocity < 0 ? (ORDER.find((id) => heights[id] > height + 1) ?? 'full') : ([...ORDER].reverse().find((id) => heights[id] < height - 1) ?? 'peek');
  const i = ORDER.indexOf(at.from);
  return ORDER[Math.max(i - 1, Math.min(i + 1, ORDER.indexOf(to)))];
}

/** something between the finger and the reading that takes a drag itself: leave it to it */
function takesItsOwnDrag(target: EventTarget | null, scroller: HTMLElement): boolean {
  for (let el = target instanceof Element ? target : null; el && el !== scroller; el = el.parentElement) {
    if (el.matches('input, textarea, select, [draggable="true"]')) return true;
    const cs = getComputedStyle(el);
    if (cs.touchAction === 'none' || cs.touchAction === 'pan-x') return true;
    if (/auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) return true;
  }
  return false;
}

const selecting = () => {
  const s = typeof document !== 'undefined' ? document.getSelection() : null;
  return !!s && !s.isCollapsed;
};

export interface BottomSheetHandle {
  snapTo: (id: SnapId) => void;
}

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
      // where the reader had got to as the history opened over it, before any place Back put them at
      // earlier: they may have read on since
      if (left.current && reading === `event:${left.current.id}`) top = left.current.top;
      else if (restore && reading === `event:${restore.id}`) top = restore.top;
      left.current = null;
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
export function usePauseOnRead(el: HTMLElement | null, puttingAway?: RefObject<boolean>) {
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
      // a finger pulling the phone's sheet down by its text is putting the reading away to watch
      if (puttingAway?.current) return;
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
  const barRef = useRef<HTMLDivElement>(null);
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
    // a drag begun on the reading, by a finger. until it has moved a little it is only waiting
    // (a tap, the text's own scroll and the sheet's drag all start the same way) and the sheet
    // is not being dragged: `active` comes with the answer
    from: 'grip' as 'grip' | 'body',
    // pressed on the bar itself, not on the header's own buttons
    onBar: false,
    waiting: false,
    downX: 0,
    downY: 0,
    downT: 0,
    selected: false,
    startTop: 0,
    inText: false,
    // a pull down at full that began as the text's scroll: once the text reaches its top, the rest
    // of the same pull is the sheet's, as a native sheet does. the browser has the gesture by then
    // (its pointer is cancelled), so the touch events carry it from there (`byTouch`)
    handoff: false,
    byTouch: false,
  });
  // true while a finger that started on the reading is lowering the sheet (usePauseOnRead)
  const puttingAway = useRef(false);

  const heightFor = useCallback((id: SnapId) => {
    const root = rootRef.current;
    const border = root ? root.offsetHeight - root.clientHeight : 0;
    const chrome = (grabRef.current?.offsetHeight ?? 0) + (footRef.current?.offsetHeight ?? 0) + border;
    return stopHeight(id, window.innerHeight, chrome, window.matchMedia(TINY).matches);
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
      // leaving full with the reading scrolled only a little: its first lines would stay cut under
      // the header, so it goes back to its top
      const sc = scrollRef.current;
      if (id !== 'full' && snapRef.current === 'full' && sc && sc.scrollTop > 0 && sc.scrollTop < NEAR_TOP) sc.scrollTop = 0;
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

  // a finger takes the sheet from where it IS. caught while still gliding to a stop, dropping
  // the transition alone would put it at the glide's end for one move: the height it has at this
  // instant is written first. the transition by hand, as the first move can come before React draws
  const hold = (el: HTMLElement) => {
    const h = el.getBoundingClientRect().height;
    el.style.transition = 'none';
    if (Math.abs(h - parseFloat(el.style.height)) > 0.5) applyHeight(h);
    return h;
  };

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

  // a finger on the reading, once it has moved: the sheet's, or the text's? called by whichever
  // hears of the move first (the pointer event does, in chrome and webkit; the touch event is the
  // one that can stop the browser scrolling, so it asks too)
  const judge = (x: number, y: number, t: number) => {
    const d = drag.current;
    const el = rootRef.current;
    const sc = scrollRef.current;
    if (!d.waiting || !el || !sc) return;
    const who = readingDrag({ snap: snapRef.current, top: sc.scrollTop, dx: x - d.downX, dy: y - d.downY, heldMs: t - d.downT });
    if (who === 'wait') return;
    d.waiting = false;
    // a word picked out by a long press since the finger landed: the browser has this one
    if (who === 'text' || (!d.selected && selecting())) {
      // the text scrolls back toward its top under a pull down at full: watched, so the sheet can
      // take what is left of the pull once it gets there
      d.handoff = who === 'text' && snapRef.current === 'full' && y > d.downY && Math.abs(y - d.downY) > Math.abs(x - d.downX) && !(!d.selected && selecting());
      d.lastY = y;
      detach.current?.();
      return;
    }
    d.active = true;
    d.axis = 'y';
    // measured from here, not from where the finger landed, so the sheet doesn't jump by the
    // few pixels it took to decide
    d.startX = x;
    d.startY = y;
    // the finger is the animation from here
    d.startH = hold(el);
    d.startTop = sc.scrollTop;
    d.inText = false;
    d.dx = 0;
    d.lastY = y;
    d.lastT = t;
    // a flick can be over in two or three moves: its speed so far counts
    d.velocity = (y - d.downY) / Math.max(1, t - d.downT);
    puttingAway.current = y > d.downY;
    // no capture, unlike the handle's drag: this one can begin inside the browser's slop, where
    // the press may still turn out a tap on a link, and a captured pointer would take its click.
    // the window hears the rest either way
    el.setAttribute('data-lift', '');
    setDragging(true);
  };
  const judgeRef = useRef(judge);
  judgeRef.current = judge;

  // what the touch listeners below call, set further down once the functions exist
  const handOffRef = useRef<(y: number, t: number) => void>(() => {});
  const moveRef = useRef<(e: PointerEvent) => void>(() => {});
  const endDragRef = useRef<(t: number) => void>(() => {});

  // the one listener that can keep the browser from scrolling the text under a drag that is the
  // sheet's: it has to be able to cancel, so it can't be passive, and it cancels nothing else.
  // before usePauseOnRead, so it has answered by the time that hook hears the same move
  useEffect(() => {
    if (!scroller) return;
    const letGo = () => {
      const d = drag.current;
      if (d.from !== 'body' || !d.waiting) return;
      d.waiting = false;
      detach.current?.();
    };
    const onTouchMove = (e: TouchEvent) => {
      const d = drag.current;
      if (d.from !== 'body') return;
      if (d.waiting) {
        // two fingers are a pinch; a move that can't be cancelled is one the browser already has
        if (e.touches.length > 1 || !e.cancelable) return letGo();
        judgeRef.current(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp);
      }
      if (d.handoff && !d.active) {
        const y = e.touches[0]?.clientY ?? d.lastY;
        if (e.touches.length > 1) d.handoff = false;
        // at the top, and still going down: the sheet takes the pull from this point on
        else if (scroller.scrollTop < 1 && y > d.lastY) handOffRef.current(y, e.timeStamp);
        d.lastY = y;
      } else if (d.byTouch && d.active && e.touches[0]) {
        moveRef.current({ clientX: e.touches[0].clientX, clientY: e.touches[0].clientY, timeStamp: e.timeStamp, pointerId: d.pointerId } as PointerEvent);
      }
      if (d.active && e.cancelable) e.preventDefault();
    };
    // the end of a pull the touch events carried (the pointer's own end never comes: the browser
    // cancelled it when it began scrolling the text)
    const onTouchEnd = (e: TouchEvent) => {
      const d = drag.current;
      if (e.touches.length) return;
      d.handoff = false;
      if (!d.byTouch) return;
      d.byTouch = false;
      endDragRef.current(e.timeStamp);
    };
    scroller.addEventListener('touchmove', onTouchMove, { passive: false });
    scroller.addEventListener('touchend', onTouchEnd);
    scroller.addEventListener('touchcancel', onTouchEnd);
    // a long press that opened the browser's menu
    scroller.addEventListener('contextmenu', letGo);
    return () => {
      scroller.removeEventListener('touchmove', onTouchMove);
      scroller.removeEventListener('touchend', onTouchEnd);
      scroller.removeEventListener('touchcancel', onTouchEnd);
      scroller.removeEventListener('contextmenu', letGo);
    };
  }, [scroller]);

  usePauseOnRead(scroller, puttingAway);

  const endDrag = useCallback((liftedAt: number) => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    puttingAway.current = false;
    setDragging(false);
    const el = rootRef.current;
    el?.removeAttribute('data-lift');
    // what hold() wrote by hand, put back by hand: React only writes a style it thinks has changed
    if (el) el.style.transition = SETTLE;
    const current = el ? el.getBoundingClientRect().height : heightFor(snapRef.current);

    if (d.axis === 'x') {
      if (d.dx <= -SWIPE_MIN) onSwipeLeft?.();
      else if (d.dx >= SWIPE_MIN) onSwipeRight?.();
      // the swipe never moved the sheet, but the press may have caught it mid-glide: on it goes
      if (Math.abs(current - heightFor(snapRef.current)) > 0.5) settle(snapRef.current);
      return;
    }
    // a press that never became a drag (a tap on the header): the stop it was at, or on its way to
    if (d.axis === 'undecided') {
      // on the bar it does what the heading under it does
      settle(d.onBar ? (snapRef.current === 'full' ? 'half' : 'full') : snapRef.current);
      return;
    }

    // let go while the same finger was scrolling the text: the sheet is where it was taken
    if (d.from === 'body' && d.inText) {
      settle('full');
      return;
    }
    settle(
      landing({
        heights: { peek: heightFor('peek'), half: heightFor('half'), full: heightFor('full') },
        from: snapRef.current,
        height: current,
        velocity: d.velocity,
        restedMs: liftedAt - d.lastT,
      })
    );
  }, [heightFor, settle]);

  // the drag is followed from the window: a mouse can leave the header before the drag commits,
  // and a finger starts out captured to whatever child it landed on. capture is only taken once
  // the movement is clearly a drag, so a plain press on a header button stays a click
  const detach = useRef<(() => void) | null>(null);
  useEffect(() => () => detach.current?.(), []);

  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (d.waiting) {
      judge(e.clientX, e.clientY, e.timeStamp);
      return;
    }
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
    const sc = scrollRef.current;
    if (d.from === 'body' && sc) {
      // a finger on the reading that has taken the sheet to full goes on into the text: the same
      // drag scrolls it by what is left over, and gives it back on the way down
      const over = Math.max(0, next - max);
      if (over > 0 || d.inText) sc.scrollTop = d.startTop + over;
      d.inText = over > 0;
      if (over > 0) puttingAway.current = false;
      next = Math.min(next, max);
    } else if (next > max) next = max + (next - max) * RUBBER; // rubber-band past the top
    if (next < min) next = min;
    applyHeight(next);
  };
  moveRef.current = onMove;
  endDragRef.current = endDrag;
  // a pull down at full that scrolled the text back to its top goes on as the sheet's drag, measured
  // from where the text got there, so the sheet moves from where it is, by no jump
  handOffRef.current = (y: number, t: number) => {
    const d = drag.current;
    const el = rootRef.current;
    if (!el) return;
    d.handoff = false;
    d.byTouch = true;
    d.active = true;
    d.axis = 'y';
    d.startY = y;
    d.startH = hold(el);
    d.startTop = 0;
    d.inText = false;
    d.dx = 0;
    d.lastY = y;
    d.lastT = t;
    d.velocity = 0;
    puttingAway.current = true;
    el.setAttribute('data-lift', '');
    setDragging(true);
  };

  // the drag is heard on the window until the pointer lifts or is taken away
  const follow = (id: number) => {
    detach.current?.();
    const move = (ev: PointerEvent) => {
      if (ev.pointerId === id) onMove(ev);
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      stop();
      // a finger on the reading that never became the sheet's drag settles nothing
      drag.current.waiting = false;
      // a press the browser took away is no tap
      if (ev.type === 'pointercancel') drag.current.onBar = false;
      endDrag(ev.timeStamp);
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

  // a finger on the reading. only a finger: a mouse has the wheel and the handle, and drags to
  // select. nothing is decided here, and nothing is captured: a tap must stay a tap
  const onReadingDown = (e: React.PointerEvent) => {
    const sc = scrollRef.current;
    const d = drag.current;
    if (e.pointerType !== 'touch' || !sc || d.active) return;
    // a second finger: a pinch, the page's
    if (!e.isPrimary) {
      if (d.waiting) {
        d.waiting = false;
        detach.current?.();
      }
      return;
    }
    if (takesItsOwnDrag(e.target, sc)) return;
    d.from = 'body';
    d.handoff = false;
    d.byTouch = false;
    d.waiting = true;
    d.axis = 'undecided';
    d.pointerId = e.pointerId;
    d.downX = e.clientX;
    d.downY = e.clientY;
    d.downT = e.timeStamp;
    d.selected = selecting();
    follow(e.pointerId);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const el = rootRef.current;
    if (!el || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const d = drag.current;
    // one finger's: a second takes nothing from the first, and two fingers' press is no tap. (not
    // primary alone: a finger resting on the globe is the page's first, and the bar still moves)
    if (d.active && !e.isPrimary) {
      d.onBar = false;
      return;
    }
    d.active = true;
    d.axis = 'undecided';
    d.pointerId = e.pointerId;
    d.startX = e.clientX;
    d.startY = e.clientY;
    d.startH = hold(el);
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;
    d.velocity = 0;
    d.dx = 0;
    d.from = 'grip';
    d.onBar = !!barRef.current?.contains(e.target as Node);
    d.waiting = false;
    d.handoff = false;
    d.byTouch = false;
    setDragging(true);
    follow(e.pointerId);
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
      className="reader-sheet pad-x-safe absolute inset-x-0 bottom-0 z-20 flex h-[55dvh] flex-col"
      // height is deliberately not in this style object: settle() and the drag write it
      // directly, and a React-owned value would snap the sheet back on any re-render
      style={{
        // no transition mid-drag, the finger is the animation, nor on the first paint
        transition: dragging || !placed ? 'none' : SETTLE,
        willChange: 'height',
      }}
    >
      <ScrollerContext.Provider value={scroller}>
        {/* the header and the reading are the page's main landmark, as the desktop's reading is, so
            a screen reader's jump to it lands on the entry (at a peek, on the header's own heading).
            inside the sheet's dialog, which is no landmark; the timeline under it stays its own */}
        <main className="flex min-h-0 flex-1 flex-col">
          {/* touch-none so the browser doesn't claim the gesture */}
          <div
            ref={grabRef}
            className="sheet-grip touch-none shrink-0 cursor-grab active:cursor-grabbing"
            onPointerDown={onPointerDown}
          >
            <div ref={barRef} className="flex h-6 items-center justify-center" aria-hidden="true">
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
            onPointerDown={onReadingDown}
            className="sheet-scroll scroll-slim min-h-0 flex-1 overflow-y-auto overscroll-contain"
          >
            {children}
          </div>
        </main>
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
