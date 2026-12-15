import { Component, lazy, Suspense, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { lazyOr } from './lib/lazyOr';
import NotLoaded from './components/NotLoaded';
import { WorldContext } from './lib/worldContext';
import type { World } from './globe/world';
import { useAppState, AppProvider, useApp } from './lib/useAppState';
import { loadRulersSheet, loadStoryPlayer, preloadPlayer } from './lib/rulers';
import { useDocTitle } from './lib/useDocTitle';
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
// the rulers and a ruler's story: each a chunk of its own, never in first paint (the roster, the
// stage and three.js come with them). fetched ahead on intent (rulers.ts)
const RulersSheet = lazyOr(loadRulersSheet, NotLoaded);
const StoryPlayer = lazyOr(loadStoryPlayer, NotLoaded);
const UNDER_STORY: React.CSSProperties = { visibility: 'hidden' };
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
  // the player has arrived and covers the window: the shell hides its chrome from then on
  const [storyUp, setStoryUp] = useState(false);
  // and the rulers under it: a story's globe scenes leave the player clear for the globe, and the
  // sheet stood between them. kept mounted (its page, its place in the list), hidden and inert
  const storyShown = !!app.story && storyUp;
  // a story opened by its address (/?r=<id>&play): the page's first paint is the player's own
  // night, not the globe and the reading for the moment the player's code takes to come
  const [byAddress, setByAddress] = useState(() => !!app.story);
  const storyOpen = !!app.story;
  useEffect(() => {
    if (!storyOpen) setByAddress(false);
  }, [storyOpen]);
  useDocTitle(app);

  return (
    <WorldContext.Provider value={world}>
      <AppShell onWorld={setWorld} storyUp={storyUp} />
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
      {/* a z-50 sheet like the others, before help, so ? from inside it shows help on top */}
      <div className="contents" inert={storyShown} style={storyShown ? UNDER_STORY : undefined}>
        <Suspense fallback={null}>
          {app.rulers && (
            <RulersSheet
              ruler={app.rulers.ruler}
              onRuler={(id) => app.openRulers(id)}
              onPlay={(id, chain) => app.playStory(id, { chain: !!chain })}
              onOpenEvent={(id) => app.jumpToEventId(id)}
              onClose={app.closeRulers}
            />
          )}
        </Suspense>
      </div>
      {/* last of the z-50 dialogs, so ? from inside any of them shows help on top; a boundary of
          its own, so its chunk loading doesn't hide the dialog under it */}
      <Suspense fallback={null}>{app.showHelp && <ShortcutsHelp onClose={() => app.setShowHelp(false)} />}</Suspense>
      {/* over the sheet and under search (z-55). a story that throws closes itself, never the app:
          one bad story would otherwise take the reader's page with it, and a link to it would
          bring the crash back on every reload */}
      {app.story && byAddress && <StoryCover up={storyUp} />}
      {app.story && (
        // not keyed on the story: a chain plays on in the same player, on the same stage
        <StoryBoundary onError={app.closeStory}>
          <Suspense fallback={null}>
            <StoryPlayer
              id={app.story.id}
              chain={app.story.chain}
              bare={app.story.bare}
              globe={app.storyGlobe}
              onNext={(id) => app.playStory(id, { chain: true })}
              onOpenRuler={(id) => app.openRulers(id)}
              onOpenEvent={(id) => app.jumpToEventId(id)}
              onClose={app.closeStory}
            />
            {/* commits with the player, never before its code is here */}
            <Arrived onChange={setStoryUp} />
          </Suspense>
        </StoryBoundary>
      )}
      <WarmPlayer />
    </WorldContext.Provider>
  );
}

/**
 * the night a story plays on, from the shell: plain markup and the page's own utilities, so it
 * is there in first paint and nothing of the rulers or the stage comes with it. it stands under the
 * player (z-55) and over everything else, and goes once the player has faded in over it: a story's
 * globe scenes need the layer clear again
 */
function StoryCover({ up }: { up: boolean }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!up) return;
    const t = window.setTimeout(() => setGone(true), 700);
    return () => window.clearTimeout(t);
  }, [up]);
  if (gone) return null;
  return (
    <div className="fixed inset-0 z-[54] flex items-center justify-center bg-space" role="status">
      {!up && <p className="text-[14px] text-ink-dim">Opening the story</p>}
    </div>
  );
}

function Arrived({ onChange }: { onChange: (up: boolean) => void }) {
  useEffect(() => {
    onChange(true);
    return () => onChange(false);
  }, [onChange]);
  return null;
}

// the player's code (the stage, three.js) is fetched once the rulers are open, so Play lands on it
function WarmPlayer() {
  const app = useApp();
  const open = !!app.rulers;
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(preloadPlayer, 1200);
    return () => window.clearTimeout(t);
  }, [open]);
  return null;
}

class StoryBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // no analytics endpoint: the console is all a developer will have
    console.error('LearnRome: a story stopped and was closed:', error, info.componentStack);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
