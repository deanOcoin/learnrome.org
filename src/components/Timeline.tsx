import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { ERAS, formatEventDate, formatYear, type EraId, type RomeEvent } from '../types';
import { makeTimelineScale, rebalanceSegments, TIMELINE_SEGMENTS, type TimelineScale } from '../lib/timelineScale';
import { readStored, writeStored } from '../lib/storage';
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
  // the gap between the strip and the eras under it holds the marks that ride the eras' top edge
  const ERA_Y = TICK_BASE + 7;
  return { LABEL_ROWS, TICK_BASE, ERA_Y, H: ERA_Y + ERA_H + 7 };
}

const LABEL_FONT = '500 9px "Inter Variable", system-ui, sans-serif';
const READOUT_FONT = '600 10px "Inter Variable", system-ui, sans-serif';
const CHIP_ERA_FONT = '500 9px "Inter Variable", system-ui, sans-serif';
const RULER_FONT = '500 9px "Inter Variable", system-ui, sans-serif';
const ERA_MARK_FONT = '600 8px "Inter Variable", system-ui, sans-serif';
// the eras are named in plain words, as they are everywhere else: tracked capitals at 8.5px
// were the hardest thing on the page to read
const ERA_FONT = '500 10.5px "Inter Variable", system-ui, sans-serif';
const ERA_TINY_FONT = '500 9.5px "Inter Variable", system-ui, sans-serif';
// what an era's band says when its full name won't fit, even a size down. plain letters for the
// Triumviral rather than the triumvirs' own 'III vir': a numeral read as a label, not as a name
const ERA_SHORT: Partial<Record<EraId, string>> = {
  'early-republic': 'Early Rep.',
  'middle-republic': 'Mid. Rep.',
  'late-republic': 'Late Rep.',
  triumviral: 'Triumv.',
  collapse: 'Collapse',
};

// a token faded towards transparent, for a gradient's stops: the colours stay in index.css
export const fade = (token: string, pct: number) => `color-mix(in srgb, var(--color-${token}) ${pct}%, transparent)`;
// one gradient's stops, as [offset, colour] pairs. the colour goes in style, where var() and
// color-mix() are sure to resolve
export function Stops({ s }: { s: [number, string][] }) {
  return (
    <>
      {s.map(([o, c]) => (
        <stop key={o} offset={o} style={{ stopColor: c }} />
      ))}
    </>
  );
}
/** ids for one svg's gradients, unique on the page, and the url() that paints with one */
export function useGradientIds(prefix: string) {
  const uid = prefix + useId().replace(/[^a-zA-Z0-9]/g, '');
  return useMemo(() => ({ id: (n: string) => `${uid}-${n}`, url: (n: string) => `url(#${uid}-${n})` }), [uid]);
}
// the room the chip at the right-hand end of the ruler takes ('Back to 1000 BCE' is its widest)
const FRAME_CHIP_W = 118;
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
  // the words as set, and a little air either side. the whole name a size down comes before a
  // shortened one: 'Epilogue' set a little smaller says more than a dot
  const fits = (t: string, font: string, air: number) => textWidth(font, t) + air <= room;
  if (fits(name, ERA_FONT, 10)) return { text: name, tiny: false };
  if (fits(name, ERA_TINY_FONT, 7)) return { text: name, tiny: true };
  const short = ERA_SHORT[id];
  if (short && fits(short, ERA_FONT, 10)) return { text: short, tiny: false };
  if (short && fits(short, ERA_TINY_FONT, 6)) return { text: short, tiny: true };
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

// whether the strip shows the whole story or what the reader is in (the default), kept between visits
const LS_FRAME = 'learnrome:timeline';

/**
 * what the strip is showing. 'era': the era of the open event. 'path': the path being walked, end
 * to end. 'browse': an era the reader is looking over without having moved there. 'all': the whole
 * story. era names which era's band the strip is a closer look at, if it is one
 */
interface Frame {
  view: View;
  era: EraId | null;
  kind: 'era' | 'path' | 'browse' | 'all';
}

// an era's stretch of the scale with a little air either side, and wide enough to hold `year`: an
// era's events don't all keep to its dates (the epilogue's interleave with the collapse's)
function eraWindow(scale: TimelineScale, id: EraId, year?: number): View {
  const era = ERAS.find((e) => e.id === id) ?? ERAS[0];
  let t0 = scale.toT(Math.max(era.start, scale.domain[0]));
  let t1 = scale.toT(Math.min(era.end, scale.domain[1]));
  if (year != null) {
    const t = scale.toT(year);
    t0 = Math.min(t0, t);
    t1 = Math.max(t1, t);
  }
  const air = Math.max((t1 - t0) * 0.04, 0.004);
  return { v0: Math.max(0, t0 - air), v1: Math.min(1, t1 + air) };
}

// a path from its first stop to its last. none for a path with nowhere to go
function pathWindow(scale: TimelineScale, years: number[]): View | null {
  if (years.length < 2) return null;
  const ts = years.map((y) => scale.toT(y));
  const t0 = Math.min(...ts);
  const t1 = Math.max(...ts);
  if (t1 - t0 < 0.02) return null;
  const air = (t1 - t0) * 0.05;
  return { v0: Math.max(0, t0 - air), v1: Math.min(1, t1 + air) };
}

export default function Timeline({ events, index, onSelect, visible, compact = false }: Props) {
  const { LABEL_ROWS, TICK_BASE, ERA_Y, H } = dimsFor(compact);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { w } = useElementSize(wrapRef);
  const [hover, setHover] = useState<number | null>(null);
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
  const g = useGradientIds('tl');

  const scale = useMemo(
    () => makeTimelineScale(rebalanceSegments(TIMELINE_SEGMENTS, events.map((e) => e.year))),
    [events]
  );

  // the strip shows what the reader is in, with room to read it: the era of the open event, or
  // the path they are walking. all 224 events on one line were packed too tight to pick one out,
  // and nothing on it said which stretch mattered now. the whole story is still a press away
  // (the chip, or the open era's own band), and that choice is remembered. the row of eras under
  // the strip always runs the whole length, so the story's shape and the reader's place in it
  // never leave the screen
  const [whole, setWhole] = useState(() => readStored(LS_FRAME) === 'all');
  const showWhole = (all: boolean) => {
    setWhole(all);
    writeStored(LS_FRAME, all ? 'all' : 'era');
  };
  // an era the reader is looking over on the strip without having moved: any move lets it go
  const [browse, setBrowse] = useState<EraId | null>(null);
  useEffect(() => setBrowse(null), [index]);
  const here = events[index];
  const stops = path?.stops;
  const frame = useMemo<Frame>(() => {
    if (whole) return { view: FULL, era: null, kind: 'all' };
    if (browse) return { view: eraWindow(scale, browse), era: browse, kind: browse === here.era ? 'era' : 'browse' };
    if (pathOn && stops) {
      const pw = pathWindow(scale, stops.map((i) => events[i].year));
      const t = scale.toT(here.year);
      if (pw && t >= pw.v0 && t <= pw.v1) return { view: pw, era: null, kind: 'path' };
    }
    return { view: eraWindow(scale, here.era, here.year), era: here.era, kind: 'era' };
  }, [whole, browse, pathOn, stops, scale, events, here.era, here.year]);
  // the first view is simply there; after that the strip glides to whatever it frames next
  const [view, setView] = useState<View>(() => frame.view);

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

  // the strip follows what it frames: a new era, a path starting or ending, the whole story
  const framed = useRef(frame.view);
  useEffect(() => {
    const a = framed.current;
    const b = frame.view;
    if (Math.abs(a.v0 - b.v0) < 1e-6 && Math.abs(a.v1 - b.v1) < 1e-6) return;
    framed.current = b;
    animateView(b);
  }, [frame, animateView]);

  // the eras' own scale: the row under the strip always shows the whole story
  const xAll = useCallback((year: number) => PAD + scale.toT(year) * (w - PAD * 2), [scale, w]);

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
    // the first number a closer view shows says which side of year 1 it is on, when the divider
    // that would say so is out of the window
    let first: number | null = null;
    for (const y of ticks) {
      const cx = x(y);
      if (cx - lastX < (first == null && !dividerVisible ? 46 : 34)) continue;
      if (eraZone) {
        const half = textWidth(RULER_FONT, String(Math.abs(y))) / 2;
        if (cx + half >= eraZone.left && cx - half <= eraZone.right) continue;
      }
      // room for its mark: a first number hard against the left edge waits for the next
      if (first == null && !dividerVisible && cx < PAD + 14) continue;
      // and none under the chip at the row's right-hand end
      if (cx > w - FRAME_CHIP_W) continue;
      labeled.add(y);
      if (first == null) first = y;
      lastX = cx;
    }
    return { ticks, labeled, dividerVisible, dividerX, marked: dividerVisible ? null : first };
  }, [w, scale, view, x, fontEpoch]);

  const current = events[index];

  // a closer view (under half the story) has room for more than the landmarks
  const close = span < 0.5;
  // the landmarks' titles on one row, packed by measured width and nudged right up to MAX_SHIFT
  // before giving up. a closer view then names the era's other main events wherever one fits
  // between them, each over its own tick or not at all
  const labels = useMemo<Label[]>(() => {
    if (w === 0 || typeof document === 'undefined') return [];
    const out: Label[] = [];
    if (!LABEL_ROWS.length) return out;
    const minX = PAD;
    const maxX = w - PAD;
    const taken: { lo: number; hi: number }[] = [];
    const clear = (lo: number, hi: number) => taken.every((t) => hi + LABEL_GAP <= t.lo || lo - LABEL_GAP >= t.hi);
    let rowEnd = -Infinity;
    for (let i = 0; i < events.length; i++) {
      const e = events[i];
      if (e.weight !== 3) continue;
      const tickX = x(e.year);
      if (tickX < minX - 24 || tickX > maxX + 24) continue; // outside the window
      const halfW = textWidth(LABEL_FONT, e.title) / 2 + 3;
      const base =
        halfW * 2 >= maxX - minX ? (minX + maxX) / 2 : Math.min(Math.max(tickX, minX + halfW), maxX - halfW);
      const needed = rowEnd + LABEL_GAP + halfW;
      const at = base >= needed ? base : needed - base <= MAX_SHIFT && needed + halfW <= maxX ? needed : null;
      if (at == null) continue;
      out.push({ i, title: e.title, tickX, x: at, row: 0 });
      taken.push({ lo: at - halfW, hi: at + halfW });
      rowEnd = at + halfW;
    }
    if (close) {
      for (let i = 0; i < events.length; i++) {
        const e = events[i];
        if (e.weight !== 2) continue;
        const tickX = x(e.year);
        if (tickX < minX || tickX > maxX) continue;
        const halfW = textWidth(LABEL_FONT, e.title) / 2 + 3;
        if (tickX - halfW < minX || tickX + halfW > maxX || !clear(tickX - halfW, tickX + halfW)) continue;
        out.push({ i, title: e.title, tickX, x: tickX, row: 0 });
        taken.push({ lo: tickX - halfW, hi: tickX + halfW });
      }
      out.sort((a, b) => a.x - b.x);
    }
    return out;
  }, [w, events, x, LABEL_ROWS.length, fontEpoch, close]);

  // each era's band on the row under the strip, which always runs the whole story, and what it
  // can say
  const bands = useMemo(
    () =>
      ERAS.map((era, i) => {
        const x0 = Math.max(PAD - 1, xAll(Math.max(era.start, scale.domain[0])));
        const x1 = Math.min(w - PAD + 1, xAll(Math.min(era.end, scale.domain[1])));
        return { era, i, x0, x1, fit: x1 - x0 > 0 ? eraLabel(era.id, era.name, x1 - x0) : null };
      }),
    // fontEpoch: the fit is measured text
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [xAll, scale, w, fontEpoch]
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
  const app = useApp();
  const scrubbed = app.arrival.by === 'scrub';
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
    // on a path, the event already open isn't a jump: choosing it again goes nowhere, as the strip
    // around it doesn't
    if (i === index && pathOn) return;
    onSelect(i);
  };

  const tickHeight = (weight: number) => (weight === 3 ? 20 : weight === 2 ? 13 : 8);

  const stopSet = useMemo(() => (path ? new Set(path.stops) : null), [path?.stops]);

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
      // each tick is lit at its tip and fades into the baseline
      const tick = (
        <rect
          key={e.id}
          x={cx - tw / 2}
          y={TICK_BASE - h - (isCurrent ? 3 : 0)}
          width={tw}
          height={h + (isCurrent ? 3 : 0)}
          rx={tw / 2}
          fill={g.url(isCurrent ? 'tick-on' : e.weight === 3 ? 'tick-hi' : 'tick-lo')}
          opacity={dimmed ? 0.12 : isCurrent ? 1 : e.weight === 1 ? 0.6 : 0.85}
        />
      );
      (stopSet && (isCurrent || stopSet.has(i)) ? onPath : rest).push(tick);
    });
    return (
      <g pointerEvents="none">
        <g style={{ opacity: pathOn ? OFF_PATH : 1, transition: PATH_FADE }}>{rest}</g>
        <g>{onPath}</g>
      </g>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, index, visible, x, w, TICK_BASE, stopSet, pathOn, g]);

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
      (stopSet && (i === index || stopSet.has(i)) ? onPath : rest).push(dot);
    });
    return (
      <g pointerEvents="none" aria-hidden="true">
        <g style={{ opacity: pathOn ? OFF_PATH : 1, transition: PATH_FADE }}>{rest}</g>
        <g>{onPath}</g>
      </g>
    );
  }, [read, events, index, x, w, TICK_BASE, compact, visible, stopSet, pathOn]);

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
    // a leader fades up towards its label, so it reads as rising from the tick (its gradient is in
    // the strip's own coordinates: a straight leader has no width for one of its own)
    return (
      <path
        key={`leader-${l.i}`}
        d={d}
        fill="none"
        stroke={g.url(strong ? 'lead-on' : 'lead')}
        strokeWidth={strong ? 1.2 : 1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }

  const leaders = labels.filter((l) => l.i === index || l.i === hover || Math.abs(l.x - l.tickX) >= 1.5);
  const currentEra = current.era;

  // the readout: a solid chip sized to its text. when the current era's band is too narrow to say
  // the era's name, the chip says it under the year
  const band = bands.find((b) => b.era.id === currentEra);
  const chipEra = band && (!band.fit || band.fit.text !== band.era.name) ? band.era.name : null;
  const yearText = formatYear(current.year);
  const chipW =
    Math.ceil(
      Math.max(
        textWidth(READOUT_FONT, yearText),
        chipEra ? textWidth(CHIP_ERA_FONT, chipEra) : 0
      )
    ) + 12;
  const chipH = chipEra ? CHIP_H + CHIP_ERA_H : CHIP_H;
  const chipTop = TICK_BASE - CHIP_RISE;
  const chipX = clamp(x(current.year), PAD + chipW / 2, w - PAD - chipW / 2);

  // the reader's place while they look elsewhere: a ring on the baseline with its year over it,
  // the playhead's quieter twin. the year gives way where the playhead's own chip is in its way
  const placeEvent = app.away ? events[app.place] : null;
  let placeMark: { x: number; cx: number; w: number; text: string; chip: boolean } | null = null;
  if (placeEvent) {
    const px = x(placeEvent.year);
    if (px >= PAD - 4 && px <= w - PAD + 4) {
      const text = formatYear(placeEvent.year);
      const pw = Math.ceil(textWidth(READOUT_FONT, text)) + 12;
      const pcx = clamp(px, PAD + pw / 2, w - PAD - pw / 2);
      placeMark = { x: px, cx: pcx, w: pw, text, chip: Math.abs(pcx - chipX) > (pw + chipW) / 2 + 4 };
    }
  }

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

  // the open event is on the strip (it isn't while the reader looks over another era)
  const hereX = x(current.year);
  const hereShown = hereX >= PAD - 6 && hereX <= w - PAD + 6;

  return (
    <div ref={wrapRef} className="relative w-full select-none" onMouseLeave={() => setHover(null)}>
      {/* touch-none on the svg itself: chrome ignores touch-action on an svg child, so with it only
          on the strip a finger's drag turned into a pan and the scrub was cancelled after a few px */}
      <svg ref={svgRef} width={w} height={H} className="block touch-none" role="group" aria-label="Timeline">
        {/* the light: hairlines that fade at their ends, ticks lit at the tip, fills that fade down
            and a soft glow on the current thing. a gradient sized to its shape (the default) needs a
            shape with width and height, so lines that would have neither are drawn as thin rects */}
        <defs>
          <linearGradient id={g.id('axis')}>
            <Stops s={[[0, fade('line-bright', 0)], [0.05, fade('line-bright', 80)], [0.95, fade('line-bright', 80)], [1, fade('line-bright', 0)]]} />
          </linearGradient>
          <linearGradient id={g.id('divider')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('line-bright', 0)], [0.2, fade('line-bright', 90)], [0.8, fade('line-bright', 90)], [1, fade('line-bright', 0)]]} />
          </linearGradient>
          <linearGradient id={g.id('tick-hi')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('ink', 100)], [1, fade('ink', 45)]]} />
          </linearGradient>
          <linearGradient id={g.id('tick-lo')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('ink-dim', 100)], [1, fade('ink-dim', 45)]]} />
          </linearGradient>
          <linearGradient id={g.id('tick-on')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, 'color-mix(in srgb, var(--color-accent) 70%, var(--color-ink))'], [0.35, fade('accent', 100)], [1, fade('accent', 80)]]} />
          </linearGradient>
          {LABEL_ROWS.length > 0 && (
            <>
              <linearGradient id={g.id('lead')} gradientUnits="userSpaceOnUse" x1="0" y1={LABEL_ROWS[0] + LABEL_INK_BOTTOM} x2="0" y2={TICK_BASE - 8}>
                <Stops s={[[0, fade('ink-dim', 8)], [1, fade('ink-dim', 42)]]} />
              </linearGradient>
              <linearGradient id={g.id('lead-on')} gradientUnits="userSpaceOnUse" x1="0" y1={LABEL_ROWS[0] + LABEL_INK_BOTTOM} x2="0" y2={TICK_BASE - 8}>
                <Stops s={[[0, fade('accent', 35)], [1, fade('accent', 95)]]} />
              </linearGradient>
            </>
          )}
          <linearGradient id={g.id('span')}>
            <Stops s={[[0, fade('line-bright', 100)], [1, fade('line-bright', 30)]]} />
          </linearGradient>
          <linearGradient id={g.id('span-on')}>
            <Stops s={[[0, fade('accent', 100)], [1, fade('accent', 40)]]} />
          </linearGradient>
          {/* the bands: the current era's brighter, its top edge lit from the middle */}
          <linearGradient id={g.id('band')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 13)], [1, fade('accent', 4)]]} />
          </linearGradient>
          <linearGradient id={g.id('band-alt')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 7)], [1, fade('accent', 1.5)]]} />
          </linearGradient>
          <linearGradient id={g.id('band-on')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 30)], [1, fade('accent', 9)]]} />
          </linearGradient>
          <linearGradient id={g.id('band-edge')}>
            <Stops s={[[0, fade('accent', 10)], [0.5, fade('accent', 95)], [1, fade('accent', 10)]]} />
          </linearGradient>
          <linearGradient id={g.id('band-glow')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 0)], [1, fade('accent', 20)]]} />
          </linearGradient>
          <linearGradient id={g.id('flash')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 100)], [1, fade('accent', 35)]]} />
          </linearGradient>
          {/* the readout: solid, so nothing shows through the year, lit along its top */}
          <linearGradient id={g.id('chip')} x1="0" y1="0" x2="0" y2="1">
            <Stops
              s={[
                [0, 'color-mix(in srgb, var(--color-accent) 19%, var(--color-panel-2))'],
                [1, 'color-mix(in srgb, var(--color-accent) 8%, var(--color-panel))'],
              ]}
            />
          </linearGradient>
          <linearGradient id={g.id('chip-edge')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 80)], [1, fade('accent', 22)]]} />
          </linearGradient>
          <linearGradient id={g.id('stem')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 75)], [1, fade('accent', 25)]]} />
          </linearGradient>
          <radialGradient id={g.id('glow')}>
            <Stops s={[[0, fade('accent', 42)], [0.45, fade('accent', 14)], [1, fade('accent', 0)]]} />
          </radialGradient>
          {/* a path: its line brightens towards the reader, its stops are lit beads */}
          <linearGradient id={g.id('path')}>
            <Stops s={[[0, fade('accent', 40)], [1, fade('accent', 100)]]} />
          </linearGradient>
          <radialGradient id={g.id('bead')} cx="0.38" cy="0.32" r="0.75">
            <Stops s={[[0, 'color-mix(in srgb, var(--color-accent) 55%, var(--color-ink))'], [1, fade('accent', 100)]]} />
          </radialGradient>
          <linearGradient id={g.id('trail-right')}>
            <Stops s={[[0, fade('accent', 0)], [1, fade('accent', 100)]]} />
          </linearGradient>
          <linearGradient id={g.id('trail-left')}>
            <Stops s={[[0, fade('accent', 100)], [1, fade('accent', 0)]]} />
          </linearGradient>
          <linearGradient id={g.id('ghost')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('ink', 0)], [1, fade('ink', 16)]]} />
          </linearGradient>

        </defs>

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
              <rect
                x={x(y) - 0.5}
                y={RULER_Y}
                width={1}
                height={ruler.labeled.has(y) ? 6 : 3.5}
                rx={0.5}
                fill={ruler.labeled.has(y) ? fade('line-bright', 75) : fade('line-bright', 45)}
              />
              {ruler.labeled.has(y) && (
                <text
                  x={x(y)}
                  y={RULER_Y - 4}
                  textAnchor="middle"
                  className="tnum"
                  style={{ font: RULER_FONT, fill: fade('ink-dim', 85) }}
                >
                  {Math.abs(y)}
                  {ruler.marked === y ? (y < 0 ? ' BCE' : ' CE') : ''}
                </text>
              )}
            </g>
          ))}
          {ruler.dividerVisible && (
            <>
              {/* the year 1: a hairline that fades out at both ends, the two eras' marks either side */}
              <rect x={ruler.dividerX - 0.5} y={RULER_Y - 4} width={1} height={TICK_BASE + 4 - (RULER_Y - 4)} fill={g.url('divider')} />
              <text
                x={ruler.dividerX - ERA_MARK_GAP}
                y={RULER_Y - 4}
                textAnchor="end"
                style={{ font: ERA_MARK_FONT, fill: 'var(--color-ink-dim)' }}
              >
                BCE
              </text>
              <text
                x={ruler.dividerX + ERA_MARK_GAP}
                y={RULER_Y - 4}
                textAnchor="start"
                style={{ font: ERA_MARK_FONT, fill: 'var(--color-ink-dim)' }}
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

        {/* axis baseline, fading out at both ends */}
        <rect x={PAD} y={TICK_BASE - 0.5} width={Math.max(0, w - PAD * 2)} height={1} fill={g.url('axis')} pointerEvents="none" />

        {/* span bars, brightest where the span begins */}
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
                rx={1.25}
                fill={g.url(i === index ? 'span-on' : 'span')}
                opacity={i === index ? 1 : 0.7}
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
                y={TICK_BASE - 0.75}
                width={line.x1 - line.x0}
                height={1.5}
                rx={0.75}
                fill={g.url('path')}
                style={{ transform: `scaleX(${line.p})`, transition: animating || fast ? 'none' : `transform ${DUR.move}ms ${EASE_GLIDE}` }}
              />
            )}
            {marks.map((m) => (
              <g key={m.i} data-mark="">
                <circle cx={m.x} cy={TICK_BASE} r={R} fill="var(--color-panel)" stroke={fade('accent', 75)} strokeWidth={1.2} />
                <circle
                  cx={m.x}
                  cy={TICK_BASE}
                  r={R + 0.6}
                  fill={g.url('bead')}
                  style={{ opacity: m.k <= path.at ? 1 : 0, transition: fast ? 'none' : PATH_FADE }}
                />
              </g>
            ))}
          </g>
        )}

        {/* where the reader was reading, while they look elsewhere. the hover card names it, and a
            press on it is the way back (the app takes any look that lands there for one) */}
        {placeMark && (
          <g pointerEvents="none" aria-hidden="true">
            {placeMark.chip && (
              <>
                <rect
                  x={placeMark.x - 0.5}
                  y={chipTop + CHIP_H + 2}
                  width={1}
                  height={Math.max(0, TICK_BASE - (chipTop + CHIP_H + 2))}
                  fill={fade('accent', 35)}
                />
                <rect
                  x={placeMark.cx - placeMark.w / 2}
                  y={chipTop + 0.5}
                  width={placeMark.w}
                  height={CHIP_H - 1}
                  rx={6.5}
                  fill="var(--color-panel)"
                  stroke={fade('accent', 50)}
                  strokeWidth={1}
                  strokeDasharray="3 2"
                />
                <text x={placeMark.cx} y={chipTop + 10} textAnchor="middle" className="tnum" style={{ font: READOUT_FONT, fill: fade('accent', 78) }}>
                  {placeMark.text}
                </text>
              </>
            )}
            <circle cx={placeMark.x} cy={TICK_BASE} r={4.2} fill="var(--color-panel)" stroke={fade('accent', 90)} strokeWidth={1.4} />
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
                // brightest at the playhead's end, fading back to where it was
                fill={g.url(b > a ? 'trail-right' : 'trail-left')}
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
            {/* a column of light rising from the baseline, the tick itself bright in it */}
            <rect
              x={-5}
              y={TICK_BASE - tickHeight(hovered.weight) - 8}
              width={10}
              height={tickHeight(hovered.weight) + 8}
              rx={5}
              fill={g.url('ghost')}
            />
            <rect
              x={-1.5}
              y={TICK_BASE - tickHeight(hovered.weight) - 5}
              width={3}
              height={tickHeight(hovered.weight) + 5}
              rx={1.5}
              fill={g.url('tick-hi')}
            />
          </g>
        )}

        {/* playhead: its line stops just under the readout chip, so nothing crosses the year. a
            glowing bead on the baseline where the diamond was */}
        <g pointerEvents="none" style={{ transform: `translateX(${x(current.year)}px)`, transition: glide }}>
          <rect x={-0.5} y={chipTop + chipH + 2} width={1} height={Math.max(0, TICK_BASE - (chipTop + chipH + 2))} fill={g.url('stem')} />
          <circle cx={0} cy={TICK_BASE} r={10} fill={g.url('glow')} />
          <circle cx={0} cy={TICK_BASE} r={3.6} fill={g.url('bead')} stroke="var(--color-panel)" strokeWidth={1.25} />
        </g>

        {/* the eras, always the whole story. a press brings an era onto the strip; a press on the
            one already there shows the whole story on it instead */}
        <g>
          {bands.map(({ era, i, x0, x1, fit }) => {
            if (x1 - x0 <= 0) return null;
            const active = era.id === currentEra;
            const zoomedHere = frame.era === era.id;
            const toggle = () => {
              if (whole) {
                showWhole(false);
                setBrowse(era.id);
              } else if (zoomedHere) {
                showWhole(true);
                setBrowse(null);
              } else setBrowse(era.id);
            };
            // the name holds what the band prints, so a reader who says what they see finds it: a short
            // form ('Mid. Rep.', 'Triumv.') follows the era's own name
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
                <title>{zoomedHere ? 'Show the whole story' : name}</title>
                {/* the bands are soft-cornered tiles a pixel apart, each a fill that fades down: the
                    gap parts neighbours where a hairline used to. the current era's tile is brighter,
                    its top edge lit, with a glow rising off it */}
                {active && <rect x={x0} y={ERA_Y - 5} width={x1 - x0} height={5} fill={g.url('band-glow')} pointerEvents="none" />}
                <rect
                  x={x0 + 0.5}
                  y={ERA_Y}
                  width={Math.max(0, x1 - x0 - 1)}
                  height={ERA_H}
                  rx={Math.min(4, Math.max(0, (x1 - x0 - 1) / 2))}
                  fill={g.url(active ? 'band-on' : i % 2 === 0 ? 'band' : 'band-alt')}
                />
                {active && (
                  <rect
                    x={x0 + 2}
                    y={ERA_Y}
                    width={Math.max(0, x1 - x0 - 4)}
                    height={1.25}
                    rx={0.6}
                    fill={g.url('band-edge')}
                    pointerEvents="none"
                  />
                )}
                {/* the era the strip above is a closer look at: its tile is ringed. gold where the
                    reader is in it, plain where they are only looking it over */}
                {zoomedHere && (
                  <rect
                    x={x0 + 1}
                    y={ERA_Y + 0.5}
                    width={Math.max(0, x1 - x0 - 2)}
                    height={ERA_H - 1}
                    rx={Math.min(4, Math.max(0, (x1 - x0 - 2) / 2))}
                    fill="none"
                    stroke={active ? fade('accent', 55) : fade('ink', 45)}
                    strokeWidth={1}
                    pointerEvents="none"
                  />
                )}
                {/* focus ring, drawn inside the band so the dock's edge can't clip it */}
                <rect
                  x={x0 + 1.25}
                  y={ERA_Y + 0.75}
                  width={Math.max(0, x1 - x0 - 2.5)}
                  height={ERA_H - 1.5}
                  rx={Math.min(3.5, Math.max(0, (x1 - x0 - 2.5) / 2))}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth={1.5}
                  className="opacity-0 group-focus-visible:opacity-100"
                  pointerEvents="none"
                />
                {fit ? (
                  <text
                    x={(x0 + x1) / 2}
                    y={ERA_Y + (fit.tiny ? 11.5 : 12)}
                    textAnchor="middle"
                    style={{
                      font: fit.tiny ? ERA_TINY_FONT : ERA_FONT,
                      fill: active || zoomedHere ? 'var(--color-ink)' : 'var(--color-ink-dim)',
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

        {/* where the reader is on the whole story, and where they were reading if they are looking
            elsewhere: a bead and a ring on the eras' top edge, twins of the two on the strip */}
        <g pointerEvents="none" aria-hidden="true">
          {placeEvent && <circle cx={xAll(placeEvent.year)} cy={ERA_Y} r={3} fill="var(--color-panel)" stroke={fade('accent', 90)} strokeWidth={1.2} />}
          <circle cx={xAll(current.year)} cy={ERA_Y} r={2.6} fill={g.url('bead')} stroke="var(--color-panel)" strokeWidth={1} />
        </g>

        {/* a new era: its band lights up and fades, and a band too narrow for the name prints it
            over itself for a moment. drawn above the bands, never in the way of a click */}
        {flash && flashBand && (
          <g key={`flash-${flash.key}`} pointerEvents="none" aria-hidden="true">
            <rect
              ref={onClock(flash.at)}
              className="tl-era-flash"
              x={flashBand.x0 + 0.5}
              y={ERA_Y}
              width={Math.max(0, flashBand.x1 - flashBand.x0 - 1)}
              height={ERA_H}
              rx={Math.min(4, Math.max(0, (flashBand.x1 - flashBand.x0 - 1) / 2))}
              fill={g.url('flash')}
              onAnimationEnd={() => {
                if (flashBand.fit && flashBand.fit.text === flashBand.era.name) setFlash((f) => (f?.key === flash.key ? null : f));
              }}
            />
            {(!flashBand.fit || flashBand.fit.text !== flashBand.era.name) &&
              (() => {
                const text = flashBand.era.name;
                const tw = Math.ceil(textWidth(ERA_FONT, text)) + 14;
                const cx = clamp((flashBand.x0 + flashBand.x1) / 2, PAD + tw / 2, w - PAD - tw / 2);
                return (
                  <g ref={onClock(flash.at)} className="tl-era-name" onAnimationEnd={() => setFlash((f) => (f?.key === flash.key ? null : f))}>
                    <rect
                      x={cx - tw / 2}
                      y={ERA_Y + 0.5}
                      width={tw}
                      height={ERA_H - 1}
                      rx={(ERA_H - 1) / 2}
                      fill={g.url('chip')}
                      stroke={g.url('chip-edge')}
                      strokeWidth={1}
                    />
                    <text
                      x={cx}
                      y={ERA_Y + 12}
                      textAnchor="middle"
                      style={{ font: ERA_FONT, fill: 'var(--color-ink)' }}
                    >
                      {text}
                    </text>
                  </g>
                );
              })()}
          </g>
        )}

        {/* the current year under the playhead, on a solid chip so no tick or leader shows through.
            the chip is lit along its top and glows softly into the strip around it. not while the
            reader looks over another era: held at the strip's edge, it read as an event of that era */}
        <g pointerEvents="none" style={{ transform: `translateX(${chipX}px)`, transition: glide, opacity: hereShown ? 1 : 0 }}>
          <ellipse cx={0} cy={chipTop + chipH / 2} rx={chipW / 2 + 10} ry={chipH / 2 + 7} fill={g.url('glow')} opacity={0.75} />
          {/* half a pixel in, so the hairline lands on whole pixels */}
          <rect
            x={-chipW / 2}
            y={chipTop + 0.5}
            width={chipW}
            height={chipH - 1}
            rx={6.5}
            fill={g.url('chip')}
            stroke={g.url('chip-edge')}
            strokeWidth={1}
          />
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
              style={{ font: CHIP_ERA_FONT, fill: 'var(--color-ink-dim)' }}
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
          // on a path: which stop it is, or that it lies off the path (choosing it keeps the path, with
          // the way back to it in the path's bar), as the hover card says
          const onPath = pathOn && path ? (stop >= 0 ? `, stop ${stop + 1} of ${path.stops.length}` : ', off the path') : '';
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
              {/* a pill that lights as it's pointed at; the current one sits on a gold wash */}
              <span
                className={`tl-label whitespace-nowrap rounded-full px-[5px] py-[2px] leading-[13px] ${
                  dimmed ? 'opacity-20' : isCurrent ? 'tl-label-on' : isHover ? 'tl-label-hot' : 'tl-label-idle'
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
            className="glass-strong tl-tip pointer-events-none fixed left-0 top-0 z-40 -translate-x-1/2 -translate-y-full rounded-[10px] px-2.5 py-1.5"
            style={{
              transform: `translate(${wrapRef.current.getBoundingClientRect().left + tipX}px, ${wrapRef.current.getBoundingClientRect().top - 6}px)`,
              transition: magnet,
            }}
          >
            <div className="tnum text-[10px] font-medium leading-tight text-ink-dim">{formatEventDate(hovered)}</div>
            <div className="max-w-[240px] truncate text-[12px] font-semibold leading-tight tracking-[-0.005em] text-ink">{hovered.title}</div>
            {/* a click here never ends the path: a stop moves along it, anything else steps off it, and
                the path's bar offers the way back. say which before the click */}
            {pathOn && path && (
              <div className="mt-0.5 text-[10px] font-medium leading-tight text-accent/85">
                {hoverStop >= 0 ? `Stop ${hoverStop + 1} of ${path.stops.length}` : 'Off the path, which stays open'}
              </div>
            )}
            {app.away && hover === app.place && <div className="mt-0.5 text-[10px] font-medium leading-tight text-accent/85">Where you were reading</div>}
          </div>,
          document.body
        )}

      {/* what the strip is showing, and the way to the other view: the whole story, back to what the
          reader is in, or back to where they are after looking over another era */}
      <button
        type="button"
        onClick={() => {
          if (frame.kind === 'browse') setBrowse(null);
          else {
            showWhole(!whole);
            setBrowse(null);
          }
        }}
        // a click shouldn't take focus: Space after a click plays, as it does everywhere else
        onMouseDown={(e) => e.preventDefault()}
        // as tall as the ruler's row and no taller: the landmarks' titles start right under it
        className="glass btn-glass tl-frame hit absolute right-2 top-0.5 z-20 inline-flex h-[18px] items-center gap-1 rounded-full border px-2.5 text-[10.5px] font-medium leading-none text-ink-dim"
        title={frame.kind === 'browse' ? 'Back to where you are on the timeline' : whole ? 'Show only the stretch you are in' : 'Show every event at once'}
      >
        {frame.kind === 'browse' ? (
          <>Back to {formatYear(current.year)}</>
        ) : (
          <>
            {/* arrows opening outward for the whole span, closing in for the closer look */}
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className="shrink-0">
              {whole ? (
                <path d="M1 5h2.6M9 5H6.4M2.3 3.6 3.7 5 2.3 6.4M7.7 3.6 6.3 5l1.4 1.4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <path d="M1.5 5h7M3.4 3.1 1.5 5l1.9 1.9M6.6 3.1 8.5 5 6.6 6.9" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </svg>
            {whole ? (frame.kind === 'all' && pathOn ? 'This path' : 'This era') : 'Whole story'}
          </>
        )}
      </button>
    </div>
  );
}
