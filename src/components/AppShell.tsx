// one arrangement for every screen. the globe always fills the window; the reading, the
// timeline and the few controls float over it on glass, and the globe re-centres itself in
// whatever space they leave. on a wide screen the reader docks at the side and the timeline
// runs along the bottom; on a narrow one the reader becomes a sheet and the timeline its footer.
// same components, same state, same behaviour: only the docking changes

import { forwardRef, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ComponentType } from 'react';
import type { PathLeftProps, PathStageProps } from './TourBar';
import { lazyOr } from '../lib/lazyOr';
import { AppProvider, useApp } from '../lib/useAppState';
import { GROWTH_REST, restStepFrom, romeGrowsWaiting, useRomeGrows } from '../lib/useRomeGrows';
import { useRulerIndex } from '../lib/rulers';
import { endPrelude, fitPrelude, onPreludeLift, preludePressed, useFilmIndex, usePreludePhase } from '../lib/prelude';
import { tourFurthest, useTourMemory, type TourMark } from '../lib/tourMemory';
import { TOURS } from '../data/tours';
import { eventIndexById } from '../data/events';
import { useViewport } from '../lib/useViewport';
import { useElementSize } from '../lib/useElementSize';
import { fixMobileView, useViewDisplaced } from '../lib/fixView';
import { ERAS, formatYear, type RomeEvent } from '../types';
import { webgl2Available } from '../globe/support';
import { askEarly } from '../lib/earlyEarth';
import { watchGlobe } from '../globe/watchdog';
import type { GlobeHandle, GlobeProps } from '../globe/Globe';
import type { World } from '../globe/world';
import { useWorld } from '../lib/worldContext';
import TopBar from './TopBar';
import GlobeControls from './GlobeControls';
import Legend from './Legend';
import SideReader, { FOLDED_W, useNeighbours } from './Reader';
import SheetHead from './SheetHead';
import { reportLanding, reportWandered, useNextStep } from '../lib/landing';
import { setFlatMap } from '../lib/places';
import PanelContent, { FollowsDrag } from './PanelContent';
import Timeline from './Timeline';
import MobileTimelineRail, { PlayGlyph } from './MobileTimelineRail';
import BottomSheet, { SNAP_FRACTION, type BottomSheetHandle, type SnapId } from './BottomSheet';
import NotLoaded from './NotLoaded';
import { ArrowGlyph, CloseGlyph, FilterChip, RouteGlyph } from './ui';
import YearCaption, { eraPhrase } from './YearCaption';
import GlobePlaceholder, { globeSpot } from './GlobePlaceholder';
// in the first bundle though only a first visit shows it (about 1 KB): lazy, it was measured a
// moment after the first paint, and the room made for it moved the key and the globe's buttons
// up under a reader's eyes (Lighthouse: a layout shift of 0.13 on a first visit)
import Opening from './Opening';
import { DUR, motionOK, useMotionOK } from '../lib/motion';
import { useFindTargetVersion } from '../lib/findTarget';
// whether the time lens is open, without the globe (lensBridge.ts)
import { lensOpen, subscribeLens } from '../lib/lensBridge';

// the globe's turns from the keyboard, as screen directions (x to the right, y down)
const TURN_KEYS: Record<string, [number, number]> = { j: [-1, 0], l: [1, 0], i: [0, -1], k: [0, 1] };

const GlobeUnavailable = forwardRef<GlobeHandle, GlobeProps>(function GlobeUnavailable({ onFailed }, _ref) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => onFailed?.(), []);
  return null;
});

function MapUnavailable() {
  return (
    <div className="flex h-full items-center justify-center px-6 text-center text-[13px] text-ink-dim">
      The map didn't load. Reloading the page usually brings it back.
    </div>
  );
}

const Globe = lazyOr(() => import('../globe/Globe'), GlobeUnavailable);
const MapView = lazyOr(() => import('./MapView'), MapUnavailable);
// the note, not nothing: a stand-in that never closes left the menu button dead for the visit
const Menu = lazyOr(() => import('./Menu'), NotLoaded);
// only when playback holds at a story, so never in first paint; the play speed shown while
// history plays comes in the same file
const PlayStoryOffer = lazyOr(() => import('./PlayStoryOffer'), () => null);
const PlaySpeed = lazyOr<object>(() => import('./PlayStoryOffer').then((m) => ({ default: m.PlaySpeed as ComponentType<object> })), () => null);
// the path's bar, and the row that offers a path just left back: no path runs at first paint
// (but for a reload in the middle of one, where the bar comes a moment after the page), so its
// code is fetched at idle and is there by the time a path starts
const loadTourBar = () => import('./TourBar');
const TourBar = lazyOr(loadTourBar, () => null);
const PathStage = lazyOr<PathStageProps>(() => loadTourBar().then((m) => ({ default: m.PathStage as ComponentType<PathStageProps> })), () => null);
const PathLeft = lazyOr<PathLeftProps>(() => loadTourBar().then((m) => ({ default: m.PathLeft as ComponentType<PathLeftProps> })), () => null);
const MobileTimelineSheet = lazyOr(() => import('./MobileTimelineSheet'), NotLoaded);
// what the opening's film says, and its way out: a first visit only
const PreludeLine = lazyOr<{ place: React.CSSProperties }>(() => import('./PreludeLine'), () => null);
// the list of a path's stops, opened from the count in its bar
const PathStops = lazyOr(() => import('./PathStops'), NotLoaded);

const GAP = 12;
// how far the reading's scrim feathers into the map at its left edge (scrim.css)
const SCRIM_FEATHER = 96;
// how far the bottom fade reaches above the dock's room (scrim.css, --scrim-bottom)
const SCRIM_PAST_DOCK = 10;
// the year beside the reading (YearCaption: 56px, the era, who ruled on up to two lines): where
// its block ends, right and down, in the window's px
const YEAR_BLOCK = { right: 20 + 270, bottom: 56 + 10 + 124 };
// the share of the free area's half the camera fits an entry's places into (camera.ts distanceToFit)
const FIT_MARGIN = 0.82;
// a phone on its side runs the reading to the foot of the screen with the timeline beside it only
// where the timeline keeps this much width (its play column, then a strip with room for the year
// left of One era and Whole story), and the reading at least READ_MIN. a smaller phone (an SE on
// its side at 667, an Android at 640) has no room for both side by side: there the timeline takes
// the whole width and the reading ends above it
const DOCK_MIN = 380;
const READ_MIN = 300;

/** the reading's width on a phone on its side beside the timeline, or null where the two don't fit side by side */
export function besideWidth(w: number, panelW: number, safeL: number, safeR: number): number | null {
  // the dock's gap at the left, the gap between the two and the reading's at the right
  const room = w - GAP * 3 - safeL - safeR;
  const read = Math.min(panelW, room - DOCK_MIN);
  return read >= READ_MIN ? read : null;
}

// the notch's insets at either side, as numbers: css has them as env(), the room left for the
// globe and the timeline is worked out here (a phone on its side reports about 59px each side)
function useSafeX(w: number, h: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [safe, setSafe] = useState({ l: 0, r: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const l = Math.round(parseFloat(cs.paddingLeft) || 0);
    const r = Math.round(parseFloat(cs.paddingRight) || 0);
    setSafe((s) => (s.l === l && s.r === r ? s : { l, r }));
  }, [w, h]);
  return { safe, probe: <div ref={ref} aria-hidden="true" className="pad-x-safe pointer-events-none invisible fixed left-0 top-0 h-0 w-0" /> };
}

/**
 * how far in from the left the camera's free area starts, so that an entry framed in it keeps its
 * places out from under the year in the top-left corner: the circle the places are fitted into is
 * moved right, clear of the year's block, by as much as the area is wider than tall and no more,
 * so the view is never smaller for it. the free area is the window less the chrome round it:
 * right edge x1, bottom edge y1, top edge top
 */
export function yearClear(x1: number, y1: number, top: number, on = true): number {
  if (!on) return 0;
  const h = y1 - top;
  const slack = x1 - h;
  if (h <= 0 || slack <= 0) return 0;
  const reach = (FIT_MARGIN * h) / 2;
  const dy = top + h / 2 - YEAR_BLOCK.bottom;
  if (dy >= reach) return 0;
  // the circle's centre has to stand this far right: then the free area's left edge is where the
  // centre is the middle of it
  const cx = YEAR_BLOCK.right + Math.sqrt(reach * reach - Math.max(0, dy) ** 2);
  return Math.round(Math.min(slack, Math.max(0, 2 * cx - x1)));
}
// the opening's title stands in line with the year above it
const HERO_LEFT = 24;
const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };
// the flat map is fitted clear of the reading scrim's feather, its sea running on under it
const MAP_FEATHER = { right: SCRIM_FEATHER };
// 'You left the path.' and Carry on, on one row (TourBar's PathLeft, about 227px)
const LEFT_NOTE_W = 232;
const NO_AVOID: { x: number; y: number; w: number; h: number }[] = [];
// hidden, not display: none: the chrome keeps its size and place (the sheet's height is written
// straight to it, the key and the buttons are measured), and a screen reader and Tab pass it by
const CHROME_HIDDEN: React.CSSProperties = { visibility: 'hidden' };

export default function AppShell({ onWorld, storyUp = false }: { onWorld: (w: World) => void; storyUp?: boolean }) {
  const app = useApp();
  const nb = useNeighbours();
  const world = useWorld();
  const vp = useViewport();
  const side = vp.dock === 'side';
  const globeRef = useRef<GlobeHandle>(null);
  const sheetRef = useRef<BottomSheetHandle>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  // the dock only exists in the side layout, so the measuring follows the layout
  const dock = useElementSize(dockRef, side);
  // a first visit opens with the reading folded away (the side reader to its card, the sheet to a
  // peek), so the planet has the window; the opening's end brings it back
  const [readerOpen, setReaderOpen] = useState(() => !app.opening);
  const [firstSnap] = useState<SnapId>(() => (app.opening ? 'peek' : 'half'));
  const [snap, setSnap] = useState<SnapId>(firstSnap);
  const snapRef = useRef(snap);
  snapRef.current = snap;
  // where the sheet stands this instant (snapRef follows a render later), and whether the move
  // being reported is the shell's own (a path's stop, play) rather than the reader's hand
  const snapNow = useRef<SnapId>(firstSnap);
  const ownSnap = useRef(false);
  const snapOwn = useCallback((id: SnapId) => {
    ownSnap.current = true;
    try {
      sheetRef.current?.snapTo(id);
    } finally {
      ownSnap.current = false;
    }
  }, []);
  // the time lens, open on the globe: on a phone the sheet drops to its peek, so the lens has the map
  const lensUp = useSyncExternalStore(subscribeLens, lensOpen, () => false);
  useEffect(() => {
    if (lensUp && !side && snapNow.current !== 'peek') snapOwn('peek');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lensUp]);
  // the sheet is at a peek because a path's stop put it there, and the reader has not moved it since
  const autoPeek = useRef(false);
  // the reader has pulled the sheet up during this path: a short screen stops folding it at every stop
  const pulledUp = useRef(false);
  // start from the sheet's own opening height so nothing jumps when it reports in
  const [measuredSheetH, setSheetH] = useState(() => Math.round(window.innerHeight * SNAP_FRACTION[firstSnap]));
  // on a short bottom dock even the folded sheet would put the card over the top bar
  const sheetH = app.opening && vp.h <= 540 ? 0 : measuredSheetH;
  const [menu, setMenu] = useState(false);
  const [list, setList] = useState(false);
  // the list of the path's stops, opened from the count in its bar
  const [stopsOpen, setStopsOpen] = useState(false);
  // the story doesn't play on behind the menu, the list of events or the path's stops, any more
  // than behind the dialogs the app's own state knows about (the menu's Play closes the menu as
  // it starts)
  const { setPlaying } = app;
  useEffect(() => {
    if (menu || list || stopsOpen) setPlaying(false);
  }, [menu, list, stopsOpen, setPlaying]);
  // a ruler's story has the window: the globe is its to drive (through the port), and everything
  // that floats over the globe steps aside. kept mounted, hidden and inert: the reader's place,
  // the sheet's height and the timeline's frame live in them, and come back as they were. from
  // the moment the player is up (storyUp): while its code is still arriving the app stays as it
  // was, rather than standing bare. and off in the same render as the story closes, so the globe
  // is handed back with the app's own room around it
  const storyMode = !!app.story && storyUp;
  useEffect(() => {
    if (!storyMode) return;
    setMenu(false);
    setList(false);
    setStopsOpen(false);
  }, [storyMode]);
  const [veil, setVeil] = useState(true);
  const [webgl] = useState(() => webgl2Available());
  const [glFailed, setGlFailed] = useState(false);
  // with the flat map standing in there is no globe to turn, so names in the reading stay words
  useEffect(() => setFlatMap(!webgl || glFailed), [webgl, glFailed]);
  // a lost webgl context usually comes back (a gpu reset, a long spell in the background); a
  // fresh globe is mounted when it does, and the flat map takes over if it doesn't
  const [globeGen, setGlobeGen] = useState(0);
  const lostTimer = useRef(0);
  useEffect(() => () => clearTimeout(lostTimer.current), []);
  // the reading and the timeline paint first; the globe (three.js, shaders, imagery) starts
  // once the browser has a moment, so it never competes with the text for the network
  const [globeGo, setGlobeGo] = useState(false);
  useEffect(() => {
    const go = () => {
      setGlobeGo(true);
      if (webgl) askEarly();
      // the path's bar too: by the time a path starts it is there
      void loadTourBar().catch(() => undefined);
    };
    // Safari only gained requestIdleCallback recently
    const w = window as Window & { requestIdleCallback?: Window['requestIdleCallback'] };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(go, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(go, 250);
    return () => clearTimeout(t);
  }, [webgl]);
  // a globe that starts and never arrives (a chunk or an image that stalls is neither a
  // success nor a failure) kept its curtain up for the whole visit: each globe mounted gets 45
  // seconds of the page being on screen to show its first frame, then the flat map takes over
  useEffect(() => {
    if (!webgl || glFailed || !globeGo) return;
    return watchGlobe(() => setGlFailed(true));
  }, [webgl, glFailed, globeGo, globeGen]);
  // the story player asks for the globe's port each time it wants it: a lost context makes a new
  // globe and a new port, and the flat map has none
  const { provideStoryGlobe } = app;
  useEffect(() => {
    provideStoryGlobe(() => (webgl && !glFailed ? (globeRef.current?.story() ?? null) : null));
    return () => provideStoryGlobe(null);
  }, [provideStoryGlobe, webgl, glFailed]);
  const displaced = useViewDisplaced();
  // the globe has been turned away from the event (by hand, or to a place the reader asked to
  // see): its 'Back to this event' button lights up as the way back (GlobeControls reads it from
  // the store, so saying so re-renders nothing here). a new event frames itself
  useEffect(() => reportWandered(false), [app.event.id]);
  const frameEvent = useCallback(() => {
    globeRef.current?.frameEvent();
    reportWandered(false);
  }, []);

  // the opening (Opening.tsx): the paths are offered once the planet has had the window to itself
  // for a moment after its first frame, or after a few seconds anyway, so a slow globe never
  // keeps the way in hidden. the offer's height is room the globe frames itself above
  const [openingH, setOpeningH] = useState(0);
  const [planetSeen, setPlanetSeen] = useState(false);
  // the opening's film (prelude.ts): where the planet is up before its card and nothing has been
  // pressed, the globe plays Rome's rise first and the card waits for its end. while it plays it
  // holds the page: everything over the globe is out of reach but its own Skip. `filmComing`: its
  // code has been asked for. `filmed`: it played to its end, so what follows it is its rest
  const preludePhase = usePreludePhase();
  const filming = preludePhase === 'playing' || preludePhase === 'landing';
  const [filmComing, setFilmComing] = useState(false);
  const filmed = useRef(false);
  useEffect(() => {
    if (!app.opening || planetSeen || filming) return;
    // while the film's code is on its way the wait starts over, and still ends: a request that
    // stalls must not keep the way in hidden. the film is refused from that moment, not from the
    // render that follows it: its code landing in between would start it under the card
    const t = window.setTimeout(
      () => {
        filmRefused.current = true;
        setPlanetSeen(true);
      },
      !webgl || glFailed ? 400 : filmComing ? 4000 : 3500
    );
    return () => window.clearTimeout(t);
  }, [app.opening, planetSeen, webgl, glFailed, filmComing, filming]);
  useEffect(() => {
    if (preludePhase === 'landing') filmed.current = true;
    if (preludePhase !== 'landing' && preludePhase !== 'over') return;
    setFilmComing(false);
    // no finger on the page as it ends: the card at once (and with a mouse held down: its click
    // never goes to what comes up under it)
    if (!preludePressed()) return setPlanetSeen(true);
    // one is down (on Skip in the film's last moment, or anywhere): the card waits for it to lift,
    // and a moment more. up at once, it stood under the finger, and the click went to whichever
    // of its buttons was there (Skip stands where the card's buttons come). a press never let go
    // still gets the card, from the wait above, which begins again once the film is over
    let t = 0;
    const off = onPreludeLift(() => {
      t = window.setTimeout(() => setPlanetSeen(true), 120);
    });
    return () => {
      window.clearTimeout(t);
      off();
    };
  }, [preludePhase]);
  // whether the film may begin, and the room it has, as they stand when it is asked. `filmRefused`
  // is for good (the card is on its way, or the film's code was asked for once already): the
  // render never sets it back, as it does `mayFilm`
  const mayFilm = useRef(false);
  const filmRefused = useRef(false);
  const filmRoom = useRef({ insets: NO_INSETS, card: NO_INSETS, cardAvoid: NO_AVOID, avoid: NO_AVOID, compact: false });
  const [globeDrawn, setGlobeDrawn] = useState(false);
  const { events } = app;
  const onGlobeReady = useCallback(() => {
    setGlobeDrawn(true);
    const card = () => {
      filmRefused.current = true;
      window.setTimeout(() => setPlanetSeen(true), 1100);
    };
    const may = () => !filmRefused.current && mayFilm.current && motionOK() && !document.hidden && romeGrowsWaiting();
    if (!may()) return void card();
    // asked for once: a globe that comes back after a lost context does not ask again
    filmRefused.current = true;
    setFilmComing(true);
    // its rest, too, so nothing is waited for when it lands
    void import('../lib/romeGrowsRun').catch(() => undefined);
    import('../lib/preludeRun').then(
      (m) => {
        const port = globeRef.current?.story();
        // a press, a dialog, a hidden tab or a lost context in the moment its code took to come:
        // no film, and the card as soon as it would have come without one
        if (!port || !port.ready || !mayFilm.current || !motionOK() || document.hidden || !romeGrowsWaiting()) {
          setFilmComing(false);
          return void card();
        }
        try {
          m.runPrelude({ port, events, room: () => filmRoom.current });
          say('A short film of Rome’s rise is playing on the globe. Escape or the Skip button stops it.');
        } catch {
          // it could not begin: the globe is handed back, and the card comes
          endPrelude();
          port.end();
          setFilmComing(false);
          card();
        }
      },
      () => {
        setFilmComing(false);
        card();
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // under the planet as a rule. a phone held sideways (the side layout, but short) has no height
  // to spare under it, so there the offer takes the folded reader card's place at the top right
  // while it is up (under the card it ran into the timeline on a small phone, and the globe's
  // buttons beside it ran under the card), and the globe frames itself beside it. its width is
  // known before the offer is, so nothing shifts when it arrives
  const openingAside = side && vp.h < 520;
  // a phone on its side: the side layout, but short
  const sideShort = side && vp.h < 520;
  // on a desktop the offer is a title and its ways in at the low left, with no box, and the globe
  // frames itself in the room right of it: the empire the film ends on stays in sight beside it
  const openingHero = side && !openingAside;
  // wide enough for the title in two lines and the three ways in on one row
  const openingW = openingAside ? Math.min(340, Math.round(vp.w * 0.42)) : openingHero ? Math.min(580, Math.round(vp.w * 0.42)) : Math.min(520, vp.w - GAP * 2);
  const openingUp = app.opening && openingH > 0;
  const openingRoomH = openingUp && !openingAside && !openingHero ? openingH + GAP : 0;
  const openingRoomW = app.opening && openingAside ? openingW + GAP * 2 : 0;
  // the hero's room at the left, known before it is up, so nothing shifts when it arrives
  const openingRoomL = app.opening && openingHero ? HERO_LEFT + openingW + GAP * 2 : 0;
  // only once the offer is there to stand in its place. on a desktop the folded reading waits too:
  // one way on at a time, and it named an entry the card is not about
  const foldedAway = openingUp && side;
  // the opening ends with a choice (useAppState): the reading comes back (whichever layout the
  // window is in by then), and if the reader is still on the event it opened with and has pressed
  // nothing on the globe, the globe turns from the planet to it (a path, or a move to another
  // event, flies there of its own accord). on a phone the reading takes the keyboard's focus, or
  // Space on the page would start the story playing
  const openedOn = useRef(app.opening ? app.event.id : null);
  // the opening was left by Explore on my own: the reading stays folded
  const explored = useRef(false);
  const wasOpening = useRef(app.opening);
  useEffect(() => {
    if (!wasOpening.current || app.opening) return;
    wasOpening.current = false;
    // the map stays, and is fitted to the room the card has left it: the planet had stood where the
    // card's room kept it, high and small over the empty space below
    if (explored.current) {
      globeRef.current?.frameEmpire();
      // the pressed button is gone with the card: the keyboard's place goes to what names the
      // reader's place now, the folded reading (a phone: its sheet's head), not back to the page
      if (!document.activeElement || document.activeElement === document.body) {
        document.querySelector<HTMLElement>(sideRef.current ? '.reader-card-btn' : '[data-sheet-toggle]')?.focus({ preventScroll: true });
      }
      return;
    }
    setReaderOpen(true);
    if (!sideRef.current && snapNow.current === 'peek') snapOwn('half');
    if (app.event.id === openedOn.current && !app.selectedRegion && !app.selectedPolity) frameEvent();
    if (!sideRef.current && (!document.activeElement || document.activeElement === document.body)) {
      document.querySelector<HTMLElement>('[data-reader-scroll]')?.focus({ preventScroll: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.opening]);

  const topH = 56;
  const { safe, probe: safeProbe } = useSafeX(vp.w, vp.h);
  // a third of the window, so a laptop's lines run near fifty characters rather than forty, and
  // capped before they grow long: a measure the eye can track back across
  const panelFull = Math.round(Math.min(500, Math.max(340, vp.w * 0.32)));
  // a phone on its side: the reading beside the timeline (slimmed for it, down to READ_MIN), or,
  // where they don't both fit, above a timeline the width of the screen
  const besideW = sideShort ? besideWidth(vp.w, panelFull, safe.l, safe.r) : null;
  const panelW = besideW ?? panelFull;
  // the reading runs down to the foot of the screen, and the timeline ends at its left
  const runsDown = besideW != null && readerOpen;
  // the bar's height is known before it's measured (Timeline.tsx dimsFor, plus its border)
  const timelineH = dock.h || (vp.h < 700 ? 95 : 115);
  const sheetTall = !side && snap === 'full';

  // the path row: the path bar while a path runs, or the offer to carry one on. it is about 46px
  // tall. over a sheet it sits a row down, clear of the drift pill. on a short screen (a small phone
  // held sideways) that ran into the sheet's grab strip, so it rises to end above the sheet, never
  // into the top bar. half is as high as the sheet stands while it shows (a peek is never taller),
  // so it holds still as the sheet moves between them. a stop with a note or a story adds a line
  // to the bar, and the row is as tall as the bar measures
  const [barH, setBarH] = useState(0);
  const tourH = Math.max(46, barH);
  // playback holding at a story takes the row while it waits (the path bar steps aside for it)
  const storyOfferShown = !!app.playOffer && !sheetTall;
  const tourShown = !!(app.activeTour && app.tour) && !sheetTall && !storyOfferShown;
  const [offerShown, setOfferShown] = useState(false);
  // a path just left, offered back for a few seconds where its bar was (PathLeft): which path,
  // the stop it was left at, and the event the reader was on (it goes on any move)
  const [left, setLeft] = useState<{ id: string; at: number; from: string; focus: boolean } | null>(null);
  // (and not while the time lens has a phone's map: its words stand where the note would. the note
  // comes back as the lens closes)
  const leftShown = !!left && !app.tour && left.from === app.event.id && !sheetTall && !storyOfferShown && !(lensUp && !side);
  useEffect(() => {
    if (left && (left.from !== app.event.id || app.tour || app.playing || app.showLanding || app.rulers || app.story)) setLeft(null);
  }, [left, app.event.id, app.tour, app.playing, app.showLanding, app.rulers, app.story]);
  // a first visit whose opening ended by 'Explore on my own': one line by the timeline, for a
  // few seconds or until the first press on anything. it belongs to that moment, so nothing is
  // stored: it is never shown again
  const [hint, setHint] = useState(false);
  useEffect(() => {
    if (!hint) return;
    const off = () => setHint(false);
    const t = window.setTimeout(off, 12000);
    window.addEventListener('pointerdown', off, true);
    window.addEventListener('keydown', off, true);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('pointerdown', off, true);
      window.removeEventListener('keydown', off, true);
    };
  }, [hint]);
  const rowShown = tourShown || offerShown || storyOfferShown;
  // a finger has no arrow keys to be told about
  const coarse = useMemo(() => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, []);
  const halfH = Math.max(sheetH, Math.round(vp.h * SNAP_FRACTION.half));
  // a phone has no year over its globe, except while history plays (and while Rome grows behind
  // the opening): the sheet is folded and the year counts where the opening's did. the row then
  // sits under it
  const phonePlay = !side && app.playing;
  const phonePlayRef = useRef(phonePlay);
  phonePlayRef.current = phonePlay;
  const rowTopOverSheet = phonePlay ? topH + 92 : Math.max(topH + 4, Math.min(topH + 44, vp.h - halfH - tourH - GAP / 2));

  const insets = useMemo(() => {
    if (side) {
      // the reading stands on its scrim, which feathers into the map left of the column: the
      // camera frames the event's place in the map that is clear of it. and clear of the fade the
      // timeline stands on, not only of the timeline (the head of the Gulf lay in it at Trajan)
      // (the reading stands clear of the notch at the right, so its room counts the notch too)
      const right = readerOpen ? panelW + GAP * 2 + safe.r + SCRIM_FEATHER : openingRoomW;
      const bottom = timelineH + GAP * 2 + SCRIM_PAST_DOCK + openingRoomH;
      // on a phone on its side no circle in the globe's room clears the whole of the year's block
      // (the room is about as tall as the block), but beside the timeline it still moves the place
      // out from under the year's words (Cannae, Ctesiphon, Alesia, Zama, the Teutoburg Forest and
      // the Milvian Bridge at 740 and 852 wide). above a timeline the screen's width the room has no
      // width to spare, and the framing is left centred
      const clearYear = !app.opening && !(sideShort && besideW == null);
      return { top: topH, right, bottom, left: openingRoomL || yearClear(vp.w - right, vp.h - bottom, topH, clearYear) };
    }
    // on a phone the globe's window between the top bar and the sheet is a few hundred px, and the
    // row sat in it over the names: the camera frames below it while it shows. not where that
    // leaves less than the 80px the camera frames into at the least (camera.ts): on a small phone
    // held sideways the row fills the window, and framing under it put the place behind the sheet
    const bottom = Math.min(sheetH, vp.h * 0.62) + openingRoomH;
    const underRow = rowShown && vp.h - bottom - (rowTopOverSheet + tourH) >= 80;
    return { top: underRow ? rowTopOverSheet + tourH : topH, right: 0, bottom, left: 0 };
  }, [side, readerOpen, panelW, timelineH, sheetH, vp.w, vp.h, rowShown, rowTopOverSheet, openingRoomH, openingRoomW, openingRoomL, app.opening, safe.r, sideShort, besideW]);

  // somewhere else in the app asked the globe to look at a place. the dock is read through a
  // ref so that turning the phone doesn't replay the last request
  const sideRef = useRef(side);
  useEffect(() => {
    sideRef.current = side;
  }, [side]);
  // when something in the phone sheet's reading was last pressed: a request made from there (a
  // region in its list, a place named in the text) is the reader asking to see, mid-reading
  const readingPress = useRef(-Infinity);
  useEffect(() => {
    const r = app.globeRequest;
    if (!r) return;
    const g = globeRef.current;
    // back to the event: the way back from a history. the sheet stays as the reader has it
    if (r.event) {
      g?.frameEvent();
      reportWandered(false);
      return;
    }
    if (r.home || !r.at) g?.home();
    else if (r.and) g?.frame([r.at, r.and]);
    else g?.flyTo(r.at, r.distance, r.describe);
    // somewhere other than the event is on the globe now, as if the reader had turned it there
    reportWandered(true);
    if (!sideRef.current) {
      // with something to read (a region's history, from the reading or from search) or a place
      // named in the reading, the sheet stays up, but never so high the globe can't be seen
      // turning: full comes down to half, and a region opened from a peek comes up to it.
      // anything else folds it to a peek, so the place it flies to is on screen
      const toRead = !!(app.selectedRegion || app.selectedPolity);
      const fromReading = performance.now() - readingPress.current < 800;
      const at = snapRef.current;
      if (toRead || fromReading) {
        if (at === 'full' || (at === 'peek' && toRead)) snapOwn('half');
      } else snapOwn('peek');
    }
    // the selection is read as it stands when the request lands, not a reason to fly again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.globeRequest]);

  // a path opens with the globe flying to its first stop and the bar that walks it, and a sheet
  // at full height hid both (the bar only shows below full): it comes down to half. starting a
  // path makes a new tour object; Back and Forward along it keep the one that's running
  useEffect(() => {
    if (app.tour && !sideRef.current && snapRef.current === 'full') snapOwn('half');
  }, [app.tour]);

  // a path's stop on a phone. where the stop's line is about the globe (Tour.globe) the reading
  // opens at a peek, so the thing the line talks about has the screen; on a short screen (what
  // Safari leaves of an iPhone) every stop does but one whose line is about the reading
  // (Tour.reading), until the reader pulls the reading up, which is their answer for the rest of
  // the path. a peek the shell made comes back up at the next stop
  // that is about the reading; one the reader made, or a sheet the reader has moved, is left alone
  const stopId = app.tour && app.activeTour && app.tourPos >= 0 ? app.event.id : null;
  const pathId = app.tour?.tourId ?? null;
  // (the effects themselves are PathStage's, in the bar's file: they run only while a path does)
  const snapAt = useCallback(() => snapNow.current, []);
  const showWide = useCallback(() => {
    globeRef.current?.home();
    reportWandered(true);
  }, []);

  // play on a phone folds the reading to a peek, so the globe has the screen (it used to run
  // behind the sheet). pulling the sheet up again stops it (onSnapChange)
  useEffect(() => {
    if (app.playing && !side && snapNow.current !== 'peek') snapOwn('peek');
  }, [app.playing, side, snapOwn]);
  // whether the sheet about to report in is a new one (the window turned from wide to narrow):
  // its first placing is not the reader's hand
  const sheetFresh = useRef(true);
  const wasSide = useRef(side);
  if (wasSide.current !== side) {
    wasSide.current = side;
    sheetFresh.current = true;
  }

  // a sentence chosen in search has to be seen: the reader opens, or the phone's sheet comes up
  // from a peek. the first run is the page opening, which chose nothing
  const found = useFindTargetVersion();
  const foundSeen = useRef(found);
  useEffect(() => {
    if (foundSeen.current === found) return;
    foundSeen.current = found;
    // during a first visit's opening it is the reader's first choice, and ends it
    if (app.opening) app.endOpening();
    if (sideRef.current) setReaderOpen(true);
    else if (snapRef.current === 'peek') snapOwn('half');
  }, [found]);

  // globe keys: zoom, back to the event, the whole world, north up, and a turn each way (the
  // arrows are the story's, so the turns are the four keys under the right hand)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;
      // an open dialog owns the keyboard; the globe behind it shouldn't move
      if (document.querySelector('[aria-modal="true"]')) return;
      const g = globeRef.current;
      if (!g) return;
      if (e.key === '+' || e.key === '=') {
        g.zoomIn();
        reportWandered(true);
      } else if (e.key === '-' || e.key === '_') {
        g.zoomOut();
        reportWandered(true);
      } else if (e.key === 'f' || e.key === 'F') frameEvent();
      else if (e.key === 'w' || e.key === 'W') {
        g.home();
        reportWandered(true);
      }
      else if (e.key === 'n' || e.key === 'N') g.northUp();
      else {
        const turn = TURN_KEYS[e.key.toLowerCase()];
        if (turn) g.turn(turn[0], turn[1]);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [frameEvent]);

  // the caption over the globe is aria-hidden, so a screen reader hears the event here. it waits
  // for a scrub to settle, says nothing while playing, and catches up when play stops. a new era
  // is said once, before the event, the first time the reader is heard to arrive in it
  const spokenId = useRef(app.event.id);
  const spokenEra = useRef(app.event.era);
  const { id: eventId, year: eventYear, title: eventTitle, era: eventEra } = app.event;
  const speak = useRef<(text: string) => void>(() => undefined);
  const say = useCallback((text: string) => speak.current(text), []);
  // a look is said once as it begins, with where the way back is: the row that offers it is
  // only seen, and a listener who followed a link would not know it had appeared
  const awayId = app.away?.id ?? null;
  const placeTitle = app.away ? app.events[app.place]?.title ?? '' : '';
  const saidAway = useRef(awayId);
  useEffect(() => {
    if (app.playing || spokenId.current === eventId) return;
    const t = setTimeout(() => {
      spokenId.current = eventId;
      const name = ERAS.find((e) => e.id === eventEra)?.name;
      const fresh = name && eventEra !== spokenEra.current ? `A new period, ${eraPhrase(name)}. ` : '';
      spokenEra.current = eventEra;
      const look = awayId && saidAway.current !== awayId ? `. You have stepped away from ${placeTitle}: the first button in the reading goes back to it` : '';
      saidAway.current = awayId;
      say(`${fresh}${formatYear(eventYear)}: ${eventTitle}${look}`);
    }, 400);
    return () => clearTimeout(t);
  }, [eventId, eventYear, eventTitle, eventEra, app.playing, awayId, placeTitle, say]);
  // playback's offer of a story (PlayStoryOffer) is only seen, near the top: it is said once as
  // it comes, with what happens if nothing is done. nothing is said when it goes
  const offeredId = app.playOffer?.id ?? null;
  const offeredName = app.playOffer?.name ?? '';
  useEffect(() => {
    if (offeredId) say(`${offeredName}’s story is offered at the top of the page. History plays on in a few seconds.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offeredId]);

  // Rome growing behind the opening's card (useRomeGrows): the globe, the year and the key show
  // another event for a while; the reading, the address and the timeline stay where they are
  const openingShown = planetSeen && !app.showLanding && !app.showGlance && !app.showMisconceptions && !app.showAbout && !app.showPalette && !app.showHelp && !app.rulers && !app.story && !menu && !list;
  mayFilm.current = app.opening && !planetSeen && !sheetTall && webgl && !glFailed && !app.showLanding && !app.showGlance && !app.showMisconceptions && !app.showAbout && !app.showPalette && !app.showHelp && !app.rulers && !app.story && !menu && !list;
  const growing = useRomeGrows(app.opening && openingShown && globeDrawn && webgl && !glFailed && !sheetTall, filmed.current);
  // the film played to its end holds its last frame until Rome's widest map is on the globe to
  // take its place, then lets go; and lets go anyway, if that map never comes
  useEffect(() => {
    if (preludePhase !== 'landing') return;
    if (growing != null) {
      endPrelude();
      return;
    }
    // a finger still down keeps the card back, and the map with it: the wait for the map begins
    // when it lifts, or the open entry's map showed in between. not for ever: the film's own
    // watchdog ends it three seconds past its end, whatever is down
    let t = 0;
    const wait = () => {
      t = window.setTimeout(endPrelude, 1800);
    };
    const off = preludePressed() ? onPreludeLift(wait) : void wait();
    return () => {
      window.clearTimeout(t);
      off?.();
    };
  }, [preludePhase, growing]);
  const shownEvent = growing == null ? app.event : app.events[growing];
  const shownControl = useMemo(() => (growing == null ? app.control : app.timeline.stateAt(growing)), [growing, app.control, app.timeline]);
  const shownLastChanged = useMemo(() => (growing == null ? app.lastChanged : app.timeline.lastChangedAt(growing)), [growing, app.lastChanged, app.timeline]);
  // what changed since the moment before, for the globe's flash; the open event's own once it rests.
  // a step back in time (the run coming round again, its rest on 114 CE) has nothing to flash
  const grewFrom = useRef<number | null>(null);
  const grown = useMemo(() => {
    if (growing == null) return null;
    if (grewFrom.current != null && growing < grewFrom.current) return [];
    const was = app.timeline.stateAt(grewFrom.current ?? app.index);
    const now = app.timeline.stateAt(growing);
    return (Object.keys(now) as (keyof typeof now)[]).filter((r) => now[r] !== was[r]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [growing]);
  useEffect(() => {
    // as the run starts the camera comes in from the whole planet to hold the empire at its widest;
    // after that the globe leaves it alone (`still`): a finished run rests there, and a stopped one
    // leaves the camera in the hand that stopped it
    if (growing != null && grewFrom.current == null) globeRef.current?.frameEmpire();
    grewFrom.current = growing;
  }, [growing]);
  // the window resized, or the phone turned, while Rome grows or rests: the camera kept the old
  // window's fit (Britain under the year, Egypt off the edge, or the empire a thumbnail). it is
  // fitted again to the room the globe has now, once the resize has settled; the run goes on
  const growsOn = growing != null;
  const room = `${side}|${vp.w}|${vp.h}|${insets.top}|${insets.right}|${insets.bottom}|${insets.left}`;
  const fittedTo = useRef<string | null>(null);
  useEffect(() => {
    if (!growsOn) {
      fittedTo.current = null;
      return;
    }
    // the run's own first fit, just above
    if (fittedTo.current == null) fittedTo.current = room;
    if (fittedTo.current === room) return;
    const t = window.setTimeout(() => {
      fittedTo.current = room;
      globeRef.current?.frameEmpire();
    }, 250);
    return () => window.clearTimeout(t);
  }, [growsOn, room]);
  // while it runs the running year is the only year in full ink: the folded reading, the phone's
  // peek row and the timeline, which stay with the open event, step back, and are back the moment
  // it stops
  const steppedBack = growing != null || filming ? { opacity: 0.4, transition: 'opacity 600ms ease' } : undefined;
  // the globe and the big year on another entry than the reader's: the folded reading, which names
  // the reader's, is out of sight until a way in is chosen (the timeline and the sheet follow the globe)
  const openingLook = app.opening && (filming || growing != null);
  // the card's story: the one behind what the globe shows, the empire the opening rests on, or the
  // reader's own entry once a skip has put the globe back on it, or the first story after it
  // (Trajan's over the huts of 1000 BCE was about another map)
  const storyIx = useRulerIndex();
  // fixed by whether the film played, not by the run: with no film, Rome grows behind the card
  // from a few seconds in, and the offer would change under the reader's eye. after the film it
  // holds from the film's landing while the globe rests on Trajan's empire (a slow phone showed
  // Romulus's for a frame between the two); a press that stops the rest puts the globe back on
  // the reader's entry, and the offer goes with it
  const looking = filmed.current && (growing != null || preludePhase === 'landing');
  const restStory = useMemo(() => {
    if (!app.opening || !storyIx) return null;
    const rest = app.events[eventIndexById(GROWTH_REST)];
    if (looking) return rest ? storyIx.forEvent(rest.id, rest.year) : null;
    // the reader's entry, or the first story after it (the huts of 1000 BCE lead to Romulus)
    for (let i = app.index; i < Math.min(app.events.length, app.index + 40); i++) {
      const offer = storyIx.forEvent(app.events[i].id, app.events[i].year);
      if (offer) return offer;
    }
    return rest ? storyIx.forEvent(rest.id, rest.year) : null;
  }, [app.opening, app.events, app.index, storyIx, looking]);
  // the caption keys its count on the index: with the open event's it held still and the years
  // jumped, so it is handed the moment's own, and counts back to rest when the run ends
  const yearApp = useMemo(() => (growing == null ? app : { ...app, event: shownEvent, index: growing }), [app, growing, shownEvent]);
  // a phone's year comes in softly as the run starts and, when it ends or a touch stops it, stays
  // while it fades, counting back to rest with the globe under it: it had popped in and out
  // and the same while history plays on a phone, whose sheet is folded then
  const yearUp = growing != null || phonePlay || filming;
  const [yearFading, setYearFading] = useState(false);
  const [yearWasUp, setYearWasUp] = useState(false);
  if (yearUp !== yearWasUp) {
    setYearWasUp(yearUp);
    setYearFading(!yearUp);
  }
  useEffect(() => {
    if (!yearFading) return;
    const t = window.setTimeout(() => setYearFading(false), motionOK() ? DUR.tell : 0);
    return () => window.clearTimeout(t);
  }, [yearFading]);

  const families = useMemo(() => {
    const s = new Set<string>();
    if (world) for (const a of world.active(shownEvent.year)) s.add(a.polity.family);
    return s;
  }, [world, shownEvent.year]);
  const veiled = !!world?.hasZones && veil && world.knownZones(shownEvent.year).length < world.data.zones.length;

  const fixView = useCallback(() => {
    fixMobileView({ resettleSheet: () => sheetRef.current?.snapTo(snap) });
  }, [snap]);

  const changedHere = useMemo(() => app.diff.map((d) => d.region), [app.diff]);
  const changed = grown ?? changedHere;

  const controlsBottom = side ? timelineH + GAP * 2 : Math.min(sheetH, vp.h * 0.62) + GAP + openingRoomH;
  // beside the offer when it stands at the right, as beside the open reader
  const controlsRight = side ? (readerOpen ? panelW + GAP * 2 : openingRoomW || GAP) : GAP;

  // the column's height: five buttons on a side dock (zoom, zoom, the event, the world, north), two
  // on a phone, and the lens's once the globe is up to open it. 36px each under a mouse, 44 under
  // a finger, with a little for the hairline between
  const lensShown = globeDrawn && !filming;
  const ctlBtnH = side && !coarse ? 36 : 44;
  // a finger pinches to zoom, so a phone gets only the buttons a gesture can't do. a phone on its
  // side too: its six at 44px stood taller than the room over the timeline, and Zoom in lay on the
  // top bar's Menu with the reading folded
  const ctlMinimal = !side || (sideShort && coarse);
  const colH = (lens: boolean) => ((ctlMinimal ? 2 : 5) + (lens ? 1 : 0)) * ctlBtnH + (ctlMinimal ? 4 : 8);
  // where the globe's room under the top bar is shorter than the column (a small phone on its
  // side: 568 by 320 leaves 96px over a peek), the lens's button goes first: the reading's Compare
  // row and T still open it
  const lensInCol = lensShown && vp.h - controlsBottom - colH(true) >= topH;
  const ctlColH = colH(lensInCol);
  // the globe's buttons, measured where they stand: a notch's inset is in their offset and the
  // phone's column is narrower than the side dock's, neither of which a constant knows
  const ctlRef = useRef<HTMLDivElement>(null);
  const ctlShown = !sheetTall && webgl && !glFailed;
  // out of sight and out of reach: while the film plays, on a phone while the opening's card is up,
  // and where even the column without the lens is taller than the globe's room under the top bar
  // (568 by 320 with the sheet at half: the lens lay on the Menu). a peek gives it its room back
  const ctlNoRoom = vp.h - controlsBottom - ctlColH < topH;
  const ctlAside = filming || (!side && app.opening && openingUp) || ctlNoRoom;
  const [ctlBox, setCtlBox] = useState<{ left: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const el = ctlRef.current;
    if (!el) {
      setCtlBox(null);
      return;
    }
    const measure = () => {
      const r = el.getBoundingClientRect();
      const left = Math.round(r.left);
      const w = Math.round(r.width);
      setCtlBox((b) => (b && b.left === left && b.w === w ? b : { left, w }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    // the column slides when the reader opens or closes: measured again where it comes to rest
    el.addEventListener('transitionend', measure);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      el.removeEventListener('transitionend', measure);
      window.removeEventListener('resize', measure);
    };
  }, [ctlShown, controlsRight, vp.w]);
  // how far in from the right edge a card must stop to keep the column in sight. while it slides
  // its measure is where it was, so where it is going counts too, whichever is further in
  const ctlRight = ctlShown && ctlBox ? Math.max(vp.w - ctlBox.left, controlsRight + ctlBox.w) + GAP : 0;

  // the part of the window a card on the globe may cover: clear of the top bar, the reader, the
  // timeline and the globe's buttons, and on a phone of the whole sheet (its true height, not the
  // capped one the camera frames by: a card may not sit under the sheet just because the camera
  // looks past it). a card is drawn over the buttons' column and it hid them, though taps went through
  const cardRoom = useMemo(
    () =>
      side
        ? { top: topH, right: Math.max(readerOpen ? panelW + GAP * 2 + safe.r : 0, ctlRight, openingRoomW), bottom: timelineH + GAP * 2 + openingRoomH, left: 0 }
        : { top: insets.top, right: ctlRight, bottom: sheetH + openingRoomH, left: 0 },
    [side, readerOpen, panelW, timelineH, insets.top, sheetH, ctlRight, openingRoomW, openingRoomH, safe.r]
  );

  // on a short side dock the globe buttons' column (188 tall, from the timeline up) reaches the
  // folded reader card at the top right, and the card covered Zoom in and out (a tap on + opened
  // the reader): there the card steps left of the column instead
  // (taller by its way back while the reader looks elsewhere)
  const foldedH = 64 + (app.away || app.selectedRegion || app.selectedPolity ? 50 : 0);
  const foldedShift = side && !readerOpen && !openingRoomW && vp.h - controlsBottom - ctlColH < topH + 4 + foldedH + GAP ? 48 + GAP : 0;
  // the open key (300) and the theme chip (about 120) side by side need about 430px left of the
  // globe buttons. on a narrow side dock they don't get it, and the chip slid under the reader;
  // stacked above the key it ran into the year caption on short screens, so there it rides in
  // the key itself (beside it folded, at its top open)
  const chipInKey = side && app.tagFilter !== 'all' && vp.w - controlsRight - 48 - GAP * 3 < 430;
  // clearing the filter takes the chip (and the button you pressed) away: focus goes to play first
  const clearFilter = () => {
    document.querySelector<HTMLElement>('[data-play]')?.focus();
    app.setTagFilter('all');
  };
  const chip = side && app.tagFilter !== 'all' ? <FilterChip tag={app.tagFilter} onClear={clearFilter} className="pointer-events-auto" /> : null;

  // the path row floats over the globe: clear of the reader (open, or folded to its card), of the
  // year, and of the globe controls wherever their column reaches up to it
  // the year at its widest, with a step's 'how long' beside it (1000 BCE, 247 years earlier)
  const captionW = 300;
  // (the notch's inset is added where the row is placed)
  const tourRight = side ? (readerOpen ? insets.right - safe.r : FOLDED_W + GAP * 2 + foldedShift) : 0;
  const ctlTop = vp.h - controlsBottom - ctlColH;
  // beside the year where there's room; on a narrower side dock under it, from the left edge
  const tourLow = side && vp.w - tourRight - captionW < 440;
  const tourTop = !side ? rowTopOverSheet : tourLow ? topH + 104 : topH + 4;
  const tourLeft = side && !tourLow ? captionW : 0;
  // it only has to stop short where the column actually reaches it
  const rowRight = ctlTop < tourTop + tourH + 4 ? Math.max(tourRight, controlsRight + 48 + GAP) : tourRight;
  const tourPlace: React.CSSProperties = { top: tourTop, left: tourLeft, right: `calc(${rowRight}px + env(safe-area-inset-right, 0px))` };
  // the bar or the offer fills the row, less 12px a side, up to 672px (max-w-2xl), centred
  const rowW = Math.max(0, vp.w - tourLeft - rowRight - 24);
  const barW = Math.min(672, rowW);
  const barX = tourLeft + 12 + (rowW - barW) / 2;
  // the key grows up from above the dock or the sheet, and stops short of the year (side), the top
  // bar, and the path row wherever it runs above the key from the left edge. open, the key is never
  // shorter than 72px (Legend), so where the row leaves it less room than that it waits for the
  // path (or the offer) to end or the sheet to go down: under the row it could be neither read nor
  // folded
  const tourOverKey = rowShown && (!side || tourLow);
  const keyBottom = vp.h - controlsBottom;
  const keyCeil = Math.max(side ? topH + 84 : topH, tourOverKey ? tourTop + tourH : 0);
  // (a phone's key opens as a panel over the foot of the screen when it has too little room, so
  // there only the folded pill, 40px, has to clear the row)
  // and on a short screen on its side (a phone's browser bars take its height) the folded key must
  // also clear the year block above it, measured, since the ruler's line can take two lines: it
  // stood on Principate and Trajan's name in Safari. where it can't stand under the block it stands
  // beside it, to its right, and only where there is no room there either does it wait
  // the folded pill: a finger's 44 px, a pointer's 40
  const pillH = coarse ? 44 : 40;
  const [yearBox, setYearBox] = useState<{ bottom: number; right: number } | null>(null);
  useLayoutEffect(() => {
    if (!side) return setYearBox(null);
    const el = document.querySelector<HTMLElement>('.stage-caption');
    if (!el) return setYearBox(null);
    // watched, not read once: the line of who ruled arrives after the year and can take two lines.
    // in whole pixels, and its right edge only where the key can't stand under it: the count
    // changes the block's width by a sliver at every step, and each one drew the whole shell again
    const measure = () => {
      const b = el.getBoundingClientRect();
      const bottom = Math.ceil(b.bottom);
      const right = Math.ceil(b.right);
      const under = keyBottom - pillH >= bottom + GAP / 2;
      setYearBox((was) => (was && was.bottom === bottom && (under || was.right === right) ? was : { bottom, right }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [side, vp.w, vp.h, keyBottom, pillH]);
  const keyUnderYear = !side || !yearBox || keyBottom - pillH >= yearBox.bottom + GAP / 2;
  // beside the block: from its right edge to the globe's buttons, room for the pill (about 90 px)
  const keyBesideYear = !keyUnderYear && !!yearBox && vp.w - Math.max(ctlRight, controlsRight + 48 + GAP) - (yearBox.right + GAP) >= 90;
  const keyFits = (!tourOverKey || keyBottom - (side ? 72 : 40) >= tourTop + tourH + GAP / 2) && (keyUnderYear || keyBesideYear);
  const keyLeft = keyBesideYear && yearBox ? Math.round(yearBox.right + GAP) : GAP;

  // the folded key (and the filter chip beside it), measured: a card raised low on the globe lay
  // over it. the globe keeps a card clear of this box rather than of a strip across its room: a
  // strip cost every card pressed beside the key its words. the open key is a panel you asked for,
  // and a card may lie over it as it always could; kept clear of, a tall one left a card no room
  const keyRef = useRef<HTMLDivElement>(null);
  // on a small phone the opening leaves the globe so little height that the key lay on the big
  // year while Rome grows: there it waits until the opening is over
  const keyWaits = !side && app.opening && keyBottom - 40 < topH + 10 + 84;
  // the opening's title stands where the key would on a desktop, and just under it on a phone: it
  // comes with the first choice. on a phone the time lens needs the map: the key waits while it is open
  const keyShown = !sheetTall && keyFits && !keyWaits && !(app.opening && (openingHero || openingUp)) && !(lensUp && !side);
  // the play speed, beside the key while history plays on a side dock
  const speedShown = side && app.playing && !sheetTall;
  const [keyBox, setKeyBox] = useState<{ left: number; right: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = keyRef.current;
    if (!el) {
      setKeyBox(null);
      return;
    }
    // in the shell's pixels, the frame the card's room is in (a scrolled page moves the window's),
    // and inside the notch padding, which a phone on its side has and a resize observer never sees
    const measure = () => {
      const cs = getComputedStyle(el);
      const left = Math.round(el.offsetLeft + parseFloat(cs.paddingLeft));
      const right = Math.round(el.offsetLeft + el.offsetWidth - parseFloat(cs.paddingRight));
      const box = el.querySelector('[data-key-folded]') ? { left, right, h: el.offsetHeight } : null;
      setKeyBox((b) => (b?.left === box?.left && b?.right === box?.right && b?.h === box?.h ? b : box));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [keyShown, vp.w, vp.h]);
  // where the key comes to rest, its foot an inset from the shell's like the card's room (on a
  // phone it slides with the sheet)
  const cardKey = useMemo(
    () => (keyShown && keyBox ? { left: keyBox.left, right: keyBox.right, bottom: controlsBottom, h: keyBox.h } : undefined),
    [keyShown, keyBox, controlsBottom]
  );
  // a path just left, on a phone: its note and Carry on stand just above the sheet, near the thumb
  // that left it, not at the top of the map over its names. beside the folded key on the sheet's
  // edge where the note fits between it and the globe's buttons, else a row above the key. (the
  // row's own padding is the 12px gap at either side)
  const keyEnd = keyShown ? (keyBox ? keyBox.right : vp.w) : 0;
  const besideKey = vp.w - Math.max(0, ctlRight - GAP) - keyEnd - GAP * 2 >= LEFT_NOTE_W;
  const leftPlace: React.CSSProperties = side
    ? tourPlace
    : besideKey
      ? { left: keyEnd, right: Math.max(0, ctlRight - GAP), bottom: controlsBottom }
      : { left: 0, right: Math.max(0, ctlRight - GAP), bottom: controlsBottom + (keyShown ? (keyBox?.h ?? 40) + GAP / 2 : 0) };

  // the opening's offer: centred under the planet, just above the dock or the sheet, or at the
  // top right in the folded reader card's place (openingAside). on a side dock it moves right of
  // the key while the key is open (300 wide), where there is room for both before the globe's buttons
  const openingTop = topH + 4;
  const openingBottom = side ? timelineH + GAP * 2 : Math.min(sheetH, vp.h * 0.62) + GAP;
  const keyOpen = keyShown && !keyBox;
  const centred = Math.round((vp.w - openingW) / 2);
  const pastKey = GAP + 300 + GAP;
  // the explore hint, on a side dock: beside the key where there is room for it
  const hintLeft = keyShown ? (keyBox ? keyBox.right + GAP : pastKey) : GAP;
  const hintBeside = vp.w - hintLeft - (controlsRight + 48 + GAP * 2) >= 300;
  const openingLeft = openingHero ? HERO_LEFT : side && keyOpen && centred < pastKey && pastKey + openingW <= vp.w - GAP * 2 - 48 ? pastKey : centred;
  // the hero stands a little clear of the timeline, the card above a phone's sheet
  const openingFoot = openingHero ? openingBottom + GAP : openingBottom;
  const openingPlace = useMemo<React.CSSProperties>(
    () =>
      openingAside
        ? { right: `calc(${GAP}px + env(safe-area-inset-right, 0px))`, top: openingTop, width: openingW }
        : openingHero
          ? { left: `calc(${HERO_LEFT}px + env(safe-area-inset-left, 0px))`, width: openingW, bottom: openingFoot }
          : { left: openingLeft, width: openingW, bottom: openingFoot },
    [openingAside, openingHero, openingTop, openingW, openingLeft, openingFoot]
  );

  // where the chrome floats over the globe, so names on the planet keep clear of it
  const avoid = useMemo(() => {
    // the top bar: its wordmark, search and buttons sit on the globe without a backing
    // (`film`: something the opening's film hides, so its names need not keep clear of it)
    const r: { x: number; y: number; w: number; h: number; film?: true }[] = [{ x: 0, y: 0, w: vp.w, h: topH }];
    // the year: always there on a side dock, and on a phone while the opening counts Rome's years.
    // on a side dock it has who ruled under it, two lines of them in a year of four emperors
    // (the year is 56px light on a side dock, 40 on a phone; it stands clear of a notch at the left)
    if (side || app.opening || phonePlay) r.push({ x: 0, y: topH, w: (side ? 240 : 180) + safe.l, h: side ? (app.opening ? 96 : 140) : 84 });
    const ctlH = ctlColH;
    // (the buttons and the key stand clear of a notch, as their own offsets do)
    r.push({ x: vp.w - controlsRight - 48 - safe.r, y: vp.h - controlsBottom - ctlH, w: 48, h: ctlH, film: true });
    r.push({ x: 0, y: vp.h - controlsBottom - 40, w: (side && app.tagFilter !== 'all' ? 260 : 120) + safe.l, h: 40, film: true });
    // the reader and the timeline: a name running under the edge of a panel was cut in half
    // ("Thes" for Thessalonica beside the reader), and half a name reads worse than none
    if (side) {
      if (readerOpen) r.push({ x: vp.w - panelW - GAP * 2 - safe.r, y: topH, w: panelW + GAP * 2 + safe.r, h: vp.h - topH });
      else if (!foldedAway) r.push({ x: vp.w - FOLDED_W - GAP * 2 - foldedShift - safe.r, y: topH, w: FOLDED_W + GAP * 2 + foldedShift + safe.r, h: foldedH + 16 });
      r.push({ x: 0, y: vp.h - timelineH - GAP * 2, w: vp.w, h: timelineH + GAP * 2 });
    } else {
      r.push({ x: 0, y: vp.h - sheetH, w: vp.w, h: sheetH });
    }
    // the path row, on either dock: a name under its glass could be neither read nor told apart
    if (rowShown) r.push({ x: barX, y: tourTop, w: barW, h: tourH });
    // (not up while the film plays: its room is the film's own then)
    if (openingUp) r.push({ ...(openingAside ? { x: vp.w - GAP - openingW, y: openingTop, w: openingW, h: openingH } : { x: openingLeft, y: vp.h - openingFoot - openingH, w: openingW, h: openingH }), film: true });
    return r;
  }, [side, vp.w, vp.h, controlsRight, controlsBottom, readerOpen, panelW, timelineH, sheetH, app.tagFilter, foldedShift, foldedH, rowShown, barX, tourTop, barW, openingUp, openingAside, openingTop, openingW, openingLeft, openingFoot, openingH, foldedAway, app.opening, phonePlay, ctlColH, safe.r, safe.l]);

  // where the globe will sit, for the planet drawn while it loads (here, and on the globe's own
  // curtain until its first frame)
  // in a story the globe has the whole window and nothing over it to keep its names clear of (the
  // player tells it of its own chrome through the port). the globe holds these while the story has
  // it and takes the app's own back at the hand-back, from the props as they are by then
  const globeInsets = storyMode ? NO_INSETS : insets;
  const globeAvoid = storyMode ? NO_AVOID : avoid;
  // the film takes the room down to its line, including the space to the right on a
  // sideways phone. its last shot makes room for the card before it comes up
  // on a sideways phone keep the Silk Road's ends below the year and the top bar
  const stacked = vp.w < 480 || (vp.w < 640 && vp.h > 480);
  const lineH = stacked ? 96 : vp.h > 480 ? 64 : side ? 24 : GAP;
  // a wide line takes two rows. holding a third made Parthia step up a row and back
  const band = stacked ? 120 : vp.w >= 768 && vp.h <= 480 ? 56 : 68;
  const filmBottom = insets.bottom - openingRoomH + lineH;
  filmRoom.current = {
    insets: { ...insets, right: 0, left: 0, bottom: filmBottom },
    card: insets,
    cardAvoid: avoid,
    avoid: [...avoid.filter((a) => !a.film), { x: 0, y: vp.h - openingBottom - band, w: vp.w, h: band }],
    compact: vp.compact,
  };
  // a window resized or a phone turned while it plays: the film takes its new room
  useEffect(() => {
    if (filming) fitPrelude();
  }, [filming, insets, avoid, filmBottom, vp.compact, openingBottom, band]);
  const spot = useMemo(() => globeSpot(globeInsets, vp.w, vp.h), [globeInsets, vp.w, vp.h]);
  const stage = webgl && !glFailed ? (
    !globeGo ? (
      <GlobePlaceholder />
    ) : (
    <Suspense fallback={<GlobePlaceholder />}>
      <Globe
        key={globeGen}
        ref={globeRef}
        event={shownEvent}
        events={app.events}
        control={shownControl}
        lastChanged={shownLastChanged}
        changed={changed}
        selectedRegion={app.selectedRegion}
        selectedPolity={app.selectedPolity}
        insets={globeInsets}
        veil={veil}
        avoid={globeAvoid}
        // on a phone the globe has the screen while history plays: a press on it, or a hand
        // turning it, stops the play (a press that picks nothing does too)
        onSelectRegion={(r) => {
          if (phonePlayRef.current) app.setPlaying(false);
          app.setSelectedRegion(r);
        }}
        onSelectPolity={(id) => {
          if (phonePlayRef.current) app.setPlaying(false);
          app.setSelectedPolity(id);
        }}
        // an event tied to this one, pressed at its place: a look, as from its row in the reading
        onOpenEvent={(id) => app.jumpToEventId(id, { trail: true })}
        onExplore={() => {
          reportWandered(true);
          if (phonePlayRef.current) app.setPlaying(false);
        }}
        onFailed={() => {
          // a film on a globe that is gone would hold the page: it ends, and the card comes
          endPrelude();
          setGlFailed(true);
        }}
        onLost={() => {
          endPrelude();
          clearTimeout(lostTimer.current);
          lostTimer.current = window.setTimeout(() => {
            endPrelude();
            setGlFailed(true);
          }, 8000);
        }}
        onRestored={() => {
          // the globe that comes back is a new one: nothing of the old one's film goes on under it
          endPrelude();
          clearTimeout(lostTimer.current);
          setGlobeGen((g) => g + 1);
        }}
        onWorld={onWorld}
        opening={app.opening}
        still={growing != null}
        onReady={onGlobeReady}
        onLanding={(ms) => reportLanding(performance.now() + ms)}
        cardRoom={cardRoom}
        cardKey={cardKey}
        onSay={say}
      />
    </Suspense>
    )
  ) : (
    // no WebGL2 here: the flat map the app used to have still tells the story. its box runs to the
    // reading's edge and from the window's left: the room kept clear of the year and of the
    // scrim's feather is the globe camera's, and taken from a wide map's box it only made the map
    // smaller. the feather is kept clear of where the map is fitted instead
    <Suspense fallback={null}>
      <div className="absolute" style={{ top: insets.top, right: side && readerOpen ? insets.right - SCRIM_FEATHER : insets.right, bottom: insets.bottom, left: openingRoomL }}>
        <MapView
          fitInset={side && readerOpen ? MAP_FEATHER : undefined}
          control={app.control}
          lastChanged={app.lastChanged}
          events={app.events}
          currentEvent={app.event}
          changed={changed}
          focusRegions={app.event.spatialFocus}
          selectedRegion={app.selectedRegion}
          onRegionClick={(r) => app.setSelectedRegion(r)}
          showReset={false}
        />
      </div>
    </Suspense>
  );


  return (
    <div className="relative h-full overflow-hidden bg-space">
      <div className="absolute inset-0" style={spot}>
        {stage}
      </div>

      {/* the film's line and its Skip, outside everything it holds out of reach while it plays.
          gone once it has played out: the card comes up where they stood */}
      {preludePhase === 'playing' && (
        <Suspense fallback={null}>
          <PreludeLine place={{ left: GAP, right: GAP, bottom: openingBottom }} />
        </Suspense>
      )}

      {/* everything over the globe, as one: in a story it is hidden and inert, never unmounted
          (a box of its own would take the globe's presses; this one has none). while the opening's
          film plays it is inert and stays in sight: a press on it reaches the film, not the page */}
      <div className="contents" inert={storyMode || preludePhase === 'playing'} style={storyMode ? CHROME_HIDDEN : undefined}>
      {/* the dark the interface stands in: over the planet and under every control (scrim.css) */}
      <div
        aria-hidden="true"
        className="scrim"
        data-reader={side && readerOpen ? '' : undefined}
        style={{ '--scrim-reader': `${panelW + GAP * 2 + safe.r}px`, '--scrim-bottom': side ? `${timelineH + GAP * 2 + SCRIM_PAST_DOCK}px` : '0px' } as React.CSSProperties}
      />
      {safeProbe}
      {/* a first visit's offer of the paths, over the planet: first in the page while it is up
          (it is placed absolutely, so its place here is free), so the first Tab finds its buttons
          and a screen reader meets it before the top bar */}
      {app.opening && !sheetTall && (
          <Opening
            shown={openingShown}
            place={openingPlace}
            hero={openingHero}
            // after the film the map behind it rests on Trajan's: nothing grows, so it does not say so
            grows={webgl && !glFailed && motionOK() && !filming && !filmed.current}
            onHeight={setOpeningH}
            onBegin={() => {
              handOnToBar();
              app.startTour(TOURS[0].id);
            }}
            onPaths={() => app.setShowLanding(true)}
            onExplore={() => {
              setHint(true);
              // the reader begins on the map in front of them (Rome at its widest, after the film),
              // with the reading still folded: it was the first entry, a flight back to Italy in
              // 1000 BCE, and a page of reading over the globe they had chosen to look at
              explored.current = true;
              if (growing != null && growing !== app.index) app.jumpToEventId(app.events[growing].id, { replace: true });
              else app.endOpening();
            }}
            onSay={say}
            story={restStory}
            onStory={(id) => {
              // the story is watched from the map behind the card: after the film the reader is left
              // on Trajan's entry, where it rests; otherwise on their own, not on whichever step
              // Rome's growth has reached
              explored.current = true;
              const rest = eventIndexById(GROWTH_REST);
              if (filmed.current && growing != null && rest >= 0 && rest !== app.index) app.jumpToEventId(GROWTH_REST, { replace: true });
              else app.endOpening();
              app.playStory(id);
            }}
          />
      )}
      <TopBar compact={vp.compact || !side} onMenu={() => setMenu(true)} />
      {/* the offer to carry on a path sits where the path bar would, and comes straight after the
          top bar in the page, so the keyboard and a screen reader meet it near the top too */}
      <OfferSlot place={tourPlace} hidden={sheetTall || tourShown || storyOfferShown} onShown={setOfferShown} onSay={say} />
      {storyOfferShown && app.playOffer && (
        <div className="pointer-events-none absolute z-30 flex justify-center pl-[max(12px,env(safe-area-inset-left,0px))] pr-3" style={tourPlace}>
          <div className="@container pointer-events-auto flex w-full max-w-2xl justify-center">
            <Suspense fallback={null}>
            <PlayStoryOffer
              offer={app.playOffer}
              wait={app.playOfferWait}
              running={app.playOfferRunning}
              onWatch={app.watchPlayOffer}
              onKeepGoing={app.keepPlaying}
              onClose={app.dismissPlayOffer}
              onHold={app.holdPlayOffer}
              onHeight={setBarH}
            />
            </Suspense>
          </div>
        </div>
      )}

      {/* the year, set large over the globe, so time is the first thing you see. a phone's sheet
          already carries it, and the little globe there needs every pixel */}
      {/* while Rome grows behind the opening it counts the years the globe shows. a phone has it
          only then: its sheet and timeline stay with the reading at 1000 BCE, and a globe of 14 CE
          under them with no year of its own said the wrong one */}
      <AppProvider value={yearApp}>
        {side && <YearCaption top={topH + 10} left={20} receded={openingUp && openingShown && !filming} />}
        {!side && (yearUp || yearFading) && (
          <div className={yearUp ? 'year-in' : 'year-out'}>
            <YearCaption top={topH + 10} left={20} receded={openingUp && openingShown && !filming} />
          </div>
        )}
      </AppProvider>

      {ctlShown && (
        // offset from the notch by position rather than padding, so no dead margin sits on the globe
        <div
          ref={ctlRef}
          className="pointer-events-auto absolute z-10"
          // gone while the opening's film has the globe, and out of reach: they do nothing then,
          // and on a phone they stood over the film's own names. on a phone they wait for the
          // card too: no entry is chosen yet, so there is nothing to compare or center on, and on
          // a small phone the card's room pushed the column up under the top bar's Menu
          inert={ctlAside}
          style={{
            right: `calc(${controlsRight}px + env(safe-area-inset-right, 0px))`,
            bottom: controlsBottom,
            opacity: ctlAside ? 0 : undefined,
            transition: 'right 260ms cubic-bezier(0.2,0.7,0.3,1), bottom 260ms cubic-bezier(0.2,0.7,0.3,1), opacity 600ms ease',
          }}
        >
          <GlobeControls
            minimal={ctlMinimal}
            // the time lens is the globe's: its button only once the globe is there to hear it
            lens={lensInCol}
            // a zoom by the buttons leaves the event's own view as much as one by the wheel does
            onZoomIn={() => {
              globeRef.current?.zoomIn();
              reportWandered(true);
            }}
            onZoomOut={() => {
              globeRef.current?.zoomOut();
              reportWandered(true);
            }}
            onFrame={frameEvent}
            onWorld={() => {
              globeRef.current?.home();
              reportWandered(true);
            }}
            onNorth={() => globeRef.current?.northUp()}
          />
        </div>
      )}

      {(keyShown || speedShown) && (
        // the key, and beside it in the side dock the theme filter if one is on (the phone's rail
        // carries its own), so the shorter timeline is never a mystery. and while history plays,
        // how fast: just above the pause button, where a reader who finds it too fast looks
        <div ref={keyRef} inert={filming} className="pad-x-safe pointer-events-none absolute z-10 flex items-end gap-2" style={{ left: keyLeft, bottom: controlsBottom, opacity: filming ? 0 : undefined, transition: 'bottom 260ms cubic-bezier(0.2,0.7,0.3,1), opacity 600ms ease' }}>
          {keyShown && (
            <Legend
              year={shownEvent.year}
              control={shownControl}
              families={families}
              veiled={veiled}
              onAbout={() => app.setShowAbout(true)}
              maxH={keyBottom - keyCeil - GAP * 2}
              maxW={vp.w - controlsRight - 48 - GAP * 3}
              chip={chipInKey ? chip : undefined}
              sheetUp={!!(app.showLanding || app.showGlance || app.showMisconceptions || app.showAbout || app.showPalette || app.showHelp || app.rulers || app.story || menu || list || stopsOpen)}
            />
          )}
          {!chipInKey && chip}
          {speedShown && (
            <Suspense fallback={null}>
              <PlaySpeed />
            </Suspense>
          )}
        </div>
      )}

      {app.activeTour && app.tour && tourShown && (
        // over the globe only: never across the reader, and clear of the year when there's room.
        // a sheet at full height runs up under it, where a tap meant for the header's Next arrow
        // left the path; its header walks the path there, and the bar comes back at half
        <div className="pointer-events-none absolute z-30 flex justify-center pl-[max(12px,env(safe-area-inset-left,0px))] pr-3" style={tourPlace}>
          {/* a container, so the bar sizes its contents to the room it gets, not to the window */}
          <div className="@container pointer-events-auto flex w-full max-w-2xl justify-center">
            <Suspense fallback={null}>
            <TourBar
              tour={app.activeTour}
              step={app.tourPos}
              stepCount={app.tourSteps.length}
              onStep={app.tourStep}
              // off the path, the way back is to the stop the reader left, as the reader's own row
              // says. only when the place is a stop: one adopted off the path is no way onto it
              onRejoin={app.away && app.tourSteps.includes(app.place) ? app.wayBack : undefined}
              onExit={(byKey) => {
                // the way back stands where the bar was for a few seconds (PathLeft)
                if (app.tour) setLeft({ id: app.tour.tourId, at: app.tourPos >= 0 ? app.tourPos : (tourFurthest(app.tour.tourId) ?? 0), from: app.event.id, focus: byKey });
                app.setTour(null);
              }}
              onHeight={setBarH}
              phone={!side}
              // one offer of a story on a screen: a phone with its reading open has the story's
              // own card in view, so the bar offers it only over a folded sheet
              offerStory={side || snap === 'peek'}
              readingFolded={side && !readerOpen}
              onStops={() => setStopsOpen(true)}
              stopsOpen={stopsOpen}
            />
            </Suspense>
          </div>
        </div>
      )}

      {app.activeTour && pathId && (
        <Suspense fallback={null}>
          <PathStage
            key={pathId}
            tour={app.activeTour}
            stopId={stopId}
            side={side}
            short={vp.h < 700}
            selected={!!(app.selectedRegion || app.selectedPolity)}
            globeUp={globeDrawn}
            at={snapAt}
            snapTo={snapOwn}
            autoPeek={autoPeek}
            pulledUp={pulledUp}
            onWide={showWide}
          />
        </Suspense>
      )}

      {leftShown && left && (
        <div className="pointer-events-none absolute z-30 flex justify-center pl-[max(12px,env(safe-area-inset-left,0px))] pr-3" style={leftPlace}>
          <div className="pointer-events-auto flex justify-center">
            <Suspense fallback={null}>
            <PathLeft
              focus={left.focus}
              onCarryOn={() => {
                setLeft(null);
                app.startTour(left.id, left.at);
              }}
              onGone={() => setLeft(null)}
            />
            </Suspense>
          </div>
        </div>
      )}

      {hint && (
        // a first visit that chose to explore: the two things the first path would have taught,
        // by the timeline, until the first press. words only, and nothing to press. between the
        // key and the globe's buttons on a side dock (centred on the window it lay over the
        // buttons whenever the reader was open); above the key on a phone
        <div
          className="pointer-events-none absolute z-10 flex justify-center"
          style={
            side
              ? hintBeside
                ? { left: hintLeft, right: controlsRight + 48 + GAP * 2, bottom: timelineH + GAP * 2 + 2 }
                : // too narrow beside the key (a small window, a page zoomed in): it stood one word to a
                  // line up over the year. it takes the row above the key instead
                  { left: GAP, right: controlsRight + 48 + GAP * 2, bottom: timelineH + GAP * 2 + 2 + 48 }
              : { left: GAP, right: GAP + 48 + GAP, bottom: controlsBottom + 48 }
          }
        >
          <p className="glass explore-hint max-w-[34rem] rounded-[6px] px-3.5 py-2 text-pretty text-center text-[12.5px] leading-snug text-ink">
            {coarse ? 'Drag the timeline to move through time. Tap any land to read its history.' : 'Drag the timeline or use the arrow keys to move through time. Press any land to read its history.'}
          </p>
        </div>
      )}

      {!side && displaced && (
        // gold, so it answers as the gold ones do: btn-glass would turn its text white on hover.
        // shell.css keeps its glass under the gold wash, so the text holds its contrast
        <button type="button" onClick={fixView} className="glass btn-accent drift-pill absolute left-1/2 z-40 -translate-x-1/2 rounded-full px-4 py-2 text-[12.5px] text-accent" style={{ top: topH + 4 }}>
          The page has drifted. Tap to put it back
        </button>
      )}

      {side ? (
        <>
          {/* the folded card makes way for the opening's offer on a phone held sideways */}
          <div hidden={foldedAway} style={openingLook ? OUT_OF_SIGHT : steppedBack}>
          <FollowsDrag>
          <SideReader
            open={readerOpen}
            onToggle={() => {
              // opening the reading by hand is a choice: the opening gives way to it
              if (app.opening) app.endOpening();
              else setReaderOpen((o) => !o);
            }}
            // on a phone on its side the reading runs down to the foot of the screen, beside the
            // timeline rather than over it: with the timeline under it as well, the column was the
            // title and the dek, and Short, Full and the tags lay under the strip. where the two
            // don't fit side by side (runsDown false) it ends above a timeline the screen's width.
            // clear of the notch at the right, as the top bar's Menu is
            style={
              readerOpen
                ? { top: topH + 4, right: `calc(${GAP}px + env(safe-area-inset-right, 0px))`, bottom: runsDown ? `calc(${GAP}px + env(safe-area-inset-bottom, 0px))` : timelineH + GAP * 2, width: panelW }
                : { top: topH + 4, right: `calc(${GAP + foldedShift}px + env(safe-area-inset-right, 0px))` }
            }
          >
            <PanelContent bare />
          </SideReader>
          </FollowsDrag>
          </div>
          {/* clear of the notch at either side (a phone on its side reports about 59px), and on a
              phone on its side, under the globe only while the reading is open beside it */}
          <div
            ref={dockRef}
            className="glass dock-frame pad-bottom-safe absolute z-20 flex items-stretch overflow-hidden rounded-2xl"
            data-narrow={runsDown || undefined}
            style={{
              left: `calc(${GAP}px + env(safe-area-inset-left, 0px))`,
              right: `calc(${runsDown ? panelW + GAP * 2 : GAP}px + env(safe-area-inset-right, 0px))`,
              bottom: GAP,
            }}
          >
            <NextStepLine />
            <PlayControls shown={growing} />
            <div className="min-w-0 flex-1" style={steppedBack}>
              <FilmFollows events={app.events}>
                {(film) => <Timeline events={app.events} index={film ?? growing ?? app.index} onSelect={app.jumpFree} visible={app.visibleSet} compact={vp.h < 700} noEra={runsDown} />}
              </FilmFollows>
            </div>
          </div>
        </>
      ) : (
        <BottomSheet
          handleRef={sheetRef}
          initial={app.opening ? 'peek' : 'half'}
          onSnapChange={(id, px) => {
            // the reader's own hand on the sheet, not the shell's move nor a new sheet's first
            // placing: a peek a path's stop made is theirs now, and pulled up, it stops history
            // playing (the sheet is folded for it) and tells a short screen's path to leave it be
            const mine = ownSnap.current || sheetFresh.current;
            sheetFresh.current = false;
            const moved = id !== snapNow.current;
            snapNow.current = id;
            if (!mine && moved) {
              autoPeek.current = false;
              if (id !== 'peek') {
                if (app.tour) pulledUp.current = true;
                if (app.playing) app.setPlaying(false);
              }
            }
            // pulling the sheet up to read is a choice: the opening gives way to it, and the reading
            // that opens is the one its head was naming, the entry the globe shows
            if (id !== 'peek' && app.opening) {
              if (growing != null && growing !== app.index) app.jumpToEventId(app.events[growing].id, { replace: true });
              else app.endOpening();
            }
            setSnap(id);
            setSheetH(px);
          }}
          // on a tour the arrows and flicks walk the path, as the reader's own footer does. while the
          // opening is up the head's arrows are hidden (the card's ways in are the only ones on
          // screen), and a flick does nothing until a way in is chosen
          onSwipeLeft={() => (app.opening ? undefined : nb.go(1))}
          onSwipeRight={() => (app.opening ? undefined : nb.go(-1))}
          label={app.selectedRegion || app.selectedPolity ? 'Region history' : 'Event details'}
          header={
            // data-opening: the arrows step aside while the card asks where to begin (shell.css).
            // 'Start at the beginning' lands on the entry the peek names anyway
            <div style={steppedBack} data-opening={app.opening || undefined}>
              <FilmFollows events={app.events}>
                {(film) => (
                  <SheetHead
                    snap={snap}
                    onToggleSize={() => sheetRef.current?.snapTo(snap === 'full' ? 'half' : 'full')}
                    shown={app.opening && (film ?? growing) != null ? app.events[(film ?? growing)!] : null}
                  />
                )}
              </FilmFollows>
            </div>
          }
          footer={
            <div className="relative" style={steppedBack}>
              {/* playback can run here too (Space on a keyboard); its hairline rides on the rail's edge */}
              <NextStepLine className="-top-px" />
              <FilmFollows events={app.events}>
                {(film) => <MobileTimelineRail events={app.events} index={film ?? growing ?? app.index} onSelect={app.jumpFree} visible={app.visibleSet} onOpenFull={() => setList(true)} />}
              </FilmFollows>
            </div>
          }
        >
          {/* held to a reading column on a tablet: full width ran to a hundred characters a line */}
          <div
            className="mx-auto w-full max-w-[36em] px-5 pb-4 pt-1"
            onClickCapture={() => {
              readingPress.current = performance.now();
            }}
          >
            <PanelContent hideDepthToggle bare />
          </div>
        </BottomSheet>
      )}
      </div>

      <Spoken speak={speak} />

      {/* a boundary each: the list's chunk still loading hid the menu as it left for it */}
      <Suspense fallback={null}>
        {menu && (
          <Menu
            asSheet={!side}
            onClose={() => setMenu(false)}
            onBrowseAll={() => setList(true)}
            onWholeWorld={() => {
              globeRef.current?.home();
              reportWandered(true);
            }}
            veil={veil}
            onVeil={setVeil}
            onFixView={!side ? fixView : undefined}
          />
        )}
      </Suspense>
      <Suspense fallback={null}>
        {stopsOpen && app.activeTour && (
          <PathStops
            tour={app.activeTour}
            stops={app.tourSteps.map((i) => app.events[i])}
            at={app.tourPos}
            asSheet={!side}
            place={{ top: tourTop + tourH + 6, left: barX, width: Math.min(barW, 400), maxHeight: Math.max(160, vp.h - (tourTop + tourH + 6) - timelineH - GAP * 3) }}
            onGo={(k) => app.setIndex(app.tourSteps[k], true)}
            onClose={() => setStopsOpen(false)}
          />
        )}
      </Suspense>
      <Suspense fallback={null}>
        {list && <MobileTimelineSheet events={app.events} index={app.index} visible={app.visibleSet} onSelect={app.jumpFree} onClose={() => setList(false)} />}
      </Suspense>
    </div>
  );
}

// what a screen reader is told. it keeps its own words, so a sentence said while the camera is still
// flying draws this line and not the page. there from the first paint: a region that arrives with
// its words in it is not read out
function Spoken({ speak }: { speak: React.RefObject<(text: string) => void> }) {
  const [spoken, setSpoken] = useState('');
  useLayoutEffect(() => {
    // the same words said twice are heard twice: the second time they carry a no-break space, so
    // the region's text still changes
    speak.current = (text) => setSpoken((s) => (s === text ? `${text}\u00a0` : text));
  }, [speak]);
  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true">
      {spoken}
    </div>
  );
}

// the bar goes with the path, and focus would fall to the page. it waits on play (the side dock),
// else on the reading (the sheet at half or full), else on the sheet's own toggle (at a peek the
// reading is inert and won't take it), else on the menu. each is tried until one holds it
export function keepFocus() {
  for (const sel of ['[data-play]', '[data-reader-scroll]', '[data-sheet-toggle]', '[data-menu]']) {
    const el = document.querySelector<HTMLElement>(sel);
    el?.focus({ preventScroll: true });
    if (el && document.activeElement === el) return;
  }
}

// when Carry on was pressed from the keyboard: the bar that takes the offer's place gives its Next
// the focus, the way on, rather than leaving it on play at the far end of the page. a few
// seconds' grace only (the bar's code may still be arriving the first time), so a bar that
// mounts later for some other reason never takes it
let handOnAt = -Infinity;

/** the bar about to come up takes the focus on its Next: 'Start at the beginning' on the opening,
 * whose card goes as the bar comes (the reading, opening beside it, took it to its fold button) */
export function handOnToBar() {
  handOnAt = performance.now();
}

/** asked by the bar as it comes up: whether its Next takes the focus (once) */
export function barTakesFocus(): boolean {
  const yes = performance.now() - handOnAt < 3000;
  handOnAt = -Infinity;
  return yes;
}

interface PathOfferProps {
  title: string;
  /** the stop it was left at (0-based), of how many */
  at: number;
  of: number;
  /** fade in as the bar does (never on first paint) */
  arrive: boolean;
  onCarryOn: () => void;
  onClose: () => void;
}

// a path left part way, offered back in the bar's own place when a returning visitor opens the
// bare address: which path, where it stopped, and the way on. quieter than the bar it becomes
// (only the button is gold), and the same size, so Carry on swaps one for the other in place
function PathOffer({ title, at, of, arrive, onCarryOn, onClose }: PathOfferProps) {
  const ref = useRef<HTMLDivElement>(null);
  // whatever takes it away (a close, Carry on, a step taken from the keyboard while it had focus),
  // focus would fall to the page with it: it goes where the bar's would
  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      if (el?.contains(document.activeElement)) keepFocus();
    };
  }, []);
  // in the welcome's words for the same thing, so a path left part way reads alike in both
  const stopped = `Stopped at ${at + 1} of ${of}`;
  return (
    <div ref={ref} data-path-offer="" className={`glass z-20 flex w-full max-w-2xl items-center gap-2 rounded-full py-1.5 pl-4 pr-2 text-ink-dim @md:gap-3 ${arrive ? 'tour-arrive' : ''}`}>
      <span className="hidden shrink-0 @md:block">
        <RouteGlyph />
      </span>
      {/* the name over where it stopped in a narrow bar, so the stop is never the part cut off */}
      <span className="min-w-0 flex-1 leading-tight @md:flex @md:items-baseline @md:gap-2">
        <span className="block truncate text-[12px] font-semibold text-ink @md:min-w-0">{title}</span>
        <span className="tnum block shrink-0 text-[11px]">{stopped}</span>
      </span>
      <button
        type="button"
        onClick={(e) => {
          if (e.currentTarget.matches(':focus-visible')) handOnToBar();
          onCarryOn();
        }}
        aria-label={`Carry on: ${title}, stop ${at + 1} of ${of}`}
        className="btn-accent tap flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-accent/45 bg-accent/12 py-1 pl-3 pr-2.5 text-[12px] font-medium text-accent"
      >
        Carry on
        <ArrowGlyph dir="right" size={10} />
      </button>
      <button type="button" onClick={onClose} className="btn-ghost tap flex h-8 w-8 shrink-0 items-center justify-center rounded-full" aria-label="Not now" title="Not now">
        <CloseGlyph size={11} />
      </button>
    </div>
  );
}

interface Offer {
  id: string;
  title: string;
  /** the stop it was left at (0-based), of how many */
  at: number;
  of: number;
}

// the path a returning visitor left part way, counted as the welcome counts it (past its first
// stop, short of its last): the one whose stop the visit opened on (the last event read), else one
// that event is a stop of, else the first in the welcome's order
function partWayPath(memory: Readonly<Record<string, TourMark>>, open: number): Offer | null {
  const left = TOURS.map((t) => {
    const stops = t.eventIds.map(eventIndexById).filter((i) => i >= 0);
    const mark = memory[t.id];
    return { t, stops, at: mark ? Math.min(mark.at, stops.length - 1) : 0 };
  }).filter((p) => p.at > 0 && p.at < p.stops.length - 1);
  const p = left.find((x) => x.stops[x.at] === open) ?? left.find((x) => x.stops.includes(open)) ?? left[0];
  return p ? { id: p.t.id, title: p.t.title, at: p.at, of: p.stops.length } : null;
}

// a returning visitor who left a path part way gets it offered back, in the path bar's place: the
// welcome, which says the same under Carry on, only greets a first visit. only on the bare address
// (a link to an event or to the rulers is someone's choice of where to start), so it is read as the page opens,
// before the address gains its ?e=. it goes for good on a close, any move, play, a path starting
// or the welcome. a component of its own, so following the paths' progress (it changes at every
// new stop) re-renders this and not the shell
function OfferSlot({ place, hidden, onShown, onSay }: { place: React.CSSProperties; hidden: boolean; onShown: (shown: boolean) => void; onSay: (text: string) => void }) {
  const app = useApp();
  const memory = useTourMemory();
  const [offer, setOffer] = useState<Offer | null>(() => {
    const at = new URLSearchParams(window.location.search);
    return !at.get('e') && !at.has('r') && !app.isFirstVisit && !app.tour && !app.showLanding ? partWayPath(memory, app.index) : null;
  });
  const from = useRef(app.index);
  useEffect(() => {
    if (offer && (app.index !== from.current || app.tour || app.playing || app.showLanding || app.rulers || app.story)) setOffer(null);
  }, [offer, app.index, app.tour, app.playing, app.showLanding, app.rulers, app.story]);
  // said once, a moment after the page opens, so it isn't lost under the page being read out
  useEffect(() => {
    if (!offer) return;
    const t = window.setTimeout(() => onSay(`Carry on where you stopped: ${offer.title}, stop ${offer.at + 1} of ${offer.of}.`), 1000);
    return () => window.clearTimeout(t);
  }, [offer, onSay]);
  const shown = !!offer && !hidden;
  // the shell keeps the globe's framing and its names clear of it, as it does for the bar
  useLayoutEffect(() => onShown(shown), [shown, onShown]);
  // the first time it is simply there (nothing moves on first paint); back from under a sheet at
  // full height it arrives as the bar does
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);
  if (!offer || !shown) return null;
  return (
    <div className="pointer-events-none absolute z-30 flex justify-center pl-[max(12px,env(safe-area-inset-left,0px))] pr-3" style={place}>
      <div className="@container pointer-events-auto flex w-full max-w-2xl justify-center">
        <PathOffer
          title={offer.title}
          at={offer.at}
          of={offer.of}
          arrive={mounted.current}
          onCarryOn={() => {
            setOffer(null);
            app.startTour(offer.id, offer.at);
          }}
          onClose={() => setOffer(null)}
        />
      </div>
    </div>
  );
}

// while playing, a hairline fills toward the next step, so it never comes as a surprise. nothing
// under reduced motion: a bar that jumps to full says nothing about when
function NextStepLine({ className = '' }: { className?: string }) {
  const due = useNextStep();
  const moving = useMotionOK();
  if (!due || !moving) return null;
  return <StepFill key={due} due={due} className={className} />;
}

function StepFill({ due, className }: { due: number; className: string }) {
  // the time left is read once, when the step is planned: read again on a later render it would
  // restart the fill from wherever it had reached
  const [ms] = useState(() => Math.max(0, due - performance.now()));
  return <span className={`next-step ${className}`} style={{ animationDuration: `${ms}ms` }} aria-hidden="true" />;
}

// shown: the entry the timeline marks while the opening's run shows another than the reader's. the
// arrows go on from it, and stay live for the click that follows a press that stopped the run
function PlayControls({ shown }: { shown: number | null }) {
  const app = useApp();
  const nb = useNeighbours(shown);
  return (
    // play-edge: the column's 1px edge stays (it holds the timeline where it was) but fades at both
    // ends, with a warm light behind play that grows while it plays (shell.css)
    <div className={`play-col play-edge flex shrink-0 flex-col items-center justify-center gap-1 border-r px-2.5 ${app.playing ? 'is-playing' : ''}`}>
      {/* above the steps: their touch reach runs up across the gap, and the play button's own
          edge should still play */}
      <button
        type="button"
        onClick={() => app.setPlaying((p) => !p)}
        data-play
        className="btn-accent play-btn relative z-[1] flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent"
        aria-label={app.playing ? 'Pause' : 'Play through history'}
        title="Play or pause (Space)"
      >
        <PlayGlyph playing={app.playing} />
      </button>
      {/* the steps' dim colour is set once, here. at either end they go dim with aria-disabled,
          not disabled: a button disabled under the reader's focus dropped it to the page */}
      <div className="flex text-ink-dim">
        <button
          type="button"
          onClick={() => (nb.prev || restStepFrom() != null) && nb.go(-1)}
          aria-disabled={!nb.prev || undefined}
          data-step
          className="btn-ghost hit-l relative flex h-7 w-7 items-center justify-center rounded-full"
          aria-label={nb.onPath ? 'Previous stop' : 'Previous event'}
          title={`${nb.onPath ? 'Previous stop' : 'Previous event'} (←)`}
        >
          <ArrowGlyph dir="left" />
        </button>
        <button
          type="button"
          onClick={() => (nb.next || restStepFrom() != null) && nb.go(1)}
          aria-disabled={!nb.next || undefined}
          data-step
          className="btn-ghost hit-r relative flex h-7 w-7 items-center justify-center rounded-full"
          aria-label={nb.onPath ? 'Next stop' : 'Next event'}
          title={`${nb.onPath ? 'Next stop' : 'Next event'} (→)`}
        >
          <ArrowGlyph dir="right" />
        </button>
      </div>
    </div>
  );
}

const OUT_OF_SIGHT: React.CSSProperties = { visibility: 'hidden' };

/** what follows the opening's film (the timeline, the sheet's head), handed the entry it has reached, or null; only this re-renders as it plays */
function FilmFollows({ events, children }: { events: readonly RomeEvent[]; children: (film: number | null) => React.ReactNode }) {
  const years = useMemo(() => events.map((e) => e.year), [events]);
  return <>{children(useFilmIndex(years))}</>;
}
