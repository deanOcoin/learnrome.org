import { resumeSound, yieldPlayback } from '../../lib/listening';
import { Soundtrack } from '../../lib/soundtrack';
import { storyScore } from './score';
import type { Stage } from '../../stage/engine/Stage';
import type { GlobeScene, Scene, Story, StyleId } from '../../stage/script';
import type { StyleDef } from '../../stage/styles/types';
import { frameInsets, type Insets } from '../../stage/styles/frame';
import { heldFloor, holdsSomething } from '../../stage/timeline/held';
import { captionsAt, chapterAt, sceneAt, stillAt, stillTime, type CaptionAt, type ChapterSpan, type Layout, type SceneAt } from '../../stage/timeline/layout';
import type { GlobeStoryPort } from '../../globe/storyTypes';
import { crossBeats, globeCast, globeFrameAt, globeViews, globeYears } from './globeFrame';
import { cardWordsAt, chapterTitleFor, Clock, showsFrom } from './model';

/**
 * the player's engine room: one stage for the player's life, the clock, the one frame loop, the
 * hold at a boundary while a scene's pictures are drawn, and the globe's beats through its port.
 * no React here: the component renders what onFrame and onView report, and the debug hook and
 * the controls call in.
 *
 * the stage draws on its own canvas over the globe. a stage scene is opaque, a globe scene draws
 * only its cut-outs on a clear frame, and the stage's own transitions mix the two by alpha, so
 * the globe shows through as a stage scene fades and is covered as one arrives. the player's
 * layer is clear only while the globe shows (data-clear); otherwise it is night, and the globe
 * under it is suspended.
 */

/** seconds before a globe beat shows that the globe starts drawing it, so its first frame is there */
const LEAD = 1.2;
/** seconds before a globe beat that its imagery and its years' shapes are asked for */
const AHEAD = 9;
/** a hold shorter than this shows no spinner */
const SPINNER_MS = 350;

export interface FrameInfo {
  readonly t: number;
  readonly length: number;
  readonly scene: number;
  readonly kind: Scene['kind'];
  /** captions with their opacity, oldest first */
  readonly caps: readonly CaptionAt[];
  readonly chapter: ChapterSpan | null;
  /**
   * a chapter's title as the chapter starts: over the picture, or (place) over the chapter's own
   * place-and-date line at the top
   */
  readonly title: { readonly index: number; readonly title: string; readonly o: number; readonly place: boolean } | null;
  /** a card's words: which scene and how much they show */
  readonly card: { readonly scene: number; readonly o: number } | null;
  readonly ended: boolean;
  /** waiting for a scene's pictures (past the moment a spinner is worth showing) */
  readonly holding: boolean;
  /** the reader wants it playing (it may be holding) */
  readonly playing: boolean;
  /** a picture is on the canvas */
  readonly drawn: boolean;
  readonly style: StyleId;
  readonly words: StyleDef['words'];
  /**
   * how much of the picture the style's frame covers, css pixels; in first person on an upright
   * screen its foot is the floor what is held stands on (held.ts)
   */
  readonly frame: Insets;
  /** the scene's held drawing stands on that floor, and the captions sit in it */
  readonly held: boolean;
  /** under the floor, the foot of the look's own frame (css pixels): the captions sit above it */
  readonly under: number;
  /** the globe shows through the layer */
  readonly clear: boolean;
}

export interface CoreOpts {
  readonly root: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly reduced: boolean;
  readonly small: boolean;
  readonly globe: () => GlobeStoryPort | null;
  /** the workbench's look for every scene (dev and debug builds); unknown names are ignored */
  readonly look?: string | null;
  readonly romanFor: (year: number) => string | null;
  readonly onFrame: (f: FrameInfo) => void;
  /** the stage stopped for good: a frame threw, or the context went and didn't come back */
  readonly onFail: (why: string) => void;
}

interface GlobeHold {
  port: GlobeStoryPort | null;
  /** the scene whose cast the globe has, or -1 */
  began: number;
  driving: boolean;
  suspended: boolean;
  chrome: string;
  /**
   * the globe has drawn one of the story's frames since it last woke. only then does the layer go
   * clear: a globe that isn't drawing (none at all, its code still coming, its context gone, the
   * flat map in its place) leaves the layer night, with the beat's cut-outs and words on it
   */
  drew: boolean;
}

type Styles = typeof import('../../stage/styles');

export class PlayerCore {
  readonly clock = new Clock();
  private sound = new Soundtrack();
  stage: Stage | null = null;
  story: Story | null = null;
  private styles: Styles | null = null;
  private look: StyleId | null = null;
  private raf = 0;
  /** the reader wants it playing */
  private want = false;
  private scrubbing = false;
  private dirty = true;
  private drawn = false;
  private lastT = 0;
  private lastDrawn = Number.NaN;
  private lastScene = -1;
  private holdSince = 0;
  private asking = new Set<number>();
  private warmed = new Set<number>();
  private lastAhead = 0;
  private lastLook = 0;
  private g: GlobeHold = { port: null, began: -1, driving: false, suspended: false, chrome: '', drew: false };
  private chromeArgs: { insets: Insets; avoid: { x: number; y: number; w: number; h: number }[] } = { insets: { top: 0, right: 0, bottom: 0, left: 0 }, avoid: [] };
  private chromeKey = '';
  private clear = false;
  private size = { w: 1, h: 1 };
  private lostTimer = 0;
  private dead = false;

  constructor(private o: CoreOpts) {}

  /** the stage and the looks, loaded on demand (three.js comes with them); false if the stage can't start */
  async init(): Promise<boolean> {
    try {
      const [engine, styles] = await Promise.all([import('../../stage/engine'), import('../../stage/styles')]);
      if (this.dead) return false;
      this.styles = styles;
      const look = this.o.look;
      if (look && Object.prototype.hasOwnProperty.call(styles.STYLES, look)) this.look = look as StyleId;
      this.stage = new engine.Stage({
        canvas: this.o.canvas,
        small: this.o.small,
        reducedMotion: this.o.reduced,
        onError: (e) => this.fail(`a frame failed: ${String(e)}`),
        // a context that doesn't come back in 8 s is gone for this visit, as the globe's is
        onLost: () => {
          // keep the reader's play choice, but hold the score with the picture
          this.clock.pause(performance.now());
          this.sound.pause();
          window.clearTimeout(this.lostTimer);
          this.lostTimer = window.setTimeout(() => this.fail('the graphics context was lost'), 8000);
        },
        onRestored: () => {
          window.clearTimeout(this.lostTimer);
          this.lostTimer = 0;
          this.asking.clear();
          this.dirty = true;
        },
      });
    } catch (e) {
      if (import.meta.env.DEV) console.warn('player: the stage would not start', e);
      return false;
    }
    this.resize();
    this.raf = requestAnimationFrame(this.tick);
    return true;
  }

  /**
   * the pace: story seconds to a second of the page's clock. the story stays where it is; the stage,
   * the captions and the globe all read this clock, so all of them follow
   */
  setRate(rate: number): void {
    if (this.clock.rate !== rate && this.story) this.sound.retime(storyScore(this.story, this.layout, rate));
    this.clock.setRate(rate, performance.now());
    this.dirty = true;
  }

  /**
   * a story into the stage, paused, at its start or at the place it was left (`from`, seconds);
   * resolves once the picture there can be drawn
   */
  async load(story: Story, from = 0): Promise<void> {
    const stage = this.stage;
    if (!stage) return;
    this.endGlobe();
    this.story = story;
    stage.load(story);
    if (this.look) stage.setStyle(this.look);
    this.asking.clear();
    this.warmed.clear();
    const L = stage.layout;
    const to = from > 0 && from < L.length ? from : 0;
    const first = L.scenes.length ? sceneAt(L, to).index : 0;
    this.lastScene = -1;
    this.lastT = to;
    this.lastDrawn = Number.NaN;
    this.drawn = false;
    this.dirty = true;
    this.want = false;
    this.clock.pause(performance.now());
    this.clock.seek(to, performance.now());
    this.sound.load(storyScore(story, L, this.clock.rate), to);
    await Promise.all([stage.prepare(first), fontsFor(story, this.styles)]);
    // the scene after starts building behind it
    this.ask(first + 1);
  }

  get layout(): Layout {
    return this.stage?.layout ?? { length: 0, scenes: [], chapters: [] };
  }

  get length(): number {
    return this.layout.length;
  }

  /** story seconds now */
  get t(): number {
    return Math.min(this.length, Math.max(0, this.clock.now(performance.now())));
  }

  get playing(): boolean {
    return this.want;
  }

  play(): void {
    if (!this.story) return;
    resumeSound();
    const now = performance.now();
    // at the end, play means from the start
    if (this.clock.now(now) >= this.length - 0.05) this.clock.seek(0, now);
    this.want = true;
    if (!this.lostTimer) this.clock.play(now);
    this.dirty = true;
  }

  pause(): void {
    this.sound.pause();
    yieldPlayback();
    this.want = false;
    this.clock.pause(performance.now());
    this.dirty = true;
  }

  toggle(): void {
    if (this.want) this.pause();
    else this.play();
  }

  seek(t: number): void {
    const now = performance.now();
    const to = Math.min(this.length, Math.max(0, t));
    this.sound.pause();
    this.clock.seek(to, now);
    // a seek lands where it was asked, never on a boundary hold
    this.lastT = to;
    this.dirty = true;
  }

  seekBy(d: number): void {
    this.seek(this.t + d);
  }

  /** the chapter before (or the start of this one, a little way in) or after */
  chapter(d: -1 | 1): void {
    const L = this.layout;
    const t = this.t;
    const c = chapterAt(L, t);
    if (!c) return;
    if (d < 0) {
      const back = t - c.start > 2.5 || c.index === 0 ? c : L.chapters[c.index - 1];
      this.seek(back.start);
    } else {
      const next = L.chapters[c.index + 1];
      this.seek(next ? next.start : L.length);
    }
  }

  /** a drag on the scrubber: the clock stands while the finger moves */
  scrub(on: boolean): void {
    if (on === this.scrubbing) return;
    this.scrubbing = on;
    const now = performance.now();
    if (on) {
      this.sound.pause();
      this.clock.pause(now);
    } else if (this.want && !this.lostTimer) this.clock.play(now);
  }

  resize(): void {
    const r = this.o.root.getBoundingClientRect();
    this.size = { w: r.width, h: r.height };
    this.stage?.resize();
    this.dirty = true;
  }

  /** the room the player's own chrome takes, for the globe's framing and its names */
  setChrome(insets: Insets, avoid: { x: number; y: number; w: number; h: number }[]): void {
    this.chromeArgs = { insets, avoid };
    this.chromeKey = JSON.stringify(this.chromeArgs);
  }

  /** whether a scene's pictures are drawn */
  ready(i: number): boolean {
    return !!this.stage?.isReady(i);
  }

  /** the scenes on screen at t (the arriving one and, in a transition, the one it leaves) are drawn */
  readyAt(t: number): boolean {
    const L = this.layout;
    if (!L.scenes.length) return false;
    const at = sceneAt(L, t);
    const need = this.o.reduced || !at.into ? [at.index] : [at.index, at.into.from];
    for (const i of need) this.ask(i);
    return need.every((i) => this.ready(i));
  }

  /** what the globe is doing, for the debug hook */
  globeState() {
    const g = this.g;
    return { port: !!g.port, ready: !!g.port?.ready, began: g.began, driving: g.driving, suspended: g.suspended, clear: this.clear };
  }

  /** stop drawing and give everything back: the globe to the app, the context to the browser */
  dispose(): void {
    this.dead = true;
    this.sound.stop();
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.lostTimer);
    this.endGlobe();
    this.stage?.dispose();
    this.stage = null;
  }

  /* ------------------------------------------------------------ the loop */

  private ask(i: number): void {
    const stage = this.stage;
    if (!stage || !this.story || i < 0 || i >= this.story.scenes.length || this.asking.has(i) || stage.isReady(i)) return;
    this.asking.add(i);
    void stage.prepare(i).then(() => {
      this.asking.delete(i);
      this.dirty = true;
    });
  }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    const stage = this.stage;
    const story = this.story;
    if (!stage || !story || this.dead || this.lostTimer) return;
    const L = stage.layout;
    if (!L.scenes.length) return;
    const reduced = this.o.reduced;
    // the stage has a newer picture of the same moment (a scene built again at a new size)
    if (stage.stale) this.dirty = true;
    // paused with nothing to draw or wait for: the same picture as the frame before, so a look a
    // few times a second is enough (the player still hears what is laid over it)
    if (!this.clock.playing && !this.dirty && !this.holdSince && this.clock.now(now) === this.lastT && now - this.lastLook < 250) return;
    this.lastLook = now;
    let t = this.clock.now(now);
    if (t < 0) {
      t = 0;
      this.clock.seek(0, now);
    }
    let ended = false;
    if (t >= L.length) {
      t = L.length;
      ended = true;
      if (this.want) yieldPlayback();
      if (this.clock.playing) {
        this.clock.pause(now);
        this.clock.seek(L.length, now);
      }
      this.want = false;
    }
    let at = sceneAt(L, t);
    const need = (a: SceneAt) => (reduced || !a.into ? [a.index] : [a.index, a.into.from]);
    let waiting = need(at).filter((i) => !stage.isReady(i));
    if (waiting.length) {
      for (const i of waiting) this.ask(i);
      if (this.clock.playing) {
        // played up to a scene still being drawn: wait at the moment it starts to show. a seek
        // into one waits where it landed
        const from = Math.min(...waiting.map((i) => showsFrom(L, i)));
        const hold = this.lastT < from - 1e-6 ? from : t;
        this.clock.pause(now);
        this.clock.seek(hold, now);
        t = hold;
        at = sceneAt(L, t);
        waiting = need(at).filter((i) => !stage.isReady(i));
      }
    }
    if (waiting.length) {
      if (!this.holdSince) this.holdSince = now;
    } else {
      this.holdSince = 0;
      if (this.want && !this.clock.playing && !this.scrubbing && !ended) this.clock.play(now);
      // reduced motion: each scene is its still, cut to as its time comes
      const pt = reduced ? stillAt(L, story, at.index) : t;
      if (this.dirty || pt !== this.lastDrawn) {
        stage.render(pt, { still: reduced });
        this.lastDrawn = pt;
        this.dirty = false;
        this.drawn = true;
      }
    }
    if (at.index !== this.lastScene) {
      this.lastScene = at.index;
      this.ask(at.index + 1);
    }
    if (this.clock.playing && !waiting.length) this.sound.frame(t, this.clock.rate);
    else this.sound.pause();
    this.globeStep(t, at, L, now);
    this.o.onFrame(this.info(t, at, L, ended, !!this.holdSince && now - this.holdSince > SPINNER_MS));
    this.lastT = t;
  };

  private info(t: number, at: SceneAt, L: Layout, ended: boolean, holding: boolean): FrameInfo {
    const story = this.story!;
    const reduced = this.o.reduced;
    const scene = story.scenes[at.index];
    const caps = captionsAt(story, L, t).map((c) => (reduced ? { ...c, o: c.o > 0 ? 1 : 0 } : c));
    // a card's words: the card on screen, or the one leaving as the next scene arrives
    let card: FrameInfo['card'] = null;
    const cardScene = scene.kind === 'card' ? at.index : !reduced && at.into && story.scenes[at.into.from]?.kind === 'card' ? at.into.from : -1;
    if (cardScene >= 0) {
      const span = L.scenes[cardScene];
      const out = L.scenes[cardScene + 1]?.into?.dur ?? 0.45;
      const u = reduced ? stillTime(story.scenes[cardScene]) : t - span.start;
      const o = cardWordsAt(u, span.end - span.start, out, reduced);
      if (o > 0) card = { scene: cardScene, o };
    }
    const style = this.look ?? scene.style ?? story.style;
    const words = this.styles?.styleOf(style).words ?? 'plain';
    // a globe beat has no frame of its own: the style's border is dropped where nothing is drawn
    const own = scene.kind === 'globe' ? { top: 0, right: 0, bottom: 0, left: 0 } : frameInsets(style, this.size.w, this.size.h);
    const floor = holdsSomething(scene) ? heldFloor(this.size.w, this.size.h, scene, own) : 0;
    const frame = floor > own.bottom ? { ...own, bottom: floor } : own;
    return {
      t,
      length: L.length,
      scene: at.index,
      kind: scene.kind,
      caps,
      chapter: chapterAt(L, t),
      title: chapterTitleFor(story, L, t, caps, reduced),
      card,
      ended,
      holding,
      playing: this.want,
      drawn: this.drawn,
      style,
      words,
      frame,
      held: floor > 0,
      under: floor > 0 ? own.bottom : 0,
      clear: this.clear,
    };
  }

  /* ------------------------------------------------------------ the globe */

  private globeStep(t: number, at: SceneAt, L: Layout, now: number): void {
    const story = this.story!;
    const port = this.o.globe();
    if (port !== this.g.port) {
      // a new globe (a lost context makes one) or none: whatever the old one had is gone with it
      this.g = { port, began: -1, driving: false, suspended: false, chrome: '', drew: false };
    }
    const g = this.g;
    const usable = !!port && port.ready;
    const kind = (i: number) => story.scenes[i]?.kind;
    let want = -1;
    let showing = false;
    if (kind(at.index) === 'globe') {
      want = at.index;
      showing = true;
    }
    if (at.into && !this.o.reduced) {
      const fromG = kind(at.into.from) === 'globe';
      const toG = kind(at.index) === 'globe';
      // two beats back to back: the globe changes over half way, where a dip or an iris is darkest
      if (fromG && toG) want = at.into.p < 0.5 ? at.into.from : at.index;
      else if (fromG) want = at.into.from;
      else if (toG) want = at.index;
      showing = fromG || toG;
    }
    if (want < 0 && kind(at.index + 1) === 'globe' && showsFrom(L, at.index + 1) - t <= LEAD) want = at.index + 1;
    this.setClear(showing && usable && g.drew);
    if (!port || !usable) return;
    try {
      if (want >= 0) {
        if (g.began !== want) {
          port.begin(globeCast(story.scenes[want] as GlobeScene));
          g.began = want;
          g.chrome = '';
        }
        if (g.chrome !== this.chromeKey) {
          port.chrome(this.chromeArgs.insets, this.chromeArgs.avoid);
          g.chrome = this.chromeKey;
        }
        if (!g.driving) {
          port.drive(this.driver);
          g.driving = true;
        }
        if (g.suspended) {
          port.resume();
          g.suspended = false;
        }
      } else {
        if (g.driving) {
          port.drive(null);
          g.driving = false;
        }
        if (!g.suspended) {
          port.suspend();
          g.suspended = true;
          g.drew = false;
        }
      }
      // the next beat's imagery and years, a few seconds ahead, while the stage covers the globe
      if (now - this.lastAhead > 500) {
        this.lastAhead = now;
        for (let j = at.index; j < Math.min(story.scenes.length, at.index + 4); j++) {
          if (kind(j) !== 'globe' || this.warmed.has(j) || showsFrom(L, j) - t > AHEAD) continue;
          this.warmed.add(j);
          const s = story.scenes[j] as GlobeScene;
          port.prewarm(globeYears(s));
          for (const v of globeViews(s)) port.prefetch(v);
        }
      }
    } catch (e) {
      // the globe's trouble is the globe's: the story goes on over the night
      if (import.meta.env.DEV) console.warn('player: the globe refused a beat', e);
      this.setClear(false);
    }
  }

  // the globe's loop asks for its frame here, at the moment it draws
  private driver = () => {
    const story = this.story;
    const stage = this.stage;
    const i = this.g.began;
    if (!story || !stage || i < 0) return null;
    const scene = story.scenes[i];
    const span = stage.layout.scenes[i];
    if (!scene || scene.kind !== 'globe' || !span) return null;
    const t = Math.min(stage.layout.length, Math.max(0, this.clock.now(performance.now())));
    const u = this.o.reduced ? stillTime(scene) : t - span.start;
    const opts = { reduced: this.o.reduced, romanFor: this.o.romanFor };
    // two beats back to back: the first fades its marks as it goes, the next flies on from where it
    // stood (crossBeats)
    const at = sceneAt(stage.layout, t);
    const prev = at.into ? story.scenes[at.into.from] : undefined;
    const next = story.scenes[at.index];
    const into = stage.layout.scenes[at.index]?.into;
    let frame;
    if (!this.o.reduced && at.into && into && prev?.kind === 'globe' && next?.kind === 'globe' && (i === at.into.from || i === at.index)) {
      const leftAt = stage.layout.scenes[at.index].start - into.dur - stage.layout.scenes[at.into.from].start;
      frame = crossBeats(i === at.into.from ? 'leaving' : 'arriving', prev, at.into.fromU, next, at.u, at.into.p, leftAt, opts);
    } else frame = globeFrameAt(scene, u, opts);
    // the globe is drawing the story: the layer may go clear over it from the next frame
    if (!this.g.drew) {
      this.g.drew = true;
      this.dirty = true;
    }
    return frame;
  };

  private setClear(on: boolean): void {
    if (on === this.clear) return;
    this.clear = on;
    this.o.root.toggleAttribute('data-clear', on);
  }

  private endGlobe(): void {
    const g = this.g;
    const port = g.port;
    this.g = { port: null, began: -1, driving: false, suspended: false, chrome: '', drew: false };
    this.setClear(false);
    if (!port) return;
    try {
      if (g.began >= 0) port.end();
      else {
        port.drive(null);
        // never begun, only put to sleep: wake it, or the app's globe stays still
        if (g.suspended) port.resume();
      }
    } catch {
      // a globe already gone has nothing to give back
    }
  }

  private fail(why: string): void {
    if (this.dead) return;
    this.sound.stop();
    cancelAnimationFrame(this.raf);
    this.endGlobe();
    this.o.onFail(why);
  }
}

/** the faces a story's words are set in, loaded before it plays so no line changes face as it shows */
async function fontsFor(story: Story, styles: Styles | null): Promise<void> {
  if (!styles || typeof document === 'undefined' || !document.fonts?.load) return;
  const words = new Set<string>([styles.styleOf(story.style).words]);
  for (const s of story.scenes) if (s.style) words.add(styles.styleOf(s.style).words);
  const faces: string[] = ['600 40px "Inter Variable"'];
  if (words.has('serif') || words.has('carved')) faces.push('400 26px "Fraunces Variable"', '600 26px "Fraunces Variable"');
  if (words.has('hand')) faces.push('400 26px "Literata Variable"');
  const all = Promise.all(faces.map((f) => document.fonts.load(f).catch(() => [])));
  // a face that is slow to come is not worth a story that never starts
  await Promise.race([all, new Promise((r) => window.setTimeout(r, 2500))]);
}

/**
 * how opaque a caption's words are at a point in its fade: they are most of the way in a third of the
 * way through it, and most of the way out only near its end (an ease out). at a straight fade they
 * spent most of it too faint to read over a pale or busy picture. the cloud under them leads them
 * further still (player.css). the player writes it every frame (StoryPlayer, writeFades)
 */
export function wordsO(o: number): number {
  const k = 1 - Math.min(1, Math.max(0, o));
  return Math.round((1 - k * k * k) * 1000) / 1000;
}
