import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { ERAS, formatEventDate, formatSpan, formatYear, type EraId, type RomeEvent } from '../types';
import {
  barToView,
  makeTimelineScale,
  rebalanceSegments,
  spanWindow,
  TIMELINE_SEGMENTS,
  viewEdges,
  viewToBar,
  WHOLE_VIEW,
  yearMarks,
  yearsWindow,
  type ScaleView,
  type TimelineScale,
} from '../lib/timelineScale';
import { readStored, writeStored } from '../lib/storage';
import { snapToEvent } from '../lib/dateParser';
import { useElementSize } from '../lib/useElementSize';
import { useApp } from '../lib/useAppState';
import { useReadLog } from '../lib/readLog';
import { DUR, EASE_GLIDE, motionOK, play, useStepCadence } from '../lib/motion';
import { eraPhrase } from './YearCaption';
import { reachPath, useExtentShares } from '../lib/useExtentShares';

const PAD = 18;

// four rows and nothing more: the gold year over the playhead (with the legend for Rome's reach
// at the left and the view's switch at the right), the events standing on their baseline with
// Rome's reach behind them, round years under the baseline as on any ruler, and the eras under
// them with their names inside. the years stand under the line, clear of the gold year and of the
// reach over it. the row of landmark titles is gone: at 9px it was the hardest thing on the page to
// read, and the hover preview names the event under the pointer instead
function dimsFor(compact: boolean) {
  const READ_Y = compact ? 30 : 37; // the gold year's baseline
  const TICK_BASE = compact ? 54 : 68;
  // the years' baseline: their figures start clear of the playhead's bead on the line
  const YEAR_Y = TICK_BASE + (compact ? 13 : 14);
  const ERA_Y = YEAR_Y + (compact ? 4 : 5);
  const ERA_H = compact ? 18 : 20;
  return { READ_Y, TICK_BASE, YEAR_Y, ERA_Y, ERA_H, H: ERA_Y + ERA_H + (compact ? 4 : 6), LEGEND_Y: compact ? 14 : 17, HILL: compact ? 18 : 28, TICK_K: compact ? 0.8 : 1 };
}

// nothing on the strip is set under 12px
const READOUT_FONT = '600 13px "Inter Variable", system-ui, sans-serif';
const READOUT_ERA_FONT = '500 12px "Inter Variable", system-ui, sans-serif';
const ERA_FONT = '500 12px "Inter Variable", system-ui, sans-serif';
const YEAR_FONT = '500 12px "Inter Variable", system-ui, sans-serif';
// the air between two years' labels, and the finest step each view rules in: the whole story in
// centuries at most, an era opened up in 25 years at most (a short one in tens)
const YEAR_AIR = 30;
const FINEST_WHOLE = 100;
const FINEST_OPENED = 25;
const LEGEND = 'How much of the map Rome held';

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
// the room the view's switch takes at the right-hand end of the top row ('One era  Whole story')
const SWITCH_W = 156;

// a playhead move longer than this leaves a trail behind it
const TRAIL_MIN = 40;
// how long the trail and a new era's flash last, as their animations in timeline.css do
const TRAIL_MS = 500;
const FLASH_MS = 1600;
// the rest of the timeline while a path runs
const OFF_PATH = 0.35;
const PATH_FADE = 'opacity 200ms ease';
// the hover card is at most this wide (tl-tip), so its middle keeps half of it from either end
const TIP_HALF = 136;

const GLIDE = `transform ${DUR.move}ms ${EASE_GLIDE}`;
const MAGNET = `transform ${DUR.tap}ms ${EASE_GLIDE}`;

// measured once per (font, text). the eras' names are fitted on every frame the strip moves
const measureCache = new Map<string, number>();
let measureCtx: CanvasRenderingContext2D | null = null;
function textWidth(font: string, text: string): number {
  const key = font + '\0' + text;
  const hit = measureCache.get(key);
  if (hit != null) return hit;
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  if (!measureCtx) return text.length * 6.4;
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

/** what an era's band prints: its whole name (with its dates, when it is the one opened up and
 * there is room), or nothing. never a shortened name ('Mid. Rep.' read as a typo): a band too
 * narrow for the name says it on hover or focus */
export function eraText(name: string, dated: string | null, room: number, measure: (t: string) => number): string | null {
  // the words and 8px of air either side
  const fits = (t: string) => measure(t) + 16 <= room;
  if (dated && fits(dated)) return dated;
  return fits(name) ? name : null;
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
  /** short screens: a lower strip */
  compact?: boolean;
  /** never say the era's name after the year (beside the reading on a phone on its side, where the
      year over the globe says it already): its room is not kept either */
  noEra?: boolean;
}

// how the bar is laid out: the whole story is always on it, on one scale that is opened up where
// the reader is (ScaleView, timelineScale.ts, where the mapping lives and is tested)
type View = ScaleView;
const FULL = WHOLE_VIEW;
// how much of the strip an era in focus gets: more for an era with more in it to pick from. the
// epilogue's four events don't need the room the Principate's forty-eight do, and the rest of
// the story keeps what they leave. never so much that the eras either side lose their names
const eraShare = (count: number) => Math.min(Math.max(0.38 + count * 0.01, 0.42), 0.64);
// the least a path being walked gets (a path can run most of the story, and then takes what it
// would have had anyway)
const PATH_SHARE = 0.74;

// whether the strip shows the whole story or what the reader is in (the default), kept between visits
const LS_FRAME = 'learnrome:timeline';

/**
 * what the strip opens up. 'era': the era of the open event. 'path': the path being walked, end
 * to end. 'browse': an era the reader is looking over without having moved there. 'all': nothing,
 * the whole story on an even scale. era names which era's band is the one opened, if one is
 */
interface Frame {
  view: View;
  era: EraId | null;
  kind: 'era' | 'path' | 'browse' | 'all';
}

// an era's own stretch of the scale, widened to hold `year` if that lies outside it (see
// spanWindow), and its share of the strip, by how many events it holds
function eraWindow(scale: TimelineScale, id: EraId, count: number, year?: number): View {
  const era = ERAS.find((e) => e.id === id) ?? ERAS[0];
  const win = spanWindow(scale, era.start, era.end, year);
  return { ...win, f: Math.max(eraShare(count), win.v1 - win.v0) };
}

/** where the pointer is over the strip: x in the strip's own px, and the strip's place on the page
 * when it was read (in the pointer's handler, so a render never measures) */
interface Pointer {
  x: number;
  left: number;
  top: number;
  touch: boolean;
}

export default function Timeline({ events, index, onSelect, visible, compact = false, noEra = false }: Props) {
  const { READ_Y, TICK_BASE, YEAR_Y, ERA_Y, ERA_H, H, LEGEND_Y, HILL, TICK_K } = dimsFor(compact);
  const shares = useExtentShares();
  const wrapRef = useRef<HTMLDivElement>(null);
  const { w } = useElementSize(wrapRef);
  // the pointer over the strip, for the preview: the year under it and the event a press would choose
  const [pointer, setPointer] = useState<Pointer | null>(null);
  const [animating, setAnimating] = useState(false);
  const [dragging, setDragging] = useState(false);
  // while the strip is being dragged the playhead rides under the pointer, wherever that is, and
  // the event chosen is the nearest one. drawn on the chosen event instead it stood still and
  // then leapt to the next. letting go settles it onto the event
  const [dragX, setDragX] = useState<number | null>(null);
  const [settle, setSettle] = useState(false);
  useEffect(() => {
    if (!settle) return;
    const t = window.setTimeout(() => setSettle(false), DUR.move + 60);
    return () => window.clearTimeout(t);
  }, [settle]);
  // bumped whenever a web font lands: widths measured in the fallback font are wrong
  // once Inter arrives, so the cache is dropped and the names fitted again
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

  // the strip opens up what the reader is in: the era of the open event, or the path they are
  // walking, gets most of its width, with room to pick one out, and the rest of the story stays
  // on either side at a smaller scale. all the events on one even line were packed too tight to
  // choose from, and nothing on it said which stretch mattered now. one scale throughout, so the
  // eras' bands sit under their own events and the playhead stands over the era it is in. the
  // even view is a press away, and that choice is remembered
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
  const inEra = useMemo(() => {
    const n = new Map<EraId, number>();
    for (const e of events) n.set(e.era, (n.get(e.era) ?? 0) + 1);
    return n;
  }, [events]);
  // what the reader is in: the path they are walking, while they stand within its years, or else
  // the era of the open event
  const own = useMemo<Frame>(() => {
    if (pathOn && stops) {
      const pw = yearsWindow(scale, stops.map((i) => events[i].year));
      const t = scale.toT(here.year);
      if (pw && t >= pw.v0 && t <= pw.v1) return { view: { ...pw, f: Math.max(PATH_SHARE, pw.v1 - pw.v0) }, era: null, kind: 'path' };
    }
    return { view: eraWindow(scale, here.era, inEra.get(here.era) ?? 0, here.year), era: here.era, kind: 'era' };
  }, [pathOn, stops, scale, events, inEra, here.era, here.year]);
  const frame = useMemo<Frame>(() => {
    if (whole) return { view: FULL, era: null, kind: 'all' };
    if (browse && !(own.kind === 'era' && browse === here.era)) return { view: eraWindow(scale, browse, inEra.get(browse) ?? 0), era: browse, kind: 'browse' };
    return own;
  }, [whole, browse, own, scale, inEra, here.era]);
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
  // where the opened stretch sits on the bar, 0 to 1: from a to b
  const lay = useMemo(() => viewEdges(view), [view]);
  const x = useCallback((year: number) => PAD + viewToBar(view, scale.toT(year), lay) * (w - PAD * 2), [scale, view, lay, w]);
  const yearAt = useCallback((px: number) => Math.round(scale.toYear(barToView(view, (px - PAD) / (w - PAD * 2), lay))), [scale, view, lay, w]);
  // the focus in pixels, and whether there is one (the even view has none)
  const fx0 = PAD + lay.a * (w - PAD * 2);
  const fx1 = PAD + lay.b * (w - PAD * 2);
  const focused = view.f < 1 - 1e-4 || span < 1 - 1e-4;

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
          f: from.f + (target.f - from.f) * k,
        });
        if (k < 1) rafRef.current = requestAnimationFrame(step);
        else setAnimating(false);
      };
      rafRef.current = requestAnimationFrame(step);
      return from;
    });
  }, []);

  // the strip follows what it opens up: a new era, a path starting or ending, the even view. not
  // in the middle of a drag: the scale moving under a still pointer put the pointer over another
  // event, which moved the scale again, and a drag held at the strip's end ran away through the
  // eras. the drag's own end lets it follow
  const framed = useRef(frame.view);
  // what the strip has opened, as drawn: the frame it last followed. the bands say which of them is
  // opened by this and not by the frame itself, which runs ahead of the strip during a drag
  const [opened, setOpened] = useState(frame);
  useEffect(() => {
    if (dragging) return;
    setOpened(frame);
    const a = framed.current;
    const b = frame.view;
    if (Math.abs(a.v0 - b.v0) < 1e-6 && Math.abs(a.v1 - b.v1) < 1e-6 && Math.abs(a.f - b.f) < 1e-6) return;
    framed.current = b;
    animateView(b);
  }, [frame, animateView, dragging]);

  // a finger needs more to aim at than a mouse: where the pointer is coarse the eras' bands and
  // the view's switch reach further
  const [coarse] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches);

  const current = events[index];

  // each era's band under its own stretch of the strip, and what it can say. the one opened up
  // says its dates as well: it has the room, and the dates mark it as the one being looked at
  const bands = useMemo(
    () =>
      ERAS.map((era, i) => {
        const x0 = Math.max(PAD - 1, x(Math.max(era.start, scale.domain[0])));
        const x1 = Math.min(w - PAD + 1, x(Math.min(era.end, scale.domain[1])));
        const text =
          x1 - x0 <= 0
            ? null
            : eraText(era.name, opened.era === era.id ? `${era.name}, ${formatSpan(era.start, era.end)}` : null, x1 - x0, (t) => textWidth(ERA_FONT, t));
        return { era, i, x0, x1, text };
      }),
    // fontEpoch: the fit is measured text
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [x, scale, w, fontEpoch, opened.era]
  );

  // the years under the line: round years in whatever step the room allows, an era opened up in
  // 25 years at the finest and the whole story in centuries, the stretches folded either side in
  // their roundest years only and set back, as their events are
  const years = useMemo(
    () =>
      w <= PAD * 2
        ? []
        : yearMarks({
            from: scale.domain[0],
            to: scale.domain[1],
            // an era of a few decades (the Triumviral's seventeen years) in tens, or it would have none
            finest: !focused ? FINEST_WHOLE : scale.toYear(view.v1) - scale.toYear(view.v0) < 60 ? 10 : FINEST_OPENED,
            x,
            width: (y) => textWidth(YEAR_FONT, formatYear(y)),
            lo: PAD,
            hi: w - PAD,
            air: YEAR_AIR,
            stretches: focused
              ? [
                  [scale.domain[0], scale.toYear(view.v0)],
                  [scale.toYear(view.v0), scale.toYear(view.v1)],
                  [scale.toYear(view.v1), scale.domain[1]],
                ]
              : undefined,
          }).map((m) => ({ ...m, text: formatYear(m.year), out: focused && (m.x < fx0 - 0.5 || m.x > fx1 + 0.5) })),
    // fontEpoch: the room is measured text
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [x, scale, w, focused, fx0, fx1, view.v0, view.v1, fontEpoch]
  );

  // nearest event to a pixel, honouring the tag filter and span snapping
  const nearestTo = useCallback(
    (clientX: number, rect: DOMRect): number | null => {
      const year = yearAt(clamp(clientX - rect.left, PAD, w - PAD));
      const pool = visible ? events.filter((_, i) => visible.has(i)) : events;
      if (pool.length === 0) return null;
      return events.indexOf(pool[snapToEvent(pool, year).index]);
    },
    [events, visible, yearAt, w]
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
    if (draggingRef.current) setSettle(true);
    draggingRef.current = false;
    setDragging(false);
    setDragX(null);
    // a finger's bubble goes with the finger; a mouse's preview stays while the mouse is there
    setPointer((p) => (p?.touch ? null : p));
  };
  const under = (clientX: number, rect: DOMRect) => clamp(clientX - rect.left, PAD, w - PAD);
  const svgRef = useRef<SVGSVGElement>(null);
  const stripRect = () => svgRef.current?.getBoundingClientRect() ?? null;
  const aim = (clientX: number, rect: DOMRect, touch: boolean) => setPointer({ x: under(clientX, rect), left: rect.left, top: rect.top, touch });

  const scrubFrom = (clientX: number, target: Element, pointerId: number, touch: boolean) => {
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
    setSettle(false);
    setDragX(under(clientX, rect!));
    aim(clientX, rect!, touch);
    pushedRef.current = i !== index;
    if (i !== index) onSelect(i);
  };
  const scrubTo = (clientX: number, touch: boolean) => {
    const rect = stripRect();
    const i = rect && nearestTo(clientX, rect);
    if (i == null) return;
    if (draggingRef.current) setDragX(under(clientX, rect!));
    // the preview: wherever a mouse goes over the strip, and under a finger only while it drags
    if (!touch || draggingRef.current) aim(clientX, rect!, touch);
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
  // the main button only: a right or a middle press on the strip used to move the reader
  const onStripDown = (e: React.PointerEvent<SVGRectElement>) => {
    if (e.button === 0) scrubFrom(e.clientX, e.currentTarget, e.pointerId, e.pointerType === 'touch');
  };
  const onStripMove = (e: React.PointerEvent<SVGRectElement>) => scrubTo(e.clientX, e.pointerType === 'touch');
  const onStripUp = (e: React.PointerEvent<SVGRectElement>) => scrubEnd(e.currentTarget, e.pointerId);
  const leave = () => {
    if (draggingRef.current) return;
    setPointer(null);
  };

  const tickHeight = (weight: number) => Math.round((weight === 3 ? 18 : weight === 2 ? 12 : 7) * TICK_K);

  const stopSet = useMemo(() => (path ? new Set(path.stops) : null), [path?.stops]);

  // static tick field, all interaction lives on the strip. ivory, the one being read in gold. while
  // a path runs, the ticks off it sit in a group of their own that dims as one, so starting and
  // leaving the path is a single fade
  const ticksLayer = useMemo(() => {
    const onPath: ReactElement[] = [];
    const rest: ReactElement[] = [];
    events.forEach((e, i) => {
      const cx = x(e.year);
      if (cx < PAD - 4 || cx > w - PAD + 4) return;
      const isCurrent = i === index;
      const dimmed = visible ? !visible.has(i) : false;
      // outside the stretch in focus the events are context: there, but lower and set back, so the
      // stretch opened up stands over the stretches folded either side of it
      const out = focused && !isCurrent && (cx < fx0 - 0.5 || cx > fx1 + 0.5);
      // folded, a stretch shows its main events only: the minor ones are a pixel or two apart
      // there, texture and not information. they are all still under the pointer (the strip
      // finds the nearest event, shown or not), and all there once their era is opened
      if (out && e.weight === 1 && !(stopSet && stopSet.has(i))) return;
      const aside = out ? 0.5 : 1;
      const h = Math.round(tickHeight(e.weight) * (out ? 0.6 : 1));
      const tw = isCurrent ? 2.5 : e.weight === 3 ? 2 : 1.25;
      // each tick is lit at its tip and fades into the baseline
      const tick = (
        <rect
          key={e.id}
          x={cx - tw / 2}
          y={TICK_BASE - h - (isCurrent ? 3 : 0)}
          width={tw}
          height={h + (isCurrent ? 3 : 0)}
          rx={tw / 2}
          fill={g.url(isCurrent ? 'tick-on' : e.weight === 1 ? 'tick-lo' : 'tick-hi')}
          opacity={dimmed ? 0.12 : isCurrent ? 1 : (e.weight === 3 ? 0.95 : e.weight === 2 ? 0.75 : 0.55) * aside}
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
  }, [events, index, visible, x, w, TICK_BASE, TICK_K, stopSet, pathOn, g, focused, fx0, fx1]);

  // a quiet dot under each tick already read. while a path runs, the dots under the ticks off it
  // dim with those ticks, or a stretch already read would stand out as much as the path
  const readLayer = useMemo(() => {
    if (read.size === 0) return null;
    const r = compact ? 1 : 1.25;
    const cy = TICK_BASE + (compact ? 2.5 : 3);
    const onPath: ReactElement[] = [];
    const rest: ReactElement[] = [];
    events.forEach((e, i) => {
      if (!read.has(e.id)) return;
      const cx = x(e.year);
      if (cx < PAD - 2 || cx > w - PAD + 2) return;
      const dot = <circle key={e.id} cx={cx} cy={cy} r={r} fill="var(--color-ink-dim)" opacity={visible && !visible.has(i) ? 0.2 : 0.65} />;
      (stopSet && (i === index || stopSet.has(i)) ? onPath : rest).push(dot);
    });
    return (
      <g pointerEvents="none" aria-hidden="true">
        <g style={{ opacity: pathOn ? OFF_PATH : 1, transition: PATH_FADE }}>{rest}</g>
        <g>{onPath}</g>
      </g>
    );
  }, [read, events, index, x, w, TICK_BASE, compact, visible, stopSet, pathOn]);

  // Rome's reach behind the ticks: how much of the map it held at each event, as a share of the
  // most it ever held (the shape At a glance draws), in Rome's own gold, faint, so it reads as the
  // gold on the globe summed up. the legend at the left of the top row says so in words
  const reach = useMemo(() => {
    if (!shares || shares.length !== events.length || w <= PAD * 2) return null;
    return reachPath(
      events.map((e) => x(e.year)),
      shares,
      { lo: PAD, hi: w - PAD, base: TICK_BASE, height: HILL }
    );
  }, [shares, events, x, w, HILL, TICK_BASE]);

  // the event nearest the pointer, found again whenever the strip moves under a still pointer (a
  // step, an era opening), so the preview never names the event that was there before
  const near = useMemo(() => {
    if (!pointer || w === 0) return null;
    const pool = visible ? events.filter((_, i) => visible.has(i)) : events;
    if (pool.length === 0) return null;
    return events.indexOf(pool[snapToEvent(pool, yearAt(pointer.x)).index]);
  }, [pointer, yearAt, events, visible, w]);

  if (w === 0) {
    return <div ref={wrapRef} className="w-full" style={{ height: H }} />;
  }

  // home from a drag is always a glide, however fast the events went by under the pointer
  const glide = animating || dragging ? 'none' : settle ? GLIDE : fast ? 'none' : GLIDE;
  const magnet = animating || dragging ? 'none' : MAGNET;

  const currentEra = current.era;

  // the readout: the year in gold over the playhead, no box. when the current era's band is too
  // narrow to say the era's name, the readout says it after the year, in limestone
  const band = bands.find((b) => b.era.id === currentEra);
  const yearText = formatYear(current.year);
  // the year stands centred over the playhead and the era's name, when it is said, after it
  const yearHalf = Math.ceil(textWidth(READOUT_FONT, yearText) / 2);
  const headX = dragX ?? x(current.year);
  // the switch holds the top row's right-hand end: where the readout's line reaches its height
  // (a short dock, a finger's taller switch) the readout keeps left of it
  const switchH = coarse ? 30 : 22;
  const readTop = READ_Y - 11;
  const readRight = readTop < switchH + 2 ? w - SWITCH_W - 8 : w - PAD;
  // the era's name goes where the dock is too short for it beside the year: it would run under the switch
  const eraName = band && !band.text && !noEra ? band.era.name : null;
  const eraFull = eraName ? Math.ceil(8 + textWidth(READOUT_ERA_FONT, eraName)) : 0;
  const readEra = eraName && readRight - PAD - 2 * yearHalf >= eraFull ? eraName : null;
  const eraW = readEra ? eraFull : 0;
  const readX = clamp(headX, PAD + yearHalf, Math.max(PAD + yearHalf, readRight - yearHalf - eraW));

  // the reader's place while they look elsewhere: a ring on the baseline, the playhead's quieter
  // twin, with its year over it where the readout leaves room
  const placeEvent = app.away ? events[app.place] : null;
  let placeMark: { x: number; cx: number; text: string | null } | null = null;
  if (placeEvent) {
    const px = x(placeEvent.year);
    if (px >= PAD - 4 && px <= w - PAD + 4) {
      const text = formatYear(placeEvent.year);
      const pw = Math.ceil(textWidth(READOUT_ERA_FONT, text));
      const pcx = clamp(px, PAD + pw / 2, w - PAD - pw / 2);
      // its year gives way where it would meet the readout's
      const clear = pcx + pw / 2 + 10 < readX - yearHalf || pcx - pw / 2 - 10 > readX + yearHalf + eraW;
      placeMark = { x: px, cx: pcx, text: clear ? text : null };
    }
  }

  // the path: a bead on the baseline for each stop (filled up to where the reader is, hollow ahead),
  // threaded by a line from the first stop to the current one. ivory: gold is the playhead's
  const R = compact ? 2.5 : 3;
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

  const flashBand = flash ? bands.find((b) => b.era.id === flash.era && b.x1 - b.x0 > 0) : undefined;

  // the preview: under a mouse whenever it is over the strip and not dragging it (the playhead is
  // the pointer then), under a finger while it drags, where the finger hides the readout
  const previewed = near != null && pointer && (pointer.touch ? dragging : !dragging) ? events[near] : null;
  const pointerYear = pointer ? formatYear(yearAt(pointer.x)) : '';
  const previewDate = previewed ? formatEventDate(previewed) : '';
  const hoverStop = previewed ? stopNo(near!) : -1;
  // the nearest event's tick, lit under a mouse; a drag's playhead already stands there
  const lit = near != null && pointer && !dragging && !pointer.touch ? events[near] : null;

  // a band too narrow for its name says it over itself: while it is pointed at or has the
  // keyboard (timeline.css shows its note then, so a window losing focus can't strand it), and for
  // a moment when the reader moves into its era
  const tipNote = (text: string, x0: number, x1: number, cls?: string, ref?: (el: SVGElement | null) => void, onEnd?: () => void) => {
    const tw = Math.ceil(textWidth(ERA_FONT, text)) + 16;
    const cx = clamp((x0 + x1) / 2, PAD + tw / 2, w - PAD - tw / 2);
    // over the line, where it always stood, so it never lies across the years under it
    const top = TICK_BASE - 20;
    return (
      <g className={cls} ref={ref} onAnimationEnd={onEnd} pointerEvents="none" aria-hidden="true">
        <rect x={cx - tw / 2} y={top} width={tw} height={21} rx={5} fill="var(--color-panel)" stroke={fade('ink', 16)} strokeWidth={1} />
        <text x={cx} y={top + 14.5} textAnchor="middle" style={{ font: ERA_FONT, fill: 'var(--color-ink)' }}>
          {text}
        </text>
      </g>
    );
  };

  return (
    <div ref={wrapRef} className="relative w-full select-none" role="region" aria-label="Timeline" onMouseLeave={leave}>
      {/* touch-none on the svg itself: chrome ignores touch-action on an svg child, so with it only
          on the strip a finger's drag turned into a pan and the scrub was cancelled after a few px.
          the region round it is named, so the svg's group isn't */}
      <svg ref={svgRef} width={w} height={H} className="block touch-none" role="group">
        <defs>
          <linearGradient id={g.id('axis')}>
            <Stops s={[[0, fade('ink', 0)], [0.04, fade('ink', 22)], [0.96, fade('ink', 22)], [1, fade('ink', 0)]]} />
          </linearGradient>
          <linearGradient id={g.id('edge')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('ink', 0)], [1, fade('ink', 22)]]} />
          </linearGradient>
          <linearGradient id={g.id('tick-hi')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('ink', 100)], [1, fade('ink', 40)]]} />
          </linearGradient>
          <linearGradient id={g.id('tick-lo')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('ink-dim', 100)], [1, fade('ink-dim', 40)]]} />
          </linearGradient>
          <linearGradient id={g.id('tick-on')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 100)], [1, fade('accent', 80)]]} />
          </linearGradient>
          <linearGradient id={g.id('stem')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 30)], [1, fade('accent', 90)]]} />
          </linearGradient>
          <radialGradient id={g.id('glow')}>
            <Stops s={[[0, fade('accent', 34)], [0.5, fade('accent', 10)], [1, fade('accent', 0)]]} />
          </radialGradient>
          {/* a path: its line brightens towards the reader */}
          <linearGradient id={g.id('path')}>
            <Stops s={[[0, fade('ink', 25)], [1, fade('ink', 70)]]} />
          </linearGradient>
          <linearGradient id={g.id('trail-right')}>
            <Stops s={[[0, fade('accent', 0)], [1, fade('accent', 100)]]} />
          </linearGradient>
          <linearGradient id={g.id('trail-left')}>
            <Stops s={[[0, fade('accent', 100)], [1, fade('accent', 0)]]} />
          </linearGradient>
          <linearGradient id={g.id('reach')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 26)], [1, fade('accent', 7)]]} />
          </linearGradient>
        </defs>

        {/* one full-width magnetic hit surface: anywhere on the strip hits the nearest event, dragging scrubs */}
        <rect
          x={0}
          y={0}
          width={w}
          // under a finger it stops short of the reach the eras' bands have over them
          height={coarse ? ERA_Y - 6 : ERA_Y}
          fill="transparent"
          className="cursor-crosshair"
          // an empty click handler makes chrome count the strip as tappable, so its touch adjustment
          // stops moving a finger on the bottom of the ticks onto the era band below
          onClick={() => {}}
          onPointerDown={onStripDown}
          onPointerMove={onStripMove}
          onPointerUp={onStripUp}
          onPointerCancel={onStripUp}
          onPointerLeave={leave}
          onLostPointerCapture={endDrag}
        />

        {/* the legend: what the gold shape behind the events is, in words, with a swatch of it */}
        {reach && (
          <g pointerEvents="none" aria-hidden="true" className="tl-legend">
            <path d={`M${PAD} ${LEGEND_Y}L${PAD + 4} ${LEGEND_Y - 5}L${PAD + 9} ${LEGEND_Y - 7}L${PAD + 14} ${LEGEND_Y - 3}L${PAD + 14} ${LEGEND_Y}Z`} fill={fade('accent', 30)} />
            <path d={`M${PAD} ${LEGEND_Y}L${PAD + 4} ${LEGEND_Y - 5}L${PAD + 9} ${LEGEND_Y - 7}L${PAD + 14} ${LEGEND_Y - 3}`} fill="none" stroke={fade('accent', 75)} strokeWidth={1} strokeLinejoin="round" />
            <text x={PAD + 20} y={LEGEND_Y} style={{ font: READOUT_ERA_FONT, fill: 'var(--color-ink-dim)' }}>
              {LEGEND}
            </text>
          </g>
        )}

        {/* Rome's reach under the strip, behind the ticks, rising to Trajan and falling to 476 behind
            whatever stretch is in view */}
        {reach && (
          <g pointerEvents="none" aria-hidden="true">
            <path d={reach.area} fill={g.url('reach')} />
            <path d={reach.line} fill="none" stroke={fade('accent', 62)} strokeWidth={1.1} strokeLinejoin="round" />
          </g>
        )}

        {/* axis baseline, fading out at both ends */}
        <rect x={PAD} y={TICK_BASE - 0.5} width={Math.max(0, w - PAD * 2)} height={1} fill={g.url('axis')} pointerEvents="none" />

        {/* the span of the event being read, along the baseline in its gold */}
        {current.yearEnd != null &&
          current.yearEnd !== current.year &&
          (() => {
            const x0 = x(current.year);
            const x1 = x(Math.min(current.yearEnd, scale.domain[1]));
            if (x1 < PAD || x0 > w - PAD || x1 - x0 < 3) return null;
            return <rect x={x0} y={TICK_BASE - 1.25} width={x1 - x0} height={2.5} rx={1.25} fill={fade('accent', 55)} pointerEvents="none" />;
          })()}

        {ticksLayer}
        {readLayer}

        {/* the edges of the stretch in focus: two hairlines from the events down to its band, so the
            opened era and its band read as one block */}
        {focused && !animating && (
          <g pointerEvents="none" aria-hidden="true">
            {[fx0, fx1].map((ex) =>
              ex > PAD + 2 && ex < w - PAD - 2 ? <rect key={ex} x={ex - 0.5} y={TICK_BASE - HILL} width={1} height={ERA_Y - (TICK_BASE - HILL)} fill={g.url('edge')} /> : null
            )}
          </g>
        )}

        {/* the years under the line, in limestone, on a halo that keeps the stretch's edges off
            their figures. hidden while the strip glides to a new view, so none jumps a step */}
        <g className="tl-years" pointerEvents="none" aria-hidden="true" style={{ opacity: animating ? 0 : 1 }}>
          {years.map((m) => (
            <text
              key={m.year}
              x={m.x}
              y={YEAR_Y}
              textAnchor="middle"
              className="tnum tl-halo"
              opacity={m.out ? 0.5 : 0.8}
              style={{ font: YEAR_FONT, fill: 'var(--color-ink-dim)' }}
            >
              {m.text}
            </text>
          ))}
        </g>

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
                <circle cx={m.x} cy={TICK_BASE} r={R} fill="var(--color-panel)" stroke={fade('ink', 60)} strokeWidth={1.1} />
                <circle
                  cx={m.x}
                  cy={TICK_BASE}
                  r={R - 0.4}
                  fill="var(--color-ink)"
                  style={{ opacity: m.k <= path.at ? 0.9 : 0, transition: fast ? 'none' : PATH_FADE }}
                />
              </g>
            ))}
          </g>
        )}

        {/* where the reader was reading, while they look elsewhere: an ivory ring on the baseline
            with its year over it. the hover card names it, and a press on it is the way back */}
        {placeMark && (
          <g pointerEvents="none" aria-hidden="true">
            {placeMark.text && (
              <text x={placeMark.cx} y={READ_Y} textAnchor="middle" className="tnum tl-halo" style={{ font: READOUT_ERA_FONT, fill: 'var(--color-ink-dim)' }}>
                {placeMark.text}
              </text>
            )}
            <rect x={placeMark.x - 0.5} y={READ_Y + 5} width={1} height={Math.max(0, TICK_BASE - READ_Y - 9)} fill={fade('ink', 22)} />
            <circle cx={placeMark.x} cy={TICK_BASE} r={4} fill="var(--color-panel)" stroke={fade('ink', 80)} strokeWidth={1.3} />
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

        {/* the preview under a mouse: a hairline at the pointer, and the tick of the event a press
            would choose lit in ivory, sliding between ticks rather than jumping */}
        {pointer && !pointer.touch && !dragging && (
          <rect x={pointer.x - 0.5} y={READ_Y + 6} width={1} height={TICK_BASE - READ_Y - 6} fill={fade('ink', 28)} pointerEvents="none" />
        )}
        {lit && lit !== current && (
          <g pointerEvents="none" style={{ transform: `translateX(${x(lit.year)}px)`, transition: magnet }}>
            <rect x={-1.25} y={TICK_BASE - tickHeight(lit.weight) - 4} width={2.5} height={tickHeight(lit.weight) + 4} rx={1.25} fill="var(--color-ink)" />
          </g>
        )}

        {/* playhead: a gold stem from under the year to a gold bead on the baseline */}
        <g data-playhead="" pointerEvents="none" style={{ transform: `translateX(${headX}px)`, transition: glide }}>
          <rect x={-0.5} y={READ_Y + 5} width={1} height={Math.max(0, TICK_BASE - READ_Y - 5)} fill={g.url('stem')} />
          <circle cx={0} cy={TICK_BASE} r={9} fill={g.url('glow')} />
          <circle cx={0} cy={TICK_BASE} r={3.6} fill="var(--color-accent)" stroke="var(--color-panel)" strokeWidth={1.25} />
        </g>

        {/* the eras, each under its own stretch of the strip. a press opens an era up; a press on
            the one already open goes back to the even view */}
        <g>
          {bands.map(({ era, i, x0, x1, text }, k) => {
            if (x1 - x0 <= 0) return null;
            // a band with no room for its name is no tile (an empty one read as an unfinished
            // button): a hairline at each edge it shares with a neighbour, so a lone one between two
            // named eras (the Triumviral) reads as a stretch of its own, not a hole in the row. its
            // right edge only where the next band is named: a nameless next band draws that one
            const prev = bands[k - 1];
            const next = bands[k + 1];
            const divider = !text && !!prev && prev.x1 - prev.x0 > 0 && x0 > PAD + 1;
            const dividerEnd = !text && !!next && !!next.text && next.x1 - next.x0 > 0 && x1 < w - PAD - 1;
            const active = era.id === currentEra;
            const zoomedHere = opened.era === era.id;
            const toggle = () => {
              if (whole) {
                showWhole(false);
                setBrowse(era.id);
              } else if (zoomedHere) {
                showWhole(true);
                setBrowse(null);
              } else setBrowse(era.id);
            };
            // the name says what a press does now: opened up, it goes back out
            const name = zoomedHere ? `Back to the whole story from ${eraPhrase(era.name)}` : `Look closer at ${eraPhrase(era.name)}`;
            const bw = Math.max(0, x1 - x0 - 2);
            const rx = Math.min(3, bw / 2);
            return (
              <g
                key={era.id}
                // no-ring, not outline-none: the global :focus-visible outline is unlayered and beats
                // a utility, which drew a second ring round the inner one
                className="era-band group no-ring cursor-pointer"
                tabIndex={0}
                role="button"
                // the title below is the name: an aria-label saying the same made the title a description
                // too, read after the name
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
                <title>{name}</title>
                {/* under a finger the band reaches up into the gap over it and down to the dock's
                    edge: a near miss landed on the strip's magnet */}
                {coarse && <rect x={x0} y={ERA_Y - 6} width={Math.max(0, x1 - x0)} height={ERA_H + 12} fill="transparent" />}
                {/* ivory tiles two pixels apart, flat: the era being read is the brightest, the one
                    opened up a little less, the rest faint and alternating so neighbours part. a
                    band without its name shows its tile only under a mouse or the keyboard (the
                    tile is its target either way) */}
                <rect
                  className={text ? 'tl-band' : 'tl-band-ghost'}
                  x={x0 + 1}
                  y={ERA_Y}
                  width={bw}
                  height={ERA_H}
                  rx={rx}
                  fill={fade('ink', active ? 11 : zoomedHere ? 8 : !text ? 7 : i % 2 === 0 ? 5.5 : 3.5)}
                />
                {divider && <rect x={x0 - 0.5} y={ERA_Y + 3} width={1} height={ERA_H - 6} fill={fade('ink', 26)} pointerEvents="none" />}
                {dividerEnd && <rect x={x1 - 0.5} y={ERA_Y + 3} width={1} height={ERA_H - 6} fill={fade('ink', 26)} pointerEvents="none" />}
                {/* focus ring, drawn inside the band so the dock's edge can't clip it */}
                <rect
                  x={x0 + 1.75}
                  y={ERA_Y + 0.75}
                  width={Math.max(0, bw - 1.5)}
                  height={ERA_H - 1.5}
                  rx={Math.max(0, rx - 0.5)}
                  fill="none"
                  stroke="var(--color-ink)"
                  strokeWidth={2}
                  className="opacity-0 group-focus-visible:opacity-100"
                  pointerEvents="none"
                />
                {text ? (
                  <text
                    x={(x0 + x1) / 2}
                    y={ERA_Y + ERA_H / 2 + 4.2}
                    textAnchor="middle"
                    className={zoomedHere && text !== era.name ? 'tnum' : undefined}
                    style={{ font: ERA_FONT, fill: active || zoomedHere ? 'var(--color-ink)' : 'var(--color-ink-dim)' }}
                  >
                    {text}
                  </text>
                ) : (
                  tipNote(era.name, x0, x1, 'tl-band-tip')
                )}
              </g>
            );
          })}
        </g>

        {/* a new era: its band lights up and fades, and a band too narrow for the name says it over
            itself for a moment. drawn above the bands, never in the way of a click */}
        {flash && flashBand && (
          <g key={`flash-${flash.key}`} pointerEvents="none" aria-hidden="true">
            <rect
              ref={onClock(flash.at)}
              className="tl-era-flash"
              x={flashBand.x0 + 1}
              y={ERA_Y}
              width={Math.max(0, flashBand.x1 - flashBand.x0 - 2)}
              height={ERA_H}
              rx={Math.min(3, Math.max(0, (flashBand.x1 - flashBand.x0 - 2) / 2))}
              fill="var(--color-ink)"
              onAnimationEnd={() => {
                if (flashBand.text) setFlash((f) => (f?.key === flash.key ? null : f));
              }}
            />
            {!flashBand.text &&
              tipNote(flashBand.era.name, flashBand.x0, flashBand.x1, 'tl-era-name', onClock(flash.at), () => setFlash((f) => (f?.key === flash.key ? null : f)))}
          </g>
        )}

        {/* the current year over the playhead, in gold, on a halo of the dock's own dark rather than
            a box. the era's name follows it where the era's band is too narrow to say it */}
        <g pointerEvents="none" style={{ transform: `translateX(${readX}px)`, transition: glide }}>
          <text x={0} y={READ_Y} textAnchor="middle" className="tnum tl-halo" style={{ font: READOUT_FONT, fill: 'var(--color-accent)' }}>
            {yearText}
          </text>
          {readEra && (
            <text key={currentEra} x={yearHalf + 8} y={READ_Y} className="tl-halo" style={{ font: READOUT_ERA_FONT, fill: 'var(--color-ink-dim)' }}>
              {readEra}
            </text>
          )}
        </g>
      </svg>

      {/* the preview. the dock clips whatever pokes out of it, so the card is drawn at the page's
          top level, over the globe, rather than inside the timeline. it stands over the pointer (a
          finger's drag: over the finger): the year there, then the event a press there chooses */}
      {previewed &&
        pointer &&
        createPortal(
          <div
            className="glass-strong tl-tip pointer-events-none fixed left-0 top-0 z-40 -translate-x-1/2 -translate-y-full px-3 py-2"
            style={{
              transform: `translate(${pointer.left + clamp(pointer.x, TIP_HALF, w - TIP_HALF)}px, ${pointer.top - 8}px)`,
            }}
          >
            <div className="tnum text-[13px] font-semibold leading-tight text-ink">{pointerYear}</div>
            <div className="mt-1 text-balance text-[13px] font-medium leading-snug text-ink/85">{previewed.title}</div>
            {previewDate !== pointerYear && <div className="tnum mt-0.5 text-[12px] font-medium leading-tight text-ink-dim">{previewDate}</div>}
            {/* a click here never ends the path: a stop moves along it, anything else steps off it, and
                the path's bar offers the way back. say which before the click */}
            {pathOn && path && (
              <div className="mt-1 text-[12px] font-medium leading-tight text-ink-dim">
                {hoverStop >= 0 ? `Stop ${hoverStop + 1} of ${path.stops.length}` : 'Off the path, which stays open'}
              </div>
            )}
            {app.away && near === app.place && <div className="mt-1 text-[12px] font-medium leading-tight text-ink-dim">Where you were reading</div>}
          </div>,
          document.body
        )}

      {/* what the bar shows, and the way to the other view: two plain words, the one in force
          underlined in gold. one is chosen in every state: with an era opened that isn't the
          reader's own it is still 'One era', and a press on it then brings the bar back to the
          reader. under a finger it is taller and reaches a little past its own edge (timeline.css) */}
      <div
        className="tl-switch absolute right-3 top-0.5 z-20 flex"
        style={{ height: switchH }}
        role="group"
        aria-label="What the timeline shows"
      >
        {(
          [
            (whole ? own.kind : frame.kind) === 'path'
              ? { all: false, label: 'The path', hint: 'The path you are walking, opened up' }
              : { all: false, label: 'One era', hint: frame.kind === 'browse' ? 'Back to the era you are reading' : 'The era you are reading, opened up' },
            { all: true, label: 'Whole story', hint: 'Every event at one scale' },
          ] as const
        ).map((o) => (
          <button
            key={o.all ? 'whole' : 'own'}
            type="button"
            onClick={() => {
              showWhole(o.all);
              setBrowse(null);
            }}
            // a click shouldn't take focus: Space after a click plays, as it does everywhere else
            onMouseDown={(e) => e.preventDefault()}
            aria-pressed={o.all === whole}
            title={o.hint}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
