// the year set large over the globe, so time is the first thing you see. when you move it counts
// through the years between, so a step of two years and a leap of two centuries feel different;
// a new era is marked as it begins; and a deliberate step says how much time it covered.
// aria-hidden: the shell's live region says the year and title once, after the move settles

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '../lib/useAppState';
import { DUR, EASE_GLIDE, EASE_LEAVE, motionOK, play } from '../lib/motion';
import { timePassed } from '../lib/timeWords';
import { ERAS } from '../types';

// years on a line with no gap: 1 BCE is 0 and 1 CE is 1, so a count never shows a year 0
const toLine = (y: number) => (y < 0 ? y + 1 : y);
const fromLine = (l: number) => (l <= 0 ? l - 1 : l);

/** how long the count runs: 260 ms up to ten years, rising with the log of the distance to 700 ms at five hundred */
export function countMs(years: number): number {
  const n = Math.abs(years);
  if (n <= 10) return 260;
  if (n >= 500) return DUR.tell;
  return Math.round(260 + (DUR.tell - 260) * (Math.log(n / 10) / Math.log(50)));
}

/** an era as a sentence names it: 'the Principate', 'the Regal period' */
export function eraPhrase(name: string): string {
  return /al$/.test(name) ? `the ${name} period` : `the ${name}`;
}

// steps closer together than this are a scrub or a held key: no count, no marks. the cadence hook
// in motion.ts uses the same gap, but hears a quick step one render late, and by then the count
// would have begun
const QUICK_MS = 350;

const RULE_MS = 1300;

export default function YearCaption({ top, left }: { top: number; left: number }) {
  const app = useApp();
  const { year, era: eraId } = app.event;
  const era = ERAS.find((e) => e.id === eraId);
  const numRef = useRef<HTMLSpanElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const eraRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLSpanElement>(null);
  // the year on screen this instant, mid-count included, so a new move counts on from there
  const shown = useRef(year);
  const raf = useRef(0);
  const last = useRef({ era: eraId, at: -Infinity, first: true });
  const [chip, setChip] = useState<{ text: string; key: number } | null>(null);

  // react renders the settled year; the count writes over it frame by frame and always ends on it
  const show = (y: number) => {
    shown.current = y;
    const num = String(Math.abs(y));
    const mark = y < 0 ? 'BCE' : 'CE';
    if (numRef.current && numRef.current.textContent !== num) numRef.current.textContent = num;
    if (markRef.current && markRef.current.textContent !== mark) markRef.current.textContent = mark;
  };

  // the face has no tabular figures (a 1 is two thirds the width of a 0), so digits left to their
  // own widths shook the mark and the chip beside them on every frame of a count. while it counts
  // the digits' box only grows (the mark moves out for a wider number, never back), and it lets
  // go when the count lands
  const held = useRef(0);
  const hold = () => {
    const el = numRef.current;
    if (!el) return;
    const text = document.createRange();
    text.selectNodeContents(el);
    const w = text.getBoundingClientRect().width;
    if (w <= held.current) return;
    held.current = w;
    el.style.minWidth = `${w}px`;
  };
  const letGo = () => {
    held.current = 0;
    if (numRef.current) numRef.current.style.minWidth = '';
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // a layout effect, so the old year is back on screen before the new one can paint
  useLayoutEffect(() => {
    const prev = last.current;
    const now = performance.now();
    // first paint shows the year as it is, and isn't a move: the first step after it (or after a
    // remount, when the dock changes) is never taken for a quick one
    last.current = { era: eraId, at: prev.first ? -Infinity : now, first: false };
    if (prev.first) return;
    const quick = now - prev.at < QUICK_MS;
    const brisk = app.playing && app.playMs <= 2500;

    cancelAnimationFrame(raf.current);
    raf.current = 0;
    const from = shown.current;
    if (quick || brisk || !motionOK() || from === year) {
      show(year);
      letGo();
    } else {
      const a = toLine(from);
      const b = toLine(year);
      const ms = countMs(b - a);
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.max(0, Math.min(1, (t - t0) / ms));
        show(fromLine(Math.round(a + (b - a) * (1 - (1 - p) ** 3))));
        if (p < 1) {
          hold();
          raf.current = requestAnimationFrame(tick);
        } else {
          letGo();
          raf.current = 0;
        }
      };
      show(from);
      // from the width on screen: the last year's, or as far as a count this one cut short had grown
      hold();
      raf.current = requestAnimationFrame(tick);
    }

    if (eraId !== prev.era && !quick) {
      play(eraRef.current, [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], 300, EASE_GLIDE);
      // the rule draws, holds while the eye finds it, and goes. at rest it is invisible
      play(
        ruleRef.current,
        [
          { transform: 'scaleX(0)', opacity: 1, easing: EASE_GLIDE },
          { transform: 'scaleX(1)', opacity: 1, offset: 300 / RULE_MS },
          { transform: 'scaleX(1)', opacity: 1, offset: 900 / RULE_MS, easing: 'ease-in' },
          { transform: 'scaleX(1)', opacity: 0 },
        ],
        RULE_MS,
        'linear'
      );
    }

    // only a deliberate single step gets the chip: a jump says what changed in the reader, and
    // during play it would flicker every few seconds. a new move replaces it
    const fromYear = app.events[app.arrival.from]?.year;
    const text = !quick && app.arrival.by === 'step' && !app.playing && fromYear != null ? timePassed(fromYear, year) : '';
    setChip(text ? { text, key: app.index } : null);
    // keyed on the move; the rest is read as it stands when it happens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.index]);

  return (
    <div className="stage-caption pad-x-safe pointer-events-none absolute z-10 select-none" style={{ top, left }} aria-hidden="true">
      <div className="relative w-fit">
        <div className="tnum whitespace-nowrap leading-none text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 44, letterSpacing: '-0.02em' }}>
          <span ref={numRef} className="inline-block">
            {Math.abs(year)}
          </span>
          <span ref={markRef} className="ml-1.5 align-[0.35em] text-[0.36em] font-medium tracking-[0.12em] text-ink-dim">
            {year < 0 ? 'BCE' : 'CE'}
          </span>
        </div>
        {chip && <Passed key={chip.key} text={chip.text} onDone={() => setChip((c) => (c?.key === chip.key ? null : c))} />}
      </div>
      <div ref={eraRef} className="relative mt-1.5 w-fit text-[10.5px] uppercase tracking-[0.2em] text-ink/80">
        {era?.name}
        <span ref={ruleRef} className="era-rule" />
      </div>
    </div>
  );
}

// how much time the step covered, beside the BCE/CE mark: it rises in, stays long enough to read,
// and goes. under reduced motion it simply shows, a little longer, and goes
function Passed({ text, onDone }: { text: string; onDone: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const el = ref.current;
    const moving = motionOK();
    play(el, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], DUR.move, EASE_GLIDE);
    const t = window.setTimeout(
      () => {
        if (!el || !moving) return done.current();
        // at rest it would be visible again for a frame between the fade ending and the unmount
        el.style.opacity = '0';
        const a = play(el, [{ opacity: 1 }, { opacity: 0 }], DUR.quick, EASE_LEAVE);
        if (a) a.finished.then(() => done.current(), () => undefined);
        else done.current();
      },
      moving ? 1600 : 2000
    );
    return () => window.clearTimeout(t);
  }, []);
  return (
    <span ref={ref} className="year-passed tnum absolute left-full ml-2.5 whitespace-nowrap text-[11px] leading-none text-ink-dim">
      {text}
    </span>
  );
}
