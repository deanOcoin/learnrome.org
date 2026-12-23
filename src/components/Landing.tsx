// the welcome: the paths through the story, offered on a first visit and from "Paths" after. a
// path left part way through is remembered in this browser and picks up where it stopped

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { TOURS } from '../data/tours';
import { EVENTS, eventIndexById } from '../data/events';
import { formatSpan, type Tour } from '../types';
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

/**
 * where the paths scroll in a list of their own (a laptop or a desktop), the height that ends it
 * partway through a row, or null where it already does. ended between two rows, the paths below
 * were out of sight with nothing cut to say they were there. it can only come shorter: the room
 * is the card's tallest less what else is in it, so the answer never depends on the last one
 */
function cutRow(list: HTMLElement, card: HTMLElement): number | null {
  if (getComputedStyle(list).overflowY !== 'auto') return null;
  const max = parseFloat(getComputedStyle(card).maxHeight);
  if (!Number.isFinite(max)) return null;
  const room = max - (card.offsetHeight - list.offsetHeight);
  if (list.scrollHeight <= room + 1) return null;
  // in the list's own px: the card may still be scaling in as it is measured
  const box = list.getBoundingClientRect();
  const scale = box.height / list.offsetHeight || 1;
  const rows = [...list.querySelectorAll<HTMLElement>('.path-list > li')].map((li) => {
    const r = li.getBoundingClientRect();
    return { top: (r.top - box.top) / scale + list.scrollTop, h: r.height / scale };
  });
  // the first row the room doesn't hold whole, and how much of it shows above the list's fade
  // (.fade-b's band at its foot): what lies in the fade can hardly be read as a row
  const FADE = 26;
  const k = rows.findIndex((r) => r.top + r.h > room);
  if (k < 0) return null;
  const shown = (room - FADE - rows[k].top) / rows[k].h;
  if (shown >= 0.3 && shown <= 0.7) return null;
  // too little of it to see (or none): cut the row above instead. too much to look cut: less of it.
  // cut so its title stands clear of the fade
  const at = shown < 0.3 ? k - 1 : k;
  if (at < 1) return null;
  return Math.round(rows[at].top + Math.min(rows[at].h * 0.8, FADE + rows[at].h * 0.4));
}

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
        const events = stops.map((i) => EVENTS[i]);
        // it ends where its last stop does: a stop on the way can run far past it (the empire that did
        // not fall, to 1453, on the path to 565)
        const last = events[events.length - 1];
        return { ...t, n, stops, from: events[0].year, to: last.yearEnd ?? last.year, stories: storiesOn(ix, events) };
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

  // a row cut partway at the list's foot, whatever the window (cutRow): measured again when the
  // window changes and when a row does (the stories' line comes in with the rulers' index)
  const cardRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [cap, setCap] = useState<number | null>(null);
  useLayoutEffect(() => {
    const card = cardRef.current;
    const list = listRef.current;
    if (!card || !list) return;
    const fit = () => setCap(cutRow(list, card));
    fit();
    const ro = new ResizeObserver(fit);
    for (const ul of list.querySelectorAll('.path-list')) ro.observe(ul);
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [carryOn.length]);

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
        ref={cardRef}
        className="dlg-sheet glass-strong plate-in max-w-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="welcome-scroll scroll-slim flex min-h-0 flex-1 flex-col low:overflow-y-auto max-sm:overflow-y-auto max-sm:[mask-image:linear-gradient(to_bottom,black_calc(100%-26px),transparent)]">
        <div className="dlg-head">
          <SheetHeader
            title={HEADING}
            subtitle={
              firstVisit ? (
                <>
                  This is Roman history told on a globe that changes as you move through time, from the first villages above
                  the Tiber to the end of the western empire, with the rest of the world turning alongside it.
                  {/* on a short screen the paths need the room more than the rest of the introduction.
                      it says how many there are: on a laptop the list can end between two rows,
                      and the last paths are out of sight with nothing cut to hint at them */}
                  <span className="low:hidden">
                    {' '}
                    Pick one of the {countWord(TOURS.length)} paths and follow it stop by stop, or just start exploring. You can step off a
                    path whenever you like.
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

        <div
          ref={listRef}
          style={cap === null ? undefined : { maxHeight: cap }}
          className="welcome-paths scroll-slim fade-b min-h-0 flex-1 overflow-y-auto px-5 pb-1 pt-4 sm:px-7 low:flex-none low:overflow-visible low:pb-7 max-sm:flex-none max-sm:overflow-visible max-sm:pb-7 short-480:pb-3"
        >
          {/* one list, the paths as rows between hairlines (they were eight boxes in a box). the
              one cream button is on the likeliest start: a path left part way, or else the first */}
          {carryOn.length > 0 && (
            <>
              <h2 className="eyebrow path-group mb-1">Carry on</h2>
              <ul className="path-list">
                {carryOn.map((c, i) => (
                  <PathRow key={c.id} card={c} primary={i === 0} onStart={(from) => start(c, from)} />
                ))}
              </ul>
              {others.length > 0 && <h2 className="eyebrow path-group mb-1 mt-5">Other paths</h2>}
            </>
          )}
          <ul className="path-list">
            {others.map((c, i) => (
              <PathRow key={c.id} card={c} primary={carryOn.length === 0 && i === 0} onStart={(from) => start(c, from)} />
            ))}
          </ul>
        </div>
        </div>

        <div className="shrink-0 px-5 pb-3 sm:px-7 sm:pb-6">
          <div className="rule-ticks" />
          {/* the other ways on, in plain words: the cream button above is the one to press. on a
              phone only the first and the last, on one line: the two sheets between them are in the
              menu, and a second row took the paths' room */}
          <div className="-ml-2 mt-2.5 flex items-center gap-x-1 text-[13px]">
            {/* from the opening it ends it, and the reading comes back. closing the paths any other
                way (the cross, Escape) goes back to the opening's offer */}
            <button type="button" onClick={app.opening ? () => leaveFor(onExplore) : exit.close} className="btn-ghost tap rounded-[6px] px-2 py-1.5 font-medium text-ink">
              Just let me explore
            </button>
            <button type="button" onClick={() => leaveFor(onGlance)} className="btn-ghost tap hidden rounded-[6px] px-2 py-1.5 text-ink-dim sm:block">
              Rome at a glance
            </button>
            <button type="button" onClick={() => leaveFor(onMisconceptions)} className="btn-ghost tap hidden rounded-[6px] px-2 py-1.5 text-ink-dim sm:block">
              Common mistakes
            </button>
            <button type="button" onClick={() => leaveFor(onSurprise)} className="btn-ghost tap -mr-2 ml-auto inline-flex items-center gap-1.5 rounded-[6px] px-2 py-1.5 text-ink-dim">
              Surprise me
              <ArrowGlyph dir="right" size={10} />
            </button>
          </div>

          {/* the menu's footnote, in the same words and at the same scale */}
          <p className="mt-2 text-[12px] leading-relaxed text-ink-dim sm:mt-3.5">
            Maintained by <AuthorLink />
          </p>
        </div>
      </div>
    </Veil>
  );
}

function PathRow({ card, primary, onStart }: { card: Card; primary: boolean; onStart: (fromStop: number) => void }) {
  const { title, pitch, stops, minutes, from, to, at, partWay, walked } = card;
  return (
    <li>
      {/* a path part way resumes where it stopped; one walked to its end starts again. the whole
          row is the button; its cream word is only the mark of the likeliest one */}
      <button
        type="button"
        onClick={() => onStart(partWay ? at : 0)}
        className="path-row group grid w-full gap-x-7 gap-y-2.5 py-3.5 text-left sm:grid-cols-[minmax(0,1fr)_minmax(150px,190px)] sm:items-center"
      >
        <span className="min-w-0">
          <span className="block text-balance text-[17px] leading-snug text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '-0.014em' }}>
            {title}
          </span>
          <span className="prose-body mt-0.5 line-clamp-2 block text-pretty text-[13px] leading-snug text-ink-dim">{pitch}</span>
          <span className="tnum mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] leading-snug text-ink-dim">
            <span aria-hidden="true">Path {figure(card.n)}</span>
            <span className="sr-only">Path {card.n + 1}.</span>
            <span aria-hidden="true">·</span>
            {partWay ? (
              <span className="font-medium text-ink">
                Stopped at {at + 1} of {stops.length}
              </span>
            ) : (
              <span>
                {stops.length} stops, about {minutes} minutes
              </span>
            )}
            {walked && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-patina">Walked</span>
              </>
            )}
            {card.stories.length > 0 && <StoryCoins stories={card.stories} />}
          </span>
        </span>
        <span className="flex flex-col gap-2.5">
          {primary && (
            <span className="btn-primary inline-flex h-8 items-center self-start rounded-full px-4 text-[13px] font-semibold sm:self-end">
              {partWay ? 'Carry on' : 'Start'}
            </span>
          )}
          <span className="block w-full">
            {/* on the timeline's own scale, so the slice is visible before choosing; filled as far
                as the stop it was left at */}
            <SpanBar from={from} to={to} upTo={partWay ? EVENTS[stops[at]].year : undefined} />
            {/* said as a span: set at the bar's two ends, the years read as the ends of its scale */}
            <span className="tnum mt-1.5 block text-[12px] leading-snug text-ink-dim">
              {formatSpan(from, to)}
            </span>
          </span>
        </span>
      </button>
      {/* close under its row, its reach growing only downward (reach-down, dialogs.css): a reach
          centred on it took the row's bottom edge */}
      {partWay && (
        <div className="-mt-1.5 flex justify-end">
          <button
            type="button"
            onClick={() => onStart(0)}
            aria-label={`Start over from the first stop of ${title}`}
            className="btn-ghost tap reach-down mb-2.5 rounded-[6px] px-2 py-1 text-[12px] text-ink-dim hover:text-ink"
          >
            Start over
          </button>
        </div>
      )}
    </li>
  );
}

// the stories a path passes: the first few coins, overlapping like a short stack, and how many.
// the coins are pictures of the names, so the words carry it for a screen reader
const COINS = 5;
function StoryCoins({ stories }: { stories: StoryOffer[] }) {
  const n = stories.length;
  return (
    // on a phone the stories take a line of their own, which never starts with the dot
    <span className="inline-flex items-center gap-1.5 max-sm:basis-full" title={stories.map((s) => s.name).join(', ')}>
      <span aria-hidden="true" className="max-sm:hidden">
        ·
      </span>
      <span className="flex shrink-0 -space-x-1" aria-hidden="true">
        {stories.slice(0, COINS).map((s) => (
          <img key={s.id} src={coinSrc(s.id)} alt="" width={16} height={16} loading="lazy" className="h-4 w-4 rounded-full ring-[1.5px] ring-panel" />
        ))}
      </span>
      <span>{n === 1 ? `${stories[0].name}’s story on the way` : `${n} rulers’ stories on the way`}</span>
    </span>
  );
}
