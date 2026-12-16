// the time lens's rim, its readout and the strip under it. the glass itself is drawn by the engine
// (applyLens). the rim is the clock: a drag along it, the wheel over the lens, a two-finger twist
// or the arrow keys turn the lens's year, and its ticks are the states of the map that change
// something inside this circle, which a turn settles on when it passes near one. a drag inside the
// glass moves it; Return, a double click or a double tap swaps the two years; Escape, the x outside
// the rim or a drag off the map closes it

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { formatYear } from '../types';
import { yearsBetween } from '../lib/timeWords';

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
  /** the year on screen, marked on the rim */
  nowYear: number;
  /** the lens's year against the year on screen: '8 years earlier' */
  relation: string;
  ticks: LensTick[];
  /** the rim's first and last years */
  span: [number, number];
  /** said inside the glass where nothing differs */
  empty: string | null;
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
// it runs clockwise from there, the earliest years up the left, the turn of the era over the top
// by the readout, and the empire down the right, as the timeline runs left to right
const GAP = 14;
// a turn this near a tick (degrees) settles on it
const SNAP = 3.2;
// a wheel's travel, in px, that makes one step: a mouse's notch is one (Chrome sends 50 to 120 px
// for it), a trackpad sends many small deltas that add up to one
const WHEEL_STEP = 40;
// a swipe along the readout this long (px) is a step
const SWIPE_STEP = 44;

const deg = (rad: number) => (rad * 180) / Math.PI;

/** where a year stands on the rim, degrees clockwise from the top: from just past its foot, round by the left and the top */
export function rimAngle(year: number, [y0, y1]: [number, number]): number {
  return (180 + GAP + ((Math.min(y1, Math.max(y0, year)) - y0) / Math.max(1, y1 - y0)) * (360 - 2 * GAP)) % 360;
}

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
  const { view, year, nowYear, relation, ticks, span, empty, touch, growing, onMove, onStep, onSwap, onClose } = props;
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef(props);
  cb.current = props;
  const wheel = useRef(0);
  // what a hand is doing: moving the glass, turning the rim, twisting with two fingers, swiping the readout
  const hand = useRef<
    | { mode: 'move'; id: number; dx: number; dy: number; x0: number; y0: number; t0: number }
    | { mode: 'rim'; id: number; a: number; year: number }
    | { mode: 'twist'; a: number; year: number }
    | { mode: 'swipe'; id: number; x: number; done: number }
    | null
  >(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null);
  // a double tap is told by its pointers; the dblclick a browser may send after one is not a second swap
  const lastKind = useRef('mouse');
  const [leaving, setLeaving] = useState(false);

  const arc = 360 - 2 * GAP;
  const [y0, y1] = span;
  const angleOf = (y: number) => rimAngle(y, span);

  /** a turn to a year by the rim: onto a tick it passes near, else the year itself */
  const turnTo = (to: number) => {
    const y = Math.min(y1, Math.max(y0, to));
    const a = angleOf(y);
    let best: LensTick | null = null;
    let bestD = SNAP;
    for (const t of cb.current.ticks) {
      const d = Math.abs(((angleOf(t.year) - a + 540) % 360) - 180);
      if (d < bestD) {
        bestD = d;
        best = t;
      }
    }
    // there is no year 0
    const whole = Math.round(y) || (y < 0 ? -1 : 1);
    cb.current.onTurn(best ? best.year : whole, best);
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
  const knob = angleOf(year);
  const nowAt = angleOf(nowYear);
  const polar = (a: number, rr: number) => [view.r + rr * Math.sin((a * Math.PI) / 180), view.r - rr * Math.cos((a * Math.PI) / 180)] as const;
  const [kx, ky] = polar(knob, view.r);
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
        aria-valuemin={y0}
        aria-valuemax={y1}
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
            hand.current = { mode: 'twist', a: angleAt(q.x - p.x, q.y - p.y), year };
            return;
          }
          const dx = e.clientX - cx;
          const dy = e.clientY - cy;
          const d = Math.hypot(dx, dy);
          if ((e.target as HTMLElement).closest('.time-lens-readout') && e.pointerType !== 'mouse') {
            hand.current = { mode: 'swipe', id: e.pointerId, x: e.clientX, done: 0 };
          } else if (d > view.r - band) {
            hand.current = { mode: 'rim', id: e.pointerId, a: angleAt(dx, dy), year };
            e.currentTarget.classList.add('time-lens-turning');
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
            let da = angleAt(q.x - p.x, q.y - p.y) - h.a;
            if (da > 180) da -= 360;
            if (da < -180) da += 360;
            // a quarter turn of the fingers is a quarter of the rim
            turnTo(h.year + (da / arc) * (y1 - y0));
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
            h.year = Math.min(y1, Math.max(y0, h.year + (da / arc) * (y1 - y0)));
            turnTo(h.year);
          } else if (h.mode === 'swipe') {
            const n = Math.trunc((h.x - e.clientX) / SWIPE_STEP);
            if (n !== h.done) {
              onStep(n > h.done ? 1 : -1);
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
          const turn = ({ ArrowLeft: -1, ArrowDown: -1, PageUp: -1, ArrowRight: 1, ArrowUp: 1, PageDown: 1 } as Record<string, -1 | 1>)[e.key];
          const move = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
          if (e.shiftKey && move) {
            const { w, h } = cb.current.bounds;
            onMove(Math.min(w, Math.max(0, view.x + move[0] * 24)), Math.min(h, Math.max(0, view.y + move[1] * 24)));
          } else if (turn) onStep(turn);
          else if (e.key === 'Home' && ticks.length) props.onTurn(ticks[0].year, ticks[0]);
          else if (e.key === 'End' && ticks.length) props.onTurn(ticks[ticks.length - 1].year, ticks[ticks.length - 1]);
          else if (e.key === 'Enter') onSwap();
          else if (e.key === 'Escape') onClose();
          else return;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <svg className="time-lens-rim" width={D} height={D} viewBox={`0 0 ${D} ${D}`} aria-hidden="true">
          {ticks.filter((t) => t.year <= y1).map((t) => {
            const [ax, ay] = polar(angleOf(t.year), view.r - 1);
            const [bx, by] = polar(angleOf(t.year), view.r - (t.year === year ? 9 : 5));
            return <line key={t.index} className={t.year === year ? 'time-lens-tick time-lens-tick-on' : 'time-lens-tick'} x1={ax} y1={ay} x2={bx} y2={by} />;
          })}
          <line className="time-lens-now" x1={nx0} y1={ny0} x2={nx1} y2={ny1} />
          <circle className="time-lens-knob" cx={kx} cy={ky} r={touch ? 5 : 4} />
        </svg>
        {!growing && (
          <div className={`time-lens-readout${big ? '' : ' time-lens-readout-small'}`} style={{ top: Math.max(touch ? 26 : 18, Math.round(view.r * 0.16) + 4) - 6 }}>
            <div className="time-lens-year tnum">{formatYear(year)}</div>
            <div className="time-lens-relation">{relation}</div>
            {/* under the year it says plainly that nothing differs, never an empty circle */}
            {empty && (
              <div className="time-lens-empty" style={{ width: Math.max(132, Math.round(D * 0.62)) }}>
                {empty}
              </div>
            )}
          </div>
        )}
        <span id="time-lens-keys" hidden>
          Left and right arrows turn its year through the changes inside it, Shift with an arrow moves it, Return swaps the two years, Escape closes it.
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
}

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
// the narrowest the strip goes to stand beside the lens
const MIN_W = 240;

/** under the lens: what differs, in a sentence; the entries in between, each opening its reading; and what the map cannot say */
export function LensStrip({ view, bounds, room, line, rows, more, notes, onOpen }: StripProps) {
  const ref = useRef<HTMLDivElement>(null);
  const W = Math.min(340, bounds.w - room.left - room.right - 16);
  const [pos, setPos] = useState<{ left: number; top: number; w?: number } | null>(null);
  // under the glass where it fits, else over it, else beside it, else at the foot of the map
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const h = el.offsetHeight;
    const L = room.left + 8;
    const R = bounds.w - room.right - 8;
    const T = room.top + 8;
    const B = bounds.h - room.bottom - 8;
    const cx = Math.min(R - W, Math.max(L, view.x - W / 2));
    if (view.y + view.r + GAP_PX + h <= B) setPos({ left: cx, top: view.y + view.r + GAP_PX });
    else if (view.y - view.r - GAP_PX - h >= T) setPos({ left: cx, top: view.y - view.r - GAP_PX - h });
    // beside it, a little narrower if that is what it takes (its height measured at full width
    // grows a line or two narrower, which the room above and below it leaves)
    else if (R - (view.x + view.r + GAP_PX) >= MIN_W) {
      const w = Math.min(W, R - (view.x + view.r + GAP_PX));
      setPos({ left: view.x + view.r + GAP_PX, top: Math.min(B - h * (W / w), Math.max(T, view.y - (h * (W / w)) / 2)), w });
    } else if (view.x - view.r - GAP_PX - L >= MIN_W) {
      const w = Math.min(W, view.x - view.r - GAP_PX - L);
      setPos({ left: view.x - view.r - GAP_PX - w, top: Math.min(B - h * (W / w), Math.max(T, view.y - (h * (W / w)) / 2)), w });
    }
    // no room beside it either: on a phone's map the strip would lie over the glass and take the
    // hand that turns it, so it waits (its line is said aloud all the same); on a wider map it
    // keeps to the corner of the map, clear of as much of the glass as it can be
    else if (R - L < 600) setPos(null);
    else setPos({ left: view.x > (L + R) / 2 ? L : R - W, top: Math.max(T, B - h) });
  }, [view.x, view.y, view.r, bounds.w, bounds.h, room.top, room.right, room.bottom, room.left, W, line, rows.length, notes.length]);
  return (
    <div ref={ref} className="time-lens-strip" style={{ width: pos?.w ?? W, left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden' }}>
      <p className="time-lens-line">{line}</p>
      {rows.length > 0 && (
        <ul className="time-lens-rows" aria-label="In between">
          {rows.map((r) => (
            <li key={r.id}>
              <button type="button" className="time-lens-row" onClick={() => onOpen(r.id)}>
                <span className="time-lens-row-year tnum">{r.year}</span>
                <span className="time-lens-row-title">{r.title}</span>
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
