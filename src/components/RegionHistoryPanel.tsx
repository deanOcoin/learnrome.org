// every event that ever changed this region's status, as jump links, under the whole arc of it on
// the timeline's own scale, with where the story stands now marked in both

import { useEffect, useRef } from 'react';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import type { ControlTimeline } from '../lib/resolveControl';
import { STATUS_SWATCH } from '../lib/statusStyle';
import { makeTimelineScale, rebalanceSegments, TIMELINE_SEGMENTS, type TimelineScale } from '../lib/timelineScale';
import { useStepCadence } from '../lib/motion';
import { STATUS_LABEL, formatYear, type ControlStatus, type RegionId, type RomeEvent } from '../types';
import { ArrowGlyph } from './ui';

interface Props {
  region: RegionId;
  events: RomeEvent[];
  timeline: ControlTimeline;
  currentIndex: number;
  onJump: (index: number) => void;
  onClose: () => void;
  /** the mobile sheet supplies its own scroll container and padding */
  bare?: boolean;
}

type Change = ReturnType<ControlTimeline['historyOf']>[number];

export default function RegionHistoryPanel({
  region,
  events,
  timeline,
  currentIndex,
  onJump,
  onClose,
  bare = false,
}: Props) {
  const meta = REGION_META[region];
  const history = timeline.historyOf(region);
  const nowStatus = timeline.stateAt(currentIndex)[region];
  const year = events[currentIndex]?.year ?? 0;
  // the name the globe shows for it now; Rome's own name for it follows when that differs
  const name = meta ? regionName(region, nowStatus ?? 'unshown', meta.name, year) : region;
  // stepping with a held key moves the arc's mark at once rather than gliding behind
  const fast = useStepCadence(currentIndex) === 'fast';
  // where 'Now' falls in the list: after the last change at or before the open event
  const later = history.findIndex((h) => h.index > currentIndex);
  const nowAt = later < 0 ? history.length : later;

  // a row in the reader hands focus to the reading as it goes; take it on to the title. a click
  // on the globe leaves focus on the page, and it stays there so Space still plays
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const a = document.activeElement;
    if (a instanceof HTMLElement && a.hasAttribute('data-reader-scroll') && a.contains(titleRef.current)) titleRef.current?.focus({ preventScroll: true });
  }, [region]);

  const now = (
    // the list's own 'Later' says this to a screen reader; the line is for the eye
    <li key="now" aria-hidden="true" className="flex items-center gap-2.5 py-0.5">
      <span className="tnum shrink-0 text-[10.5px] uppercase tracking-[0.14em] text-accent">Now · {formatYear(year)}</span>
      <span className="h-px flex-1 bg-accent/35" />
    </li>
  );

  return (
    <div
      className={bare ? '' : 'scroll-slim h-full overflow-y-auto bg-panel px-5 py-5'}
      aria-label="Region history"
    >
      <button
        type="button"
        onClick={(e) => {
          // the history is about to be replaced by the event: keep focus in the reading
          (e.currentTarget.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });
          onClose();
        }}
        className="tap mb-4 inline-flex items-center gap-1.5 text-[12px] text-accent/85 transition-colors hover:text-accent"
      >
        <ArrowGlyph dir="left" size={11} />
        Back to the event
      </button>
      <h1 ref={titleRef} tabIndex={-1} data-reader-title="" className="no-ring text-[28px] leading-[1.1] text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 560, letterSpacing: '-0.01em' }}>
        {name}
      </h1>
      {meta && name !== meta.name && <div className="mt-1 text-[13px] text-ink-dim">As a Roman province, {meta.name}</div>}
      <div className="mt-1 text-[13px] text-ink-dim">{meta?.modernHint}</div>
      <div className="mt-2 text-[13px] text-ink">
        At this point in the story: <span className="font-medium">{STATUS_LABEL[nowStatus]}</span>
      </div>
      {history.length > 0 && <RegionArc history={history} events={events} year={year} fast={fast} />}

      <div className="mt-5 text-[10px] uppercase tracking-wider text-ink-dim">
        Everything that ever happened to it
      </div>
      {history.length === 0 ? (
        <p className="prose-body mt-2 text-[13.5px] italic text-ink-dim">
          Nothing changes here in the whole story. It stays on the edge of things, watching.
        </p>
      ) : (
        <ol className="mt-2 space-y-2.5">
          {history.flatMap((h, k) => {
            const e = events[h.index];
            const isNow = h.index === currentIndex;
            const isLater = k >= nowAt;
            const row = (
              <li key={h.index}>
                <button
                  type="button"
                  onClick={() => onJump(h.index)}
                  aria-current={isNow ? 'true' : undefined}
                  className={`group w-full rounded-xl border px-3 py-2 text-left transition-[border-color,background-color,opacity] [transition-duration:var(--dur-quick)] ${
                    isNow ? 'border-accent/60 bg-panel-2' : 'border-line bg-panel-2/50 hover:border-accent/40'
                  } ${isLater ? 'region-later' : ''}`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="tnum text-[11px] text-accent">{formatYear(e.year)}</span>
                    {isLater && <span className="text-[9.5px] uppercase tracking-[0.16em] text-ink-dim">Later</span>}
                  </div>
                  <div className="text-[13.5px] font-medium text-ink group-hover:text-accent">{e.title}</div>
                  <div className="mt-0.5 text-[12px] text-ink-dim">
                    {STATUS_LABEL[h.from]} →{' '}
                    <span className="whitespace-nowrap text-ink">
                      <Swatch s={h.to} />
                      {STATUS_LABEL[h.to]}
                    </span>
                  </div>
                </button>
              </li>
            );
            return k === nowAt ? [now, row] : [row];
          })}
          {nowAt === history.length && now}
        </ol>
      )}
    </div>
  );
}

// the timeline's own scale, so the arc lines up with the strip along the bottom of the screen
const scales = new WeakMap<RomeEvent[], TimelineScale>();
function timelineScale(events: RomeEvent[]): TimelineScale {
  let s = scales.get(events);
  if (!s) scales.set(events, (s = makeTimelineScale(rebalanceSegments(TIMELINE_SEGMENTS, events.map((e) => e.year)))));
  return s;
}

// a lost or unshown stretch has no colour of its own: a dashed outline, ochre where Rome once held
// it. the stretch after the last event (null), which the map doesn't follow, is drawn the same way
function hollow(s: ControlStatus | null): string {
  return s === 'lost' ? 'var(--color-status-lost-outline)' : 'var(--color-line-bright)';
}

/** the region's whole story in one strip: each stretch in the colour the globe gives it, and a
 * mark at the year on screen. the list below says the same in words, so this is for the eye */
function RegionArc({ history, events, year, fast }: { history: Change[]; events: RomeEvent[]; year: number; fast: boolean }) {
  const scale = timelineScale(events);
  const [lo, hi] = scale.domain;
  // the map stops with the last event (565 CE) while the scale runs on to 1453: carried to the
  // end, the last stretch would claim centuries nobody drew (Persia holding Mesopotamia in 1453)
  const final = events[events.length - 1];
  const end = Math.min(final.yearEnd ?? final.year, hi);
  const runs: { from: number; to: number; status: ControlStatus | null }[] = [];
  let start = lo;
  let status = history[0].from;
  for (const h of history) {
    const y = Math.min(Math.max(events[h.index].year, lo), end);
    // two changes in one year leave nothing to draw for the first
    if (y > start) runs.push({ from: start, to: y, status });
    start = Math.max(start, y);
    status = h.to;
  }
  // where it stood at the end, even if that only came with the last event
  runs.push({ from: start, to: end, status });
  if (hi > end) runs.push({ from: end, to: hi, status: null });
  const pct = (t: number) => `${(t * 100).toFixed(3)}%`;

  return (
    <div className="region-arc mt-3" aria-hidden="true">
      <div className="relative h-[6px]">
        <div className="absolute inset-0 overflow-hidden rounded-[3px]">
          {/* last to first: a run of a few years is drawn a little wider than it is, over the next */}
          {runs.reverse().map((r) => {
            const t0 = scale.toT(r.from);
            const fill = r.status && STATUS_SWATCH[r.status];
            return (
              <span
                key={`${r.from}:${r.to}`}
                className={`region-arc-run ${fill ? '' : 'region-arc-hollow'}`}
                title={`${r.status ? STATUS_LABEL[r.status] : 'After the story’s last event'}, ${formatYear(r.from)} to ${formatYear(r.to)}`}
                style={{ left: pct(t0), width: pct(scale.toT(r.to) - t0), ...(fill ? { background: fill } : { borderColor: hollow(r.status) }) }}
              />
            );
          })}
        </div>
        <span className={`region-arc-now ${fast ? 'region-arc-cut' : ''}`} style={{ transform: `translateX(${pct(scale.toT(year))})` }}>
          <span />
        </span>
      </div>
      <div className="tnum mt-1.5 flex justify-between text-[10px] text-ink-dim/80">
        <span>{formatYear(lo)}</span>
        <span>{formatYear(hi)}</span>
      </div>
    </div>
  );
}

function Swatch({ s }: { s: ControlStatus }) {
  const fill = STATUS_SWATCH[s];
  return (
    <span
      // forced colours would paint every swatch the same, and the colour is the point
      className="forced-color-adjust-none mr-1 inline-block h-[7px] w-[7px] rounded-full align-[0.06em]"
      style={fill ? { background: fill } : { border: `1px dashed ${hollow(s)}` }}
      aria-hidden="true"
    />
  );
}
