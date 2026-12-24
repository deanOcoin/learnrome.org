// where the time lens stands on screen and how the map makes room for it, and the few words said
// about it that need nothing from the globe itself

import { lensState, stateInYear, type LensState } from '../lib/lens';
import { SHORT_MAP_H } from '../lib/lensBridge';
import { formatYear } from '../types';
import type { Insets } from './camera';
import type { LonLat } from './geo';

/** the time lens on screen, css px, the state of the map it shows, and where it grew from */
export interface LensAt extends LensState {
  x: number;
  y: number;
  r: number;
  fx: number;
  fy: number;
  /** the historian's pair it opened on: its line holds while the glass shows that pair's two states over its place */
  pair?: { event: string; index: number; year: number; at: LonLat };
  /** how far the map moves (px) while the lens is open, so the ground stays under a glass lifted over a phone's strip, or placed again in a window that changed */
  shift?: { x: number; y: number };
}

/** what the strip and the readout say about the glass */
export interface LensInfo {
  line: string;
  /** the line in fewer and fewer words, for a strip without the room for it */
  shorter: readonly string[];
  empty: string | null;
  rows: { id: string; year: string; title: string; here?: string }[];
  more: number;
  notes: string[];
}

/** what a lens asked for keeps while the camera brings its ground under the glass, or the window it was open in changes */
export interface LensKeep {
  state: LensState;
  radiusKm: number;
  pair: LensAt['pair'];
  /** a lens that was open as the window changed: the middle of its ground, and whether nothing differed there, as nothing may still */
  center?: LonLat;
  empty?: boolean;
}

// how long the lens takes to grow out of the entry's place
export const LENS_GROW_MS = 240;
// the room under the glass a phone's strip needs: its line, an entry or two and a note
export const LENS_STRIP_ROOM = 170;
// under the glass of a phone held upright: the gap, the strip's padding and three rows of its line, and
// the map's edge under them. the glass makes itself smaller for it: it left room for two rows on an
// iPhone in Safari, and most lines lost the half that says what changed. by a quarter at most, which
// only the smallest screens under their browser's bars come to (320 by 460)
// (a phone 320 px wide holds 47 letters in a row, and its longest sentence needs four)
export const lensRowsRoom = (w: number): number => (w < 345 ? 109 : 91);
export const LENS_ROWS_GIVE = 0.75;
// beside the glass of a phone on its side: the width its longest sentence needs to stand in four rows, all
// that Safari's bars leave an iPhone
export const LENS_WORDS_W = 260;
// the smallest glass (its radius), just wide enough for its year and its close button: a window with
// room for less has none, and closes an open one
export const LENS_MIN_R = 32;
// how long a window's new size holds still before the lens that was open in it is placed again
export const LENS_REST_MS = 250;
// how long after the glass opens the ground under it is not yet read right: the map glides under it,
// and is looked at twice a second
export const LENS_SETTLE_MS = 1200;
// the quickest the glass takes one year after another while its rim turns
export const LENS_YEAR_MS = 70;
// the years the rim runs through, the corpus's own: the epilogue's few entries after 476 are
// reached by a step past its end, and would have taken two fifths of the rim
export const LENS_SPAN: [number, number] = [-1000, 476];
// what the lens says where it has nothing to hold up: the map's first state, or an entry with no
// place of its own where nothing in the circle changed before it
export const NOTHING_EARLIER = 'Nothing earlier on this map';
export const NO_EARLIER_CHANGE = 'No earlier change here on this map';

/**
 * the state a lens opens on where nothing chose one, for the entry at i in `year`: the state before
 * the last change inside the circle up to the entry (`before`, the rim's ticks), else about a
 * century back (there is no year 0: a century before 50 CE is 51 BCE) but never before the map's
 * first year; an entry with no place of its own only on a real change. what to say where there is
 * nothing earlier to hold up
 */
export function fallbackState(i: number, year: number, before: readonly { index: number }[], placeless: boolean): LensState | string {
  if (before.length) return lensState(before[before.length - 1].index - 1);
  const s = placeless ? null : stateInYear(Math.max(LENS_SPAN[0], year > 0 && year - 100 <= 0 ? year - 101 : year - 100));
  if (s && s.index < i) return s;
  return s || i === 0 ? NOTHING_EARLIER : NO_EARLIER_CHANGE;
}

export const coarse = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

/**
 * what TimeLens is told beyond its view: the state the glass shows (so a hand turned back to where it
 * began restores that state), a short note in the readout ('No entry here in 100 CE' after a swap
 * with nothing to open) and the title Return would open
 */
export function lensMore(index: number, note: string | null, swapTitle: string | null): { index: number; note: string | null; swapTitle: string | null } {
  return { index, note, swapTitle };
}

/**
 * where the glass waits for the chrome to settle before it is placed, and the map moves to keep the
 * entry's place under a glass held off it: a sheet under the map at any width (a phone, a tablet
 * upright, a short window: the sheet drops to its peek as the lens opens), or a map narrower than
 * 600 px beside the reading. a wide map beside the reading has its glass placed at once, on its place
 */
export function mapFollows(sheet: boolean, freeW: number): boolean {
  return sheet || freeW < 600;
}

/**
 * a phone on its side, or a window as short: no height to stand a glass clear of what hangs over the
 * map (the year, the folded reading's card) or its whole strip clear of the glass, however wide it
 * is. the glass steps aside there and the map comes with it, and the strip is its line alone
 */
export const shortMap = (w: number, h: number): boolean => h < SHORT_MAP_H && w > h;

/** what a screen reader hears as the glass settles: its line, which names both years (the slider says the lens's); the year only where nothing differs */
export function lensWords(year: number, info: { line: string; empty: string | null }): string {
  return info.empty ? `${formatYear(year)}. ${info.empty}.` : info.line;
}

export type ScreenBox = { l: number; t: number; r: number; b: number };

/** where an element's words are, a box a line: only those that show, and stay */
export function wordRects(el: Element): DOMRect[] {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const out: DOMRect[] = [];
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const p = n.parentElement;
    // the screen reader's 'who ruled the Romans in this year' is clipped to a pixel, but its words
    // measure as long as they are: counted, they halved the glass on a small phone held sideways.
    // and the chip that says how long a step was is gone in a moment
    if (!n.textContent?.trim() || !p || p.closest('.sr-only, .year-passed-at')) continue;
    // nor a line that has given its place to a path's card (YearCaption, bare)
    if (getComputedStyle(p).visibility === 'hidden') continue;
    range.selectNodeContents(n);
    out.push(...range.getClientRects());
  }
  return out;
}

/**
 * the extent of an element's words, not its box: the year's caption keeps a fixed width once its
 * ruler line wraps, and a glass that kept clear of the empty part shrank to its floor beside it
 */
export function wordsBox(el: Element): { left: number; top: number; right: number; bottom: number; width: number; height: number } {
  const q = wordRects(el);
  if (!q.length) return el.getBoundingClientRect();
  const left = Math.min(...q.map((r) => r.left));
  const top = Math.min(...q.map((r) => r.top));
  const right = Math.max(...q.map((r) => r.right));
  const bottom = Math.max(...q.map((r) => r.bottom));
  return { left, top, right, bottom, width: right - left, height: bottom - top };
}

/**
 * the year's block over the top of a phone's map on its side, in the host's frame with the strip's
 * 8 px of air, where it hangs from the upper half of the free area and reaches into it; else null.
 * at 667x375 the whole block (the year, its era, its ruler) reaches past the free area's middle
 */
export function yearBlock(cap: { left: number; top: number; right: number; bottom: number; width: number; height: number } | null, host: { left: number; top: number }, free: ScreenBox): ScreenBox | null {
  if (!cap || cap.width <= 0 || cap.height <= 0) return null;
  if (cap.top - host.top >= (free.t + free.b) / 2 || cap.left - host.left >= free.r) return null;
  return { l: cap.left - host.left - 8, t: cap.top - host.top - 8, r: cap.right - host.left + 8, b: cap.bottom - host.top + 8 };
}

/**
 * a glass moved left of the folded reading's card, with the close button that stands up on the right
 * of its rim (TimeLens), and made smaller where `from`, the year's block at the other end, leaves
 * the two no more room; as it is where they do not meet. the card is as wide as its title, so an
 * entry stepped to can bring it over a glass that was clear of the last one's
 */
export function besideCard(g: { x: number; y: number; r: number }, card: ScreenBox, from: number): { x: number; r: number } {
  const near = (cx: number, cy: number) => Math.hypot(Math.min(card.r, Math.max(card.l, cx)) - cx, Math.min(card.b, Math.max(card.t, cy)) - cy);
  const up = (g.r + 38) * 0.7071;
  if (near(g.x, g.y) >= g.r + 4 && near(g.x + up, g.y - up) >= 8) return { x: g.x, r: g.r };
  const r = Math.min(g.r, Math.max(LENS_MIN_R, Math.floor((card.l - from - 35) / 1.7071)));
  return { x: Math.round(Math.max(from + r, Math.min(g.x, card.l - Math.max(r, r * 0.7071 + 35)))), r };
}

/** the middle of the free area insets leave on a w by h screen, as the camera keeps it (camera.ts free) */
function freeMiddle(i: Insets, w: number, h: number) {
  return { x: i.left + Math.max(80, w - i.left - i.right) / 2, y: i.top + Math.max(80, h - i.top - i.bottom) / 2 };
}

/**
 * how far the ground will still move on screen while the camera glides from the insets it has to
 * the ones it was given: the free area's middle is where the camera looks, so a change of insets
 * moves everything on screen by the same amount
 */
export function settleShift(now: Insets, to: Insets, w: number, h: number): { x: number; y: number } {
  const a = freeMiddle(now, w, h);
  const b = freeMiddle(to, w, h);
  return { x: b.x - a.x, y: b.y - a.y };
}

/**
 * the shift for an entry stepped to under an open lens: its place comes to the free area's middle,
 * which goes under the glass where the map is the lens's, and stays put on a map with room for both.
 * the shift the lens opened with held every later entry off by as much, at the edge of a phone's screen
 */
export function entryShift(glass: { x: number; y: number }, i: Insets, w: number, h: number, sheet: boolean): LensAt['shift'] {
  if (!shortMap(w, h) && !mapFollows(sheet, w - i.left - i.right)) return undefined;
  const m = freeMiddle(i, w, h);
  return { x: Math.round(glass.x - m.x), y: Math.round(glass.y - m.y) };
}

/** insets that move the ground on screen by (x, y) px and leave the free area as large: the camera looks at a point that far off the middle */
export function shiftedInsets(i: Insets, s: { x: number; y: number } | undefined): Insets {
  return s ? { top: i.top + s.y, right: i.right - s.x, bottom: i.bottom - s.y, left: i.left + s.x } : i;
}
