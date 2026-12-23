// the year set large over the globe, so time is the first thing you see. when you move it counts
// through the years between, so a step of two years and a leap of two centuries feel different;
// a new era is marked as it begins; and a deliberate step says how much time it covered.
// the year itself is aria-hidden: the shell's live region says the year and title once, after the
// move settles. under it, the era's name is a button that says what the name means, and a quiet
// line names who ruled Rome that year; both are real controls, outside the hidden part

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { useApp } from '../lib/useAppState';
import { DUR, EASE_GLIDE, EASE_LEAVE, motionOK, play, stop } from '../lib/motion';
import { useRulerIndex } from '../lib/rulers';
import { romeGrowsGoing } from '../lib/useRomeGrows';
import { onFilmYear } from '../lib/prelude';
import { timePassed } from '../lib/timeWords';
import { useViewport } from '../lib/useViewport';
import { ERAS } from '../types';

// the button, the line and the note (CaptionNotes.tsx), fetched once the page is at rest: first
// paint draws the year and the era's name as plain words, as it always did
type Notes = typeof import('./CaptionNotes');
let notes: Notes | null = null;

// years on a line with no gap: 1 BCE is 0 and 1 CE is 1, so a count never shows a year 0
const toLine = (y: number) => (y < 0 ? y + 1 : y);
const fromLine = (l: number) => (l <= 0 ? l - 1 : l);

// the year's face, and the mark's, shared with the hidden copy that measures them, so the probe
// measures the light digits the reader sees. a figure set light and tabular: 56px beside the
// reading, 40 on a phone; the mark 22px (0.39 of 56) in limestone at a regular weight
const FACE: CSSProperties = { fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 56, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' };
const FACE_PHONE: CSSProperties = { ...FACE, fontSize: 40 };
const MARK = 'year-mark ml-2 align-baseline text-[0.393em] font-normal tracking-[0]';
const DIGITS = [...'0123456789'];

// the widest of the numbers lo to hi, given each digit's width. the face has no tabular figures and
// no kerning between them (a 1 is two thirds of a 0), so a number is exactly its digits added up
function widestOf(lo: number, hi: number, digit: readonly number[]): number {
  let best = 0;
  for (let n = Math.max(1, lo); n <= hi; n++) {
    let w = 0;
    for (let k = n; k > 0; k = Math.floor(k / 10)) w += digit[k % 10];
    if (w > best) best = w;
  }
  return best;
}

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

export default function YearCaption({ top, left, receded = false, bare }: { top: number; left: number; /** the opening's card is up: the year steps back */ receded?: boolean; /** a row over the map has the place of what stands under the year: all of it in a very short window, or only the rulers' line */ bare?: 'all' | 'ruler' }) {
  const app = useApp();
  const { year, era: eraId } = app.event;
  const era = ERAS.find((e) => e.id === eraId);
  const numRef = useRef<HTMLSpanElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const eraRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const ruleRef = useRef<HTMLSpanElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  // where the time-passed chip sits, while one shows
  const spotRef = useRef<HTMLSpanElement>(null);
  // the year on screen this instant, mid-count included, so a new move counts on from there
  const shown = useRef(year);
  const raf = useRef(0);
  const last = useRef({ era: eraId, at: -Infinity, first: true });
  const [chip, setChip] = useState<{ text: string; key: number } | null>(null);
  // the era's note and the ruler's line belong to the page at rest beside the reader. while Rome
  // grows behind the opening (and on a phone, which has this caption only then) the caption is
  // the bare year and name it always was, and all of it unread
  const side = useViewport().dock === 'side';
  const live = side && !app.opening;
  const face = side ? FACE : FACE_PHONE;
  const [noteOpen, setNoteOpen] = useState(false);
  const eraBtn = useRef<HTMLButtonElement>(null);
  const noteId = useId();
  const ix = useRulerIndex();
  // they come with the rulers' index (at idle), or a little after the page settles without it
  const [N, setN] = useState(notes);
  useEffect(() => {
    if (!live || N) return;
    const t = window.setTimeout(() => void import('./CaptionNotes').then((m) => setN((notes = m)), () => undefined), ix ? 0 : 4000);
    return () => window.clearTimeout(t);
  }, [live, N, ix]);
  const noted = live && N && era ? N : null;

  // react renders the settled year; the count writes over it frame by frame and always ends on it
  const show = (y: number) => {
    shown.current = y;
    const num = String(Math.abs(y));
    const mark = y < 0 ? 'BCE' : 'CE';
    if (numRef.current && numRef.current.textContent !== num) numRef.current.textContent = num;
    if (markRef.current && markRef.current.textContent !== mark) markRef.current.textContent = mark;
  };

  // digits left to their own widths moved the mark and the chip beside them while a count ran (and
  // BCE turning to CE moved the chip again), and the box that only grew let go with a jump as the
  // count landed. so before a count starts it makes room for the widest year it will pass through,
  // and the mark beside it for BCE when it crosses year 0; nothing beside them moves while the
  // digits change. as the count lands the room goes, and the mark and the chip glide in to the year
  const glides = useRef(new WeakMap<Element, Animation>());
  // from where it shows (x0, mid-glide included) to where the layout now puts it
  const glide = (el: HTMLElement | null, x0: number | undefined, ms: number) => {
    if (!el || x0 == null) return null;
    glides.current.get(el)?.cancel();
    const dx = x0 - el.getBoundingClientRect().left;
    if (Math.abs(dx) < 0.5) return null;
    const a = play(el, [{ transform: `translateX(${dx}px)` }, { transform: 'none' }], ms, EASE_GLIDE);
    if (a) glides.current.set(el, a);
    return a;
  };
  const release = () => {
    if (numRef.current) numRef.current.style.minWidth = '';
    if (markRef.current) markRef.current.style.minWidth = '';
  };
  // the mark on its way out to the room a count made, and its gap from the digits at rest
  const out = useRef<{ a: Animation; gap: number } | null>(null);
  const reserve = (from: number, to: number) => {
    out.current = null;
    const num = numRef.current;
    const mark = markRef.current;
    const kids = probeRef.current?.children;
    if (!num || !mark || !kids || kids.length < DIGITS.length + 2) return;
    const x0 = mark.getBoundingClientRect().left;
    // measured each time, all read before anything is written: the face may still have been on
    // its fallback the time before
    const [bce, ce, ...digit] = [DIGITS.length, DIGITS.length + 1, ...DIGITS.keys()].map((i) => kids[i].getBoundingClientRect().width);
    // through year 0 the count shows every year from 1 up to the larger of the two
    const cross = (from < 0) !== (to < 0);
    const lo = cross ? 1 : Math.min(Math.abs(from), Math.abs(to));
    num.style.minWidth = `${widestOf(lo, Math.max(Math.abs(from), Math.abs(to)), digit)}px`;
    mark.style.minWidth = cross ? `${Math.max(bce, ce)}px` : '';
    const a = glide(mark, x0, DUR.quick);
    if (a) out.current = { a, gap: parseFloat(getComputedStyle(mark).marginLeft) || 0 };
  };
  // the first frames of a count can already show a wider year than the one it left (215 BCE to
  // 208 is 10px wider), before the mark has moved. rather than let the digits run into it, they
  // push it: it moves just clear of them, as far as they grew, and glides the rest of the way
  const keepClear = () => {
    const o = out.current;
    const num = numRef.current;
    const mark = markRef.current;
    if (!o || !num || !mark) return;
    if (o.a.playState === 'finished' || o.a.playState === 'idle') {
      out.current = null;
      return;
    }
    const digits = document.createRange();
    digits.selectNodeContents(num);
    const clear = digits.getBoundingClientRect().right + o.gap;
    if (mark.getBoundingClientRect().left < clear - 0.5) {
      const a = glide(mark, clear, DUR.quick);
      out.current = a ? { a, gap: o.gap } : null;
    }
  };
  const settle = () => {
    out.current = null;
    const mark = markRef.current;
    const spot = spotRef.current;
    const m0 = mark?.getBoundingClientRect().left;
    const c0 = spot?.getBoundingClientRect().left;
    release();
    glide(mark, m0, DUR.turn);
    glide(spot, c0, DUR.turn);
  };
  // a cut: everything straight to its place
  const letGo = () => {
    out.current = null;
    for (const el of [markRef.current, spotRef.current]) if (el) glides.current.get(el)?.cancel();
    release();
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // the opening's film runs through its own years (prelude.ts), many a second: they are written
  // straight here, with the room a count has, and the era's name with them. when it ends the
  // caption says the year React has for it again
  const rest = useRef({ year, era: era?.name ?? '' });
  rest.current = { year, era: era?.name ?? '' };
  useLayoutEffect(() => {
    let on = false;
    let widest = 0;
    const named = (text: string) => {
      if (nameRef.current && nameRef.current.textContent !== text) nameRef.current.textContent = text;
    };
    return onFilmYear((y) => {
      if (y == null) {
        if (!on) return;
        on = false;
        show(rest.current.year);
        named(rest.current.era);
        settle();
        return;
      }
      if (!on) {
        on = true;
        cancelAnimationFrame(raf.current);
        raf.current = 0;
        const kids = probeRef.current?.children;
        widest = kids && kids.length >= DIGITS.length ? Math.max(...DIGITS.map((_, i) => kids[i].getBoundingClientRect().width)) : 0;
        if (markRef.current && kids && kids.length >= DIGITS.length + 2) markRef.current.style.minWidth = `${Math.max(kids[DIGITS.length].getBoundingClientRect().width, kids[DIGITS.length + 1].getBoundingClientRect().width)}px`;
      }
      show(y);
      // room for the widest year of as many digits, so the mark beside it holds still while they
      // run and steps in only when a digit goes (room for all four left 114 CE a word apart)
      if (numRef.current) numRef.current.style.minWidth = `${widest * String(Math.abs(y)).length}px`;
      named(ERAS.find((e) => y >= e.start && y < e.end)?.name ?? '');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    // Rome growing behind the opening comes round again (476 back to 509 BCE, then to its rest on
    // 114): a step back there is set, not counted, or the year ran down a thousand years in full
    // ink beside a map that was showing none of them
    const round = romeGrowsGoing() && year < from;
    // how long the year counts: a new era's name waits for it, so it never stands under a year of
    // the era before ('900 BCE, Early Republic' on the way from 1000 to 509)
    let counting = 0;
    if (quick || brisk || round || !motionOK() || from === year) {
      show(year);
      letGo();
      // a new era's name that was waiting for a count this step cut short shows at once. stop()
      // knows what play() began on them: asking the elements (getAnimations) made the browser work
      // out every style on the page first, on each step of a held key
      if (quick) for (const el of [eraRef.current, ruleRef.current]) stop(el);
    } else {
      const a = toLine(from);
      const b = toLine(year);
      const ms = countMs(b - a);
      counting = ms;
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.max(0, Math.min(1, (t - t0) / ms));
        show(fromLine(Math.round(a + (b - a) * (1 - (1 - p) ** 3))));
        keepClear();
        if (p < 1) raf.current = requestAnimationFrame(tick);
        else {
          raf.current = 0;
          settle();
        }
      };
      show(from);
      // the room is made from where things show now: a count this one cut short hands its room
      // on, and the mark glides from there rather than jumping
      reserve(from, year);
      raf.current = requestAnimationFrame(tick);
    }

    if (eraId !== prev.era && !quick) {
      play(eraRef.current, [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], 300, EASE_GLIDE, counting);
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
        'linear',
        counting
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
    <>
      {/* on the land, under its names (index.css, .gl-labels) */}
      <div aria-hidden="true" className={`year-dusk pointer-events-none absolute z-0 ${side ? '' : 'is-phone'}`} style={{ top, left }} />
      {/* over the path's bar while the note is open, so the note is never under it */}
      <div className={`stage-caption pad-x-safe pointer-events-none absolute z-10 select-none ${receded ? 'is-receded' : ''} ${bare === 'all' ? 'is-bare' : bare === 'ruler' ? 'no-ruler' : ''} ${side ? '' : 'is-phone'}`} style={{ top, left, zIndex: noted && noteOpen ? 35 : undefined }} aria-hidden={noted ? undefined : true}>
        <div className="relative w-fit" aria-hidden="true">
          <div className="tnum whitespace-nowrap leading-none text-ink" style={face}>
            {/* year-face: the digits lit from above, fading down (shell.css) */}
            <span ref={numRef} className="year-face inline-block">
              {Math.abs(year)}
            </span>
            {/* a box of its own, so it can keep room for BCE and glide */}
            <span ref={markRef} className={`inline-block ${MARK}`}>
              {year < 0 ? 'BCE' : 'CE'}
            </span>
          </div>
          {chip && <Passed key={chip.key} text={chip.text} spot={spotRef} onDone={() => setChip((c) => (c?.key === chip.key ? null : c))} />}
        </div>
        <div ref={eraRef} className="era-line relative mt-1.5 w-fit text-[13px] font-medium leading-[1.2] tracking-[-0.005em] text-ink/85">
          {noted && era ? <noted.EraName era={era} open={noteOpen} noteId={noteId} btn={eraBtn} onToggle={() => setNoteOpen((o) => !o)} /> : <span ref={nameRef}>{era?.name}</span>}
          <span ref={ruleRef} className="era-rule" />
        </div>
        {noted && era && (
          <noted.Under
            era={era}
            open={noteOpen}
            noteId={noteId}
            btn={eraBtn}
            ruled={ix?.ruledIn(year) ?? null}
            at={app.index}
            onClose={() => setNoteOpen(false)}
            onRuler={app.openRulers}
          />
        )}
      </div>
      {/* every digit and both marks in the caption's face, unseen, measured before a count. outside
          the caption, so its text is never read as part of the year */}
      <span ref={probeRef} className="year-probe tnum" style={face} aria-hidden="true">
        {DIGITS.map((d) => (
          <span key={d}>{d}</span>
        ))}
        <span className={MARK}>BCE</span>
        <span className={MARK}>CE</span>
      </span>
    </>
  );
}

// how much time the step covered, beside the BCE/CE mark: it rises in, stays long enough to read,
// and goes. under reduced motion it simply shows, a little longer, and goes. its place (spot) is
// the caption's to move, its face its own: one element each, so a glide never cancels the entrance
function Passed({ text, spot, onDone }: { text: string; spot: RefObject<HTMLSpanElement | null>; onDone: () => void }) {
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
    <span ref={spot} className="year-passed-at absolute left-full ml-2.5">
      <span ref={ref} className="year-passed tnum block whitespace-nowrap text-[11px] font-medium leading-none">
        {text}
      </span>
    </span>
  );
}
