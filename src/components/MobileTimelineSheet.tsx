// the corpus as one windowed list of fixed 56px rows. era headers are folded into
// the same flat row list rather than nested, so the window stays arithmetic. the phone's
// timeline opens it, and so does the menu on any screen, as a sheet like the others

import { useEffect, useMemo, useRef } from 'react';
import { useExit } from '../lib/useExit';
import { ERAS, formatEventNote, formatEventRange, type RomeEvent } from '../types';
import { useViewport } from '../lib/useViewport';
import { useVirtualRows } from '../lib/useVirtualRows';
import { useReadLog } from '../lib/readLog';
import { useApp } from '../lib/useAppState';
import { storyMinutes, useRulerIndex } from '../lib/rulers';
import { storyStands, storyWords } from '../lib/pathStories';
import DateInput from './DateInput';
import { StoryCoin } from './StoryCard';
import { plain } from './Inline';
import { SheetHeader, Veil } from './ui';

const ROW_H = 56;

interface Props {
  events: RomeEvent[];
  index: number;
  visible?: Set<number>;
  onSelect: (i: number) => void;
  onClose: () => void;
}

type Row =
  | { kind: 'header'; era: string; count: number; read: number; key: string; stories: number; coin?: string }
  | { kind: 'event'; event: RomeEvent; index: number; key: string };

export default function MobileTimelineSheet({ events, index, visible, onSelect, onClose }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const read = useReadLog();
  // while the reader looks elsewhere, the row of their own place says so: pressing it is the way back
  const app = useApp();
  const place = app.away ? app.place : -1;
  // the rows a ruler's story stands on carry its coin, as the timeline's do in an era opened up,
  // and say whose story and how long under the title; each era's head counts them. the row is
  // still the way to the event (its reading offers the story)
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
      // the stories counted are the rows below that carry one, so the number is what scrolling finds
      const told = items.filter(({ i }) => stands.has(i));
      out.push({ kind: 'header', era: era.name, count: items.length, read: done, key: `h-${era.id}`, stories: told.length, coin: told[0] && stands.get(told[0].i)!.id });
      for (const { e, i } of items) out.push({ kind: 'event', event: e, index: i, key: e.id });
    }
    return out;
  }, [events, visible, read, stands]);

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
  const choose = (i: number) => exit.leaveWith(() => onSelect(i));
  const slice = rows.slice(win.start, win.end);

  const { w } = useViewport();
  const find = (
    <div className="tl-list-find">
      <DateInput events={events} onJump={choose} />
    </div>
  );

  return (
    <Veil exit={exit} label="Every event, in order" initialFocus="heading">
      <div className="dlg-sheet glass-strong plate-in max-w-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="dlg-head">
          <SheetHeader
            title="Every event, in order"
            subtitle={`${events.length} of them, from the first huts to 1453.`}
            subtitleClassName="short-480:hidden"
            onClose={exit.close}
            right={w >= 640 && find}
          />
          {w < 640 && <div className="mb-1 mt-3">{find}</div>}
        </div>

        <div ref={scrollRef} className="dlg-body scroll-slim overscroll-contain [overflow-anchor:none]" role="listbox" aria-label="All events">
          <div style={{ height: win.padTop }} aria-hidden="true" />
          {slice.map((row) => {
            const story = row.kind === 'event' ? stands.get(row.index) : undefined;
            return row.kind === 'header' ? (
              <div
                key={row.key}
                className="tl-list-era flex items-end gap-2 border-b pb-2.5"
                style={{ height: ROW_H }}
              >
                <span className="text-[13px] font-semibold tracking-[-0.005em] text-ink">{row.era}</span>
                {/* how much of the era has been read, once any of it has */}
                <span className="tnum whitespace-nowrap text-[12px] font-medium text-ink-dim">
                  {row.read > 0 ? `· ${row.read} of ${row.count} read` : row.count}
                </span>
                {/* how many rulers' stories stand on its rows, with a coin so the rows' coins explain themselves */}
                {row.stories > 0 && (
                  <span className="tnum ml-auto flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[12px] font-medium text-ink-dim">
                    <StoryCoin id={row.coin!} size={14} />
                    {row.stories === 1 ? '1 story' : `${row.stories} stories`}
                  </span>
                )}
              </div>
            ) : (
              <button
                key={row.key}
                type="button"
                role="option"
                aria-selected={row.index === index}
                onClick={() => choose(row.index)}
                className={`tl-row flex w-full items-center gap-3 border-b text-left max-[359px]:gap-2 ${row.index === index ? 'tl-row-on' : ''}`}
                style={{ height: ROW_H }}
              >
                {/* the year or span, its qualifier ('August 2') quieter beneath; 'c.' stands in front of
                    the year it qualifies. narrower on a phone, where the titles need the room: a span
                    breaks after its dash, never inside a year ('1000–' over '800 BCE') */}
                <span className="w-[68px] shrink-0 sm:w-[92px]">
                  <span className={`tnum block text-[12px] font-medium leading-[14px] ${row.index === index ? 'text-accent' : 'text-ink-dim'}`}>
                    {rowDate(row.event)}
                  </span>
                  {row.index === place ? (
                    <span className="mt-px block text-[12px] font-medium leading-[14px] text-ink">Your place</span>
                  ) : (
                    <span className="mt-px block min-h-3.5 text-[12px] leading-[14px] text-ink-dim">{row.event.dateNote === 'c.' ? '' : formatEventNote(row.event)}</span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`line-clamp-2 text-[13.5px] leading-tight tracking-[-0.01em] ${
                      row.index === index ? 'font-semibold text-ink' : 'font-medium text-ink'
                    }`}
                  >
                    {row.event.title}
                  </span>
                  {story ? (
                    // a row a story stands on says so in place of the headline, which the reading has.
                    // one line: where it is too narrow for the length too (a long name, a small phone)
                    // the length wraps out of sight whole, rather than the line ending in half a word
                    <span className="mt-0.5 flex h-[1.25em] flex-wrap overflow-hidden text-[12px] font-medium leading-tight text-ink-dim">
                      <span className="max-w-full truncate">
                        <span className="sr-only">, with </span>
                        {storyWords(story)}
                      </span>
                      <span className="tnum whitespace-nowrap" aria-hidden="true">
                        , {storyMinutes(story.minutes)}
                      </span>
                      <span className="sr-only">, {story.minutes === 1 ? 'a minute' : `${story.minutes} minutes`}</span>
                    </span>
                  ) : (
                    <span className="mt-0.5 block truncate text-[12px] leading-tight text-ink-dim">{plain(row.event.headline)}</span>
                  )}
                </span>
                {/* a fixed gutter: read or not, then one mark at the right margin, the story's coin
                    or else a turning point's dot, so neither moves the titles or the other. on the
                    narrowest phones the words have the coin's room: at 320 px the three longest names
                    ("Romulus Augustulus’s story") were cut short beside it */}
                <span className="flex shrink-0 items-center gap-1">
                  <span className="flex w-2.5 justify-center">
                    {read.has(row.event.id) && (
                      <>
                        <CheckGlyph />
                        <span className="sr-only">, read</span>
                      </>
                    )}
                  </span>
                  <span className="flex w-5 items-center justify-center max-[359px]:w-1.5">
                    {story && <StoryCoin id={story.id} size={20} className="max-[359px]:hidden" />}
                    {row.event.weight === 3 && <span aria-hidden="true" className={`tl-dot h-1.5 w-1.5 rounded-full ${story ? 'min-[360px]:hidden' : ''}`} />}
                  </span>
                </span>
              </button>
            );
          })}
          <div style={{ height: win.padBottom }} aria-hidden="true" />
        </div>
      </div>
    </Veil>
  );
}

/** a row's date with no break inside a year: 'c. 30 CE', '1000–800 BCE' (which may break after its dash) */
export function rowDate(e: Pick<RomeEvent, 'year' | 'yearEnd' | 'dateNote'>): string {
  const date = formatEventRange(e).replace(/ (BCE|CE)\b/g, '\u00a0$1');
  return e.dateNote === 'c.' ? `c.\u00a0${date}` : date;
}

// a read row's mark: small, quiet, drawn like the app's other glyphs
function CheckGlyph() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className="shrink-0 text-ink-dim">
      <path d="M1.8 5.3 4 7.5 8.3 2.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
