import { useState } from 'react';
import { preloadPlayer, preloadStory, storyMinutes } from '../lib/rulers';
import type { StoryOffer } from '../lib/rulerIndex';
import { useStoryPlaces } from '../lib/watchLog';

// the ways from the reading to a ruler's story: the card high in an entry that offers one (the
// same card says 'Carry on' while the story stands left part way), the quiet row it becomes once
// the story has been watched to its end, and the coins at the start of an era. the
// coin is the picture the site already strikes for each ruler (/rulers/<id>/coin-small.svg, built
// with the reading pages), an <img>, so nothing of the roster or the stage comes with it

const minutesSaid = (m: number) => (m === 1 ? 'a minute' : `${m} minutes`);
// a place in a story as its time bar says it (1:46), and as it is said aloud
const placeShown = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const placeSaid = (s: number) => {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return [m ? `${m} minute${m === 1 ? '' : 's'}` : '', r || !m ? `${r} second${r === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ');
};

/** a ruler's coin; a plain disc where the picture won't come (an old cache, no connection) */
export function StoryCoin({ id, size, className = '' }: { id: string; size: number; className?: string }) {
  const [lost, setLost] = useState(false);
  return lost ? (
    <span aria-hidden="true" className={`story-coin-lost inline-block shrink-0 rounded-full ${className}`} style={{ width: size, height: size }} />
  ) : (
    <img
      src={`/rulers/${id}/coin-small.svg`}
      alt=""
      width={size}
      height={size}
      decoding="async"
      // after the page's own files: a coin is never what a reader is waiting for
      fetchPriority="low"
      draggable={false}
      onError={() => setLost(true)}
      className={`story-coin shrink-0 rounded-full ${className}`}
    />
  );
}

// a press anywhere on the way in asks for the player's code first, so it lands on code already
// here, and for the one story it leads to with its drawings. in a row of several (an era's coins) a
// pointer passing over asks for the player alone, and the press for the story
const warm = (id: string, many = false) => {
  const story = () => preloadStory(id);
  return { onPointerEnter: many ? preloadPlayer : story, onPointerDown: story, onFocus: many ? preloadPlayer : story };
};

/**
 * one quiet row that plays a ruler's story: the play mark the dock's play button has, and the
 * words. 'again' once the story has been watched. the opening's offer and the reading's are this
 * same row (a bordered card with a coin in the reading made the one offer two things)
 */
export function WatchStory({ offer, onPlay, className = '', again = false }: { offer: StoryOffer; onPlay: () => void; className?: string; again?: boolean }) {
  return (
    <button type="button" onClick={onPlay} {...warm(offer.id)} className={`${ROW} ${className}`}>
      <RowWords offer={offer} again={again} />
    </button>
  );
}

const ROW = 'group flex min-h-[44px] w-full items-center gap-3 rounded-xl text-left';

/**
 * the row's play ring and words: 'Watch Trajan’s story, 5 min', 'Carry on Trajan’s story, from
 * 1:46' where it was left part way, 'Watch Trajan’s story again' once seen to its end. `told`
 * adds how it is told after its length, where there is room for it (the reading)
 */
function RowWords({ offer, again, place = null, told = false }: { offer: StoryOffer; again: boolean; place?: number | null; told?: boolean }) {
  return (
    <>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/40 text-ink transition-colors group-hover:border-ink group-hover:bg-ink/10">
        <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3.4 1.6v8.8L10.4 6Z" fill="currentColor" />
        </svg>
      </span>
      <span className="min-w-0 text-pretty text-[14px] leading-snug text-ink underline-offset-[3px] group-hover:underline">
        {place !== null ? 'Carry on' : 'Watch'} {offer.name}’s story{again && place === null ? ' again' : ''}
        {place !== null ? (
          <>
            <span className="tnum text-ink-dim" aria-hidden="true">
              , from {placeShown(place)}
            </span>
            <span className="sr-only">, from {placeSaid(place)}</span>
          </>
        ) : (
          <>
            <span className="tnum text-ink-dim" aria-hidden="true">
              , {storyMinutes(offer.minutes)}
              {told && !again && offer.told ? `, ${offer.told}` : ''}
            </span>
            <span className="sr-only">
              , {minutesSaid(offer.minutes)}
              {told && !again && offer.told ? `, ${offer.told}` : ''}
            </span>
          </>
        )}
      </span>
    </>
  );
}

// the row's height, kept while the rulers' index is on its way so nothing under it moves when it
// comes: a reading wide enough says it on one line, a phone's may take two
export const ROW_H = 44;

/**
 * the story an entry offers, high in the reading: the opening's row, with how the story is told.
 * left part way, the same row carries on from where it was left, and says from where; once
 * watched to its end it offers it again
 */
export function StoryCard({ offer, watched, onPlay, className = '' }: { offer: StoryOffer; watched: boolean; onPlay: () => void; className?: string }) {
  // where the story was left (watchLog.ts keeps a place only well inside a story), or null
  const place = useStoryPlaces().get(offer.id) ?? null;
  // one button whatever it says: a story opened from it and watched to its end closes onto the same
  // button, and the focus goes back to what opened it only if that is still in the page
  return (
    <button type="button" onClick={onPlay} {...warm(offer.id)} className={`${ROW} ${className}`}>
      <RowWords offer={offer} again={watched} place={place} told />
    </button>
  );
}

/** the row's room while the index is on its way: empty, the row's own height */
export function StoryCardRoom({ className = '' }: { watched?: boolean; className?: string }) {
  return <div aria-hidden="true" className={className} style={{ height: ROW_H }} />;
}

/**
 * the era's rulers who have a story, at its opening: a coin and a name each, a press plays it. on a
 * phone one row that scrolls sideways, so the band stays the height it was
 */
/** what the era's row needs of a story, known at first paint (ERA_STORIES) */
export type EraStory = Pick<StoryOffer, 'id' | 'name' | 'minutes'>;

export function EraStories({ offers, watched, onPlay, top }: { offers: readonly EraStory[]; watched: ReadonlySet<string>; onPlay: (id: string) => void; top: boolean }) {
  const places = useStoryPlaces();
  if (!offers.length) return null;
  return (
    <div className={`era-stories mt-2 flex items-center gap-x-1.5 ${top ? 'flex-wrap' : 'era-stories-row'}`}>
      <span className="mr-0.5 shrink-0">{offers.length === 1 ? 'A ruler’s story' : 'Rulers’ stories'}</span>
      {offers.map((o) => (
        <button key={o.id} type="button" onClick={() => onPlay(o.id)} {...warm(o.id, true)} className="chip-hit era-story inline-flex shrink-0 items-center gap-1.5 rounded-full py-px pl-px pr-2 text-[11.5px] font-medium">
          <StoryCoin id={o.id} size={18} />
          <span className="whitespace-nowrap">{o.name}</span>
          <span className="sr-only">
            : watch the story, {minutesSaid(o.minutes)}
            {places.has(o.id) ? `, left at ${placeSaid(places.get(o.id)!)}` : watched.has(o.id) ? ', watched' : ''}
          </span>
        </button>
      ))}
    </div>
  );
}
