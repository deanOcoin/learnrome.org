// all app state in one place so the desktop and mobile shells are pure presentation

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { EVENTS, eventIndexById } from '../data/events';
import { usePrefetchNeighbours } from './prose';
import { buildControlTimeline } from './resolveControl';
import { TOURS } from '../data/tours';
import { snapToEvent } from './dateParser';
import { ERAS, type RegionId, type Tag } from '../types';
import type { ReadingDepth } from '../components/EventPanel';
import { readStored, writeStored } from './storage';

const LS_LAST = 'learnrome:last-event';
const LS_DEPTH = 'learnrome:depth';
const LS_VISITED = 'learnrome:visited';

// position is derived from the current event, never stored, so it can't drift
// when the scrubber, palette or region history moves the event instead
export interface TourState {
  tourId: string;
}

export interface GlobeRequest {
  /** where to look; leave it out with home set to show the whole world */
  at?: [number, number];
  home?: boolean;
  /** earth radii from the surface, roughly how far in to come */
  distance?: number;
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

// an id from the address, or -1. an unknown id that ends in a year (a renamed event, a typed
// link) opens the event nearest that year rather than somewhere unrelated
export function resolveEventId(id: string | null): number {
  if (!id) return -1;
  const i = eventIndexById(id);
  if (i >= 0) return i;
  const m = /(\d+)(bce|ce)$/.exec(id.toLowerCase());
  if (!m) return -1;
  const n = Number(m[1]);
  return snapToEvent(EVENTS, m[2] === 'bce' ? -n : n).index;
}

export function initialIndex(): number {
  const fromUrl = resolveEventId(new URLSearchParams(window.location.search).get('e'));
  if (fromUrl >= 0) return fromUrl;
  const fromLs = readStored(LS_LAST);
  if (fromLs) {
    const i = eventIndexById(fromLs);
    if (i >= 0) return i;
  }
  return 0;
}

export function useAppState() {
  const [index, setIndexRaw] = useState(initialIndex);
  const [depth, setDepthRaw] = useState<ReadingDepth>(() => {
    // a stale or corrupted value would otherwise reach the panel as a depth it doesn't know
    const d = readStored(LS_DEPTH);
    return d === 'brief' || d === 'full' ? d : 'full';
  });
  const [selectedRegion, setSelectedRegionRaw] = useState<RegionId | null>(null);
  const [selectedPolity, setSelectedPolityRaw] = useState<string | null>(null);
  // one thing is selected at a time: a corpus region or a polity of the wider world
  // clearing either one clears the selection, so jumps, tours, search and Esc let go of a polity too
  const setSelectedRegion = useCallback((r: RegionId | null) => {
    setSelectedRegionRaw(r);
    setSelectedPolityRaw(null);
  }, []);
  const setSelectedPolity = useCallback((p: string | null) => {
    setSelectedPolityRaw(p);
    setSelectedRegionRaw(null);
  }, []);
  const [playing, setPlaying] = useState(false);
  const [playMs, setPlayMs] = useState(4000);
  const [showHelp, setShowHelp] = useState(false);
  const [tagFilter, setTagFilter] = useState<Tag | 'all'>('all');
  const [tour, setTour] = useState<TourState | null>(null);
  // a link that names no event we can find greets you like a first visit, rather than dropping
  // you silently on whatever you read last
  const [showLanding, setShowLanding] = useState(() => {
    const id = new URLSearchParams(window.location.search).get('e');
    if (id) return resolveEventId(id) < 0;
    return !readStored(LS_VISITED);
  });
  const [showMisconceptions, setShowMisconceptions] = useState(false);
  const [showGlance, setShowGlance] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const paletteOpen = useRef(false);
  paletteOpen.current = showPalette;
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
    window.history.replaceState(window.history.state, '', url);
    // the event a page opens on counts as read: someone who only followed a shared link comes
    // back to it next time, not to the beginning
    writeStored(LS_LAST, EVENTS[index].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const timeline = useMemo(() => buildControlTimeline(EVENTS), []);
  const event = EVENTS[index];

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

  const setIndex = useCallback((i: number, push = false) => {
    const clamped = Math.max(0, Math.min(EVENTS.length - 1, i));
    setIndexRaw(clamped);
    const id = EVENTS[clamped].id;
    const url = new URL(window.location.href);
    url.searchParams.set('e', id);
    // a step that goes nowhere (Next on the last event) shouldn't leave a duplicate entry behind
    if (push && url.href !== window.location.href) window.history.pushState(null, '', url);
    else window.history.replaceState(null, '', url);
    writeStored(LS_LAST, id);
  }, []);

  const setDepth = useCallback((d: ReadingDepth) => {
    setDepthRaw(d);
    writeStored(LS_DEPTH, d);
  }, []);

  // a deliberate single step is an entry in the browser's history, so Back retraces it.
  // playback and held keys pass push=false and replace instead
  const step = useCallback(
    (dir: 1 | -1, push = true) => {
      if (!visibleSet) return setIndex(index + dir, push);
      let i = index + dir;
      while (i >= 0 && i < EVENTS.length && !visibleSet.has(i)) i += dir;
      if (i >= 0 && i < EVENTS.length) setIndex(i, push);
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
  // to where play was pressed, and the rest replace rather than queue up every event
  const playPushed = useRef(false);
  useEffect(() => {
    if (!playing) {
      playPushed.current = false;
      return;
    }
    if (index >= EVENTS.length - 1) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => {
      step(1, !playPushed.current);
      playPushed.current = true;
    }, playMs);
    return () => window.clearTimeout(t);
  }, [playing, index, playMs, step]);

  // back/forward. an entry without ?e= (made before this page took charge of the address) falls
  // back the way a fresh load would, so the address and the reader never disagree. landing on an
  // event that isn't one of the running tour's stops leaves the tour
  useEffect(() => {
    function onPop() {
      const fromUrl = resolveEventId(new URLSearchParams(window.location.search).get('e'));
      const i = fromUrl >= 0 ? fromUrl : initialIndex();
      setIndexRaw(i);
      // otherwise play's next tick would replace the entry Back just landed on
      setPlaying(false);
      setTour((t) => {
        const stops = t ? TOURS.find((x) => x.id === t.tourId)?.eventIds : undefined;
        return stops?.includes(EVENTS[i].id) ? t : null;
      });
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const jumpToEventId = useCallback(
    (id: string) => {
      const i = eventIndexById(id);
      if (i >= 0) {
        setSelectedRegion(null);
        setIndex(i, true);
      }
    },
    [setIndex]
  );

  // tours
  const activeTour = tour ? TOURS.find((t) => t.id === tour.tourId) ?? null : null;
  // ids missing from the corpus are skipped
  const tourSteps = useMemo(
    () => (activeTour ? activeTour.eventIds.map(eventIndexById).filter((i) => i >= 0) : []),
    [activeTour]
  );

  const startTour = useCallback(
    (tourId: string) => {
      const t = TOURS.find((x) => x.id === tourId);
      if (!t) return;
      const first = t.eventIds.map(eventIndexById).find((i) => i >= 0);
      if (first == null) return;
      setTour({ tourId });
      setShowLanding(false);
      setShowMisconceptions(false);
      setShowGlance(false);
      setSelectedRegion(null);
      setIndex(first, true);
    },
    [setIndex]
  );

  // -1 once the reader has wandered off the path
  const tourPos = tourSteps.indexOf(index);

  const tourStep = useCallback(
    (dir: 1 | -1, push = true) => {
      if (!tour || tourSteps.length === 0) return;
      // off the path: "next" rejoins at the closest stop instead of doing nothing
      if (tourPos < 0) {
        let best = 0;
        for (let i = 1; i < tourSteps.length; i++) {
          if (Math.abs(tourSteps[i] - index) < Math.abs(tourSteps[best] - index)) best = i;
        }
        setIndex(tourSteps[best], push);
        return;
      }
      const next = tourPos + dir;
      if (next < 0 || next >= tourSteps.length) return;
      setIndex(tourSteps[next], push);
    },
    [tour, tourSteps, tourPos, index, setIndex]
  );

  const surprise = useCallback(() => {
    const pool = EVENTS.map((e, i) => ({ e, i })).filter(({ e }) => e.weight >= 2);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setShowLanding(false);
    setIndex(pick.i, true);
  }, [setIndex]);

  const jumpToYear = useCallback(
    (year: number) => {
      setShowGlance(false);
      setShowLanding(false);
      setIndex(snapToEvent(EVENTS, year).index, true);
    },
    [setIndex]
  );

  // free navigation exits an active tour. replace is for moves inside one scrub of the
  // timeline: the scrub as a whole is one entry in the browser's history
  const jumpFree = useCallback(
    (i: number, replace = false) => {
      setTour(null);
      setSelectedRegion(null);
      setIndex(i, !replace);
    },
    [setIndex]
  );

  const closeAllOverlays = useCallback(() => {
    setShowHelp(false);
    setShowLanding(false);
    setShowMisconceptions(false);
    setShowGlance(false);
    setShowAbout(false);
    setShowPalette(false);
    setSelectedRegion(null);
    setPlaying(false);
  }, []);

  // whether the keyboard, rather than a click, put focus where it is. Space presses a button you
  // tabbed to; otherwise it plays and pauses as it always has. read at focus time, because
  // chrome marks a clicked button :focus-visible as soon as any key goes down
  const kbFocus = useRef(false);
  useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      kbFocus.current = (e.target as Element | null)?.matches?.(':focus-visible') ?? false;
    };
    document.addEventListener('focusin', onFocus);
    return () => document.removeEventListener('focusin', onFocus);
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
      // so does Escape: a dialog that opens with its focus in a filter field must still close
      if (e.key === 'Escape') {
        closeAllOverlays();
        return;
      }
      // with a modifier held these keys are the browser's (Alt+Left and Cmd+Left are Back)
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      // search is opening but its field isn't there yet (its chunk can take a second on a first
      // open): what's typed meant for it, so spaces mustn't start playback nor b's flip the depth
      if (paletteOpen.current) return;
      // an open dialog owns the keyboard; only ? still reaches through, to toggle help
      if (e.key !== '?' && document.querySelector('[aria-modal="true"]')) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return;
      // in the reader these keys scroll the entry, as they would on any page of text. Space on a
      // control in it goes on to the rule below: pressed if tabbed to, play if clicked
      const readerKey = e.key === ' ' || e.key === 'Home' || e.key === 'End' || e.key === 'PageUp' || e.key === 'PageDown';
      if (readerKey && target.closest?.('[data-reader-scroll]') && !(e.key === ' ' && target.closest('button, summary, [role="button"]'))) return;
      // a held key replaces rather than pushing, so Back doesn't walk through every event it passed
      const push = !e.repeat;
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          if (e.shiftKey) jumpEra(-1, push);
          else if (tour) tourStep(-1, push);
          else step(-1, push);
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (e.shiftKey) jumpEra(1, push);
          else if (tour) tourStep(1, push);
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
          if (kbFocus.current && target.closest('button, summary, [role="button"]')) break;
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
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [depth, jumpEra, setDepth, setIndex, step, tour, tourStep, closeAllOverlays]);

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
    depth,
    playing,
    playMs,
    tagFilter,
    tour,
    activeTour,
    tourSteps,
    tourPos,
    showHelp,
    showLanding,
    showMisconceptions,
    showGlance,
    showAbout,
    showPalette,
    globeRequest,
    // actions
    setIndex,
    setSelectedRegion,
    setSelectedPolity,
    setDepth,
    setPlaying,
    setPlayMs,
    setTagFilter,
    setTour,
    setShowHelp,
    setShowLanding,
    setShowMisconceptions,
    setShowGlance,
    setShowAbout,
    setShowPalette,
    requestGlobe,
    step,
    jumpEra,
    jumpFree,
    jumpToEventId,
    jumpToYear,
    startTour,
    tourStep,
    surprise,
    closeAllOverlays,
    isFirstVisit,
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
