import { captionsAt, sceneAt, stillTime } from '../../stage/timeline/layout';
import type { FrameInfo, PlayerCore } from './core';

/**
 * window.__story, for tests and the storyboard tool: development, or a VITE_GLOBE_DEBUG=1 build
 * opened with ?debug=story. never in a public build (StoryPlayer only imports this under its DEBUG
 * flag, which folds to false there; check-dist refuses the name besides)
 *
 *   await __story.ready(30000, id)   // that story is loaded and its first picture drawn
 *   await __story.seek(42.5)         // paused at 42.5 s, its pictures drawn and on screen
 *   __story.chrome(false)            // the controls hidden for a clean picture (null: as usual)
 *   __story.state()                  // where it is, what shows, the globe, the stage's numbers
 *   __story.scenes()                 // every scene: id, kind, start, end, still, chapter
 *   await __story.frames(3)          // three frames drawn
 *   __story.open('trajan')           // another story, as the player's Next would
 */

export interface HookDeps {
  core(): PlayerCore | null;
  id(): string;
  mode(): string;
  frame(): FrameInfo | null;
  /** the id whose story is loaded and showing */
  loaded(): string | null;
  root(): HTMLElement | null;
  open(id: string): void;
  chrome(on: boolean | null): void;
  readonly reduced: boolean;
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

async function frames(n: number): Promise<void> {
  for (let i = 0; i < Math.max(1, n); i++) await nextFrame();
}

async function until(test: () => boolean, ms: number): Promise<boolean> {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    if (test()) return true;
    await nextFrame();
  }
  return test();
}

export function installStoryHook(d: HookDeps): () => void {
  const api = {
    /**
     * the story (this id's, when one is named) is loaded and its first picture drawn, or the player
     * has fallen back to words: true, or false after `ms`
     */
    async ready(ms = 30000, id?: string): Promise<boolean> {
      return until(() => {
        const want = id ?? d.id();
        if (d.loaded() !== want) return false;
        const m = d.mode();
        return m === 'text' || m === 'missing' || (m === 'play' && !!d.core()?.story && !!d.frame()?.drawn);
      }, ms);
    },
    open(id: string): void {
      d.open(id);
    },
    /** paused at t, and back once its pictures are drawn and on screen */
    async seek(t: number, ms = 30000): Promise<boolean> {
      const core = d.core();
      if (!core) return false;
      core.pause();
      core.seek(t);
      const ok = await until(() => core.readyAt(core.t), ms);
      if (document.fonts?.ready) await document.fonts.ready;
      // the stage draws in the next frame; the globe's own loop a frame or two behind it
      await frames(4);
      return ok;
    },
    play(): void {
      d.core()?.play();
    },
    pause(): void {
      d.core()?.pause();
    },
    frames,
    /** force the controls on or off for a picture; null puts them back to their own rules */
    chrome(on: boolean | null): void {
      d.chrome(on);
    },
    state() {
      const core = d.core();
      const f = d.frame();
      const L = core?.layout;
      const story = core?.story ?? null;
      const t = core?.t ?? 0;
      const at = L && L.scenes.length ? sceneAt(L, t) : null;
      const scene = at && story ? story.scenes[at.index] : null;
      return {
        id: d.id(),
        story: story?.id ?? null,
        mode: d.mode(),
        t,
        length: L?.length ?? 0,
        playing: core?.playing ?? false,
        holding: f?.holding ?? false,
        ended: f?.ended ?? false,
        drawn: f?.drawn ?? false,
        scene: at?.index ?? -1,
        sceneId: scene?.id ?? null,
        kind: scene?.kind ?? null,
        into: at?.into ?? null,
        chapter: f?.chapter?.title ?? null,
        captions: (f?.caps ?? []).map((c) => c.caption.text),
        // the time the words and pictures on screen were drawn for, and the captions that time
        // should show: a check that what is on screen is the moment asked for (storyboard.mjs)
        frameT: f?.t ?? null,
        expected: story && L ? captionsAt(story, L, t).map((c) => c.caption.text) : [],
        title: f?.title ? { title: f.title.title, place: f.title.place } : null,
        style: f?.style ?? null,
        words: f?.words ?? null,
        ready: core ? core.readyAt(t) : false,
        chrome: d.root()?.dataset.chrome ?? null,
        clear: f?.clear ?? false,
        reduced: d.reduced,
        globe: core?.globeState() ?? null,
        stage: core?.stage?.stats() ?? null,
      };
    },
    scenes() {
      const core = d.core();
      const story = core?.story;
      const L = core?.layout;
      if (!story || !L) return [];
      return L.scenes.map((s) => {
        const sc = story.scenes[s.index];
        const chapter = L.chapters.filter((c) => c.scene <= s.index).pop();
        return { index: s.index, id: s.id, kind: sc.kind, start: s.start, end: s.end, into: s.into, still: s.start + stillTime(sc), chapter: chapter?.title ?? '' };
      });
    },
  };
  const w = window as unknown as { __story?: unknown };
  w.__story = api;
  return () => {
    if (w.__story === api) delete w.__story;
  };
}
