// the same globe at 264 BCE, 117 CE and 400 CE side by side, each with a stacked
// bar of Roman control so the three moments compare numerically too. small orthographic
// plates rather than WebGL: three live globes on one sheet would be all cost and no gain

import { useMemo } from 'react';
import { geoGraticule10, geoOrthographic, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import type { FeatureCollection, MultiPolygon } from 'geojson';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import land110 from 'world-atlas/land-110m.json';
import regionsRaw from '../data/regions.json';
import { EVENTS, eventIndexById } from '../data/events';
import { buildControlTimeline } from '../lib/resolveControl';
import { statusFill } from '../lib/statusStyle';
import { useApp } from '../lib/useAppState';
import { useExit } from '../lib/useExit';
import { formatYear, type ControlStatus, type RegionId } from '../types';
import { ArrowGlyph, Veil, SheetHeader, figure, timelineScale } from './ui';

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
    note: 'The empire at its largest, under Trajan. Mesopotamia and Armenia are drawn dotted, because Hadrian hands them back within a year of this moment.',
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
        let fill = statusFill(s);
        if (s === 'breakaway') fill = `url(#mini-breakaway-${id})`;
        if (s === 'transient') fill = `url(#mini-transient-${id})`;
        return <path key={rid} d={d} fill={fill} stroke="var(--color-sea)" strokeWidth={0.35} />;
      })}
      <path d={sphere} fill="none" stroke="var(--color-line-bright)" strokeWidth={0.8} />
    </svg>
  );
}

// stacked bar of Roman control at one moment, in the map's own palette
function CompositionBar({ counts, held }: { counts: Record<string, number>; held: number }) {
  return (
    <div>
      <div className="dlg-track flex h-[6px] w-full overflow-hidden rounded-full">
        {RAMP.map(({ status }) =>
          counts[status] ? (
            <span
              key={status}
              style={{
                width: `${(counts[status] / held) * 100}%`,
                background: status === 'breakaway' ? 'var(--color-status-provincial)' : statusFill(status),
                opacity: status === 'breakaway' ? 0.55 : 1,
              }}
            />
          ) : null
        )}
      </div>
      <div className="tnum mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10.5px] text-ink-dim">
        {RAMP.filter((r) => counts[r.status]).map((r) => (
          <span key={r.status} className="whitespace-nowrap">
            <span className="text-ink">{counts[r.status]}</span> {r.label}
          </span>
        ))}
      </div>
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
        className="glass-strong plate-in scroll-slim my-0 h-full max-h-none w-full max-w-5xl overflow-y-auto rounded-none p-5 sm:my-auto sm:h-auto sm:max-h-[94dvh] sm:rounded-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <SheetHeader
          eyebrow="Three moments"
          title="Rome at a glance"
          subtitle="The same globe at three moments, colored the same way: brighter bronze means a firmer Roman hold. Six and a half centuries separate the first from the last."
          onClose={exit.close}
        />

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {states.map((m, i) => (
            <figure key={m.year} className="m-0">
              <div className="flex items-baseline justify-between gap-2">
                {/* set like the welcome's 'Path 2', so the two read as one system */}
                <span className="numeral-label">{figure(i)}</span>
                <span className="tnum text-[10.5px] text-ink-dim">
                  {m.held} of {regions.features.length} regions
                </span>
              </div>
              <div
                className="tnum mt-0.5 text-[21px] leading-none text-ink"
                style={{ fontFamily: 'var(--font-display)', fontWeight: 650, letterSpacing: '-0.022em' }}
              >
                {m.caption}
              </div>
              <div className="plate dlg-frame mt-2.5 overflow-hidden rounded-[14px] border">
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
                className="tap reach-down mb-2 mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-accent transition-opacity hover:opacity-75 md:mb-0"
              >
                Go to this moment
                <ArrowGlyph dir="right" size={10} />
              </button>
            </figure>
          ))}
        </div>

        {/* where the three plates sit in the whole range, on the timeline's own scale. it stops at
            476, the year named under its end, leaving off the epilogue's squeezed tail */}
        <div className="mt-7">
          <div className="dlg-track relative h-[7px] w-full overflow-hidden rounded-full">
            {states.map((m) => (
              <span
                key={m.year}
                className="dlg-mark absolute top-0 h-full w-[2px] rounded-full"
                style={{ left: `${(timelineScale.toT(m.year) / timelineScale.toT(476)) * 100}%` }}
              />
            ))}
          </div>
          <div className="tnum mt-1 flex justify-between text-[10px] text-ink-dim/80">
            <span>{formatYear(-1000)}</span>
            <span>{formatYear(476)}</span>
          </div>
        </div>

        <p className="dlg-hair-t prose-body mt-4 border-t pt-3 text-[11.5px] text-ink-dim">
          Ancient borders weren't lines. Frontiers were zones and control faded gradually, so any map of antiquity is a
          simplification. There's more on that in{' '}
          <button
            type="button"
            // the globe's notes open over this sheet as it leaves
            onClick={() => exit.leaveWith(() => app.setShowAbout(true))}
            className="text-accent underline decoration-accent/40 underline-offset-2 transition-opacity hover:opacity-75"
          >
            How to read the globe
          </button>
          .
        </p>
      </div>
    </Veil>
  );
}
