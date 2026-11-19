// the drag writes the element's height directly and React only hears the final
// snap, so the heavy content inside costs nothing per frame.

import { createContext, useCallback, useContext, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type Ref, type RefObject } from 'react';
import { useApp } from '../lib/useAppState';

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

/**
 * a new event, region or polity opens at the top; Short and Full keep your place. while a
 * region's history is open, jumping along it changes the event but keeps your place in the list.
 * coming back from a history to the event you left puts you where you were reading it
 */
export function useNewReadingAtTop(ref: RefObject<HTMLElement | null>) {
  const app = useApp();
  const reading = app.selectedRegion ? `region:${app.selectedRegion}` : app.selectedPolity ? `polity:${app.selectedPolity}` : `event:${app.event.id}`;
  // the place has to be noted as you read: by the layout effect the shorter history has
  // already clamped it. listened for on the document because the side reader's scroller
  // remounts when it is folded and opened again
  // a scroller that remounted (the side reader folded and opened) starts at the top with no
  // scroll event, so a place noted on the old one no longer holds: keep which element it was
  const last = useRef<{ el: HTMLElement | null; top: number }>({ el: null, top: 0 });
  const left = useRef<{ id: string; top: number } | null>(null);
  useEffect(() => {
    if (!reading.startsWith('event:')) return;
    const onScroll = (e: Event) => {
      if (e.target === ref.current && ref.current) last.current = { el: ref.current, top: ref.current.scrollTop };
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => document.removeEventListener('scroll', onScroll, { capture: true });
  }, [reading, ref]);
  const prevKey = useRef(reading);
  useLayoutEffect(() => {
    const was = prevKey.current;
    prevKey.current = reading;
    const el = ref.current;
    if (was === reading) return;
    let top = 0;
    if (was.startsWith('event:') && !reading.startsWith('event:')) {
      left.current = { id: was.slice(6), top: last.current.el === el ? last.current.top : 0 };
    } else if (reading.startsWith('event:')) {
      if (left.current && reading === `event:${left.current.id}`) top = left.current.top;
      left.current = null;
    }
    if (el) el.scrollTop = top;
    last.current = { el, top };
  }, [reading, ref]);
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
  const scrollRef = useRef<HTMLDivElement>(null);
  const grabRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const [snap, setSnap] = useState<SnapId>(initial);
  const [dragging, setDragging] = useState(false);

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
  // a peek must still show the whole header and the timeline under it, whatever the screen, and
  // neither peek nor half may climb over the top bar
  const heightFor = useCallback((id: SnapId) => {
    const H = availH();
    const h = Math.round(H * SNAP_FRACTION[id]);
    const chrome = (grabRef.current?.offsetHeight ?? 0) + (footRef.current?.offsetHeight ?? 0);
    if (id === 'full') return h;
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

  const settle = useCallback(
    (id: SnapId) => {
      setSnap(id);
      const px = heightFor(id);
      applyHeight(px);
      onSnapChange?.(id, px);
    },
    [applyHeight, heightFor, onSnapChange]
  );

  useEffect(() => {
    settle(initial);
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

  useNewReadingAtTop(scrollRef);

  const endDrag = useCallback(() => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    setDragging(false);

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
      // h-[55dvh] is only a fallback until the imperative style.height lands
      className="glass-strong pad-x-safe absolute inset-x-0 bottom-0 z-20 flex h-[55dvh] flex-col rounded-t-3xl border-b-0"
      // height is deliberately not in this style object: settle() and the drag write it
      // directly, and a React-owned value would snap the sheet back on any re-render
      style={{
        // no transition mid-drag, the finger is the animation
        transition: dragging ? 'none' : 'height 260ms cubic-bezier(0.2, 0.7, 0.3, 1)',
        willChange: 'height',
      }}
    >
      {/* touch-none so the browser doesn't claim the gesture */}
      <div
        ref={grabRef}
        className="touch-none shrink-0 cursor-grab active:cursor-grabbing"
        onPointerDown={onPointerDown}
      >
        <div className="flex h-6 items-center justify-center" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-line-bright" />
        </div>
        {header}
      </div>

      {/* focusable so a keyboard can scroll the reading, and the app's keys leave it to do so */}
      <div
        ref={scrollRef}
        tabIndex={0}
        role="region"
        aria-label="Reading"
        data-reader-scroll=""
        className="scroll-slim min-h-0 flex-1 overflow-y-auto overscroll-contain focus-visible:outline-offset-[-2px]"
      >
        <SheetContext.Provider value={handle}>{children}</SheetContext.Provider>
      </div>

      {footer && (
        <div ref={footRef} className="pad-bottom-safe shrink-0 border-t border-line/70">
          {footer}
        </div>
      )}
    </div>
  );
}

export { SNAP_FRACTION };
