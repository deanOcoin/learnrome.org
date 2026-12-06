import { lazy, Suspense, useState } from 'react';
import { lazyOr } from './lib/lazyOr';
import NotLoaded from './components/NotLoaded';
import { WorldContext } from './lib/worldContext';
import type { World } from './globe/world';
import { useAppState, AppProvider, useApp } from './lib/useAppState';
import AppShell from './components/AppShell';
// the paths: a press away from the opening's offer and the top bar. in the first bundle (about
// 4 KB), not a chunk of their own: lazy, the first press showed nothing for a moment while the
// offer had already faded, and the dialog mounted too late to hand focus back to that press
import Landing from './components/Landing';

// none of these are needed for first paint
const loadHelp = () => import('./components/ShortcutsHelp');
const ShortcutsHelp = lazyOr(loadHelp, NotLoaded);
const MisconceptionIndex = lazyOr(() => import('./components/MisconceptionIndex'), NotLoaded);
const GlanceView = lazyOr(() => import('./components/GlanceView'), NotLoaded);
const AboutMap = lazyOr(() => import('./components/AboutMap'), NotLoaded);
const loadPalette = () => import('./components/CommandPalette');
const CommandPalette = lazyOr(loadPalette, NotLoaded);
// search is the first thing many people open, and its chunk took a second to arrive on WebKit;
// fetch it once the page has settled (about 4.5 KB) so the field is there when they ask. help too:
// a first '?' showed nothing for a second while its code arrived
if (typeof window !== 'undefined') {
  const warm = () => {
    void loadPalette().catch(() => undefined);
    void loadHelp().catch(() => undefined);
  };
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  window.setTimeout(() => (ric ? ric(warm, { timeout: 4000 }) : warm()), 4000);
}

// import.meta.env.DEV is replaced at build time, so the audit tool is not
// just unreachable in production, it is never bundled
const AuditView = import.meta.env.DEV ? lazy(() => import('./components/AuditView')) : null;
// the stories' workbenches (kit, stage, style), dev only on the same terms
const DevLab = import.meta.env.DEV ? lazy(() => import('./stage/dev/DevLab')) : null;

export default function App() {
  const dev = new URLSearchParams(window.location.search).get('dev');
  if (AuditView && dev === 'audit') {
    return (
      <Suspense fallback={null}>
        <AuditView />
      </Suspense>
    );
  }
  if (DevLab && (dev === 'kit' || dev === 'stage' || dev === 'style' || dev === 'rulers' || dev === 'player')) {
    return (
      <Suspense fallback={null}>
        <DevLab which={dev} />
      </Suspense>
    );
  }
  return <MainApp />;
}

function MainApp() {
  const state = useAppState();
  return (
    <AppProvider value={state}>
      <Shells />
    </AppProvider>
  );
}

function Shells() {
  const app = useApp();
  // the world layer arrives with the globe chunk and is shared with search and the panels
  const [world, setWorld] = useState<World | null>(null);

  return (
    <WorldContext.Provider value={world}>
      <AppShell onWorld={setWorld} />
      {/* static, so outside the boundary: a lazy dialog loading over it doesn't hide it */}
      {app.showLanding && (
        <Landing
          firstVisit={app.isFirstVisit}
          onStartTour={app.startTour}
          onSurprise={app.surprise}
          onGlance={() => {
            app.setShowLanding(false);
            app.setShowGlance(true);
          }}
          onMisconceptions={() => {
            app.setShowLanding(false);
            app.setShowMisconceptions(true);
          }}
          onExplore={() => {
            app.setShowLanding(false);
            app.endOpening();
          }}
          onClose={() => app.setShowLanding(false)}
        />
      )}

      {/* a boundary each: one sheet's chunk still loading must not hide another that is leaving */}
      <Suspense fallback={null}>
        {app.showMisconceptions && (
          <MisconceptionIndex
            onJump={(id) => {
              app.setShowMisconceptions(false);
              app.jumpToEventId(id);
            }}
            onClose={() => app.setShowMisconceptions(false)}
          />
        )}
      </Suspense>
      <Suspense fallback={null}>
        {app.showGlance && <GlanceView onJumpToYear={app.jumpToYear} onClose={() => app.setShowGlance(false)} />}
      </Suspense>
      <Suspense fallback={null}>{app.showAbout && <AboutMap onClose={() => app.setShowAbout(false)} />}</Suspense>
      <Suspense fallback={null}>{app.showPalette && <CommandPalette onClose={() => app.setShowPalette(false)} />}</Suspense>
      {/* last of the z-50 dialogs, so ? from inside any of them shows help on top; a boundary of
          its own, so its chunk loading doesn't hide the dialog under it */}
      <Suspense fallback={null}>{app.showHelp && <ShortcutsHelp onClose={() => app.setShowHelp(false)} />}</Suspense>
    </WorldContext.Provider>
  );
}
