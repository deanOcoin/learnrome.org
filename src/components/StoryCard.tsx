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
 * words. 'again' once the story has been watched, where the card stood
 */
export function WatchStory({ offer, onPlay, className = '', again = false }: { offer: StoryOffer; onPlay: () => void; className?: string; again?: boolean }) {
  return (
    <button type="button" onClick={onPlay} {...warm(offer.id)} className={`${ROW} ${className}`}>
      <RowWords offer={offer} again={again} />
    </button>
  );
}

const ROW = 'group flex min-h-[44px] w-full items-center gap-3 rounded-xl text-left';

function RowWords({ offer, again }: { offer: StoryOffer; again: boolean }) {
  return (
    <>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent transition-colors group-hover:border-accent/75 group-hover:bg-accent/20">
        <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3.4 1.6v8.8L10.4 6Z" fill="currentColor" />
        </svg>
      </span>
      <span className="text-[14px] leading-snug text-ink underline-offset-[3px] group-hover:underline">
        Watch {offer.name}’s story{again ? ' again' : ''}
        <span className="tnum text-ink-dim" aria-hidden="true">
          , {storyMinutes(offer.minutes)}
        </span>
        <span className="sr-only">, {minutesSaid(offer.minutes)}</span>
      </span>
    </>
  );
}

// the card's height, kept while the rulers' index is on its way so nothing under it moves when it
// comes; the watched row's is the quiet row's own
export const CARD_H = 64;
export const ROW_H = 44;

/**
 * the story an entry offers, high in the reading: the ruler's coin, what pressing does, how long it
 * takes and how it is told. left part way, the same card carries on from where it was left, and
 * says from where. once watched to its end it is the quiet row, 'Watch Trajan's story again'
 */
export function StoryCard({ offer, watched, onPlay, className = '' }: { offer: StoryOffer; watched: boolean; onPlay: () => void; className?: string }) {
  // where the story was left (watchLog.ts keeps a place only well inside a story), or null
  const place = useStoryPlaces().get(offer.id) ?? null;
  // the card and the quiet row it becomes are one button, not two: a story opened from the card
  // and watched to its end closes onto the row, and the focus goes back to what opened it only
  // if that is still in the page
  if (watched && place === null)
    return (
      <button type="button" onClick={onPlay} {...warm(offer.id)} className={`${ROW} ${className}`}>
        <RowWords offer={offer} again />
      </button>
    );
  return (
    <button
      type="button"
      onClick={onPlay}
      {...warm(offer.id)}
      // a container, so the card fits its words to its own width and not the window's: a phone's
      // reading is narrower than a narrow desktop reader. under 360 px the play mark goes (the
      // whole card is the button), and the words have its room
      className={`story-card surface-accent group @container flex w-full items-center gap-3 rounded-[14px] pl-2.5 pr-3 text-left ${className}`}
      style={{ height: CARD_H }}
    >
      <StoryCoin id={offer.id} size={42} />
      <span className="min-w-0 flex-1">
        {/* never cut: a long name takes a second line ("Carry on Romulus Augustulus’s story" in a
            340 px reader), which the card's height has room for at this leading, and "story" is
            always there to say what the card is */}
        <span className="line-clamp-2 text-[15px] font-semibold leading-[1.2] tracking-[-0.006em] text-ink">
          {place === null ? 'Watch' : 'Carry on'} {offer.name}’s story
        </span>
        <span className="mt-0.5 block truncate text-[12.5px] leading-snug text-ink-dim">
          {place !== null && (
            <>
              <span className="tnum" aria-hidden="true">
                from {placeShown(place)},{' '}
              </span>
              <span className="sr-only">, from {placeSaid(place)}</span>
            </>
          )}
          <span className="tnum" aria-hidden="true">
            {storyMinutes(offer.minutes)}
          </span>
          <span className="sr-only">, {minutesSaid(offer.minutes)}</span>
          {place === null && offer.told && `, ${offer.told}`}
        </span>
      </span>
      <span aria-hidden="true" className="story-card-play flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-accent @max-[360px]:hidden">
        <svg width="11" height="11" viewBox="0 0 12 12">
          <path d="M3.4 1.6v8.8L10.4 6Z" fill="currentColor" />
        </svg>
      </span>
    </button>
  );
}

/** the card's room while the index is on its way: the same box, empty and quiet */
export function StoryCardRoom({ watched, className = '' }: { watched: boolean; className?: string }) {
  return <div aria-hidden="true" className={`${watched ? '' : 'story-card-room rounded-[14px]'} ${className}`} style={{ height: watched ? ROW_H : CARD_H }} />;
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
