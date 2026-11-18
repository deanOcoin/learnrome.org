// cmd-k / ctrl-k: everything the toolbar offers, addressable by typing.

import { useEffect, useMemo, useRef, useState } from 'react';
import { useModalFocus } from '../lib/useModalFocus';
import { search } from '../lib/search';
import { useApp, TAG_FILTERS } from '../lib/useAppState';
import { useWorld } from '../lib/worldContext';
import { TOURS } from '../data/tours';
import { fuzzyFind } from '../lib/fuzzy';
import { formatEventDate, formatYear, type Tag } from '../types';

interface Place {
  id: string;
  kind: 'place' | 'polity';
  name: string;
  hint: string;
  at: [number, number];
}

interface Action {
  id: string;
  label: string;
  hint?: string;
  group: string;
  run: () => void;
}

export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const app = useApp();
  const [q, setQ] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  // the search field takes focus itself; the hook keeps Tab inside and hands focus back on close
  useModalFocus(rootRef, false);
  useEffect(() => inputRef.current?.focus(), []);

  const actions = useMemo<Action[]>(() => {
    const close = (fn: () => void) => () => {
      fn();
      onClose();
    };
    return [
      { id: 'tours', label: 'Guided tours', hint: 'Seven paths through the story', group: 'Go', run: close(() => app.setShowLanding(true)) },
      { id: 'errata', label: 'What you probably had wrong', hint: 'Eighty-two corrections', group: 'Go', run: close(() => app.setShowMisconceptions(true)) },
      { id: 'glance', label: 'Rome at a glance', hint: '264 BCE, 117 CE and 400 CE side by side', group: 'Go', run: close(() => app.setShowGlance(true)) },
      { id: 'world', label: 'Show the whole world', group: 'Go', run: close(() => app.requestGlobe({ home: true })) },
      { id: 'about', label: 'How to read the globe', hint: 'And what no map of antiquity can tell you', group: 'Go', run: close(() => app.setShowAbout(true)) },
      { id: 'keys', label: 'Keyboard shortcuts', group: 'Go', run: close(() => app.setShowHelp(true)) },
      { id: 'surprise', label: 'Surprise me', hint: 'Somewhere worth a look', group: 'Do', run: close(app.surprise) },
      {
        id: 'play',
        label: app.playing ? 'Stop playing' : 'Play through history',
        group: 'Do',
        run: close(() => app.setPlaying((p) => !p)),
      },
      {
        id: 'depth',
        label: app.depth === 'brief' ? 'Read everything' : 'Read the short version',
        group: 'Do',
        run: close(() => app.setDepth(app.depth === 'brief' ? 'full' : 'brief')),
      },
      { id: 'first', label: 'Go to the beginning', hint: formatYear(app.events[0].year), group: 'Do', run: close(() => app.setIndex(0, true)) },
      {
        id: 'last',
        label: 'Go to the end',
        hint: formatYear(app.events[app.events.length - 1].year),
        group: 'Do',
        run: close(() => app.setIndex(app.events.length - 1, true)),
      },
      ...TOURS.map((t) => ({
        id: `tour-${t.id}`,
        label: t.title,
        hint: `Tour, about ${t.minutes} minutes`,
        group: 'Tours',
        run: close(() => app.startTour(t.id)),
      })),
      ...TAG_FILTERS.map((t) => ({
        id: `tag-${t.value}`,
        label: t.value === 'all' ? 'Show every event' : `Only show events about ${t.label.toLowerCase()}`,
        hint: 'Filter',
        group: 'Filter',
        run: close(() => app.setTagFilter(t.value as Tag | 'all')),
      })),
    ];
  }, [app, onClose]);

  const world = useWorld();
  const year = app.event.year;
  const atlas = useMemo<Place[]>(() => {
    if (!world) return [];
    const out: Place[] = [];
    for (const p of world.data.polities) {
      const ph = p.phases.find((x) => year >= x.from && year <= x.to) ?? p.phases[0];
      out.push({
        id: `polity:${p.id}`,
        kind: 'polity',
        name: p.name + (p.aka ? ` (${p.aka})` : ''),
        hint: `${formatYear(p.phases[0].from)} to ${formatYear(p.phases[p.phases.length - 1].to)}`,
        at: ph.label,
      });
    }
    for (const pl of world.data.places) {
      const names = pl.names.map((n) => n.name);
      out.push({
        id: `place:${pl.id}`,
        kind: 'place',
        name: names.join(', later '),
        hint: pl.modern ? `Today ${pl.modern}` : 'A place on the globe',
        at: pl.at,
      });
    }
    return out;
  }, [world, year]);
  const placeHits = useMemo(
    () => (q.trim().length < 3 ? [] : fuzzyFind(atlas, (p) => `${p.name} ${p.hint}`, q, 5).map((m) => m.item)),
    [atlas, q]
  );

  const { events: eventHits, commands, ambiguous, strongEvents } = useMemo(() => {
    const r = search(app.events, q, 8);
    const cmds =
      q.trim() === ''
        ? actions.filter((a) => a.group !== 'Filter').slice(0, 8)
        : fuzzyFind(actions, (a) => `${a.label} ${a.hint ?? ''} ${a.group}`, q, 6).map((m) => m.item);
    return {
      events: r.kind === 'hits' ? r.hits.slice(0, 8) : [],
      commands: cmds,
      ambiguous: r.kind === 'ambiguous' ? r : null,
      strongEvents: r.kind === 'hits' && r.strong,
    };
  }, [app.events, q, actions]);

  // one flat list so up/down crosses the section break. events lead only on a strong
  // match: "rubicon" should find the Rubicon first, but "glance" must not let a few
  // scattered-letter headline hits outrank the "Rome at a Glance" command
  const flat = useMemo(() => {
    const cmds = commands.map((c) => ({ kind: 'cmd' as const, cmd: c }));
    const evs = eventHits.map((h) => ({ kind: 'event' as const, hit: h }));
    const places = placeHits.map((p) => ({ kind: 'place' as const, place: p }));
    return strongEvents ? [...evs, ...places, ...cmds] : [...cmds, ...evs, ...places];
  }, [commands, eventHits, strongEvents, placeHits]);

  useEffect(() => setCursor(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  function activate(i: number) {
    const row = flat[i];
    if (!row) return;
    if (row.kind === 'cmd') row.cmd.run();
    else if (row.kind === 'place') {
      const p = row.place;
      if (p.kind === 'polity') app.setSelectedPolity(p.id.slice('polity:'.length));
      app.requestGlobe({ at: p.at, distance: p.kind === 'place' ? 0.14 : 0.9 });
      onClose();
    } else {
      app.jumpFree(row.hit.index);
      onClose();
    }
  }

  return (
    <div
      ref={rootRef}
      className="veil-in fixed inset-0 z-[60] flex items-stretch justify-center bg-space/75 pt-[env(safe-area-inset-top,0px)] backdrop-blur-[3px] sm:items-start sm:p-4 sm:pt-[12vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div
        className="glass-strong plate-in flex w-full flex-col overflow-hidden sm:h-auto sm:max-w-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center gap-2 border-b border-line/70 px-4">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0 text-ink-dim">
            <circle cx="7" cy="7" r="4.6" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10.6 10.6 14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Escape') onClose();
              else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setCursor((c) => Math.min(flat.length - 1, c + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setCursor((c) => Math.max(0, c - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                activate(cursor);
              }
            }}
            placeholder="An event, a person, a place or a year"
            aria-label="Search events, places and years"
            className="tnum h-14 w-full bg-transparent text-[15px] text-ink placeholder:text-ink-dim/70 focus:outline-none no-ring"
          />
          <button onClick={onClose} className="keycap shrink-0 px-2 py-1 text-[11px] text-ink-dim">
            esc
          </button>
        </div>

        <div ref={listRef} className="scroll-slim min-h-0 flex-1 overflow-y-auto py-1 sm:max-h-[56vh] sm:flex-none">
          {ambiguous && (
            <div className="px-3 py-2.5">
              <p className="text-[12.5px] text-ink-dim">
                There's a {ambiguous.query} on both sides of the year 1. Which one did you mean?
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => setQ(`${-ambiguous.bce} BCE`)}
                  className="tnum flex-1 rounded border border-line bg-panel-2 py-2 text-[13px] text-ink hover:border-accent/60"
                >
                  {-ambiguous.bce} <span className="era-mark">BCE</span>
                </button>
                <button
                  onClick={() => setQ(`${ambiguous.ce} CE`)}
                  className="tnum flex-1 rounded border border-line bg-panel-2 py-2 text-[13px] text-ink hover:border-accent/60"
                >
                  {ambiguous.ce} <span className="era-mark">CE</span>
                </button>
              </div>
            </div>
          )}

          {flat.length === 0 && !ambiguous && (
            <p className="px-3 py-6 text-center text-[13px] text-ink-dim">
              Nothing here matches “{q}”. Try a year, a name, or a place.
            </p>
          )}

          {flat.map((row, i) => {
            const active = i === cursor;
            const prev = flat[i - 1];
            const groupOf = (r: (typeof flat)[number]) => (r.kind === 'cmd' ? r.cmd.group : r.kind === 'place' ? 'On the globe' : 'Events');
            const group = groupOf(row);
            const prevGroup = prev ? groupOf(prev) : null;
            const key = row.kind === 'cmd' ? row.cmd.id : row.kind === 'place' ? row.place.id : row.hit.event.id;
            return (
              <div key={key}>
                {group !== prevGroup && (
                  <div className="px-4 pb-1 pt-2.5 text-[9.5px] uppercase tracking-[0.18em] text-ink-dim/70">
                    {group}
                  </div>
                )}
                <button
                  data-active={active}
                  onMouseEnter={() => setCursor(i)}
                  onClick={() => activate(i)}
                  className={`flex min-h-[44px] w-full items-center gap-3 px-4 py-2 text-left ${
                    active ? 'bg-accent/12' : ''
                  }`}
                >
                  {row.kind === 'place' ? (
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[13.5px] ${active ? 'text-accent' : 'text-ink'}`}>{row.place.name}</span>
                      <span className="block truncate text-[11px] text-ink-dim">{row.place.hint}</span>
                    </span>
                  ) : row.kind === 'event' ? (
                    <>
                      <span className={`tnum w-[84px] shrink-0 text-[11px] ${active ? 'text-accent' : 'text-ink-dim'}`}>
                        {formatEventDate(row.hit.event)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-[13.5px] ${active ? 'text-accent' : 'text-ink'}`}>
                          {row.hit.event.title}
                        </span>
                        {row.hit.note && (
                          <span className="block truncate text-[11px] text-ink-dim">{row.hit.note}</span>
                        )}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-[13.5px] ${active ? 'text-accent' : 'text-ink'}`}>
                          {row.cmd.label}
                        </span>
                        {row.cmd.hint && (
                          <span className="block truncate text-[11px] text-ink-dim">{row.cmd.hint}</span>
                        )}
                      </span>
                      {active && <span className="shrink-0 text-[10px] text-ink-dim">↵</span>}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
