// the welcome: the paths through the story, offered on a first visit and from "Paths" after. a
// path left part way through is remembered in this browser and picks up where it stopped

import { useMemo } from 'react';
import { TOURS } from '../data/tours';
import { EVENTS, eventIndexById } from '../data/events';
import { formatYear, type Tour } from '../types';
import { useApp } from '../lib/useAppState';
import { useExit, useHeld } from '../lib/useExit';
import { useTourMemory } from '../lib/tourMemory';
import { useRulerIndex } from '../lib/rulers';
import { coinSrc, storiesOn } from '../lib/pathStories';
import type { StoryOffer } from '../lib/rulerIndex';
import { ArrowGlyph, Veil, SheetHeader, SpanBar, figure, countWord, AuthorLink } from './ui';

interface Props {
  firstVisit: boolean;
  onStartTour: (tourId: string, fromStop?: number) => void;
  onSurprise: () => void;
  onGlance: () => void;
  onMisconceptions: () => void;
  /** 'Just let me explore': on a first visit's opening it ends the opening, not only the paths */
  onExplore: () => void;
  onClose: () => void;
}

interface Card extends Tour {
  /** its numeral, from the order of TOURS, so a path keeps it wherever it sorts */
  n: number;
  stops: number[];
  from: number;
  to: number;
  /** the furthest stop reached (0-based), clamped to the stops it has now */
  at: number;
  partWay: boolean;
  walked: boolean;
  /** the rulers' stories it passes, in its order (none until the reading's index is in) */
  stories: StoryOffer[];
}

const HEADING = 'Where would you like to start?';

export default function Landing({ firstVisit, onStartTour, onSurprise, onGlance, onMisconceptions, onExplore, onClose }: Props) {
  const app = useApp();
  const exit = useExit(onClose);
  const memory = useTourMemory();
  // every way on from here closes the welcome in the same breath (starting a path does it
  // itself), so it is put back up for the length of its exit: the globe is already moving as
  // the sheet clears
  const leaveFor = (act: () => void) => exit.leaveWith(act, () => app.setShowLanding(true));

  const ix = useRulerIndex();
  const paths = useMemo(
    () =>
      TOURS.map((t, n) => {
        const stops = t.eventIds.map(eventIndexById).filter((i) => i >= 0);
        const years = stops.map((i) => EVENTS[i]).flatMap((e) => [e.year, e.yearEnd ?? e.year]);
        const stories = storiesOn(ix, stops.map((i) => EVENTS[i]));
        return { ...t, n, stops, from: Math.min(...years), to: Math.max(...years), stories };
      }),
    [ix]
  );

  // part way means past the first stop and short of the last; a path once walked to its end
  // says so, unless it has been started again and left part way since. held while the welcome
  // leaves: Start over clears the path's place, and the cards regrouped under the fade
  const cards: Card[] = useHeld(
    paths.map((p) => {
      const mark = memory[p.id];
      const last = p.stops.length - 1;
      const at = mark ? Math.min(mark.at, last) : 0;
      const partWay = !!mark && at > 0 && at < last;
      return { ...p, at, partWay, walked: !!mark?.walked && !partWay };
    }),
    exit.leaving
  );
  const carryOn = cards.filter((c) => c.partWay);
  const others = cards.filter((c) => !c.partWay);
  const start = (c: Card, fromStop: number) => leaveFor(() => onStartTour(c.id, fromStop));

  return (
    // named by its heading, which it opens on
    <Veil exit={exit} label={HEADING} initialFocus="heading">
      {/* on a short screen (a small phone, a landscape laptop, 200% zoom) the introduction and
          the buttons left the paths a strip of about 64px. there the introduction and the paths
          scroll together, and the buttons below stay put, so the way out is always in view. the
          card also stops short of the veil's padding, or the veil scrolled a few px of its own.
          on a phone the same, whatever its height: with the greeting fixed above, eight paths
          scrolled two at a time in what was left. the greeting goes up with the list and the
          paths have the screen; the wrapper's foot fades where it meets the buttons */}
      <div
        className="glass-strong plate-in my-0 flex h-full max-h-none w-full max-w-3xl flex-col rounded-none sm:my-auto sm:h-auto sm:max-h-[min(94dvh,calc(100dvh-40px))] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="welcome-scroll scroll-slim flex min-h-0 flex-1 flex-col low:overflow-y-auto max-sm:overflow-y-auto max-sm:[mask-image:linear-gradient(to_bottom,black_calc(100%-26px),transparent)]">
        <div className="shrink-0 px-5 pt-5 sm:px-7 sm:pt-6">
          <SheetHeader
            title={HEADING}
            subtitle={
              firstVisit ? (
                <>
                  This is Roman history told on a globe that changes as you move through time, from the first villages above
                  the Tiber to the end of the western empire, with the rest of the world turning alongside it.
                  {/* on a short screen the paths need the room more than the rest of the introduction */}
                  <span className="low:hidden">
                    {' '}
                    Pick a path and follow it stop by stop, or just start exploring. You can step off a path whenever you like.
                  </span>
                </>
              ) : (
                `${countWord(TOURS.length, true)} paths through the story. Each one runs in the ordinary view, so you can wander off and come back.`
              )
            }
            // a landscape phone shows the title and the paths, and scrolls for nothing else
            subtitleClassName="short-480:hidden"
            onClose={exit.close}
          />
        </div>

        <div className="welcome-paths scroll-slim fade-b min-h-0 flex-1 overflow-y-auto px-5 pb-1 pt-4 sm:px-7 low:flex-none low:overflow-visible low:pb-7 max-sm:flex-none max-sm:overflow-visible max-sm:pb-7 short-480:pb-3">
          {carryOn.length > 0 && (
            <>
              <h2 className="eyebrow path-group mb-2.5">Carry on</h2>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {carryOn.map((c) => (
                  // alone it takes the whole row: it's the likeliest thing to want, and its bar has
                  // the room to show how far it got
                  <PathCard key={c.id} card={c} wide={carryOn.length === 1} onStart={(from) => start(c, from)} />
                ))}
              </div>
              {others.length > 0 && <h2 className="eyebrow path-group mb-2.5 mt-5">Other paths</h2>}
            </>
          )}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {others.map((c) => (
              <PathCard key={c.id} card={c} wide={false} onStart={(from) => start(c, from)} />
            ))}
          </div>
        </div>
        </div>

        <div className="shrink-0 px-5 pb-5 sm:px-7 sm:pb-6">
          <div className="rule-ticks" />
          {/* pills: the gold one lit (.btn-accent), the others quiet glass (.dlg-btn, dialogs.css),
              each with its own hover and press. on a phone the row wraps: 14px between
              the rows keeps each button's 44px reach (.tap, about 6px past its edges) clear of the
              other row's. at 8px a press just under one button landed on the one below it */}
          <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-3.5 text-[12.5px]">
            {/* from the opening it ends it, and the reading comes back. closing the paths any other
                way (the cross, Escape) goes back to the opening's offer */}
            <button
              type="button"
              onClick={app.opening ? () => leaveFor(onExplore) : exit.close}
              className="btn-accent tap rounded-full border px-3.5 py-1.5 font-medium text-accent"
            >
              Just let me explore
            </button>
            <button
              type="button"
              onClick={() => leaveFor(onGlance)}
              className="dlg-btn tap rounded-full px-3 py-1.5"
            >
              Rome at a glance
            </button>
            <button
              type="button"
              onClick={() => leaveFor(onMisconceptions)}
              className="dlg-btn tap hidden rounded-full px-3 py-1.5 sm:block"
            >
              Common mistakes
            </button>
            <button
              type="button"
              onClick={() => leaveFor(onSurprise)}
              className="dlg-btn tap ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5"
            >
              Surprise me
              <ArrowGlyph dir="right" size={10} />
            </button>
          </div>

          {/* same footnote scale as the About sheet's credits */}
          <p className="mt-3.5 text-[11px] leading-relaxed text-ink-dim">
            Maintained by <AuthorLink />
          </p>
        </div>
      </div>
    </Veil>
  );
}

function PathCard({ card, wide, onStart }: { card: Card; wide: boolean; onStart: (fromStop: number) => void }) {
  const { title, pitch, stops, minutes, from, to, at, partWay, walked } = card;
  return (
    <div className={`flex flex-col ${wide ? 'sm:col-span-2' : ''}`}>
      {/* a path part way resumes where it stopped; one walked to its end starts again. a column,
          not a button's centred content: across a row the titles start level and the bars end level */}
      <button
        type="button"
        onClick={() => onStart(partWay ? at : 0)}
        className={`plate plate-hover dlg-card group flex flex-1 flex-col rounded-[14px] px-4 py-3.5 text-left ${partWay ? 'dlg-card-accent' : ''}`}
      >
        <div className="flex w-full items-center justify-between gap-2">
          <span className="numeral-label">
            <span aria-hidden="true">Path {figure(card.n)}</span>
            <span className="sr-only">Path {card.n + 1}.</span>
          </span>
          {partWay ? (
            <span className="tnum text-[10.5px] font-medium text-accent">
              Stopped at {at + 1} of {stops.length}
            </span>
          ) : (
            <span className="tnum text-[10.5px] text-ink-dim">
              {walked && (
                <>
                  <span className="font-medium text-patina">Walked</span>
                  <span aria-hidden="true"> · </span>
                  <span className="sr-only">, </span>
                </>
              )}
              {stops.length} stops, about {minutes} minutes
            </span>
          )}
        </div>
        <div
          className="mt-1.5 text-[15.5px] leading-snug text-ink transition-colors duration-200 group-hover:text-accent"
          style={{ fontFamily: 'var(--font-display)', fontWeight: 620, letterSpacing: '-0.014em' }}
        >
          {title}
        </div>
        <p className="prose-body mt-1 text-[12.5px] leading-snug text-ink-dim">{pitch}</p>
        {card.stories.length > 0 && <StoryCoins stories={card.stories} />}
        <div className="mt-auto w-full pt-3">
          {/* on the timeline's own scale, so the slice is visible before choosing; filled as far
              as the stop it was left at */}
          <SpanBar from={from} to={to} upTo={partWay ? EVENTS[stops[at]].year : undefined} />
          <div className="tnum mt-1 flex justify-between text-[10px] text-ink-dim">
            <span>{formatYear(from)}</span>
            <span>{formatYear(to)}</span>
          </div>
        </div>
      </button>
      {/* close under its card, its reach growing only downward (reach-down, dialogs.css): a reach
          centred on it took the card's bottom edge. the margin under it keeps that reach off the
          next card */}
      {partWay && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onStart(0)}
            aria-label={`Start over from the first stop of ${title}`}
            className="btn-ghost tap reach-down mb-2.5 mt-1 rounded-full px-2 py-1 text-[12px] text-ink-dim hover:text-ink"
          >
            Start over
          </button>
        </div>
      )}
    </div>
  );
}

// the stories a path passes: the first few coins, overlapping like a short stack, and how many.
// the coins are pictures of the names, so the words carry it for a screen reader
const COINS = 7;
function StoryCoins({ stories }: { stories: StoryOffer[] }) {
  const n = stories.length;
  return (
    <div className="mt-2.5 flex items-center gap-2" title={stories.map((s) => s.name).join(', ')}>
      <span className="flex shrink-0 -space-x-1.5" aria-hidden="true">
        {stories.slice(0, COINS).map((s) => (
          <img key={s.id} src={coinSrc(s.id)} alt="" width={20} height={20} loading="lazy" className="h-5 w-5 rounded-full ring-[1.5px] ring-panel" />
        ))}
      </span>
      <span className="tnum text-[11.5px] leading-snug text-ink-dim">{n === 1 ? `${stories[0].name}’s story on the way` : `${n} rulers’ stories on the way`}</span>
    </div>
  );
}
