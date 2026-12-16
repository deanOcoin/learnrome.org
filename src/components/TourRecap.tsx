// the end of a path: what it covered, and where to go next. shown under the last stop's
// sources; renders nothing anywhere else

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { TOURS } from '../data/tours';
import { eventIndexById } from '../data/events';
import { useApp } from '../lib/useAppState';
import type { ControlTimeline } from '../lib/resolveControl';
import { useReadLog } from '../lib/readLog';
import { useTourMemory, type TourMark } from '../lib/tourMemory';
import { DUR, EASE_GLIDE, play } from '../lib/motion';
import { preloadPlayer, preloadStory, useRulerIndex } from '../lib/rulers';
import { coinSrc, storiesOn } from '../lib/pathStories';
import { useStoryPlaces, useWatchLog } from '../lib/watchLog';
import type { StoryOffer } from '../lib/rulerIndex';
import { formatYear, type ControlStatus, type RomeEvent, type Tour } from '../types';
import { ArrowGlyph } from './ui';
import Inline from './Inline';

// what Rome held: its own regions and its clients. contested ground was in doubt that year and a
// breakaway state answered to someone else; counted as Rome's, they hid the worst years (Hannibal
// in Italy, the Gallic and Palmyrene breakaways) from the one line that sums a path up
const HELD = new Set<ControlStatus>(['core', 'provincial', 'client', 'transient']);
// stops listed before 'Show all'
const SHOWN = 6;
// stories offered by name before the rest are left to the rulers' list
const STORIES_SHOWN = 6;

/** 'You passed the stories of Romulus, Trajan and Justinian.' */
function passedLine(passed: StoryOffer[]): string {
  const names = passed.map((o) => o.name);
  if (names.length === 1) return `You passed ${names[0]}’s story.`;
  // the first path passes twenty-one: every name in one sentence was a wall, and the names are
  // pressed just under it
  if (names.length > 5) return `You passed the stories of ${names.slice(0, 3).join(', ')} and ${names.length - 3} more.`;
  return `You passed the stories of ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}.`;
}
// where a story was left, as the reading's story card shows it (1:46) and says it aloud. the
// card's own two helpers are not exported (StoryCard.tsx): these are the same
const placeShown = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const placeSaid = (s: number) => {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return [m ? `${m} minute${m === 1 ? '' : 's'}` : '', r || !m ? `${r} second${r === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ');
};
// a year in running text stays whole: never '753' at the end of a line and 'BCE' on the next
const year = (y: number) => formatYear(y).replace(' ', '\u00A0');

export default function TourRecap() {
  const app = useApp();
  const read = useReadLog();
  const memory = useTourMemory();
  const tour = app.activeTour;
  const steps = app.tourSteps;
  const atEnd = !!app.tour && !!tour && steps.length > 1 && app.tourPos === steps.length - 1;

  const { events, timeline } = app;
  const summary = useMemo(() => (atEnd ? summarize(events, timeline, steps) : null), [atEnd, events, timeline, steps]);
  // chosen once, as the recap appears: this stop being marked read while it's open mustn't swap
  // the suggestion under the reader
  const latest = useRef({ read, memory });
  latest.current = { read, memory };
  const next = useMemo(() => (atEnd && tour ? suggest(tour.id, latest.current.read, latest.current.memory) : null), [atEnd, tour]);

  // the rulers' stories the path passed, in the three states the reading's own card has
  // (StoryCard.tsx), and in its words: left part way (a place is kept, even for a story watched
  // once and begun again) is 'Carry on', never begun is 'Watch', seen to its end is 'Watch again'
  const ix = useRulerIndex();
  const watched = useWatchLog();
  const places = useStoryPlaces();
  const passed = useMemo(() => (atEnd ? storiesOn(ix, steps.map((i) => events[i])) : []), [atEnd, ix, steps, events]);
  const storyRows = [
    { key: 'on', lead: 'Carry on', again: false, offers: passed.filter((o) => places.has(o.id)) },
    { key: 'new', lead: 'Watch', again: false, offers: passed.filter((o) => !places.has(o.id) && !watched.has(o.id)) },
    { key: 'again', lead: 'Watch again', again: true, offers: passed.filter((o) => !places.has(o.id) && watched.has(o.id)) },
  ].filter((g) => g.offers.length > 0);

  // the full list stays open for the path it was opened on
  const [allFor, setAllFor] = useState<string | null>(null);
  const all = !!tour && (allFor === tour.id || steps.length <= SHOWN + 1);
  const listRef = useRef<HTMLOListElement>(null);
  const opened = useRef<{ focus: boolean } | null>(null);
  const ids = useId();

  // the stops that just appeared fade in, one after another; focus moves on to the first of them,
  // since the button that had it is gone
  useEffect(() => {
    const o = opened.current;
    opened.current = null;
    const rows = listRef.current?.children;
    if (!o || !rows) return;
    for (let k = SHOWN; k < rows.length; k++) {
      play(rows[k], [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], DUR.quick, EASE_GLIDE, Math.min((k - SHOWN) * 14, 280));
    }
    if (o.focus) rows[SHOWN]?.querySelector<HTMLElement>('button, [tabindex]')?.focus();
  }, [all]);

  if (!atEnd || !tour || !summary) return null;

  // the recap goes with this stop: focus stays in the reading rather than dropping to the page,
  // where Space would start playback
  const leave = (from: HTMLElement) => (from.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });
  const stops = all ? steps : steps.slice(0, SHOWN);
  const last = steps.length - 1;

  return (
    <section data-tour-recap="" aria-labelledby={`${ids}-k ${ids}-h`} className="surface plate recap-card mt-6 scroll-mt-6 rounded-2xl border px-4 pb-4 pt-3.5">
      <div id={`${ids}-k`} className="eyebrow text-gold">End of the path</div>
      {/* a fact about the path, not the reader: a path picked up part way, or reached by a link,
          wasn't walked stop by stop, and nothing records which stops were */}
      <h2 id={`${ids}-h`} className="mt-1.5 text-[19px] leading-[1.25] text-ink text-balance" style={{ fontFamily: 'var(--font-display)', fontWeight: 650, letterSpacing: '-0.02em' }}>
        {steps.length} stops, from {year(summary.from)} to {year(summary.to)}.
      </h2>
      <p className="prose-body mt-1.5 text-pretty text-[14.5px] leading-[1.6] text-ink-dim">{holdingLine(summary)}</p>

      <ol ref={listRef} id={`${ids}-stops`} className="recap-stops mt-3" aria-label={`The ${steps.length} stops`}>
        {stops.map((i, k) => {
          const e = app.events[i];
          const id = `${ids}-${k}`;
          const body = (
            <>
              <span className={`recap-num tnum pt-[2px] text-right text-[11px] ${k === last ? 'text-ink' : 'text-ink-dim'}`} aria-hidden="true">
                {k + 1}
              </span>
              <span className="min-w-0">
                <span className="flex items-baseline justify-between gap-3">
                  <span id={`${id}-t`} className={`text-[13.5px] leading-snug ${k === last ? 'font-semibold text-ink' : 'font-medium text-ink'}`}>{e.title}</span>
                  <span id={`${id}-y`} className="tnum shrink-0 text-[11px] text-ink-dim">{formatYear(e.year)}</span>
                </span>
                <span id={`${id}-d`} className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-ink-dim">
                  <Inline text={e.headline} />
                </span>
              </span>
            </>
          );
          return (
            <li key={i}>
              {k === last ? (
                // where the reader is: said, not linked
                <div className="recap-stop" aria-current="step">
                  {body}
                  <span className="sr-only">, where you are now</span>
                </div>
              ) : (
                // named by its title and year; the headline is there to hear after a pause, or skip
                <button
                  type="button"
                  className="recap-stop text-left"
                  aria-labelledby={`${id}-t ${id}-y`}
                  aria-describedby={`${id}-d`}
                  onClick={(ev) => {
                    leave(ev.currentTarget);
                    app.jumpToEventId(e.id, { trail: true });
                  }}
                >
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {!all && (
        <button
          type="button"
          aria-expanded={false}
          aria-controls={`${ids}-stops`}
          onClick={(ev) => {
            // from the keyboard, focus goes on to the first stop that appears. a click leaves it in
            // the reading: a clicked button isn't focus-visible, so on the stop Space would play
            const keys = ev.detail === 0 || ev.currentTarget.matches(':focus-visible');
            opened.current = { focus: keys };
            if (!keys) leave(ev.currentTarget);
            setAllFor(tour.id);
          }}
          // gold text that underlines on hover, as the reading's other text buttons do
          className="-ml-2 mt-1 inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-2 text-[12.5px] font-medium text-ink underline decoration-ink/35 underline-offset-4 hover:decoration-ink"
        >
          Show all {steps.length}
          <ArrowGlyph dir="down" size={10} />
        </button>
      )}

      {passed.length > 0 && (
        <div className="fade-rule mt-3 pt-3.5">
          <div className="eyebrow">{passed.length === 1 ? 'A story on the way' : `${passed.length} stories on the way`}</div>
          <p className="prose-body mt-1 text-pretty text-[13.5px] leading-[1.5] text-ink-dim">{passedLine(passed)}</p>
          {storyRows.map((g) => (
            // what a press does, said once at the head of its row; each name's own button still
            // says the whole of it to a screen reader, in the story card's words
            <div key={g.key} className="mt-1.5 flex flex-wrap items-center gap-x-1 gap-y-0.5">
              <span className="mr-2 text-[12.5px] text-ink-dim" aria-hidden="true">
                {g.lead}
              </span>
              {g.offers.slice(0, STORIES_SHOWN).map((o) => {
                const at = places.get(o.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => app.playStory(o.id)}
                    onPointerEnter={preloadPlayer}
                    onPointerDown={() => preloadStory(o.id)}
                    onFocus={preloadPlayer}
                    // a story already seen is offered more quietly, as the reading's row is
                    className={`group -ml-1 flex min-h-[40px] items-center gap-2 rounded-full py-1 pl-1 pr-3 text-[13px] ${g.again ? 'text-ink/80 hover:text-ink' : 'font-medium text-ink'}`}
                  >
                    <img src={coinSrc(o.id)} alt="" width={24} height={24} className="h-6 w-6 shrink-0 rounded-full" />
                    <span className="underline-offset-[3px] group-hover:underline">
                      <span className="sr-only">{at != null ? 'Carry on ' : 'Watch '}</span>
                      {o.name}
                      <span className="sr-only">’s story{g.again ? ' again' : ''}</span>
                    </span>
                    {at != null && (
                      <>
                        <span className="tnum -ml-0.5 text-[12px] text-ink-dim" aria-hidden="true">
                          from {placeShown(at)}
                        </span>
                        <span className="sr-only">, from {placeSaid(at)}</span>
                      </>
                    )}
                  </button>
                );
              })}
              {g.offers.length > STORIES_SHOWN && (
                <button
                  type="button"
                  onClick={() => app.openRulers(null)}
                  className="flex min-h-[40px] items-center gap-1.5 rounded-full px-2 text-[13px] text-ink-dim underline-offset-[3px] hover:text-ink hover:underline"
                >
                  {g.offers.length - STORIES_SHOWN} more in Rulers
                  <ArrowGlyph dir="right" size={10} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {next && (
        <NextPath
          tour={next}
          mark={memory[next.id]}
          onStart={(from, at) => {
            leave(from);
            app.startTour(next.id, at);
          }}
        />
      )}
    </section>
  );
}

function NextPath({ tour, mark, onStart }: { tour: Tour; mark?: TourMark; onStart: (from: HTMLElement, at: number) => void }) {
  const stops = stopCount(tour);
  // a path left part way picks up where it stopped, as the welcome's cards do
  const at = partWay(mark, stops) ? mark!.at : 0;
  return (
    <div className="fade-rule mt-3 pt-3.5">
      <div className="eyebrow">Another path</div>
      <div className="mt-1 text-[16px] leading-snug text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 650, letterSpacing: '-0.015em' }}>
        {tour.title}
      </div>
      <p className="prose-body mt-1 text-[13.5px] leading-[1.5] text-ink-dim">{tour.pitch}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span className="tnum text-[11px] font-medium text-ink-dim">
          {at > 0 ? `Stopped at ${at + 1} of ${stops}` : `${stops} stops, about ${tour.minutes} minutes`}
        </span>
        <button
          type="button"
          onClick={(e) => onStart(e.currentTarget, at)}
          className="rc-primary tap inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold"
        >
          {at > 0 ? `Carry on from stop ${at + 1}` : 'Start this path'}
          <span className="sr-only">: {tour.title}</span>
          <ArrowGlyph dir="right" size={11} />
        </button>
      </div>
    </div>
  );
}

interface Summary {
  from: number;
  to: number;
  /** regions held at the first stop and the last, and the year each stop opens on */
  first: number;
  firstYear: number;
  last: number;
  lastYear: number;
  /** the most and the fewest regions held at any event from the first stop to the last, and the
   * year each was first reached */
  peak: number;
  peakYear: number;
  low: number;
  lowYear: number;
}

// the path's span as the welcome gives it (spans count to their end), and how many regions Rome
// held at the first stop, the last, and at its most and fewest anywhere between them
function summarize(events: RomeEvent[], timeline: ControlTimeline, steps: number[]): Summary {
  const years = steps.flatMap((i) => [events[i].year, events[i].yearEnd ?? events[i].year]);
  const held = (i: number) => {
    let n = 0;
    for (const s of Object.values(timeline.stateAt(i))) if (HELD.has(s)) n++;
    return n;
  };
  let peak = -1;
  let peakAt = steps[0];
  let low = Infinity;
  let lowAt = steps[0];
  for (let i = Math.min(...steps); i <= Math.max(...steps); i++) {
    const n = held(i);
    if (n > peak) [peak, peakAt] = [n, i];
    if (n < low) [low, lowAt] = [n, i];
  }
  const end = steps[steps.length - 1];
  return {
    from: Math.min(...years),
    to: Math.max(...years),
    first: held(steps[0]),
    firstYear: events[steps[0]].year,
    last: held(end),
    lastYear: events[end].year,
    peak,
    peakYear: events[peakAt].year,
    low,
    lowYear: events[lowAt].year,
  };
}

// one sentence from the control timeline: where Rome stood at the first stop and the last, and at
// its height or its lowest in between when that goes past both ends, in the order they came. every
// count says its year: the heading's span runs to where the last stop ends (1453, for the eastern
// empire), and the map at that stop is the one for the year it opens on (476)
function holdingLine({ first, firstYear, last, lastYear, peak, peakYear, low, lowYear }: Summary): string {
  const regions = (n: number) => (n === 0 ? 'no regions' : n === 1 ? '1\u00A0region' : `${n}\u00A0regions`);
  const count = (n: number) => (n === 0 ? 'none' : String(n));
  const start = `On the globe, Rome held ${regions(first)} at the first stop, in ${year(firstYear)}`;
  const end = `at the last, in ${year(lastYear)}`;
  const between: [number, string][] = [];
  if (peak > first && peak > last) between.push([peakYear, `${count(peak)} at its height in ${year(peakYear)}`]);
  if (low < first && low < last) between.push([lowYear, `${low === 0 ? 'none' : `as few as ${low}`} in ${year(lowYear)}`]);
  if (between.length) return `${start}, ${between.sort((a, b) => a[0] - b[0]).map(([, s]) => s).join(', ')}, and ${count(last)} ${end}.`;
  if (last > first) return `${start}, and ${count(last)} ${end}, its most in all those years.`;
  if (first > last) return `${start}, its most in all those years, and ${count(last)} ${end}.`;
  return `${start}, and as many ${end}.`;
}

const stopCount = (t: Tour) => t.eventIds.filter((id) => eventIndexById(id) >= 0).length;

// the welcome's reading of a path's memory: part way is past the first stop and short of the last
// (a path walked once and started again counts as part way); walked is walked and not part way
function partWay(mark: TourMark | undefined, stops: number): boolean {
  return !!mark && mark.at > 0 && mark.at < stops - 1;
}

// the next path to suggest: of the ones not yet walked, the one sharing the fewest stops with what
// this browser has read; on a tie, or with nothing read, the next one in the welcome's order
function suggest(current: string, read: ReadonlySet<string>, memory: Readonly<Record<string, TourMark>>): Tour | null {
  const at = TOURS.findIndex((t) => t.id === current);
  const others = [...TOURS.slice(at + 1), ...TOURS.slice(0, Math.max(at, 0))].filter((t) => t.id !== current);
  const fresh = others.filter((t) => !memory[t.id]?.walked || partWay(memory[t.id], stopCount(t)));
  let best: Tour | null = null;
  let fewest = Infinity;
  for (const t of fresh.length ? fresh : others) {
    const n = t.eventIds.reduce((c, id) => c + (read.has(id) ? 1 : 0), 0);
    if (n < fewest) [best, fewest] = [t, n];
  }
  return best;
}
