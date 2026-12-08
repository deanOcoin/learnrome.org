import type { Scene, Story } from '../../stage/script';
import type { CaptionAt, Layout } from '../../stage/timeline/layout';
import { storyOrder } from '../order';
import type { Ruler } from '../types';

/**
 * the player's pure parts: the clock, the time as a reader sees it, the story as text, what shows
 * over the picture at a moment, and what comes next in a chain. no DOM, no three.
 */

/* ------------------------------------------------------------------ the clock */

/**
 * story seconds from the page's clock: t = playing ? t0 + (now - since) * rate : t0. the player
 * owns it, and the stage and the globe both read it, so the same moment draws the same picture
 */
export class Clock {
  private t0 = 0;
  private since = 0;
  private on = false;
  private pace = 1;

  /** story seconds to a second of the page's clock; changed only through setRate, which keeps the moment */
  get rate(): number {
    return this.pace;
  }

  get playing(): boolean {
    return this.on;
  }

  /** story seconds at page time `at` (milliseconds) */
  now(at: number): number {
    return this.on ? this.t0 + ((at - this.since) / 1000) * this.pace : this.t0;
  }

  /** go to story time t; playing goes on playing from there */
  seek(t: number, at: number): void {
    this.t0 = t;
    this.since = at;
  }

  play(at: number): void {
    if (this.on) return;
    this.since = at;
    this.on = true;
  }

  pause(at: number): void {
    if (!this.on) return;
    this.t0 = this.now(at);
    this.on = false;
  }

  /**
   * a new pace from page time `at`: the story stays at the moment it had reached (the base is moved
   * to now), and only what comes after runs slower or faster
   */
  setRate(rate: number, at: number): void {
    if (!(rate > 0) || rate === this.pace) return;
    this.t0 = this.now(at);
    this.since = at;
    this.pace = rate;
  }
}

/* ------------------------------------------------------------------ the pace */

/** the pace as its button says it: slower, as written, faster */
export function paceName(rate: number): string {
  return rate < 1 ? 'Slower' : rate > 1 ? 'Faster' : 'Usual pace';
}

/** the pace a step away (d: -1 slower, 1 faster), stopping at either end; 0 goes round: the button's press */
export function paceStep<T extends number>(paces: readonly T[], now: T, d: -1 | 0 | 1): T {
  const i = Math.max(0, paces.indexOf(now));
  if (d === 0) return paces[(i + 1) % paces.length];
  return paces[Math.min(paces.length - 1, Math.max(0, i + d))];
}

/** seconds as a reader reads a running time: 0:07, 4:32 */
export function clockTime(s: number): string {
  const whole = Math.max(0, Math.floor(s + 1e-6));
  const m = Math.floor(whole / 60);
  const r = whole % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

/** the same, said in words for a screen reader: "1 minute 5 seconds" */
export function spokenTime(s: number): string {
  // floored, as clockTime is: the two are the same moment said two ways
  const whole = Math.max(0, Math.floor(s + 1e-6));
  const m = Math.floor(whole / 60);
  const r = whole % 60;
  const mins = m ? `${m} minute${m === 1 ? '' : 's'}` : '';
  const secs = r || !m ? `${r} second${r === 1 ? '' : 's'}` : '';
  return [mins, secs].filter(Boolean).join(' ');
}

/**
 * who said a quote, as its caption says it while the story plays: the attribution up to its first
 * comma or bracket ('Suetonius, Caesar 32' is 'Suetonius'). the whole of it shows when the story is
 * paused and in the story's text, where there is time to read a reference
 */
export function shortWho(who: string): string {
  const cut = who.search(/[,([]/);
  const short = (cut < 0 ? who : who.slice(0, cut)).trim();
  return short || who.trim();
}

/* ------------------------------------------------------------------ over the picture */

/** seconds a chapter's title shows when the chapter starts */
export const CHAPTER_TITLE_SECONDS = 2.5;

/** the chapter title showing at t, with its opacity, or null */
export function chapterTitleAt(layout: Layout, t: number, reduced = false): { index: number; title: string; o: number } | null {
  for (const c of layout.chapters) {
    if (!c.title || t < c.start || t >= c.start + CHAPTER_TITLE_SECONDS) continue;
    const o = reduced ? 1 : Math.min(1, (t - c.start) / 0.5, (c.start + CHAPTER_TITLE_SECONDS - t) / 0.7);
    return o > 0 ? { index: c.index, title: c.title, o: Math.min(1, o) } : null;
  }
  return null;
}

/**
 * the chapter's title at t, and where it goes. a chapter that opens on a place and a date (a title
 * caption in its first seconds) sets its title over that line, at the top of the picture, and the
 * two come and go together: drawn across the middle of the picture as well, the chapter's title
 * covered what the scene was about while the place sat apart in its corner. otherwise it shows
 * over the picture for its few seconds, as before
 */
export function chapterTitleFor(
  story: Story,
  layout: Layout,
  t: number,
  caps: readonly CaptionAt[],
  reduced = false
): { index: number; title: string; o: number; place: boolean } | null {
  const own = chapterTitleAt(layout, t, reduced);
  let c = null as Layout['chapters'][number] | null;
  for (const x of layout.chapters) if (x.start <= t + 1e-9) c = x;
  const scene = c ? story.scenes[c.scene] : undefined;
  const opens = (cap: { kind?: string; at: number }) => cap.kind === 'title' && cap.at < CHAPTER_TITLE_SECONDS;
  if (!c?.title || !scene?.captions.some(opens)) return own ? { ...own, place: false } : null;
  let place = 0;
  for (const x of caps) if (x.scene === c.scene && opens(x.caption)) place = Math.max(place, x.o);
  const o = Math.max(own && own.index === c.index ? own.o : 0, place);
  return o > 0 ? { index: c.index, title: c.title, o: Math.min(1, o), place: true } : null;
}

/**
 * how much a card's words show at scene time u: they come once its backdrop has arrived and go
 * as the next scene's transition starts (`out` seconds before the card's end)
 */
export function cardWordsAt(u: number, dur: number, out: number, reduced = false): number {
  if (u < 0 || u >= dur) return 0;
  if (reduced) return 1;
  const inn = Math.min(1, Math.max(0, (u - 0.1) / 0.7));
  const leave = Math.max(0.3, out);
  const gone = Math.min(1, Math.max(0, (dur - u) / leave));
  return Math.min(inn, gone);
}

/** the story time at which scene j starts to show: its transition's first moment */
export function showsFrom(layout: Layout, j: number): number {
  const s = layout.scenes[j];
  if (!s) return 0;
  return s.start - (s.into?.dur ?? 0);
}

/* ------------------------------------------------------------------ the story as text */

export interface StoryLine {
  /** story seconds where the line is said (a card's words: where the card starts) */
  readonly t: number;
  readonly text: string;
  readonly kind: 'say' | 'quote' | 'title' | 'aside' | 'card' | 'figure';
  readonly who?: string;
  readonly scene: number;
}

export interface StoryChapter {
  readonly index: number;
  readonly title: string;
  readonly start: number;
  readonly lines: readonly StoryLine[];
}

function sceneLines(scene: Scene, i: number, start: number): StoryLine[] {
  const out: StoryLine[] = [];
  if (scene.kind === 'card') {
    const c = scene.card;
    if (c.title) out.push({ t: start, text: c.title, kind: 'card', scene: i });
    for (const l of c.lines ?? []) out.push({ t: start, text: l, kind: 'card', scene: i });
    if (c.figure) out.push({ t: start, text: `${c.figure.value} ${c.figure.label}${c.figure.note ? `. ${c.figure.note}` : ''}`, kind: 'figure', scene: i });
  }
  for (const c of scene.captions) out.push({ t: start + c.at, text: c.text, kind: c.kind ?? 'say', ...(c.who ? { who: c.who } : {}), scene: i });
  return out.sort((a, b) => a.t - b.t);
}

/** every word of the story in order, by chapter: what "Read instead" and the plain telling show */
export function storyText(story: Story, layout: Layout): StoryChapter[] {
  const chapters = layout.chapters.length ? layout.chapters : [{ index: 0, title: '', start: 0, end: layout.length, scene: 0 }];
  return chapters.map((c, ci) => {
    const last = ci + 1 < chapters.length ? chapters[ci + 1].scene : story.scenes.length;
    const lines: StoryLine[] = [];
    for (let i = c.scene; i < last; i++) {
      const span = layout.scenes[i];
      if (span) lines.push(...sceneLines(story.scenes[i], i, span.start));
    }
    return { index: c.index, title: c.title, start: c.start, lines };
  });
}

/** the line being said at t: the last one started at or before it */
export function lineAt(chapters: readonly StoryChapter[], t: number): StoryLine | null {
  let found: StoryLine | null = null;
  for (const c of chapters) for (const l of c.lines) if (l.t <= t + 1e-6) found = l;
  return found;
}

/* ------------------------------------------------------------------ the chain */

/** "Caesar's story" */
export function storyName(name: string): string {
  return `${name}’s story`;
}

/**
 * the next story after this ruler's whose story can play, in the order the stories are told
 * (storyOrder: by the end of each reign), the same list the rulers' sheet starts the chain from
 */
export function nextStory(roster: readonly Ruler[], id: string, has: (id: string) => boolean): Ruler | null {
  const line = storyOrder(roster);
  const i = line.findIndex((r) => r.id === id);
  if (i < 0) return null;
  return line.slice(i + 1).find((r) => has(r.id)) ?? null;
}

const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const count = (n: number) => COUNT[n] ?? String(n);

function list(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

// 'emperor in the east' to 'emperors in the east'
function plural(role: string): string {
  const [head, ...rest] = role.split(' ');
  const many = /(s|x|ch|sh)$/.test(head) ? `${head}es` : /[^aeiou]y$/.test(head) ? `${head.slice(0, -1)}ies` : `${head}s`;
  return [many, ...rest].join(' ');
}

// years between two years, with no year 0
function yearsBetween(a: number, b: number): number {
  return b - a - (a < 0 && b > 0 ? 1 : 0);
}

function span(a: number, b: number): string {
  const era = (y: number) => (y < 0 ? 'BCE' : 'CE');
  if (a === b) return `${Math.abs(a)} ${era(a)}`;
  return era(a) === era(b) ? `${Math.abs(a)} to ${Math.abs(b)} ${era(b)}` : `${Math.abs(a)} ${era(a)} to ${Math.abs(b)} ${era(b)}`;
}

/**
 * the rulers between two featured ones, in a line for the chain's card: "Then Galba, Otho and
 * Vitellius, three emperors in one year." null when nobody came between
 */
export function chainNote(roster: readonly Ruler[], fromId: string, toId: string): string | null {
  const a = roster.findIndex((r) => r.id === fromId);
  const b = roster.findIndex((r) => r.id === toId);
  if (a < 0 || b < 0 || b - a < 2) return null;
  // only those with no story of their own: the chain plays in the order reigns ended (storyOrder),
  // so a featured ruler can stand between two stories in the roster and be the story after next
  // (Cleopatra, between Sulla and Caesar) or the one just played (Caesar, between her and Augustus)
  const between = roster.slice(a + 1, b).filter((r) => r.tier !== 'featured');
  if (!between.length) return null;
  const shown = between.length > 6 ? [...between.slice(0, 5).map((r) => r.name), `${count(between.length - 5)} more`] : between.map((r) => r.name);
  const from = Math.min(...between.map((r) => r.from));
  const to = Math.max(...between.map((r) => r.to));
  if (between.length === 1) {
    const r = between[0];
    return `Then ${r.name}, ${r.role}, ${span(r.from, r.to)}.`;
  }
  const roles = new Set(between.map((r) => r.role));
  const who = roles.size === 1 ? plural([...roles][0]) : 'rulers';
  const years = yearsBetween(from, to);
  const when = years <= 1 ? 'in one year' : `in ${count(years)} years`;
  return `Then ${list(shown)}, ${count(between.length)} ${who} ${when}.`;
}
