// a first visit's opening: the planet has the window to itself for a moment, then this says what
// the place is and offers three ways in: the first path from its first stop, the paths, or a look
// of one's own. not a dialog: the globe stays live under it, to turn and to press (and while it
// waits, Rome grows on it: useRomeGrows). a path, 'Explore on my own', Escape or any move to
// another event ends the opening (useAppState)

import { useEffect, useLayoutEffect, useRef } from 'react';
import { STORY_COUNT_WORDS } from '../lib/pathStories';
import { useRomeGrowsOver } from '../lib/useRomeGrows';
import type { StoryOffer } from '../rulers/offers';
import { WatchStory } from './StoryCard';
import { ArrowGlyph } from './ui';

interface Props {
  /** up, or still waiting for the planet's moment (laid out and measured all the same) */
  shown: boolean;
  /** where the shell puts it */
  place: React.CSSProperties;
  /** Rome will grow on the globe behind it (there is a globe, and motion is welcome): it says so */
  grows: boolean;
  /** its height, so the globe can frame itself above it */
  onHeight: (h: number) => void;
  /** the first path, from its first stop */
  onBegin: () => void;
  onPaths: () => void;
  onExplore: () => void;
  /** words for the app's live region: the offer is said once as it comes up */
  onSay?: (text: string) => void;
  /** the story behind what the globe shows, once the stories' index is here */
  story?: StoryOffer | null;
  onStory?: (id: string) => void;
  /** a desktop's: the title at its full size, at the low left */
  hero?: boolean;
}

const TITLE = 'The story of Rome, on a globe';
const WHERE = 'From the first huts above the Tiber to the end of the western empire, the globe turns to each place in its year.';
const STORIES = `${STORY_COUNT_WORDS} rulers have an animated story along the way.`;
// for someone who reads the card before looking up: what is happening on the globe meanwhile
const GROWS = 'Behind this card, Rome grows in gold from one town to the whole Mediterranean.';

export default function Opening({ shown, place, grows: mayGrow, onHeight, onBegin, onPaths, onExplore, onSay, story, onStory, hero = false }: Props) {
  // true only while the run is still to come, running or at its rest: once a hand has stopped it
  // the map behind is the open event's, with no gold on it, and the card no longer says otherwise.
  // the card stands on its foot, so losing the sentence lowers its top and its buttons stay where
  // the pointer that stopped the run is about to press
  const over = useRomeGrowsOver();
  const grows = mayGrow && !over;
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => onHeight(Math.round(el.offsetHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      onHeight(0);
    };
  }, [onHeight]);

  // the offer is hidden from a screen reader until it is up, then comes up without a word: it is
  // said once, as the path row's offer is
  const said = useRef(false);
  useEffect(() => {
    if (!shown || said.current) return;
    said.current = true;
    onSay?.(`${TITLE}. ${WHERE} ${STORIES}${grows ? ` ${GROWS}` : ''} Start at the beginning, choose a path, or explore on your own.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, onSay]);

  // Escape is a choice too: the reader would rather look around. only while it is up and Escape
  // has nothing else to close: a dialog (the paths themselves close on it and hand back to this),
  // a card on the globe. that is seen before anything closes, as the app's own Escape sees it
  useEffect(() => {
    if (!shown) return;
    let busy = false;
    const see = (e: KeyboardEvent) => {
      if (e.key === 'Escape') busy = !!document.querySelector('[aria-modal="true"], [role="dialog"]:not(.reader-sheet), .globe-tip, .rc-peek');
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onExplore();
    };
    window.addEventListener('keydown', see, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', see, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [shown, onExplore]);

  // no box: a title, what the place is, one cream way in and the others as plain words, standing
  // in a pool of the dark the interface stands in (shell.css)
  return (
    <section
      ref={ref}
      aria-labelledby="opening-title"
      data-shown={shown ? '' : undefined}
      // until it is up it is laid out (the globe frames itself beside it) but out of reach
      inert={!shown}
      className={`opening pointer-events-auto absolute z-30 ${hero ? 'opening-hero' : ''}`}
      style={place}
    >
      <h2 id="opening-title" className="opening-title text-ink">
        {TITLE}
      </h2>
      {/* on a short screen the planet needs the room more than where the story runs or what the
          globe is doing, and on a phone held sideways more than any sentence: the title and the
          buttons say enough */}
      <p className="opening-dek text-pretty text-ink-dim short-480:hidden">
        <span className="low-700:hidden">{WHERE} </span>
        {STORIES}
        {grows && <span className="low-700:hidden"> {GROWS}</span>}
      </p>
      <div className="opening-ways flex flex-wrap items-center gap-x-1 gap-y-2">
        <button type="button" onClick={onBegin} className="btn-primary tap inline-flex h-11 items-center gap-2 rounded-full pl-5 pr-4 font-medium">
          Start at the beginning
          <ArrowGlyph dir="right" size={10} />
        </button>
        <button type="button" onClick={onPaths} className="opening-way tap h-11 rounded-full px-4">
          Choose a path
        </button>
        <button type="button" onClick={onExplore} className="opening-way tap h-11 rounded-full px-4">
          Explore on my own
        </button>
      </div>
      {/* the quickest way to the stories, which a first visit otherwise met two menus deep: the one
          behind what the globe shows. its room is kept while the index comes, so
          the card never grows under the globe that framed itself above it */}
      {onStory && (
        <div className="opening-story [@media(max-height:620px)]:hidden">
          {story ? <WatchStory offer={story} onPlay={() => onStory(story.id)} /> : <div className="min-h-[44px]" aria-hidden="true" />}
        </div>
      )}
    </section>
  );
}
