// what comes in from outside the app: the e parameter of the address and the state of a history
// entry. anyone can write a link, and an entry can be one an older build left, so everything here
// takes a value of any shape and gives back something the app can trust. no react, so it can be
// tested on its own (address.test.ts)

import { EVENTS, eventIndexById } from '../data/events';
import { MOVED } from '../data/events/moved';
import { TOURS } from '../data/tours';
import { snapToEvent } from './dateParser';

/**
 * the reader's place while they look at something else: the event they were reading, and how far
 * down its text they were. a move that isn't reading on (a link in the reading, the timeline,
 * search, a row of a region's history) is a look, and the place stays where it was through
 * whatever follows, more looks and steps from them alike: following a link and then pressing Next
 * a few times was exactly how a reader lost the thread. it ends when the reader goes back, says
 * they would rather carry on from where they are, comes to the place itself, or takes a path
 */
export interface Away {
  /** when the look began: tells one look from another made from the same place */
  mark?: number;
  id: string;
  top: number;
}

/** what the browser's history entry for an event can carry */
export interface EntryState {
  /** how far down its reading the reader was when they left this entry */
  top?: number;
  /** this entry is a look: the place it was made from, so Back, Forward and a reload keep it */
  away?: Away;
  /** the path that was running when this entry was made, on a stop of it or a look away from one */
  tour?: string;
  /** this entry opened something over the app (the rulers, a ruler's page, a story) */
  over?: Over;
}

/**
 * an entry that opened the rulers, a ruler's page or a story. a close by a button goes Back to
 * the entry it came from when this page load made both (Back into an entry an earlier load made
 * loads the whole page again), and writes over this one otherwise
 */
export interface Over {
  /** the page load that made it (PAGE) */
  page: string;
  /** what the entries under it showed (layerCode), the nearest last, down to the app's own */
  trail: string[];
  /** a story playing on into the next ruler's */
  chain?: boolean;
  /** a story opened from the reading, with nothing of the rulers under it */
  bare?: boolean;
}

/**
 * what is open over the app, as the address says it: the rulers (ruler null for the list, an id
 * for that ruler's page) and a story playing over them
 */
export interface Layers {
  readonly rulers: { readonly ruler: string | null } | null;
  /** from: the ruler's page a chain of stories began on (null the list), where it closes to */
  readonly story: { readonly id: string; readonly chain: boolean; readonly bare: boolean; readonly from?: string | null } | null;
}

export const NO_LAYERS: Layers = { rulers: null, story: null };

/** this page load, told apart from the one before a reload, which made entries Back can't simply return to */
export const PAGE = Math.random().toString(36).slice(2, 12) || 'page';

// the longest id the site has served is under 40 characters
const MAX_ID = 96;

const isDigit = (c: number) => c >= 48 && c <= 57;

// the id in lower case, or null if it is too long or holds anything but letters, digits and
// hyphens. the length is looked at first, so nothing below ever walks a long string
function plainId(id: string): string | null {
  if (id.length > MAX_ID) return null;
  for (let i = 0; i < id.length; i++) {
    const c = id.charCodeAt(i);
    // capitals pass and are folded: a typed link in capitals has always found its year
    if (!((c >= 97 && c <= 122) || (c >= 65 && c <= 90) || isDigit(c) || c === 45)) return null;
  }
  return id.toLowerCase();
}

/**
 * the year a lower-case id ends in ('cannae-216bce', 'tiberius-14ce'), negative for BCE, or null.
 * read backwards from the end, each character once: the pattern this replaced tried every start
 * and gave back every digit, which on a long run of digits took seconds
 */
export function trailingYear(id: string): number | null {
  const bce = id.endsWith('bce');
  if (!bce && !id.endsWith('ce')) return null;
  const end = id.length - (bce ? 3 : 2);
  let start = end;
  while (start > 0 && isDigit(id.charCodeAt(start - 1))) start--;
  if (start === end) return null;
  const n = Number(id.slice(start, end));
  return bce ? -n : n;
}

// an id from the address, or -1. an address that moved opens the entry that tells it now; any
// other unknown id that ends in a year (a typed link) opens the event nearest that year rather
// than somewhere unrelated. an id no real one resembles is nothing at all
export function resolveEventId(id: string | null): number {
  if (typeof id !== 'string' || !id) return -1;
  const plain = plainId(id);
  if (plain === null) return -1;
  const i = eventIndexById(Object.hasOwn(MOVED, id) ? MOVED[id] : id);
  if (i >= 0) return i;
  const year = trailingYear(plain);
  return year === null ? -1 : snapToEvent(EVENTS, year).index;
}

/** a history entry's state as the app reads it: anything that isn't an object carries nothing */
export function entryOf(state: unknown): EntryState {
  return state && typeof state === 'object' ? (state as EntryState) : {};
}

// the path a history entry was made on, if it names one that still exists
export function entryTour(state: unknown): string | null {
  const t = entryOf(state).tour;
  return typeof t === 'string' && TOURS.some((x) => x.id === t) ? t : null;
}

// the place a history entry is a look away from, if it is one. never the open event itself, and
// never an event that isn't in the corpus (an entry left by an older build)
export function entryAway(state: unknown, open: string): Away | null {
  const a = entryOf(state).away;
  if (!a || typeof a.id !== 'string' || a.id === open || eventIndexById(a.id) < 0) return null;
  return { id: a.id, top: typeof a.top === 'number' && a.top > 0 ? a.top : 0, mark: typeof a.mark === 'number' ? a.mark : undefined };
}

/** how far down its reading a history entry was left, or 0 */
export function entryTop(state: unknown): number {
  const top = entryOf(state).top;
  return typeof top === 'number' && top > 0 ? top : 0;
}

/* ------------------------------------------------------------------ the rulers in the address */

// a ruler's id is kebab-case, as the roster writes them (and /rulers/<id>/ will): no hyphen at
// either end or two together. read after plainId, so it never meets more than 96 characters
const RULER_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** a ruler's id from the address, in lower case, or null if it can't be one. whether the roster knows it is asked later, once the roster is in */
export function resolveRulerId(id: unknown): string | null {
  if (typeof id !== 'string' || !id) return null;
  const plain = plainId(id);
  return plain !== null && RULER_ID.test(plain) ? plain : null;
}

/**
 * the address opens the rulers in a way the app takes at its word: ?r= alone (the list) or ?r=
 * with an id shaped like one. such a link is someone's choice of where to start, as ?e= is, so a
 * first visit's opening stays away
 */
export function rulersAddressed(search: string): boolean {
  const p = new URLSearchParams(search);
  if (!p.has('r')) return false;
  const r = p.get('r') ?? '';
  return r === '' || resolveRulerId(r) !== null;
}

/** an entry's `over`, if it is one: only its own fields, each of the right kind */
export function entryOver(state: unknown): Over | null {
  const o = entryOf(state).over as unknown;
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const { page, trail, chain, bare } = o as Record<string, unknown>;
  if (typeof page !== 'string' || !page || page.length > 32) return null;
  // the deepest a trail goes is the app, the list and a page under a story
  const steps = Array.isArray(trail) && trail.length <= 4 && trail.every((s) => typeof s === 'string' && s.length <= 100) ? (trail as string[]).slice() : [];
  const out: Over = { page, trail: steps };
  if (chain === true) out.chain = true;
  if (bare === true) out.bare = true;
  return out;
}

/**
 * what the address and its entry have open over the app. ?r= with nothing, or with anything
 * that can't be an id, is the list (whatever someone meant, it was the rulers); an id is that
 * ruler's page; &play with an id plays the story over the page, or over the app when the entry
 * says it was opened from the reading
 */
export function layersOf(search: string, state: unknown): Layers {
  const p = new URLSearchParams(search);
  if (!p.has('r')) return NO_LAYERS;
  const id = resolveRulerId(p.get('r'));
  if (!id) return { rulers: { ruler: null }, story: null };
  if (!p.has('play')) return { rulers: { ruler: id }, story: null };
  const o = entryOver(state);
  const bare = !!o?.bare;
  return { rulers: bare ? null : { ruler: id }, story: { id, chain: !!o?.chain, bare } };
}

/** the layers in a word, to tell entries apart: '' nothing, 'r' the list, 'r:<id>' a page, 's:<id>' a story ('b:' with nothing under it) */
export function layerCode(l: Layers): string {
  if (l.story) return `${l.story.bare ? 'b' : 's'}:${l.story.id}`;
  if (l.rulers) return l.rulers.ruler ? `r:${l.rulers.ruler}` : 'r';
  return '';
}

/** how deep the layers go: nothing, the list, a page, a story */
export function layerDepth(l: Layers): number {
  return l.story ? 3 : l.rulers ? (l.rulers.ruler ? 2 : 1) : 0;
}

export function sameLayers(a: Layers, b: Layers): boolean {
  return layerCode(a) === layerCode(b) && !!a.story?.chain === !!b.story?.chain;
}

/** the address with these layers in it: r and play after everything else, or neither */
export function addressFor(href: string, l: Layers): URL {
  const url = new URL(href);
  url.searchParams.delete('r');
  url.searchParams.delete('play');
  const r = l.story ? l.story.id : l.rulers ? (l.rulers.ruler ?? '') : null;
  if (r !== null) url.searchParams.set('r', r);
  // a bare word, as the address is written: ?r=trajan&play
  url.search = url.searchParams.toString() + (l.story ? '&play' : '');
  return url;
}

/** what a change of layers writes to the history */
export type LayerStep =
  | { how: 'push' | 'replace'; state: EntryState | null; url: URL }
  /** Back through entries this page load made, as far as the one that showed the layers asked for */
  | { how: 'go'; delta: number };

/**
 * the history write that takes the address from one set of layers to another. going deeper (the
 * list, then a page, then a story) is a new entry, so a phone's Back steps out one layer at a
 * time. going to one this page load already has an entry for, under this one, is Back to it.
 * anything else (a page to the next, a story on to the next, a close from a shared link or after a
 * reload) writes over the entry. `entry` is the one the browser is on; force: write over it
 * whatever the rest says (an id the roster doesn't know, put right)
 */
export function planLayers(from: Layers, to: Layers, entry: EntryState, href: string, page: string, force = false): LayerStep | null {
  if (sameLayers(from, to)) return null;
  const over = entryOver(entry);
  const ours = over?.page === page;
  const url = addressFor(href, to);
  const keep: EntryState = {};
  if (entry.away) keep.away = entry.away;
  if (typeof entry.tour === 'string') keep.tour = entry.tour;
  const marks = (base: Over | null): Over => {
    const o: Over = { page, trail: base ? base.trail : [] };
    if (to.story?.chain) o.chain = true;
    if (to.story?.bare) o.bare = true;
    return o;
  };
  if (!force && layerDepth(to) > layerDepth(from)) {
    // the trail goes back only through entries of this page load: the one the browser is on is
    // always one (a reload makes it this load's), the ones under it only if it was ours already
    const trail = [...(ours ? over.trail : []), layerCode(from)].slice(-4);
    return { how: 'push', state: { ...keep, over: { ...marks(null), trail } }, url };
  }
  if (!force && ours) {
    const at = over.trail.lastIndexOf(layerCode(to));
    if (at >= 0) return { how: 'go', delta: at - over.trail.length };
  }
  if (!to.rulers && !to.story) {
    // nothing over the app: an entry of its own again, whatever else it carries
    const rest: EntryState = { ...entry };
    delete rest.over;
    return { how: 'replace', state: Object.keys(rest).length ? rest : null, url };
  }
  return { how: 'replace', state: { ...entry, over: marks(ours ? over : null) }, url };
}

/**
 * Back through the history, for a layer closed by a button (planLayers). the one place the app
 * steps through history itself; every write goes through writeEntry
 */
export function stepBack(delta: number) {
  window.history.go(delta);
}

type How = 'push' | 'replace';

// the latest write the browser refused or ignored, tried again until it lands
let kept: { how: How; state: unknown; url?: URL | string } | null = null;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let retries = 0;
// safari's window and chrome's are both ten seconds, so fifteen goes a second apart outlast either
const RETRY_MS = 1000;
const MAX_RETRIES = 15;

// true if the address is now the one asked for. chrome ignores a write past its limit without a
// word, and the address not moving is the only way to tell
function showing(url: URL | string): boolean {
  try {
    const here = window.location.href;
    return here === new URL(String(url), here).href;
  } catch {
    return true;
  }
}

function attempt(how: How, state: unknown, url?: URL | string): boolean {
  try {
    if (how === 'push') window.history.pushState(state, '', url);
    else window.history.replaceState(state, '', url);
  } catch {
    return false;
  }
  return url == null || showing(url);
}

function drop() {
  kept = null;
  clearTimeout(retryTimer);
  retryTimer = undefined;
  window.removeEventListener?.('popstate', drop);
}

function retry() {
  retryTimer = undefined;
  if (!kept) return;
  if (attempt(kept.how, kept.state, kept.url)) return drop();
  if (++retries >= MAX_RETRIES) return drop();
  retryTimer = setTimeout(retry, RETRY_MS);
}

function keep(how: How, state: unknown, url?: URL | string) {
  // a lost push is a lost entry, so the retry makes one, whatever came after it
  kept = { how: how === 'push' || kept?.how === 'push' ? 'push' : 'replace', state, url: url ?? kept?.url };
  retries = 0;
  // Back or Forward lands on an entry that already says where it is
  window.addEventListener?.('popstate', drop);
  if (retryTimer === undefined) retryTimer = setTimeout(retry, RETRY_MS);
}

/**
 * every write to the browser's history goes through here. safari's engine allows 100 of them in
 * 10 seconds and throws on the next; chrome ignores the ones past 200 without a word (a held
 * arrow key or a long drag along the timeline gets to either). a write that doesn't land is kept,
 * the latest one only, and tried again about once a second until it does, so the address, a
 * reload and a copied link catch up with the screen once the browser lets them. a later write to
 * a new address that lands, or Back or Forward, ends that. a write with no address only changes
 * the entry's state, so while one is kept it becomes the kept state rather than ending it.
 * true if it landed
 */
export function writeEntry(how: How, state: unknown, url?: URL | string): boolean {
  const ok = attempt(how, state, url);
  if (url == null ? ok && !kept : ok) {
    if (kept) drop();
    return ok;
  }
  keep(how, state, url);
  return ok;
}
