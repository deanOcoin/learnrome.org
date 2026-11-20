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
import { markRead } from './readLog';
import { pushRecent } from './recent';
import { noteTourStop, restartTour } from './tourMemory';
import { landingTime, reportNextStep } from './landing';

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
 * 'history' the browser's Back and Forward, 'start' the page opening or a path beginning, and
 * 'jump' anything else (the timeline, search, a link in the reading, Home and End)
 */
export interface Arrival {
  from: number;
  by: 'start' | 'step' | 'play' | 'scrub' | 'jump' | 'history';
}

/** what the browser's history entry for an event can carry */
interface EntryState {
  /** the event whose reading linked here, for the 'Back to …' chip */
  cameFrom?: string;
  /** how far down its reading the reader was when they left this entry */
  top?: number;
}

function entryState(): EntryState {
  const s = window.history.state as unknown;
  return s && typeof s === 'object' ? (s as EntryState) : {};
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
  const playingRef = useRef(false);
  playingRef.current = playing;
  const indexRef = useRef(index);
  indexRef.current = index;
  const [arrival, setArrival] = useState<Arrival>({ from: -1, by: 'start' });
  // the kind of the next move, set by the callers that know it just before they call setIndex
  const moveKind = useRef<Arrival['by']>('jump');
  // the event whose reading linked to this one (kept in the history entry, so a reload keeps it)
  const [cameFrom, setCameFrom] = useState<string | null>(() => entryState().cameFrom ?? null);
  // after Back or Forward, the place in the reading to return to
  const [restore, setRestore] = useState<{ id: string; top: number } | null>(null);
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

  const setIndex = useCallback((i: number, push = false, entry?: EntryState) => {
    const clamped = Math.max(0, Math.min(EVENTS.length - 1, i));
    const by = playingRef.current ? 'play' : moveKind.current;
    moveKind.current = 'jump';
    const from = indexRef.current;
    if (clamped !== from) {
      // a drag along the timeline is one move: it keeps the index it started from
      setArrival((a) => ({ from: by === 'scrub' && (a.by === 'scrub' || a.by === 'jump') ? a.from : from, by }));
    }
    setIndexRaw(clamped);
    setRestore(null);
    const id = EVENTS[clamped].id;
    const url = new URL(window.location.href);
    url.searchParams.set('e', id);
    // a step that goes nowhere (Next on the last event) shouldn't leave a duplicate entry behind
    if (push && url.href !== window.location.href) {
      // the entry being left remembers how far down its reading the reader was, so Back returns
      // there rather than to the top
      const scroller = document.querySelector<HTMLElement>('[data-reader-scroll]');
      if (scroller) window.history.replaceState({ ...entryState(), top: Math.round(scroller.scrollTop) }, '');
      window.history.pushState(entry ?? null, '', url);
      setCameFrom(entry?.cameFrom ?? null);
    } else {
      window.history.replaceState(entry ?? null, '', url);
      setCameFrom(entry?.cameFrom ?? null);
    }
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
      if (!visibleSet) {
        moveKind.current = 'step';
        return setIndex(index + dir, push);
      }
      let i = index + dir;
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
  useEffect(() => {
    if (!playing) {
      playPushed.current = false;
      reportNextStep(0);
      return;
    }
    if (index >= EVENTS.length - 1) {
      setPlaying(false);
      return;
    }
    const started = performance.now();
    const landed = Math.min(Math.max(landingTime(), started), started + 4000);
    const due = Math.max(started + playMs, landed + playMs - 700);
    reportNextStep(due);
    const t = window.setTimeout(() => {
      step(1, !playPushed.current);
      playPushed.current = true;
    }, due - started);
    return () => window.clearTimeout(t);
  }, [playing, index, playMs, step]);
  useEffect(() => () => reportNextStep(0), []);

  // back/forward. an entry without ?e= (made before this page took charge of the address) falls
  // back the way a fresh load would, so the address and the reader never disagree. landing on an
  // event that isn't one of the running tour's stops leaves the tour
  useEffect(() => {
    function onPop() {
      const fromUrl = resolveEventId(new URLSearchParams(window.location.search).get('e'));
      const i = fromUrl >= 0 ? fromUrl : initialIndex();
      const from = indexRef.current;
      if (i !== from) setArrival({ from, by: 'history' });
      const st = entryState();
      setCameFrom(st.cameFrom ?? null);
      setRestore(typeof st.top === 'number' && st.top > 0 ? { id: EVENTS[i].id, top: st.top } : null);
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

  // trail: the jump is a link followed from inside the reading (What led here, What came of it),
  // so the new entry offers the way back to the event it came from
  const jumpToEventId = useCallback(
    (id: string, opts?: { trail?: boolean }) => {
      const i = eventIndexById(id);
      if (i >= 0) {
        setSelectedRegion(null);
        setIndex(i, true, opts?.trail && i !== indexRef.current ? { cameFrom: EVENTS[indexRef.current].id } : undefined);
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
      setShowLanding(false);
      setShowMisconceptions(false);
      setShowGlance(false);
      setSelectedRegion(null);
      moveKind.current = 'start';
      setIndex(stops[at], true);
    },
    [setIndex]
  );

  // -1 once the reader has wandered off the path
  const tourPos = tourSteps.indexOf(index);
  // how far this path got, for the welcome's 'carry on'
  useEffect(() => {
    if (tour && tourPos >= 0) noteTourStop(tour.tourId, tourPos, tourSteps.length);
  }, [tour, tourPos, tourSteps.length]);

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
      moveKind.current = 'step';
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

  // an event counts as read once it has been open for 8 s with the page in view (the clock stops
  // while the tab is hidden, and while a sheet covers the reading: time spent choosing a path on
  // the welcome isn't time spent reading the event under it). it joins the recent list sooner,
  // after 4 s, but not from playback and not from under a sheet
  const covered = showLanding || showMisconceptions || showGlance || showAbout || showPalette || showHelp;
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
      // open): what's typed meant for it, so spaces mustn't start playback nor b's flip the depth.
      // once it is leaving (a result was picked), keys are the app's again
      if (paletteOpen.current && !document.querySelector('[role="dialog"][aria-label="Search"][data-leaving]')) return;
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
    arrival,
    // the index the reader jumped from, when the open event is more than one event away from it
    // and playback didn't bring them (null otherwise): what changed on the way is worth saying
    jumpFrom: arrival.by !== 'play' && arrival.by !== 'start' && arrival.from >= 0 && Math.abs(arrival.from - index) > 1 ? arrival.from : null,
    cameFrom,
    restore,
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
