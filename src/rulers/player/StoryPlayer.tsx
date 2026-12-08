// the story faces arrive with the player, never with the page: a face that came late in first
// paint once moved the largest paint (LESSONS.md). latin only is asked for by the text itself
import '@fontsource-variable/fraunces/index.css';
import '@fontsource-variable/literata/index.css';
// and its styles, for the same reason: vite links the sheet before this chunk's code runs
import '../../styles/player.css';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { GlobeStoryPort } from '../../globe/storyTypes';
import { CloseButton, KeycapGlyph } from '../../components/ui';
import { EVENTS } from '../../data/events';
import { smallScreen } from '../../globe/support';
import { motionOK } from '../../lib/motion';
import { useExit } from '../../lib/useExit';
import { topmostModal, useModalFocus } from '../../lib/useModalFocus';
import { layoutStory } from '../../stage/timeline/layout';
import { rulerById } from '../order';
import { ROSTER } from '../roster';
import { hasStory, loadStory, loadStoryWords } from '../stories';
import type { RulerStory } from '../stories/types';
import { PlayerCore, wordsO, type FrameInfo } from './core';
import { standingAt } from './globeFrame';
import { chainNote, clockTime, lineAt, minutesOf, nextStory, storyName, storyText } from './model';
import { CardWords, Captions, ChapterGlyph, ChapterTitle, PauseGlyph, PlayGlyph, ReadGlyph, Scrubber, Spinner, type ScrubberApi } from './parts';
import { EndPanel, KeyList, ReadInstead, TextTelling, type Onward } from './Panels';

// the story player: the props are fixed in WAVE2.md (the shell mounts it lazily)
export interface StoryPlayerProps {
  id: string;
  chain: boolean;
  globe(): GlobeStoryPort | null;
  onNext(id: string): void;
  onOpenRuler(id: string): void;
  onOpenEvent(eventId: string): void;
  onClose(): void;
}

// the test hook (window.__story): in development, and in a VITE_GLOBE_DEBUG=1 build opened with
// ?debug=story (beside ?debug=globe if both are wanted). folded to false in a public build, so the
// hook and its name are never in it
const DEBUG = import.meta.env.DEV || (import.meta.env.VITE_GLOBE_DEBUG === '1' && new URLSearchParams(location.search).getAll('debug').includes('story'));

// the looks whose pictures are light where the captions fall (marble, plaster, papyrus, a coin,
// a lit screen, a blueprint's white lines): the captions get a deeper fall of night under them, each
// look its own (player.css, data-look)
const LIGHT: ReadonlySet<string> = new Set(['relief', 'coin', 'stone', 'papyrus', 'ink', 'fresco', 'woodcut', 'blueprint', 'shadow', 'gold-mosaic', 'vase-black', 'mosaic']);

// the workbench's way to see a story in another look (?dev=player&story=trajan&look=papyrus):
// development and debug builds only, as the test hook is
const LOOK = DEBUG ? new URLSearchParams(location.search).get('look') : null;

/** seconds still, while playing, before the controls step aside */
const CHROME_MS = 2500;

// the corpus events in year order: a globe beat that names no Roman lands shows Rome as it stood
// in its year
let romanEvents: (readonly [number, string])[] | null = null;
function romanFor(year: number): string | null {
  romanEvents ??= EVENTS.map((e, i) => [e.year, e.id, i] as const)
    .sort((a, b) => a[0] - b[0] || a[2] - b[2])
    .map(([y, id]) => [y, id] as const);
  return standingAt(romanEvents, year);
}

// whether the pictures can play here: a WebGL2 context, asked for on a canvas of its own and given
// straight back, so the question leaves no context behind it
function canDraw(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function nameOf(id: string): string {
  const r = rulerById(id);
  if (r) return r.name;
  return id
    .split('-')
    .map((w, i) => (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ');
}

type Mode = 'loading' | 'play' | 'text' | 'missing';

export default function StoryPlayer(props: StoryPlayerProps) {
  const { id, chain } = props;
  const propsRef = useRef(props);
  useLayoutEffect(() => {
    propsRef.current = props;
  });
  const reduced = useMemo(() => !motionOK(), []);
  const small = useMemo(smallScreen, []);
  const [rs, setRs] = useState<RulerStory | null>(null);
  const [mode, setMode] = useState<Mode>('loading');
  const [view, setView] = useState<FrameInfo | null>(null);
  const [panel, setPanel] = useState<null | 'read' | 'keys'>(null);
  const [started, setStarted] = useState(false);
  const [introGone, setIntroGone] = useState(false);
  // counts the stages made: each new one (a remount in development makes one) loads the story again
  const [coreGen, setCoreGen] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageBox = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<PlayerCore | null>(null);
  const glOK = useRef(true);
  const modeRef = useRef<Mode>('loading');
  const panelRef = useRef<typeof panel>(null);
  const capEls = useRef(new Map<string, HTMLElement>());
  const titleEl = useRef<HTMLDivElement>(null);
  const cardEl = useRef<HTMLDivElement>(null);
  const scrubApi = useRef<ScrubberApi | null>(null);
  const sigRef = useRef('');
  const frameRef = useRef<FrameInfo | null>(null);
  const frameKey = useRef('');
  const scrubbing = useRef(false);
  const hoverBars = useRef(false);
  const hideTimer = useRef(0);
  const forced = useRef<boolean | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const pausedFor = useRef<'hidden' | 'covered' | null>(null);
  const lastCover = useRef(0);
  const lastInput = useRef<'key' | 'pointer'>('pointer');
  // the id whose story is loaded and showing (pictures or words), for the test hook's ready()
  const loadedRef = useRef<string | null>(null);
  useLayoutEffect(() => {
    modeRef.current = mode;
    panelRef.current = panel;
  });

  const ruler = rulerById(id);
  const name = nameOf(id);
  const label = storyName(name);
  const onward = useMemo<Onward>(() => {
    // in development every featured ruler plays (the demo stands in for a story not written yet)
    const next = nextStory(ROSTER, id, import.meta.env.DEV ? () => true : hasStory);
    return { next, note: next ? chainNote(ROSTER, id, next.id) : null };
  }, [id]);

  /* ------------------------------------------------------------ the controls, shown and hidden */

  const applyChrome = useCallback((on: boolean) => {
    const r = rootRef.current;
    if (r) r.dataset.chrome = (forced.current ?? on) ? 'on' : 'off';
  }, []);

  const tryHide = useCallback(() => {
    const core = coreRef.current;
    const root = rootRef.current;
    if (!core || !root) return;
    // a keyboard's focus in the controls keeps them up, so it can be seen; once a hand is back on
    // the mouse or the screen, a focus left there by a key no longer does
    const focused = lastInput.current === 'key' ? document.querySelector(':focus-visible') : null;
    const keyboard = !!focused && [...root.querySelectorAll('.player-bar')].some((b) => b.contains(focused));
    if (!core.playing || scrubbing.current || panelRef.current || hoverBars.current || keyboard) {
      hideTimer.current = window.setTimeout(tryHide, 1000);
      return;
    }
    applyChrome(false);
  }, [applyChrome]);

  const showChrome = useCallback(() => {
    applyChrome(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(tryHide, CHROME_MS);
  }, [applyChrome, tryHide]);

  /* ------------------------------------------------------------ the keys, read once, first */

  // declared before useExit, so its listener is added first: a panel open inside the player takes
  // Escape before the player's own exit hears it
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      lastInput.current = 'key';
      if (e.isComposing || e.altKey || e.metaKey || e.ctrlKey) return;
      const root = rootRef.current;
      if (!root || topmostModal() !== root) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      // stopImmediatePropagation: the player's own exit listens on the window too, and a plain stop
      // leaves the other listeners on the same node to run (Escape closed the story, not the panel)
      const stop = () => {
        e.preventDefault();
        e.stopImmediatePropagation();
      };
      const k = e.key;
      if (k === 'Escape') {
        if (!panelRef.current) return;
        stop();
        // focus goes back to what opened it once it has gone (closePanel's effect, below)
        setPanel(null);
        return;
      }
      if (k === '?') {
        stop();
        setPanel((p) => (p === 'keys' ? null : 'keys'));
        return;
      }
      const core = coreRef.current;
      if (!core || modeRef.current !== 'play' || panelRef.current === 'read') return;
      const onControl = !!target?.closest('button, a[href], [role="button"]');
      switch (k) {
        case ' ':
          // a button reached by Tab is pressed by Space, as everywhere
          if (onControl) return;
          core.toggle();
          setStarted(true);
          break;
        case 'k':
        case 'K':
          core.toggle();
          setStarted(true);
          break;
        case 'ArrowLeft':
          if (e.shiftKey) core.chapter(-1);
          else core.seekBy(-5);
          break;
        case 'ArrowRight':
          if (e.shiftKey) core.chapter(1);
          else core.seekBy(5);
          break;
        case '[':
        case 'PageUp':
          core.chapter(-1);
          break;
        case ']':
        case 'PageDown':
          core.chapter(1);
          break;
        // up and down only on the scrubber, as a slider takes them; elsewhere they scroll
        case 'ArrowUp':
        case 'ArrowDown':
          if (!target?.closest('[role="slider"]')) return;
          core.seekBy(k === 'ArrowUp' ? 5 : -5);
          break;
        case 'Home':
          core.seek(0);
          break;
        case 'End':
          core.seek(core.length);
          break;
        default:
          return;
      }
      stop();
      showChrome();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [showChrome]);

  const exit = useExit(() => propsRef.current.onClose());
  useModalFocus(exit.ref, 'heading');
  // an event a question names opens on the globe as the player fades, the way the sheet's do: the
  // exit first, the move a frame later (the shell leaves a layer on its way out to close itself)
  const { leaveWith } = exit;
  const openEvent = useCallback((eventId: string) => leaveWith(() => propsRef.current.onOpenEvent(eventId)), [leaveWith]);
  const setRoot = useCallback(
    (el: HTMLDivElement | null) => {
      rootRef.current = el;
      exit.ref.current = el;
    },
    [exit.ref]
  );

  /* ------------------------------------------------------------ every frame */

  const capRef = useCallback((key: string, el: HTMLElement | null) => {
    if (el) capEls.current.set(key, el);
    else capEls.current.delete(key);
  }, []);

  const onFrame = useCallback((f: FrameInfo) => {
    const was = frameRef.current;
    frameRef.current = f;
    // what moves every frame is written straight to the page: the fades and the knob (all of it
    // follows the time, so a time that stands writes nothing)
    if (!was || was.t !== f.t || was.caps.length !== f.caps.length) writeFades(f);
    report(f);
  }, []);

  const writeFades = (f: FrameInfo) => {
    // the cloud under the words comes and goes with them (player.css, --pl-cap-o): left on its
    // own it stayed whole as the words faded, then shrank to a dark blot and faded after them
    let words = 0;
    let place = f.title?.place ? f.title.o : 0;
    for (const c of f.caps) {
      const el = capEls.current.get(c.key);
      if (el) el.style.opacity = String(wordsO(c.o));
      if (c.caption.kind !== 'title') words = Math.max(words, c.o);
      else place = Math.max(place, c.o);
    }
    rootRef.current?.style.setProperty('--pl-cap-o', String(Math.round(words * 1000) / 1000));
    rootRef.current?.style.setProperty('--pl-place-o', String(Math.round(place * 1000) / 1000));
    if (f.title && titleEl.current) titleEl.current.style.opacity = String(f.title.o);
    if (f.card && cardEl.current) cardEl.current.style.opacity = String(f.card.o);
    scrubApi.current?.set(f.t);
  };

  // the rest of what a frame says: the look's frame as css, what is laid over the player, and a
  // render when something that changes now and then has changed
  const report = (f: FrameInfo) => {
    const root = rootRef.current;
    const fk = `${f.style}|${f.kind}|${f.held}|${f.under}|${f.frame.top}|${f.frame.right}|${f.frame.bottom}|${f.frame.left}`;
    if (root && fk !== frameKey.current) {
      frameKey.current = fk;
      // a film's black bar, the velvet under a coin, or the floor first person stands on upright,
      // tall enough for two lines, holds the captions there, clear of the picture, as subtitles sit
      root.toggleAttribute('data-bar', (f.style === 'cinema' || f.style === 'coin' || f.held) && f.frame.bottom >= 72);
      // the velvet over a coin on an upright screen holds the chapter's title and the place, off
      // the coin's face (on a wide one they go in the velvet beside it, player.css)
      root.toggleAttribute('data-head', f.style === 'coin' && f.kind !== 'globe' && f.frame.top >= 100 && f.frame.top >= f.frame.left);
      root.toggleAttribute('data-light', LIGHT.has(f.style) && f.kind !== 'globe');
      if (f.kind === 'globe') delete root.dataset.look;
      else root.dataset.look = f.style;
      root.style.setProperty('--pl-ft', `${Math.round(f.frame.top)}px`);
      root.style.setProperty('--pl-fr', `${Math.round(f.frame.right)}px`);
      root.style.setProperty('--pl-fb', `${Math.round(f.frame.bottom)}px`);
      root.style.setProperty('--pl-fl', `${Math.round(f.frame.left)}px`);
      // the floor's own foot: the look's frame under it, which the captions keep above
      root.style.setProperty('--pl-fu', `${Math.round(f.under)}px`);
    }
    // something laid over the player (search, help) pauses it; it goes on when that goes
    const now = performance.now();
    const core = coreRef.current;
    if (root && core && now - lastCover.current > 300) {
      lastCover.current = now;
      const covered = topmostModal() !== root;
      if (covered && core.playing) {
        core.pause();
        pausedFor.current = 'covered';
      } else if (!covered && pausedFor.current === 'covered') {
        pausedFor.current = null;
        core.play();
      }
    }
    // what changes now and then is rendered: a caption comes or goes, a chapter, a scene, a second
    const sig = [f.scene, f.caps.map((c) => c.key).join(','), f.title?.index ?? -1, f.card?.scene ?? -1, f.ended, f.holding, f.playing, f.drawn, f.chapter?.index ?? -1, f.words, f.kind, Math.floor(f.t)].join('|');
    if (sig !== sigRef.current) {
      sigRef.current = sig;
      setView(f);
    }
  };

  /* ------------------------------------------------------------ the stage, once */

  useEffect(() => {
    const root = rootRef.current;
    const box = stageBox.current;
    if (!root || !box) return;
    if (!canDraw()) {
      glOK.current = false;
      setCoreGen((g) => g + 1);
      return;
    }
    // a canvas of its own for each stage: a stage given back loses its context for good, and a
    // second stage on the same canvas would find it lost
    const canvas = document.createElement('canvas');
    canvas.className = 'player-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    box.append(canvas);
    const core = new PlayerCore({
      root,
      canvas,
      reduced,
      small,
      globe: () => propsRef.current.globe(),
      look: LOOK,
      romanFor,
      onFrame,
      onFail: (why) => {
        if (import.meta.env.DEV) console.warn(`player: the pictures stopped: ${why}`);
        glOK.current = false;
        setMode('text');
      },
    });
    coreRef.current = core;
    let live = true;
    void core.init().then((ok) => {
      if (!live) return;
      if (!ok) glOK.current = false;
      setCoreGen((g) => g + 1);
    });
    return () => {
      live = false;
      core.dispose();
      canvas.remove();
      coreRef.current = null;
    };
  }, [onFrame, reduced, small]);

  /* ------------------------------------------------------------ the story, each time the id changes */

  useEffect(() => {
    if (!coreGen) return;
    let live = true;
    loadedRef.current = null;
    setRs(null);
    setView(null);
    setPanel(null);
    setStarted(false);
    setIntroGone(false);
    setMode('loading');
    sigRef.current = '';
    void (async () => {
      // with pictures to draw, the story comes with its drawings; without (no WebGL here), its words
      // alone, and no drawing is fetched. a drawings file that fails to arrive (a flaky line, a
      // deploy that renamed it under an open page) must not read as a story that isn't written:
      // the words are asked for on their own, and the story is told in words
      const pictures = glOK.current && !!coreRef.current;
      let r = pictures ? await loadStory(id).catch(() => null) : null;
      const drawn = !!r;
      if (!r) r = await loadStoryWords(id).catch(() => null);
      // in development a ruler with no story yet plays the stage's own demo, so there is always
      // something to look at
      let demo = false;
      if (!r && import.meta.env.DEV) {
        r = { story: (await import('../../stage/demo/demo')).demoStory(), qa: [] };
        demo = true;
      }
      if (!live) return;
      if (!r) {
        loadedRef.current = id;
        setMode('missing');
        return;
      }
      setRs(r);
      const core = coreRef.current;
      if (!glOK.current || !core || !(drawn || demo)) {
        loadedRef.current = id;
        setMode('text');
        return;
      }
      await core.load(r.story);
      if (!live) return;
      loadedRef.current = id;
      setMode('play');
      // a reader who asked the system for less motion starts on the first still, and presses play
      if (!reduced) {
        core.play();
        setStarted(true);
      }
      showChrome();
    })();
    return () => {
      live = false;
    };
  }, [id, coreGen, reduced, showChrome]);

  /* ------------------------------------------------------------ the page around it */

  // the window's size: the stage's canvas, the frame's insets, the room the globe leaves the chrome
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const core = coreRef.current;
      const r = root.getBoundingClientRect();
      const top = topRef.current?.getBoundingClientRect().bottom ?? 0;
      const barTop = barRef.current?.getBoundingClientRect().top ?? r.height;
      const bar = Math.max(0, r.height - barTop);
      root.style.setProperty('--pl-bar', `${Math.round(bar)}px`);
      // the captions' band above the controls: the planet centres in what is left, and the
      // story's names keep out of both
      const band = Math.min(170, Math.max(84, r.height * 0.17));
      core?.setChrome({ top, right: 0, bottom: bar + band, left: 0 }, [
        { x: 0, y: 0, w: r.width, h: top },
        { x: 0, y: r.height - bar - band, w: r.width, h: bar + band },
        // and the window's sides: a mark's name moved off another (to the left of its point, or a
        // line up or down) takes a place the edge does not cut, where there is one. named east to
        // west (story.ts, markOrder), a western name on a phone was put out past the left edge
        { x: -480, y: 0, w: 480, h: r.height },
        { x: r.width, y: 0, w: 480, h: r.height },
      ]);
      core?.resize();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    if (barRef.current) ro.observe(barRef.current);
    return () => ro.disconnect();
  }, [mode, coreGen]);

  // a hidden page stops the clock (no frames come while it's hidden); it goes on when it's back
  useEffect(() => {
    const on = () => {
      const core = coreRef.current;
      if (!core) return;
      if (document.hidden) {
        if (core.playing) {
          core.pause();
          pausedFor.current = 'hidden';
        }
      } else if (pausedFor.current === 'hidden') {
        pausedFor.current = null;
        core.play();
        showChrome();
      }
    };
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, [showChrome]);

  useEffect(() => {
    if (exit.leaving) coreRef.current?.pause();
  }, [exit.leaving]);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  // the test hook: open a story, seek, play, pause, ask how things stand, wait for frames
  useEffect(() => {
    if (!DEBUG) return;
    let off: (() => void) | null = null;
    let live = true;
    void import('./debug').then((m) => {
      if (!live) return;
      off = m.installStoryHook({
        core: () => coreRef.current,
        id: () => propsRef.current.id,
        mode: () => modeRef.current,
        frame: () => frameRef.current,
        loaded: () => loadedRef.current,
        root: () => rootRef.current,
        open: (to) => propsRef.current.onNext(to),
        chrome: (on) => {
          forced.current = on;
          applyChrome(true);
          if (on === null) showChrome();
        },
        reduced,
      });
    });
    return () => {
      live = false;
      off?.();
    };
  }, [applyChrome, reduced, showChrome]);

  /* ------------------------------------------------------------ hands on the picture */

  const press = useRef<{ id: number; x: number; y: number; t: number; type: string } | null>(null);
  const onSurfaceDown = (e: ReactPointerEvent) => {
    press.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, type: e.pointerType };
  };
  const onSurfaceUp = (e: ReactPointerEvent) => {
    const p = press.current;
    press.current = null;
    const core = coreRef.current;
    if (!p || p.id !== e.pointerId || !core) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    // a finger drawn sideways across the picture turns a chapter
    if (p.type !== 'mouse' && Math.abs(dx) > 56 && Math.abs(dx) > 1.6 * Math.abs(dy) && e.timeStamp - p.t < 900) {
      core.chapter(dx < 0 ? 1 : -1);
      showChrome();
      return;
    }
    if (Math.hypot(dx, dy) > 12) return;
    if (p.type === 'mouse') {
      // a click on the picture plays or pauses, as players do on a desktop
      core.toggle();
      setStarted(true);
      showChrome();
    } else if (rootRef.current?.dataset.chrome === 'on' && core.playing) {
      window.clearTimeout(hideTimer.current);
      applyChrome(false);
    } else showChrome();
  };

  /* ------------------------------------------------------------ what the buttons do */

  const core = coreRef.current;
  const toggle = () => {
    coreRef.current?.toggle();
    setStarted(true);
    showChrome();
  };
  const openRead = (e: React.MouseEvent<HTMLElement>) => {
    opener.current = e.currentTarget;
    coreRef.current?.pause();
    setPanel('read');
  };
  const closePanel = () => setPanel(null);
  // a panel gone: focus back on what opened it, once the page shows it again (on a wide screen
  // the strip's tools stand hidden while Read instead is open)
  useEffect(() => {
    if (panel) return;
    const o = opener.current;
    opener.current = null;
    if (o?.isConnected) o.focus({ preventScroll: true });
  }, [panel]);
  const seekTo = (t: number) => {
    coreRef.current?.seek(t);
    showChrome();
  };

  /* ------------------------------------------------------------ the picture's words and controls */

  const story = rs?.story ?? null;
  const layout = useMemo(() => (story ? layoutStory(story) : null), [story]);
  const chapters = useMemo(() => (story && layout ? storyText(story, layout) : null), [story, layout]);
  const f = view;
  const cardScene = story && f?.card ? story.scenes[f.card.scene] : null;
  const playing = !!f?.playing;
  const length = layout?.length ?? 0;
  const nowLine = panel === 'read' && chapters && f ? lineAt(chapters, f.t) : null;
  const ended = mode === 'play' && !!f?.ended;

  return (
    <div
      ref={setRoot}
      className="player veil-in"
      role="dialog"
      aria-modal={!exit.leaving}
      aria-label={label}
      inert={exit.leaving}
      data-leaving={exit.leaving ? '' : undefined}
      data-chrome="on"
      data-mode={mode}
      data-words={f?.words ?? 'plain'}
      data-kind={f?.kind ?? undefined}
      data-ended={ended ? '' : undefined}
      data-panel={panel ?? undefined}
      onAnimationStart={exit.onAnimationStart}
      onAnimationEnd={exit.onAnimationEnd}
      onPointerMove={(e) => e.pointerType === 'mouse' && showChrome()}
      onPointerDownCapture={() => (lastInput.current = 'pointer')}
      onFocus={(e) => (e.target as HTMLElement).closest('.player-bar') && showChrome()}
    >
      <h1 className="sr-only" tabIndex={-1} data-autofocus>
        {label}
      </h1>
      <div ref={stageBox} className="player-stage" />
      {mode === 'play' && <div className="player-surface" onPointerDown={onSurfaceDown} onPointerUp={onSurfaceUp} onPointerCancel={() => (press.current = null)} />}

      <div className="player-over" aria-hidden={panel === 'read' || ended ? true : undefined}>
        <div className="player-scrim" />
        {f?.title && !f.title.place && <ChapterTitle key={f.title.index} title={f.title.title} o={f.title.o} titleRef={titleEl} />}
        {cardScene?.kind === 'card' && f?.card && <CardWords key={f.card.scene} card={cardScene.card} o={f.card.o} cardRef={cardEl} />}
        {f && mode === 'play' && <Captions caps={f.caps} capRef={capRef} chapter={f.title?.place ? f.title : null} chapterRef={titleEl} />}
      </div>

      {(mode === 'loading' || (mode === 'play' && !introGone)) && (
        // whose story it is, while the first scene is drawn; it fades as the pictures come
        <div className="player-intro" data-out={mode === 'play' && f?.drawn ? '' : undefined} onTransitionEnd={() => setIntroGone(true)}>
          <p className="player-intro-name">{name}</p>
          {ruler?.line && <p className="player-intro-line">{ruler.line}</p>}
          {ruler?.story && <p className="player-intro-len tnum">{minutesOf(ruler.story.minutes * 60)}</p>}
        </div>
      )}
      <Spinner on={mode === 'loading' || !!f?.holding || (mode === 'play' && !f?.drawn)} />

      {mode === 'play' && !started && f?.drawn && !ended && (
        <button type="button" className="player-big-play" onClick={toggle} aria-label="Play the story">
          <PlayGlyph size={30} />
        </button>
      )}

      <div ref={topRef} className="player-bar player-top" onPointerEnter={(e) => e.pointerType === 'mouse' && (hoverBars.current = true)} onPointerLeave={() => (hoverBars.current = false)}>
        <div className="player-who">
          <p className="player-name">{name}</p>
          {mode === 'play' && f?.chapter?.title && <p className="player-chapter">{f.chapter.title}</p>}
        </div>
        <div className="player-top-tools">
          {mode === 'play' && (
            <button type="button" className="player-pill" aria-pressed={panel === 'read'} onClick={(e) => (panel === 'read' ? closePanel() : openRead(e))}>
              <ReadGlyph />
              <span>Read instead</span>
            </button>
          )}
          <CloseButton onClose={exit.close} />
        </div>
      </div>

      {mode === 'play' && layout && (
        <div ref={barRef} className="player-bar player-bottom" onPointerEnter={(e) => e.pointerType === 'mouse' && (hoverBars.current = true)} onPointerLeave={() => (hoverBars.current = false)}>
          <Scrubber
            length={length}
            chapters={core?.layout.chapters ?? layout.chapters}
            t={f?.t ?? 0}
            api={scrubApi}
            onSeek={seekTo}
            onScrub={(on) => {
              scrubbing.current = on;
              coreRef.current?.scrub(on);
              showChrome();
            }}
          />
          <div className="player-row">
            <div className="player-transport">
              <button type="button" className="player-btn" aria-label="Chapter before" title="Chapter before ([)" onClick={() => (coreRef.current?.chapter(-1), showChrome())}>
                <ChapterGlyph dir={-1} />
              </button>
              <button type="button" className="player-btn player-play" aria-label={playing ? 'Pause' : 'Play'} title={playing ? 'Pause (Space)' : 'Play (Space)'} onClick={toggle}>
                {playing ? <PauseGlyph /> : <PlayGlyph />}
              </button>
              <button type="button" className="player-btn" aria-label="Chapter after" title="Chapter after (])" onClick={() => (coreRef.current?.chapter(1), showChrome())}>
                <ChapterGlyph dir={1} />
              </button>
              <p className="player-time tnum">
                <span>{clockTime(f?.t ?? 0)}</span>
                <span className="player-time-of"> / {clockTime(length)}</span>
              </p>
            </div>
            <button type="button" className="player-btn player-keys-btn" aria-label="Keys" title="Keys (?)" aria-pressed={panel === 'keys'} onClick={() => setPanel((p) => (p === 'keys' ? null : 'keys'))}>
              <KeycapGlyph />
            </button>
          </div>
        </div>
      )}

      {panel === 'read' && chapters && mode === 'play' && (
        <ReadInstead
          chapters={chapters}
          now={nowLine}
          onClose={closePanel}
          onSeek={(t) => {
            seekTo(t);
            closePanel();
            coreRef.current?.play();
            setStarted(true);
          }}
        />
      )}
      {panel === 'keys' && <KeyList onClose={closePanel} />}

      {ended && rs && (
        <EndPanel
          key={id}
          name={name}
          qa={rs.qa}
          onward={onward}
          chain={chain}
          onNext={(to) => propsRef.current.onNext(to)}
          onBack={() => propsRef.current.onOpenRuler(id)}
          onAgain={() => {
            coreRef.current?.seek(0);
            coreRef.current?.play();
            setStarted(true);
            showChrome();
          }}
          onOpenEvent={openEvent}
        />
      )}

      {(mode === 'text' || mode === 'missing') && (
        <TextTelling
          label={label}
          name={name}
          chapters={mode === 'text' ? chapters : null}
          qa={rs?.qa ?? []}
          onward={onward}
          why={mode === 'missing' ? 'missing' : 'pictures'}
          onClose={exit.close}
          onNext={(to) => propsRef.current.onNext(to)}
          onBack={() => propsRef.current.onOpenRuler(id)}
          onOpenEvent={openEvent}
        />
      )}
    </div>
  );
}
