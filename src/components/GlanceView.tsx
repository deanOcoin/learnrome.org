// the same globe at 264 BCE, 117 CE and 400 CE side by side, each with a stacked
// bar of Roman control so the three moments compare numerically too. small orthographic
// plates rather than WebGL: three live globes on one sheet would be all cost and no gain.
// under them, how much of the map Rome held at every event, as a share of the most it held

import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { geoArea, geoGraticule10, geoOrthographic, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import type { FeatureCollection, MultiPolygon } from 'geojson';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import land110 from 'world-atlas/land-110m.json';
import regionsRaw from '../data/regions.json';
import { EVENTS, eventIndexById } from '../data/events';
import { eventAt, extentSeries, yearToX, type ExtentPoint } from '../lib/extent';
import { buildControlTimeline } from '../lib/resolveControl';
import { statusFill } from '../lib/statusStyle';
import { useApp } from '../lib/useAppState';
import { useExit } from '../lib/useExit';
import { formatEventRange, formatSpan, formatYear, type ControlStatus, type RegionId } from '../types';
import { ArrowGlyph, Veil, SheetHeader } from './ui';

const regions = regionsRaw as unknown as FeatureCollection<MultiPolygon> & {
  features: { id: RegionId }[];
};

const W = 280;
const H = 210;

const topo = land110 as unknown as Topology;
const LAND = feature(topo, topo.objects.land) as unknown as GeoPermissibleObjects;
const GRATICULE = geoGraticule10();

const FRAME: GeoPermissibleObjects = {
  type: 'Polygon',
  coordinates: [
    [
      [-10, 23.5],
      [-10, 52.5],
      [42, 52.5],
      [42, 23.5],
      [-10, 23.5],
    ],
  ],
};

// anchored to events, not bare years: "last event at or before 117 CE" would be
// Hadrian's withdrawal, showing the east already given back under "maximum extent"
const MOMENTS: { anchor: string; caption: string; note: string }[] = [
  {
    anchor: 'first-punic-264bce',
    caption: '264 BCE',
    note: 'Rome has just finished uniting Italy, and the First Punic War is about to start. It holds no province anywhere: everything beyond the peninsula belongs to someone else.',
  },
  {
    anchor: 'trajan-parthia-114ce',
    caption: '117 CE',
    note: 'The empire at its largest, under Trajan. The dotted land at the eastern edge, with Armenia and Mesopotamia beyond it, off the map, is what Hadrian hands back within a year of this moment.',
  },
  {
    anchor: 'stilicho-395ce',
    caption: '400 CE',
    note: 'Divided, Christian, and six years from the Rhine crossing. The outline still looks imperial, but the western tax base underneath it is already giving way.',
  },
];

// order matters, most firmly Roman first
const RAMP: { status: ControlStatus; label: string }[] = [
  { status: 'core', label: 'core' },
  { status: 'provincial', label: 'province' },
  { status: 'client', label: 'client' },
  { status: 'contested', label: 'contested' },
  { status: 'transient', label: 'held, briefly' },
  { status: 'breakaway', label: 'breakaway' },
];

function MiniMap({ control, id }: { control: Record<RegionId, ControlStatus>; id: string }) {
  const { paths, sphere, land, grat } = useMemo(() => {
    // looking down on the eastern Mediterranean from far enough up that the curve shows
    const projection = geoOrthographic().rotate([-17, -36]).clipAngle(90).precision(0.3);
    projection.fitExtent(
      [
        [-34, -18],
        [W + 34, H + 30],
      ],
      FRAME
    );
    const path = geoPath(projection);
    return {
      paths: regions.features.map((f) => ({ id: f.id as RegionId, d: path(f as GeoPermissibleObjects) ?? '' })),
      sphere: path({ type: 'Sphere' }) ?? '',
      land: path(LAND) ?? '',
      grat: path(GRATICULE) ?? '',
    };
  }, []);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full bg-space" role="img" aria-label="Globe showing Roman control">
      <defs>
        <radialGradient id={`sea-${id}`} cx="45%" cy="35%" r="75%">
          <stop offset="0%" stopColor="var(--color-panel-3)" />
          <stop offset="100%" stopColor="var(--color-sea)" />
        </radialGradient>
        <pattern id={`mini-breakaway-${id}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="5" height="5" fill="var(--color-status-provincial)" />
          <line x1="0" y1="0" x2="0" y2="5" stroke="var(--color-sea)" strokeWidth="2" />
        </pattern>
        <pattern id={`mini-transient-${id}`} width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="var(--color-status-provincial)" />
          <circle cx="2.5" cy="2.5" r="1" fill="var(--color-sea)" opacity="0.75" />
        </pattern>
      </defs>
      <path d={sphere} fill={`url(#sea-${id})`} />
      <path d={grat} fill="none" stroke="var(--color-line)" strokeWidth={0.4} opacity={0.6} />
      <path d={land} fill="var(--color-land)" />
      {paths.map(({ id: rid, d }) => {
        const s = control[rid] ?? 'unshown';
        if (s === 'unshown' || s === 'lost') return null;
        // a rival at half its strength, as the globe lays it over the ground; Rome's golds as they are
        let fill = s.startsWith('rival-') ? `color-mix(in srgb, var(--color-${s}) 50%, var(--color-land))` : statusFill(s);
        if (s === 'breakaway') fill = `url(#mini-breakaway-${id})`;
        if (s === 'transient') fill = `url(#mini-transient-${id})`;
        return <path key={rid} d={d} fill={fill} stroke="var(--color-space)" strokeOpacity={0.55} strokeWidth={0.4} />;
      })}
      <path d={sphere} fill="none" stroke="var(--color-line-bright)" strokeWidth={0.8} />
    </svg>
  );
}

// the bar's colours, plain. statusFill() is for svg: its patterns are url(#...) references, which
// an html background reads as an image at the page's own address, fetches, and paints nothing with
const BAR_FILL: Partial<Record<ControlStatus, string>> = {
  core: 'var(--color-status-core)',
  provincial: 'var(--color-status-provincial)',
  client: 'var(--color-status-client)',
  contested: 'var(--color-status-contested)',
  breakaway: 'var(--color-status-provincial)',
};

// stacked bar of Roman control at one moment, in the map's own palette
function CompositionBar({ counts, held }: { counts: Record<string, number>; held: number }) {
  return (
    <div>
      <div className="dlg-track flex h-[6px] w-full overflow-hidden rounded-full">
        {RAMP.map(({ status }) =>
          counts[status] ? (
            <span
              key={status}
              data-status={status}
              // the plates' dotted bronze, as a gradient (extent.css)
              className={status === 'transient' ? 'extent-bar-transient' : undefined}
              style={{
                width: `${(counts[status] / held) * 100}%`,
                background: BAR_FILL[status],
                opacity: status === 'breakaway' ? 0.55 : 1,
              }}
            />
          ) : null
        )}
      </div>
      <div className="tnum mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[12px] text-ink-dim">
        {RAMP.filter((r) => counts[r.status]).map((r) => (
          <span key={r.status} className="whitespace-nowrap">
            <span className="text-ink">{counts[r.status]}</span> {r.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// the curve's line runs in real years from the first event to the last: the one place the app
// shows time evenly, so the marks sit where their years are, not where the timeline puts them
const YEARS = EVENTS.map((e) => e.year);
const FIRST = YEARS[0];
const LAST = YEARS[YEARS.length - 1];
const LAST_INDEX = EVENTS.length - 1;
const CURVE_H = 56;
// headroom, so the peak clears the groove's inner shadow
const CURVE_TOP = 4;
const ABOUT_ID = 'extent-about';
const CAPTION = 'How much of the map Rome held at each event, as a share of the most it ever held.';

// shares, not areas: the regions are schematic and run large, so only the shape is honest. worked
// out once, from the same geometry the plates draw
function useExtent() {
  return useMemo(() => {
    const area: Record<string, number> = {};
    for (const f of regions.features) area[f.id] = geoArea(f as GeoPermissibleObjects);
    return extentSeries(EVENTS.length, buildControlTimeline(EVENTS), area);
  }, []);
}

function dateOf(i: number, words: boolean): string {
  const e = EVENTS[i];
  if (!words) return formatEventRange(e);
  return e.yearEnd != null && e.yearEnd !== e.year ? formatSpan(e.year, e.yearEnd) : formatYear(e.year);
}

function readout(i: number, points: ExtentPoint[], words: boolean): string {
  return `${dateOf(i, words)}, ${EVENTS[i].title}, ${points[i].regions} of ${regions.features.length} regions`;
}

/** one band of the stack as a closed step area: its top edge left to right, then its floor back.
 *  a value holds from its event to the next */
function bandPath(xs: number[], w: number, lower: (i: number) => number, upper: (i: number) => number): string {
  const y = (v: number) => (CURVE_H - v * (CURVE_H - CURVE_TOP)).toFixed(2);
  const n = xs.length;
  const top: string[] = [];
  const floor: string[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = xs[i].toFixed(2);
    const x1 = (i + 1 < n ? xs[i + 1] : w).toFixed(2);
    top.push(`${x0},${y(upper(i))}`, `${x1},${y(upper(i))}`);
    floor.push(`${x0},${y(lower(i))}`, `${x1},${y(lower(i))}`);
  }
  floor.reverse();
  return `M${top.join('L')}L${floor.join('L')}Z`;
}

// the curve's width as laid out. useElementSize reads the box on screen, and the sheet opens with
// a scale (plate-in): measured then, the drawing came out a few pixels short of its groove, and a
// transform never tells a ResizeObserver it has ended. offsetWidth ignores transforms
function useLayoutWidth(ref: RefObject<HTMLElement | null>): number {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setW(el.offsetWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

const KEY_STEP: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 };

function ExtentCurve({ marks, onGo }: { marks: { year: number; caption: string }[]; onGo: (index: number) => void }) {
  const app = useApp();
  const { points, peak } = useExtent();
  const curveRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<HTMLButtonElement>(null);
  const w = useLayoutWidth(curveRef);
  const [chosen, setChosen] = useState<number | null>(null);
  // what pressed the curve before its click: a mouse's click goes to the event its press and
  // hover chose, a finger only chooses, and a click with no press behind it (a screen reader,
  // switch access) goes to `now`
  const pressedBy = useRef<string | null>(null);
  // focus that a press brought keeps the pressed event, and so does focus coming back from the
  // button; focus from anywhere else by Tab takes the open one
  const pressing = useRef(false);

  const xs = useMemo(() => YEARS.map((y) => yearToX(y, FIRST, LAST) * w), [w]);
  const bands = useMemo(() => {
    if (w <= 0) return null;
    const firm = (i: number) => points[i].firm;
    const loose = (i: number) => points[i].firm + points[i].loose;
    const apart = (i: number) => loose(i) + points[i].apart;
    return {
      firm: bandPath(xs, w, () => 0, firm),
      loose: bandPath(xs, w, firm, loose),
      apart: bandPath(xs, w, loose, apart),
    };
  }, [xs, w, points]);

  const at = (clientX: number) => {
    const r = curveRef.current?.getBoundingClientRect();
    return r && r.width > 0 ? eventAt(YEARS, (clientX - r.left) / r.width) : 0;
  };
  const inside = (el: EventTarget | null) => el != null && (el === curveRef.current || el === goRef.current);

  const onPointerDown = (e: PointerEvent) => {
    pressedBy.current = e.pointerType;
    pressing.current = true;
    setChosen(at(e.clientX));
  };
  const onPointerMove = (e: PointerEvent) => {
    // a mouse chooses by hovering; a finger or pen only while it is down
    if (e.pointerType === 'mouse' || e.buttons !== 0) setChosen(at(e.clientX));
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const from = chosen ?? app.index;
    let next: number | null = null;
    if (e.key in KEY_STEP) next = Math.min(LAST_INDEX, Math.max(0, from + KEY_STEP[e.key]));
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = LAST_INDEX;
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      onGo(from);
      return;
    } else return;
    e.preventDefault();
    e.stopPropagation();
    setChosen(next);
  };

  const now = chosen ?? app.index;
  const peakEvent = EVENTS[peak];
  const line = chosen != null && w > 0 ? Math.min(w - 0.5, Math.round(xs[chosen]) + 0.5) : null;

  return (
    // the whole block, not the curve alone, is what a mouse leaves: the button sits under the
    // labels, and a pointer on its way there must not take the choice with it
    <div
      className="mt-7"
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse' && !inside(document.activeElement)) setChosen(null);
      }}
    >
      {/* what the chart is, said first; the chosen event in its place when there is one (extent.css
          keeps the lines it needs) */}
      <p data-extent-readout="" className="extent-readout mb-2 text-[13px] leading-snug text-ink">
        {chosen != null ? readout(chosen, points, false) : CAPTION}
      </p>
      <div
        ref={curveRef}
        role="slider"
        tabIndex={0}
        aria-orientation="horizontal"
        aria-label="Rome’s hold on the map, event by event"
        aria-valuemin={0}
        aria-valuemax={LAST_INDEX}
        aria-valuenow={now}
        aria-valuetext={readout(now, points, true)}
        aria-describedby={ABOUT_ID}
        className="extent-curve dlg-track relative w-full overflow-hidden rounded-[6px]"
        style={{ height: CURVE_H }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onClick={(e) => {
          const by = pressedBy.current;
          pressedBy.current = null;
          pressing.current = false;
          // not a fresh at(e.clientX): chrome rounds a click's clientX to whole pixels while the
          // press and hover had the fraction, and a year is under a pixel wide, so the click
          // could land on the neighbour of the event the readout names
          if (e.detail === 0 || by == null || by === 'mouse') onGo(now);
        }}
        onKeyDown={onKeyDown}
        onFocus={(e) => {
          // a mouse resting on the curve when Tab arrives must not keep its hovered event, but
          // shift-tab back from the button must keep the one chosen before it
          if (pressing.current || e.relatedTarget === goRef.current) setChosen((c) => c ?? app.index);
          else setChosen(app.index);
          pressing.current = false;
        }}
        onBlur={(e) => {
          if (!inside(e.relatedTarget)) setChosen(null);
        }}
      >
        <svg width={w} height={CURVE_H} viewBox={`0 0 ${w} ${CURVE_H}`} className="block" aria-hidden="true">
          <defs>
            <pattern id="extent-apart" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="5" height="5" fill="var(--color-status-provincial)" />
              <line x1="0" y1="0" x2="0" y2="5" stroke="var(--color-sea)" strokeWidth="2" />
            </pattern>
          </defs>
          {bands && (
            <>
              <path data-band="firm" d={bands.firm} fill="var(--color-status-provincial)" />
              <path data-band="loose" d={bands.loose} fill="var(--color-status-client)" />
              <path data-band="apart" d={bands.apart} fill="url(#extent-apart)" />
            </>
          )}
          {line != null && <line x1={line} x2={line} y1={0} y2={CURVE_H} stroke="var(--color-ink)" strokeWidth={1} />}
        </svg>
        {marks.map(({ year }) => (
          <span
            key={year}
            className="dlg-mark pointer-events-none absolute top-0 h-full w-[2px] rounded-full"
            style={{ left: `calc(${yearToX(year, FIRST, LAST) * 100}% - 1px)` }}
          />
        ))}
      </div>
      <div className="tnum relative mt-1.5 flex justify-between text-[12px] leading-4 text-ink-dim">
        <span>{formatYear(FIRST)}</span>
        {/* the three moments, under their lines. a phone hasn't the width: 400 would run into the end */}
        {marks.map(({ year, caption }) => (
          <span key={year} className="absolute -translate-x-1/2 text-ink max-md:hidden" style={{ left: `${yearToX(year, FIRST, LAST) * 100}%` }}>
            {caption}
          </span>
        ))}
        <span>{formatYear(LAST)}</span>
      </div>
      <div className="tnum mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-ink-dim">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="extent-swatch extent-swatch-firm" aria-hidden="true" />
          held outright
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="extent-swatch extent-swatch-loose" aria-hidden="true" />
          held loosely
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="extent-swatch extent-swatch-apart" aria-hidden="true" />
          broken away
        </span>
        {/* it keeps its place unseen, so choosing never changes the sheet's height */}
        <button
          ref={goRef}
          type="button"
          // safari never focuses a button on a click or tap: without this the curve blurs with
          // nowhere to go, the choice is dropped, the button hides and the click lands on nothing
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onGo(now)}
          onBlur={(e) => {
            if (!inside(e.relatedTarget)) setChosen(null);
          }}
          className={`tap ml-auto inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-ink transition-opacity hover:opacity-75 ${chosen != null ? '' : 'invisible'}`}
        >
          Go to this moment
          <ArrowGlyph dir="right" size={10} />
        </button>
      </div>
      {/* hidden, not sr-only: aria-describedby still reads it, and browse mode doesn't read the caption
          twice. one string, since chrome joins a hidden subtree's text nodes with spaces */}
      <span id={ABOUT_ID} hidden>{`${CAPTION} The most is at ${peakEvent.title}, ${dateOf(peak, true)}.`}</span>
    </div>
  );
}

interface Props {
  onJumpToYear: (year: number) => void;
  onClose: () => void;
}

export default function GlanceView({ onJumpToYear, onClose }: Props) {
  const app = useApp();
  const exit = useExit(onClose);
  const tl = useMemo(() => buildControlTimeline(EVENTS), []);

  const states = useMemo(
    () =>
      MOMENTS.map((m) => {
        const idx = Math.max(0, eventIndexById(m.anchor));
        const year = EVENTS[idx].year;
        const control = tl.stateAt(idx);
        const counts: Record<string, number> = {};
        let held = 0;
        for (const s of Object.values(control)) {
          if (RAMP.some((r) => r.status === s)) {
            counts[s] = (counts[s] ?? 0) + 1;
            held++;
          }
        }
        return { ...m, year, control, counts, held };
      }),
    [tl]
  );

  return (
    <Veil exit={exit} label="Rome at a glance" initialFocus="heading">
      <div
        className="dlg-sheet glass-strong plate-in max-w-5xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dlg-head">
          <SheetHeader
            title="Rome at a glance"
            subtitle="The same map at three moments, colored the same way: brighter gold means a firmer Roman hold. Six and a half centuries separate the first from the last."
            subtitleClassName="short-480:hidden"
            onClose={exit.close}
          />
        </div>

        <div className="dlg-body scroll-slim pt-5">
          <div className="grid gap-5 md:grid-cols-3">
            {states.map((m, i) => (
              <figure key={m.year} className="m-0">
                {/* the year, and how much of the map Rome holds in it. a lone '1', '2', '3' used to
                    sit over each year and said nothing the order didn't */}
                <div className="flex items-baseline justify-between gap-2">
                  <div
                    className="tnum text-[21px] leading-none text-ink"
                    style={{ fontFamily: 'var(--font-display)', fontWeight: 650, letterSpacing: '-0.022em' }}
                  >
                    {m.caption}
                  </div>
                  <span className="tnum text-[12px] text-ink-dim">
                    {m.held} of {regions.features.length} regions
                  </span>
                </div>
                <div className="plate dlg-frame mt-2.5 overflow-hidden rounded-[6px] border">
                  <MiniMap control={m.control} id={String(i)} />
                </div>
                <div className="mt-2.5">
                  <CompositionBar counts={m.counts} held={m.held} />
                </div>
                <figcaption className="prose-body mt-2 text-[12.5px] leading-snug text-ink-dim">{m.note}</figcaption>
                {/* the camera sets off as the sheet clears: going there closes the glance at once, so it
                    is kept up for the length of its exit. its reach grows only downward (reach-down,
                    dialogs.css): centred, it took the caption's last line, and a press there to select
                    a word went to that year. in one column the margin keeps it off the next moment */}
                <button
                  type="button"
                  onClick={() => exit.leaveWith(() => onJumpToYear(m.year), () => app.setShowGlance(true))}
                  className="tap reach-down mb-2 mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-ink transition-opacity hover:opacity-75 md:mb-0"
                >
                  Go to this moment
                  <ArrowGlyph dir="right" size={10} />
                </button>
              </figure>
            ))}
          </div>

          <ExtentCurve marks={states} onGo={(i) => exit.leaveWith(() => app.jumpToEventId(app.events[i].id))} />

          <p className="dlg-hair-t prose-body mt-4 border-t pt-3 text-[12px] text-ink-dim">
            Ancient borders weren’t lines. Frontiers were zones and control faded gradually, so any map of antiquity is a
            simplification. There’s more on that in{' '}
            <button
              type="button"
              // the globe's notes open over this sheet as it leaves
              onClick={() => exit.leaveWith(() => app.setShowAbout(true))}
              className="text-ink underline decoration-ink/40 underline-offset-2 transition-opacity hover:opacity-75"
            >
              How to read the globe
            </button>
            .
          </p>
        </div>
      </div>
    </Veil>
  );
}
