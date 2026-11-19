import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ERAS, formatEventDate, formatYear, type EraId, type RomeEvent } from '../types';
import { makeTimelineScale, rebalanceSegments, TIMELINE_SEGMENTS } from '../lib/timelineScale';
import { snapToEvent } from '../lib/dateParser';
import { useElementSize } from '../lib/useElementSize';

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
const RULER_FONT = '500 9px "Inter Variable", system-ui, sans-serif';
const ERA_MARK_FONT = '600 8px "Inter Variable", system-ui, sans-serif';
const ERA_FONT = '600 8.5px "Inter Variable", system-ui, sans-serif';
// what an era band says when its full name won't fit
const ERA_SHORT: Partial<Record<EraId, string>> = {
  'early-republic': 'Early Rep.',
  'middle-republic': 'Mid. Rep.',
  'late-republic': 'Late Rep.',
  collapse: 'Collapse',
};
const ERA_MARK_GAP = 4; // clear space between the divider and each era mark
const LABEL_GAP = 9;
const MAX_SHIFT = 14;

const GLIDE = 'transform 240ms cubic-bezier(0.2, 0.7, 0.3, 1)';
const MAGNET = 'transform 130ms cubic-bezier(0.2, 0.7, 0.3, 1)';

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

/** the longest form of an era's name that fits its band, or nothing */
function eraLabel(id: EraId, name: string, room: number): string | null {
  // uppercase, tracked 0.07em, and a little air either side
  const fits = (t: string) => textWidth(ERA_FONT, t.toUpperCase()) + t.length * 0.6 + 12 <= room;
  if (fits(name)) return name;
  const short = ERA_SHORT[id];
  return short && fits(short) ? short : null;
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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
    onSelect(i);
  };

  const tickHeight = (weight: number) => (weight === 3 ? 20 : weight === 2 ? 13 : 8);

  // static tick field, all interaction lives on the strip
  const ticksLayer = useMemo(
    () => (
      <g pointerEvents="none">
        {events.map((e, i) => {
          const cx = x(e.year);
          if (cx < PAD - 4 || cx > w - PAD + 4) return null;
          const h = tickHeight(e.weight);
          const isCurrent = i === index;
          const dimmed = visible ? !visible.has(i) : false;
          const tw = isCurrent ? 2.5 : e.weight === 3 ? 2 : 1.2;
          return (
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
        })}
      </g>
    ),
    [events, index, visible, x, w, TICK_BASE]
  );

  if (w === 0) {
    return <div ref={wrapRef} className="w-full" style={{ height: H }} />;
  }

  const hovered = hover != null && hover !== index ? events[hover] : null;
  const glide = animating || dragging ? 'none' : GLIDE;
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
        <g pointerEvents="none" style={{ opacity: animating ? 0 : 1, transition: 'opacity 150ms ease' }}>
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

        {/* playhead */}
        <g pointerEvents="none" style={{ transform: `translateX(${x(current.year)}px)`, transition: glide }}>
          <line x1={0} x2={0} y1={RULER_Y + 4} y2={TICK_BASE} stroke="var(--color-accent)" strokeWidth={1} opacity={0.45} />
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
          {ERAS.map((era, i) => {
            const rawX0 = x(Math.max(era.start, scale.domain[0]));
            const rawX1 = x(Math.min(era.end, scale.domain[1]));
            const x0 = Math.max(PAD - 1, rawX0);
            const x1 = Math.min(w - PAD + 1, rawX1);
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
            const name = `Look closer at the ${era.name}`;
            return (
              <g
                key={era.id}
                // no-ring, not outline-none: the global :focus-visible outline is unlayered and beats
                // a utility, which drew a second ring round the inner one
                className="era-band group no-ring cursor-pointer"
                tabIndex={0}
                role="button"
                // a toggle keeps one name and says its state with aria-pressed; only the tooltip flips
                aria-label={name}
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
                <title>{zoomedHere ? 'Back to the whole timeline' : name}</title>
                <rect
                  x={x0}
                  y={ERA_Y}
                  width={x1 - x0}
                  height={ERA_H}
                  fill={i % 2 === 0 ? 'rgba(217,164,65,0.10)' : 'rgba(217,164,65,0.045)'}
                  stroke="var(--color-line)"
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
                {(() => {
                  const label = eraLabel(era.id, era.name, x1 - x0);
                  return (
                    label && (
                      <text
                        x={(x0 + x1) / 2}
                        y={ERA_Y + 11.5}
                        textAnchor="middle"
                        style={{
                          font: '600 8.5px var(--font-ui)',
                          fill: active ? 'var(--color-ink)' : 'var(--color-ink-dim)',
                          letterSpacing: '0.07em',
                          textTransform: 'uppercase',
                        }}
                      >
                        {label}
                      </text>
                    )
                  );
                })()}
              </g>
            );
          })}
        </g>

        {/* the current year under the playhead, in the era strip's own voice */}
        <g pointerEvents="none" style={{ transform: `translateX(${Math.min(Math.max(x(current.year), PAD + 26), w - PAD - 26)}px)`, transition: glide }}>
          <rect x={-25} y={TICK_BASE - 31} width={50} height={14} rx={7} fill="var(--color-accent)" opacity={0.14} />
          <text x={0} y={TICK_BASE - 21} textAnchor="middle" className="tnum" style={{ font: READOUT_FONT, fill: 'var(--color-accent)' }}>
            {formatYear(current.year)}
          </text>
        </g>
      </svg>

      {/* landmark labels are real buttons, hidden while the window animates */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ opacity: animating ? 0 : 1, transition: 'opacity 150ms ease' }}
      >
        {labels.map((l) => {
          const dimmed = visible ? !visible.has(l.i) : false;
          const isCurrent = l.i === index;
          const isHover = l.i === hover;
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
              aria-label={`${formatYear(events[l.i].year)} — ${l.title}`}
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
            className="glass-strong pointer-events-none fixed z-40 -translate-x-1/2 -translate-y-full rounded-lg px-2.5 py-1.5"
            style={{
              left: wrapRef.current.getBoundingClientRect().left + tipX,
              top: wrapRef.current.getBoundingClientRect().top - 6,
              transition: magnet === 'none' ? 'none' : 'left 130ms cubic-bezier(0.2,0.7,0.3,1)',
            }}
          >
            <div className="tnum text-[10px] leading-tight text-ink-dim">{formatEventDate(hovered)}</div>
            <div className="max-w-[240px] truncate text-[12px] font-medium leading-tight text-ink">{hovered.title}</div>
          </div>,
          document.body
        )}

      {/* zoom state chip */}
      {zoomed && (
        <button
          onClick={() => {
            setZoomedEra(null);
            animateView(FULL);
          }}
          className="absolute right-2 top-1 z-20 rounded-full border border-line bg-panel-2/90 px-2.5 py-0.5 text-[10.5px] text-ink-dim transition-colors hover:border-line-bright hover:text-ink"
          title="Show the whole timeline"
        >
          ⟲ All of it
        </button>
      )}
    </div>
  );
}
