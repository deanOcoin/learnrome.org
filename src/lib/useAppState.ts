// all app state in one place so the desktop and mobile shells are pure presentation

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { EVENTS, eventIndexById } from '../data/events';
import { listen, releaseSound } from './listening';
import { usePrefetchNeighbours } from './prose';
import { buildControlTimeline } from './resolveControl';
import { TOURS } from '../data/tours';
import { snapToEvent } from './dateParser';
import { ERAS, type RegionId, type Tag } from '../types';
import type { ReadingDepth } from '../components/EventPanel';
import { readStored, removeStored, writeStored } from './storage';
import { markRead } from './readLog';
import { pushRecent } from './recent';
import { noteTourStop, restartTour, tourFurthest } from './tourMemory';
import { landingTime, reportNextStep } from './landing';
import { readingTop } from './readingPlace';
import { keepFocus } from './keepFocus';
import {
  NO_LAYERS,
  PAGE,
  addressFor,
  entriesOver,
  entryAway,
  entryHeight,
  entryKept,
  entryOf,
  entryTop,
  entryTour,
  isPage,
  layerDepth,
  layersOf,
  leftEntry,
  mendEntry,
  openOn,
  planLayers,
  resolveEventId,
  resolveRulerId,
  rulersAddressed,
  sameLayers,
  stepBack,
  tryEntry,
  withOpen,
  writeEntry,
  type Away,
  type EntryState,
  type Layers,
  type Sheet,
} from './address';
import { lensDue, lensOpen, requestLens, subscribeLens } from './lensBridge';
import { sheetClosing } from './useExit';
import type { CardTarget } from './globeCard';
import type { GlobeStoryPort } from '../globe/storyTypes';
import { loadRulerIndex, useRulerIndex } from './rulers';
import type { StoryOffer } from './rulerIndex';
import { seedSearch } from './searchSeed';
import { restStop, restStepFrom } from './useRomeGrows';

const LS_LAST = 'learnrome:last-event';
const LS_DEPTH = 'learnrome:depth';
const LS_VISITED = 'learnrome:visited';

// position is derived from the current event, never stored, so it can't drift
// when the scrubber, palette or region history moves the event instead
export interface TourState {
  tourId: string;
}

/**
 * how the reader came to the open event: from which index (-1 on arrival), and by what kind of
 * move. 'step' is next/previous (arrows, swipes, a tour's next stop), 'play' playback, 'scrub' the
 * rest of a timeline drag after its first move (it keeps the index the drag started from),
 * 'history' the browser's Back and Forward, 'start' the page opening or a path beginning,
 * 'return' the way back to the reader's place, and 'jump' anything else (the timeline, search, a
 * link in the reading, Home and End)
 */
export interface Arrival {
  from: number;
  by: 'start' | 'step' | 'play' | 'scrub' | 'jump' | 'history' | 'return';
}

/**
 * an entry's state with one thing taken out of it, or null when nothing is left. how far down the
 * reading was goes too: it is written again as the entry is left, and an entry over the event's own
 * that has lost it says the two no longer agree (writeMove)
 */
function entryWithout(key: keyof EntryState): EntryState | null {
  const rest = { ...entryState() };
  delete rest[key];
  delete rest.top;
  return Object.keys(rest).length ? rest : null;
}

// the entry the browser is on, read through address.ts, which trusts nothing in it
function entryState(): EntryState {
  return entryOf(window.history.state);
}

export interface GlobeRequest {
  /** where to look; leave it out with home set to show the whole world */
  at?: [number, number];
  home?: boolean;
  /** back to the open event, as the globe framed it when it opened */
  event?: boolean;
  /** earth radii from the surface, roughly how far in to come */
  distance?: number;
  /** with `at`: when the camera lands, raise the globe's card for this place or zone */
  describe?: CardTarget;
  /** with `at`: a second place to hold in view with it (the two ends of a thread) */
  and?: [number, number];
  nonce: number;
}

export const TAG_FILTERS: { value: Tag | 'all'; label: string }[] = [
  { value: 'all', label: 'All events' },
  { value: 'military', label: 'Military' },
  { value: 'constitutional', label: 'Constitutional' },
  { value: 'succession', label: 'Succession' },
  { value: 'economic', label: 'Economy' },
  { value: 'legal', label: 'Law' },
  { value: 'religious', label: 'Religion' },
  { value: 'social', label: 'Society' },
  { value: 'slavery', label: 'Slavery' },
  { value: 'daily-life', label: 'Daily life' },
  { value: 'culture', label: 'Culture' },
  { value: 'spectacle', label: 'Spectacle' },
  { value: 'infrastructure', label: 'Infrastructure' },
];

export function initialIndex(): number {
  const fromUrl = resolveEventId(new URLSearchParams(window.location.search).get('e'));
  if (fromUrl >= 0) return fromUrl;
  const fromLs = readStored(LS_LAST);
  // read the way the address is, so an event that moved inside another entry opens that entry
  const i = resolveEventId(fromLs);
  return i >= 0 ? i : 0;
}

/**
 * whether a page opens on the first visit's opening: not for a link that names something, an
 * event or the rulers (a shared ruler's link is someone's choice of where to start). a link to an
 * event that isn't there opens search instead (missedLink), never the film
 */
export function opensOnOpening(search: string, visited: boolean): boolean {
  if (rulersAddressed(search)) return false;
  if (new URLSearchParams(search).get('e')) return false;
  return !visited;
}

/**
 * a link to an event that isn't there, as the words search opens with, so the visitor sees what it
 * probably meant: 'caesar-crosses-rubicon' is "caesar crosses rubicon". null for any other address
 */
export function missedLink(search: string): string | null {
  if (rulersAddressed(search)) return null;
  const id = new URLSearchParams(search).get('e');
  if (!id || resolveEventId(id) >= 0) return null;
  // a link with no letters or digits has nothing to offer search. (an accent goes and its letter stays,
  // as search reads them: fuzzy.ts, which is not in the first paint)
  const plain = id.slice(0, 100).normalize('NFD').replace(/\p{M}/gu, '').replace(/\u0131/g, 'i');
  return plain.replace(/[^a-z0-9]+/gi, ' ').trim().toLowerCase() || null;
}

/**
 * the page opens again as a first visit does: the film, then the three ways in. the reading's
 * marks stay, and with them the event the reader was on. '/' and not location.pathname, as the
 * start-over has it: the app only ever lives at the root
 */
export function replayOpening(): void {
  removeStored(LS_VISITED);
  window.location.assign('/');
}

/** whether the event a page opens on is the reader's place from the start (a link, or a returning visitor) */
export function settledAtStart(search: string, visited: boolean): boolean {
  return !!new URLSearchParams(search).get('e') || rulersAddressed(search) || visited;
}

// the rulers' sheet or a story's player playing its exit (useExit marks it): the topmost one is
// the one a move came from
function layerLeaving(): boolean {
  if (typeof document === 'undefined') return false;
  const named = [...document.querySelectorAll('[role="dialog"][aria-label]')];
  const top = named.find((d) => /story$/.test(d.getAttribute('aria-label') ?? '')) ?? named.find((d) => d.getAttribute('aria-label') === 'Rulers');
  return !!top?.hasAttribute('data-leaving');
}

/** what covers the reading: while any of it is up, playback stops, nothing is marked read and the way back waits */
export interface Overlays {
  opening: boolean;
  showLanding: boolean;
  showMisconceptions: boolean;
  showGlance: boolean;
  showAbout: boolean;
  showPalette: boolean;
  showHelp: boolean;
  rulers: unknown;
  story: unknown;
}

export function isCovered(o: Overlays): boolean {
  return o.opening || o.showLanding || o.showMisconceptions || o.showGlance || o.showAbout || o.showPalette || o.showHelp || !!o.rulers || !!o.story;
}

/** how long playback holds at an event that offers a story, on top of the step's own time */
export const OFFER_HOLD_MS = 6000;
/** the least it waits once a pointer has left the offer: it never goes on under the hand that just moved */
export const OFFER_HOLD_LEAST = 1200;

/**
 * the story a play-through offers on reaching an event: the one the event offers, the first time
 * this play-through meets that ruler (a reign is many events). `offered` is the play-through's
 * memory, and gains the ruler
 */
export function offerOnce(
  stories: { forEvent: (id: string, year: number) => StoryOffer | null },
  event: { id: string; year: number },
  offered: Set<string>
): StoryOffer | null {
  const o = stories.forEvent(event.id, event.year);
  if (!o || offered.has(o.id)) return null;
  offered.add(o.id);
  return o;
}

/**
 * the wait at an offer, as a clock that can be stopped: `left` ms still to run, counted from
 * `since` while it runs (null while a pointer rests on the offer or focus is inside it)
 */
export interface Hold {
  left: number;
  since: number | null;
}
/** a step's own time and the hold on top of it, running from now */
export const holdFor = (stepMs: number, now: number): Hold => ({ left: stepMs + OFFER_HOLD_MS, since: now });
/** the pointer came over the offer: what was left stands */
export const holdStop = (h: Hold, now: number): Hold => (h.since == null ? h : { left: Math.max(0, h.left - (now - h.since)), since: null });
/** it left: the rest runs from now, and never less than a moment */
export const holdGo = (h: Hold, now: number): Hold => (h.since != null ? h : { left: Math.max(OFFER_HOLD_LEAST, h.left), since: now });
/** when playback goes on, or null while the hold stands */
export const holdDue = (h: Hold): number | null => (h.since == null ? null : h.since + h.left);

/**
 * a finger is the main pointer: a phone or a tablet, asked of the device and never the user-agent.
 * there Back closes what is open over the map. with a mouse it goes through the entries, as it
 * always has: an entry for a sheet drops the ones ahead of it, and Forward opened the search again
 * where it had gone on, and the lens and a land's page stand beside the entry and stay as it changes
 */
const TOUCH = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
// (so the lens on a desktop draws nothing here as it opens)
const NOT_HEARD = () => () => undefined;

type Toggle = boolean | ((was: boolean) => boolean);

/** a sheet's place in the list of what is open, as the useState pair it would be on its own */
function useSheet(what: Sheet, open: readonly string[], put: (what: string, on: Toggle) => void) {
  return [open.includes(what), useCallback((on: Toggle) => put(what, on), [what, put])] as const;
}

export function useAppState() {
  const [index, setIndexRaw] = useState(initialIndex);
  const [depth, setDepthRaw] = useState<ReadingDepth>(() => {
    // a stale or corrupted value would otherwise reach the panel as a depth it doesn't know
    const d = readStored(LS_DEPTH);
    return d === 'brief' || d === 'full' ? d : 'full';
  });
  // what is open over the map besides the rulers and a story, in the order it was opened: the
  // sheets, the key, the time lens, a land's or a power's page in the reading (Layers.open). one
  // list, so the browser's history can follow it and Back closes the last thing opened (followOpen).
  // a reload closes them, as it always has. a link that names no event we can find opens search on
  // its words
  const [open, setOpenRaw] = useState<readonly string[]>(() => {
    const words = missedLink(window.location.search);
    if (words !== null) seedSearch(words);
    return words !== null ? ['search'] : [];
  });
  const openRef = useRef(open);
  const setOpen = useCallback((next: readonly string[]) => {
    openRef.current = next;
    setOpenRaw(next);
  }, []);
  const put = useCallback((what: string, on: Toggle) => setOpen(withOpen(openRef.current, what, typeof on === 'function' ? on(openRef.current.includes(what)) : on)), [setOpen]);
  // one thing is selected at a time: a corpus region or a polity of the wider world
  // clearing either one clears the selection, so jumps, tours, search and Esc let go of a polity too
  const page = open.find(isPage) ?? '';
  const selectedRegion = page.startsWith('land:') ? (page.slice(5) as RegionId) : null;
  const selectedPolity = page.startsWith('power:') ? page.slice(6) : null;
  const setSelectedRegion = useCallback((r: RegionId | null) => put(`land:${r ?? ''}`, r !== null), [put]);
  const setSelectedPolity = useCallback((p: string | null) => put(`power:${p ?? ''}`, p !== null), [put]);
  // a region's or a power's history is open in the reader
  const lookupRef = useRef(false);
  lookupRef.current = !!(selectedRegion || selectedPolity);
  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);
  playingRef.current = playing;
  const indexRef = useRef(index);
  indexRef.current = index;
  const [arrival, setArrival] = useState<Arrival>({ from: -1, by: 'start' });
  // how many times an entry was opened to be read, from a link, a list or the search, the one already open
  // counted too: what stands over the reading makes way for it (AppShell). not a step, nor the timeline
  const [opened, setOpened] = useState(0);
  const toRead = useCallback(() => setOpened((n) => n + 1), []);
  // the kind of the next move, set by the callers that know it just before they call setIndex
  const moveKind = useRef<Arrival['by']>('jump');
  // the reader's place while they look elsewhere (kept in the history entry, so a reload keeps it)
  const [away, setAway] = useState<Away | null>(() => entryAway(window.history.state, EVENTS[initialIndex()].id));
  const awayRef = useRef(away);
  awayRef.current = away;
  // wherever the reader is and not looking away, that is their place, with one exception: the
  // event a first visit opens on. nobody chose it and nobody has read it, so a hop away in the
  // first moments isn't a look from anywhere ('Back to Iron Age Villages' on a newcomer's first
  // press would be noise). it counts once it has been in view a few seconds (below, where the
  // welcome covering it is known), and so does every event after it
  const settled = useRef(settledAtStart(window.location.search, !!readStored(LS_VISITED)));
  const openedOn = useRef(index);
  if (index !== openedOn.current) settled.current = true;
  // the stops of the path being walked, for setIndex, which is made before the path is known
  const stopsRef = useRef<ReadonlySet<number> | null>(null);
  const backRef = useRef<() => void>(() => {});
  // after Back or Forward, the place in the reading to return to
  const [restore, setRestore] = useState<{ id: string; top: number } | null>(null);
  const [playMs, setPlayMs] = useState(4000);
  const [showHelp, setShowHelp] = useSheet('help', open, put);
  const [tagFilter, setTagFilter] = useState<Tag | 'all'>('all');
  // a path survives a reload the way the reader's place does: the entry says which one was
  // running (a reload used to drop it, and Back to the stop before would then bring it back)
  const [tour, setTour] = useState<TourState | null>(() => {
    const t = entryTour(window.history.state);
    return t ? { tourId: t } : null;
  });
  // the running path's id, for setIndex and the history entries it writes (set at once by
  // startTour, which calls setIndex before the next render)
  const tourIdRef = useRef<string | null>(null);
  tourIdRef.current = tour?.tourId ?? null;
  // the place a drag along the timeline is a look from, kept for all of its moves
  const dragAnchor = useRef<Away | null>(null);
  // looks the reader has said to forget ('Carry on here'): Back to an entry made during one
  // doesn't bring its way back with it
  const forgotten = useRef(new Set<number>());
  // a first visit opens on the globe, whole, with the reading folded away, and the paths are
  // offered over it (Opening.tsx): the planet is the thing to see first, and the welcome used to
  // cover it. a link that names no event we can find opens search on its words instead (below),
  // rather than dropping you silently on whatever you read last. the opening ends with the reader's first choice: a
  // path, a look of their own, or any move to another event
  const [opening, setOpening] = useState(() => opensOnOpening(window.location.search, !!readStored(LS_VISITED)));
  const endOpening = useCallback(() => setOpening(false), []);
  const [showLanding, setShowLanding] = useSheet('paths', open, put);
  const [showMisconceptions, setShowMisconceptions] = useSheet('mistakes', open, put);
  const [showGlance, setShowGlance] = useSheet('glance', open, put);
  const [showAbout, setShowAbout] = useSheet('about', open, put);
  const [showPalette, setShowPalette] = useSheet('search', open, put);
  // the menu, 'Every event, in order', the stops of the path being walked and the key to the globe,
  // which the shell draws
  const [showMenu, setShowMenu] = useSheet('menu', open, put);
  const [showList, setShowList] = useSheet('list', open, put);
  const [showStops, setShowStops] = useSheet('stops', open, put);
  const [showKey, setShowKey] = useSheet('key', open, put);
  const paletteOpen = useRef(false);
  paletteOpen.current = showPalette;
  // the rulers (the list, or a ruler's page) and a story playing over them: what the address says
  // (?r=, &play), so a link, a reload and the phone's Back all agree with the screen. a story opened
  // from the reading has nothing of the rulers under it (bare)
  const [layers, setLayersRaw] = useState<Layers>(() => layersOf(window.location.search, window.history.state));
  // what the address has open, which is what is drawn, except for a sheet or a player playing its
  // exit after a move away from it: drawn until it has gone, and no longer in the address
  const layersRef = useRef(layers);
  const drawn = useRef(layers);
  const show = useCallback((l: Layers) => {
    if (drawn.current === l) return;
    drawn.current = l;
    setLayersRaw(l);
  }, []);
  // a Back this page asked the browser for (a layer closed by a button, or left by a move) that
  // hasn't landed yet: how high it is to land, and the move's own entry, written from there
  const going = useRef<{ timer: number; to: number; move?: { state: EntryState | null; url: URL } } | null>(null);
  // the globe's story port, from the shell, which holds the globe (storyGlobe)
  const globeSource = useRef<(() => GlobeStoryPort | null) | null>(null);
  // a link to a ruler that names no event, on a browser with no event of its own to open: the
  // reading under the rulers opens in that ruler's time once the roster is in, rather than at
  // 1000 BCE, which is where the reader would be on closing them
  const rulerTime = useRef(!new URLSearchParams(window.location.search).get('e') && !readStored(LS_LAST) && !!(layers.story?.id ?? layers.rulers?.ruler));
  // a request for the globe to look somewhere, from anywhere in the app (search, panels)
  const [globeRequest, setGlobeRequest] = useState<GlobeRequest | null>(null);
  const requestGlobe = useCallback((r: Omit<GlobeRequest, 'nonce'>) => setGlobeRequest({ ...r, nonce: Date.now() }), []);

  // read once, before this visit marks itself: the welcome's wording doesn't change mid-visit
  const [isFirstVisit] = useState(() => !readStored(LS_VISITED));
  useEffect(() => {
    writeStored(LS_VISITED, '1');
  }, []);

  // every history entry names its event, the first one included, so Back always has somewhere
  // true to land, and an unknown id never stays in the address
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('e', EVENTS[index].id);
    // the event a page opens on counts as read: someone who only followed a shared link comes
    // back to it next time, not to the beginning. stored before the history write, here and
    // below: the write can be refused, and the next visit should still open where this one was
    writeStored(LS_LAST, EVENTS[index].id);
    // the rulers as the app reads them: an r that can't be an id becomes the list, a play with
    // no ruler goes
    writeEntry('replace', window.history.state, addressFor(url.href, layersRef.current));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------------------------------------------------------- the rulers and their stories

  // what is open, as the history keeps it
  const layersNow = useCallback((): Layers => ({ rulers: layersRef.current.rulers, story: layersRef.current.story, open: TOUCH ? openRef.current : [] }), []);

  // Back, asked for and not waited on: the screen has changed already, and the address follows when
  // the browser lands (onPop)
  const leap = useCallback((delta: number, move?: { state: EntryState | null; url: URL }) => {
    // a browser that never lands (a step it won't take) has the entry written over instead
    const timer = window.setTimeout(() => {
      const g = going.current;
      going.current = null;
      if (g?.move) writeEntry('replace', g.move.state, g.move.url);
      writeLayers(layersNow(), true);
    }, 1500);
    going.current = { timer, to: entryHeight(window.history.state) + delta, move };
    stepBack(delta);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the next history write toward these layers (planLayers): true if it landed, and there may be
  // more (one for each thing opened), false with nothing to write or a Back on its way, null if the
  // browser refused it
  const writeLayers = useCallback((to: Layers, force = false): boolean | null => {
    const entry = entryState();
    const step = planLayers(layersOf(window.location.search, entry), to, entry, window.location.href, PAGE, force);
    if (!step) return false;
    if (step.how === 'go') {
      leap(step.delta);
      return false;
    }
    if (force) return writeEntry(step.how, step.state, step.url);
    if (step.how === 'replace') return tryEntry(step.how, step.state, step.url) || null;
    // the entry being left remembers how far down its reading the reader was, as a move does. the
    // one over it says the same, and that the two are of one event
    const top = readingTop(EVENTS[indexRef.current].id);
    const base = entry.base ?? Date.now();
    if ((entry.base == null || entryTop(entry) !== top) && !tryEntry('replace', { ...entry, top, base }, window.location.href)) return null;
    return tryEntry(step.how, { ...step.state, top, base }, step.url) || null;
  }, [leap]);

  // the history follows what is open, once the screen has it. a sheet on its way out is waited for,
  // so what was opened from it takes its entry: Back from the paths, opened from the menu, is the
  // map, not the menu again. so is a browser that is refusing writes (writeEntry): the event's own
  // comes first, and what is still open after it
  const waiting = useRef(0);
  const followOpen = useCallback(
    (tries = 15) => {
      window.clearTimeout(waiting.current);
      if (going.current || document.querySelector('[role="dialog"][data-leaving]')) return;
      let wrote: boolean | null = entryKept() ? null : true;
      for (let k = 0; k < 8 && wrote; k++) wrote = writeLayers(layersNow());
      if (wrote === null && tries > 0) waiting.current = window.setTimeout(() => followOpen(tries - 1), 1000);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [writeLayers, layersNow]
  );

  // a move to another event makes an entry of its own, so Back returns to the one being left, which
  // remembers how far down its reading the reader was. what was open over that one had entries too:
  // the move takes their place, and whatever stays open is written over it (followOpen)
  const writeMove = useCallback(
    (from: number, state: EntryState | null, url: URL) => {
      const g = going.current;
      // a move on its way already: this one is written in its place
      if (g?.move) return void (g.move = { state, url });
      const entry = entryState();
      const top = readingTop(EVENTS[from].id);
      const n = entriesOver(window.location.search, entry);
      // the event's own entry is right under this one, and still says all it should
      if (!g && n === 1 && entry.top === top) return void writeEntry('replace', { ...state, base: Date.now() }, url);
      writeEntry('replace', { ...entry, top });
      if (g) g.move = { state, url };
      else if (n) leap(-n, { state, url });
      else writeEntry('push', state, url);
    },
    [leap]
  );

  const moveLayers = useCallback(
    (to: Layers, force = false) => {
      const from = layersRef.current;
      // nothing to write; a layer that was left for a move and has played its exit goes now
      if (sameLayers(from, to)) return show(from);
      layersRef.current = to;
      show(to);
      if (to.rulers || to.story) {
        // a choice, as a path is: the opening gives way, and the app's own playback stops
        setOpening(false);
        playingRef.current = false;
        setPlaying(false);
      }
      // an id put right is written over the entry at once. anything else is followed (followOpen)
      if (force && !going.current) writeLayers({ ...to, open: layersNow().open }, true);
    },
    [writeLayers, layersNow, show]
  );

  /** the rulers: the list, or a ruler's page. from a story, the story closes */
  const openRulers = useCallback(
    (ruler?: string | null) => moveLayers({ rulers: { ruler: ruler == null ? null : resolveRulerId(ruler) }, story: null }),
    [moveLayers]
  );
  const closeRulers = useCallback(() => moveLayers(NO_LAYERS), [moveLayers]);
  // the shell owns the device even if the player's chunk never arrives
  useEffect(() => {
    if (!layers.story) releaseSound();
  }, [layers.story]);
  /**
   * a ruler's story, over their page; from the reading (nothing of the rulers open), over the app.
   * a story that plays on into the next keeps what was under it
   */
  const playStory = useCallback(
    (id: string, o?: { chain?: boolean }) => {
      const ruler = resolveRulerId(id);
      if (!ruler) return;
      listen();
      // not watched yet: the player marks a story once it has reached its end (StoryPlayer.tsx)
      const now = layersRef.current;
      const bare = now.story ? now.story.bare : !now.rulers;
      // a chain remembers the page (or the list) it was started from, however far it plays on
      const from = now.story ? now.story.from : o?.chain ? (now.rulers?.ruler ?? null) : undefined;
      moveLayers({ rulers: bare ? null : { ruler }, story: { id: ruler, chain: !!o?.chain, bare, from } });
    },
    [moveLayers]
  );
  /** a story closes to the page of its ruler, or to the app it was opened over; stories played in
   *  order close to where they were started (the list, or a ruler's page), not to whichever ruler
   *  they had reached */
  const closeStory = useCallback(() => {
    const s = layersRef.current.story;
    // already gone from the address (left for a move): only the drawing goes
    if (!s) return moveLayers(layersRef.current);
    moveLayers(s.bare ? NO_LAYERS : { rulers: { ruler: s.chain ? (s.from ?? null) : s.id }, story: null });
  }, [moveLayers]);
  /** the globe's story port, once the globe is up; null before, and where there is no globe */
  const storyGlobe = useCallback((): GlobeStoryPort | null => globeSource.current?.() ?? null, []);
  const provideStoryGlobe = useCallback((source: (() => GlobeStoryPort | null) | null) => {
    globeSource.current = source;
  }, []);

  // an id the roster doesn't know opens the list, and a ruler with no story written opens their
  // page: put right once the roster is in, over the entry, so Back doesn't return to it
  useEffect(() => {
    const ruler = layers.story?.id ?? layers.rulers?.ruler ?? null;
    if (!ruler) return;
    let live = true;
    loadRulerIndex()
      .then((ix) => {
        if (!live || layersRef.current !== layers) return;
        if (rulerTime.current) {
          rulerTime.current = false;
          const first = (ix.byId(ruler)?.events ?? []).map(eventIndexById).find((i) => i >= 0);
          // only while the reader is still where the page opened
          if (first !== undefined && indexRef.current === openedOn.current && first !== indexRef.current) {
            indexRef.current = first;
            openedOn.current = first;
            setIndexRaw(first);
            writeStored(LS_LAST, EVENTS[first].id);
            const url = new URL(window.location.href);
            url.searchParams.set('e', EVENTS[first].id);
            writeEntry('replace', window.history.state, addressFor(url.href, layersRef.current));
          }
        }
        if (layers.story && !ix.playable(layers.story.id)) {
          moveLayers({ rulers: { ruler: ix.known(layers.story.id) ? layers.story.id : null }, story: null }, true);
        } else if (!layers.story && layers.rulers?.ruler && !ix.known(layers.rulers.ruler)) {
          moveLayers({ rulers: { ruler: null }, story: null }, true);
        }
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [layers, moveLayers]);

  const timeline = useMemo(() => buildControlTimeline(EVENTS), []);
  const event = EVENTS[index];
  // a scrub can come to rest on the place it is away from: the reader is at their place then,
  // though the mark is kept for the rest of the drag
  const awayNow = away && away.id !== event.id ? away : null;

  // warm the prose around the reader while idle
  usePrefetchNeighbours(EVENTS, index);
  const control = timeline.stateAt(index);
  const diff = timeline.diffAt(index);
  const lastChanged = timeline.lastChangedAt(index);

  const visibleSet = useMemo(() => {
    if (tagFilter === 'all') return undefined;
    const s = new Set<number>();
    EVENTS.forEach((e, i) => {
      if (e.tags.includes(tagFilter)) s.add(i);
    });
    return s;
  }, [tagFilter]);

  // anchor: the move is a look from somewhere the reader was plainly reading (a link in the text,
  // a row of a region's history), so its place is kept however briefly it had been open
  const setIndex = useCallback((i: number, push = false, opts?: { anchor?: boolean }) => {
    const clamped = Math.max(0, Math.min(EVENTS.length - 1, i));
    const kind = moveKind.current;
    moveKind.current = 'jump';
    // the story's own steps, and the reader's steps while it plays, are playback. anything else
    // the reader does while it plays (a link, the timeline, search, a path) is their own move:
    // playback stops for it, and it is a look like any other (left running, the story carried
    // on from wherever they had looked a few seconds later, with no way back)
    let by: Arrival['by'] = kind;
    if (playingRef.current) {
      if (kind === 'step' && !opts?.anchor) by = 'play';
      else {
        playingRef.current = false;
        setPlaying(false);
      }
    }
    const from = indexRef.current;
    const id = EVENTS[clamped].id;
    const was = awayRef.current;
    const stops = stopsRef.current;
    // a scrub had come to rest on the place it was away from: the reader is at their place
    const atPlace = was?.id === EVENTS[from].id;
    // what the reader's place is if this move is a look: the place they are away from already,
    // or the event they are leaving, if it is one (they had been there a while, the move says so
    // with anchor, or it is a stop of the path being walked). leaving the place where a scrub
    // had rested on it marks it again: where the text stands now if the reader has moved it,
    // else where it stood when they first left
    const origin: Away | null =
      was && !atPlace
        ? was
        : atPlace || opts?.anchor || settled.current || stops?.has(from)
          ? { id: EVENTS[from].id, top: readingTop(EVENTS[from].id) || (atPlace && was ? was.top : 0), mark: Date.now() }
          : null;
    // a drag along the timeline is one look from one place, whatever it crosses on the way: its
    // first move is a jump like any other press, and the moves after it (scrub) keep that move's
    // origin. marking afresh at each event crossed walked the place along a path's stops, and
    // on a first visit made a place of wherever the press had landed
    if (by !== 'scrub') dragAnchor.current = by === 'start' ? null : origin;
    // a look that lands on the reader's own place is the way back to it. not a scrub passing
    // over it on its way along the timeline: that only passes, and the place stays marked
    if (by === 'jump' && was && was.id === id && clamped !== from) return backRef.current();
    if (clamped !== from) {
      // a drag along the timeline is one move: it keeps the index it started from
      setArrival((a) => ({ from: by === 'scrub' && (a.by === 'scrub' || a.by === 'jump') ? a.from : from, by }));
    }
    // where the reader's place stands after the move. a path starting (even on the event already
    // open) or one of its stops reached is the place now. away already, the reader stays so
    // through looks and steps alike until they come to the place itself. otherwise a look marks
    // the place, and a step or playback takes it along
    let next: Away | null = null;
    if (by === 'scrub') next = dragAnchor.current;
    else if (by === 'start' || stops?.has(clamped)) next = null;
    else if (clamped === from) next = was;
    else if (was && !atPlace) next = was.id === id ? null : was;
    else if (by === 'jump') next = origin;
    setIndexRaw(clamped);
    // arriving at the place by a scrub or a step shows its text where the reader left it, as the
    // way back would. playback passing through starts each event at its top, as it always does
    const home = by === 'scrub' ? dragAnchor.current : was;
    setRestore(by !== 'play' && home && home.id === id && home.top > 0 ? { id, top: home.top } : null);
    setAway(next);
    // the rulers and a story close for a move (search over them, an event they link to): r and
    // play never ride along on it, and Back returns to the entry that had them open. one already
    // on its way out for this move (the sheet's Open on the globe, a link in a story's questions)
    // plays its exit and closes itself, and finds the address done
    if (layersRef.current.rulers || layersRef.current.story) {
      layersRef.current = NO_LAYERS;
      if (!layerLeaving()) show(NO_LAYERS);
    }
    const url = addressFor(window.location.href, NO_LAYERS);
    url.searchParams.set('e', id);
    // the entry says what it is: a look (never one 'away' from the event it shows, which a scrub
    // resting on its own place would otherwise write), and part of a path
    const made: EntryState = {};
    if (next && next.id !== id) made.away = next;
    if (tourIdRef.current) made.tour = tourIdRef.current;
    const state = made.away || made.tour ? made : null;
    writeStored(LS_LAST, id);
    // a step that goes nowhere (Next on the last event) shouldn't leave a duplicate entry behind
    if (push && url.href !== window.location.href) return writeMove(from, state, url);
    if (going.current?.move) return void (going.current.move = { state, url });
    // with something open over the event it is the last of its entries that moves, and the event's
    // own is put right when Back or a close returns to it (mendEntry)
    const { base, over } = entryState();
    if (entriesOver(window.location.search, window.history.state)) writeEntry('replace', { ...state, base, over }, url);
    // a path begun on the event already open is the same entry, and what was opened over it is still ahead
    else writeEntry('replace', base != null && url.href === window.location.href ? { ...state, base } : state, url);
  }, [writeMove]);

  const setDepth = useCallback((d: ReadingDepth) => {
    // the reading is held at Short while history plays: a reader who asks for more or less has
    // started reading, so playing stops and the press does what it says at once
    setPlaying(false);
    setDepthRaw(d);
    writeStored(LS_DEPTH, d);
  }, []);

  // a deliberate single step is an entry in the browser's history, so Back retraces it.
  // playback and held keys pass push=false and replace instead
  const step = useCallback(
    (dir: 1 | -1, push = true) => {
      // the step that stopped Rome's growth behind the opening's card (an arrow key, or the press
      // of the timeline's arrow a moment before its click) steps from what the globe and the
      // timeline were showing, not from the reader's own entry under the card: 114 CE goes on to
      // 117, not 776 BCE
      const from = restStepFrom() ?? index;
      restStop.at = -Infinity;
      if (!visibleSet) {
        moveKind.current = 'step';
        return setIndex(from + dir, push);
      }
      let i = from + dir;
      while (i >= 0 && i < EVENTS.length && !visibleSet.has(i)) i += dir;
      if (i >= 0 && i < EVENTS.length) {
        moveKind.current = 'step';
        setIndex(i, push);
      }
    },
    [index, setIndex, visibleSet]
  );

  const jumpEra = useCallback(
    (dir: 1 | -1, push = true) => {
      const currentEra = EVENTS[index].era;
      const order = ERAS.map((e) => e.id);
      const target = order[order.indexOf(currentEra) + dir];
      if (!target) return;
      const i = EVENTS.findIndex((e) => e.era === target);
      if (i >= 0) setIndex(i, push);
    },
    [index, setIndex]
  );

  // play mode. one run of playback is one history entry: its first step pushes, so Back returns
  // to where play was pressed, and the rest replace rather than queue up every event.
  // the next step is timed from when the camera lands, not from when it took off: a long flight
  // used to eat most of the reading time. so each step waits at least playMs, and at least
  // playMs - 700 after landing. the globe reports its landing in an effect that runs before this
  // one (children first); a landing that never comes (the flat map, a globe still loading) is
  // stale and counts as already landed, and no flight counts for more than 4 s
  const playPushed = useRef(false);
  // playback holds at a story: the first time a play-through reaches an event that offers a ruler's
  // story, the offer comes up (PlayStoryOffer.tsx) and playback waits a few seconds longer there,
  // then goes on by itself (it used to stop and wait for a press, thirty-four times between Romulus
  // and 476). the wait stands while a pointer rests on the offer or focus is inside it. a
  // play-through runs from a press of play until play starts again somewhere else: carried on from
  // where it stopped, or after a story watched from its offer, it remembers whom it has offered
  const stories = useRulerIndex();
  const [playOffer, setPlayOffer] = useState<{ offer: StoryOffer; at: number } | null>(null);
  const [offerHeld, setOfferHeld] = useState(false);
  // how long the offer waits in all, for the fill that shows it (set once, as its count begins)
  const [offerWait, setOfferWait] = useState<{ at: number; ms: number; began: number } | null>(null);
  const offered = useRef(new Set<string>());
  const stoppedAt = useRef<number | null>(null);
  // play starting again as part of the same play-through (Keep going, or after an offered story)
  const sameRun = useRef(false);
  // the hold at the offer's event, kept across a pointer coming and going
  const hold = useRef<{ at: number; h: Hold } | null>(null);
  const offerAt = playOffer ? playOffer.at : -1;
  useEffect(() => {
    if (!playing) {
      playPushed.current = false;
      reportNextStep(0);
      // paused at an offer: its wait stands, as under a pointer, and runs on when play does
      if (hold.current) hold.current = { at: hold.current.at, h: holdStop(hold.current.h, performance.now()) };
      return;
    }
    if (index >= EVENTS.length - 1) {
      setPlaying(false);
      return;
    }
    const started = performance.now();
    let due: number;
    if (offerAt === index) {
      let h = hold.current?.at === index ? hold.current.h : null;
      if (!h) {
        const landed = Math.min(Math.max(landingTime(), started), started + 4000);
        h = holdFor(Math.max(playMs, landed - started + playMs - 700), started);
        setOfferWait({ at: index, ms: h.left, began: started });
      }
      h = offerHeld ? holdStop(h, started) : holdGo(h, started);
      hold.current = { at: index, h };
      const d = holdDue(h);
      if (d == null) {
        // a pointer on the offer, or focus in it: nothing is due until it leaves
        reportNextStep(0);
        return;
      }
      due = d;
    } else {
      hold.current = null;
      const landed = Math.min(Math.max(landingTime(), started), started + 4000);
      due = Math.max(started + playMs, landed + playMs - 700);
    }
    reportNextStep(due);
    const t = window.setTimeout(() => {
      step(1, !playPushed.current);
      playPushed.current = true;
    }, due - started);
    return () => window.clearTimeout(t);
  }, [playing, index, playMs, step, offerAt, offerHeld]);
  useEffect(() => () => reportNextStep(0), []);
  // a play-through left in a background tab ran on to 1453 with every offer unseen: it stops when
  // the tab is hidden, where it is, and the reader presses Play to go on
  useEffect(() => {
    if (!playing) return;
    const hidden = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener('visibilitychange', hidden);
    return () => document.removeEventListener('visibilitychange', hidden);
  }, [playing]);

  useEffect(() => {
    // nothing plays on from the last entry, so no offer there promises that it will
    if (!playingRef.current || arrival.by !== 'play' || !stories || index >= EVENTS.length - 1) return;
    const o = offerOnce(stories, EVENTS[index], offered.current);
    if (!o) return;
    setOfferHeld(false);
    setPlayOffer({ offer: o, at: index });
  }, [index, arrival, stories]);
  // the offer belongs to its event: it goes as playback (or the reader) moves on. read from the
  // state as it stands, so an offer made for the new event in the same pass is left alone
  useEffect(() => {
    setPlayOffer((p) => (p && p.at !== index ? null : p));
    if (hold.current && hold.current.at !== index) hold.current = null;
  }, [index]);
  useEffect(() => {
    if (!playing) {
      stoppedAt.current = indexRef.current;
      return;
    }
    // play pressed somewhere else is a new play-through; pressed again where it stopped, the same
    if (!sameRun.current && stoppedAt.current !== indexRef.current) offered.current.clear();
    sameRun.current = false;
    stoppedAt.current = null;
  }, [playing]);
  /** Keep going: on to the next event at once, playing (from a pause too) */
  const keepPlaying = useCallback(() => {
    setPlayOffer(null);
    setOfferHeld(false);
    sameRun.current = true;
    if (!playingRef.current) {
      playingRef.current = true;
      setPlaying(true);
    }
    step(1, !playPushed.current);
    playPushed.current = true;
  }, [step]);
  /** Stop here: the offer goes and playback stops at its event */
  const dismissPlayOffer = useCallback(() => {
    setPlayOffer(null);
    setOfferHeld(false);
    playingRef.current = false;
    setPlaying(false);
  }, []);
  /** a pointer over the offer or focus inside it: the hold stands until it leaves */
  const holdPlayOffer = useCallback((on: boolean) => setOfferHeld(on), []);

  // the screen as the entry landed on has it: what Back closed is gone, and what Forward opened
  // again is there. says what has gone
  const showEntry = useCallback(
    (landed: Layers, came: 'back' | 'forward' | 'elsewhere') => {
      const gone: string[] = [];
      if (TOUCH) {
        // the lens says for itself whether it is here: closed a moment ago, it can still be in the list
        const lens = lensOpen() || lensDue() > 0;
        const was = openRef.current.filter((o) => o !== 'lens' || lens);
        // (the stops are a path's: with none running there is nothing to show)
        const open = openOn(landed, was, came).filter((o) => o !== 'stops' || tourIdRef.current);
        setOpen(open);
        if (lens !== open.includes('lens')) requestLens(lens ? { close: true } : { event: EVENTS[indexRef.current].id });
        gone.push(...was.filter((o) => !open.includes(o)));
      }
      // (nor does Back open the rulers again, closed a moment before the history has followed)
      const kept = came === 'back' && layerDepth(landed) > layerDepth(layersRef.current);
      const over: Layers = kept ? layersRef.current : { rulers: landed.rulers, story: landed.story };
      if (!sameLayers(over, layersRef.current)) {
        gone.push('rulers');
        layersRef.current = over;
      }
      show(layersRef.current);
      return gone;
    },
    [setOpen, show]
  );

  // back/forward. an entry without ?e= (made before this page took charge of the address) falls
  // back the way a fresh load would, so the address and the reader never disagree
  useEffect(() => {
    function onPop() {
      const left = leftEntry();
      const state = entryState();
      const landed = layersOf(window.location.search, state);
      const same = !!left && state.base != null && state.base === left.state.base;
      // a Back this page asked for: the screen shows what it was for already. the reader's own can
      // land while it is on its way: ours is still to come then, and goes on from here
      const g = going.current;
      if (g && same && entryHeight(state) !== g.to) return;
      going.current = null;
      window.clearTimeout(g?.timer);
      // Back has closed the last thing opened over the event, or Forward has opened it again: the
      // event stays as it is, with its text, its path and what plays
      if (same) {
        const forward = entryHeight(state) > entryHeight(left.state);
        const closing = (o: string) => sheetClosing() && (o === 'rulers' ? layerLeaving() : o !== 'key' && o !== 'lens' && !isPage(o));
        const gone = g ? [] : showEntry(landed, forward ? 'forward' : 'back');
        // what plays goes on, but not a play-through still to take its first step: that would make an
        // entry with no press since this one, and the next Back would skip them all and leave the site
        if (!g && !playPushed.current) setPlaying(false);
        if (gone.some(isPage)) {
          // a land's or a power's page has closed: the globe comes back to the event with it, and
          // the keyboard's place in it is kept, as Escape does
          requestGlobe({ event: true });
          if (document.activeElement?.closest('[data-reader-scroll], .way-back')) keepFocus(byKeys.current ? {} : { ring: false });
        }
        const mended = mendEntry({ state, href: window.location.href }, left);
        if (mended) writeEntry('replace', mended.state, mended.url);
        else if (g?.move) writeEntry('replace', { ...state, top: left.state.top });
        if (g?.move) {
          const n = entriesOver(window.location.search, window.history.state);
          if (n) return leap(-n, g.move);
          writeEntry('push', g.move.state, g.move.url);
        }
        // pressed just after a close button it finds only the sheet that was closing already, or
        // nothing: it goes on to what is under that, rather than do nothing the reader can see
        if (!g && !forward && (!gone.length || (gone.length === 1 && closing(gone[0])))) return stepBack(-1);
        return followOpen();
      }
      const fromUrl = resolveEventId(new URLSearchParams(window.location.search).get('e'));
      const i = fromUrl >= 0 ? fromUrl : initialIndex();
      const from = indexRef.current;
      if (i !== from) setArrival({ from, by: 'history' });
      const a = entryAway(window.history.state, EVENTS[i].id);
      setAway(a && a.mark != null && forgotten.current.has(a.mark) ? null : a);
      dragAnchor.current = null;
      const top = entryTop(window.history.state);
      setRestore(top > 0 ? { id: EVENTS[i].id, top } : null);
      setIndexRaw(i);
      // the next visit opens where this one was last, however the reader got there
      writeStored(LS_LAST, EVENTS[i].id);
      // otherwise play's next tick would replace the entry Back just landed on
      setPlaying(false);
      // an entry is on a path if it says so: one made while a path ran (on a stop, or a look
      // away from one) is that path still running, and any other is no path at all. Back from a
      // look used to end the path and leave a row pointing at a stop of nothing; Back to before
      // the path began used to keep it whenever that event happened to be one of its stops
      const tid = entryTour(window.history.state);
      setTour((t) => (tid ? (t?.tourId === tid ? t : { tourId: tid }) : null));
      showEntry(landed, 'elsewhere');
      followOpen();
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [leap, followOpen, showEntry, requestGlobe]);

  // the time lens keeps its own state, on the globe (lensBridge.ts): its place in what is open
  // follows it, and is kept for one that is being placed again in a window that has changed
  const lensUp = useSyncExternalStore(TOUCH ? subscribeLens : NOT_HEARD, lensOpen, () => false);
  const lensIn = open.includes('lens');
  useEffect(() => {
    if (!TOUCH || lensOpen() === lensIn) return;
    let t = 0;
    const look = () => {
      if (lensDue() > 0) t = window.setTimeout(look, lensDue());
      else put('lens', lensOpen());
    };
    look();
    return () => window.clearTimeout(t);
  }, [lensUp, lensIn, put]);
  useEffect(() => followOpen(), [open, layers, index, followOpen]);

  // the way back to the reader's place, from however many looks away: the text where it was left,
  // and the globe with it (a new event is a new flight). a new entry rather than a walk back
  // through the browser's history, which a look made without an entry of its own would overshoot
  const backToPlace = useCallback(() => {
    const a = awayRef.current;
    const i = a ? eventIndexById(a.id) : -1;
    const from = indexRef.current;
    // nowhere to go back to, or already there: only the mark goes
    if (!a || i < 0 || i === from) {
      writeEntry('replace', entryWithout('away'));
      return setAway(null);
    }
    moveKind.current = 'jump';
    setPlaying(false);
    setArrival({ from, by: 'return' });
    setIndexRaw(i);
    setRestore(a.top > 0 ? { id: a.id, top: a.top } : null);
    setAway(null);
    const url = addressFor(window.location.href, NO_LAYERS);
    url.searchParams.set('e', a.id);
    writeStored(LS_LAST, a.id);
    writeMove(from, tourIdRef.current ? { tour: tourIdRef.current } : null, url);
  }, [writeMove]);
  backRef.current = backToPlace;

  // the reader would rather carry on from where they have got to: this is their place now
  // (for the rest of the visit: the entries made earlier in the same look still carry it, and
  // Back to one of them would bring the row straight back)
  const stayHere = useCallback(() => {
    const a = awayRef.current;
    if (!a) return;
    if (a.mark != null) forgotten.current.add(a.mark);
    dragAnchor.current = null;
    writeEntry('replace', entryWithout('away'));
    setAway(null);
  }, []);

  // the one way back, whatever is open: a region's or a power's history closes, the reading goes
  // back to the reader's place, and the globe comes back to the event (by its own flight when the
  // event changes, by request when only a history closed)
  const wayBack = useCallback(() => {
    const had = awayRef.current;
    const elsewhere = !!had && had.id !== EVENTS[indexRef.current].id;
    setSelectedRegion(null);
    if (had) backToPlace();
    if (!elsewhere) requestGlobe({ event: true });
  }, [backToPlace, requestGlobe, setSelectedRegion]);

  // trail: the jump is a link followed from inside the reading (What led here, What came of it),
  // so the reader's place is kept however briefly the event had been open
  // under: a move of the time lens's own (its two years swapped), not an entry opened to be read
  const jumpToEventId = useCallback(
    (id: string, opts?: { trail?: boolean; replace?: boolean; under?: boolean }) => {
      const i = eventIndexById(id);
      if (i >= 0) {
        if (!opts?.under) toRead();
        setSelectedRegion(null);
        // replace: the opening's own choice of where to begin, which leaves no entry behind it for Back
        setIndex(i, !opts?.replace, { anchor: opts?.trail });
      }
    },
    [setIndex, toRead]
  );

  // tours
  const activeTour = tour ? TOURS.find((t) => t.id === tour.tourId) ?? null : null;
  // ids missing from the corpus are skipped
  const tourSteps = useMemo(
    () => (activeTour ? activeTour.eventIds.map(eventIndexById).filter((i) => i >= 0) : []),
    [activeTour]
  );

  // fromStop picks the walk up again at that stop (0-based, as tourMemory keeps it); without it,
  // or at 0, the path starts from the beginning
  const startTour = useCallback(
    (tourId: string, fromStop?: number) => {
      const t = TOURS.find((x) => x.id === tourId);
      if (!t) return;
      const stops = t.eventIds.map(eventIndexById).filter((i) => i >= 0);
      if (stops.length === 0) return;
      const at = fromStop != null && fromStop > 0 ? Math.min(fromStop, stops.length - 1) : 0;
      if (at === 0) restartTour(tourId, stops.length);
      setTour({ tourId });
      tourIdRef.current = tourId;
      setOpening(false);
      setShowLanding(false);
      setShowMisconceptions(false);
      setShowGlance(false);
      setSelectedRegion(null);
      moveKind.current = 'start';
      setIndex(stops[at], true);
    },
    [setIndex]
  );

  stopsRef.current = useMemo(() => (tour ? new Set(tourSteps) : null), [tour, tourSteps]);

  // leaving a path takes its name off the entry being left too: Back to an entry made on the
  // path picks the path up again, and the one it was left on shouldn't
  const leaveOrSetTour = useCallback((t: TourState | null) => {
    if (!t) writeEntry('replace', entryWithout('tour'));
    setTour(t);
  }, []);

  // -1 once the reader has wandered off the path
  const tourPos = tourSteps.indexOf(index);
  // how far this path got, for the welcome's 'carry on'
  useEffect(() => {
    if (tour && tourPos >= 0) noteTourStop(tour.tourId, tourPos, tourSteps.length);
  }, [tour, tourPos, tourSteps.length]);

  // the stop the reader last stood on in this walk
  const lastStop = useRef<number | null>(null);
  if (tour && tourPos >= 0) lastStop.current = tourPos;
  else if (!tour) lastStop.current = null;

  const tourStep = useCallback(
    (dir: 1 | -1, push = true) => {
      if (!tour || tourSteps.length === 0) return;
      // off the path with no place kept (the reader chose to carry on from a look), the way back
      // onto it is the stop they last stood on, or after a reload the furthest this walk had got.
      // it used to be the stop nearest the open event, which from a look two centuries away was
      // the path's first: 'Back to the path' put the reader five stops behind where they were
      if (tourPos < 0) {
        const at = lastStop.current ?? tourFurthest(tour.tourId) ?? 0;
        setIndex(tourSteps[Math.min(Math.max(at, 0), tourSteps.length - 1)], push);
        return;
      }
      const next = tourPos + dir;
      if (next < 0 || next >= tourSteps.length) return;
      moveKind.current = 'step';
      setIndex(tourSteps[next], push);
    },
    [tour, tourSteps, tourPos, index, setIndex]
  );

  const surprise = useCallback(() => {
    toRead();
    const pool = EVENTS.map((e, i) => ({ e, i })).filter(({ e }) => e.weight >= 2);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setShowLanding(false);
    setIndex(pick.i, true);
  }, [setIndex, toRead]);

  const jumpToYear = useCallback(
    (year: number) => {
      toRead();
      setShowGlance(false);
      setShowLanding(false);
      setIndex(snapToEvent(EVENTS, year).index, true);
    },
    [setIndex, toRead]
  );

  // a move along the timeline. a running path stays: landing off its stops leaves the reader
  // off the path, where 'Back to the path' rejoins it, the same as search or a link in the
  // reading (a timeline click used to end the path outright, and a reader who only wanted a
  // look at another year lost their place in it). replace is for moves inside one scrub of the
  // timeline: the scrub as a whole is one entry in the browser's history
  const jumpFree = useCallback(
    (i: number, replace = false) => {
      setSelectedRegion(null);
      if (replace) moveKind.current = 'scrub';
      setIndex(i, !replace);
    },
    [setIndex]
  );

  // any move to another event is a choice made, and so is playing the story or pressing a region
  // or a power to read about it: the opening gives way to each. (play has to be seen to here: the
  // stop that 'covered' puts on playback only runs when covered changes, and it starts covered)
  const openedAt = useRef(index);
  useEffect(() => {
    if (opening && (index !== openedAt.current || playing || selectedRegion || selectedPolity)) setOpening(false);
  }, [index, opening, playing, selectedRegion, selectedPolity]);

  // an event counts as read once it has been open for 8 s with the page in view (the clock stops
  // while the tab is hidden, and while a sheet covers the reading: time spent choosing a path on
  // the welcome isn't time spent reading the event under it). it joins the recent list sooner,
  // after 4 s, but not from playback and not from under a sheet
  // the opening counts as covered too: the reading is folded away under it
  // and the rulers and a story, which cover the whole app
  const covered = isCovered({ opening, showLanding, showMisconceptions, showGlance, showAbout, showPalette, showHelp, rulers: layers.rulers, story: layers.story });
  const coveredRef = useRef(covered);
  coveredRef.current = covered;
  // the story doesn't play on behind a sheet: it used to step through events under an open search
  useEffect(() => {
    if (covered) setPlaying(false);
  }, [covered]);
  // a story watched from playback's offer: when it closes, playback carries on from that event,
  // the same play-through. only if it was playing when Watch was pressed, the reader is still on
  // that event, and nothing else covers the app by then (the rulers, opened from the story's end)
  const resumeAt = useRef<number | null>(null);
  const watchPlayOffer = useCallback(() => {
    const o = playOffer?.offer;
    if (!o) return;
    const was = playingRef.current;
    const at = indexRef.current;
    setPlayOffer(null);
    setOfferHeld(false);
    hold.current = null;
    playStory(o.id);
    if (was && layersRef.current.story) resumeAt.current = at;
  }, [playOffer, playStory]);
  useEffect(() => {
    const at = resumeAt.current;
    if (at == null || layers.story) return;
    resumeAt.current = null;
    if (covered || at !== indexRef.current) return;
    sameRun.current = true;
    // the same run has its entry already, from where play was pressed (see playPushed)
    playPushed.current = true;
    setPlaying(true);
  }, [layers.story, covered]);
  // a first visit's opening event becomes the reader's place after the same 4 s in view
  useEffect(() => {
    if (settled.current || covered) return;
    const t = window.setTimeout(() => {
      settled.current = true;
    }, 4000);
    return () => window.clearTimeout(t);
  }, [covered]);
  useEffect(() => {
    if (covered) return;
    const id = EVENTS[index].id;
    let left = 8000;
    let since = 0;
    let t = 0;
    const start = () => {
      if (t || document.visibilityState !== 'visible') return;
      since = performance.now();
      t = window.setTimeout(() => markRead(id), left);
    };
    const stop = () => {
      if (!t) return;
      window.clearTimeout(t);
      t = 0;
      left -= performance.now() - since;
    };
    const onVisibility = () => (document.visibilityState === 'visible' ? start() : stop());
    start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [index, covered]);
  useEffect(() => {
    if (playing || covered) return;
    const id = EVENTS[index].id;
    const t = window.setTimeout(() => pushRecent(id), 4000);
    return () => window.clearTimeout(t);
  }, [index, playing, covered]);

  const closeAllOverlays = useCallback(() => {
    setShowHelp(false);
    setShowLanding(false);
    setShowMisconceptions(false);
    setShowGlance(false);
    setShowAbout(false);
    setShowPalette(false);
    // the address too: r and play go with them
    moveLayers(NO_LAYERS);
    setSelectedRegion(null);
    setPlaying(false);
  }, [moveLayers]);

  // whether the person put focus where it is (Tab, Shift+Tab, a press on that very control) rather
  // than the app. Space presses a control they chose; anywhere the app put focus (the fold button
  // after Explore, a path's Next, Back to the path) it plays and pauses. :focus-visible can't tell:
  // chrome lights focus the app places after any key
  const ownFocus = useRef(false);
  useEffect(() => {
    let tabbing = false;
    let pressed: Node | null = null;
    let chosen: Element | null = null;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') tabbing = true;
    };
    const onKeyUp = () => (tabbing = false);
    const onPress = (e: PointerEvent) => (pressed = e.target as Node);
    const onFocus = (e: FocusEvent) => {
      const el = e.target as Element;
      // a press counts for the control under it, not for wherever its click then sends focus
      // and focus given back to a control the reader had chosen (a dialog closing onto its opener)
      // keeps its standing: Space presses it, as it did before the dialog opened
      ownFocus.current = tabbing || (!!pressed && el.contains(pressed)) || el === chosen;
      // kept through a dialog, which takes focus and gives it back, and dropped the moment the
      // app puts focus anywhere else: a control pressed once is not the reader's for good
      const inDialog = !!el.closest('[aria-modal="true"]');
      if (ownFocus.current && !inDialog) chosen = el;
      else if (!ownFocus.current && !inDialog) chosen = null;
      tabbing = false;
      pressed = null;
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('pointerdown', onPress, true);
    document.addEventListener('focusin', onFocus);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('pointerdown', onPress, true);
      document.removeEventListener('focusin', onFocus);
    };
  }, []);

  // what floated over the page when Escape went down, read before any other listener hears the
  // key. the globe puts its own card away on the same press, and by the time the handler below
  // ran (it is attached again after every move, so it comes after the globe's) the card was gone:
  // one press closed the card and took the reader back as well
  const escSaw = useRef(false);
  // and whether what came before it was a key or a press (the browser counts Escape itself as a key)
  const byKeys = useRef(false);
  useEffect(() => {
    const see = (e: KeyboardEvent) => {
      // a summary opened in the reading (.rc-peek) counts: Escape closes it, and no more
      if (e.key === 'Escape') escSaw.current = !!document.querySelector('[aria-modal="true"], [role="dialog"]:not(.reader-sheet), .globe-tip, .rc-peek');
      else byKeys.current = true;
    };
    const press = () => (byKeys.current = false);
    window.addEventListener('keydown', see, true);
    window.addEventListener('pointerdown', press, true);
    return () => {
      window.removeEventListener('keydown', see, true);
      window.removeEventListener('pointerdown', press, true);
    };
  }, []);

  // keyboard, declared after the tour callbacks it dispatches to
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // cmd-k has to work while a text field has focus, hence before the input check
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setShowPalette((s) => !s);
        return;
      }
      // so does Escape: a dialog that opens with its focus in a filter field must still close.
      // a region's or a power's history closing brings the globe back to the event with it. and
      // with nothing at all for it to close (no dialog, no history, no card on the globe,
      // nothing playing), Escape in a look is the way back: out of wherever the reader is. the
      // key to the globe is not something Escape closes, so it doesn't hold the way back up
      if (e.key === 'Escape') {
        const busy = lookupRef.current || playingRef.current || coveredRef.current || escSaw.current;
        if (lookupRef.current) {
          requestGlobe({ event: true });
          // the history goes, and the keyboard's place in it, or on the row over it, fell to the
          // page: it is kept as that row's own Back keeps it (WayBack)
          if (document.activeElement?.closest('[data-reader-scroll], .way-back')) keepFocus(byKeys.current ? {} : { ring: false });
        }
        closeAllOverlays();
        if (!busy && awayRef.current && awayRef.current.id !== EVENTS[indexRef.current].id) wayBack();
        return;
      }
      // with a modifier held these keys are the browser's (Alt+Left and Cmd+Left are Back)
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      // search is opening but its field isn't there yet (its chunk can take a second on a first
      // open): what's typed meant for it, so spaces mustn't start playback nor b's flip the depth.
      // once it is leaving (a result was picked), keys are the app's again
      if (paletteOpen.current && !document.querySelector('[role="dialog"][aria-label="Search"][data-leaving]')) return;
      // an open dialog owns the keyboard; only ? still reaches through, to toggle help
      if (e.key !== '?' && document.querySelector('[aria-modal="true"]')) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return;
      // in the reader these keys scroll the entry, as they would on any page of text. Space on a
      // control in it goes on to the rule below: pressed if the reader chose it, play if not
      const readerKey = e.key === ' ' || e.key === 'Home' || e.key === 'End' || e.key === 'PageUp' || e.key === 'PageDown';
      if (readerKey && target.closest?.('[data-reader-scroll]') && !(e.key === ' ' && target.closest('button, summary, [role="button"]'))) return;
      // a held key replaces rather than pushing, so Back doesn't walk through every event it passed
      const push = !e.repeat;
      switch (e.key) {
        // on a path's stop the arrows walk the path. off it they step through the story, as the
        // reader's own Before and Next say they will: the way back to the path is the row and
        // the bar (they used to jump to the stop nearest the look, which was neither)
        // a presenter's clicker sends Page Up and Page Down: away from the reading they step as
        // the arrows do
        case 'ArrowLeft':
        case 'PageUp':
          e.preventDefault();
          if (e.shiftKey && e.key === 'ArrowLeft') jumpEra(-1, push);
          else if (tour && tourPos >= 0) tourStep(-1, push);
          else step(-1, push);
          break;
        case 'ArrowRight':
        case 'PageDown':
          e.preventDefault();
          if (e.shiftKey && e.key === 'ArrowRight') jumpEra(1, push);
          else if (tour && tourPos >= 0) tourStep(1, push);
          else step(1, push);
          break;
        case 'Home':
          e.preventDefault();
          setIndex(0, push);
          break;
        case 'End':
          e.preventDefault();
          setIndex(EVENTS.length - 1, push);
          break;
        case ' ':
          if (ownFocus.current && target.closest('button, summary, [role="button"]')) break;
          e.preventDefault();
          setPlaying((p) => !p);
          break;
        case '/':
          e.preventDefault();
          setShowPalette(true);
          break;
        case 'b':
        case 'B':
          setDepth(depth === 'brief' ? 'full' : 'brief');
          break;
        case '?':
          setShowHelp((s) => !s);
          break;
        case 'r':
        case 'R':
          // a held key opens it once
          if (!e.repeat) openRulers(null);
          break;
        case 'p':
        case 'P':
          // full screen for a projector, and out again. an iPhone has none for a page
          if (e.repeat || !document.fullscreenEnabled) break;
          if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
          else void document.documentElement.requestFullscreen().catch(() => undefined);
          break;
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [depth, jumpEra, setDepth, setIndex, step, tour, tourPos, tourStep, closeAllOverlays, requestGlobe, wayBack, openRulers]);

  return {
    // data
    events: EVENTS,
    index,
    event,
    timeline,
    control,
    diff,
    lastChanged,
    visibleSet,
    selectedRegion,
    selectedPolity,
    // the time lens is open, or gone for a moment to be placed again: known only where a finger is the
    // main pointer
    lensIn,
    opened,
    toRead,
    // the reader's own choice of how much to read (what setDepth sets and what is stored), under
    // both names; and what the reading shows, which while history plays is the Short form (nobody
    // reads a two-minute entry in four seconds) and is the choice again the moment playback stops
    depth,
    ownDepth: depth,
    shownDepth: playing ? ('brief' as ReadingDepth) : depth,
    playing,
    playMs,
    arrival,
    // the index the reader jumped from, when the open event is more than one event away from it
    // and playback didn't bring them (null otherwise): what changed on the way is worth saying
    // (nor the way back: what changed on the way out was said then)
    jumpFrom: arrival.by !== 'play' && arrival.by !== 'start' && arrival.by !== 'return' && arrival.from >= 0 && Math.abs(arrival.from - index) > 1 ? arrival.from : null,
    // the story playback is offering, while the reader is still at its event (and no story plays)
    playOffer: playOffer && playOffer.at === index && !layers.story ? playOffer.offer : null,
    // how long the offer waits in all (ms) and when that began, and whether the wait is running:
    // not under a pointer or with focus in it, and not while playback itself is stopped
    playOfferWait: offerWait && offerWait.at === index ? offerWait : null,
    playOfferRunning: playing && !offerHeld,
    // the reader's place while they look elsewhere (null when they are at it), and its index
    away: awayNow,
    place: awayNow ? eventIndexById(awayNow.id) : index,
    restore,
    tagFilter,
    tour,
    activeTour,
    tourSteps,
    tourPos,
    showHelp,
    opening,
    showLanding,
    showMisconceptions,
    showGlance,
    showAbout,
    showPalette,
    showMenu,
    showList,
    showStops,
    showKey,
    globeRequest,
    // the rulers: null closed, ruler null the list, an id that ruler's page
    rulers: layers.rulers,
    // the story playing, over the rulers or (bare) over the app
    story: layers.story,
    // actions
    setIndex,
    setSelectedRegion,
    setSelectedPolity,
    setDepth,
    setPlaying,
    setPlayMs,
    setTagFilter,
    setTour: leaveOrSetTour,
    setShowHelp,
    setShowLanding,
    setShowMisconceptions,
    setShowGlance,
    setShowAbout,
    setShowPalette,
    setShowMenu,
    setShowList,
    setShowStops,
    setShowKey,
    requestGlobe,
    step,
    jumpEra,
    jumpFree,
    jumpToEventId,
    wayBack,
    stayHere,
    jumpToYear,
    startTour,
    tourStep,
    surprise,
    closeAllOverlays,
    endOpening,
    isFirstVisit,
    openRulers,
    closeRulers,
    playStory,
    closeStory,
    keepPlaying,
    dismissPlayOffer,
    holdPlayOffer,
    watchPlayOffer,
    storyGlobe,
    provideStoryGlobe,
  };
}

export type AppState = ReturnType<typeof useAppState>;

const Ctx = createContext<AppState | null>(null);
export const AppProvider = Ctx.Provider;

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside <AppProvider>');
  return v;
}
