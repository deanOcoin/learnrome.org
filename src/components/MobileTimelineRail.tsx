// touch scrubber: the whole rail is the target, the readout sits above the
// finger, and a tap opens the full timeline sheet for precision.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ERAS, formatYear, type EraId, type RomeEvent } from '../types';
import { makeTimelineScale, rebalanceSegments, TIMELINE_SEGMENTS } from '../lib/timelineScale';
import { snapToEvent } from '../lib/dateParser';
import { useElementSize } from '../lib/useElementSize';
import { useApp } from '../lib/useAppState';
import { DUR, EASE_GLIDE, motionOK, play, useStepCadence } from '../lib/motion';
import { onlyLabel } from './ui';
import { fade, Stops, useGradientIds, usePathView } from './Timeline';
import { useExtentShares } from '../lib/useExtentShares';

// readout above, track in the middle, era control below, so they never collide
const H = 78;
const PAD = 10;
const TRACK_Y = 22;
const TRACK_H = 16;
const MID = TRACK_Y + TRACK_H / 2;
const SCRUB_TOP = TRACK_Y - 16; // 6
const SCRUB_H = 44; // ends at 50
const ERA_TOP = SCRUB_TOP + SCRUB_H + 2; // 52, strictly below the scrub band
const ERA_BTN_H = H - ERA_TOP; // 26, over the 24px minimum for a target
// the chip sits wholly above the track, 3px clear of it; its notch reaches down to the knob
const CHIP_H = 18;
const CHIP_TOP = TRACK_Y - 3 - CHIP_H; // 1
const NOTCH = 6; // the turned square's side: it points about 4px below the chip
const EDGE = 4; // how close the chip may come to the rail's ends
const TRAIL_MIN = 40;
const TRAIL_MS = 500; // as long as its animation in timeline.css
const GLIDE = `transform ${DUR.move}ms ${EASE_GLIDE}`;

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

export default function MobileTimelineRail({ events, index, onSelect, visible, onOpenFull }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const eraRef = useRef<HTMLButtonElement>(null);
  const eraNameRef = useRef<HTMLSpanElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const { w } = useElementSize(wrapRef);
  const [scrubbing, setScrubbing] = useState(false);
  // while a finger is down the knob rides under it, wherever that is, and the event chosen is
  // the nearest one. drawn on the chosen event instead, the knob stood still and then leapt to
  // the next, tens of px at a time where events are sparse. letting go settles it onto the event
  const [dragX, setDragX] = useState<number | null>(null);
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
  const shares = useExtentShares();
  const reach = useMemo(() => {
    if (!shares || shares.length !== events.length || w <= PAD * 2) return null;
    const base = TRACK_Y + TRACK_H;
    const pts = events.map((e, i) => [x(e.year), base - shares[i] * (TRACK_H - 3)] as const);
    const line = pts.map(([px, py], k) => `${k ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join('');
    return { line, area: `${line}L${pts[pts.length - 1][0].toFixed(1)} ${base}L${pts[0][0].toFixed(1)} ${base}Z` };
  }, [shares, events, x, w]);

  const nearestTo = useCallback(
    (clientX: number, rect: DOMRect): number | null => {
      const t = (clientX - rect.left - PAD) / (w - PAD * 2);
      const year = Math.round(scale.toYear(Math.max(0, Math.min(1, t))));
      const pool = visible ? events.filter((_, i) => visible.has(i)) : events;
      if (pool.length === 0) return null;
      return events.indexOf(pool[snapToEvent(pool, year).index]);
    },
    [events, scale, visible, w]
  );

  const current = events[index];
  // a theme filter is otherwise shown only inside the menu. same words as the chip by the
  // play controls on wider screens
  const filterLabel = app.tagFilter === 'all' ? null : onlyLabel(app.tagFilter);

  // the chip's width, measured, so it can come right up to either end of the rail and its notch
  // still find the knob. a resize observer also catches the font arriving
  const [chipW, setChipW] = useState(56);
  const hasWidth = w > 0;
  useLayoutEffect(() => {
    const el = chipRef.current;
    if (!el) return;
    const measure = () => setChipW(el.offsetWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [hasWidth]);
  // the chip glides from one event to the next, never into its first place: the measure above (and
  // another when the font lands) corrects a guess the page has already styled, and with the glide on,
  // that correction slid on first paint. so nothing glides until the reader first moves
  const [openedOn, setOpenedOn] = useState<number | null>(index);
  if (openedOn != null && index !== openedOn) setOpenedOn(null);

  // what a move leaves behind, at a reading pace only (see Timeline.tsx): a trail along the track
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

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = nearestTo(e.clientX, rect);
    if (i == null) return;
    draggingRef.current = true;
    setScrubbing(true);
    setSettle(false);
    setDragX(under(e.clientX, rect));
    pushedRef.current = i !== index;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* enhancement only */
    }
    if (i !== index) onSelect(i);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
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
  };

  // play, where a thumb finds it without the menu: a round button at the rail's left end, level
  // with the track, and the rail gives it the room. while history plays it is the way to stop it.
  // not [data-play]: the path bar's focus waits on the reading here, as it always has on a phone
  const playBtn = (
    <button
      type="button"
      data-play-rail=""
      onClick={() => app.setPlaying((p) => !p)}
      className="btn-accent play-btn ml-2.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent"
      style={{ marginTop: MID - 22 }}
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
  const chipLeft = Math.min(Math.max(cx - chipW / 2, EDGE), w - EDGE - chipW);
  // the notch points at the knob, staying inside the chip's rounded corners
  const notchX = Math.min(Math.max(cx, chipLeft + 8), chipLeft + chipW - 8);
  // home from a scrub is always a glide, however fast the events went by under the finger
  const glide = scrubbing ? 'none' : settle ? GLIDE : fast || openedOn != null ? 'none' : GLIDE;
  const eraName = ERAS.find((e) => e.id === current.era)?.name;

  // the path's stops as beads on the track, any within 3px of the last skipped (the one the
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

  return (
    <div role="region" aria-label="Timeline" className={`flex w-full items-start ${app.playing ? 'is-playing' : ''}`}>
    {playBtn}
    <div ref={wrapRef} className="relative min-w-0 flex-1 select-none">
      {/* readout floats above the rail, a thumb covers anything printed under it. solid, clear of
          the track, with a notch that points down at the knob so the two read as one thing */}
      <div
        ref={chipRef}
        className="tl-chip-box pointer-events-none absolute left-0 z-10 flex items-center whitespace-nowrap rounded-full px-2"
        style={{ top: CHIP_TOP, height: CHIP_H, transform: `translateX(${chipLeft}px)`, transition: glide }}
      >
        <span className="tnum text-[11px] font-semibold leading-none text-accent">{formatYear(current.year)}</span>
      </div>
      <div
        aria-hidden="true"
        className="tl-notch pointer-events-none absolute left-0 z-10"
        style={{
          top: CHIP_TOP + CHIP_H - NOTCH / 2 - 1,
          width: NOTCH,
          height: NOTCH,
          transform: `translateX(${notchX - NOTCH / 2}px) rotate(45deg)`,
          transition: glide,
        }}
      />

      <svg width={w} height={H} className="block touch-none" role="group" aria-label="Timeline scrubber">
        {/* the light, as on the desktop timeline (Timeline.tsx): fills that fade down, an edge lit
            from the middle, a glowing knob */}
        <defs>
          <clipPath id={g.id('track')}>
            <rect x={PAD} y={TRACK_Y} width={Math.max(0, w - PAD * 2)} height={TRACK_H} rx={TRACK_H / 2} />
          </clipPath>
          <linearGradient id={g.id('well')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('space', 55)], [1, fade('panel-3', 35)]]} />
          </linearGradient>
          <linearGradient id={g.id('band')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 15)], [1, fade('accent', 5)]]} />
          </linearGradient>
          <linearGradient id={g.id('band-alt')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 8)], [1, fade('accent', 2)]]} />
          </linearGradient>
          <linearGradient id={g.id('band-on')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 38)], [1, fade('accent', 12)]]} />
          </linearGradient>
          <linearGradient id={g.id('reach')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 30)], [1, fade('accent', 6)]]} />
          </linearGradient>
          <linearGradient id={g.id('edge')}>
            <Stops s={[[0, fade('accent', 15)], [0.5, fade('accent', 100)], [1, fade('accent', 15)]]} />
          </linearGradient>
          <linearGradient id={g.id('tick')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('ink', 100)], [1, fade('ink', 40)]]} />
          </linearGradient>
          <linearGradient id={g.id('stem')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, fade('accent', 100)], [0.6, fade('accent', 85)], [1, fade('accent', 0)]]} />
          </linearGradient>
          <linearGradient id={g.id('knob')} x1="0" y1="0" x2="0" y2="1">
            <Stops s={[[0, 'color-mix(in srgb, var(--color-accent) 72%, var(--color-ink))'], [1, fade('accent', 100)]]} />
          </linearGradient>
          <radialGradient id={g.id('halo')}>
            <Stops s={[[0, fade('accent', 45)], [0.5, fade('accent', 14)], [1, fade('accent', 0)]]} />
          </radialGradient>
          <radialGradient id={g.id('bead')} cx="0.38" cy="0.32" r="0.75">
            <Stops s={[[0, 'color-mix(in srgb, var(--color-accent) 55%, var(--color-ink))'], [1, fade('accent', 100)]]} />
          </radialGradient>
          <linearGradient id={g.id('trail-right')}>
            <Stops s={[[0, fade('accent', 0)], [1, fade('accent', 100)]]} />
          </linearGradient>
          <linearGradient id={g.id('trail-left')}>
            <Stops s={[[0, fade('accent', 100)], [1, fade('accent', 0)]]} />
          </linearGradient>
        </defs>

        {/* era bands as the track: tiles a pixel apart in a rounded well, the current era's brighter
            with its top edge lit */}
        <g clipPath={g.url('track')}>
          <rect x={PAD} y={TRACK_Y} width={Math.max(0, w - PAD * 2)} height={TRACK_H} fill={g.url('well')} />
          {ERAS.map((era, i) => {
            const x0 = Math.max(PAD, x(Math.max(era.start, scale.domain[0])));
            const x1 = Math.min(w - PAD, x(Math.min(era.end, scale.domain[1])));
            if (x1 - x0 <= 0) return null;
            const active = era.id === current.era;
            return (
              <g key={era.id}>
                <rect
                  x={x0 + 0.5}
                  y={TRACK_Y}
                  width={Math.max(0, x1 - x0 - 1)}
                  height={TRACK_H}
                  rx={Math.min(2.5, Math.max(0, (x1 - x0 - 1) / 2))}
                  fill={g.url(active ? 'band-on' : i % 2 === 0 ? 'band' : 'band-alt')}
                />
                {active && <rect x={x0 + 0.5} y={TRACK_Y} width={Math.max(0, x1 - x0 - 1)} height={1.25} fill={g.url('edge')} />}
              </g>
            );
          })}
          {/* Rome's reach along the well, as on the desktop's timeline: how much of the map it held at each event */}
          {reach && (
            <g pointerEvents="none" aria-hidden="true">
              <path d={reach.area} fill={g.url('reach')} />
              <path d={reach.line} fill="none" stroke={fade('accent', 60)} strokeWidth={1} strokeLinejoin="round" />
            </g>
          )}
        </g>

        {/* weight-3 events only, anything more is noise at this size. while a path runs the ones off
            it dim, and the stops' own ticks give way to their marks (a tick through a ring reads as
            a glyph, not a stop); they come back as the marks fade */}
        <g style={{ opacity: pathOn ? 0.35 : 1, transition: 'opacity 200ms ease' }}>
          {events.map((e, i) =>
            e.weight === 3 && !(stops && stops.has(i)) ? (
              <rect
                key={e.id}
                x={x(e.year) - 0.75}
                y={TRACK_Y + 3}
                width={1.5}
                height={TRACK_H - 6}
                rx={0.75}
                fill={g.url('tick')}
                opacity={visible && !visible.has(i) ? 0.1 : 0.55}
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
                  y={TRACK_Y + 3}
                  width={1.5}
                  height={TRACK_H - 6}
                  rx={0.75}
                  fill={g.url('tick')}
                  opacity={visible && !visible.has(i) ? 0.1 : 0.55}
                />
              ) : null
            )}
          </g>
        )}

        {/* the path's stops: filled up to where the reader is, hollow ahead */}
        {path && (
          <g
            ref={marksRef}
            pointerEvents="none"
            aria-hidden="true"
            style={{ opacity: path.leaving ? 0 : path.on ? 1 : 0.4, transition: 'opacity 200ms ease' }}
          >
            {marks.map((m) => (
              <g key={m.i} data-mark="">
                <circle cx={m.x} cy={MID} r={2.5} fill="var(--color-panel)" stroke={fade('accent', 80)} strokeWidth={1} />
                <circle
                  cx={m.x}
                  cy={MID}
                  r={3}
                  fill={g.url('bead')}
                  style={{ opacity: m.k <= path.at ? 1 : 0, transition: fast ? 'none' : 'opacity 200ms ease' }}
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
                y={MID - 0.75}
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

        {/* where the reader was reading, while they look elsewhere: a ring on the track, under the
            knob. scrubbing back onto it is the way back (see Timeline.tsx) */}
        {app.away && events[app.place] && (
          <circle
            cx={x(events[app.place].year)}
            cy={MID}
            r={5}
            fill="var(--color-panel)"
            stroke={fade('accent', 90)}
            strokeWidth={1.5}
            pointerEvents="none"
            aria-hidden="true"
          />
        )}

        {/* playhead, a wide obvious thumb rather than a hairline. its stem starts at the track,
            where the chip's notch meets it */}
        <g className="tl-knob" style={{ transform: `translateX(${cx}px)`, transition: glide }}>
          <circle cx={0} cy={MID} r={scrubbing ? 17 : 14} fill={g.url('halo')} />
          <rect x={-1} y={TRACK_Y} width={2} height={TRACK_H + 4} rx={1} fill={g.url('stem')} />
          <circle cx={0} cy={MID} r={scrubbing ? 9 : 7} fill={g.url('knob')} />
          <circle cx={0} cy={MID} r={scrubbing ? 4 : 3} fill="var(--color-panel)" />
        </g>
      </svg>

      {/* hit surface is much taller than the track but must stop above the era
          control, or the button swallows taps meant for the scrubber */}
      <div
        // its focus ring is drawn round the track (the span inside): round its own box it was two
        // gold lines the width of the screen, the sheet clipping its ends
        className="tl-rail-slider no-ring absolute inset-x-0 touch-none"
        style={{ top: SCRUB_TOP, height: SCRUB_H }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={end}
        onPointerCancel={end}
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
        <span aria-hidden="true" className="tl-rail-ring" style={{ left: PAD, right: PAD, top: TRACK_Y - SCRUB_TOP, height: TRACK_H }} />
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
            className="surface-accent flex h-full min-w-0 items-center gap-1 rounded-full border pl-2.5 pr-2 text-[10.5px] font-medium leading-none text-ink"
          >
            <span className="truncate">{filterLabel}</span>
            <span aria-hidden="true" className="text-[12px] text-ink-dim">×</span>
          </button>
        )}
      </div>
    </div>
    </div>
  );
}
