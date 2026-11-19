// cmd-k / ctrl-k: everything the toolbar offers, addressable by typing.

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useModalFocus } from '../lib/useModalFocus';
import { search, type SearchHit } from '../lib/search';
import { useApp, TAG_FILTERS } from '../lib/useAppState';
import { useWorld } from '../lib/worldContext';
import { TOURS } from '../data/tours';
import { fuzzyFind, SUBSEQUENCE_MAX, type FuzzyHit } from '../lib/fuzzy';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import { formatEventDate, formatYear, type RegionId, type Tag } from '../types';

interface Place {
  id: string;
  kind: 'place' | 'polity' | 'region';
  name: string;
  hint: string;
  /** other names it answers to, searched but not shown */
  aka?: string;
  at: [number, number];
  /** how far in to come, in earth radii */
  distance: number;
}

// a region's frame follows its size: the ones labelled from far out are the big ones
const REGION_DISTANCE: Record<number, number> = { 1: 0.55, 2: 0.4, 3: 0.3 };

type Row = { kind: 'cmd'; cmd: Action } | { kind: 'event'; hit: SearchHit } | { kind: 'place'; place: Place };

// letters that only turn up in order, scattered through a name, are not a match: with
// nothing better the reader should see that nothing matched ("romulus" is in no title)
const real = <T,>(hits: FuzzyHit<T>[]) => hits.filter((h) => h.score > SUBSEQUENCE_MAX);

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
  const control = app.control;
  const atlas = useMemo<Place[]>(() => {
    const out: Place[] = [];
    // the 72 Roman regions don't wait for the world layer: they are the story's own map
    for (const [id, meta] of Object.entries(REGION_META)) {
      if (!meta) continue;
      const rid = id as RegionId;
      // the name the globe gives it this year; Rome's own name stays searchable
      const now = regionName(rid, control[rid] ?? 'unshown', meta.name, year);
      out.push({
        id: `region:${rid}`,
        kind: 'region',
        name: now,
        // meta.name is what the globe calls it in the years it isn't renamed. not "as a Roman
        // province": Celtiberia's Hispania Interior and Northern Britain's Inter Vallum never were one
        hint: now === meta.name ? `Today ${meta.modernHint}` : `Called ${meta.name} in other years`,
        aka: `${meta.name} ${meta.modernHint}`,
        at: meta.labelAnchor,
        distance: REGION_DISTANCE[meta.labelMinZoom] ?? 0.4,
      });
    }
    if (!world) return out;
    for (const p of world.data.polities) {
      const ph = p.phases.find((x) => year >= x.from && year <= x.to) ?? p.phases[0];
      // a phase can carry the name the globe shows for those years (Parthia is "the Parthian
      // kingdom" until 148 BCE); find it by that too, but list it under its usual name
      const phaseNames = [...new Set(p.phases.map((x) => x.name).filter((n): n is string => !!n && n !== p.name))];
      out.push({
        id: `polity:${p.id}`,
        kind: 'polity',
        name: p.name + (p.aka ? ` (${p.aka})` : ''),
        hint: `${formatYear(p.phases[0].from)} to ${formatYear(p.phases[p.phases.length - 1].to)}`,
        aka: phaseNames.join(' '),
        at: ph.label,
        distance: 0.9,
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
        distance: 0.14,
      });
    }
    return out;
  }, [world, year, control]);
  const placeFound = useMemo(
    () =>
      q.trim().length < 3
        ? []
        : // every word: a bare name has no headline to justify half a match, and "julius
          // caesar" would otherwise list four Caesareas ahead of Caesar
          real(fuzzyFind(atlas, (p) => (p.aka ? [p.name, p.aka, p.hint] : [p.name, p.hint]), q, 5, 1)),
    [atlas, q]
  );
  const placeHits = useMemo(() => placeFound.map((m) => m.item), [placeFound]);

  const { events: eventHits, commands, ambiguous, eventsBest, commandsBest } = useMemo(() => {
    const r = search(app.events, q, 8);
    const found = q.trim() === '' ? [] : real(fuzzyFind(actions, (a) => [a.label, a.hint ?? '', a.group], q, 6, 1));
    const cmds = q.trim() === '' ? actions.filter((a) => a.group !== 'Filter').slice(0, 8) : found.map((m) => m.item);
    return {
      events: r.kind === 'hits' ? r.hits.slice(0, 8) : [],
      commands: cmds,
      ambiguous: r.kind === 'ambiguous' ? r : null,
      // a year search has no score: it is exactly what was asked for
      eventsBest: r.kind === 'hits' ? (r.best ?? Infinity) : 0,
      commandsBest: found[0]?.score ?? 0,
    };
  }, [app.events, q, actions]);

  // one flat list so up/down crosses the section breaks, the best-matched kind first:
  // "rubicon" finds the Rubicon, "play" the Play command though "display" is in a
  // headline, "africa proconsularis" the region before events that only say Africa.
  // events lead on a near-tie: they are what the app is for, and "carthage" should open
  // with Carthage's story before the polity whose shorter name scores a little higher
  const flat = useMemo(() => {
    const cmds: Row[] = commands.map((c) => ({ kind: 'cmd', cmd: c }));
    const evs: Row[] = eventHits.map((h) => ({ kind: 'event', hit: h }));
    const places: Row[] = placeHits.map((p) => ({ kind: 'place', place: p }));
    const groups = [
      { best: eventsBest * 1.1, rows: evs },
      { best: placeFound[0]?.score ?? 0, rows: places },
      { best: commandsBest, rows: cmds },
    ];
    // with nothing typed only the commands are there, and they stay in their own order
    return groups.sort((x, y) => y.best - x.best).flatMap((g) => g.rows);
  }, [commands, eventHits, placeHits, eventsBest, commandsBest, placeFound]);

  useEffect(() => setCursor(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  // the rows in runs that share a heading, so each heading can name its group for a screen reader
  const runs = useMemo(() => {
    const out: { group: string; start: number; rows: typeof flat }[] = [];
    flat.forEach((row, i) => {
      const g = row.kind === 'cmd' ? row.cmd.group : row.kind === 'place' ? 'On the globe' : 'Events';
      const last = out[out.length - 1];
      if (last && last.group === g) last.rows.push(row);
      else out.push({ group: g, start: i, rows: [row] });
    });
    return out;
  }, [flat]);

  const listId = useId();
  const optionId = (i: number) => `${listId}-${i}`;

  // said once typing pauses, not on every key
  const count = useMemo(() => {
    if (!q.trim()) return '';
    if (ambiguous) return `${ambiguous.query} could be either side of the year 1: ${-ambiguous.bce} BCE or ${ambiguous.ce} CE`;
    if (!flat.length) return 'Nothing matches';
    const n = (k: number, one: string, many: string) => (k ? `${k} ${k === 1 ? one : many}` : '');
    return [
      n(eventHits.length, 'event', 'events'),
      n(placeHits.length, 'on the globe', 'on the globe'),
      n(commands.length, 'other result', 'other results'),
    ]
      .filter(Boolean)
      .join(', ');
  }, [q, ambiguous, flat.length, eventHits.length, placeHits.length, commands.length]);
  const [announced, setAnnounced] = useState('');
  useEffect(() => {
    const t = window.setTimeout(() => setAnnounced(count), 600);
    return () => window.clearTimeout(t);
  }, [count]);

  // choosing BCE or CE removes the button that had focus; put it back in the field, where
  // the arrows and Enter work
  function pickYear(text: string) {
    setQ(text);
    inputRef.current?.focus();
  }

  function activate(i: number) {
    const row = flat[i];
    if (!row) return;
    if (row.kind === 'cmd') row.cmd.run();
    else if (row.kind === 'place') {
      const p = row.place;
      if (p.kind === 'polity') app.setSelectedPolity(p.id.slice('polity:'.length));
      // a region opens its history in the reader, as a click on the globe does
      else if (p.kind === 'region') app.setSelectedRegion(p.id.slice('region:'.length) as RegionId);
      app.requestGlobe({ at: p.at, distance: p.distance });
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
              // the field keeps keys from the app's shortcuts, so the toggle that opened it has
              // to be answered here
              if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                e.stopPropagation();
                onClose();
                return;
              }
              // Tab goes on to the dialog's focus trap, which listens on the document: stopped
              // here, Shift+Tab from the field walked out of the dialog
              if (e.key === 'Tab') return;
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
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={flat.length > 0}
            aria-controls={listId}
            aria-activedescendant={flat.length ? optionId(Math.min(cursor, flat.length - 1)) : undefined}
            className="tnum h-14 w-full bg-transparent text-[15px] text-ink placeholder:text-ink-dim/70 focus:outline-none no-ring"
          />
          <button onClick={onClose} className="keycap shrink-0 px-2 py-1 text-[11px] text-ink-dim">
            esc
          </button>
        </div>

        {/* tabIndex -1: Chrome and Firefox make a scroller with no tab stops in it a tab stop
            itself; the arrows in the field already move through it */}
        <div ref={listRef} tabIndex={-1} className="scroll-slim min-h-0 flex-1 overflow-y-auto py-1 sm:max-h-[56vh] sm:flex-none">
          {ambiguous && (
            <div className="px-3 py-2.5">
              <p className="text-[12.5px] text-ink-dim">
                There's a {ambiguous.query} on both sides of the year 1. Which one did you mean?
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => pickYear(`${-ambiguous.bce} BCE`)}
                  className="tnum flex-1 rounded border border-line bg-panel-2 py-2 text-[13px] text-ink hover:border-accent/60"
                >
                  {-ambiguous.bce} <span className="era-mark">BCE</span>
                </button>
                <button
                  onClick={() => pickYear(`${ambiguous.ce} CE`)}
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

          <div role="listbox" id={listId} aria-label="Results">
            {runs.map((run) => (
              <div key={`${run.group}-${run.start}`} role="group" aria-labelledby={`${listId}-g${run.start}`}>
                {/* hidden, or a screen reader says the heading twice: once naming the group, once as text */}
                <div
                  id={`${listId}-g${run.start}`}
                  aria-hidden="true"
                  className="px-4 pb-1 pt-2.5 text-[9.5px] uppercase tracking-[0.18em] text-ink-dim/70"
                >
                  {run.group}
                </div>
                {run.rows.map((row, j) => {
                  const i = run.start + j;
                  const active = i === cursor;
                  const key = row.kind === 'cmd' ? row.cmd.id : row.kind === 'place' ? row.place.id : row.hit.event.id;
                  return (
                    // not a button: the field keeps focus and points at the row, so a row is no
                    // tab stop, and a focusable one would end the dialog's Tab loop out of reach
                    <div
                      key={key}
                      id={optionId(i)}
                      role="option"
                      aria-selected={active}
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
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {announced}
          </div>
        </div>
      </div>
    </div>
  );
}
