// what comes in from outside the app: the e parameter of the address and the state of a history
// entry. anyone can write a link, and an entry can be one an older build left, so everything here
// takes a value of any shape and gives back something the app can trust. no react, so it can be
// tested on its own (address.test.ts)

import { EVENTS, eventIndexById } from '../data/events';
import { MOVED } from '../data/events/moved';
import { TOURS } from '../data/tours';
import { ALL_REGION_IDS } from '../types';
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
  /** this entry opened something over the app (the rulers, a ruler's page, a story, a sheet) */
  over?: Over;
  /**
   * shared by an event's own entry and the ones made for what was opened over it, so a Back that
   * only closes something is told from one that leaves the event
   */
  base?: number;
}

/**
 * an entry that opened something over the app. a close by a button goes Back to the entry it came
 * from when that is known to be there (this page load made both, or they share a `base`), and
 * writes over this one otherwise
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
  /** what else was open (Layers.open) */
  open?: string[];
  /** how many entries up it is from the event's own (the trail keeps only the last few) */
  up?: number;
}

/**
 * what is open over the app: the rulers (ruler null for the list, an id for that ruler's page) and
 * a story playing over them, as the address says it, and the rest, which it never does
 */
export interface Layers {
  readonly rulers: { readonly ruler: string | null } | null;
  /** from: the ruler's page a chain of stories began on (null the list), where it closes to */
  readonly story: { readonly id: string; readonly chain: boolean; readonly bare: boolean; readonly from?: string | null } | null;
  /**
   * in the order it was opened: the sheets, the key and the time lens by name, a land's or a power's
   * page in the reading as 'land:<id>' or 'power:<id>'. kept in the entry's state alone, so a link
   * opens none of it
   */
  readonly open?: readonly string[];
}

export const NO_LAYERS: Layers = { rulers: null, story: null };

/** the sheets, and the key and the time lens, which stand on the map */
const SHEETS = ['menu', 'list', 'stops', 'paths', 'mistakes', 'glance', 'about', 'search', 'help', 'key', 'lens'] as const;
export type Sheet = (typeof SHEETS)[number];

/** a land's or a power's page in the reading, among what is open */
export const isPage = (what: string): boolean => what.startsWith('land:') || what.startsWith('power:');

/** what is open once one thing has been opened or closed. there is one page at a time: a land's takes the place of the one before it */
export function withOpen(open: readonly string[], what: string, on: boolean): readonly string[] {
  const at = open.findIndex((o) => o === what || (isPage(o) && isPage(what)));
  if (!on) return at < 0 ? open : open.filter((_, i) => i !== at);
  if (at < 0) return [...open, what];
  return open[at] === what ? open : open.map((o, i) => (i === at ? what : o));
}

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
  const { page, trail, chain, bare, open, up } = o as Record<string, unknown>;
  if (typeof page !== 'string' || !page || page.length > 32) return null;
  // the deepest a trail goes is the app, the list and a page under a story
  const steps = Array.isArray(trail) && trail.length <= 4 && trail.every((s) => typeof s === 'string' && s.length <= 100) ? (trail as string[]).slice() : [];
  const out: Over = { page, trail: steps };
  if (chain === true) out.chain = true;
  if (bare === true) out.bare = true;
  if (Array.isArray(open) && open.length > 0 && open.length <= SHEETS.length && open.every(canBeOpen) && new Set(open.map((x) => (isPage(x) ? 'page' : x))).size === open.length) out.open = open.slice();
  if (typeof up === 'number' && Number.isInteger(up) && up >= 0 && up < 100) out.up = up;
  return out;
}

// something this build can open again: a power's id is only shaped like one, the world comes later
function canBeOpen(what: unknown): what is string {
  if (typeof what !== 'string') return false;
  if (what.startsWith('land:')) return (ALL_REGION_IDS as readonly string[]).includes(what.slice(5));
  if (what.startsWith('power:')) return what.length > 6 && plainId(what.slice(6)) === what.slice(6);
  return (SHEETS as readonly string[]).includes(what);
}

/**
 * what the address and its entry have open over the app. ?r= with nothing, or with anything
 * that can't be an id, is the list (whatever someone meant, it was the rulers); an id is that
 * ruler's page; &play with an id plays the story over the page, or over the app when the entry
 * says it was opened from the reading
 */
export function layersOf(search: string, state: unknown): Layers {
  const p = new URLSearchParams(search);
  const o = entryOver(state);
  const rest = o?.open ? { open: o.open } : {};
  if (!p.has('r')) return o?.open ? { ...NO_LAYERS, ...rest } : NO_LAYERS;
  const id = resolveRulerId(p.get('r'));
  if (!id) return { rulers: { ruler: null }, story: null, ...rest };
  if (!p.has('play')) return { rulers: { ruler: id }, story: null, ...rest };
  const bare = !!o?.bare;
  return { rulers: bare ? null : { ruler: id }, story: { id, chain: !!o?.chain, bare }, ...rest };
}

/**
 * the layers in a word, to tell entries apart: '' nothing, 'r' the list, 'r:<id>' a page, 's:<id>' a
 * story ('b:' with nothing under it), after the rest of what is open, each with a bar after it:
 * 'land:syria|lens|r' is the rulers over the lens over Syria's page
 */
export function layerCode(l: Layers): string {
  return openCode(l) + (l.story ? `${l.story.bare ? 'b' : 's'}:${l.story.id}` : l.rulers ? (l.rulers.ruler ? `r:${l.rulers.ruler}` : 'r') : '');
}
const openCode = (l: Layers): string => (l.open ?? []).map((o) => `${o}|`).join('');
/** the rulers' part of a code */
const rulersIn = (code: string): string => code.slice(code.lastIndexOf('|') + 1);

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

/** a code as its entry shows it now: Back to it opens nothing again that has been closed since */
function asShown(code: string, to: Layers): string {
  const rulers = rulersIn(code);
  const open = code.slice(0, code.length - rulers.length).split('|');
  return openCode({ ...NO_LAYERS, open: open.filter((o) => to.open?.includes(o)) }) + rulers;
}

/** whether an entry with this code can stay under one for `to`: all it has open is open there too */
function canStayUnder(code: string, to: Layers): boolean {
  const mine = rulersIn(code);
  const theirs = rulersIn(layerCode(to));
  if (!openCode(to).startsWith(code.slice(0, code.length - mine.length))) return false;
  return mine === '' || mine === theirs || (mine === 'r' && /^[rs]:/.test(theirs)) || (mine.startsWith('r:') && theirs === `s:${mine.slice(2)}`);
}

/** one thing more than an entry with this code has open, on the way to `to`: what was opened next, and the rulers after the rest */
function nextOver(code: string, to: Layers): Layers {
  const n = code.split('|').length - 1;
  const all = to.open ?? [];
  if (n >= all.length) return to;
  const rulers = rulersIn(code) ? { rulers: to.rulers, story: to.story } : NO_LAYERS;
  return { ...rulers, open: all.slice(0, n + 1) };
}

/**
 * the history write that takes the entry from one set of layers to another. going deeper (the
 * list, then a page, then a story; a sheet, the lens, a land's page) is a new entry for each thing
 * opened, so a phone's Back closes them one at a time. going to a set there is already an entry for,
 * under this one, is Back to it. anything else (a page to the next, a story on to the next, the
 * paths in place of the menu, a close from a shared link) writes over the entry. something closed
 * from under the last thing opened (the lens, as a story takes the globe) comes out of this entry,
 * and out of the ones under it as they are landed on (asShown). asked again after each write and
 * each landing, until it says null. `entry` is the one the browser is on; force: write over it
 * whatever the rest says (an id the roster doesn't know, put right)
 */
export function planLayers(from: Layers, to: Layers, entry: EntryState, href: string, page: string, force = false): LayerStep | null {
  if (sameLayers(from, to)) return null;
  const over = entryOver(entry);
  // the entries under this one, the event's own first: only where they are known to be there
  const known = !!over && (over.page === page || entry.base != null);
  const trail = known ? over.trail : [];
  const write = (how: 'push' | 'replace', l: Layers): LayerStep => {
    const url = addressFor(href, l);
    const up = (known ? entryHeight(entry) : 0) + (how === 'push' ? 1 : 0);
    const o: Over = { page, trail: how === 'push' ? [...trail, layerCode(from)].slice(-4) : trail, up };
    if (l.story?.chain) o.chain = true;
    if (l.story?.bare) o.bare = true;
    if (l.open?.length) o.open = [...l.open];
    if (how === 'push') {
      const state: EntryState = { over: o };
      if (entry.away) state.away = entry.away;
      if (typeof entry.tour === 'string') state.tour = entry.tour;
      return { how, state, url };
    }
    if (layerCode(l)) return { how, state: { ...entry, over: o }, url };
    // nothing over the app: an entry of its own again, whatever else it carries
    const rest: EntryState = { ...entry };
    delete rest.over;
    return { how, state: Object.keys(rest).length ? rest : null, url };
  };
  if (force) return write('replace', to);
  const sameOpen = openCode(from) === openCode(to);
  if (sameOpen && layerDepth(to) > layerDepth(from)) return write('push', to);
  // every entry down to the event's own as it shows now, the one the browser is on last. of some
  // that show the same, the first is the one to be on
  const all = [...trail, layerCode(from)].map((c) => asShown(c, to));
  const on = all.length - 1;
  const first = (k: number) => {
    while (k > 0 && all[k - 1] === all[k]) k--;
    return k;
  };
  const there = first(all.lastIndexOf(layerCode(to)));
  if (there >= 0 && there < on) return { how: 'go', delta: there - on };
  if (there === on || sameOpen) return write('replace', to);
  // its place is over the last entry that can stay under it
  let k = on;
  while (k >= 0 && !canStayUnder(all[k], to)) k--;
  k = first(k);
  const next = nextOver(all[k] ?? '', to);
  if (k === on && all[on] === layerCode(from)) return write('push', next);
  return k + 1 < on ? { how: 'go', delta: k + 1 - on } : write('replace', next);
}

/**
 * how many entries, the one the browser is on the last of them, were made for what is open over an
 * event since its own or the rulers': a move to another event takes their place. none on an
 * event's own entry, nor on one that opened the rulers or a story, which Back returns to
 */
export function entriesOver(search: string, state: unknown): number {
  const over = entryOver(state);
  if (!over?.open) return 0;
  const mine = rulersIn(layerCode(layersOf(search, state)));
  let n = 0;
  while (n < over.trail.length && rulersIn(over.trail[over.trail.length - 1 - n]) === mine) n++;
  return n;
}

/** how many entries there are under this one, down to the event's own: less on the way Back, more on the way Forward */
export function entryHeight(state: unknown): number {
  const over = entryOver(state);
  return over?.up ?? over?.trail.length ?? 0;
}

/**
 * what is open once the browser has landed on an entry, from what was: what the entry says. but Back
 * opens nothing that has been closed since the entry was made, and the lens is over one event at a
 * time, so it doesn't come back with an entry of another
 */
export function openOn(entry: Layers, was: readonly string[], came: 'back' | 'forward' | 'elsewhere'): string[] {
  return (entry.open ?? []).filter((o) => was.includes(o) || came === 'forward' || (came === 'elsewhere' && o !== 'lens'));
}

/** an entry of the browser's history, as it stood */
export interface Entry {
  state: EntryState;
  href: string;
}

/**
 * an event's own entry can be left behind by the ones over it: a step, a scrub or a play-through
 * under a land's page or the lens moves the event in the last of them only, and so does leaving a
 * path or a look. what the entry landed on should say then, from the one that was left; null where
 * they agree
 */
export function mendEntry(landed: Entry, left: Entry): { state: EntryState; url: URL } | null {
  const says = (e: Entry) => JSON.stringify([new URL(e.href).searchParams.get('e'), e.state.away, e.state.tour]);
  if (says(landed) === says(left)) return null;
  const state: EntryState = { ...left.state };
  delete state.over;
  if (landed.state.over) state.over = landed.state.over;
  return { state, url: addressFor(left.href, layersOf(new URL(landed.href).search, landed.state)) };
}

/**
 * Back through the history, for a layer closed by a button (planLayers) or left by a move. the one
 * place the app steps through history itself; every write goes through writeEntry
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

// and its state, for an entry at the address of the one before (something opened over an event)
function holding(state: unknown): boolean {
  const has = window.history.state as unknown;
  return has === undefined || JSON.stringify(has) === JSON.stringify(state);
}

function attempt(how: How, state: unknown, url?: URL | string): boolean {
  try {
    if (how === 'push') window.history.pushState(state, '', url);
    else window.history.replaceState(state, '', url);
  } catch {
    return false;
  }
  if (!(url == null || showing(url)) || !holding(state)) return false;
  current = here();
  return true;
}

// the entry the browser is on, as it was last landed on or written, a write still kept included: a
// popstate says only where it has come to
let current: Entry | null = null;
const here = (): Entry => ({ state: entryOf(window.history.state), href: window.location.href });

/** Back or Forward has landed: the entry it left, as it stood. what was kept for that one goes with it */
export function leftEntry(): Entry | null {
  const left = current;
  if (kept) drop();
  current = here();
  return left;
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
  if (kept.how === 'replace') current = { state: entryOf(state), href: new URL(String(kept.url ?? ''), window.location.href).href };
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

/** a write is being kept: the entry the browser is on doesn't say yet what it should */
export const entryKept = (): boolean => kept !== null;

/** a write that is made now or not at all, for something that can be asked again (what is open). true if it landed */
export function tryEntry(how: How, state: unknown, url: URL | string): boolean {
  return !kept && attempt(how, state, url);
}
