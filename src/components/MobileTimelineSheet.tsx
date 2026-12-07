// the corpus as one windowed list of fixed 56px rows. era headers are folded into
// the same flat row list rather than nested, so the window stays arithmetic.

import { useEffect, useMemo, useRef } from 'react';
import { useModalFocus } from '../lib/useModalFocus';
import { useExit } from '../lib/useExit';
import { ERAS, formatEventNote, formatEventRange, type RomeEvent } from '../types';
import { useVirtualRows } from '../lib/useVirtualRows';
import { useReadLog } from '../lib/readLog';
import { useApp } from '../lib/useAppState';
import { useRulerIndex } from '../lib/rulers';
import { storyStands } from '../lib/pathStories';
import DateInput from './DateInput';
import { StoryCoin } from './StoryCard';
import { plain } from './Inline';
import { CloseButton } from './ui';

const ROW_H = 56;

interface Props {
  events: RomeEvent[];
  index: number;
  visible?: Set<number>;
  onSelect: (i: number) => void;
  onClose: () => void;
}

type Row =
  | { kind: 'header'; era: string; count: number; read: number; key: string }
  | { kind: 'event'; event: RomeEvent; index: number; key: string };

export default function MobileTimelineSheet({ events, index, visible, onSelect, onClose }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const read = useReadLog();
  // while the reader looks elsewhere, the row of their own place says so: pressing it is the way back
  const app = useApp();
  const place = app.away ? app.place : -1;
  // the rows a ruler's story stands on carry its coin, as the timeline's do in an era opened up:
  // a picture only, the row is the way to the event (its reading offers the story)
  const stories = useRulerIndex();
  const stands = useMemo(() => storyStands(stories, events), [stories, events]);

  const rows = useMemo<Row[]>(() => {
    const out: Row[] = [];
    for (const era of ERAS) {
      const items = events
        .map((e, i) => ({ e, i }))
        .filter(({ e, i }) => e.era === era.id && (!visible || visible.has(i)));
      if (items.length === 0) continue;
      const done = items.filter(({ e }) => read.has(e.id)).length;
      out.push({ kind: 'header', era: era.name, count: items.length, read: done, key: `h-${era.id}` });
      for (const { e, i } of items) out.push({ kind: 'event', event: e, index: i, key: e.id });
    }
    return out;
  }, [events, visible, read]);

  const currentRow = useMemo(() => rows.findIndex((r) => r.kind === 'event' && r.index === index), [rows, index]);

  const win = useVirtualRows(scrollRef, rows.length, ROW_H);

  // open where the reader already is, not at 1000 BCE
  useEffect(() => {
    if (currentRow >= 0) win.scrollToRow(currentRow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // it leaves the way the other sheets do (useExit, dialogs.css): the close button, Escape while it's
  // the sheet on top (its open state lives in AppShell, out of the app's own Escape), and a choice,
  // which moves the reader while the list clears
  const exit = useExit(onClose);
  useModalFocus(exit.ref);
  const choose = (i: number) => exit.leaveWith(() => onSelect(i));
  const slice = rows.slice(win.start, win.end);

  return (
    <div
      ref={exit.ref}
      tabIndex={-1}
      className="tl-list veil-in fixed inset-0 z-50 flex flex-col"
      onAnimationEnd={exit.onAnimationEnd}
      data-leaving={exit.leaving ? '' : undefined}
      inert={exit.leaving}
      role="dialog"
      // leaving, it is no longer modal: a key pressed as it fades goes on to the reader beneath
      aria-modal={!exit.leaving}
      aria-label="Every event, in order"
    >
      {/* above the list, so the list scrolls under its shadow */}
      <div className="tl-list-head pad-top-safe pad-x-safe relative z-10 shrink-0 border-b">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <div>
            <div className="text-gold text-[12px] font-semibold leading-[1.35]">Every event, in order</div>
            <div className="tnum text-[13px] font-medium tracking-[-0.01em] text-ink">{events.length} of them, from the first huts to 1453</div>
          </div>
          <CloseButton onClose={exit.close} />
        </div>
        <div className="tl-list-find px-4 pb-2.5">
          <DateInput events={events} onJump={choose} />
        </div>
      </div>

      <div
        ref={scrollRef}
        className="scroll-slim pad-bottom-safe min-h-0 flex-1 overflow-y-auto overscroll-contain"
        role="listbox"
        aria-label="All events"
      >
        <div style={{ height: win.padTop }} aria-hidden="true" />
        {slice.map((row) =>
          row.kind === 'header' ? (
            <div
              key={row.key}
              className="tl-list-era flex items-center gap-2 border-b px-3"
              style={{ height: ROW_H }}
            >
              <span className="text-[12.5px] font-semibold tracking-[-0.005em] text-accent">{row.era}</span>
              {/* how much of the era has been read, once any of it has */}
              <span className="tnum text-[11px] font-medium text-ink-dim">
                {row.read > 0 ? `· ${row.read} of ${row.count} read` : row.count}
              </span>
            </div>
          ) : (
            <button
              key={row.key}
              type="button"
              role="option"
              aria-selected={row.index === index}
              onClick={() => choose(row.index)}
              className={`tl-row flex w-full items-center gap-3 border-b px-3 text-left ${row.index === index ? 'tl-row-on' : ''}`}
              style={{ height: ROW_H }}
            >
              {/* the year or span on one line, never wrapped; its qualifier ('August 2', 'c.') quieter beneath.
                  the qualifier's line is kept when there's none, so every year sits at the same height */}
              <span className="w-[86px] shrink-0">
                <span
                  className={`tnum block whitespace-nowrap text-[11px] font-medium leading-[14px] ${row.index === index ? 'text-accent' : 'text-ink-dim'}`}
                >
                  {formatEventRange(row.event)}
                </span>
                {row.index === place ? (
                  <span className="mt-px block h-3 text-[10.5px] font-medium leading-[12px] text-accent">Your place</span>
                ) : (
                  <span className="mt-px block h-3 text-[10.5px] leading-[12px] text-ink-dim">{formatEventNote(row.event)}</span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-[13.5px] leading-tight tracking-[-0.01em] ${
                    row.index === index ? 'font-semibold text-accent' : 'font-medium text-ink'
                  }`}
                >
                  {row.event.title}
                </span>
                <span className="mt-0.5 block truncate text-[11.5px] leading-tight text-ink-dim">
                  {plain(row.event.headline)}
                </span>
              </span>
              {stands.has(row.index) && (
                <>
                  <StoryCoin id={stands.get(row.index)!.id} size={20} />
                  <span className="sr-only">, with {stands.get(row.index)!.name}’s story</span>
                </>
              )}
              {/* a fixed gutter with a slot for each mark, so neither moves the titles or the other */}
              <span className="flex w-[22px] shrink-0 items-center justify-between">
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${row.event.weight === 3 ? 'tl-dot' : ''}`} />
                <span className="flex w-2.5 justify-center">
                  {read.has(row.event.id) && (
                    <>
                      <CheckGlyph />
                      <span className="sr-only">, read</span>
                    </>
                  )}
                </span>
              </span>
            </button>
          )
        )}
        <div style={{ height: win.padBottom }} aria-hidden="true" />
      </div>
    </div>
  );
}

// a read row's mark: small, quiet, drawn like the app's other glyphs
function CheckGlyph() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className="shrink-0 text-ink-dim">
      <path d="M1.8 5.3 4 7.5 8.3 2.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
