// touch scrubber: the whole rail is the target, the year sits above the knob, a bubble over the
// thumb names the year and the event under it while it drags, and the era's name below opens the
// full list for precision.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ERAS, formatEventDate, formatYear, type EraId, type RomeEvent } from '../types';
import { makeTimelineScale, rebalanceSegments, TIMELINE_SEGMENTS, yearMarks } from '../lib/timelineScale';
import { snapToEvent } from '../lib/dateParser';
import { useElementSize } from '../lib/useElementSize';
import { useApp } from '../lib/useAppState';
import { DUR, EASE_GLIDE, motionOK, play, useStepCadence } from '../lib/motion';
import { onlyLabel } from './ui';
import { fade, Stops, useGradientIds, usePathView } from './Timeline';
import { reachPath, useExtentShares } from '../lib/useExtentShares';

// the year above, the events on their line in the middle, the era's name below, so they never
// collide. no box round the line: the sheet's own dark is its ground
const H = 78;
const PAD = 10;
const READ_Y = 16; // the year's baseline
const BASE = 38; // the events' line
const TICK_H = 10;
const ERA_ROW = BASE + 4; // the eras' thin bands under the line
const ERA_ROW_H = 3;
const HILL = 14; // Rome's reach at its widest, over the line
const SCRUB_TOP = 0;
const SCRUB_H = 44;
const ERA_TOP = SCRUB_TOP + SCRUB_H + 8; // 52: the era's button reaches up over these 8 (timeline.css)
const ERA_BTN_H = H - ERA_TOP; // 26 as drawn, 34 to a finger and more over a home indicator
const TRAIL_MIN = 40;
const TRAIL_MS = 500; // as long as its animation in timeline.css
const GLIDE = `transform ${DUR.move}ms ${EASE_GLIDE}`;
// the bubble over the thumb is at most this wide (tl-bubble), and keeps this far from the screen's edges
const BUBBLE_W = 248;
const BUBBLE_EDGE = 8;
// a finger's travel before a press becomes a scrub (sideways) or the sheet's (up or down)
const SCRUB_LOCK = 6;
// the round years along the top of the rail, in the gold year's row: centuries at the finest, the
// air between two, and what a label is wide at 12px (the rail draws before Inter may have come, so
// it is reckoned rather than measured: Inter's figures and capitals run close to 7px there)
const YEAR_FONT = '500 12px "Inter Variable", system-ui, sans-serif';
const YEAR_AIR = 16;
const yearW = (t: string) => t.length * 7;

interface Props {
  events: RomeEvent[];
  index: number;
  onSelect: (index: number, replace?: boolean) => void;
  visible?: Set<number>;
  onOpenFull: () => void;
}

/** play's triangle, or pause's two bars while history plays: the dock's button and the rail's draw the same */
export function PlayGlyph({ playing }: { playing: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      {playing ? (
        <>
          <rect x="2" y="1.5" width="2.6" height="9" rx=".8" fill="currentColor" />
          <rect x="7.4" y="1.5" width="2.6" height="9" rx=".8" fill="currentColor" />
        </>
      ) : (
        <path d="M3 1.6v8.8L10.2 6Z" fill="currentColor" />
      )}
    </svg>
  );
}

/** where the bubble stands: the rail's place on the page and the screen's width, read in the
 * pointer's handler so a render never measures */
interface Aim {
  left: number;
  top: number;
  vw: number;
}

export default function MobileTimelineRail({ events, index, onSelect, visible, onOpenFull }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const eraRef = useRef<HTMLButtonElement>(null);
  const eraNameRef = useRef<HTMLSpanElement>(null);
  const { w } = useElementSize(wrapRef);
  const [scrubbing, setScrubbing] = useState(false);
  // while a finger is down the knob rides under it, wherever that is, and the event chosen is
  // the nearest one. drawn on the chosen event instead, the knob stood still and then leapt to
  // the next, tens of px at a time where events are sparse. letting go settles it onto the event
  const [dragX, setDragX] = useState<number | null>(null);
  const [aim, setAim] = useState<Aim | null>(null);
  const [settle, setSettle] = useState(false);
  const draggingRef = useRef(false);
  // whether this scrub has made its one history entry yet (see Timeline.tsx)
  const pushedRef = useRef(false);
  const app = useApp();
  const fast = useStepCadence(index) === 'fast';
  const path = usePathView();
  const pathOn = !!path && !path.leaving;
  const g = useGradientIds('rail');

  const scale = useMemo(
    () => makeTimelineScale(rebalanceSegments(TIMELINE_SEGMENTS, events.map((e) => e.year))),
    [events]
  );

  const x = useCallback((year: number) => PAD + scale.toT(year) * (w - PAD * 2), [scale, w]);
  const yearAt = useCallback((px: number) => Math.round(scale.toYear(Math.max(0, Math.min(1, (px - PAD) / (w - PAD * 2))))), [scale, w]);
  const rulerYears = useMemo(
    () =>
      w <= PAD * 2
        ? []
        : yearMarks({ from: scale.domain[0], to: scale.domain[1], finest: 100, even: false, x, width: (y) => yearW(formatYear(y)), lo: PAD, hi: w - PAD, air: YEAR_AIR }).map(
            (m) => ({ ...m, text: formatYear(m.year), half: yearW(formatYear(m.year)) / 2 })
          ),
    [scale, x, w]
  );
  const shares = useExtentShares();
  const reach = useMemo(() => {
    if (!shares || shares.length !== events.length || w <= PAD * 2) return null;
    return reachPath(
      events.map((e) => x(e.year)),
      shares,
      { lo: PAD, hi: w - PAD, base: BASE, height: HILL }
    );
  }, [shares, events, x, w]);

  const nearestTo = useCallback(
    (clientX: number, rect: DOMRect): number | null => {
      const year = yearAt(clientX - rect.left);
      const pool = visible ? events.filter((_, i) => visible.has(i)) : events;
      if (pool.length === 0) return null;
      return events.indexOf(pool[snapToEvent(pool, year).index]);
    },
    [events, visible, yearAt]
  );

  const current = events[index];
  // a theme filter is otherwise shown only inside the menu. same words as the chip by the
  // play controls on wider screens
  const filterLabel = app.tagFilter === 'all' ? null : onlyLabel(app.tagFilter);

  // the year glides from one event to the next, never into its first place: nothing glides until
  // the reader first moves
  const [openedOn, setOpenedOn] = useState<number | null>(index);
  if (openedOn != null && index !== openedOn) setOpenedOn(null);

  // what a move leaves behind, at a reading pace only (see Timeline.tsx): a trail along the line
  // on a long jump, and the era's name coming in when it changes
  const scrubbed = app.arrival.by === 'scrub';
  const [trail, setTrail] = useState<{ from: number; to: number; key: number } | null>(null);
  const seen = useRef<{ year: number; era: EraId; at: number } | null>(null);
  useLayoutEffect(() => {
    const e = events[index];
    const was = seen.current;
    const now = performance.now();
    seen.current = { year: e.year, era: e.era, at: now };
    if (!was) return;
    const calm = now - was.at >= 350 && motionOK();
    setTrail(calm && !scrubbed && w > 0 && Math.abs(x(e.year) - x(was.year)) > TRAIL_MIN ? { from: was.year, to: e.year, key: index } : null);
    if (calm && e.era !== was.era)
      play(eraNameRef.current, [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], DUR.move, EASE_GLIDE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);
  // over by its time too, should the rail lose its width before the animation ends (see Timeline.tsx)
  useEffect(() => {
    if (!trail) return;
    const t = window.setTimeout(() => setTrail((v) => (v?.key === trail.key ? null : v)), TRAIL_MS);
    return () => window.clearTimeout(t);
  }, [trail]);

  // a path's marks come in left to right when it starts (see Timeline.tsx)
  const marksRef = useRef<SVGGElement>(null);
  const startedId = pathOn ? path.id : null;
  const mountedPath = useRef(false);
  useLayoutEffect(() => {
    const first = !mountedPath.current;
    mountedPath.current = true;
    const g = marksRef.current;
    if (first || !startedId || !g) return;
    const marks = g.querySelectorAll('[data-mark]');
    const gap = Math.min(16, (450 - DUR.quick) / Math.max(1, marks.length - 1));
    marks.forEach((m, k) =>
      play(m, [{ opacity: 0, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], DUR.quick, EASE_GLIDE, k * gap)
    );
  }, [startedId]);

  // over once the knob has glided home
  useEffect(() => {
    if (!settle) return;
    const t = window.setTimeout(() => setSettle(false), DUR.move + 60);
    return () => window.clearTimeout(t);
  }, [settle]);
  const under = (clientX: number, rect: DOMRect) => Math.min(Math.max(clientX - rect.left, PAD), w - PAD);

  const begin = (el: HTMLDivElement, pointerId: number, clientX: number) => {
    const rect = el.getBoundingClientRect();
    const i = nearestTo(clientX, rect);
    if (i == null) return;
    draggingRef.current = true;
    setScrubbing(true);
    setSettle(false);
    setDragX(under(clientX, rect));
    setAim({ left: rect.left, top: rect.top - SCRUB_TOP, vw: window.innerWidth });
    pushedRef.current = i !== index;
    try {
      el.setPointerCapture(pointerId);
    } catch {
      /* enhancement only */
    }
    if (i !== index) onSelect(i);
  };
  // a finger's press is only a press until it moves: sideways it becomes a scrub, mostly up or down
  // it is the sheet's (a lift from the foot of the sheet used to jump the reading a century and
  // more), and lifted where it landed it is a tap, which goes to the event there as it always has.
  // a mouse scrubs from its press
  const pending = useRef<{ id: number; x: number; y: number } | null>(null);
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') {
      begin(e.currentTarget, e.pointerId, e.clientX);
      return;
    }
    pending.current = e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
  };
  // the sheet hears the swipe as a drag from its grip, from where the finger came down, and
  // follows the finger from there on as it would from the grip itself
  const handToSheet = (el: HTMLElement, id: number, from: { x: number; y: number }) => {
    const grip = el.closest('.reader-sheet')?.querySelector('.sheet-grip');
    grip?.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', isPrimary: true, clientX: from.x, clientY: from.y, button: 0, buttons: 1 })
    );
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pending.current;
    if (p && p.id === e.pointerId) {
      const dx = Math.abs(e.clientX - p.x);
      const dy = Math.abs(e.clientY - p.y);
      if (dx > SCRUB_LOCK && dx > dy) {
        pending.current = null;
        begin(e.currentTarget, e.pointerId, e.clientX);
      } else if (dy > SCRUB_LOCK) {
        pending.current = null;
        handToSheet(e.currentTarget, e.pointerId, p);
      }
      return;
    }
    if (!draggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setDragX(under(e.clientX, rect));
    const i = nearestTo(e.clientX, rect);
    // one scrub is one step back in the browser's history, not one per event it passed
    if (i != null && i !== index) {
      onSelect(i, pushedRef.current);
      pushedRef.current = true;
    }
  };
  const end = () => {
    if (draggingRef.current) setSettle(true);
    draggingRef.current = false;
    setScrubbing(false);
    setDragX(null);
    setAim(null);
  };
  // a finger lifted where it landed: a tap, to the event nearest it
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pending.current;
    pending.current = null;
    if (p && p.id === e.pointerId) {
      const i = nearestTo(p.x, e.currentTarget.getBoundingClientRect());
      if (i != null && i !== index) onSelect(i);
      return;
    }
    end();
  };
  const onCancel = () => {
    pending.current = null;
    end();
  };

  // play, where a thumb finds it without the menu: a round button at the rail's left end, level
  // with the line, and the rail gives it the room. an ivory ring that turns gold while history
  // plays, when it is the way to stop it. not [data-play]: the path bar's focus waits on the
  // reading here, as it always has on a phone
  const playBtn = (
    <button
      type="button"
      data-play-rail=""
      onClick={() => app.setPlaying((p) => !p)}
      className="tl-rail-play play-btn ml-2.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
      style={{ marginTop: BASE - 22 }}
      aria-label={app.playing ? 'Pause' : 'Play through history'}
    >
      <PlayGlyph playing={app.playing} />
    </button>
  );

  if (w === 0)
    return (
      <div className={`flex w-full items-start ${app.playing ? 'is-playing' : ''}`}>
        {playBtn}
        <div ref={wrapRef} className="min-w-0 flex-1" style={{ height: H }} />
      </div>
    );

  const cx = dragX ?? x(current.year);
  const yearText = formatYear(current.year);
  // the round years along the top, in the gold year's row: any the gold year would meet gives way
  // to it, and while a finger scrubs, when the bubble says the year instead, all of them show
  const goldHalf = Math.ceil(yearText.length * 3.9) + 4;
  // home from a scrub is always a glide, however fast the events went by under the finger
  const glide = scrubbing ? 'none' : settle ? GLIDE : fast || openedOn != null ? 'none' : GLIDE;
  const eraName = ERAS.find((e) => e.id === current.era)?.name;
  // the year over the knob keeps inside the rail: no year is wider than '1000 BCE', so a fixed
  // half-width is near enough and needs no measuring
  const readX = Math.min(Math.max(cx, PAD + 32), w - PAD - 32);

  // the path's stops as beads on the line, any within 3px of the last skipped (the one the
  // reader stands on always draws)
  const stops = path ? new Set(path.stops) : null;
  const marks: { i: number; k: number; x: number }[] = [];
  if (path) {
    let last = -Infinity;
    path.stops.forEach((i, k) => {
      const mx = x(events[i].year);
      if (mx - last < 3 && k !== path.at) return;
      marks.push({ i, k, x: mx });
      last = mx;
    });
  }

  // the bubble over the thumb while it drags: the year under it and the event the scrub stands on
  const bubble = scrubbing && aim && dragX != null;
  const underYear = bubble ? formatYear(yearAt(dragX)) : '';
  const bubbleDate = bubble ? formatEventDate(current) : '';
  const bubbleX = aim ? Math.min(Math.max(aim.left + (dragX ?? 0), BUBBLE_EDGE + BUBBLE_W / 2), aim.vw - BUBBLE_EDGE - BUBBLE_W / 2) : 0;

  return (
    <div role="region" aria-label="Timeline" className={`flex w-full items-start ${app.playing ? 'is-playing' : ''}`}>
    {playBtn}
    <div ref={wrapRef} className="relative min-w-0 flex-1 select-none">
      <svg width={w} height={H} className="block touch-none" role="group" aria-label="Timeline scrubber">
        <defs>
          <linearGradient id={g.id('line')}>
            <Stops s={[[0, fade('ink', 0)], [0.04, fade('ink', 24)], [0.96, fade('ink', 24)], [1, fade('ink', 0)]]} />
          </linearGradient>
          <linearGradient id={g.id('reach')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 26)], [1, fade('accent', 6)]]} />
          </linearGradient>
          <linearGradient id={g.id('tick')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('ink', 100)], [1, fade('ink', 40)]]} />
          </linearGradient>
          <linearGradient id={g.id('stem')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 25)], [1, fade('accent', 95)]]} />
          </linearGradient>
          <linearGradient id={g.id('trail-right')}>
            <Stops s={[[0, fade('accent', 0)], [1, fade('accent', 100)]]} />
          </linearGradient>
          <linearGradient id={g.id('trail-left')}>
            <Stops s={[[0, fade('accent', 100)], [1, fade('accent', 0)]]} />
          </linearGradient>
        </defs>

        {/* Rome's reach behind the events, in its own faint gold: how much of the map it held at
            each event, as the desktop's timeline draws it */}
        {reach && (
          <g pointerEvents="none" aria-hidden="true">
            <path d={reach.area} fill={g.url('reach')} />
            <path d={reach.line} fill="none" stroke={fade('accent', 60)} strokeWidth={1} strokeLinejoin="round" />
          </g>
        )}

        {/* round years along the top in limestone, each giving way to the gold year when they
            would meet (readX is where that stands) */}
        <g pointerEvents="none" aria-hidden="true">
          {rulerYears.map((m) => (
            <text
              key={m.year}
              x={m.x}
              y={READ_Y}
              textAnchor="middle"
              className="tnum tl-rail-year"
              style={{
                font: YEAR_FONT,
                fill: 'var(--color-ink-dim)',
                opacity: !bubble && Math.abs(m.x - readX) < goldHalf + m.half + 6 ? 0 : 0.85,
              }}
            >
              {m.text}
            </text>
          ))}
        </g>

        {/* the line the events stand on, fading at both ends */}
        <rect x={PAD} y={BASE - 0.5} width={Math.max(0, w - PAD * 2)} height={1} fill={g.url('line')} />

        {/* the eras under the line: thin ivory bands two pixels apart, the one being read brighter */}
        <g aria-hidden="true">
          {ERAS.map((era, i) => {
            const x0 = Math.max(PAD, x(Math.max(era.start, scale.domain[0])));
            const x1 = Math.min(w - PAD, x(Math.min(era.end, scale.domain[1])));
            if (x1 - x0 <= 2) return null;
            const active = era.id === current.era;
            return (
              <rect
                key={era.id}
                x={x0 + 1}
                y={ERA_ROW}
                width={x1 - x0 - 2}
                height={ERA_ROW_H}
                rx={1.5}
                fill={fade('ink', active ? 42 : i % 2 === 0 ? 14 : 9)}
              />
            );
          })}
        </g>

        {/* weight-3 events only, anything more is noise at this size: ivory ticks on the line. while
            a path runs the ones off it dim, and the stops' own ticks give way to their marks (a
            tick through a ring reads as a glyph, not a stop); they come back as the marks fade */}
        <g style={{ opacity: pathOn ? 0.35 : 1, transition: 'opacity 200ms ease' }}>
          {events.map((e, i) =>
            e.weight === 3 && !(stops && stops.has(i)) ? (
              <rect
                key={e.id}
                x={x(e.year) - 0.75}
                y={BASE - TICK_H}
                width={1.5}
                height={TICK_H}
                rx={0.75}
                fill={g.url('tick')}
                opacity={visible && !visible.has(i) ? 0.1 : 0.6}
              />
            ) : null
          )}
        </g>
        {stops && !pathOn && (
          <g>
            {events.map((e, i) =>
              e.weight === 3 && stops.has(i) ? (
                <rect
                  key={e.id}
                  x={x(e.year) - 0.75}
                  y={BASE - TICK_H}
                  width={1.5}
                  height={TICK_H}
                  rx={0.75}
                  fill={g.url('tick')}
                  opacity={visible && !visible.has(i) ? 0.1 : 0.6}
                />
              ) : null
            )}
          </g>
        )}

        {/* the path's stops: filled up to where the reader is, hollow ahead. ivory: gold is the knob's */}
        {path && (
          <g
            ref={marksRef}
            pointerEvents="none"
            aria-hidden="true"
            style={{ opacity: path.leaving ? 0 : path.on ? 1 : 0.4, transition: 'opacity 200ms ease' }}
          >
            {marks.map((m) => (
              <g key={m.i} data-mark="">
                <circle cx={m.x} cy={BASE} r={2.75} fill="var(--color-panel)" stroke={fade('ink', 65)} strokeWidth={1} />
                <circle
                  cx={m.x}
                  cy={BASE}
                  r={2.25}
                  fill="var(--color-ink)"
                  style={{ opacity: m.k <= path.at ? 0.9 : 0, transition: fast ? 'none' : 'opacity 200ms ease' }}
                />
              </g>
            ))}
          </g>
        )}

        {/* a long jump leaves a trail that shrinks into the knob's new place */}
        {trail &&
          (() => {
            const a = x(trail.from);
            const b = x(trail.to);
            const lo = Math.min(a, b);
            const hi = Math.max(a, b);
            if (hi - lo < 1) return null;
            return (
              <rect
                key={`trail-${trail.key}`}
                className={`tl-trail ${b > a ? 'tl-trail-right' : 'tl-trail-left'}`}
                x={lo}
                y={BASE - 0.75}
                width={hi - lo}
                height={1.5}
                rx={0.75}
                // brightest at the knob's end, fading back to where it was
                fill={g.url(b > a ? 'trail-right' : 'trail-left')}
                pointerEvents="none"
                aria-hidden="true"
                onAnimationEnd={() => setTrail((t) => (t?.key === trail.key ? null : t))}
              />
            );
          })()}

        {/* where the reader was reading, while they look elsewhere: an ivory ring on the line, under
            the knob. scrubbing back onto it is the way back (see Timeline.tsx) */}
        {app.away && events[app.place] && (
          <circle
            cx={x(events[app.place].year)}
            cy={BASE}
            r={4.5}
            fill="var(--color-panel)"
            stroke={fade('ink', 80)}
            strokeWidth={1.4}
            pointerEvents="none"
            aria-hidden="true"
          />
        )}

        {/* the playhead, the one gold thing on the rail: a stem from under the year to a knob on the
            line, a size up under a finger */}
        <g className="tl-knob" pointerEvents="none" style={{ transform: `translateX(${cx}px)`, transition: glide }}>
          <rect x={-0.75} y={READ_Y + 5} width={1.5} height={BASE - READ_Y - 5} rx={0.75} fill={g.url('stem')} />
          <circle cx={0} cy={BASE} r={scrubbing ? 8 : 6} fill="var(--color-accent)" stroke="var(--color-panel)" strokeWidth={1.5} />
        </g>

        {/* the year over the knob, in gold on a halo of the sheet's dark rather than in a box. the
            bubble over the thumb says it while a finger drags */}
        <g pointerEvents="none" style={{ transform: `translateX(${readX}px)`, transition: glide, opacity: bubble ? 0 : 1 }}>
          <text x={0} y={READ_Y} textAnchor="middle" className="tnum tl-halo" style={{ font: '600 13px "Inter Variable", system-ui, sans-serif', fill: 'var(--color-accent)' }}>
            {yearText}
          </text>
        </g>
      </svg>

      {/* hit surface is much taller than the line but must stop above the era
          control, or the button swallows taps meant for the scrubber */}
      <div
        // its focus ring is drawn round the line (the span inside): round its own box it was two
        // lines the width of the screen, the sheet clipping its ends
        className="tl-rail-slider no-ring absolute inset-x-0 touch-none"
        style={{ top: SCRUB_TOP, height: SCRUB_H }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onLostPointerCapture={end}
        role="slider"
        tabIndex={0}
        aria-label="Scrub through history"
        aria-valuemin={0}
        aria-valuemax={events.length - 1}
        aria-valuenow={index}
        aria-valuetext={`${formatYear(current.year)}, ${current.title}`}
        // no key handler of its own: the window's arrows already step one event, past the
        // filter and along a tour. a second handler here moved two events per press
      >
        <span aria-hidden="true" className="tl-rail-ring" style={{ left: PAD - 4, right: PAD - 4, top: BASE - SCRUB_TOP - 14, height: 24 }} />
      </div>

      <div className="absolute inset-x-2 flex justify-center gap-1.5" style={{ top: ERA_TOP, height: ERA_BTN_H }}>
        {/* era name doubles as the affordance for the precise view */}
        <button
          ref={eraRef}
          type="button"
          onClick={onOpenFull}
          aria-label={`${eraName}. Every event, in order`}
          className="tl-era-btn flex h-full shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[12px] font-medium leading-none text-ink-dim"
        >
          <span ref={eraNameRef}>{eraName}</span>
          <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" className="shrink-0 opacity-60">
            <path d="M1.6 2.9 4 5.3l2.4-2.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {filterLabel && (
          <button
            type="button"
            // the chip goes away once cleared, so hand focus to the control beside it rather than the page
            onClick={() => {
              eraRef.current?.focus();
              app.setTagFilter('all');
            }}
            aria-label={`${filterLabel}. Show every event again`}
            className="surface-accent flex h-full min-w-0 items-center gap-1 rounded-full border pl-2.5 pr-2 text-[12px] font-medium leading-none text-ink"
          >
            <span className="truncate">{filterLabel}</span>
            <span aria-hidden="true" className="text-[12px] text-ink-dim">×</span>
          </button>
        )}
      </div>

      {/* the bubble over the thumb. the sheet clips whatever pokes out of it, so it is drawn at the
          page's top level, like the desktop's preview. the year under the thumb in gold (the knob
          stands there), the event the scrub has chosen under it, and its date when that differs */}
      {bubble &&
        aim &&
        createPortal(
          <div
            className="tl-bubble pointer-events-none fixed left-0 top-0 z-50 -translate-x-1/2 -translate-y-full px-3 py-2"
            style={{ transform: `translate(${bubbleX}px, ${aim.top - 10}px)`, maxWidth: BUBBLE_W }}
            aria-hidden="true"
          >
            <div className="tnum text-[15px] font-semibold leading-tight text-accent">{underYear}</div>
            <div className="mt-0.5 line-clamp-2 text-[13px] font-medium leading-snug text-ink">{current.title}</div>
            {bubbleDate !== underYear && <div className="tnum mt-0.5 text-[12px] font-medium leading-tight text-ink-dim">{bubbleDate}</div>}
          </div>,
          document.body
        )}
    </div>
    </div>
  );
}
