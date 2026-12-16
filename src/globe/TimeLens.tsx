// the time lens's rim, its readout and the strip under it. the glass itself is drawn by the engine
// (applyLens). the rim is the clock: a drag along it, the wheel over the lens, a two-finger twist
// or the arrow keys turn the lens's year, and its ticks are the states of the map that change
// something inside this circle, one even step apart, so a hand finds each change and a turn shows
// nothing but them. a drag inside the glass moves it; Return, a double click or a double tap swaps
// the two years; Escape, the x outside the rim or a drag off the map closes it

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { formatYear } from '../types';
import { yearsBetween } from '../lib/timeWords';
import { motionOK } from '../lib/motion';
import { LENS_DISSOLVE_S } from './overlay';

export interface LensView {
  x: number;
  y: number;
  r: number;
}

/** a state of the map that changes something inside the circle */
export interface LensTick {
  index: number;
  year: number;
}

interface Props {
  view: LensView;
  year: number;
  /** the state the glass shows (its index): a hand that turns away and back comes back to it */
  index?: number;
  /** the year on screen, marked on the rim */
  nowYear: number;
  /** the lens's year against the year on screen: '8 years earlier' */
  relation: string;
  ticks: LensTick[];
  /** the rim's first and last years */
  span: [number, number];
  /** said inside the glass where nothing differs */
  empty: string | null;
  /** a short word for a moment in the same place ('No entry here in 100 CE' after a swap with nothing to open) */
  note?: string | null;
  /** the entry Return, a double click or a double tap opens; null where there is none */
  swapTitle?: string | null;
  bounds: { w: number; h: number };
  /** the map's free area, as insets: the lens let go outside it closes */
  room: { top: number; right: number; bottom: number; left: number };
  touch: boolean;
  /** still growing out of the entry's place: no readout yet */
  growing: boolean;
  onMove: (x: number, y: number) => void;
  /** a turn of the rim, to a year, or onto one of its ticks */
  onTurn: (year: number, tick: LensTick | null) => void;
  /** to the next tick earlier (-1) or later (1) */
  onStep: (d: -1 | 1) => void;
  onSwap: () => void;
  onClose: () => void;
  /** a hand or the keyboard has it: the globe's cards stay down */
  onHeld: (held: boolean) => void;
}

// the rim leaves a gap this wide (degrees) either side of its foot, where time begins and ends:
// it runs clockwise from there, the earliest years up the left and the latest down the right, as
// the timeline runs left to right
const GAP = 14;
// a wheel's travel, in px, that makes one step: a mouse's notch is one (Chrome sends 50 to 120 px
// for it), a trackpad sends many small deltas that add up to one
const WHEEL_STEP = 40;
// a swipe along the readout this long (px) is a step
const SWIPE_STEP = 44;
// Page Up and Page Down go this many changes at a time
const PAGE = 5;
// the glass's other year comes up through it in this long once it has grown (overlay.ts runs the
// dissolve): its year, the readout and the strip arrive as it ends, never before the glass shows them
const DISSOLVE_MS = LENS_DISSOLVE_S * 1000;

const deg = (rad: number) => (rad * 180) / Math.PI;

/** the rim's stops: one for each year that changes something inside the circle, on that year's last change */
export function rimStops(ticks: readonly LensTick[]): LensTick[] {
  const out: LensTick[] = [];
  for (const t of ticks) {
    if (out.length && out[out.length - 1].year === t.year) out[out.length - 1] = t;
    else out.push(t);
  }
  return out;
}

/**
 * how far round the rim a year stands, 0 at its start to 1 at its end. with stops, each is one
 * even step from the next, the span's first and last years a step beyond the first and last of
 * them, and a year between two stops in proportion; without, the years run evenly
 */
export function rimFraction(year: number, [y0, y1]: [number, number], stops: readonly { year: number }[] = []): number {
  const n = stops.length;
  if (!n) return (Math.min(y1, Math.max(y0, year)) - y0) / Math.max(1, y1 - y0);
  const knots = [Math.min(y0, stops[0].year), ...stops.map((s) => s.year), Math.max(y1, stops[n - 1].year)];
  if (year <= knots[0]) return 0;
  for (let j = 1; j < knots.length; j++) {
    if (year > knots[j]) continue;
    const [a, b] = [knots[j - 1], knots[j]];
    return (j - 1 + (b > a ? (year - a) / (b - a) : 1)) / (n + 1);
  }
  return 1;
}

/** where a year stands on the rim, degrees clockwise from the top: from just past its foot, round by the left and the top */
export function rimAngle(year: number, span: [number, number], stops: readonly { year: number }[] = []): number {
  return (180 + GAP + rimFraction(year, span, stops) * (360 - 2 * GAP)) % 360;
}

/**
 * the stop k changes on from a year: from a stop, k stops along; from between two, the next one
 * later (k = 1) or earlier (k = -1) is the first. held at the first and the last. null for none
 */
export function stopFrom(stops: readonly LensTick[], year: number, k: number): LensTick | null {
  const n = stops.length;
  if (!n || !k) return null;
  const on = stops.findIndex((s) => s.year === year);
  let at: number;
  if (on >= 0) at = on + k;
  else {
    let after = stops.findIndex((s) => s.year > year);
    if (after < 0) after = n;
    at = k > 0 ? after + k - 1 : after + k;
  }
  return stops[Math.min(n - 1, Math.max(0, at))];
}

/** how many stops a turn from this year can go back (negative) and on: the most a hand's travel counts */
export function stopRange(stops: readonly { year: number }[], year: number): [number, number] {
  const n = stops.length;
  const on = stops.findIndex((s) => s.year === year);
  if (on >= 0) return [0 - on, n - 1 - on];
  let after = stops.findIndex((s) => s.year > year);
  if (after < 0) after = n;
  return [0 - after, n - after];
}

// what a newcomer is told under the readout until the rim first turns in this visit
const HINT = {
  mouse: ['Turn the rim to change the year. ', 'Double-click', ' to step through.'],
  touch: ['Turn the rim or twist two fingers. ', 'Double-tap', ' to step through.'],
} as const;
// the rim has turned in this visit: the hint has done its work (held for the page's life, not stored)
let turnedOnce = false;
// when the glass shows its year (performance.now): set as the glass stops growing, read by the strip
let glassShowsAt = 0;
// the strip asks the open lens to give up its hint when the line inside the glass needs the room
let giveUpHint: (() => void) | null = null;

/** nothing differs inside the lens, the earlier year first: 'No change here between 60 and 52 BCE' */
export function noChange(a: number, b: number): string {
  const [lo, hi] = a <= b ? [a, b] : [b, a];
  if (lo === hi) return `No change here within ${formatYear(lo)}`;
  return `No change here between ${(lo < 0) === (hi < 0) ? Math.abs(lo) : formatYear(lo)} and ${formatYear(hi)}`;
}

/** the lens's year against the year on screen: '8 years earlier', 'a year later', 'earlier the same year' */
export function relationOf(l: { index: number; year: number }, nowYear: number, nowIndex: number): string {
  const d = yearsBetween(nowYear, l.year);
  if (d === 0) return l.index < nowIndex ? 'earlier the same year' : l.index > nowIndex ? 'later the same year' : 'the year on screen';
  const n = Math.abs(d);
  return `${n === 1 ? 'a year' : `${n.toLocaleString('en-US')} years`} ${d < 0 ? 'earlier' : 'later'}`;
}

/** the angle of a point about the centre, clockwise from the top, 0 to 360 */
const angleAt = (dx: number, dy: number) => (deg(Math.atan2(dx, -dy)) + 360) % 360;

export function TimeLens(props: Props) {
  const { view, year, nowYear, relation, ticks, span, empty, touch, growing, onMove, onSwap, onClose } = props;
  // a passing word takes the place of the empty line for its moment
  const said = props.note || empty;
  const ref = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);
  const cb = useRef(props);
  cb.current = props;
  const wheel = useRef(0);
  // what a hand is doing: moving the glass, turning the rim, twisting with two fingers, swiping the
  // readout. a turn counts the hand's travel round the rim from where it pressed (degrees) and the
  // stops it has gone so far (k) from the state it began on (index: the glass's own, where the globe says)
  const hand = useRef<
    | { mode: 'move'; id: number; dx: number; dy: number; x0: number; y0: number; t0: number }
    | { mode: 'rim'; id: number; a: number; travel: number; year: number; index?: number; k: number }
    | { mode: 'twist'; a: number; travel: number; year: number; index?: number; k: number }
    | { mode: 'swipe'; id: number; x: number; done: number }
    | null
  >(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null);
  // a double tap is told by its pointers; the dblclick a browser may send after one is not a second swap
  const lastKind = useRef('mouse');
  const [leaving, setLeaving] = useState(false);
  const [hint, setHint] = useState(!turnedOnce);
  // a glass too small for the hint gives it up, before the line or the readout would hang out of it
  const [roomy, setRoomy] = useState(true);
  useEffect(() => {
    const give = () => setRoomy(false);
    giveUpHint = give;
    return () => {
      if (giveUpHint === give) giveUpHint = null;
    };
  }, []);
  useLayoutEffect(() => {
    const ro = readoutRef.current;
    if (!ro || !hint || !roomy || said) return;
    // the readout's foot against the circle at its depth, the rim's band kept clear
    if (ro.offsetTop + ro.offsetHeight > view.r * 2 - (touch ? 22 : 16)) setRoomy(false);
  });
  // the readout's year arrives as the glass's dissolve ends: at once where nothing grows or dissolves
  const [shown, setShown] = useState(!growing && !motionOK());
  useLayoutEffect(() => {
    if (growing) {
      setShown(false);
      return;
    }
    const wait = motionOK() ? DISSOLVE_MS : 0;
    glassShowsAt = performance.now() + wait;
    if (!wait) return setShown(true);
    const t = window.setTimeout(() => setShown(true), wait);
    return () => window.clearTimeout(t);
  }, [growing]);

  const arc = 360 - 2 * GAP;
  const stops = rimStops(ticks);
  const angleOf = (y: number) => rimAngle(y, span, stops);

  /** the newcomer's line goes at the first turn */
  const turned = () => {
    turnedOnce = true;
    setHint(false);
  };
  const step = (d: -1 | 1) => {
    turned();
    cb.current.onStep(d);
  };
  /** a hand's travel round the rim, as whole stops from the year it began on (the nearest one: half a step's travel is the first) */
  const travelTo = (h: { travel: number; year: number; index?: number; k: number }, da: number) => {
    const s = rimStops(cb.current.ticks);
    const [lo, hi] = stopRange(s, h.year);
    const unit = arc / (s.length + 1);
    // held at either end, so turning back starts at once rather than unwinding a turn past it
    h.travel = Math.min((hi + 0.5) * unit, Math.max((lo - 0.5) * unit, h.travel + da));
    const k = Math.min(hi, Math.max(lo, Math.round(h.travel / unit)));
    if (k === h.k) return;
    h.k = k;
    const to = k ? stopFrom(s, h.year, k) : null;
    turned();
    if (to) cb.current.onTurn(to.year, to);
    // back where the hand began: the very state it began on (an authored pair's, a state between
    // two stops), not that year's last change
    else cb.current.onTurn(h.year, h.index != null ? { index: h.index, year: h.year } : null);
  };
  /** to a stop by the keys: k changes along, or the first or the last */
  const keyTo = (to: LensTick | null) => {
    if (!to) return;
    turned();
    props.onTurn(to.year, to);
  };

  // native and not passive: the page must not scroll or zoom under the glass
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      // a pinch on a trackpad comes as the wheel with ctrl held: it is not a turn
      if (e.ctrlKey) return;
      // a wheel that counts in lines rather than pixels: a line is about 16 px
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      wheel.current += (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * k;
      if (Math.abs(wheel.current) >= WHEEL_STEP) {
        turnedOnce = true;
        setHint(false);
        cb.current.onStep(wheel.current > 0 ? 1 : -1);
        wheel.current = 0;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const outOfMap = (x: number, y: number) => {
    const { bounds: b, room: m } = cb.current;
    return x < m.left || y < m.top || x > b.w - m.right || y > b.h - m.bottom;
  };
  const band = touch ? 22 : 16;
  const D = view.r * 2;
  // the knob turns round the centre rather than jumping across it: its angle unwrapped, from the rim's start
  const knobTurn = 180 + GAP + rimFraction(year, span, stops) * arc;
  const nowAt = angleOf(nowYear);
  const polar = (a: number, rr: number) => [view.r + rr * Math.sin((a * Math.PI) / 180), view.r - rr * Math.cos((a * Math.PI) / 180)] as const;
  const [nx0, ny0] = polar(nowAt, view.r + 1);
  const [nx1, ny1] = polar(nowAt, view.r - 9);
  const big = view.r >= 150;

  return (
    <>
      <div
        ref={ref}
        className={`time-lens${growing ? ' time-lens-growing' : ''}${leaving ? ' time-lens-leaving' : ''}`}
        style={{ left: view.x - view.r, top: view.y - view.r, width: D, height: D }}
        role="slider"
        tabIndex={0}
        aria-label="Time lens"
        aria-roledescription="time lens"
        aria-valuemin={Math.min(span[0], stops[0]?.year ?? span[0])}
        aria-valuemax={Math.max(span[1], stops[stops.length - 1]?.year ?? span[1])}
        aria-valuenow={year}
        aria-valuetext={`${formatYear(year)}, ${relation}${empty ? `. ${empty}` : ''}`}
        aria-describedby="time-lens-keys"
        onFocus={() => props.onHeld(true)}
        onBlur={() => props.onHeld(false)}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          e.stopPropagation();
          lastKind.current = e.pointerType;
          e.currentTarget.setPointerCapture(e.pointerId);
          const rect = e.currentTarget.getBoundingClientRect();
          const cx = rect.left + view.r;
          const cy = rect.top + view.r;
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          props.onHeld(true);
          // a second finger: the two turn the rim between them
          if (pointers.current.size === 2) {
            const [p, q] = [...pointers.current.values()];
            hand.current = { mode: 'twist', a: angleAt(q.x - p.x, q.y - p.y), travel: 0, year, index: props.index, k: 0 };
            return;
          }
          const dx = e.clientX - cx;
          const dy = e.clientY - cy;
          const d = Math.hypot(dx, dy);
          // the rim first: on a small glass the readout and its line reach out over the hairline
          if (d > view.r - band) {
            hand.current = { mode: 'rim', id: e.pointerId, a: angleAt(dx, dy), travel: 0, year, index: props.index, k: 0 };
            e.currentTarget.classList.add('time-lens-turning');
          } else if ((e.target as HTMLElement).closest('.time-lens-readout') && e.pointerType !== 'mouse') {
            hand.current = { mode: 'swipe', id: e.pointerId, x: e.clientX, done: 0 };
          } else {
            hand.current = { mode: 'move', id: e.pointerId, dx: e.clientX - view.x, dy: e.clientY - view.y, x0: e.clientX, y0: e.clientY, t0: performance.now() };
            e.currentTarget.classList.add('time-lens-held');
          }
        }}
        onPointerMove={(e) => {
          if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const h = hand.current;
          if (!h) return;
          if (h.mode === 'twist') {
            const ps = [...pointers.current.values()];
            if (ps.length < 2) return;
            const [p, q] = ps;
            const a = angleAt(q.x - p.x, q.y - p.y);
            let da = a - h.a;
            if (da > 180) da -= 360;
            if (da < -180) da += 360;
            // the fingers turn the rim as far as they turn between them, a change a step
            h.a = a;
            travelTo(h, da);
            return;
          }
          if (h.id !== e.pointerId) return;
          if (h.mode === 'move') {
            const x = e.clientX - h.dx;
            const y = e.clientY - h.dy;
            setLeaving(outOfMap(x, y));
            onMove(x, y);
          } else if (h.mode === 'rim') {
            const rect = e.currentTarget.getBoundingClientRect();
            const a = angleAt(e.clientX - rect.left - view.r, e.clientY - rect.top - view.r);
            let da = a - h.a;
            if (da > 180) da -= 360;
            if (da < -180) da += 360;
            // turned by how far the hand went round, not to where it pressed: a press never jumps
            h.a = a;
            travelTo(h, da);
          } else if (h.mode === 'swipe') {
            const n = Math.trunc((h.x - e.clientX) / SWIPE_STEP);
            if (n !== h.done) {
              step(n > h.done ? 1 : -1);
              h.done = n;
            }
          }
        }}
        onPointerUp={(e) => {
          const h = hand.current;
          pointers.current.delete(e.pointerId);
          const el = e.currentTarget;
          el.classList.remove('time-lens-held', 'time-lens-turning');
          if (h?.mode === 'twist') {
            if (!pointers.current.size) hand.current = null;
            props.onHeld(document.activeElement === el);
            return;
          }
          hand.current = null;
          props.onHeld(document.activeElement === el);
          if (h?.mode !== 'move' || h.id !== e.pointerId) return;
          if (leaving) {
            setLeaving(false);
            onClose();
            return;
          }
          // a tap, twice in a moment on the same spot: step through (the mouse has dblclick)
          const still = Math.hypot(e.clientX - h.x0, e.clientY - h.y0) < 10 && performance.now() - h.t0 < 300;
          if (e.pointerType !== 'mouse' && still) {
            const last = lastTap.current;
            const now = performance.now();
            if (last && now - last.t < 360 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 36) {
              lastTap.current = null;
              onSwap();
            } else lastTap.current = { t: now, x: e.clientX, y: e.clientY };
          }
        }}
        onPointerCancel={(e) => {
          pointers.current.delete(e.pointerId);
          hand.current = null;
          setLeaving(false);
          e.currentTarget.classList.remove('time-lens-held', 'time-lens-turning');
          props.onHeld(document.activeElement === e.currentTarget);
        }}
        onDoubleClick={(e) => {
          if ((e.target as HTMLElement).closest('button') || lastKind.current !== 'mouse') return;
          e.preventDefault();
          onSwap();
        }}
        onKeyDown={(e) => {
          const turn = ({ ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 } as Record<string, -1 | 1>)[e.key];
          // as a slider's: Page Up goes later, Page Down earlier, a few changes at a time
          const page = ({ PageUp: PAGE, PageDown: -PAGE } as Record<string, number>)[e.key];
          const move = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
          if (e.shiftKey && move) {
            const { w, h } = cb.current.bounds;
            onMove(Math.min(w, Math.max(0, view.x + move[0] * 24)), Math.min(h, Math.max(0, view.y + move[1] * 24)));
          } else if (turn) step(turn);
          else if (page) keyTo(stopFrom(stops, year, page));
          else if (e.key === 'Home') keyTo(stops[0] ?? null);
          else if (e.key === 'End') keyTo(stops[stops.length - 1] ?? null);
          else if (e.key === 'Enter') onSwap();
          else if (e.key === 'Escape') onClose();
          else return;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <svg className="time-lens-rim" width={D} height={D} viewBox={`0 0 ${D} ${D}`} aria-hidden="true">
          {stops.map((t) => {
            const [ax, ay] = polar(angleOf(t.year), view.r - 1);
            const [bx, by] = polar(angleOf(t.year), view.r - (t.year === year ? 9 : 5));
            return <line key={t.index} className={t.year === year ? 'time-lens-tick time-lens-tick-on' : 'time-lens-tick'} x1={ax} y1={ay} x2={bx} y2={by} />;
          })}
          <line className="time-lens-now" x1={nx0} y1={ny0} x2={nx1} y2={ny1} />
          <g className="time-lens-knob-turn" style={{ transform: `rotate(${knobTurn}deg)`, transformOrigin: `${view.r}px ${view.r}px` }}>
            <circle className="time-lens-knob" cx={view.r} cy={0} r={touch ? 5 : 4} />
          </g>
        </svg>
        {!growing && (
          <div
            ref={readoutRef}
            className={`time-lens-readout${big ? '' : ' time-lens-readout-small'}${shown ? ' time-lens-readout-in' : ''}`}
            style={{ top: Math.max(touch ? 26 : 18, Math.round(view.r * 0.16) + 4) - 6 }}
          >
            <div className="time-lens-year tnum">{formatYear(year)}</div>
            <div className="time-lens-relation">{relation}</div>
            {/* under the year it says plainly that nothing differs, never an empty circle; a passing word (nothing to open) in the same place */}
            {said ? (
              <div className="time-lens-empty" style={{ width: Math.max(big ? 132 : 112, Math.round(D * 0.62)) }}>
                {said}
              </div>
            ) : (
              hint &&
              roomy && (
                <div className="time-lens-hint" style={{ width: Math.max(140, Math.min(260, Math.round(D * 0.6))) }}>
                  {(touch ? HINT.touch : HINT.mouse).map((s, i) => (i === 1 ? <span key={i} className="time-lens-hint-word">{s}</span> : s))}
                </div>
              )
            )}
          </div>
        )}
        <span id="time-lens-keys" hidden>
          The arrow keys turn its year through the changes inside it, Page Up and Page Down five at a time, Home and End to the first and the last. Shift with an arrow moves it, Escape closes it.{' '}
          {props.swapTitle === undefined ? 'Return steps through.' : props.swapTitle ? `Return opens ${props.swapTitle}.` : 'Return has nothing to open here.'}
        </span>
      </div>
      {!growing && (
        <button
          type="button"
          className="time-lens-close"
          aria-label="Close the time lens"
          // up on the right, clear of the rim's own reach (a hand on the hairline turns time)
          style={{ left: view.x + (view.r + (touch ? 38 : 26)) * 0.7071, top: view.y - (view.r + (touch ? 38 : 26)) * 0.7071 }}
          onClick={onClose}
        >
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M3 3l6 6M9 3 3 9" />
          </svg>
        </button>
      )}
    </>
  );
}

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
 * or the line inside the glass under its readout. lines: as many as the place has room for
 */
type StripAt = { left: number; top: number; w: number; form: 'full' | 'narrow' | 'line' | 'inside' | 'unseen'; lines?: number };

type Box = { left: number; top: number; w: number; h: number };

/** a box and a circle overlap (css px), with a little air */
export function boxOverGlass(b: Box, c: { x: number; y: number; r: number }, air = 6): boolean {
  const nx = Math.min(b.left + b.w, Math.max(b.left, c.x));
  const ny = Math.min(b.top + b.h, Math.max(b.top, c.y));
  return Math.hypot(nx - c.x, ny - c.y) < c.r + air;
}

const boxesMeet = (a: Box, b: Box) => a.left < b.left + b.w && b.left < a.left + a.w && a.top < b.top + b.h && b.top < a.top + a.h;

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

/** under the lens: what differs, in a sentence; the entries in between, each opening its reading; and what the map cannot say */
export function LensStrip({ view, bounds, room, line, rows, more, notes, onOpen }: StripProps) {
  const ref = useRef<HTMLDivElement>(null);
  const W = Math.min(340, bounds.w - room.left - room.right - 16);
  const [pos, setPos] = useState<StripAt | null>(null);
  // it arrives with the glass's year, as the dissolve ends: asked once the lens has said when (its
  // layout effect runs before this one), not while rendering
  const [shown, setShown] = useState(false);
  useLayoutEffect(() => {
    const wait = glassShowsAt - performance.now();
    if (wait <= 0) return setShown(true);
    const t = window.setTimeout(() => setShown(true), wait);
    return () => window.clearTimeout(t);
  }, []);
  // the readout over the line inside the glass: its height changes as the hint goes or a word comes,
  // and the line is placed again under it
  const [readoutH, setReadoutH] = useState(0);
  useEffect(() => {
    const ro = ref.current?.parentElement?.querySelector<HTMLElement>('.time-lens-readout');
    if (!ro || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(() => setReadoutH(ro.offsetHeight));
    obs.observe(ro);
    return () => obs.disconnect();
  }, []);
  const rowsKey = rows.map((r) => `${r.id}:${r.here ?? ''}`).join('|');
  // under the glass where it fits, else over it, else beside it on the side with more room (as it
  // is, then narrower); else on a wide map a corner clear of the glass. on a phone's: the line alone
  // beside the glass; else inside it under the readout, sized to the room there (the hint given up
  // first where that is short); else alone in a box over or under the glass; and only then a
  // narrower column or a line or two inside. never hidden: its words are the lens's explanation, to
  // the eye and to a screen reader, and nothing of it hangs out of the glass or over the year
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const L = room.left + 8;
    const R = bounds.w - room.right - 8;
    const T = room.top + 8;
    const B = bounds.h - room.bottom - 8;
    const wide = R - L >= 600;
    const was = { cls: el.className, w: el.style.width, clamp: el.firstElementChild instanceof HTMLElement ? el.firstElementChild.style.webkitLineClamp : '' };
    const lineEl = el.firstElementChild instanceof HTMLElement ? el.firstElementChild : null;
    if (lineEl) lineEl.style.webkitLineClamp = '';
    /** the strip's height at a width, in a form */
    const tall = (w: number, form: StripAt['form']) => {
      el.className = `time-lens-strip time-lens-strip-${form}`;
      el.style.width = `${w}px`;
      return el.offsetHeight;
    };
    // what the strip must not cover besides the glass: the screen's year block (a phone on its side
    // has it over the map) and the lens's close button
    const origin = (el.offsetParent as HTMLElement | null)?.getBoundingClientRect();
    const blocks: Box[] = [];
    const yb = document.querySelector('.stage-caption')?.getBoundingClientRect();
    if (yb && origin && yb.width > 0) blocks.push({ left: yb.left - origin.left, top: yb.top - origin.top, w: yb.width, h: yb.height });
    // the close button's mark and the dark round under it; the rest of its reach is air, and it stands over the strip
    const xb = el.parentElement?.querySelector('.time-lens-close')?.getBoundingClientRect();
    if (xb && origin && xb.width > 0) blocks.push({ left: xb.left - origin.left + xb.width / 2 - 16, top: xb.top - origin.top + xb.height / 2 - 16, w: 32, h: 32 });
    const clear = (s: StripAt, h: number) => !blocks.some((b) => boxesMeet({ left: s.left, top: s.top, w: s.w, h }, b));
    const place = (): StripAt => {
      const h = tall(W, 'full');
      const cx = Math.min(R - W, Math.max(L, view.x - W / 2));
      if (view.y + view.r + GAP_PX + h <= B) return { left: cx, top: view.y + view.r + GAP_PX, w: W, form: 'full' };
      if (view.y - view.r - GAP_PX - h >= T) return { left: cx, top: view.y - view.r - GAP_PX - h, w: W, form: 'full' };
      const right = R - (view.x + view.r + GAP_PX);
      const left = view.x - view.r - GAP_PX - L;
      const sides: ['right' | 'left', number][] = right >= left ? [['right', right], ['left', left]] : [['left', left], ['right', right]];
      const beside = (side: 'right' | 'left', w: number, hh: number, form: StripAt['form']): StripAt => ({
        left: side === 'right' ? view.x + view.r + GAP_PX : view.x - view.r - GAP_PX - w,
        top: Math.min(B - hh, Math.max(T, view.y - hh / 2)),
        w,
        form,
      });
      const tries: [number, StripAt['form']][] = wide ? [[MIN_W, 'full'], [NARROW_W, 'narrow']] : [[MIN_W, 'full'], [LINE_W, 'line']];
      for (const [min, form] of tries) {
        for (const [side, space] of sides) {
          if (space < min) continue;
          const w = Math.min(W, space);
          const f = w < MIN_W && form === 'full' ? 'narrow' : form;
          const hh = tall(w, f);
          if (hh > B - T) continue;
          const s = beside(side, w, hh, f);
          if (wide || clear(s, hh)) return s;
        }
      }
      if (wide) {
        // a corner of the map clear of the glass, the one away from it first
        const xs = view.x > (L + R) / 2 ? [L, R - W] : [R - W, L];
        const corners = [B - h, T].flatMap((top) => xs.map((left) => ({ left, top: Math.max(T, top), w: W, h })));
        const clear = corners.find((b) => !boxOverGlass(b, view));
        if (clear) return { left: clear.left, top: clear.top, w: W, form: 'full' };
        // nothing on this map keeps clear of a glass this big (the globe should open it smaller):
        // the corner that reaches least far into it
        const into = (b: (typeof corners)[number]) => Math.hypot(Math.min(b.left + b.w, Math.max(b.left, view.x)) - view.x, Math.min(b.top + b.h, Math.max(b.top, view.y)) - view.y);
        const least = corners.reduce((a, b) => (into(b) > into(a) ? b : a));
        return { left: least.left, top: least.top, w: W, form: 'full' };
      }
      // a phone's map with no room beside the glass: the line inside it, under the readout, as many
      // lines as fit above the rim and as wide as the circle there. the hint goes first where the
      // line needs its room
      const ro = el.parentElement?.querySelector<HTMLElement>('.time-lens-readout');
      const rel = ro?.querySelector<HTMLElement>('.time-lens-relation');
      const foot = ro ? ro.offsetTop + ro.offsetHeight : Math.round(view.r * 0.5);
      const hinted = !!ro?.querySelector('.time-lens-hint');
      // the readout's foot without the hint: the relation's, and the readout's padding under it
      const bare = ro && rel && hinted ? ro.offsetTop + rel.offsetTop + rel.offsetHeight + 8 : foot;
      const roomy = (s: ReturnType<typeof insideLine>): s is NonNullable<ReturnType<typeof insideLine>> => !!s && s.lines >= 2 && s.w >= 100;
      const inWith = insideLine(view, foot);
      const inBare = hinted ? insideLine(view, bare) : null;
      // the hint stays only where the whole line still fits beside it
      const allOf = (s: NonNullable<ReturnType<typeof insideLine>>) => tall(s.w, 'inside') <= s.lines * INSIDE_LH + 1;
      if (roomy(inWith) && (!roomy(inBare) || allOf(inWith))) return { ...inWith, form: 'inside' };
      if (roomy(inBare)) {
        giveUpHint?.();
        return { ...inBare, form: 'inside' };
      }
      // a glass too small for it: the line alone in a box over or under the glass, clear of the
      // year's block and the close button, whole where it fits, else a column beside the glass a
      // few words wide, else the box cut to the lines it has room for
      const nearGlass = (whole: boolean): StripAt | null => {
        for (const under of [true, false]) {
          const space = under ? B - (view.y + view.r + 8) : view.y - view.r - 8 - T;
          const most = Math.min(4, Math.floor((space - LINE_PAD) / LINE_LH));
          if (most < (whole ? 1 : 2)) continue;
          const top0 = under ? view.y + view.r + 8 : T;
          // the stretches of the map's width that nothing covers at this height: the whole width
          // centred on the glass first, else each gap between what is there
          const near = blocks.filter((b) => b.top < top0 + space && b.top + b.h > top0).sort((a, b) => a.left - b.left);
          const runs: [number, number][] = [];
          let x = L;
          for (const b of near) {
            if (b.left > x) runs.push([x, Math.min(R, b.left - 4)]);
            x = Math.max(x, b.left + b.w + 4);
          }
          if (x < R) runs.push([x, R]);
          for (const [a, b] of runs.sort((p, q) => q[1] - q[0] - (p[1] - p[0]))) {
            const w = Math.min(W, b - a);
            if (w < 140) continue;
            const natural = tall(w, 'line');
            if (whole && natural > space) continue;
            const h = Math.min(natural, LINE_PAD + most * LINE_LH);
            const top = under ? top0 : view.y - view.r - 8 - h;
            const left = Math.min(b - w, Math.max(a, view.x - w / 2));
            if (!clear({ left, top, w, form: 'line' }, h)) continue;
            return { left, top, w, form: 'line', lines: natural > h + 1 ? Math.floor((h - LINE_PAD) / LINE_LH + 0.01) : undefined };
          }
        }
        return null;
      };
      const whole = nearGlass(true);
      if (whole) return whole;
      for (const [side, space] of sides) {
        if (space < 88) continue;
        const w = Math.min(W, space);
        const hh = tall(w, 'line');
        if (hh > B - T) continue;
        // level with the glass, else down at the map's foot or up at its head, clear of the close button
        const s = beside(side, w, hh, 'line');
        const at = [s.top, B - hh, T].map((top) => ({ ...s, top })).find((p) => clear(p, hh));
        if (at) return at;
      }
      const cut = nearGlass(false);
      if (cut) return cut;
      // the last: inside the glass at whatever fits there; where not a line does (a glass a hundred
      // px across), the line is left to a screen reader and to the words the globe says aloud,
      // rather than laid over the readout
      giveUpHint?.();
      const last = insideLine(view, bare);
      return last && last.w >= 60 ? { ...last, form: 'inside' } : { left: view.x, top: view.y, w: 1, form: 'unseen' };
    };
    const p = place();
    el.className = was.cls;
    el.style.width = was.w;
    if (lineEl) lineEl.style.webkitLineClamp = was.clamp;
    setPos(p);
  }, [view.x, view.y, view.r, bounds.w, bounds.h, room.top, room.right, room.bottom, room.left, W, line, rowsKey, notes.length, readoutH]);
  return (
    <div
      ref={ref}
      className={`time-lens-strip time-lens-strip-${pos?.form ?? 'full'}${shown && pos ? ' time-lens-strip-in' : ''}`}
      style={{ width: pos?.w ?? W, left: pos?.left ?? 0, top: pos?.top ?? 0 }}
    >
      {/* cut to the lines its place has room for, the whole sentence still read out */}
      <p className={`time-lens-line${pos?.lines ? ' time-lens-line-cut' : ''}`} style={pos?.lines ? { WebkitLineClamp: pos.lines } : undefined}>
        {line}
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
    </div>
  );
}
