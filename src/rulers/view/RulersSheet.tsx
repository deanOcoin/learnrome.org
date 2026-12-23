// the sheet's own styles come with its chunk, never with the page: vite links the sheet before
// the chunk's code runs, so it never draws unstyled (about 5 KB of first paint saved)
import '../../styles/rulers.css';
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { SheetHeader, Veil } from '../../components/ui';
import { DUR, EASE_GLIDE, motionOK, play } from '../../lib/motion';
import { useExit } from '../../lib/useExit';
import { useViewport } from '../../lib/useViewport';
import { useWatchLog } from '../../lib/watchLog';
import { topmostModal } from '../../lib/useModalFocus';
import { SORTS, rulerById, type SortKey } from '../order';
import { ROSTER } from '../roster';
import { hasStory, loadStoryWords } from '../stories';
import type { Ending } from '../types';
import Cabinet from './Cabinet';
import { strikeAhead } from './Coin';
import { ChainGlyph } from './glyphs';
import { chainStart, chainWords, endingChips, leadLine, listModel, measureNote, withStory } from './model';
import RulerList from './RulerList';
import RulerPage from './RulerPage';

// the rulers sheet: the list, its sorts and filters, a ruler's page and its questions (WAVE2.md)
export interface RulersSheetProps {
  ruler: string | null;
  onRuler(id: string | null): void;
  onPlay(id: string, chain?: boolean): void;
  onOpenEvent(eventId: string): void;
  onClose(): void;
}

// the list and a page side by side when there is room for both to be read; otherwise the page
// stands in place of the list, with the way back at its head. keyed on the viewport, never the
// device (invariant 8)
const splitFor = (w: number, h: number): boolean => w >= 960 && h >= 560;

const ORDER = new Map(ROSTER.map((r, i) => [r.id, i]));
const warmed = new Set<string>();

/**
 * a story's own file fetched ahead of the press that will want it (a pointer over a row, a focus):
 * its words and questions, which the page shows. not its drawings: a pointer swept down the list
 * would fetch every story's. those come with the press on Watch (preloadStory on the page's button)
 */
function warm(id: string) {
  if (warmed.has(id) || !hasStory(id)) return;
  warmed.add(id);
  void loadStoryWords(id).catch(() => warmed.delete(id));
}

export default function RulersSheet({ ruler, onRuler, onPlay, onOpenEvent, onClose }: RulersSheetProps) {
  // Escape steps back (an answer or a card put away, then the page, then the sheet). this
  // listener is registered before the sheet's own exit (useExit, below), on the same window
  // capture, so it hears Escape first and keeps it when it has something to step back from
  const stepBack = useRef<() => boolean>(() => false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing) return;
      if (stepBack.current()) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  const exit = useExit(onClose);
  const vp = useViewport();
  const split = splitFor(vp.w, vp.h);

  const [sortKey, setSortKey] = useState<SortKey>('time');
  const [ending, setEnding] = useState<Ending | null>(null);
  // only the rulers with a story: the first thing a newcomer asks of ninety-five rows
  const [storied, setStoried] = useState(false);
  const [card, setCard] = useState<string | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [folds, setFolds] = useState<Record<string, boolean>>({});
  const [qaOpen, setQaOpen] = useState<number | null>(null);
  const [turn, setTurn] = useState(0);

  const target = ruler ? rulerById(ruler) : undefined;
  const page = target?.tier === 'featured' ? target : null;

  const stories = useMemo(() => withStory(ROSTER, hasStory), []);
  const kept = storied ? stories : ROSTER;
  const model = useMemo(() => listModel(kept, sortKey, ending), [kept, sortKey, ending]);
  // the endings' counts are of what the list is keeping, so a chip never promises more than it shows
  const chips = useMemo(() => endingChips(kept), [kept]);
  // the chain carries on from the first story not yet seen to its end, and its button says so
  const finished = useWatchLog();
  const start = chainStart(ROSTER, page?.id ?? null, hasStory, finished);
  const chainSays = chainWords(ROSTER, start, hasStory);

  // the row Tab lands on in the list: the last one visited while it is still shown, else the first
  const shownIds = useMemo(() => {
    if (model.kind === 'groups') return model.groups.flatMap((g) => g.rulers.map((r) => r.id));
    const out = model.ranked.map((x) => x.r.id);
    if (model.noughts.length) out.push('fold:noughts', ...model.noughts.map((r) => r.id));
    if (model.unknown.length) out.push('fold:unknown', ...model.unknown.map((r) => r.id));
    return out;
  }, [model]);
  const tabRow = cursor && shownIds.includes(cursor) ? cursor : (shownIds[0] ?? null);

  const sheetRef = useRef<HTMLDivElement>(null);
  const listScroll = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // where focus goes once the page or the list has drawn: the page's name, or a ruler's row
  const focusNext = useRef<{ to: 'heading' } | { to: 'row'; id: string } | null>(null);
  // where the list was scrolled when a page took its place, to come back to
  const listTop = useRef(0);
  // bumped when focus is promised to something a state change is about to draw
  const [focusTick, setFocusTick] = useState(0);

  // the coins the list opens on are struck at idle, before a scroll asks for them
  useEffect(() => {
    strikeAhead(ROSTER.map((r) => ({ coin: r.coin, grey: r.tier === 'grey', px: r.tier === 'grey' ? 40 : 56 })));
  }, []);

  /* ------------------------------------------------------------- opening and closing a page */

  const scroller = () => (split ? listScroll.current : sheetRef.current);

  const openPage = useCallback(
    (id: string, from: 'list' | 'page' | 'cabinet') => {
      if (id === page?.id) {
        if (from !== 'list' || !split) {
          focusNext.current = { to: 'heading' };
          setFocusTick((t) => t + 1);
        }
        return;
      }
      const a = page ? (ORDER.get(page.id) ?? 0) : 0;
      const b = ORDER.get(id) ?? 0;
      setTurn(page && from === 'page' ? Math.sign(b - a) : 0);
      setQaOpen(null);
      // on a wide sheet a press in the list keeps the keyboard there, to go on down it; a page
      // that replaces the list, or a move made from the page itself, takes it to the page's name
      focusNext.current = from === 'list' && split ? null : { to: 'heading' };
      if (!split && !page) listTop.current = sheetRef.current?.scrollTop ?? 0;
      onRuler(id);
    },
    [page, split, onRuler],
  );

  const closePage = useCallback(() => {
    if (!page) return;
    focusNext.current = { to: 'row', id: page.id };
    setQaOpen(null);
    onRuler(null);
  }, [page, onRuler]);

  // a grey ruler asked for by name (a search row, a shared address) has no page: its card opens
  // in the list, in view, with the keyboard on it
  const greyAsked = target?.tier === 'grey' ? target.id : null;
  useEffect(() => {
    if (!greyAsked) return;
    setSortKey('time');
    setEnding(null);
    setStoried(false);
    setCard(greyAsked);
    setCursor(greyAsked);
    focusNext.current = { to: 'row', id: greyAsked };
    setFocusTick((t) => t + 1);
  }, [greyAsked]);

  // after a page opens or closes: focus where it was promised, and the list's place kept. a page
  // that changed from outside (the address, a phone's Back) takes focus along only if it was lost
  // with the part that went
  const shownPage = useRef<string | null | undefined>(undefined);
  useLayoutEffect(() => {
    const first = shownPage.current === undefined;
    const was = shownPage.current ?? null;
    shownPage.current = page?.id ?? null;
    const changed = first || was !== shownPage.current;
    let f = focusNext.current;
    if (!f && changed && !first) {
      const at = document.activeElement;
      const lost = !at || at === document.body || !sheetRef.current?.contains(at);
      if (lost) f = page ? { to: 'heading' } : was ? { to: 'row', id: was } : null;
    }
    if (changed && !first) {
      if (!split) {
        const el = sheetRef.current;
        if (el) el.scrollTop = page ? 0 : listTop.current;
      } else if (page) {
        const pane = sheetRef.current?.querySelector<HTMLElement>('.rl-pagepane');
        if (pane) pane.scrollTop = 0;
      }
    }
    // a page opened from elsewhere (the tray, its neighbours, an address) shows its row in the list
    if (changed && split && page && f?.to !== 'row') {
      const list = listScroll.current;
      const row = list?.querySelector<HTMLElement>(`[data-rl-row="${CSS.escape(page.id)}"]`);
      if (list && row) {
        const a = row.getBoundingClientRect();
        const b = list.getBoundingClientRect();
        // its foot clear of the list's fade (rulers.css)
        if (a.top < b.top + 40 || a.bottom > b.bottom - 26) row.scrollIntoView({ block: 'center' });
      }
    }
    if (!f) return;
    focusNext.current = null;
    if (f.to === 'heading') headingRef.current?.focus({ preventScroll: true });
    else {
      const row = sheetRef.current?.querySelector<HTMLElement>(`[data-rl-row="${CSS.escape(f.id)}"]`);
      if (row) {
        setCursor(f.id);
        row.focus({ preventScroll: true });
        row.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [page, split, greyAsked, focusTick]);

  /* ------------------------------------------------------------- Escape, a step at a time */

  stepBack.current = () => {
    const root = exit.ref.current;
    if (!root || exit.leaving || topmostModal() !== root) return false;
    const at = document.activeElement as HTMLElement | null;
    if (qaOpen !== null && page) {
      const inside = !!at?.closest('.rl-qa .rc-peek');
      setQaOpen(null);
      if (inside) root.querySelector<HTMLElement>(`[data-rl-qa="${qaOpen}"]`)?.focus({ preventScroll: true });
      return true;
    }
    if (card) {
      const id = card;
      const inside = !!at?.closest('.rl-card');
      setCard(null);
      if (inside) root.querySelector<HTMLElement>(`[data-rl-row="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
      return true;
    }
    if (page) {
      closePage();
      return true;
    }
    return false;
  };

  /* ------------------------------------------------------------- the controls */

  // the sticky controls' height, for the era headings to stick under when the whole sheet scrolls
  useLayoutEffect(() => {
    const el = controls.current;
    const sheet = sheetRef.current;
    if (!el || !sheet || typeof ResizeObserver === 'undefined') return;
    const set = () => sheet.style.setProperty('--rl-controls-h', `${split ? 0 : el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [split, page]);

  // the rows as they stood before a sort or a filter, to move from: a ranking that sorts itself in
  // place shows what changed, where one simply swapped for another only shows the result. only the
  // rows in view move (the rest are where they will be when scrolled to), and the bars of a measure
  // grow to their length as it is chosen. nothing moves under reduced motion
  const before = useRef<{ rows: Map<string, DOMRect>; grow: boolean } | null>(null);
  const remember = (grow: boolean) => {
    if (!motionOK()) return;
    const rows = new Map<string, DOMRect>();
    sheetRef.current?.querySelectorAll<HTMLElement>('.rl-list [data-rl-row]').forEach((el) => {
      const id = el.dataset.rlRow;
      if (id) rows.set(id, el.getBoundingClientRect());
    });
    before.current = { rows, grow };
  };
  useLayoutEffect(() => {
    const b = before.current;
    before.current = null;
    if (!b) return;
    const box = scroller()?.getBoundingClientRect();
    if (!box) return;
    const seen = (r: DOMRect) => r.bottom > box.top && r.top < box.bottom;
    let k = 0;
    sheetRef.current?.querySelectorAll<HTMLElement>('.rl-list [data-rl-row]').forEach((el) => {
      const now = el.getBoundingClientRect();
      if (!seen(now)) return;
      const was = b.rows.get(el.dataset.rlRow ?? '');
      const delay = Math.min(k++, 12) * 16;
      if (was && seen(was)) {
        const dx = was.left - now.left;
        const dy = was.top - now.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) play(el, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], DUR.move + 80, EASE_GLIDE);
      } else {
        play(el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], DUR.move, EASE_GLIDE, delay);
      }
      if (b.grow) play(el.querySelector('.rl-bar > span'), [{ transform: 'scaleX(0)' }, { transform: 'none' }], DUR.tell, EASE_GLIDE, 60 + delay);
    });
    // the scroller is read fresh each time; the model is what changed
  }, [model]);

  const chooseSort = (key: SortKey) => {
    if (key === sortKey) return;
    remember(key !== 'time');
    setSortKey(key);
    setFolds({});
    setCard(null);
    const el = scroller();
    // the new order is read from its top; on a phone, from just under the controls
    if (el) el.scrollTop = split ? 0 : Math.min(el.scrollTop, controls.current?.offsetTop ?? 0);
  };
  const chooseEnding = (how: Ending | null) => {
    if (how === ending) return;
    remember(false);
    setEnding(how);
    setCard(null);
    const el = scroller();
    if (el) el.scrollTop = split ? 0 : Math.min(el.scrollTop, controls.current?.offsetTop ?? 0);
  };
  const chooseStoried = (on: boolean) => {
    remember(false);
    setStoried(on);
    // an ending nobody with a story met would leave the list empty: back to all of them
    if (on && ending && !stories.some((r) => r.ended.how === ending)) setEnding(null);
    setCard(null);
    const el = scroller();
    if (el) el.scrollTop = split ? 0 : Math.min(el.scrollTop, controls.current?.offsetTop ?? 0);
  };

  // arrows walk a row of controls: the sort moves as it goes (a choice of one), the chips only
  // move the keyboard (a press chooses)
  const walk = (e: ReactKeyboardEvent<HTMLElement>, choose?: (el: HTMLElement) => void) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('button')];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    e.stopPropagation();
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : Math.max(0, Math.min(items.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)));
    const to = items[j];
    to.focus();
    to.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    choose?.(to);
  };

  // a row of controls with no room to grow scrolls sideways: its cut ends fade (data-more), and a
  // mouse wheel turns into a sideways scroll over it
  const sideways = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const edges = () => {
      const max = el.scrollWidth - el.clientWidth;
      const more = [el.scrollLeft > 2 ? 'left' : '', el.scrollLeft < max - 2 ? 'right' : ''].filter(Boolean).join(' ');
      if ((el.dataset.more ?? '') !== more) el.dataset.more = more;
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || el.scrollWidth <= el.clientWidth) return;
      const room = e.deltaY > 0 ? el.scrollWidth - el.clientWidth - el.scrollLeft : el.scrollLeft;
      if (room <= 0) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', edges, { passive: true });
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(edges);
    ro?.observe(el);
    edges();
    // let go when the row goes (a ref's cleanup, React 19), so a row drawn again never doubles up
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', edges);
      ro?.disconnect();
    };
  }, []);

  const sortRow = (
    // plain words, the chosen one ivory and underlined in gold, as the reading's Short and Full
    <div ref={sideways} className="rl-seg dlg-words" role="group" aria-label="Sort the rulers" onKeyDown={(e) => walk(e, (el) => chooseSort(el.dataset.sort as SortKey))}>
      {SORTS.map((s) => (
        <button
          key={s.key}
          type="button"
          data-sort={s.key}
          tabIndex={s.key === sortKey ? 0 : -1}
          aria-pressed={s.key === sortKey}
          onClick={() => chooseSort(s.key)}
          className="rl-seg-btn"
        >
          {s.label}
        </button>
      ))}
    </div>
  );

  const total = kept.length;
  // the filter in plain words: 'With a story' turns on and off, and 'How it ended' says what it
  // shows and opens the endings under it, each with its count, the chosen one underlined. it was
  // thirteen outlined chips, a shop's filter bar, cut mid-chip on a phone. choosing closes the
  // list and the keyboard goes back to the line it opened from
  const [endingsOpen, setEndingsOpen] = useState(false);
  const endingsRef = useRef<HTMLButtonElement>(null);
  const endingsList = useId();
  const endingNow = ending ? chips.find((c) => c.how === ending) : undefined;
  const chipRow = (
    <div className="rl-filters">
      <div className="rl-filter-line dlg-words">
        {/* the words and the count in one run, so the chosen one's line runs under both */}
        <button type="button" aria-pressed={storied} onClick={() => chooseStoried(!storied)}>
          <span>
            With a story <span className="rl-chip-n tnum">{stories.length}</span>
          </span>
        </button>
        <button
          ref={endingsRef}
          type="button"
          aria-expanded={endingsOpen}
          aria-controls={endingsList}
          onClick={() => setEndingsOpen((o) => !o)}
          className="rl-endings-btn"
        >
          How it ended:
          <span className="text-ink">{endingNow ? endingNow.label : 'All'}</span>
          <span className="rl-chip-n tnum">{endingNow ? endingNow.count : total}</span>
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" className={`self-center transition-transform duration-200 ${endingsOpen ? 'rotate-180' : ''}`}>
            <path d="M2 3.75 5 6.75l3-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      {endingsOpen && (
        <div id={endingsList} role="group" aria-label="How it ended" className="rl-endings dlg-words" onKeyDown={(e) => walk(e)}>
          {[{ how: null as Ending | null, label: 'All', count: total }, ...chips].map((c) => {
            const on = ending === c.how;
            return (
              <button
                key={c.how ?? 'all'}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  chooseEnding(on && c.how !== null ? null : c.how);
                  endingsRef.current?.focus();
                  setEndingsOpen(false);
                }}
              >
                <span>
                  {c.label} <span className="rl-chip-n tnum">{c.count}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  const list = (
    <RulerList
      model={model}
      open={page?.id ?? null}
      card={card}
      onCard={(id) => {
        setCard(id);
        if (id) setCursor(id);
      }}
      onOpen={(id) => openPage(id, 'list')}
      onWarm={warm}
      onEvent={(id) => exit.leaveWith(() => onOpenEvent(id))}
      cursor={tabRow}
      onCursor={setCursor}
      folds={folds}
      onFold={(which, open) => setFolds((f) => ({ ...f, [which]: open }))}
    />
  );

  const pageView = page && (
    <RulerPage
      r={page}
      single={!split}
      headingRef={headingRef}
      onBack={closePage}
      onClose={exit.close}
      onRuler={(id) => openPage(id, 'page')}
      onPlay={(id) => onPlay(id)}
      onEvent={(id) => exit.leaveWith(() => onOpenEvent(id))}
      qaOpen={qaOpen}
      onQa={setQaOpen}
      turn={turn}
      sortKey={sortKey}
    />
  );

  const chainButton = (
    <button
      type="button"
      onClick={() => start && onPlay(start, true)}
      aria-disabled={!start}
      title={start ? undefined : 'No story is ready yet'}
      className="btn-accent tap rl-chain inline-flex h-8 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-[12.5px] font-semibold"
    >
      <ChainGlyph size={13} />
      {chainSays}
    </button>
  );

  return (
    <Veil exit={exit} label="Rulers" initialFocus="heading">
      <div
        ref={sheetRef}
        className="rl-sheet glass-strong plate-in flex w-full max-w-6xl flex-col rounded-none sm:rounded-2xl"
        data-split={split ? '' : undefined}
        data-page={page ? '' : undefined}
        data-chain-long={chainSays.includes(',') ? '' : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        {/* on a phone a page stands in place of everything, the header too: its own bar has the
            way back and the close */}
        {(split || !page) && <div className="shrink-0 pl-5 pr-[19px] pt-[18px] sm:px-7 sm:pt-6">
          <SheetHeader
            title="Rulers"
            subtitleClassName="[@media(max-height:480px)]:hidden"
            subtitle={
              <>
                {leadLine(ROSTER)}
                {/* the narrowest phones have no room beside the title: there it comes under the lead */}
                <span className="rl-chain-under">{chainButton}</span>
              </>
            }
            onClose={exit.close}
            right={<span className="rl-chain-top">{chainButton}</span>}
          />
        </div>}

        <div className="rl-body">
          {(split || !page) && (
            <section className="rl-listpane" aria-label="Every ruler">
              <div ref={controls} className="rl-controls">
                {sortRow}
                {chipRow}
              </div>
              <div ref={listScroll} className="rl-listscroll scroll-slim">
                <p className="rl-note">{measureNote(sortKey, storied)}</p>
                {list}
              </div>
            </section>
          )}
          {split ? (
            <section className="rl-pagepane scroll-slim" aria-label={page ? `${page.name}` : 'Rulers with a story'}>
              {pageView ?? <Cabinet roster={ROSTER} onOpen={(id) => openPage(id, 'cabinet')} onWarm={warm} />}
            </section>
          ) : (
            pageView
          )}
        </div>
      </div>
    </Veil>
  );
}
