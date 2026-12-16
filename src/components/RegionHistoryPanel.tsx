// every event that ever changed this region's status, as jump links, under the whole arc of it on
// the timeline's own scale, with where the story stands now marked in both

import { useEffect, useId, useRef } from 'react';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import type { ControlTimeline } from '../lib/resolveControl';
import { STATUS_SWATCH } from '../lib/statusStyle';
import { makeTimelineScale, rebalanceSegments, TIMELINE_SEGMENTS, type TimelineScale } from '../lib/timelineScale';
import { motionOK, useStepCadence } from '../lib/motion';
import { useElementSize } from '../lib/useElementSize';
import { STATUS_LABEL, formatYear, type ControlStatus, type RegionId, type RomeEvent } from '../types';
import { ArrowGlyph } from './ui';

interface Props {
  region: RegionId;
  events: RomeEvent[];
  timeline: ControlTimeline;
  currentIndex: number;
  onJump: (index: number) => void;
  onClose: () => void;
  /** the reader is looking away from their place: the row on screen offers its own entry */
  away?: boolean;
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
  away = false,
  bare = false,
}: Props) {
  const hid = useId();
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

  // the row just pressed may sit at the foot of a short sheet, with the way on to its own entry
  // below what shows: it is brought into view with the row
  const readRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (away) readRef.current?.scrollIntoView({ block: 'nearest', behavior: motionOK() ? 'smooth' : 'auto' });
  }, [away, currentIndex]);

  const now = (
    // the list's own 'Later' says this to a screen reader; the line is for the eye
    <li key="now" aria-hidden="true" className="flex items-center gap-2.5 py-0.5">
      <span className="tnum shrink-0 text-[12px] font-semibold text-accent">Now · {formatYear(year)}</span>
      <span className="history-now-rule flex-1" />
    </li>
  );

  return (
    <div
      className={bare ? '' : 'scroll-slim h-full overflow-y-auto bg-panel px-5 py-5'}
      aria-label="Region history"
    >
      {/* the way back is the reader's own row above this (WayBack): one place for it, whatever is open */}
      <div className="text-[12px] font-medium text-ink-dim">A region&rsquo;s story</div>
      <h1 ref={titleRef} tabIndex={-1} data-reader-title="" className="no-ring mt-1 text-[28px] leading-[1.1] text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 650, letterSpacing: '-0.025em' }}>
        {/* a name written to sit inside a sentence ("the Proto-Villanovan communities") heads the page with a capital */}
        {name.charAt(0).toUpperCase() + name.slice(1)}
      </h1>
      {meta && name !== meta.name && <div className="mt-1 text-[13px] text-ink-dim">As a Roman province, {meta.name}</div>}
      <div className="mt-1 text-[13px] text-ink-dim">{meta?.modernHint}</div>
      <div className="mt-2 text-[13px] text-ink-dim">
        At this point in the story:{' '}
        <span className="whitespace-nowrap font-semibold text-ink">
          <Swatch s={nowStatus} />
          {STATUS_LABEL[nowStatus]}
        </span>
      </div>
      {history.length > 0 && <RegionArc history={history} events={events} year={year} status={nowStatus} fast={fast} />}

      <section aria-labelledby={hid}>
        <h2 id={hid} className="eyebrow mt-5">Everything that ever happened to it</h2>
        {history.length === 0 ? (
          <p className="prose-body mt-2 text-[13.5px] text-ink-dim">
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
                  {/* always the same button: a row that turned into something else as it became
                      the one on screen took the focus of whoever had just pressed it to the page */}
                  <button
                    type="button"
                    onClick={() => onJump(h.index)}
                    aria-current={isNow ? 'true' : undefined}
                    className={`history-row w-full rounded-[14px] border px-3 py-2 text-left ${isNow ? 'surface-accent' : 'surface'} ${isLater ? 'region-later' : ''}`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      {/* on the gold of the row on screen, ink: gold on gold was hard to read */}
                      <span className={`tnum text-[11px] font-medium tracking-[0.02em] ${isNow ? 'text-accent' : 'text-ink-dim'}`}>{formatYear(e.year)}</span>
                      {isLater && <span className="history-later">Later</span>}
                    </div>
                    <div className="text-[13.5px] font-semibold tracking-[-0.005em] text-ink">{e.title}</div>
                    <div className={`mt-0.5 text-[12px] ${isNow ? 'text-ink/80' : 'text-ink-dim'}`}>
                      {STATUS_LABEL[h.from]}
                      {/* a drawn arrow, not a typed one, read out as the word it stands for */}
                      <span className="mx-1 inline-block align-[-0.05em] opacity-80">
                        <ArrowGlyph dir="right" size={9} />
                      </span>
                      <span className="sr-only">to </span>
                      <span className="whitespace-nowrap text-ink">
                        <Swatch s={h.to} />
                        {STATUS_LABEL[h.to]}
                      </span>
                    </div>
                  </button>
                  {/* a row pressed moves the globe to its moment and keeps this history open. while
                      the reader is looking away like that, the moment's own entry is one press on
                      from the row. at their own place the row above the reading does it */}
                  {isNow && away && (
                    <button
                      ref={readRef}
                      type="button"
                      onClick={(ev) => {
                        (ev.currentTarget.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });
                        onClose();
                      }}
                      // the margins: room for the fade at the foot of the reading, and the row above it
                      className="ml-3 mt-1 inline-flex min-h-[32px] scroll-mb-14 scroll-mt-24 items-center gap-1.5 text-[12.5px] font-medium text-ink underline decoration-ink/35 underline-offset-[3px] hover:decoration-ink pointer-coarse:min-h-[44px]"
                    >
                      Read this event
                      <ArrowGlyph dir="right" size={10} />
                    </button>
                  )}
                </li>
              );
              return k === nowAt ? [now, row] : [row];
            })}
            {nowAt === history.length && now}
          </ol>
        )}
      </section>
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

// the narrowest a stretch is drawn, a square of the 6px strip. Apulia's contested 216-202 BCE was
// 3px on a phone, and a sliver that thin beside the mark read as part of it
const MIN_RUN = 6;

/**
 * edges moved as little as they can be (least squares) for every gap between them to be at least
 * `min`, the first and last staying put. take k gaps of `min` off the k-th edge and the rule is
 * only that the edges never go down: where they would, neighbours are pooled at their mean (pool
 * adjacent violators), then held between the two ends
 */
function spread(edges: number[], min: number): number[] {
  const n = edges.length - 1;
  const m = Math.min(min, (edges[n] - edges[0]) / n);
  if (!(m > 0)) return edges;
  const pools: { sum: number; count: number }[] = [];
  for (let k = 1; k < n; k++) {
    let p = { sum: edges[k] - k * m, count: 1 };
    for (let q = pools.at(-1); q && q.sum / q.count > p.sum / p.count; q = pools.at(-1)) {
      pools.pop();
      p = { sum: q.sum + p.sum, count: q.count + p.count };
    }
    pools.push(p);
  }
  const out = [edges[0]];
  for (const p of pools) {
    const c = Math.min(Math.max(p.sum / p.count, edges[0]), edges[n] - n * m);
    for (let j = 0; j < p.count; j++) out.push(c + out.length * m);
  }
  out.push(edges[n]);
  return out;
}

/** the region's whole story in one strip: each stretch in the colour the globe gives it, and a
 * mark at the year on screen. the list below says the same in words, so this is for the eye */
function RegionArc({ history, events, year, status, fast }: { history: Change[]; events: RomeEvent[]; year: number; status: ControlStatus; fast: boolean }) {
  const scale = timelineScale(events);
  const [lo, hi] = scale.domain;
  // the map stops with the last event (565 CE) while the scale runs on to 1453: carried to the
  // end, the last stretch would claim centuries nobody drew (Persia holding Mesopotamia in 1453)
  const final = events[events.length - 1];
  const end = Math.min(final.yearEnd ?? final.year, hi);
  const runs: { from: number; to: number; status: ControlStatus | null }[] = [];
  let start = lo;
  let held = history[0].from;
  for (const h of history) {
    const y = Math.min(Math.max(events[h.index].year, lo), end);
    // two changes in one year leave nothing to draw for the first
    if (y > start) runs.push({ from: start, to: y, status: held });
    start = Math.max(start, y);
    held = h.to;
  }
  // where it stood at the end, even if that only came with the last event
  runs.push({ from: start, to: end, status: held });
  if (hi > end) runs.push({ from: end, to: hi, status: null });

  // the timeline's scale, with every stretch at least MIN_RUN wide: the ones round a short
  // stretch give up the room, as little of it as they can
  const stripRef = useRef<HTMLDivElement>(null);
  const { w } = useElementSize(stripRef);
  const natural = [...runs.map((r) => scale.toT(r.from)), scale.toT(runs[runs.length - 1].to)];
  const edges = spread(natural, w > 0 ? MIN_RUN / w : 0);

  // the mark, at its year. where a stretch begins or ends that year it stands just outside the
  // one that holds what's on screen, so that one shows whole (Cannae opens the contested years
  // with the mark at their start); inside a stretch, it sits where its year falls
  const begins = runs.findIndex((r) => r.from === year && r.status === status);
  const ends = runs.findIndex((r) => r.to === year && r.status === status);
  let x: number;
  let side = '';
  if (begins >= 0) {
    x = edges[begins];
    side = 'region-arc-before';
  } else if (ends >= 0) {
    x = edges[ends + 1];
    side = 'region-arc-after';
  } else {
    const found = runs.findIndex((r) => year < r.to);
    const k = found < 0 ? runs.length - 1 : found;
    const [a, b] = [natural[k], natural[k + 1]];
    x = edges[k] + (b > a ? ((scale.toT(year) - a) / (b - a)) * (edges[k + 1] - edges[k]) : 0);
  }
  const pct = (t: number) => `${(t * 100).toFixed(3)}%`;

  return (
    <div className="region-arc mt-3" aria-hidden="true">
      <div ref={stripRef} className="relative h-[6px]">
        <div className="region-arc-strip absolute inset-0 overflow-hidden">
          {runs.map((r, k) => {
            const fill = r.status && STATUS_SWATCH[r.status];
            return (
              <span
                key={`${r.from}:${r.to}`}
                className={`region-arc-run ${fill ? '' : 'region-arc-hollow'}`}
                title={`${r.status ? STATUS_LABEL[r.status] : 'After the story’s last event'}, ${formatYear(r.from)} to ${formatYear(r.to)}`}
                style={{ left: pct(edges[k]), width: pct(edges[k + 1] - edges[k]), ...(fill ? { background: fill } : { borderColor: hollow(r.status) }) }}
              />
            );
          })}
        </div>
        <span className={`region-arc-now ${side} ${fast ? 'region-arc-cut' : ''}`} style={{ transform: `translateX(${pct(x)})` }}>
          <span />
        </span>
      </div>
      <div className="tnum mt-1.5 flex justify-between text-[10px] font-medium text-ink-dim">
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
