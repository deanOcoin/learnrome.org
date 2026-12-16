// the time lens's rim: a thin ring over the globe with its year on it. the glass itself is drawn
// by the engine (applyLens); this is only what a hand and the keyboard hold. a drag on the glass
// moves it (captured, so the globe under it never turns), the wheel or the two steps on the year
// change its year a change of the map at a time, Escape closes it

import { useEffect, useRef } from 'react';
import { formatYear } from '../types';

export interface LensState {
  x: number;
  y: number;
  r: number;
  /** the event whose map the glass shows */
  index: number;
}

interface Props {
  lens: LensState;
  year: number;
  /** the year on screen, for the words a screen reader hears */
  nowYear: number;
  bounds: { w: number; h: number };
  onMove: (x: number, y: number) => void;
  /** a change of the map earlier (-1) or later (1) */
  onStep: (d: -1 | 1) => void;
  onClose: () => void;
}

// a wheel's travel, in px, that makes one step: a trackpad sends many small deltas
const WHEEL_STEP = 60;

export function TimeLens({ lens, year, nowYear, bounds, onMove, onStep, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const wheel = useRef(0);
  const cb = useRef({ onStep, onMove, onClose, lens, bounds });
  cb.current = { onStep, onMove, onClose, lens, bounds };

  // native and not passive: the page must not scroll or zoom under the glass
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      wheel.current += e.deltaY;
      if (Math.abs(wheel.current) >= WHEEL_STEP) {
        cb.current.onStep(wheel.current > 0 ? -1 : 1);
        wheel.current = 0;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const clampTo = (x: number, y: number) => {
    const { w, h } = cb.current.bounds;
    const m = cb.current.lens.r * 0.4;
    return [Math.min(w - m, Math.max(m, x)), Math.min(h - m, Math.max(m, y))] as const;
  };

  return (
    <div
      ref={ref}
      className="time-lens"
      style={{ left: lens.x - lens.r, top: lens.y - lens.r, width: lens.r * 2, height: lens.r * 2 }}
      role="group"
      tabIndex={0}
      aria-label={`Time lens: the map of ${formatYear(year)} inside the circle, ${formatYear(nowYear)} around it. Arrow keys move it, Page Up and Page Down change its year, Escape closes it.`}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, dx: e.clientX - lens.x, dy: e.clientY - lens.y };
        e.currentTarget.classList.add('time-lens-held');
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const [x, y] = clampTo(e.clientX - d.dx, e.clientY - d.dy);
        onMove(x, y);
      }}
      onPointerUp={(e) => {
        if (drag.current?.id !== e.pointerId) return;
        drag.current = null;
        e.currentTarget.classList.remove('time-lens-held');
      }}
      onPointerCancel={(e) => {
        drag.current = null;
        e.currentTarget.classList.remove('time-lens-held');
      }}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 48 : 12;
        const move = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] } as Record<string, [number, number]>)[e.key];
        if (move) {
          const [x, y] = clampTo(lens.x + move[0], lens.y + move[1]);
          onMove(x, y);
        } else if (e.key === 'PageUp' || e.key === '[') onStep(-1);
        else if (e.key === 'PageDown' || e.key === ']') onStep(1);
        else if (e.key === 'Escape') onClose();
        else return;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div className="time-lens-year">
        <button type="button" className="time-lens-step" aria-label="An earlier map" onClick={() => onStep(-1)}>
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M7.5 2.5 4 6l3.5 3.5" />
          </svg>
        </button>
        <span className="tnum">{formatYear(year)}</span>
        <button type="button" className="time-lens-step" aria-label="A later map" onClick={() => onStep(1)}>
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M4.5 2.5 8 6l-3.5 3.5" />
          </svg>
        </button>
      </div>
      <button type="button" className="time-lens-close" aria-label="Close the time lens" onClick={onClose}>
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 3l6 6M9 3 3 9" />
        </svg>
      </button>
    </div>
  );
}
