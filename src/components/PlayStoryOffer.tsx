// playback holding at a story (useAppState, playOffer): the ruler's story offered in the path
// row's place while history waits a few seconds, and then goes on by itself. the same size and
// glass as the path bar, and like it only the way that moves you on is gold: here that is the
// story, since it is what the wait is for. 'Keep going' fills as the wait runs out, and stands
// while a pointer rests on the offer or focus is inside it

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { StoryOffer } from '../lib/rulerIndex';
import { preloadStory } from '../lib/rulers';
import { coinSrc } from '../lib/pathStories';
import { OfferWords } from './TourBar';
import { useApp } from '../lib/useAppState';
import { ArrowGlyph, CloseGlyph } from './ui';

interface Props {
  offer: StoryOffer;
  /** how long the wait is in all and when it began (performance.now), once known */
  wait: { ms: number; began: number } | null;
  /** the wait is running: false under a pointer, with focus inside, or while playback is stopped */
  running: boolean;
  onWatch: () => void;
  onKeepGoing: () => void;
  /** Stop here: playback stops at this event and the offer goes */
  onClose: () => void;
  /** a pointer is over the offer or focus is inside it */
  onHold: (on: boolean) => void;
  onHeight?: (h: number) => void;
}

export default function PlayStoryOffer({ offer, wait, running, onWatch, onKeepGoing, onClose, onHold, onHeight }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !onHeight) return;
    const measure = () => onHeight(Math.round(el.offsetHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      onHeight(0);
    };
  }, [onHeight]);
  // whatever takes it away, focus would fall to the page with it: play is where it waits (the
  // dock's button, or the rail's on a phone)
  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      if (el?.contains(document.activeElement)) document.querySelector<HTMLElement>('[data-play], [data-play-rail]')?.focus({ preventScroll: true });
    };
  }, []);
  // a mouse resting on it, or focus inside it: the wait stands. a finger is neither (its press
  // is its answer), so a touch never holds it
  const over = useRef(false);
  const within = useRef(false);
  const tell = () => onHold(over.current || within.current);
  useEffect(() => () => onHold(false), [onHold]);
  return (
    <div
      ref={ref}
      role="group"
      aria-label={`${offer.name}’s story, offered while history plays`}
      // Escape from inside it is 'Stop here', as Escape puts the opening's card away
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.stopPropagation();
        onClose();
      }}
      // a mouse that moves on it, not one the offer appeared under: that one would hold it for good
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || over.current) return;
        over.current = true;
        tell();
      }}
      onPointerLeave={() => {
        over.current = false;
        tell();
      }}
      onFocus={() => {
        within.current = true;
        tell();
      }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
        within.current = false;
        tell();
      }}
      className="glass path-bar tour-arrive z-20 flex w-full max-w-2xl flex-wrap items-center short:@sm:flex-nowrap short-340:flex-nowrap justify-end gap-x-2 gap-y-0.5 rounded-[22px] py-1.5 pl-2 pr-2 text-ink-dim @max-[230px]:gap-x-1 @md:gap-x-3"
    >
      {/* in a narrow bar (a phone) the story has the first row to itself, so its name is whole; on a
          phone on its side, where two rows lay on the timeline, one row wherever it is wide enough,
          and at any width under its browser's bars. in the narrowest the words take two lines of their
          own, and the coin its leave */}
      <button
        type="button"
        onClick={onWatch}
        onPointerEnter={() => preloadStory(offer.id)}
        onPointerDown={() => preloadStory(offer.id)}
        onFocus={() => preloadStory(offer.id)}
        className="rc-primary tap flex min-w-0 shrink basis-full items-center gap-2 rounded-full py-1 pl-1 pr-3 text-left text-[12.5px] font-semibold short:@sm:grow short:@sm:basis-auto short-340:grow short-340:basis-auto @max-[230px]:pl-3 @md:grow-0 @md:basis-auto"
      >
        <img src={coinSrc(offer.id)} alt="" width={24} height={24} className="h-6 w-6 shrink-0 rounded-full @max-[230px]:hidden" />
        <span className="min-w-0 truncate @max-[230px]:line-clamp-2 @max-[230px]:whitespace-normal @max-[230px]:leading-tight">
          <OfferWords offer={offer} />
        </span>
      </button>
      <span className="hidden flex-1 @md:block" aria-hidden="true" />
      <button type="button" onClick={onKeepGoing} title="Keep going" className="dlg-btn tap relative isolate flex min-h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[12.5px] @max-[230px]:px-2">
        {/* the wait, filling: clipped to the pill by a box of its own, so the finger's reach
            (.tap) is not clipped with it */}
        {wait && (
          <span className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-full" aria-hidden="true">
            <WaitFill key={offer.id} wait={wait} running={running} />
          </span>
        )}
        <span className="short:@sm:@max-md:sr-only short-340:@max-md:sr-only">Keep going</span>
        <ArrowGlyph dir="right" size={10} />
      </button>
      <button type="button" onClick={onClose} className="btn-ghost tap flex h-8 w-8 shrink-0 items-center justify-center rounded-full" aria-label="Stop here" title="Stop here">
        <CloseGlyph size={11} />
      </button>
    </div>
  );
}

function WaitFill({ wait, running }: { wait: { ms: number; began: number }; running: boolean }) {
  // how far in the wait already was when this drew (the offer's code can arrive a moment after
  // the wait began), read once: read again on a later render it would restart the fill
  const [gone] = useState(() => Math.max(0, performance.now() - wait.began));
  // the length again as a variable: the global reduced-motion rule cuts every animation short, and the
  // stepped fill there takes its length back from this
  const style = { animationDuration: `${wait.ms}ms`, animationDelay: `-${gone}ms`, animationPlayState: running ? 'running' : 'paused', '--wait': `${wait.ms}ms` } as CSSProperties;
  return <span className="offer-fill" style={style} />;
}

// how fast history plays, offered beside the pause button while it plays (the menu has it too).
// the three speeds by name, the one in use lit
const SPEEDS = [
  [2500, 'Brisk'],
  [4000, 'Steady'],
  [6500, 'Slow'],
] as const;

export function PlaySpeed() {
  const app = useApp();
  const ref = useRef<HTMLDivElement>(null);
  // it goes when play stops: focus inside it goes to play, not to the page
  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      if (el?.contains(document.activeElement)) document.querySelector<HTMLElement>('[data-play]')?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div ref={ref} role="group" aria-label="Play speed" className="glass tour-arrive pointer-events-auto flex h-8 shrink-0 items-center gap-0.5 rounded-full p-[3px]">
      {SPEEDS.map(([ms, name]) => (
        <button
          key={ms}
          type="button"
          onClick={() => app.setPlayMs(ms)}
          aria-pressed={app.playMs === ms}
          className={`play-speed tap h-full rounded-full px-2.5 text-[12px] leading-none ${app.playMs === ms ? 'font-medium text-ink underline decoration-accent decoration-2 underline-offset-4' : 'text-ink-dim'}`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
