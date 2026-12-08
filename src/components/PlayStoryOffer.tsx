// playback paused at a story (useAppState, playOffer): the ruler's story offered in the path row's
// place, with the way on. the same size and glass as the path bar, and like it only the way that
// moves you on is gold: here that is the story, since stopping for it is the point

import { useLayoutEffect, useRef } from 'react';
import type { StoryOffer } from '../lib/rulerIndex';
import { preloadStory, storyMinutes } from '../lib/rulers';
import { coinSrc, watchWords } from '../lib/pathStories';
import { ArrowGlyph, CloseGlyph } from './ui';

interface Props {
  offer: StoryOffer;
  onWatch: () => void;
  onKeepGoing: () => void;
  onClose: () => void;
  onHeight?: (h: number) => void;
}

export default function PlayStoryOffer({ offer, onWatch, onKeepGoing, onClose, onHeight }: Props) {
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
  // whatever takes it away, focus would fall to the page with it: play is where it waits
  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      if (el?.contains(document.activeElement)) document.querySelector<HTMLElement>('[data-play]')?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div
      ref={ref}
      role="group"
      aria-label={`Playback paused: ${offer.name}’s story`}
      // Escape from inside it is 'Not now', as Escape puts the opening's card away
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.stopPropagation();
        onClose();
      }}
      className="glass path-bar tour-arrive z-20 flex w-full max-w-2xl flex-wrap items-center gap-x-2 gap-y-1 rounded-[22px] py-1.5 pl-2 pr-2 text-ink-dim @md:gap-x-3"
    >
      <button
        type="button"
        onClick={onWatch}
        onPointerEnter={() => preloadStory(offer.id)}
        onPointerDown={() => preloadStory(offer.id)}
        onFocus={() => preloadStory(offer.id)}
        className="btn-accent tap flex min-w-0 shrink items-center gap-2 rounded-full border border-accent/45 bg-accent/12 py-1 pl-1 pr-3 text-left text-[12.5px] font-medium text-accent"
      >
        <img src={coinSrc(offer.id)} alt="" width={24} height={24} className="h-6 w-6 shrink-0 rounded-full" />
        <span className="min-w-0 truncate">
          {watchWords(offer)}
          <span className="tnum font-normal text-ink-dim" aria-hidden="true">
            , {storyMinutes(offer.minutes)}
          </span>
          <span className="sr-only">, {offer.minutes} minutes</span>
        </span>
      </button>
      <span className="flex-1" aria-hidden="true" />
      <button type="button" onClick={onKeepGoing} className="dlg-btn tap flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[12.5px]">
        Keep going
        <ArrowGlyph dir="right" size={10} />
      </button>
      <button type="button" onClick={onClose} className="btn-ghost tap flex h-8 w-8 shrink-0 items-center justify-center rounded-full" aria-label="Not now" title="Not now">
        <CloseGlyph size={11} />
      </button>
    </div>
  );
}
