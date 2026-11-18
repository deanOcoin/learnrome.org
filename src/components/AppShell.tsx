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
import SideReader, { FOLDED_W } from './Reader';
import PanelContent from './PanelContent';
import Timeline from './Timeline';
import MobileTimelineRail from './MobileTimelineRail';
import BottomSheet, { SNAP_FRACTION, type BottomSheetHandle, type SnapId } from './BottomSheet';
import TourBar from './TourBar';

const GlobeUnavailable = forwardRef<GlobeHandle, GlobeProps>(function GlobeUnavailable({ onFailed }) {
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
const Menu = lazyOr(() => import('./Menu'), () => null);
const MobileTimelineSheet = lazyOr(() => import('./MobileTimelineSheet'), () => null);

const GAP = 12;

export default function AppShell({ onWorld }: { onWorld: (w: World) => void }) {
  const app = useApp();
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
  // start from the sheet's own opening height so nothing jumps when it reports in
  const [sheetH, setSheetH] = useState(() => Math.round(window.innerHeight * SNAP_FRACTION.half));
  const [menu, setMenu] = useState(false);
  const [list, setList] = useState(false);
  const [veil, setVeil] = useState(true);
  const [webgl] = useState(() => webgl2Available());
  const [glFailed, setGlFailed] = useState(false);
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
  const panelW = Math.round(Math.min(460, Math.max(340, vp.w * 0.3)));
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
  useEffect(() => {
    const r = app.globeRequest;
    if (!r) return;
    const g = globeRef.current;
    if (r.home || !r.at) g?.home();
    else g?.flyTo(r.at, r.distance);
    if (!sideRef.current) sheetRef.current?.snapTo('peek');
  }, [app.globeRequest]);

  // globe keys: zoom, back to the event, the whole world, north up
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;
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

  const families = useMemo(() => {
    const s = new Set<string>();
    if (world) for (const a of world.active(app.event.year)) s.add(a.polity.family);
    return s;
  }, [world, app.event.year]);
  const veiled = !!world?.hasZones && veil && world.knownZones(app.event.year).length < world.data.zones.length;

  const fixView = useCallback(() => {
    fixMobileView({ resettleSheet: () => sheetRef.current?.snapTo(snap) });
  }, [snap]);

  const era = ERAS.find((e) => e.id === app.event.era);
  const changed = useMemo(() => app.diff.map((d) => d.region), [app.diff]);

  const controlsBottom = side ? timelineH + GAP * 2 : Math.min(sheetH, vp.h * 0.62) + GAP;
  const controlsRight = side ? (readerOpen ? panelW + GAP * 2 : GAP) : GAP;
  const sheetTall = !side && snap === 'full';
  // where the chrome floats over the globe, so names on the planet keep clear of it
  const avoid = useMemo(() => {
    // the top bar: its wordmark, search and buttons sit on the globe without a backing
    const r: { x: number; y: number; w: number; h: number }[] = [{ x: 0, y: 0, w: vp.w, h: topH }];
    if (side) r.push({ x: 0, y: topH, w: 210, h: 84 });
    const ctlH = side ? 188 : 92;
    r.push({ x: vp.w - controlsRight - 48, y: vp.h - controlsBottom - ctlH, w: 48, h: ctlH });
    r.push({ x: 0, y: vp.h - controlsBottom - 40, w: 120, h: 40 });
    return r;
  }, [side, vp.w, vp.h, controlsRight, controlsBottom]);

  // the tour bar floats over the globe: clear of the reader (open, or folded to its card), of the
  // year, and of the globe controls wherever their column reaches up to the bar
  const captionW = 236;
  const tourRight = side ? (readerOpen ? insets.right : FOLDED_W + GAP * 2) : 0;
  const ctlTop = vp.h - controlsBottom - (side ? 188 : 92);
  const tourAt = (top: number, left: number): React.CSSProperties => {
    // the bar is about 46px tall; it only has to stop short where the column actually reaches it
    const right = ctlTop < top + 50 ? Math.max(tourRight, controlsRight + 48 + GAP) : tourRight;
    return { top, left, right: `calc(${right}px + env(safe-area-inset-right, 0px))` };
  };
  const tourPlace = !side ? tourAt(topH + 44, 0) : vp.w - tourRight - captionW >= 440 ? tourAt(topH + 4, captionW) : tourAt(topH + 104, 0);

  const stage = webgl && !glFailed ? (
    !globeGo ? (
      <div className="globe-host absolute inset-0" />
    ) : (
    <Suspense fallback={<div className="globe-host absolute inset-0" />}>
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
      <div className="absolute inset-0">{stage}</div>

      <TopBar compact={vp.compact || !side} wide={side && vp.w >= 1180} onMenu={() => setMenu(true)} />

      {/* the year, set large over the globe, so time is the first thing you see. a phone's sheet
          already carries it, and the little globe there needs every pixel */}
      {side && (
      <div
        className="stage-caption pad-x-safe pointer-events-none absolute z-10 select-none"
        style={{ top: topH + 10, left: 20 }}
        aria-hidden="true"
      >
        <div className="tnum leading-none text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 44, letterSpacing: '-0.02em' }}>
          {Math.abs(app.event.year)}
          <span className="ml-1.5 align-[0.35em] text-[0.36em] font-medium tracking-[0.12em] text-ink-dim">{app.event.year < 0 ? 'BCE' : 'CE'}</span>
        </div>
        <div className="mt-1.5 text-[10.5px] uppercase tracking-[0.2em] text-ink-dim">{era?.name}</div>
      </div>
      )}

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

      {!sheetTall && (
        <div className="pad-x-safe pointer-events-none absolute z-10" style={{ left: GAP, bottom: controlsBottom, transition: 'bottom 260ms cubic-bezier(0.2,0.7,0.3,1)' }}>
          <Legend control={app.control} families={families} veiled={veiled} onAbout={() => app.setShowAbout(true)} maxH={vp.h - controlsBottom - topH - GAP * 2} />
        </div>
      )}

      {app.activeTour && app.tour && (
        // over the globe only: never across the reader, and clear of the year when there's room
        <div className="pointer-events-none absolute z-30 flex justify-center pl-[max(12px,env(safe-area-inset-left,0px))] pr-3" style={tourPlace}>
          {/* a container, so the bar sizes its contents to the room it gets, not to the window */}
          <div className="@container pointer-events-auto flex w-full max-w-2xl justify-center">
            <TourBar tour={app.activeTour} step={app.tourPos} stepCount={app.tourSteps.length} onStep={app.tourStep} onExit={() => app.setTour(null)} />
          </div>
        </div>
      )}

      {!side && displaced && (
        <button onClick={fixView} className="glass absolute left-1/2 z-40 -translate-x-1/2 rounded-full px-4 py-2 text-[12.5px] text-accent" style={{ top: topH + 4 }}>
          The page has drifted. Tap to put it back
        </button>
      )}

      {side ? (
        <>
          <SideReader
            open={readerOpen}
            onToggle={() => setReaderOpen((o) => !o)}
            style={readerOpen ? { top: topH + 4, right: GAP, bottom: timelineH + GAP * 2, width: panelW } : { top: topH + 4, right: GAP }}
          >
            <PanelContent bare />
          </SideReader>
          <div ref={dockRef} className="glass pad-bottom-safe absolute z-20 flex items-stretch overflow-hidden rounded-2xl" style={{ left: GAP, right: GAP, bottom: GAP }}>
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
          onSwipeLeft={() => app.step(1)}
          onSwipeRight={() => app.step(-1)}
          label={app.selectedRegion || app.selectedPolity ? 'Region history' : 'Event details'}
          header={
            <div className="px-3 pb-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => app.step(-1)}
                  disabled={app.index === 0}
                  aria-label="Previous event"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-dim active:bg-panel-3 disabled:opacity-25"
                >
                  ←
                </button>
                <button onClick={() => sheetRef.current?.snapTo(snap === 'full' ? 'half' : 'full')} className="flex min-h-[44px] min-w-0 flex-1 flex-col justify-center text-left">
                  <span className="tnum text-[11px] leading-tight text-accent">{formatYear(app.event.year)}</span>
                  <span className="truncate text-[15px] leading-tight text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 560 }}>
                    {app.event.title}
                  </span>
                  <span className="sr-only">{snap === 'full' ? ', collapse the reading' : ', expand the reading'}</span>
                </button>
                <button
                  onClick={() => app.step(1)}
                  disabled={app.index === app.events.length - 1}
                  aria-label="Next event"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-dim active:bg-panel-3 disabled:opacity-25"
                >
                  →
                </button>
              </div>
            </div>
          }
          footer={<MobileTimelineRail events={app.events} index={app.index} onSelect={app.jumpFree} visible={app.visibleSet} onOpenFull={() => setList(true)} />}
        >
          <div className="px-5 pb-4 pt-1">
            <PanelContent hideDepthToggle bare />
          </div>
        </BottomSheet>
      )}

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
        {list && <MobileTimelineSheet events={app.events} index={app.index} visible={app.visibleSet} onSelect={app.jumpFree} onClose={() => setList(false)} />}
      </Suspense>
    </div>
  );
}

function PlayControls() {
  const app = useApp();
  return (
    <div className="flex shrink-0 flex-col items-center justify-center gap-1 border-r border-line/70 px-2.5">
      <button
        onClick={() => app.setPlaying((p) => !p)}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent transition-colors hover:bg-accent/20"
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
      <div className="flex">
        <button onClick={() => app.step(-1)} disabled={app.index === 0} className="flex h-7 w-7 items-center justify-center rounded-full text-ink-dim hover:text-ink disabled:opacity-30" aria-label="Previous event" title="Previous event (←)">
          ←
        </button>
        <button onClick={() => app.step(1)} disabled={app.index === app.events.length - 1} className="flex h-7 w-7 items-center justify-center rounded-full text-ink-dim hover:text-ink disabled:opacity-30" aria-label="Next event" title="Next event (→)">
          →
        </button>
      </div>
    </div>
  );
}
