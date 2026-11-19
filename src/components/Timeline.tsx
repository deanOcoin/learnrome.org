import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { ERAS, formatEventDate, formatYear, type EraId, type RomeEvent } from '../types';
import { makeTimelineScale, rebalanceSegments, TIMELINE_SEGMENTS } from '../lib/timelineScale';
import { snapToEvent } from '../lib/dateParser';
import { useElementSize } from '../lib/useElementSize';
import { useApp } from '../lib/useAppState';
import { useReadLog } from '../lib/readLog';
import { DUR, EASE_GLIDE, motionOK, play, useStepCadence } from '../lib/motion';

const PAD = 18;
const RULER_Y = 15; // century ruler baseline
const LABEL_BTN_H = 24;
const LABEL_INK_BOTTOM = 19; // where the visible text ends within the box
const ERA_H = 16;

// one row of landmarks at most: the reader and the year over the globe already name the
// current event, so the bar only has to orient. compact drops the landmarks altogether
function dimsFor(compact: boolean) {
  const LABEL_ROWS = compact ? [] : [20];
  const TICK_BASE = compact ? 52 : 74;
  const ERA_Y = TICK_BASE + 5;
  return { LABEL_ROWS, TICK_BASE, ERA_Y, H: ERA_Y + ERA_H + 7 };
}

const LABEL_FONT = '500 9px "Inter Variable", system-ui, sans-serif';
const READOUT_FONT = '600 10px "Inter Variable", system-ui, sans-serif';
const CHIP_ERA_FONT = '600 8px "Inter Variable", system-ui, sans-serif';
const RULER_FONT = '500 9px "Inter Variable", system-ui, sans-serif';
const ERA_MARK_FONT = '600 8px "Inter Variable", system-ui, sans-serif';
const ERA_FONT = '600 8.5px "Inter Variable", system-ui, sans-serif';
const ERA_TINY_FONT = '600 7.5px "Inter Variable", system-ui, sans-serif';
// what an era band says when its full name won't fit
const ERA_SHORT: Partial<Record<EraId, string>> = {
  'early-republic': 'Early Rep.',
  'middle-republic': 'Mid. Rep.',
  'late-republic': 'Late Rep.',
  collapse: 'Collapse',
};
// and when even that won't: the triumvirs' own abbreviation, as it stands on their coins
const ERA_TINY: Partial<Record<EraId, string>> = { triumviral: 'III vir' };
const ERA_MARK_GAP = 4; // clear space between the divider and each era mark
const LABEL_GAP = 9;
const MAX_SHIFT = 14;

// the readout chip: how far its top sits above the baseline, its height, and the extra line
// that names the era when the era's own band is too narrow to
const CHIP_RISE = 31;
const CHIP_H = 14;
const CHIP_ERA_H = 9;
// a playhead move longer than this leaves a trail behind it
const TRAIL_MIN = 40;
// how long the trail and a new era's flash last, as their animations in timeline.css do
const TRAIL_MS = 500;
const FLASH_MS = 1600;
// the rest of the timeline while a path runs
const OFF_PATH = 0.35;
const PATH_FADE = 'opacity 200ms ease';

const GLIDE = `transform ${DUR.move}ms ${EASE_GLIDE}`;
const MAGNET = `transform ${DUR.tap}ms ${EASE_GLIDE}`;

// measured once per (font, text). label packing runs every frame during an era zoom
const measureCache = new Map<string, number>();
let measureCtx: CanvasRenderingContext2D | null = null;
function textWidth(font: string, text: string): number {
  const key = font + '\0' + text;
  const hit = measureCache.get(key);
  if (hit != null) return hit;
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  if (!measureCtx) return text.length * 4.6;
  measureCtx.font = font;
  const w = measureCtx.measureText(text).width;
  measureCache.set(key, w);
  return w;
}

const cubicOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

// a ref that sets a cue's css animation back by the time since its move (`at`, performance.now()):
// an element drawn again before the cue is over (a zoom away and back) picks up where it would be,
// rather than playing from the start. once per element, so a re-render doesn't move it on
const onClock = (at: number) => (el: SVGElement | null) => {
  if (el && !el.style.animationDelay) el.style.animationDelay = `${Math.min(0, Math.round(at - performance.now()))}ms`;
};

interface EraFit {
  text: string;
  /** the abbreviation, set smaller */
  tiny: boolean;
}

/** the longest form of an era's name that fits its band, or nothing (the band then shows a dot) */
function eraLabel(id: EraId, name: string, room: number): EraFit | null {
  // uppercase, tracked 0.07em, and a little air either side
  const fits = (t: string, font: string, px: number, air: number) =>
    textWidth(font, t.toUpperCase()) + t.length * px * 0.07 + air <= room;
  if (fits(name, ERA_FONT, 8.5, 9)) return { text: name, tiny: false };
  const short = ERA_SHORT[id];
  if (short && fits(short, ERA_FONT, 8.5, 9)) return { text: short, tiny: false };
  const tiny = ERA_TINY[id];
  if (tiny && fits(tiny, ERA_TINY_FONT, 7.5, 6)) return { text: tiny, tiny: true };
  return null;
}

/** a running path as the timeline draws it, held a moment after it ends so its marks can fade */
export interface PathView {
  id: string;
  /** event indices of its stops, in order */
  stops: number[];
  /** the stop the reader is at, or the last one they stood on while they're off the path */
  at: number;
  /** the reader is standing on one of its stops */
  on: boolean;
  /** the path has just ended and its marks are fading out */
  leaving: boolean;
}

export function usePathView(): PathView | null {
  const app = useApp();
  const [view, setView] = useState<PathView | null>(null);
  const id = app.activeTour?.id ?? null;
  const on = app.tourPos >= 0;
  const next: PathView | null = id
    ? { id, stops: app.tourSteps, at: on ? app.tourPos : view?.id === id ? view.at : 0, on, leaving: false }
    : view && (view.leaving ? view : { ...view, leaving: true });
  const same =
    view === next ||
    (!!view && !!next && view.id === next.id && view.stops === next.stops && view.at === next.at && view.on === next.on && view.leaving === next.leaving);
  // set during render rather than in an effect, so the marks are never missing for a frame:
  // that frame would remount them and their fade out would never be seen
  if (!same) setView(next);
  const leaving = !!view?.leaving;
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setView(null), 240);
    return () => window.clearTimeout(t);
  }, [leaving]);
  return same ? view : next;
}

interface Props {
  events: RomeEvent[];
  index: number;
  /** replace: a move within one scrub, which shouldn't add to the back button's history */
  onSelect: (index: number, replace?: boolean) => void;
  /** indices visible under the tag filter, the rest render dimmed */
  visible?: Set<number>;
  /** short screens: no landmark row */
  compact?: boolean;
}

interface Label {
  i: number;
  title: string;
  tickX: number;
  x: number;
  row: number;
}

/** visible window in t space, {0,1} is the whole range */
interface View {
  v0: number;
  v1: number;
}

const FULL: View = { v0: 0, v1: 1 };

export default function Timeline({ events, index, onSelect, visible, compact = false }: Props) {
  const { LABEL_ROWS, TICK_BASE, ERA_Y, H } = dimsFor(compact);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { w } = useElementSize(wrapRef);
  const [hover, setHover] = useState<number | null>(null);
  const [view, setView] = useState<View>(FULL);
  const [zoomedEra, setZoomedEra] = useState<EraId | null>(null);
  const [animating, setAnimating] = useState(false);
  const [dragging, setDragging] = useState(false);
  // bumped whenever a web font lands: widths measured in the fallback font are wrong
  // once Inter arrives, so the cache is dropped and the labels repacked
  const [fontEpoch, setFontEpoch] = useState(0);
  const rafRef = useRef(0);
  const fast = useStepCadence(index) === 'fast';
  const read = useReadLog();
  const path = usePathView();
  const pathOn = !!path && !path.leaving;

  useEffect(() => {
    let live = true;
    const fonts = document.fonts;
    const remeasure = () => {
      if (!live) return;
      measureCache.clear();
      setFontEpoch((n) => n + 1);
    };
    fonts?.ready.then(remeasure);
    // ready can settle before the timeline's own text has asked for Inter, so a later load counts too
    fonts?.addEventListener?.('loadingdone', remeasure);
    return () => {
      live = false;
      fonts?.removeEventListener?.('loadingdone', remeasure);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const scale = useMemo(
    () => makeTimelineScale(rebalanceSegments(TIMELINE_SEGMENTS, events.map((e) => e.year))),
    [events]
  );

  const span = view.v1 - view.v0;
  const x = useCallback(
    (year: number) => PAD + ((scale.toT(year) - view.v0) / span) * (w - PAD * 2),
    [scale, view, span, w]
  );
  const yearAt = useCallback(
    (px: number) => {
      const t = view.v0 + ((px - PAD) / (w - PAD * 2)) * span;
      return Math.round(scale.toYear(Math.max(0, Math.min(1, t))));
    },
    [scale, view, span, w]
  );

  const zoomed = view.v0 > 1e-4 || view.v1 < 1 - 1e-4;

  // jumps instead of animating under prefers-reduced-motion
  const animateView = useCallback((target: View) => {
    cancelAnimationFrame(rafRef.current);
    if (!motionOK()) {
      setView(target);
      return;
    }
    setAnimating(true);
    setView((from) => {
      const t0 = performance.now();
      const dur = 340;
      const step = (now: number) => {
        const k = cubicOut(Math.min(1, (now - t0) / dur));
        setView({
          v0: from.v0 + (target.v0 - from.v0) * k,
          v1: from.v1 + (target.v1 - from.v1) * k,
        });
        if (k < 1) rafRef.current = requestAnimationFrame(step);
        else setAnimating(false);
      };
      rafRef.current = requestAnimationFrame(step);
      return from;
    });
  }, []);

  // keep the current event inside a zoomed window by panning, never by unzooming
  useEffect(() => {
    if (!zoomed || animating) return;
    const t = scale.toT(events[index].year);
    const margin = span * 0.06;
    if (t >= view.v0 + margin && t <= view.v1 - margin) return;
    const half = span / 2;
    const c = Math.max(half, Math.min(1 - half, t));
    setZoomedEra(null);
    animateView({ v0: c - half, v1: c + half });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // ruler step is picked by pixel spacing, not a fixed year step: the scale is
  // piecewise, so a fixed step clumps in the epilogue and starves dense stretches
  const ruler = useMemo(() => {
    if (w === 0)
      return { ticks: [] as number[], labeled: new Set<number>(), dividerVisible: false, dividerX: 0 };
    const y0 = scale.toYear(view.v0);
    const y1 = scale.toYear(view.v1);
    const avgPx = (w - PAD * 2) / Math.max(1, y1 - y0);
    const step = [1, 2, 5, 10, 20, 50, 100, 200, 500].find((s) => s * avgPx >= 9) ?? 500;
    const ticks: number[] = [];
    let lastTickX = -Infinity;
    for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) {
      const year = y === 0 ? 1 : y;
      const cx = x(year);
      if (cx - lastTickX < 7) continue;
      ticks.push(year);
      lastTickX = cx;
    }
    // BCE/CE marks sit on the century baseline flanking the year-1 divider,
    // so reserve their span or a century number collides with them
    const dividerX = x(1);
    const dividerVisible = dividerX > PAD && dividerX < w - PAD;
    const eraZone = dividerVisible
      ? {
          left: dividerX - ERA_MARK_GAP - textWidth(ERA_MARK_FONT, 'BCE') - 3,
          right: dividerX + ERA_MARK_GAP + textWidth(ERA_MARK_FONT, 'CE') + 3,
        }
      : null;

    const labeled = new Set<number>();
    let lastX = -Infinity;
    for (const y of ticks) {
      const cx = x(y);
      if (cx - lastX < 34) continue;
      if (eraZone) {
        const half = textWidth(RULER_FONT, String(Math.abs(y))) / 2;
        if (cx + half >= eraZone.left && cx - half <= eraZone.right) continue;
      }
      labeled.add(y);
      lastX = cx;
    }
    return { ticks, labeled, dividerVisible, dividerX };
  }, [w, scale, view, x, fontEpoch]);

  const current = events[index];

  // landmark labels packed by measured width over two rows, nudged up to MAX_SHIFT before giving up
  const labels = useMemo<Label[]>(() => {
    if (w === 0 || typeof document === 'undefined') return [];
    const out: Label[] = [];
    if (!LABEL_ROWS.length) return out;
    const rowEnd = [-Infinity];
    const minX = PAD;
    const maxX = w - PAD;
    for (let i = 0; i < events.length; i++) {
      const e = events[i];
      if (e.weight !== 3) continue;
      const tickX = x(e.year);
      if (tickX < minX - 24 || tickX > maxX + 24) continue; // outside the window
      const halfW = textWidth(LABEL_FONT, e.title) / 2 + 3;
      const base =
        halfW * 2 >= maxX - minX ? (minX + maxX) / 2 : Math.min(Math.max(tickX, minX + halfW), maxX - halfW);
      for (const row of [0]) {
        const needed = rowEnd[row] + LABEL_GAP + halfW;
        if (base >= needed) {
          out.push({ i, title: e.title, tickX, x: base, row });
          rowEnd[row] = base + halfW;
          break;
        }
        if (needed - base <= MAX_SHIFT && needed + halfW <= maxX) {
          out.push({ i, title: e.title, tickX, x: needed, row });
          rowEnd[row] = needed + halfW;
          break;
        }
      }
    }
    return out;
  }, [w, events, x, LABEL_ROWS.length, fontEpoch]);

  // each era's band in the current window, and what it can say
  const bands = useMemo(
    () =>
      ERAS.map((era, i) => {
        const x0 = Math.max(PAD - 1, x(Math.max(era.start, scale.domain[0])));
        const x1 = Math.min(w - PAD + 1, x(Math.min(era.end, scale.domain[1])));
        return { era, i, x0, x1, fit: x1 - x0 > 0 ? eraLabel(era.id, era.name, x1 - x0) : null };
      }),
    // fontEpoch: the fit is measured text
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [x, scale, w, fontEpoch]
  );

  // nearest event to a pixel, honouring the tag filter and span snapping
  const nearestTo = useCallback(
    (clientX: number, rect: DOMRect): number | null => {
      const year = yearAt(clientX - rect.left);
      const pool = visible ? events.filter((_, i) => visible.has(i)) : events;
      if (pool.length === 0) return null;
      return events.indexOf(pool[snapToEvent(pool, year).index]);
    },
    [events, visible, yearAt]
  );

  const draggingRef = useRef(false);
  // whether this scrub has made its one history entry yet: a press on the event already open
  // makes none, so the first move does (otherwise it would overwrite the entry being read)
  const pushedRef = useRef(false);

  // what a move along the timeline leaves behind: a trail on a long jump, a flash on the band of
  // a new era. both only for a move made at a reading pace (cadence is decided here, at the move,
  // the way useStepCadence decides it: a step within 350 ms of the last one is fast), and no trail
  // for the moves of a drag, which the playhead follows as they happen
  const scrubbed = useApp().arrival.by === 'scrub';
  // at: when the move was made, the clock both run on (see onClock)
  const [trail, setTrail] = useState<{ from: number; to: number; key: number; at: number } | null>(null);
  const [flash, setFlash] = useState<{ era: EraId; key: number; at: number } | null>(null);
  const seen = useRef<{ year: number; era: EraId; at: number } | null>(null);
  useLayoutEffect(() => {
    const e = events[index];
    const was = seen.current;
    const now = performance.now();
    seen.current = { year: e.year, era: e.era, at: now };
    // the first paint moves nothing
    if (!was) return;
    const calm = now - was.at >= 350 && motionOK();
    // a trail still fading points at a place the playhead has left: a new move always replaces it
    setTrail(
      calm && !scrubbed && w > 0 && Math.abs(x(e.year) - x(was.year)) > TRAIL_MIN ? { from: was.year, to: e.year, key: index, at: now } : null
    );
    if (!calm) setFlash(null);
    else if (e.era !== was.era) setFlash({ era: e.era, key: index, at: now });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);
  // each is over by its time as well as by its own animationend: a zoom or a resize can take the
  // element away first, and a cue still set would play again whenever it next came into view. one
  // that comes back into view before then picks up where it would be (onClock)
  useEffect(() => {
    if (!trail) return;
    const t = window.setTimeout(() => setTrail((v) => (v?.key === trail.key ? null : v)), TRAIL_MS);
    return () => window.clearTimeout(t);
  }, [trail]);
  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash((v) => (v?.key === flash.key ? null : v)), FLASH_MS);
    return () => window.clearTimeout(t);
  }, [flash]);

  // a path's marks come in left to right when it starts (never when the timeline mounts with one
  // already running), and the line along the baseline draws out to where the reader starts
  const marksRef = useRef<SVGGElement>(null);
  const startedId = pathOn ? path.id : null;
  const mountedPath = useRef(false);
  useLayoutEffect(() => {
    const first = !mountedPath.current;
    mountedPath.current = true;
    const g = marksRef.current;
    if (first || !startedId || !g) return;
    const marks = g.querySelectorAll('[data-mark]');
    // 16 ms apart, the whole entrance inside 450 ms however many stops there are
    const gap = Math.min(16, (450 - DUR.quick) / Math.max(1, marks.length - 1));
    marks.forEach((m, k) =>
      play(m, [{ opacity: 0, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], DUR.quick, EASE_GLIDE, k * gap)
    );
    const line = g.querySelector<SVGElement>('[data-path-line]');
    const p = Number(line?.dataset.p ?? 0);
    if (p > 0) play(line, [{ transform: 'scaleX(0)' }, { transform: `scaleX(${p})` }], 450, EASE_GLIDE);
  }, [startedId]);

  const endDrag = () => {
    draggingRef.current = false;
    setDragging(false);
  };
  // the strip's own rect, so a scrub that starts on a landmark label measures the same way
  const svgRef = useRef<SVGSVGElement>(null);
  const stripRect = () => svgRef.current?.getBoundingClientRect() ?? null;

  const scrubFrom = (clientX: number, target: Element, pointerId: number) => {
    const rect = stripRect();
    const i = rect && nearestTo(clientX, rect);
    if (i == null) return;
    // capture so a scrub keeps tracking off the strip. a lost pointerup would leave a stale
    // capture swallowing every later click, so onLostPointerCapture is the authoritative end of drag
    try {
      target.setPointerCapture(pointerId);
    } catch {
      /* capture is an enhancement, not a requirement */
    }
    draggingRef.current = true;
    setDragging(true);
    pushedRef.current = i !== index;
    if (i !== index) onSelect(i);
  };
  const scrubTo = (clientX: number) => {
    const rect = stripRect();
    const i = rect && nearestTo(clientX, rect);
    if (i == null) return;
    setHover((prev) => (prev === i ? prev : i));
    // one scrub is one step back in the browser's history, not one per event it passed
    if (draggingRef.current && i !== index) {
      onSelect(i, pushedRef.current);
      pushedRef.current = true;
    }
  };
  const scrubEnd = (target: Element, pointerId: number) => {
    endDrag();
    try {
      target.releasePointerCapture(pointerId);
    } catch {
      /* already released */
    }
  };
  const onStripDown = (e: React.PointerEvent<SVGRectElement>) => scrubFrom(e.clientX, e.currentTarget, e.pointerId);
  const onStripMove = (e: React.PointerEvent<SVGRectElement>) => scrubTo(e.clientX);
  const stripRef = useRef<SVGRectElement>(null);
  const onStripUp = (e: React.PointerEvent<SVGRectElement>) => {
    // a scrub that began on a label: the click a browser may still send it is swallowed
    if (pressRef.current?.scrub) pressRef.current.upAt = e.timeStamp;
    scrubEnd(e.currentTarget, e.pointerId);
  };

  // a finger that lands on a landmark label and slides should scrub, as it would on the strip
  // around it; a finger that lifts where it landed is a tap, and the click selects the label.
  // the scrub only starts past a few px so a tap doesn't select the nearest tick first
  const pressRef = useRef<{ id: number; x: number; scrub: boolean; upAt?: number } | null>(null);
  // a fingertip drifts a few px on a tap: under ten it still selects the label, past it it scrubs
  const SLOP = 10;
  const onLabelDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    pressRef.current = e.pointerType === 'mouse' ? null : { id: e.pointerId, x: e.clientX, scrub: false };
  };
  const onLabelMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = pressRef.current;
    if (!p || p.id !== e.pointerId || p.scrub) return;
    if (Math.abs(e.clientX - p.x) < SLOP) return;
    p.scrub = true;
    // the strip takes the pointer, as if the press had begun there: its handlers carry the scrub
    // on, and unlike a label it can't unmount mid-scrub when a zoomed window pans
    if (stripRef.current) scrubFrom(e.clientX, stripRef.current, e.pointerId);
  };
  const onLabelClick = (e: React.MouseEvent, i: number) => {
    const p = pressRef.current;
    pressRef.current = null;
    // the click a browser may send at the end of a scrub; only a fresh one, so a later Enter still works
    if (p?.upAt != null && e.timeStamp - p.upAt < 500) return;
    // on a path, the event already open isn't a jump: choosing it again would end the path without
    // going anywhere. the strip around it does nothing there either
    if (i === index && pathOn) return;
    onSelect(i);
  };

  const tickHeight = (weight: number) => (weight === 3 ? 20 : weight === 2 ? 13 : 8);

  const stops = useMemo(() => (path ? new Set(path.stops) : null), [path?.stops]);

  // static tick field, all interaction lives on the strip. while a path runs, the ticks off it sit
  // in a group of their own that dims as one, so starting and leaving the path is a single fade
  const ticksLayer = useMemo(() => {
    const onPath: ReactElement[] = [];
    const rest: ReactElement[] = [];
    events.forEach((e, i) => {
      const cx = x(e.year);
      if (cx < PAD - 4 || cx > w - PAD + 4) return;
      const h = tickHeight(e.weight);
      const isCurrent = i === index;
      const dimmed = visible ? !visible.has(i) : false;
      const tw = isCurrent ? 2.5 : e.weight === 3 ? 2 : 1.2;
      const tick = (
        <rect
          key={e.id}
          x={cx - tw / 2}
          y={TICK_BASE - h - (isCurrent ? 3 : 0)}
          width={tw}
          height={h + (isCurrent ? 3 : 0)}
          rx={tw / 2}
          fill={isCurrent ? 'var(--color-accent)' : e.weight === 3 ? 'var(--color-ink)' : 'var(--color-ink-dim)'}
          opacity={dimmed ? 0.12 : isCurrent ? 1 : e.weight === 1 ? 0.55 : 0.8}
        />
      );
      (stops && (isCurrent || stops.has(i)) ? onPath : rest).push(tick);
    });
    return (
      <g pointerEvents="none">
        <g style={{ opacity: pathOn ? OFF_PATH : 1, transition: PATH_FADE }}>{rest}</g>
        <g>{onPath}</g>
      </g>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, index, visible, x, w, TICK_BASE, stops, pathOn]);

  // a quiet dot under each tick already read. while a path runs, the dots under the ticks off it
  // dim with those ticks, or a stretch already read would stand out as much as the path
  const readLayer = useMemo(() => {
    if (read.size === 0) return null;
    const r = compact ? 1 : 1.5;
    const cy = TICK_BASE + (compact ? 2 : 2.5);
    const onPath: ReactElement[] = [];
    const rest: ReactElement[] = [];
    events.forEach((e, i) => {
      if (!read.has(e.id)) return;
      const cx = x(e.year);
      if (cx < PAD - 2 || cx > w - PAD + 2) return;
      const dot = (
        <circle key={e.id} cx={cx} cy={cy} r={r} fill="var(--color-ink-dim)" opacity={visible && !visible.has(i) ? 0.2 : 0.7} />
      );
      (stops && (i === index || stops.has(i)) ? onPath : rest).push(dot);
    });
    return (
      <g pointerEvents="none" aria-hidden="true">
        <g style={{ opacity: pathOn ? OFF_PATH : 1, transition: PATH_FADE }}>{rest}</g>
        <g>{onPath}</g>
      </g>
    );
  }, [read, events, index, x, w, TICK_BASE, compact, visible, stops, pathOn]);

  if (w === 0) {
    return <div ref={wrapRef} className="w-full" style={{ height: H }} />;
  }

  const hovered = hover != null && hover !== index ? events[hover] : null;
  const glide = animating || dragging || fast ? 'none' : GLIDE;
  const magnet = animating || dragging ? 'none' : MAGNET;

  // tooltip follows the snapped tick, not the raw pointer
  const tipX = hovered ? Math.min(Math.max(x(hovered.year), 130), w - 130) : 0;

  function leaderFor(l: Label, strong: boolean) {
    const top = LABEL_ROWS[l.row] + LABEL_INK_BOTTOM;
    const bottom = TICK_BASE - tickHeight(events[l.i].weight) - 3;
    const mid = (top + bottom) / 2;
    const d =
      Math.abs(l.x - l.tickX) < 1.5
        ? `M${l.tickX},${top}V${bottom}`
        : `M${l.x},${top}V${mid}H${l.tickX}V${bottom}`;
    return (
      <path
        key={`leader-${l.i}`}
        d={d}
        fill="none"
        stroke={strong ? 'var(--color-accent)' : 'var(--color-ink-dim)'}
        strokeWidth={strong ? 1.2 : 1}
        opacity={strong ? 0.75 : 0.28}
      />
    );
  }

  const leaders = labels.filter((l) => l.i === index || l.i === hover || Math.abs(l.x - l.tickX) >= 1.5);
  const currentEra = current.era;

  // the readout: a solid chip sized to its text. when the current era's band is too narrow to say
  // the era's name, the chip says it under the year
  const band = bands.find((b) => b.era.id === currentEra);
  const chipEra = band && (!band.fit || band.fit.tiny) ? band.era.name : null;
  const yearText = formatYear(current.year);
  const chipW =
    Math.ceil(
      Math.max(
        textWidth(READOUT_FONT, yearText),
        chipEra ? textWidth(CHIP_ERA_FONT, chipEra.toUpperCase()) + chipEra.length * 8 * 0.07 : 0
      )
    ) + 12;
  const chipH = chipEra ? CHIP_H + CHIP_ERA_H : CHIP_H;
  const chipTop = TICK_BASE - CHIP_RISE;
  const chipX = clamp(x(current.year), PAD + chipW / 2, w - PAD - chipW / 2);

  // the path: a bead on the baseline for each stop (filled up to where the reader is, hollow ahead),
  // threaded by an accent line from the first stop to the current one
  const R = compact ? 2.5 : 3.25;
  const marks: { i: number; k: number; x: number }[] = [];
  let line: { x0: number; x1: number; p: number } | null = null;
  if (path && path.stops.length) {
    let last = -Infinity;
    path.stops.forEach((i, k) => {
      const cx = x(events[i].year);
      if (cx < PAD - 4 || cx > w - PAD + 4) return;
      // stops a few px apart would draw as one blot; the one the reader stands on always draws
      if (cx - last < 3 && k !== path.at) return;
      marks.push({ i, k, x: cx });
      last = cx;
    });
    const x0 = clamp(x(events[path.stops[0]].year), PAD, w - PAD);
    const x1 = clamp(x(events[path.stops[path.stops.length - 1]].year), PAD, w - PAD);
    const atX = clamp(x(events[path.stops[Math.min(path.at, path.stops.length - 1)]].year), x0, x1);
    line = { x0, x1, p: x1 > x0 ? (atX - x0) / (x1 - x0) : 0 };
  }
  const stopNo = (i: number) => (pathOn && path ? path.stops.indexOf(i) : -1);
  const hoverStop = hovered ? stopNo(hover!) : -1;

  const flashBand = flash ? bands.find((b) => b.era.id === flash.era && b.x1 - b.x0 > 0) : undefined;

  return (
    <div ref={wrapRef} className="relative w-full select-none" onMouseLeave={() => setHover(null)}>
      {/* touch-none on the svg itself: chrome ignores touch-action on an svg child, so with it only
          on the strip a finger's drag turned into a pan and the scrub was cancelled after a few px */}
      <svg ref={svgRef} width={w} height={H} className="block touch-none" role="group" aria-label="Timeline">
        {/* one full-width magnetic hit surface: anywhere on the strip hits the nearest event, dragging scrubs */}
        <rect
          x={0}
          y={0}
          width={w}
          height={ERA_Y}
          fill="transparent"
          className="cursor-crosshair"
          ref={stripRef}
          // an empty click handler makes chrome count the strip as tappable, so its touch adjustment
          // stops moving a finger on the bottom of the ticks onto the era band below
          onClick={() => {}}
          onPointerDown={onStripDown}
          onPointerMove={onStripMove}
          onPointerUp={onStripUp}
          onPointerCancel={onStripUp}
          onLostPointerCapture={endDrag}
        />

        {/* adaptive ruler: centuries at full range, decades when zoomed */}
        <g pointerEvents="none">
          {ruler.ticks.map((y) => (
            <g key={y}>
              <line
                x1={x(y)}
                x2={x(y)}
                y1={RULER_Y}
                y2={RULER_Y + (ruler.labeled.has(y) ? 7 : 4)}
                stroke="var(--color-line)"
                strokeWidth={1}
              />
              {ruler.labeled.has(y) && (
                <text
                  x={x(y)}
                  y={RULER_Y - 4}
                  textAnchor="middle"
                  className="tnum"
                  style={{ font: '500 9px var(--font-ui)', fill: 'var(--color-ink-dim)' }}
                >
                  {Math.abs(y)}
                </text>
              )}
            </g>
          ))}
          {ruler.dividerVisible && (
            <>
              <line
                x1={ruler.dividerX}
                x2={ruler.dividerX}
                y1={RULER_Y - 4}
                y2={ERA_Y + ERA_H}
                stroke="var(--color-line)"
                strokeWidth={1}
                strokeDasharray="2 3"
              />
              <text
                x={ruler.dividerX - ERA_MARK_GAP}
                y={RULER_Y - 4}
                textAnchor="end"
                style={{ font: '600 8px var(--font-ui)', fill: 'var(--color-ink-dim)' }}
              >
                BCE
              </text>
              <text
                x={ruler.dividerX + ERA_MARK_GAP}
                y={RULER_Y - 4}
                textAnchor="start"
                style={{ font: '600 8px var(--font-ui)', fill: 'var(--color-ink-dim)' }}
              >
                CE
              </text>
            </>
          )}
        </g>

        {/* label leaders */}
        <g pointerEvents="none" style={{ opacity: animating ? 0 : 1, transition: `opacity ${DUR.quick}ms ease` }}>
          {leaders.map((l) => leaderFor(l, l.i === index || l.i === hover))}
        </g>

        {/* axis baseline */}
        <line x1={PAD} x2={w - PAD} y1={TICK_BASE} y2={TICK_BASE} stroke="var(--color-line)" strokeWidth={1} pointerEvents="none" />

        {/* span bars */}
        <g pointerEvents="none">
          {events.map((e, i) => {
            if (e.yearEnd == null || e.yearEnd === e.year) return null;
            const x0 = x(e.year);
            const x1 = x(Math.min(e.yearEnd, scale.domain[1]));
            if (x1 < PAD || x0 > w - PAD) return null;
            return (
              <rect
                key={`span-${e.id}`}
                x={x0}
                y={TICK_BASE - 30 - (i % 2) * 4}
                width={Math.max(2, x1 - x0)}
                height={2.5}
                rx={1}
                fill={i === index ? 'var(--color-accent)' : 'var(--color-line)'}
                opacity={i === index ? 0.9 : 0.8}
              />
            );
          })}
        </g>

        {ticksLayer}
        {readLayer}

        {/* the path, when one runs. dimmed while the reader is off it, faded out when it ends */}
        {path && (
          <g
            ref={marksRef}
            pointerEvents="none"
            aria-hidden="true"
            style={{ opacity: path.leaving ? 0 : path.on ? 1 : 0.4, transition: PATH_FADE }}
          >
            {line && line.x1 > line.x0 && (
              <rect
                data-path-line=""
                data-p={line.p}
                className="tl-path-line"
                x={line.x0}
                y={TICK_BASE - 0.5}
                width={line.x1 - line.x0}
                height={1}
                fill="var(--color-accent)"
                style={{ transform: `scaleX(${line.p})`, transition: animating || fast ? 'none' : `transform ${DUR.move}ms ${EASE_GLIDE}` }}
              />
            )}
            {marks.map((m) => (
              <g key={m.i} data-mark="">
                <circle cx={m.x} cy={TICK_BASE} r={R} fill="var(--color-panel-2)" stroke="var(--color-accent)" strokeWidth={1.2} />
                <circle
                  cx={m.x}
                  cy={TICK_BASE}
                  r={R + 0.6}
                  fill="var(--color-accent)"
                  style={{ opacity: m.k <= path.at ? 1 : 0, transition: fast ? 'none' : PATH_FADE }}
                />
              </g>
            ))}
          </g>
        )}

        {/* a long jump leaves a trail that shrinks into the playhead's new place */}
        {trail &&
          (() => {
            const a = x(trail.from);
            const b = x(trail.to);
            const lo = Math.max(PAD, Math.min(a, b));
            const hi = Math.min(w - PAD, Math.max(a, b));
            if (hi - lo < 1) return null;
            return (
              <rect
                key={`trail-${trail.key}`}
                ref={onClock(trail.at)}
                className={`tl-trail ${b > a ? 'tl-trail-right' : 'tl-trail-left'}`}
                x={lo}
                y={TICK_BASE - 1}
                width={hi - lo}
                height={2}
                rx={1}
                fill="var(--color-accent)"
                pointerEvents="none"
                aria-hidden="true"
                onAnimationEnd={() => setTrail((t) => (t?.key === trail.key ? null : t))}
              />
            );
          })()}

        {/* magnet ghost, slides between ticks instead of teleporting */}
        {hovered && (
          <g
            pointerEvents="none"
            style={{ transform: `translateX(${x(hovered.year)}px)`, transition: magnet }}
          >
            <rect
              x={-4.5}
              y={TICK_BASE - tickHeight(hovered.weight) - 7}
              width={9}
              height={tickHeight(hovered.weight) + 7}
              rx={2}
              fill="var(--color-ink)"
              opacity={0.1}
            />
            <rect
              x={-1.5}
              y={TICK_BASE - tickHeight(hovered.weight) - 5}
              width={3}
              height={tickHeight(hovered.weight) + 5}
              rx={1.5}
              fill="var(--color-ink)"
              opacity={0.95}
            />
          </g>
        )}

        {/* playhead: its line stops just under the readout chip, so nothing crosses the year */}
        <g pointerEvents="none" style={{ transform: `translateX(${x(current.year)}px)`, transition: glide }}>
          <line x1={0} x2={0} y1={chipTop + chipH + 2} y2={TICK_BASE} stroke="var(--color-accent)" strokeWidth={1} opacity={0.45} />
          <rect
            x={-3}
            y={TICK_BASE - 3}
            width={6}
            height={6}
            fill="var(--color-accent)"
            transform={`rotate(45 0 ${TICK_BASE})`}
          />
        </g>

        {/* era bands, click to zoom to that era, click again to reset */}
        <g>
          {bands.map(({ era, i, x0, x1, fit }) => {
            if (x1 - x0 <= 0) return null;
            const active = era.id === currentEra;
            const zoomedHere = zoomedEra === era.id;
            const toggle = () => {
              if (zoomedHere) {
                setZoomedEra(null);
                animateView(FULL);
              } else {
                setZoomedEra(era.id);
                const t0 = scale.toT(Math.max(era.start, scale.domain[0]));
                const t1 = scale.toT(Math.min(era.end, scale.domain[1]));
                const p = (t1 - t0) * 0.04;
                animateView({ v0: Math.max(0, t0 - p), v1: Math.min(1, t1 + p) });
              }
            };
            // the name holds what the band prints, so a reader who says what they see finds it: a short
            // form ('Mid. Rep.', 'III vir') follows the era's own name
            const short = fit && !era.name.toLowerCase().includes(fit.text.toLowerCase()) ? ` (${fit.text})` : '';
            const name = `Look closer at the ${era.name}${short}`;
            return (
              <g
                key={era.id}
                // no-ring, not outline-none: the global :focus-visible outline is unlayered and beats
                // a utility, which drew a second ring round the inner one
                className="era-band group no-ring cursor-pointer"
                tabIndex={0}
                role="button"
                // a toggle keeps one name and says its state with aria-pressed; only the tooltip flips.
                // the title below is the name: an aria-label saying the same made the title a description
                // too, read after the name. zoomed in, the label holds the name and the title says what a
                // press does now
                aria-label={zoomedHere ? name : undefined}
                aria-pressed={zoomedHere}
                // a click shouldn't take focus: Space after a click plays, as it does everywhere else
                onMouseDown={(e) => e.preventDefault()}
                onClick={toggle}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter' && e.key !== ' ') return;
                  // the window's own Space would also start playback
                  e.preventDefault();
                  e.stopPropagation();
                  toggle();
                }}
              >
                {/* the band's own name, so hovering names the era (the bands too narrow to print it most
                    of all) */}
                <title>{zoomedHere ? 'Back to the whole timeline' : name}</title>
                <rect
                  x={x0}
                  y={ERA_Y}
                  width={x1 - x0}
                  height={ERA_H}
                  className={i % 2 === 0 ? 'tl-band' : 'tl-band tl-band-alt'}
                  strokeWidth={0.5}
                />
                {active && (
                  <rect x={x0} y={ERA_Y - 1} width={x1 - x0} height={1.5} fill="var(--color-accent)" opacity={0.8} />
                )}
                {/* focus ring, drawn inside the band so the dock's edge can't clip it */}
                <rect
                  x={x0 + 1}
                  y={ERA_Y + 1}
                  width={Math.max(0, x1 - x0 - 2)}
                  height={ERA_H - 2}
                  rx={2}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth={1.5}
                  className="opacity-0 group-focus-visible:opacity-100"
                  pointerEvents="none"
                />
                {fit ? (
                  <text
                    x={(x0 + x1) / 2}
                    y={ERA_Y + (fit.tiny ? 11 : 11.5)}
                    textAnchor="middle"
                    style={{
                      font: fit.tiny ? '600 7.5px var(--font-ui)' : '600 8.5px var(--font-ui)',
                      fill: active ? 'var(--color-ink)' : 'var(--color-ink-dim)',
                      letterSpacing: '0.07em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {fit.text}
                  </text>
                ) : (
                  // too narrow for any name: a dot says there's a band here, its title says which
                  x1 - x0 >= 6 && (
                    <circle cx={(x0 + x1) / 2} cy={ERA_Y + ERA_H / 2} r={1.5} fill="var(--color-accent)" opacity={active ? 0.9 : 0.5} />
                  )
                )}
              </g>
            );
          })}
        </g>

        {/* a new era: its band lights up and fades, and a band too narrow for the name prints it
            over itself for a moment. drawn above the bands, never in the way of a click */}
        {flash && flashBand && (
          <g key={`flash-${flash.key}`} pointerEvents="none" aria-hidden="true">
            <rect
              ref={onClock(flash.at)}
              className="tl-era-flash"
              x={flashBand.x0}
              y={ERA_Y}
              width={flashBand.x1 - flashBand.x0}
              height={ERA_H}
              fill="var(--color-accent)"
              onAnimationEnd={() => {
                if (flashBand.fit && !flashBand.fit.tiny) setFlash((f) => (f?.key === flash.key ? null : f));
              }}
            />
            {(!flashBand.fit || flashBand.fit.tiny) &&
              (() => {
                const text = flashBand.era.name;
                const tw = Math.ceil(textWidth(ERA_FONT, text.toUpperCase()) + text.length * 8.5 * 0.07) + 14;
                const cx = clamp((flashBand.x0 + flashBand.x1) / 2, PAD + tw / 2, w - PAD - tw / 2);
                return (
                  <g ref={onClock(flash.at)} className="tl-era-name" onAnimationEnd={() => setFlash((f) => (f?.key === flash.key ? null : f))}>
                    <rect className="tl-chip" x={cx - tw / 2} y={ERA_Y + 0.5} width={tw} height={ERA_H - 1} rx={3} />
                    <text
                      x={cx}
                      y={ERA_Y + 11.5}
                      textAnchor="middle"
                      style={{ font: '600 8.5px var(--font-ui)', fill: 'var(--color-ink)', letterSpacing: '0.07em', textTransform: 'uppercase' }}
                    >
                      {text}
                    </text>
                  </g>
                );
              })()}
          </g>
        )}

        {/* the current year under the playhead, on a solid chip so no tick or leader shows through */}
        <g pointerEvents="none" style={{ transform: `translateX(${chipX}px)`, transition: glide }}>
          {/* half a pixel in, so the hairline lands on whole pixels */}
          <rect className="tl-chip" x={-chipW / 2} y={chipTop + 0.5} width={chipW} height={chipH - 1} rx={6.5} />
          <text x={0} y={chipTop + 10} textAnchor="middle" className="tnum" style={{ font: READOUT_FONT, fill: 'var(--color-accent)' }}>
            {yearText}
          </text>
          {chipEra && (
            <text
              key={currentEra}
              // rises in when the move into this era was the one just made
              ref={flash?.era === currentEra ? onClock(flash.at) : undefined}
              className={flash?.era === currentEra ? 'tl-rise' : undefined}
              x={0}
              y={chipTop + 19}
              textAnchor="middle"
              style={{ font: CHIP_ERA_FONT, fill: 'var(--color-ink-dim)', letterSpacing: '0.07em', textTransform: 'uppercase' }}
            >
              {chipEra}
            </text>
          )}
        </g>
      </svg>

      {/* landmark labels are real buttons, hidden while the window animates */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ opacity: animating ? 0 : 1, transition: `opacity ${DUR.quick}ms ease` }}
      >
        {labels.map((l) => {
          const dimmed = visible ? !visible.has(l.i) : false;
          const isCurrent = l.i === index;
          const isHover = l.i === hover;
          const stop = stopNo(l.i);
          // on a path: which stop it is, and that choosing it ends the path, as the hover card says
          const onPath =
            pathOn && path ? `${stop >= 0 ? `, stop ${stop + 1} of ${path.stops.length}` : ''}${isCurrent ? '' : ', leaves the path'}` : '';
          return (
            <button
              key={l.i}
              type="button"
              disabled={dimmed}
              onClick={(e) => onLabelClick(e, l.i)}
              onPointerDown={onLabelDown}
              onPointerMove={onLabelMove}
              onMouseEnter={() => setHover(l.i)}
              onFocus={() => setHover(l.i)}
              onBlur={() => setHover(null)}
              aria-label={`${formatYear(events[l.i].year)}, ${l.title}${onPath}`}
              aria-current={isCurrent ? 'true' : undefined}
              // under a finger the hit area grows to 44px (mostly upward, clear of the ticks) while the
              // label draws exactly as before. touch-none so a drag from it scrubs instead of panning
              className={`group absolute flex -translate-x-1/2 items-start justify-center touch-none pointer-coarse:before:absolute pointer-coarse:before:-top-3 pointer-coarse:before:-bottom-2 pointer-coarse:before:left-1/2 pointer-coarse:before:w-full pointer-coarse:before:min-w-11 pointer-coarse:before:-translate-x-1/2 ${
                animating || dimmed ? 'pointer-events-none' : 'pointer-events-auto'
              } ${dimmed ? 'cursor-default' : 'cursor-pointer'}`}
              style={{ left: l.x, top: LABEL_ROWS[l.row], height: LABEL_BTN_H }}
            >
              <span
                className={`whitespace-nowrap rounded-[3px] px-[3px] py-[2px] leading-[13px] transition-colors ${
                  dimmed
                    ? 'opacity-20'
                    : isCurrent
                      ? 'text-accent'
                      : isHover
                        ? 'bg-panel-2 text-ink'
                        : 'text-ink-dim group-hover:bg-panel-2 group-hover:text-ink'
                }`}
                style={{ font: LABEL_FONT }}
              >
                {l.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* hover card. the dock clips whatever pokes out of it, so the card is drawn at the page's
          top level, over the globe, rather than inside the timeline */}
      {hovered &&
        !dragging &&
        wrapRef.current &&
        createPortal(
          <div
            className="glass-strong pointer-events-none fixed left-0 top-0 z-40 -translate-x-1/2 -translate-y-full rounded-lg px-2.5 py-1.5"
            style={{
              transform: `translate(${wrapRef.current.getBoundingClientRect().left + tipX}px, ${wrapRef.current.getBoundingClientRect().top - 6}px)`,
              transition: magnet,
            }}
          >
            <div className="tnum text-[10px] leading-tight text-ink-dim">{formatEventDate(hovered)}</div>
            <div className="max-w-[240px] truncate text-[12px] font-medium leading-tight text-ink">{hovered.title}</div>
            {/* choosing any tick here ends the path, a stop's as much as any other (the timeline jumps
                freely; only the path's own arrows walk it), so say so before the click */}
            {pathOn && path && (
              <div className="mt-0.5 text-[10px] leading-tight text-accent/85">
                {hoverStop >= 0 ? `Stop ${hoverStop + 1} of ${path.stops.length} · leaves the path` : 'Leaves the path'}
              </div>
            )}
          </div>,
          document.body
        )}

      {/* zoom state chip */}
      {zoomed && (
        <button
          type="button"
          onClick={() => {
            setZoomedEra(null);
            animateView(FULL);
          }}
          className="btn-glass absolute right-2 top-1 z-20 rounded-full border border-line bg-panel-2/90 px-2.5 py-0.5 text-[10.5px] text-ink-dim hover:border-line-bright hover:text-ink"
          title="Show the whole timeline"
        >
          <span aria-hidden="true">⟲ </span>All of it
        </button>
      )}
    </div>
  );
}
