// the reading surface beside the globe. a sheet of glass you can fold away to the margin when
// you want the planet to yourself; folded, it keeps the date and the title in view

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useApp } from '../lib/useAppState';
import { DUR, EASE_GLIDE, EASE_LEAVE, motionOK, play, useStepCadence } from '../lib/motion';
import { formatEventRange, formatYear, type RomeEvent } from '../types';
import { readingKey, usePauseOnRead, useNewReadingAtTop } from './BottomSheet';
import { ArrowGlyph } from './ui';
import WayBack from './WayBack';

/** the folded reader's widest; the tour bar keeps clear of it */
export const FOLDED_W = 320;

interface Props {
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  style?: React.CSSProperties;
}

type Leaving = 'aside' | 'card' | null;

export default function SideReader({ open, onToggle, children, style }: Props) {
  const app = useApp();
  const foldRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const asideRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // folding: whatever was on screen stays one beat longer while it goes, so the panel can gather
  // into its card and grow back out of it. decided while rendering, so the panel never unmounts
  // for a frame between the two (a remount would lose its place and its focus)
  const [shown, setShown] = useState<{ open: boolean; leaving: Leaving }>({ open, leaving: null });
  if (shown.open !== open) setShown({ open, leaving: motionOK() ? (open ? 'card' : 'aside') : null });
  const leaving = shown.open === open ? shown.leaving : null;
  useEffect(() => {
    if (!shown.leaving) return;
    const t = window.setTimeout(() => setShown((s) => ({ ...s, leaving: null })), shown.leaving === 'aside' ? DUR.turn : 120);
    return () => window.clearTimeout(t);
  }, [shown]);
  // a leaving panel or card keeps the place it had; the shell has already moved on to the other
  const kept = useRef({ open: style, folded: style });
  if (open) kept.current.open = style;
  else kept.current.folded = style;

  // the state last shown, not a has-run flag: react's dev mode runs this twice on mount, and the
  // first paint mustn't play the opening
  const shownOpen = useRef(shown.open);
  useLayoutEffect(() => {
    if (shownOpen.current === shown.open) return;
    shownOpen.current = shown.open;
    if (shown.open) {
      play(cardRef.current, [{ opacity: 1 }, { opacity: 0 }], 120, EASE_LEAVE);
      play(asideRef.current, [{ opacity: 0.4, transform: 'translateX(16px) scale(0.985)' }, { opacity: 1, transform: 'none' }], DUR.turn, EASE_GLIDE);
    } else {
      play(asideRef.current, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(24px) scale(0.98)' }], DUR.turn, EASE_LEAVE);
      play(cardRef.current, [{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }], DUR.quick, EASE_GLIDE, 60);
    }
  }, [shown.open]);

  // folding swaps one button for another; keep keyboard focus on whichever is there now. the one
  // going away is inert while it leaves, so focus still inside it counts as lost
  const focusedFor = useRef(open);
  // folded by H with the keyboard on nothing in particular: nothing was lost, so nothing is moved
  const keyFromPage = useRef(false);
  useEffect(() => {
    if (focusedFor.current === open) return;
    focusedFor.current = open;
    const fromPage = keyFromPage.current;
    keyFromPage.current = false;
    if (fromPage) return;
    const a = document.activeElement;
    const gone = open ? cardRef.current : asideRef.current;
    if (!a || a === document.body || gone?.contains(a)) (open ? foldRef : openRef).current?.focus();
  }, [open]);

  // H folds the panel and brings it back, for a presenter who wants the globe whole. the same
  // guards as the app's own keys: never from a field, a dialog, or search on its way in
  const toggleRef = useRef(onToggle);
  toggleRef.current = onToggle;
  const paletteRef = useRef(app.showPalette);
  paletteRef.current = app.showPalette;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== 'h' && e.key !== 'H') || e.repeat || e.altKey || e.metaKey || e.ctrlKey) return;
      if ((e.target as Element | null)?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      if (paletteRef.current || document.querySelector('[aria-modal="true"]')) return;
      keyFromPage.current = !document.activeElement || document.activeElement === document.body;
      toggleRef.current();
      // a toggle that changed nothing mustn't leave its mark on the next one
      window.setTimeout(() => (keyFromPage.current = false), 0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const { onPath, prev, next, go } = useNeighbours();
  // the scroller remounts with the panel, so it is kept as state: what watches it follows
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const scrollerRef = useCallback((el: HTMLDivElement | null) => {
    scrollRef.current = el;
    setScroller(el);
  }, []);
  useNewReadingAtTop(scrollRef);
  usePauseOnRead(scroller);

  // the strip at the top of the reading: the year and title on the panel's own surface, both at
  // once, when half the heading has gone up under it. not before: the rows above the heading are
  // still being read until then, and the fold button has a surface of its own for them to pass under
  const stripRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLButtonElement>(null);
  useReadingProgress(scroller, barRef, stripRef);
  const heading = useHeadingPlace(scroller, stripRef);
  const titled = heading.place === 'gone';
  const onEvent = !app.selectedRegion && !app.selectedPolity;
  const title = onEvent ? app.event.title : heading.text;
  const toTop = () => {
    const el = scrollRef.current;
    if (!el) return;
    // the strip is about to hide the button: the reading keeps the focus, as a click in it would
    el.focus({ preventScroll: true });
    el.scrollTo({ top: 0, behavior: motionOK() ? 'smooth' : 'auto' });
  };
  // the same when the heading comes back some other way (Home, Page Up): the title goes inert, and
  // focus left on it would fall to the page, where Space starts playback
  useLayoutEffect(() => {
    if (!titled && titleRef.current && titleRef.current === document.activeElement) scrollRef.current?.focus({ preventScroll: true });
  }, [titled]);

  // the end of a path is the recap under its last stop. pressed from the keyboard (a click with no
  // pointer, detail 0), focus goes with the eyes to its first stop, so the next Tab walks the recap
  // rather than starting over at the top of the entry. a click leaves it in the reading, as a click
  // in the text would: Space there reads on
  const toRecap = (e: React.MouseEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    const recap = el.querySelector<HTMLElement>('[data-tour-recap]');
    const behavior = motionOK() ? 'smooth' : 'auto';
    if (recap) recap.scrollIntoView({ behavior, block: 'start' });
    else el.scrollTo({ top: el.scrollHeight, behavior });
    const first = e.detail === 0 ? recap?.querySelector<HTMLElement>('button, [href]') : null;
    (first ?? el).focus({ preventScroll: true });
  };

  const card = (!open || leaving === 'card') && (
    <div
      ref={cardRef}
      className={`reader-card pointer-events-auto absolute z-20 flex flex-col items-end ${open ? 'reader-leaving' : ''}`}
      style={open ? kept.current.folded : style}
      inert={open}
      aria-hidden={open || undefined}
    >
      {/* folded, the entry is still the page's heading for a screen reader, which jumps by them;
          the eye has the card's own title */}
      <h1 className="sr-only">{app.event.title}</h1>
      <button
        ref={openRef}
        type="button"
        onClick={onToggle}
        className="reader-card-btn reader-plane group flex items-center gap-3 py-2.5 pl-4 pr-3 text-left"
        style={{ maxWidth: FOLDED_W }}
        aria-label={`${formatYear(app.event.year)}, ${app.event.title}. Read: open the reading panel`}
      >
        <span className="min-w-0">
          <span className="tnum block text-[11px] font-semibold text-accent">{formatYear(app.event.year)}</span>
          {/* a long title takes a second line rather than being cut at the card's width */}
          <span className="reader-title line-clamp-2 text-balance text-[14px] leading-[1.25] text-ink">{app.event.title}</span>
        </span>
        {/* the border stays (transparent, lit by reader-shell.css): the pill keeps its size */}
        <span className="reader-card-read ml-1 flex h-8 shrink-0 items-center gap-1 rounded-full border px-2.5 text-[11.5px] font-medium">
          Read
          <ArrowGlyph dir="left" size={10} />
        </span>
      </button>
      {/* folded away is when the reader is out on the globe, and still needs the way back */}
      <WayBack compact className="reader-card-back reader-plane mt-1.5 pl-3.5 pr-1" />
    </div>
  );

  // not a landmark of its own: the reading is the page's main one (below), and its scroller names it
  const aside = (open || leaving === 'aside') && (
    <div
      ref={asideRef}
      className={`reader-aside pointer-events-auto absolute z-20 flex flex-col overflow-hidden ${open ? '' : 'reader-leaving'}`}
      style={open ? style : kept.current.open}
      inert={!open}
      aria-hidden={!open || undefined}
    >
      {/* first in the tab order, drawn over the strip's right end, on a small surface of its own */}
      <button
        ref={foldRef}
        type="button"
        onClick={onToggle}
        className="reader-fold btn-ghost hit absolute right-1 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full text-ink-dim short:top-1"
        aria-label="Fold the reading panel away"
        title="Fold away, keep the globe (H)"
      >
        <FoldGlyph />
      </button>
      {/* above the reading, never scrolled away with it: the way back to the reader's place while
          the panel shows anything else. it ends short of the fold button, which sits over its end */}
      <WayBack className="pl-5 pr-14" />
      {/* focusable so Space, Page Down and End scroll the reading, and a click in the prose
          leaves focus here rather than on the page, where those keys step the story */}
      <div
        ref={scrollerRef}
        tabIndex={0}
        role="region"
        aria-label="Reading"
        data-reader-scroll=""
        className="reader-scroll scroll-slim fade-b min-h-0 flex-1 overflow-y-auto px-6 pb-6"
      >
        {/* no height of its own: the reading scrolls under it and nothing moves when it shows */}
        <div className="sticky top-0 z-10 -mx-6 h-0">
          <div
            ref={stripRef}
            className="reader-strip"
            data-titled={titled || undefined}
            // a reading without a heading falls back on anything being scrolled under the strip
            data-headless={heading.place === 'none' || undefined}
            // a new reading starts as it stands, not fading out of the last one's place
            data-instant={heading.instant || undefined}
          >
            <div className="reader-strip-back" aria-hidden="true">
              <span ref={barRef} className="reader-progress" />
            </div>
            {/* out of the tab order: it comes and goes with the scroll, it sat first in the reading
                ahead of everything else, and Home does the same from anywhere in it. a focus that
                does reach it (a screen reader's) leaves the reading where it is (its scroll-margin) */}
            <button ref={titleRef} type="button" tabIndex={-1} onClick={toTop} inert={!titled} className="reader-strip-title" aria-label={`Back to the top of ${title}`}>
              {onEvent && (
                <>
                  <span className="tnum shrink-0 text-[12px] font-semibold text-accent">{formatYear(app.event.year)}</span>
                  <span className="reader-strip-dot shrink-0" aria-hidden="true" />
                </>
              )}
              <span className="reader-title min-w-0 truncate text-[15px] text-ink">{title}</span>
            </button>
          </div>
        </div>
        <div className="pt-4 short:pt-3">{children}</div>
      </div>
      {/* a landscape phone has no height to spare, and the timeline dock's arrows do the same job.
          the same height on every event: titles get two lines and the box doesn't follow them.
          not under a region's or a power's history: Before and Next there stepped an event the
          panel wasn't showing, under a heading that named something else */}
      {onEvent && (
        <nav className="reader-foot @container flex shrink-0 items-stretch border-t text-[12px] short:hidden" aria-label={onPath ? 'Neighboring stops' : 'Neighboring events'}>
          <StepButton dir={-1} onPath={onPath} event={prev} onClick={() => go(-1)} />
          <span className="reader-foot-div w-px" aria-hidden="true" />
          {/* the recap lives under the last stop's reading, in Full */}
          <StepButton dir={1} onPath={onPath} event={next} onClick={() => go(1)} onEnd={app.depth === 'full' ? toRecap : undefined} />
        </nav>
      )}
    </div>
  );

  // the card under the panel: a panel leaving gathers over the card it becomes. both are the page's
  // main landmark, open or folded, so a screen reader's jump to it lands on the entry. it draws
  // nothing: both are placed by the shell, absolutely
  return (
    <main>
      {card}
      {aside}
    </main>
  );
}

/** a panel with its column at the right: the panel folds, rather than an arrow that reads as next */
function FoldGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="0.75" y="1.75" width="12.5" height="10.5" rx="2.4" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8.6 2v10" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8.6 2.4H11a1.6 1.6 0 0 1 1.6 1.6v6a1.6 1.6 0 0 1-1.6 1.6H8.6z" fill="currentColor" opacity=".3" />
    </svg>
  );
}

/**
 * where Before and Next go. on a tour, and standing on one of its stops, they walk the path;
 * anywhere else they go to the neighbouring event the arrows would, skipping whatever the
 * theme filter hides. the phone sheet's arrows can share this
 */
export function useNeighbours(from?: number | null): { onPath: boolean; prev: RomeEvent | null; next: RomeEvent | null; go: (dir: 1 | -1) => void } {
  const app = useApp();
  if (app.tour && app.tourPos >= 0) {
    const stop = (p: number) => (p >= 0 && p < app.tourSteps.length ? app.events[app.tourSteps[p]] : null);
    return { onPath: true, prev: stop(app.tourPos - 1), next: stop(app.tourPos + 1), go: (dir) => app.tourStep(dir) };
  }
  // from: the entry the timeline shows, where that is not the reader's own (the opening's run)
  const near = (dir: 1 | -1) => {
    let i = (from ?? app.index) + dir;
    while (i >= 0 && i < app.events.length && app.visibleSet && !app.visibleSet.has(i)) i += dir;
    return i >= 0 && i < app.events.length ? app.events[i] : null;
  };
  return { onPath: false, prev: near(-1), next: near(1), go: (dir) => app.step(dir) };
}

/**
 * one end of the footer: the event or stop that way, or what is there instead. always the same
 * button, whatever it says: a cell swapped for another element takes the focus with it, so a key
 * that turned 'Next stop' into the end of the path, or Full into Short, left the reader on the
 * page, where Space starts playback. an end with nowhere to go is aria-disabled rather than
 * disabled for the same reason: a disabled button drops its focus too
 */
function StepButton({ dir, onPath, event, onClick, onEnd }: { dir: 1 | -1; onPath: boolean; event: RomeEvent | null; onClick: () => void; onEnd?: (e: React.MouseEvent) => void }) {
  if (onPath && !event) {
    const end = dir > 0 ? onEnd : undefined;
    return end ? (
      <button
        type="button"
        onClick={end}
        className="reader-step reader-step-next group flex min-h-[64px] min-w-0 flex-1 items-center justify-end gap-2 px-4 text-right text-ink-dim transition-colors hover:text-ink"
      >
        <span className="font-medium">
          End of the path
          <span className="sr-only">, go to the recap</span>
        </span>
        <span className="reader-step-arrow reader-step-down">
          <ArrowGlyph dir="down" />
        </span>
      </button>
    ) : (
      <button type="button" aria-disabled="true" className={`reader-step flex min-h-[64px] min-w-0 flex-1 items-center px-4 font-medium text-ink-dim ${dir > 0 ? 'justify-end text-right' : 'text-left'}`}>
        {dir > 0 ? 'End of the path' : 'Start of the path'}
      </button>
    );
  }
  const label = event ? event.title : dir < 0 ? 'The beginning' : 'The end';
  return (
    <button
      type="button"
      onClick={event ? onClick : undefined}
      aria-disabled={!event || undefined}
      // on a path this is its Next (the bar over the globe has none): where a path begun from the
      // keyboard puts the focus (TourBar)
      data-path-next={onPath && dir > 0 ? '' : undefined}
      title={`${dir < 0 ? (onPath ? 'Previous stop' : 'Previous event') : onPath ? 'Next stop' : 'Next event'} (${dir < 0 ? '←' : '→'})`}
      // no min-w-0: half the foot each, but never narrower than its own dates
      className={`reader-step ${dir < 0 ? 'reader-step-prev' : 'reader-step-next'} group flex min-h-[64px] flex-1 items-start gap-1.5 px-3 py-[11px] @min-[360px]:gap-2 @min-[360px]:px-4 ${dir > 0 ? 'flex-row-reverse text-right' : 'text-left'}`}
    >
      {/* a cell with nowhere to go dims what it says, not itself: a focus ring on it stays strong */}
      <span className={`reader-step-arrow shrink-0 self-center ${event ? '' : 'opacity-35'}`}>
        <ArrowGlyph dir={dir < 0 ? 'left' : 'right'} />
      </span>
      <span className={`min-w-0 ${event ? '' : 'opacity-35'}`}>
        {/* the word whole or not at all: cut, it read 'Previ...', and in a reading under 340px (a
            window zoomed to 200%) two of them ran past its edge, so there the arrow says it. plain
            words in the footer's own small type: 'Previous · 217 BCE', the word a step stronger than
            its year; an entry that runs over years says its span, so Cannae's next reads 215–211 BCE
            and not 215 alone. on a path 'Previous stop' where there is room for two of those and
            their spans (408px) */}
        <span className={`tnum flex gap-1 whitespace-nowrap text-[11.5px] leading-[1.35] text-ink-dim ${dir > 0 ? 'justify-end' : ''}`}>
          <span className={`font-medium text-ink/80 ${event ? '@max-[340px]:sr-only' : ''}`}>
            {dir < 0 ? 'Previous' : 'Next'}
            {onPath && <span className="hidden @min-[408px]:inline"> stop</span>}
          </span>
          {event && (
            <span>
              <span className="@max-[340px]:hidden">· </span>
              {formatEventRange(event)}
            </span>
          )}
        </span>
        {/* two lines, so the next title can be read whole before it's chosen, balanced so the
            second is never one word on its own; a third for the few that need one (cut at two, a
            title set to the right lost its end with no ellipsis to say so) */}
        <span className="mt-0.5 line-clamp-3 text-balance text-[12.5px] font-medium leading-[1.3] text-ink">{label}</span>
      </span>
    </button>
  );
}

type HeadingPlace = 'shown' | 'gone' | 'below' | 'none';

/**
 * where the reading's main heading ([data-reader-title]) stands in its scroller, against the
 * strip's foot (or the scroller's top): 'shown', 'gone' once more than half of it has gone up
 * under it, 'below' while more than half of it is still under the visible part (a sheet at a peek
 * or dragged part way down, or a reading with a lot above its heading), or 'none' when it has
 * no heading. half, so the title is never nowhere: it hands over while the heading can still be
 * read. follows the heading as the reading changes under it, and gives its text. `instant` while a
 * new reading settles and while the steps come fast: what follows the place should change at once
 * then, not fade out of the last reading
 */
export function useHeadingPlace(scroller: HTMLElement | null, strip?: RefObject<HTMLElement | null>): { place: HeadingPlace; text: string; instant: boolean } {
  const app = useApp();
  const reading = readingKey(app);
  const fast = useStepCadence(app.index) === 'fast';
  const [state, setState] = useState<{ place: HeadingPlace; text: string; fresh: boolean }>({ place: 'shown', text: '', fresh: false });
  // the observer and the heading it watches, so a new reading can ask it again
  const watching = useRef<{ io: IntersectionObserver | null; h: Element | null }>({ io: null, h: null });
  useEffect(() => {
    if (!scroller) return;
    const w: { io: IntersectionObserver | null; h: Element | null } = { io: null, h: null };
    watching.current = w;
    const attach = () => {
      const h = scroller.querySelector('[data-reader-title]');
      const text = h?.textContent?.trim() ?? '';
      setState((s) => (s.text === text ? s : { ...s, text }));
      if (h === w.h) return;
      w.io?.disconnect();
      w.io = null;
      w.h = h;
      if (!h) {
        setState((s) => ({ ...s, place: 'none', text: '' }));
        return;
      }
      const inset = strip?.current?.offsetHeight ?? 0;
      w.io = new IntersectionObserver(
        (entries) => {
          // the latest: a new reading asks again while an older answer may still be queued
          const e = entries[entries.length - 1];
          const top = e.rootBounds?.top ?? 0;
          const up = e.boundingClientRect.top < top - 0.5;
          const place: HeadingPlace = e.intersectionRatio >= 0.5 ? 'shown' : up ? 'gone' : 'below';
          setState((s) => (s.place === place ? s : { ...s, place }));
        },
        { root: scroller, rootMargin: `-${inset}px 0px 0px 0px`, threshold: [0, 0.5] }
      );
      w.io.observe(h);
    };
    attach();
    // a new reading brings a new heading (a history's, an event's), and a region's name can change
    const mo = new MutationObserver(attach);
    mo.observe(scroller, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['data-reader-title'] });
    return () => {
      mo.disconnect();
      w.io?.disconnect();
      if (watching.current === w) watching.current = { io: null, h: null };
    };
  }, [scroller, strip]);

  // a new reading (or the reader opened again, on a new scroller) starts with its heading in view,
  // set before it is painted: the observer would only say so a frame or two later, and the last
  // reading's title would sit over the new heading meanwhile. a reading put back where it was
  // read (Back, the way back from a history) is gone again as soon as the observer, asked afresh,
  // answers
  const was = useRef({ reading, scroller });
  useLayoutEffect(() => {
    const prev = was.current;
    was.current = { reading, scroller };
    if (prev.reading === reading && prev.scroller === scroller) return;
    setState((s) => ({ ...s, place: s.place === 'none' ? 'none' : 'shown', fresh: true }));
    const { io, h } = watching.current;
    if (io && h?.isConnected) {
      io.unobserve(h);
      io.observe(h);
    }
    const raf = requestAnimationFrame(() => setState((s) => (s.fresh ? { ...s, fresh: false } : s)));
    return () => cancelAnimationFrame(raf);
  }, [reading, scroller]);
  return { place: state.place, text: state.text, instant: state.fresh || fast };
}

// the air over a heading: a few px of scroll (a sheet pulled to full leaves some over) only take
// that up, and a fade then dimmed a title nothing had covered
const HEAD_AIR = 12;

/**
 * how far through the reading the reader is, drawn as a hairline's scaleX. written straight to
 * the element from a scroll listener, one frame at a time, never through React state. `flag`
 * gets data-scrolled once the text itself has reached the top
 */
export function useReadingProgress(scroller: HTMLElement | null, bar: RefObject<HTMLElement | null>, flag?: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!scroller) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const range = scroller.scrollHeight - scroller.clientHeight;
      const p = range > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / range)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      flag?.current?.toggleAttribute('data-scrolled', scroller.scrollTop > HEAD_AIR);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    scroller.addEventListener('scroll', schedule, { passive: true });
    // the text arriving changes how far there is to go
    const ro = new ResizeObserver(schedule);
    ro.observe(scroller);
    for (const c of Array.from(scroller.children)) ro.observe(c);
    draw();
    return () => {
      scroller.removeEventListener('scroll', schedule);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [scroller, bar, flag]);
}
