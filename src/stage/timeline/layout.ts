import type { Caption, Scene, Story, StyleId, TransitionKind } from '../script';
import { clamp01 } from './ease';

/**
 * a story's clock: where each scene starts and ends, where the chapters fall, which scene (and
 * which transition) is on at any time, and which captions show. pure, no three: the player, the
 * engine, the static pages and the tests all read time the same way.
 *
 * scenes follow one another without gaps; a scene's `into` transition overlaps the end of the
 * scene before, so transitions add no time. during it the arriving scene runs at negative scene
 * time (-dur..0), so whatever moves in it is already moving as it appears.
 */

export interface SceneSpan {
  readonly index: number;
  readonly id: string;
  readonly start: number;
  readonly end: number;
  /** the transition into this scene, resolved: kind, seconds, colour (none for the first) */
  readonly into: { readonly kind: TransitionKind; readonly dur: number; readonly colour?: string } | null;
}

export interface ChapterSpan {
  readonly index: number;
  readonly title: string;
  readonly start: number;
  readonly end: number;
  /** the scene it opens on */
  readonly scene: number;
}

export interface Layout {
  readonly length: number;
  readonly scenes: readonly SceneSpan[];
  readonly chapters: readonly ChapterSpan[];
}

/** how long each transition takes when a scene names no time */
export const TRANSITION_SECONDS: Readonly<Record<TransitionKind, number>> = {
  cut: 0,
  dip: 1.2,
  fade: 1.0,
  wipe: 0.9,
  iris: 1.2,
  ink: 1.5,
  flash: 0.7,
  turn: 1.3,
};

export interface LayoutOpts {
  /** the style's own transition, for scenes that name none (the engine passes the styles') */
  readonly styleInto?: (style: StyleId) => TransitionKind;
}

export function layoutStory(story: Story, o: LayoutOpts = {}): Layout {
  const scenes: SceneSpan[] = [];
  let t = 0;
  story.scenes.forEach((s, i) => {
    const dur = Math.max(0, s.dur);
    let into: SceneSpan['into'] = null;
    if (i > 0) {
      const prev = story.scenes[i - 1];
      // one globe beat into another fades: a look's own way between scenes (an ink stain, a page
      // turned, a dip) draws its colour across the map, where only the cut-outs over it change
      const kind = s.into?.kind ?? (s.kind === 'globe' && prev.kind === 'globe' ? 'fade' : (o.styleInto?.(s.style ?? story.style) ?? 'dip'));
      const want = s.into?.dur ?? TRANSITION_SECONDS[kind];
      // never longer than 40% of either scene it joins, so neither is all transition
      const d = kind === 'cut' ? 0 : Math.max(0, Math.min(want, prev.dur * 0.4, dur * 0.4));
      into = { kind: d > 0 ? kind : 'cut', dur: d, colour: s.into?.colour };
    }
    scenes.push({ index: i, id: s.id, start: t, end: t + dur, into });
    t += dur;
  });
  const length = t;
  const chapters: ChapterSpan[] = [];
  story.scenes.forEach((s, i) => {
    if (s.chapter === undefined && i > 0) return;
    chapters.push({ index: chapters.length, title: s.chapter ?? '', start: scenes[i].start, end: length, scene: i });
  });
  // each chapter ends where the next begins
  const closed = chapters.map((c, i) => ({ ...c, end: i + 1 < chapters.length ? chapters[i + 1].start : length }));
  return { length, scenes, chapters: closed };
}

export interface SceneAt {
  /** the scene on screen (the arriving one, during a transition) */
  readonly index: number;
  /** its scene seconds; negative while it is arriving */
  readonly u: number;
  /** while a transition runs: the scene it comes from, that scene's own time, and 0..1 through it */
  readonly into?: { readonly from: number; readonly fromU: number; readonly p: number; readonly kind: TransitionKind; readonly colour?: string };
}

/** which scene shows at story time t, and the transition if one is running */
export function sceneAt(layout: Layout, t: number): SceneAt {
  const scenes = layout.scenes;
  if (scenes.length === 0) return { index: -1, u: 0 };
  const tt = Math.min(Math.max(0, t), layout.length);
  // the last scene whose start is at or before t
  let lo = 0;
  let hi = scenes.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (scenes[mid].start <= tt) lo = mid;
    else hi = mid - 1;
  }
  let i = lo;
  // skip empty scenes at the same start (a zero-length scene shows nothing)
  while (i + 1 < scenes.length && scenes[i].end <= tt && scenes[i + 1].start <= tt) i++;
  const next = scenes[i + 1];
  if (next?.into && next.into.dur > 0 && tt >= next.start - next.into.dur && tt < next.start) {
    const p = clamp01((tt - (next.start - next.into.dur)) / next.into.dur);
    return {
      index: i + 1,
      u: tt - next.start,
      into: { from: i, fromU: tt - scenes[i].start, p, kind: next.into.kind, colour: next.into.colour },
    };
  }
  return { index: i, u: tt - scenes[i].start };
}

/** the chapter at story time t */
export function chapterAt(layout: Layout, t: number): ChapterSpan | null {
  let found: ChapterSpan | null = null;
  for (const c of layout.chapters) {
    if (c.start <= t + 1e-9) found = c;
    else break;
  }
  return found ?? layout.chapters[0] ?? null;
}

/** seconds a caption takes to come and go */
export const CAPTION_FADE = 0.4;

export interface CaptionAt {
  /** stable across frames: scene index and caption index */
  readonly key: string;
  readonly scene: number;
  readonly caption: Caption;
  /** 0..1 */
  readonly o: number;
  /** story seconds */
  readonly start: number;
  readonly end: number;
}

/** the captions showing at story time t, with each one's fade, oldest first */
export function captionsAt(story: Story, layout: Layout, t: number): CaptionAt[] {
  const out: CaptionAt[] = [];
  const at = sceneAt(layout, t);
  const look = at.into ? [at.into.from, at.index] : [at.index];
  for (const si of look) {
    const span = layout.scenes[si];
    const scene = story.scenes[si];
    if (!span || !scene) continue;
    scene.captions.forEach((c, ci) => {
      const start = span.start + c.at;
      const end = start + c.dur;
      if (t < start || t > end) return;
      const fade = Math.min(CAPTION_FADE, c.dur / 4);
      const o = fade > 0 ? Math.min(1, (t - start) / fade, (end - t) / fade) : 1;
      if (o <= 0) return;
      out.push({ key: `${si}:${ci}`, scene: si, caption: c, o: clamp01(o), start, end });
    });
  }
  return out;
}

/** the scene time shown as a still under reduced motion */
export function stillTime(scene: Scene): number {
  const s = scene.still ?? scene.dur / 2;
  return Math.min(Math.max(0, s), Math.max(0, scene.dur));
}

/** the story time of a scene's still: where reduced motion parks each scene */
export function stillAt(layout: Layout, story: Story, index: number): number {
  const span = layout.scenes[index];
  const scene = story.scenes[index];
  if (!span || !scene) return 0;
  return span.start + stillTime(scene);
}
