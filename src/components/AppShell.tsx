// one arrangement for every screen. the globe always fills the window; the reading, the
// timeline and the few controls float over it on glass, and the globe re-centres itself in
// whatever space they leave. on a wide screen the reader docks at the side and the timeline
// runs along the bottom; on a narrow one the reader becomes a sheet and the timeline its footer.
// same components, same state, same behaviour: only the docking changes

import { forwardRef, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { lazyOr } from '../lib/lazyOr';
import { useApp } from '../lib/useAppState';
import { useViewport } from '../lib/useViewport';
import { useElementSize } from '../lib/useElementSize';
import { fixMobileView, useViewDisplaced } from '../lib/fixView';
import { ERAS, formatYear } from '../types';
import { webgl2Available } from '../globe/support';
import type { GlobeHandle, GlobeProps } from '../globe/Globe';
import type { World } from '../globe/world';
import { useWorld } from '../lib/worldContext';
import TopBar from './TopBar';
import GlobeControls from './GlobeControls';
import Legend from './Legend';
import SideReader, { FOLDED_W, useNeighbours } from './Reader';
import SheetHead from './SheetHead';
import { reportLanding, useNextStep } from '../lib/landing';
import { setFlatMap } from '../lib/places';
import PanelContent from './PanelContent';
import Timeline from './Timeline';
import MobileTimelineRail from './MobileTimelineRail';
import BottomSheet, { SNAP_FRACTION, type BottomSheetHandle, type SnapId } from './BottomSheet';
import TourBar from './TourBar';
import NotLoaded from './NotLoaded';
import { ArrowGlyph, FilterChip } from './ui';
import YearCaption, { eraPhrase } from './YearCaption';
import GlobePlaceholder, { globeSpot } from './GlobePlaceholder';
import { useMotionOK } from '../lib/motion';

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
const MobileTimelineSheet = lazyOr(() => import('./MobileTimelineSheet'), NotLoaded);

const GAP = 12;

export default function AppShell({ onWorld }: { onWorld: (w: World) => void }) {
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
  const [readerOpen, setReaderOpen] = useState(true);
  const [snap, setSnap] = useState<SnapId>('half');
  const snapRef = useRef(snap);
  snapRef.current = snap;
  // start from the sheet's own opening height so nothing jumps when it reports in
  const [sheetH, setSheetH] = useState(() => Math.round(window.innerHeight * SNAP_FRACTION.half));
  const [menu, setMenu] = useState(false);
  const [list, setList] = useState(false);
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
    const go = () => setGlobeGo(true);
    // Safari only gained requestIdleCallback recently
    const w = window as Window & { requestIdleCallback?: Window['requestIdleCallback'] };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(go, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(go, 250);
    return () => clearTimeout(t);
  }, []);
  const displaced = useViewDisplaced();

  const topH = 56;
  // a third of the window, so a laptop's lines run near fifty characters rather than forty, and
  // capped before they grow long: a measure the eye can track back across
  const panelW = Math.round(Math.min(500, Math.max(340, vp.w * 0.32)));
  // the bar's height is known before it's measured (Timeline.tsx dimsFor, plus its border)
  const timelineH = dock.h || (vp.h < 700 ? 82 : 104);

  const insets = useMemo(() => {
    if (side) {
      return {
        top: topH,
        right: readerOpen ? panelW + GAP * 2 : 0,
        bottom: timelineH + GAP * 2,
        left: 0,
      };
    }
    return { top: topH, right: 0, bottom: Math.min(sheetH, vp.h * 0.62), left: 0 };
  }, [side, readerOpen, panelW, timelineH, sheetH, vp.h]);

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
    if (r.home || !r.at) g?.home();
    else g?.flyTo(r.at, r.distance);
    if (!sideRef.current) {
      // with something to read (a region's history, from the reading or from search) or a place
      // named in the reading, the sheet stays up, but never so high the globe can't be seen
      // turning: full comes down to half, and a region opened from a peek comes up to it.
      // anything else folds it to a peek, so the place it flies to is on screen
      const toRead = !!(app.selectedRegion || app.selectedPolity);
      const fromReading = performance.now() - readingPress.current < 800;
      const at = snapRef.current;
      if (toRead || fromReading) {
        if (at === 'full' || (at === 'peek' && toRead)) sheetRef.current?.snapTo('half');
      } else sheetRef.current?.snapTo('peek');
    }
    // the selection is read as it stands when the request lands, not a reason to fly again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.globeRequest]);

  // a path opens with the globe flying to its first stop and the bar that walks it, and a sheet
  // at full height hid both (the bar only shows below full): it comes down to half. starting a
  // path makes a new tour object; Back and Forward along it keep the one that's running
  useEffect(() => {
    if (app.tour && !sideRef.current && snapRef.current === 'full') sheetRef.current?.snapTo('half');
  }, [app.tour]);

  // globe keys: zoom, back to the event, the whole world, north up
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;
      // an open dialog owns the keyboard; the globe behind it shouldn't move
      if (document.querySelector('[aria-modal="true"]')) return;
      const g = globeRef.current;
      if (!g) return;
      if (e.key === '+' || e.key === '=') g.zoomIn();
      else if (e.key === '-' || e.key === '_') g.zoomOut();
      else if (e.key === 'f' || e.key === 'F') g.frameEvent();
      else if (e.key === 'w' || e.key === 'W') g.home();
      else if (e.key === 'n' || e.key === 'N') g.northUp();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // the caption over the globe is aria-hidden, so a screen reader hears the event here. it waits
  // for a scrub to settle, says nothing while playing, and catches up when play stops. a new era
  // is said once, before the event, the first time the reader is heard to arrive in it
  const [spoken, setSpoken] = useState('');
  const spokenId = useRef(app.event.id);
  const spokenEra = useRef(app.event.era);
  const { id: eventId, year: eventYear, title: eventTitle, era: eventEra } = app.event;
  useEffect(() => {
    if (app.playing || spokenId.current === eventId) return;
    const t = setTimeout(() => {
      spokenId.current = eventId;
      const name = ERAS.find((e) => e.id === eventEra)?.name;
      const fresh = name && eventEra !== spokenEra.current ? `A new period, ${eraPhrase(name)}. ` : '';
      spokenEra.current = eventEra;
      setSpoken(`${fresh}${formatYear(eventYear)}: ${eventTitle}`);
    }, 400);
    return () => clearTimeout(t);
  }, [eventId, eventYear, eventTitle, eventEra, app.playing]);

  const families = useMemo(() => {
    const s = new Set<string>();
    if (world) for (const a of world.active(app.event.year)) s.add(a.polity.family);
    return s;
  }, [world, app.event.year]);
  const veiled = !!world?.hasZones && veil && world.knownZones(app.event.year).length < world.data.zones.length;

  const fixView = useCallback(() => {
    fixMobileView({ resettleSheet: () => sheetRef.current?.snapTo(snap) });
  }, [snap]);

  const changed = useMemo(() => app.diff.map((d) => d.region), [app.diff]);

  const controlsBottom = side ? timelineH + GAP * 2 : Math.min(sheetH, vp.h * 0.62) + GAP;
  const controlsRight = side ? (readerOpen ? panelW + GAP * 2 : GAP) : GAP;
  // on a short side dock the globe buttons' column (188 tall, from the timeline up) reaches the
  // folded reader card at the top right, and the card covered Zoom in and out (a tap on + opened
  // the reader): there the card steps left of the column instead
  const foldedShift = side && !readerOpen && vp.h - controlsBottom - 188 < topH + 4 + 64 + GAP ? 48 + GAP : 0;
  const sheetTall = !side && snap === 'full';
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
  // where the chrome floats over the globe, so names on the planet keep clear of it
  const avoid = useMemo(() => {
    // the top bar: its wordmark, search and buttons sit on the globe without a backing
    const r: { x: number; y: number; w: number; h: number }[] = [{ x: 0, y: 0, w: vp.w, h: topH }];
    if (side) r.push({ x: 0, y: topH, w: 210, h: 84 });
    const ctlH = side ? 188 : 92;
    r.push({ x: vp.w - controlsRight - 48, y: vp.h - controlsBottom - ctlH, w: 48, h: ctlH });
    r.push({ x: 0, y: vp.h - controlsBottom - 40, w: side && app.tagFilter !== 'all' ? 260 : 120, h: 40 });
    // the reader and the timeline: a name running under the edge of a panel was cut in half
    // ("Thes" for Thessalonica beside the reader), and half a name reads worse than none
    if (side) {
      if (readerOpen) r.push({ x: vp.w - panelW - GAP * 2, y: topH, w: panelW + GAP * 2, h: vp.h - topH });
      else r.push({ x: vp.w - FOLDED_W - GAP * 2 - foldedShift, y: topH, w: FOLDED_W + GAP * 2 + foldedShift, h: 80 });
      r.push({ x: 0, y: vp.h - timelineH - GAP * 2, w: vp.w, h: timelineH + GAP * 2 });
    } else {
      r.push({ x: 0, y: vp.h - sheetH, w: vp.w, h: sheetH });
    }
    return r;
  }, [side, vp.w, vp.h, controlsRight, controlsBottom, readerOpen, panelW, timelineH, sheetH, app.tagFilter, foldedShift]);

  // the tour bar floats over the globe: clear of the reader (open, or folded to its card), of the
  // year, and of the globe controls wherever their column reaches up to the bar
  // the year at its widest, with a step's 'how long' beside it (1000 BCE, 247 years earlier)
  const captionW = 264;
  // the bar is about 46px tall
  const tourH = 46;
  const tourShown = !!(app.activeTour && app.tour) && !sheetTall;
  const tourRight = side ? (readerOpen ? insets.right : FOLDED_W + GAP * 2 + foldedShift) : 0;
  const ctlTop = vp.h - controlsBottom - (side ? 188 : 92);
  const tourAt = (top: number, left: number): React.CSSProperties => {
    // it only has to stop short where the column actually reaches it
    const right = ctlTop < top + tourH + 4 ? Math.max(tourRight, controlsRight + 48 + GAP) : tourRight;
    return { top, left, right: `calc(${right}px + env(safe-area-inset-right, 0px))` };
  };
  // beside the year where there's room; on a narrower side dock under it, from the left edge
  const tourLow = side && vp.w - tourRight - captionW < 440;
  // over a sheet it sits a row down, clear of the drift pill. on a short screen (a small phone held
  // sideways) that ran into the sheet's grab strip, so it rises to end above the sheet, never into
  // the top bar. half is as high as the sheet stands while the bar shows (a peek is never taller),
  // so the bar holds still as the sheet moves between them
  const halfH = Math.max(sheetH, Math.round(vp.h * SNAP_FRACTION.half));
  const tourTop = !side ? Math.max(topH + 4, Math.min(topH + 44, vp.h - halfH - tourH - GAP / 2)) : tourLow ? topH + 104 : topH + 4;
  const tourPlace = tourAt(tourTop, side && !tourLow ? captionW : 0);
  // the key grows up from above the dock or the sheet, and stops short of the year (side), the top
  // bar, and the path bar wherever the bar runs above it from the left edge. open, the key is
  // never shorter than 72px (Legend), so where the bar leaves it less room than that it waits for
  // the path to end or the sheet to go down: under the bar it could be neither read nor folded
  const tourOverKey = tourShown && (!side || tourLow);
  const keyBottom = vp.h - controlsBottom;
  const keyCeil = Math.max(side ? topH + 84 : topH, tourOverKey ? tourTop + tourH : 0);
  const keyFits = !tourOverKey || keyBottom - 72 >= tourTop + tourH + GAP / 2;

  // where the globe will sit, for the planet drawn while it loads (here, and on the globe's own
  // curtain until its first frame)
  const spot = useMemo(() => globeSpot(insets, vp.w, vp.h), [insets, vp.w, vp.h]);
  const stage = webgl && !glFailed ? (
    !globeGo ? (
      <GlobePlaceholder />
    ) : (
    <Suspense fallback={<GlobePlaceholder />}>
      <Globe
        key={globeGen}
        ref={globeRef}
        event={app.event}
        events={app.events}
        control={app.control}
        lastChanged={app.lastChanged}
        changed={changed}
        selectedRegion={app.selectedRegion}
        selectedPolity={app.selectedPolity}
        insets={insets}
        veil={veil}
        avoid={avoid}
        onSelectRegion={app.setSelectedRegion}
        onSelectPolity={app.setSelectedPolity}
        onFailed={() => setGlFailed(true)}
        onLost={() => {
          clearTimeout(lostTimer.current);
          lostTimer.current = window.setTimeout(() => setGlFailed(true), 8000);
        }}
        onRestored={() => {
          clearTimeout(lostTimer.current);
          setGlobeGen((g) => g + 1);
        }}
        onWorld={onWorld}
        onLanding={(ms) => reportLanding(performance.now() + ms)}
      />
    </Suspense>
    )
  ) : (
    // no WebGL2 here: the flat map the app used to have still tells the story
    <Suspense fallback={null}>
      <div className="absolute" style={{ top: insets.top, right: insets.right, bottom: insets.bottom, left: insets.left }}>
        <MapView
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

      <TopBar compact={vp.compact || !side} wide={side && vp.w >= 1180} onMenu={() => setMenu(true)} />

      {/* the year, set large over the globe, so time is the first thing you see. a phone's sheet
          already carries it, and the little globe there needs every pixel */}
      {side && <YearCaption top={topH + 10} left={20} />}

      {!sheetTall && webgl && !glFailed && (
        // offset from the notch by position rather than padding, so no dead margin sits on the globe
        <div
          className="pointer-events-auto absolute z-10"
          style={{
            right: `calc(${controlsRight}px + env(safe-area-inset-right, 0px))`,
            bottom: controlsBottom,
            transition: 'right 260ms cubic-bezier(0.2,0.7,0.3,1), bottom 260ms cubic-bezier(0.2,0.7,0.3,1)',
          }}
        >
          <GlobeControls
            minimal={!side}
            onZoomIn={() => globeRef.current?.zoomIn()}
            onZoomOut={() => globeRef.current?.zoomOut()}
            onFrame={() => globeRef.current?.frameEvent()}
            onWorld={() => globeRef.current?.home()}
            onNorth={() => globeRef.current?.northUp()}
          />
        </div>
      )}

      {!sheetTall && keyFits && (
        // the key, and beside it in the side dock the theme filter if one is on (the phone's rail
        // carries its own), so the shorter timeline is never a mystery
        <div className="pad-x-safe pointer-events-none absolute z-10 flex items-end gap-2" style={{ left: GAP, bottom: controlsBottom, transition: 'bottom 260ms cubic-bezier(0.2,0.7,0.3,1)' }}>
          <Legend
            control={app.control}
            families={families}
            veiled={veiled}
            onAbout={() => app.setShowAbout(true)}
            maxH={keyBottom - keyCeil - GAP * 2}
            maxW={vp.w - controlsRight - 48 - GAP * 3}
            chip={chipInKey ? chip : undefined}
          />
          {!chipInKey && chip}
        </div>
      )}

      {app.activeTour && app.tour && !sheetTall && (
        // over the globe only: never across the reader, and clear of the year when there's room.
        // a sheet at full height runs up under it, where a tap meant for the header's Next arrow
        // left the path; its header walks the path there, and the bar comes back at half
        <div className="pointer-events-none absolute z-30 flex justify-center pl-[max(12px,env(safe-area-inset-left,0px))] pr-3" style={tourPlace}>
          {/* a container, so the bar sizes its contents to the room it gets, not to the window */}
          <div className="@container pointer-events-auto flex w-full max-w-2xl justify-center">
            <TourBar tour={app.activeTour} step={app.tourPos} stepCount={app.tourSteps.length} onStep={app.tourStep} onExit={() => app.setTour(null)} />
          </div>
        </div>
      )}

      {!side && displaced && (
        // gold, so it answers as the gold ones do: btn-glass would turn its text white on hover.
        // shell.css keeps its glass under the gold wash, so the text holds its contrast
        <button type="button" onClick={fixView} className="glass btn-accent absolute left-1/2 z-40 -translate-x-1/2 rounded-full px-4 py-2 text-[12.5px] text-accent" style={{ top: topH + 4 }}>
          The page has drifted. Tap to put it back
        </button>
      )}

      {side ? (
        <>
          <SideReader
            open={readerOpen}
            onToggle={() => setReaderOpen((o) => !o)}
            style={readerOpen ? { top: topH + 4, right: GAP, bottom: timelineH + GAP * 2, width: panelW } : { top: topH + 4, right: GAP + foldedShift }}
          >
            <PanelContent bare />
          </SideReader>
          <div ref={dockRef} className="glass pad-bottom-safe absolute z-20 flex items-stretch overflow-hidden rounded-2xl" style={{ left: GAP, right: GAP, bottom: GAP }}>
            <NextStepLine />
            <PlayControls />
            <div className="min-w-0 flex-1">
              <Timeline events={app.events} index={app.index} onSelect={app.jumpFree} visible={app.visibleSet} compact={vp.h < 700} />
            </div>
          </div>
        </>
      ) : (
        <BottomSheet
          handleRef={sheetRef}
          initial="half"
          onSnapChange={(id, px) => {
            setSnap(id);
            setSheetH(px);
          }}
          // on a tour the arrows and flicks walk the path, as the reader's own footer does
          onSwipeLeft={() => nb.go(1)}
          onSwipeRight={() => nb.go(-1)}
          label={app.selectedRegion || app.selectedPolity ? 'Region history' : 'Event details'}
          header={<SheetHead snap={snap} onToggleSize={() => sheetRef.current?.snapTo(snap === 'full' ? 'half' : 'full')} />}
          footer={
            <div className="relative">
              {/* playback can run here too (Space on a keyboard); its hairline rides on the rail's edge */}
              <NextStepLine className="-top-px" />
              <MobileTimelineRail events={app.events} index={app.index} onSelect={app.jumpFree} visible={app.visibleSet} onOpenFull={() => setList(true)} />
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

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {spoken}
      </div>

      {/* a boundary each: the list's chunk still loading hid the menu as it left for it */}
      <Suspense fallback={null}>
        {menu && (
          <Menu
            asSheet={!side}
            onClose={() => setMenu(false)}
            onBrowseAll={() => setList(true)}
            onWholeWorld={() => globeRef.current?.home()}
            veil={veil}
            onVeil={setVeil}
            onFixView={!side ? fixView : undefined}
          />
        )}
      </Suspense>
      <Suspense fallback={null}>
        {list && <MobileTimelineSheet events={app.events} index={app.index} visible={app.visibleSet} onSelect={app.jumpFree} onClose={() => setList(false)} />}
      </Suspense>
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

function PlayControls() {
  const app = useApp();
  const nb = useNeighbours();
  return (
    <div className="play-col flex shrink-0 flex-col items-center justify-center gap-1 border-r border-line/70 px-2.5">
      {/* above the steps: their touch reach runs up across the gap, and the play button's own
          edge should still play */}
      <button
        type="button"
        onClick={() => app.setPlaying((p) => !p)}
        data-play
        className="btn-accent relative z-[1] flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent"
        aria-label={app.playing ? 'Pause' : 'Play through history'}
        title="Play or pause (Space)"
      >
        {app.playing ? (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <rect x="2" y="1.5" width="2.6" height="9" rx=".8" fill="currentColor" />
            <rect x="7.4" y="1.5" width="2.6" height="9" rx=".8" fill="currentColor" />
          </svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M3 1.6v8.8L10.2 6Z" fill="currentColor" />
          </svg>
        )}
      </button>
      {/* the steps' dim colour is set once, here. at either end they go dim with aria-disabled,
          not disabled: a button disabled under the reader's focus dropped it to the page */}
      <div className="flex text-ink-dim">
        <button
          type="button"
          onClick={() => nb.prev && nb.go(-1)}
          aria-disabled={!nb.prev || undefined}
          className="btn-ghost hit-l relative flex h-7 w-7 items-center justify-center rounded-full"
          aria-label={nb.onPath ? 'Previous stop' : 'Previous event'}
          title={`${nb.onPath ? 'Previous stop' : 'Previous event'} (←)`}
        >
          <ArrowGlyph dir="left" />
        </button>
        <button
          type="button"
          onClick={() => nb.next && nb.go(1)}
          aria-disabled={!nb.next || undefined}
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
