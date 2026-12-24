// the strip under the time lens: what differs between the glass's year and the year on screen, the
// entries in between, and what the map cannot say, placed where nothing over the globe is covered

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { glassShowsAt, hintNow, hintWords, onHint, type LensView } from './TimeLens';
import { shortMap } from './lensPlace';

export interface LensRow {
  id: string;
  year: string;
  title: string;
  /** what the entry changed inside the circle, where its title does not say (lens.ts changedHere) */
  here?: string;
}

/** a phrase as the start of a line: 'four regions under Rome' reads 'Four regions under Rome' */
export const asLine = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface StripProps {
  view: LensView;
  bounds: { w: number; h: number };
  /** the map's free area, as insets: clear of the bars, the reading, the timeline and the sheet */
  room: { top: number; right: number; bottom: number; left: number };
  line: string;
  /** the line in fewer and fewer words: on a phone the first that fits whole is the one shown */
  shorter: readonly string[];
  rows: LensRow[];
  more: number;
  notes: string[];
  onOpen: (id: string) => void;
}

const GAP_PX = 14;
// the narrowest the strip goes to stand beside the lens as it is, and narrower still with its
// rows' years over their titles, rather than lie over the glass
const MIN_W = 240;
const NARROW_W = 160;
// the narrowest a phone's map gives the line alone beside the glass
const LINE_W = 116;

// the line's own leading inside the glass and in a box (lens.css: 12.5px at 1.35 and 1.4), and the box's padding
const INSIDE_LH = 16.875;
const LINE_LH = 17.5;
const LINE_PAD = 16;
// a hand on the rim's band turns time: the line inside keeps above it
const RIM_BAND = 22;

/**
 * where the strip stands: a box on the map, the line alone beside the glass or over or under it,
 * or the line inside the glass under its readout. say: which of the line's wordings, the fullest
 * first. lines: as many as the place has room for, where not even the shortest fits. bare: without the
 * hint, where no wording fits beside it. anchor: the edge that holds while its words change (the top
 * under the glass, the foot over it). beside: the side of the glass a phone on its side has it on
 */
type StripAt = { left: number; top: number; w: number; form: 'full' | 'narrow' | 'line' | 'inside' | 'unseen'; say?: number; lines?: number; bare?: boolean; anchor?: 'top' | 'foot'; beside?: 'left' | 'right' };

type Box = { left: number; top: number; w: number; h: number };

/** a box and a circle overlap (css px), with a little air */
export function boxOverGlass(b: Box, c: { x: number; y: number; r: number }, air = 6): boolean {
  const nx = Math.min(b.left + b.w, Math.max(b.left, c.x));
  const ny = Math.min(b.top + b.h, Math.max(b.top, c.y));
  return Math.hypot(nx - c.x, ny - c.y) < c.r + air;
}

/**
 * the strip under a glass that moved: its first place, centered under the glass (`gap` px below),
 * where that is whole inside the map's edges and clear of what floats over it. null: anything
 * else, which is placed the long way
 */
export function underGlass(view: LensView, gap: number, w: number, h: number, edge: { l: number; r: number; b: number }, blocks: readonly Box[]): { left: number; top: number } | null {
  const s = { left: view.x - w / 2, top: view.y + view.r + gap, w, h };
  return s.left >= edge.l && s.left + w <= edge.r && s.top + h <= edge.b && !blocks.some((b) => boxesMeet(s, b)) ? { left: s.left, top: s.top } : null;
}

const boxesMeet = (a: Box, b: Box) => a.left < b.left + b.w && b.left < a.left + a.w && a.top < b.top + b.h && b.top < a.top + a.h;

/** the stretches of [lo, hi] that none of the cuts covers, in order */
export function freeRuns(lo: number, hi: number, cuts: readonly (readonly [number, number])[]): [number, number][] {
  const out: [number, number][] = [];
  let x = lo;
  for (const [a, b] of [...cuts].sort((p, q) => p[0] - q[0])) {
    if (a > x) out.push([x, Math.min(hi, a)]);
    x = Math.max(x, b);
    if (x >= hi) break;
  }
  if (x < hi) out.push([x, hi]);
  return out.filter(([a, b]) => b > a);
}

/** where in the runs a stretch `len` long stands nearest `near` (its start); null where no run is long enough */
export function nearestIn(runs: readonly [number, number][], len: number, near: number): number | null {
  let best: number | null = null;
  for (const [a, b] of runs) {
    if (b - a < len) continue;
    const x = Math.min(b - len, Math.max(a, near));
    if (best == null || Math.abs(x - near) < Math.abs(best - near)) best = x;
  }
  return best;
}

/**
 * the line inside the glass under a readout whose foot is `foot` px below the glass's top: as many
 * lines as fit above the rim's band, as wide as the circle's chord at the line farthest from its
 * centre, less some air. null where not one line fits
 */
export function insideLine(view: LensView, foot: number): { left: number; top: number; w: number; lines: number } | null {
  const top = view.y - view.r + foot + 2;
  // never so many that the words cover the ground the glass is for, or narrow to a few words a line
  const lines = Math.min(4, Math.floor((view.y + view.r - RIM_BAND - top) / INSIDE_LH));
  if (lines < 1) return null;
  const far = Math.max(Math.abs(top - view.y), Math.abs(top + lines * INSIDE_LH - view.y));
  const w = Math.round(Math.min(260, 2 * (Math.sqrt(Math.max(0, view.r * view.r - far * far)) - 12)));
  return w > 0 ? { left: view.x - w / 2, top, w, lines } : null;
}

// what floats over the globe that the strip must never cover, measured where it stands: the top bar,
// the year's block, the path's bar and what takes its row (the offer, the way back, the stops), the
// folded reading, the opening's card, the globe's buttons and the key
const CHROME = '.topbar, .stage-caption, .path-bar, .reader-plane, .opening';
// on a wide map. a narrow one is the lens's: these step aside for it (lens.css, data-lens-open), but
// a moment after the strip first asks what stands in its way, and it gave its words up for them
const ASIDE = '.ctl-col, .ctl-back-label, [data-key-folded]';

/** under the lens: what differs, in a sentence; the entries in between, each opening its reading; and what the map cannot say */
export function LensStrip({ view, bounds, room, line, shorter, rows, more, notes, onOpen }: StripProps) {
  const ref = useRef<HTMLDivElement>(null);
  const says = [line, ...shorter];
  const W = Math.min(340, bounds.w - room.left - room.right - 16);
  const [pos, setPos] = useState<StripAt | null>(null);
  // where it stood for this glass: it keeps that place while the rim turns, as long as its words fit there
  const kept = useRef<{ key: string; at: StripAt; h: number } | null>(null);
  // the newcomer's hint, the lens's to give and take away
  const hint = useSyncExternalStore(onHint, hintNow, hintNow);
  const said = hint ? hintWords(hint.touch, hint.swap) : null;
  // it arrives with the glass's year, as the dissolve ends: asked once the lens has said when (its
  // layout effect runs before this one), not while rendering
  const [shown, setShown] = useState(false);
  useLayoutEffect(() => {
    const wait = glassShowsAt - performance.now();
    if (wait <= 0) return setShown(true);
    const t = window.setTimeout(() => setShown(true), wait);
    return () => window.clearTimeout(t);
  }, []);
  // the readout over the line inside the glass: its height changes as a word comes or goes, and the
  // line is placed again under it
  const [readoutH, setReadoutH] = useState(0);
  useEffect(() => {
    const ro = ref.current?.parentElement?.querySelector<HTMLElement>('.time-lens-readout');
    if (!ro || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(() => setReadoutH(ro.offsetHeight));
    obs.observe(ro);
    return () => obs.disconnect();
  }, []);
  // the place under the glass it was last given, with what it was found clear of: while only the
  // glass moves, the strip moves with it on these and the page is not measured again
  const free = useRef<{ key: string; w: number; h: number; edge: { l: number; r: number; b: number }; blocks: Box[] } | null>(null);
  const rowsKey = rows.map((r) => `${r.id}:${r.here ?? ''}`).join('|');
  const hintKey = said ? `${said.turn}|${said.press}|${said.to}` : '';
  const saysKey = says.join('|');
  // the strip's heights as they are measured, kept while its words are the same: a glass moved by a
  // hand asks for them again at every step
  const heights = useRef({ key: '', px: new Map<string, number>() });
  // clear of everything over the globe, measured where it stands (the top bar, the year, the path's
  // bar, the folded reading, the globe's buttons, the key) and of the glass. on a wide map: under the
  // glass where it fits, else over it, else beside it on the side away from the reading (then the
  // other), as it is, then narrower; else low above the timeline, else at the map's head; else where
  // it reaches least into the glass. on a phone held upright: under the glass at the map's width (over
  // it where the glass stands low), in as many words as the room holds, so it keeps one place while the
  // rim turns. on a phone on its side: the line alone beside the glass; else inside it under the readout;
  // else alone in a box over or under the glass; and the same with fewer words. never below the timeline's
  // top, never hidden but where no line fits anywhere: its words are the lens's explanation, to the
  // eye and to a screen reader
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const viewKey = `${view.x},${view.y},${view.r},${bounds.w},${bounds.h},${room.top},${room.right},${room.bottom},${room.left}`;
    const wordsKey = [bounds.w, bounds.h, room.top, room.right, room.bottom, room.left, W, saysKey, rowsKey, notes.join('|'), readoutH, hintKey].join('~');
    const f = free.current;
    const at = f?.key === wordsKey && kept.current?.key !== viewKey ? underGlass(view, GAP_PX, f.w, f.h, f.edge, f.blocks) : null;
    if (f && at) {
      const p: StripAt = { ...at, w: f.w, form: 'full', anchor: 'top' };
      kept.current = { key: viewKey, at: p, h: f.h };
      return setPos(p);
    }
    free.current = null;
    const o = (el.offsetParent as HTMLElement | null)?.getBoundingClientRect() ?? { left: 0, top: 0 };
    const lineEl = el.querySelector<HTMLElement>('.time-lens-line');
    // the line's own text node, its words changed to measure and put back before React looks again
    const text = lineEl?.firstChild ?? null;
    const was = { cls: el.className, shown: el.classList.contains('time-lens-strip-in'), w: el.style.width, lineCls: lineEl?.className ?? '', clamp: lineEl?.style.webkitLineClamp ?? '', text: text?.nodeValue ?? '' };
    const hk = [saysKey, rowsKey, notes.join('|'), hintKey].join('~');
    if (heights.current.key !== hk) heights.current = { key: hk, px: new Map() };
    const px = heights.current.px;
    /** the strip's height at a width, in a form, in one of the line's wordings, cut to so many lines, with or without the hint */
    const tall = (w: number, form: StripAt['form'], say = 0, bare?: boolean, lines?: number) => {
      const key = `${w}|${form}|${say}|${bare ? 1 : 0}|${lines ?? 0}`;
      const known = px.get(key);
      if (known != null) return known;
      // (and as much in sight as it was: with no transition, words left out of it for a moment came back in a fade)
      el.className = `time-lens-strip time-lens-measured time-lens-strip-${form}${bare ? ' time-lens-strip-bare' : ''}${was.shown ? ' time-lens-strip-in' : ''}`;
      el.style.width = `${w}px`;
      if (lineEl) {
        lineEl.className = `time-lens-line${lines ? ' time-lens-line-cut' : ''}`;
        lineEl.style.webkitLineClamp = lines ? String(lines) : '';
      }
      if (text) text.nodeValue = says[say];
      const h = el.offsetHeight;
      px.set(key, h);
      return h;
    };
    // (a reading that has stepped aside for the lens is out of sight a moment before it is hidden: AppShell)
    const seen = (n: Element) => {
      const cs = getComputedStyle(n);
      return cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0' && !n.closest('[data-aside]');
    };
    /** an element's box in the strip's frame, with air round it; null where it is not there or not seen */
    const boxOf = (n: Element | null | undefined, air: number): Box | null => {
      if (!n || !seen(n)) return null;
      const b = n.getBoundingClientRect();
      if (b.width < 1 || b.height < 1) return null;
      return { left: b.left - o.left - air, top: b.top - o.top - air, w: b.width + 2 * air, h: b.height + 2 * air };
    };
    const blocks: Box[] = [];
    for (const n of document.querySelectorAll(bounds.w - room.left - room.right < 600 ? CHROME : `${CHROME}, ${ASIDE}`)) {
      const b = boxOf(n, 8);
      if (b) blocks.push(b);
    }
    const keyOpen = boxOf(document.querySelector('[aria-label="Hide the key"]')?.closest('.plate-in'), 8);
    if (keyOpen) blocks.push(keyOpen);
    const still = [...blocks];
    // the close button's mark and the dark round under it; the rest of its reach is air, and it stands over the strip
    const xb = el.parentElement?.querySelector('.time-lens-close')?.getBoundingClientRect();
    if (xb && xb.width > 0) blocks.push({ left: xb.left - o.left + xb.width / 2 - 16, top: xb.top - o.top + xb.height / 2 - 16, w: 32, h: 32 });
    // the map's edges: inside the notch, clear of the reading, under the top bar, above the timeline
    const topbar = document.querySelector('.topbar');
    const inset = (side: 'paddingLeft' | 'paddingRight') => (topbar ? parseFloat(getComputedStyle(topbar)[side]) || 0 : 0);
    const L = inset('paddingLeft') + 8;
    const R = bounds.w - Math.max(room.right, inset('paddingRight')) - 8;
    const T = room.top + 8;
    const dock = boxOf(document.querySelector('.dock-frame'), 0);
    const short = shortMap(bounds.w, bounds.h);
    // (on a phone on its side down to the timeline itself: it needs the height of the fade over it)
    const B = short && dock ? dock.top - 8 : Math.min(bounds.h - room.bottom - 8, dock ? dock.top - 8 : Infinity);
    // (a phone on its side with its reading folded is as wide as a desktop's map, and the whole box
    // lay over the glass)
    const wide = R - L >= 600 && !short;
    // (and a map left narrow beside an open reading, as at 1024x768, is as tall as an upright phone's)
    const upright = !wide && !short;
    const Wd = Math.max(0, Math.min(340, R - L));
    const clear = (s: Box) => s.top >= T - 0.5 && s.top + s.h <= B + 0.5 && s.left >= L - 0.5 && s.left + s.w <= R + 0.5 && !blocks.some((b) => boxesMeet(s, b));
    /** where a box w wide and h tall stands at this top, clear of the chrome and (unless told not to) the glass, as near as it can to `near` (its left) */
    const fitX = (top: number, h: number, w: number, near: number, glass = true): number | null => {
      if (top < T - 0.5 || top + h > B + 0.5) return null;
      const cuts: [number, number][] = blocks.filter((b) => b.top < top + h && top < b.top + b.h).map((b) => [b.left, b.left + b.w]);
      if (glass) {
        const dy = view.y < top ? top - view.y : view.y > top + h ? view.y - (top + h) : 0;
        const rr = view.r + GAP_PX - 1;
        if (dy < rr) {
          const half = Math.sqrt(rr * rr - dy * dy);
          cuts.push([view.x - half, view.x + half]);
        }
      }
      return nearestIn(freeRuns(L, R, cuts), w, near);
    };
    /** where a box at this left stands, clear of the chrome and the glass, its top as near as it can to `near` */
    const fitY = (left: number, w: number, h: number, near: number): number | null => {
      const cuts: [number, number][] = blocks.filter((b) => b.left < left + w && left < b.left + b.w).map((b) => [b.top, b.top + b.h]);
      const dx = view.x < left ? left - view.x : view.x > left + w ? view.x - (left + w) : 0;
      const rr = view.r + GAP_PX - 1;
      if (dx < rr) {
        const half = Math.sqrt(rr * rr - dx * dx);
        cuts.push([view.y - half, view.y + half]);
      }
      return nearestIn(freeRuns(T, B, cuts), h, near);
    };

    const place = (): StripAt => {
      // the place it had for this glass, while its words still fit there
      const k = kept.current;
      if (k && k.key === viewKey && !k.at.lines && !upright && k.at.form !== 'inside' && k.at.form !== 'unseen') {
        for (let say = 0; say < (wide ? 1 : says.length); say++) {
          const h = tall(k.at.w, k.at.form, say, k.at.bare);
          const top = k.at.anchor === 'foot' ? k.at.top + k.h - h : k.at.top;
          const s = { left: k.at.left, top, w: k.at.w, h };
          if (clear(s) && !boxOverGlass(s, view)) return { ...k.at, top, say };
        }
      }
      if (wide) {
        const h = tall(Wd, 'full');
        const cx = view.x - Wd / 2;
        const under = view.y + view.r + GAP_PX;
        let x = fitX(under, h, Wd, cx);
        if (x != null) return { left: x, top: under, w: Wd, form: 'full', anchor: 'top' };
        const over = view.y - view.r - GAP_PX - h;
        x = fitX(over, h, Wd, cx);
        if (x != null) return { left: x, top: over, w: Wd, form: 'full', anchor: 'foot' };
        // beside the glass, the side away from the reading first
        const sides: ('left' | 'right')[] = room.right >= room.left ? ['left', 'right'] : ['right', 'left'];
        for (const narrow of [false, true]) {
          for (const side of sides) {
            const space = side === 'left' ? view.x - view.r - GAP_PX - L : R - (view.x + view.r + GAP_PX);
            if (narrow ? space < NARROW_W || space >= MIN_W : space < MIN_W) continue;
            const w = Math.min(Wd, space);
            const form = w < MIN_W ? 'narrow' : 'full';
            const hh = tall(w, form);
            const left = side === 'left' ? view.x - view.r - GAP_PX - w : view.x + view.r + GAP_PX;
            const top = fitY(left, w, hh, view.y - hh / 2);
            if (top != null) return { left, top, w, form, anchor: 'top' };
          }
        }
        // low above the timeline, then at the head of the map, the side away from the reading first
        const near = sides[0] === 'left' ? L : R - Wd;
        for (const [w, form] of [[Wd, 'full'], [MIN_W, 'full'], [NARROW_W, 'narrow']] as const) {
          if (w > Wd) continue;
          const hh = tall(w, form);
          for (const top of [B - hh, T]) {
            const x2 = fitX(top, hh, w, near);
            if (x2 != null) return { left: x2, top, w, form, anchor: top === T ? 'top' : 'foot' };
          }
        }
        // nothing on this map keeps clear of a glass this big (the globe should open it smaller):
        // clear of the chrome, where it reaches least into the glass
        const into = (b: Box) => Math.hypot(Math.min(b.left + b.w, Math.max(b.left, view.x)) - view.x, Math.min(b.top + b.h, Math.max(b.top, view.y)) - view.y);
        let best: (StripAt & { d: number }) | null = null;
        for (const top of [under, over, B - h, T, view.y - h / 2]) {
          for (const nx of [cx, L, R - Wd]) {
            const x3 = fitX(top, h, Wd, nx, false);
            if (x3 == null) continue;
            const d = into({ left: x3, top, w: Wd, h });
            if (!best || d > best.d) best = { left: x3, top, w: Wd, form: 'full', d, anchor: 'top' };
          }
        }
        if (best) return best;
        return { left: L, top: B - h, w: Wd, form: 'full', anchor: 'foot' };
      }

      const ro = el.parentElement?.querySelector<HTMLElement>('.time-lens-readout');
      const foot = ro ? ro.offsetTop + ro.offsetHeight : Math.round(view.r * 0.5);
      const last = says.length - 1;
      /** the line alone in a box at this top, in the most words its room holds: the whole strip where it fits, else the line and the hint, else without the hint, else its shortest wording cut */
      const boxed = (left: number, top: number, w: number, room0: number, full: boolean, anchor: 'top' | 'foot'): StripAt | null => {
        const at = (form: StripAt['form'], h: number, say = 0, bare?: boolean, lines?: number): StripAt => ({ left, top: anchor === 'foot' ? top + room0 - h : top, w, form, say, lines, bare, anchor });
        if (full) {
          const h = tall(w, 'full');
          if (h <= room0) return at('full', h);
        }
        for (const bare of said ? [false, true] : [false]) {
          for (let say = 0; say <= last; say++) {
            const h = tall(w, 'line', say, bare);
            if (h <= room0) return at('line', h, say, bare);
          }
        }
        for (let n = 4; n >= 1; n--) {
          const h = tall(w, 'line', last, true, n);
          if (h <= room0) return at('line', h, last, true, n);
        }
        return null;
      };
      if (upright) {
        // a phone held upright: under the glass across the map's width, over it where the glass
        // stands low, chosen by where the glass is and never by how long its words are
        const w = R - L;
        const under = B - (view.y + view.r + GAP_PX);
        const over = view.y - view.r - GAP_PX - T;
        const below = under >= LINE_PAD + 2 * LINE_LH || under >= over;
        const s = below ? boxed(L, view.y + view.r + GAP_PX, w, under, true, 'top') : boxed(L, T, w, over, true, 'foot');
        if (s && clear({ left: s.left, top: s.top, w: s.w, h: tall(s.w, s.form, s.say, s.bare, s.lines) })) return s;
      }
      // a phone on its side: the line alone beside the glass, level with it where nothing is in the way.
      // a side is taken from the glass, then from past what stands there: its close button, which leaves
      // the whole height, or the year. (as much on both, with no reading at the right: the right, for the
      // year has some of the left)
      type Side = readonly ['left' | 'right', number];
      const rim = { left: view.x - view.r - GAP_PX, right: view.x + view.r + GAP_PX };
      const order = R - rim.right + (room.right ? 0 : 80) >= rim.left - L ? (['right', 'left'] as const) : (['left', 'right'] as const);
      const spaceOf = ([side, edge]: Side) => (side === 'right' ? R - edge : edge - L);
      const sides = order.flatMap((s): Side[] => {
        const past = blocks.map((b) => (s === 'right' ? b.left + b.w : b.left)).filter((x) => (s === 'right' ? x > rim.right : x < rim.left));
        return [rim[s], ...new Set(past.sort((a, b) => (s === 'right' ? a - b : b - a)))].map((x): Side => [s, x]).filter((at) => spaceOf(at) >= 88);
      });
      const inside = insideLine(view, foot);
      // the line alone in a box over or under the glass: whole, or its shortest wording cut to its room
      const near = (say: number, whole: boolean): StripAt | null => {
        for (const under of [true, false]) {
          const top0 = under ? view.y + view.r + 8 : T;
          const space = under ? B - top0 : view.y - view.r - 8 - T;
          if (space < LINE_PAD + LINE_LH) continue;
          for (const w of [Math.min(W, R - L), 200, 140]) {
            if (w > R - L) continue;
            const natural = tall(w, 'line', say, true);
            if (whole && natural > space) continue;
            const lines = natural > space ? Math.min(4, Math.floor((space - LINE_PAD) / LINE_LH)) : undefined;
            if (lines != null && lines < 2) continue;
            const h = lines ? tall(w, 'line', say, true, lines) : natural;
            const top = under ? top0 : view.y - view.r - 8 - h;
            const x = fitX(top, h, w, view.x - w / 2, false);
            if (x == null || boxOverGlass({ left: x, top, w, h }, view, 2)) continue;
            return { left: x, top, w, form: 'line', say, lines, bare: true, anchor: under ? 'top' : 'foot' };
          }
        }
        return null;
      };
      /** beside the glass, level with it, in this form: null where it does not fit whole */
      const beside = ([side, edge]: Side, w: number, form: 'full' | 'line', say: number): StripAt | null => {
        const h = tall(w, form, say, true);
        const left = side === 'right' ? edge : edge - w;
        const top = fitY(left, w, h, view.y - h / 2);
        return top == null ? null : { left, top, w, form, say, bare: true, anchor: 'top', beside: side };
      };
      /** the widths to try there: to each thing that stands on that side (the globe's buttons, the year), and as wide as it goes, then narrower */
      const widths = (at: Side, min: number) => {
        const most = Math.min(W, spaceOf(at));
        const all = blocks.map((b) => Math.floor(at[0] === 'right' ? b.left - at[1] : at[1] - b.left - b.w));
        for (let w = most; w >= min; w -= 40) all.push(w);
        return [...new Set(all)].filter((w) => w >= min && w <= most).sort((a, b) => b - a);
      };
      // each wording in every place it could stand whole, the fullest first
      for (let say = 0; say <= last; say++) {
        for (const [min, form] of [[MIN_W, 'full'], [LINE_W, 'line']] as const) {
          for (const side of sides) {
            for (const w of widths(side, min)) {
              const s = beside(side, w, form, say);
              if (s) return s;
            }
          }
        }
        // inside the glass, under the readout, only where the whole line fits (never cut inside the
        // glass), clear of the year's block and above the timeline
        if (inside && inside.lines >= 2 && inside.w >= 100) {
          const h = tall(inside.w, 'inside', say);
          const s = { left: inside.left, top: inside.top, w: inside.w, h };
          if (h <= inside.lines * INSIDE_LH + 1 && clear(s)) return { ...inside, form: 'inside', say, lines: undefined, bare: true };
        }
        const box = near(say, true);
        if (box) return box;
      }
      // a column narrower than reads well, then the shortest wording cut
      for (let say = 0; say <= last; say++) {
        for (const side of sides) {
          const s = beside(side, Math.min(W, spaceOf(side)), 'line', say);
          if (s) return s;
        }
      }
      const cut = near(last, false);
      if (cut) return cut;
      // no room for a line anywhere on this map (a glass a hundred px across on a small phone on its
      // side): the line is left to a screen reader and to the words the globe says aloud, rather than
      // laid over the readout, the year or the timeline
      return { left: view.x, top: view.y, w: 1, form: 'unseen' };
    };
    let p = place();
    const h = p.form === 'unseen' ? 0 : tall(p.w, p.form, p.say, p.bare, p.lines);
    kept.current = { key: viewKey, at: p, h };
    // beside the glass its box is no wider than its words need for as many rows: Safari sets a few
    // lines even (text-wrap), and a third of the box stood empty
    if (p.beside && p.form === 'line') {
      let w = p.w;
      while (w - 8 >= LINE_W && tall(w - 8, 'line', p.say, true) === h) w -= 8;
      p = { ...p, w, left: p.beside === 'left' ? p.left + p.w - w : p.left };
    }
    if (wide && p.form === 'full' && p.w === Wd && p.top === view.y + view.r + GAP_PX) free.current = { key: wordsKey, w: Wd, h, edge: { l: L, r: R, b: B }, blocks: still };
    el.className = was.cls;
    el.style.width = was.w;
    if (lineEl) {
      lineEl.className = was.lineCls;
      lineEl.style.webkitLineClamp = was.clamp;
    }
    if (text) text.nodeValue = was.text;
    setPos((q) => (q && q.left === p.left && q.top === p.top && q.w === p.w && q.form === p.form && q.say === p.say && q.lines === p.lines && q.bare === p.bare ? q : p));
  }, [view.x, view.y, view.r, bounds.w, bounds.h, room.top, room.right, room.bottom, room.left, W, saysKey, rowsKey, notes.length, readoutH, hintKey]);
  const say = Math.min(pos?.say ?? 0, says.length - 1);
  return (
    <div
      ref={ref}
      className={`time-lens-strip time-lens-strip-${pos?.form ?? 'full'}${pos?.bare ? ' time-lens-strip-bare' : ''}${shown && pos ? ' time-lens-strip-in' : ''}`}
      style={{ width: pos?.w ?? W, left: pos?.left ?? 0, top: pos?.top ?? 0 }}
      // out of reach while it waits for the glass's year, to a key as to a pointer: Tab landed on a
      // row no one could see yet. (where it has no room at all it stays readable, for screen readers)
      inert={!shown}
    >
      {/* in as many words as its place has room for, the whole sentence still read out */}
      {say > 0 && <p className="sr-only">{line}</p>}
      <p className={`time-lens-line${pos?.lines ? ' time-lens-line-cut' : ''}`} style={pos?.lines ? { WebkitLineClamp: pos.lines } : undefined} aria-hidden={say > 0 || undefined}>
        {says[say]}
      </p>
      {rows.length > 0 && (
        <ul className="time-lens-rows" aria-label="In between">
          {rows.map((r) => (
            <li key={r.id}>
              <button type="button" className="time-lens-row" onClick={() => onOpen(r.id)}>
                <span className="time-lens-row-year tnum">{r.year}</span>
                <span className="time-lens-row-what">
                  <span className="time-lens-row-title">{r.title}</span>
                  {/* what it did inside the circle, where the title does not say */}
                  {r.here && <span className="time-lens-row-here">{asLine(r.here)}</span>}
                </span>
              </button>
            </li>
          ))}
          {more > 0 && <li className="time-lens-more">and {more} more in between</li>}
        </ul>
      )}
      {notes.map((n) => (
        <p key={n} className="time-lens-note">
          {n}
        </p>
      ))}
      {/* the newcomer's hint, until the first gesture: the double press named where there is room */}
      {said && (
        <p className="time-lens-hint">
          {said.turn}
          {said.press && (
            <>
              {' '}
              <span className="time-lens-hint-word">{said.press}</span>
              {said.to ? (
                <>
                  <span className="time-lens-hint-named"> to open {said.to}</span>
                  <span className="time-lens-hint-short"> to step through.</span>
                </>
              ) : (
                ' to step through.'
              )}
            </>
          )}
        </p>
      )}
    </div>
  );
}
