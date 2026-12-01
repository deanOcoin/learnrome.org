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
}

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
