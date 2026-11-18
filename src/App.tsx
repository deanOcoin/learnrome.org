import { lazy, Suspense, useState } from 'react';
import { WorldContext } from './lib/worldContext';
import type { World } from './globe/world';
import { useAppState, AppProvider, useApp } from './lib/useAppState';
import AppShell from './components/AppShell';

// none of these are needed for first paint
const ShortcutsHelp = lazy(() => import('./components/ShortcutsHelp'));
const Landing = lazy(() => import('./components/Landing'));
const MisconceptionIndex = lazy(() => import('./components/MisconceptionIndex'));
const GlanceView = lazy(() => import('./components/GlanceView'));
const AboutMap = lazy(() => import('./components/AboutMap'));
const CommandPalette = lazy(() => import('./components/CommandPalette'));

// import.meta.env.DEV is replaced at build time, so the audit tool is not
// just unreachable in production, it is never bundled
const AuditView = import.meta.env.DEV ? lazy(() => import('./components/AuditView')) : null;

export default function App() {
  if (AuditView && new URLSearchParams(window.location.search).get('dev') === 'audit') {
    return (
      <Suspense fallback={null}>
        <AuditView />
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

      <Suspense fallback={null}>
        {app.showHelp && <ShortcutsHelp onClose={() => app.setShowHelp(false)} />}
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
            onClose={() => app.setShowLanding(false)}
          />
        )}
        {app.showMisconceptions && (
          <MisconceptionIndex
            onJump={(id) => {
              app.setShowMisconceptions(false);
              app.jumpToEventId(id);
            }}
            onClose={() => app.setShowMisconceptions(false)}
          />
        )}
        {app.showGlance && <GlanceView onJumpToYear={app.jumpToYear} onClose={() => app.setShowGlance(false)} />}
        {app.showAbout && <AboutMap onClose={() => app.setShowAbout(false)} />}
        {app.showPalette && <CommandPalette onClose={() => app.setShowPalette(false)} />}
      </Suspense>
    </WorldContext.Provider>
  );
}
