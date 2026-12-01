// cmd-k / ctrl-k: everything the toolbar offers, addressable by typing. with nothing typed yet it
// offers the way back: what was open lately, and the next turning point not yet read

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useModalFocus } from '../lib/useModalFocus';
import { useExit, useHeld } from '../lib/useExit';
import { search, type SearchHit } from '../lib/search';
import { useApp, TAG_FILTERS } from '../lib/useAppState';
import { useWorld } from '../lib/worldContext';
import { useRecent } from '../lib/recent';
import { useReadLog } from '../lib/readLog';
import { useTourMemory } from '../lib/tourMemory';
import { TOURS } from '../data/tours';
import { eventIndexById } from '../data/events';
import { fuzzyFind, SUBSEQUENCE_MAX, type FuzzyHit } from '../lib/fuzzy';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import { formatEventDate, formatEventNote, formatEventRange, formatYear, type RegionId, type Tag } from '../types';
import { plain } from './Inline';
import { countWord } from './ui';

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

// an event row may carry the name of its own group ('Recently visited'); otherwise it is one of the 'Events'
type Row = { kind: 'cmd'; cmd: Action } | { kind: 'event'; hit: SearchHit; group?: string } | { kind: 'place'; place: Place };

// letters that only turn up in order, scattered through a name, are not a match: with
// nothing better the reader should see that nothing matched ("romulus" is in no title)
const real = <T,>(hits: FuzzyHit<T>[]) => hits.filter((h) => h.score > SUBSEQUENCE_MAX);

interface Action {
  id: string;
  label: string;
  hint?: string;
  /** other words it answers to, searched but not shown ('tours' finds Paths) */
  aka?: string;
  group: string;
  run: () => void;
}

// Cmd-K opened this and closes it again, the same way Escape does
const isToggleKey = (e: KeyboardEvent) => (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';

export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const app = useApp();
  const [q, setQ] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // every way out leaves the way the sheet came in (useExit): Escape, Cmd-K, the backdrop, esc,
  // and a choice, which follows a frame behind the exit's start, so the globe moves as the sheet clears
  const exit = useExit(onClose, isToggleKey);
  const { leaveWith } = exit;
  // the search field takes focus itself; the hook keeps Tab inside and hands focus back on close
  useModalFocus(exit.ref, false);
  useEffect(() => inputRef.current?.focus(), []);

  // a path left part way picks up where it stopped, as its card on the welcome does: started over
  // from here, it lost its place
  const tourMemory = useTourMemory();

  const actions = useMemo<Action[]>(() => {
    const close = (fn: () => void) => () => leaveWith(fn);
    return [
      { id: 'tours', label: 'Paths', hint: `${countWord(TOURS.length, true)} paths through the story`, aka: 'tours guided', group: 'Go', run: close(() => app.setShowLanding(true)) },
      { id: 'errata', label: 'Common mistakes', hint: 'Eighty-two corrections', aka: 'what you probably had wrong misconceptions', group: 'Go', run: close(() => app.setShowMisconceptions(true)) },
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
        aka: 'short full depth',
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
      ...TOURS.map((t) => {
        const stops = t.eventIds.filter((id) => eventIndexById(id) >= 0).length;
        const at = Math.min(tourMemory[t.id]?.at ?? 0, stops - 1);
        const partWay = at > 0 && at < stops - 1;
        return {
          id: `tour-${t.id}`,
          label: t.title,
          hint: partWay ? `Path, stopped at ${at + 1} of ${stops}` : `Path, about ${t.minutes} minutes`,
          aka: 'tour',
          group: 'Paths',
          run: close(() => app.startTour(t.id, partWay ? at : 0)),
        };
      }),
      ...TAG_FILTERS.map((t) => ({
        id: `tag-${t.value}`,
        label: t.value === 'all' ? 'Show every event' : `Only show events about ${t.label.toLowerCase()}`,
        hint: 'Filter',
        group: 'Filter',
        run: close(() => app.setTagFilter(t.value as Tag | 'all')),
      })),
    ];
  }, [app, leaveWith, tourMemory]);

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
    const found = q.trim() === '' ? [] : real(fuzzyFind(actions, (a) => [a.label, a.hint ?? '', a.group, a.aka ?? ''], q, 6, 1));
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

  // with nothing typed: the way back to the events open lately (newest first, the open one left
  // out), then the next turning point after this one that hasn't been read. typing hides both.
  // 'visited', not 'read': a few seconds open puts an event on the recent list, well short of what
  // the read marks count as read
  const recent = useRecent();
  const read = useReadLog();
  const memoryRows = useMemo<Row[]>(() => {
    const back = recent
      .filter((id) => id !== app.event.id)
      .map(eventIndexById)
      .filter((i) => i >= 0)
      .slice(0, 5);
    const rows: Row[] = back.map((i) => ({ kind: 'event', hit: { index: i, event: app.events[i] }, group: 'Recently visited' }));
    const next = app.events.findIndex((e, i) => i > app.index && e.weight === 3 && !read.has(e.id) && !back.includes(i));
    if (next >= 0) {
      const e = app.events[next];
      rows.push({ kind: 'event', hit: { index: next, event: e, note: plain(e.headline) }, group: 'Next turning point you haven’t read' });
    }
    return rows;
  }, [recent, read, app.event.id, app.index, app.events]);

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
    // with nothing typed the way back comes first, then the commands in their own order
    if (!q.trim()) return [...memoryRows, ...cmds];
    return groups.sort((x, y) => y.best - x.best).flatMap((g) => g.rows);
  }, [q, memoryRows, commands, eventHits, placeHits, eventsBest, commandsBest, placeFound]);
  // what's drawn holds still while the sheet leaves: opening an event takes it out of the recent
  // rows, and the list reshuffled under the fade with the highlight on another row
  const shown = useHeld(flat, exit.leaving);

  useEffect(() => setCursor(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  // the rows in runs that share a heading, so each heading can name its group for a screen reader
  const runs = useMemo(() => {
    const out: { group: string; start: number; rows: typeof shown }[] = [];
    shown.forEach((row, i) => {
      const g = row.kind === 'cmd' ? row.cmd.group : row.kind === 'place' ? 'On the globe' : (row.group ?? 'Events');
      const last = out[out.length - 1];
      if (last && last.group === g) last.rows.push(row);
      else out.push({ group: g, start: i, rows: [row] });
    });
    return out;
  }, [shown]);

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
      leaveWith(() => {
        if (p.kind === 'polity') app.setSelectedPolity(p.id.slice('polity:'.length));
        // a region opens its history in the reader, as a click on the globe does
        else if (p.kind === 'region') app.setSelectedRegion(p.id.slice('region:'.length) as RegionId);
        app.requestGlobe({ at: p.at, distance: p.distance });
      });
    } else leaveWith(() => app.jumpFree(row.hit.index));
  }

  return (
    <div
      ref={exit.ref}
      className="veil-in dlg dlg-veil-search fixed inset-0 z-[60] flex items-stretch justify-center pt-[env(safe-area-inset-top,0px)] sm:items-start sm:p-4 sm:pt-[12vh]"
      {...exit.backdrop}
      onAnimationStart={exit.onAnimationStart}
      onAnimationEnd={exit.onAnimationEnd}
      data-leaving={exit.leaving ? '' : undefined}
      // Cmd-K again while it leaves keeps it, from where it was (dialogs.css)
      data-kept={exit.kept ? '' : undefined}
      inert={exit.leaving}
      role="dialog"
      // leaving, it is no longer modal: the keys go on to what's beneath
      aria-modal={!exit.leaving}
      aria-label="Search"
    >
      <div
        className="glass-strong plate-in flex w-full flex-col overflow-hidden sm:h-auto sm:max-w-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* the line under the field fades at both ends, warm where the typing is */}
        <div className="dlg-hair-gold flex shrink-0 items-center gap-2 border-b px-4">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className={`shrink-0 transition-colors ${q ? 'text-accent' : 'text-ink-dim'}`}>
            <circle cx="7" cy="7" r="4.6" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10.6 10.6 14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={q}
            // as much as the search reads (fuzzy.ts)
            maxLength={200}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              // Escape and Cmd-K never get here: the dialog takes them first, on the way down
              // (useExit). Tab goes on to the dialog's focus trap, which listens on the document:
              // stopped here, Shift+Tab from the field walked out of the dialog
              if (e.key === 'Tab') return;
              // the field keeps every other key from the app's shortcuts
              e.stopPropagation();
              if (e.key === 'ArrowDown') {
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
            aria-expanded={shown.length > 0}
            aria-controls={listId}
            aria-activedescendant={shown.length ? optionId(Math.min(cursor, shown.length - 1)) : undefined}
            className="tnum h-14 w-full bg-transparent text-[15px] text-ink placeholder:text-ink-dim/70 focus:outline-none no-ring"
          />
          {/* on a phone search fills the screen and this is its only way out: .tap gives it a finger's 44px */}
          <button type="button" onClick={exit.close} aria-label="Close search (Esc)" className="keycap dlg-key btn-ghost tap shrink-0 px-2 py-1 text-[11px] text-ink-dim">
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
                {/* grey, so grey on hover: only what is already gold turns gold */}
                <button
                  type="button"
                  onClick={() => pickYear(`${-ambiguous.bce} BCE`)}
                  className="dlg-btn tnum flex-1 rounded-lg py-2 text-[13px] text-ink!"
                >
                  {-ambiguous.bce} <span className="era-mark">BCE</span>
                </button>
                <button
                  type="button"
                  onClick={() => pickYear(`${ambiguous.ce} CE`)}
                  className="dlg-btn tnum flex-1 rounded-lg py-2 text-[13px] text-ink!"
                >
                  {ambiguous.ce} <span className="era-mark">CE</span>
                </button>
              </div>
            </div>
          )}

          {shown.length === 0 && !ambiguous && (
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
                  className="eyebrow px-4 pb-1 pt-2.5 leading-[14.25px] text-ink-dim!"
                >
                  {run.group}
                </div>
                {run.rows.map((row, j) => {
                  const i = run.start + j;
                  const active = i === cursor;
                  const key = row.kind === 'cmd' ? row.cmd.id : row.kind === 'place' ? row.place.id : row.hit.event.id;
                  // an event's date is set in two lines (the year, then its qualifier); said as one
                  const named = row.kind === 'event' ? `${formatEventDate(row.hit.event)}, ${row.hit.event.title}${row.hit.note ? `. ${row.hit.note}` : ''}` : undefined;
                  return (
                    // not a button: the field keeps focus and points at the row, so a row is no
                    // tab stop, and a focusable one would end the dialog's Tab loop out of reach.
                    // a row takes the highlight when the mouse moves over it, not when it comes to
                    // lie under a mouse standing still: the list opening, filtering or scrolling
                    // beneath the pointer sends the row a mouseenter all the same, and Enter on the
                    // empty field then opened whatever the pointer rested on, not the first row
                    <div
                      key={key}
                      id={optionId(i)}
                      role="option"
                      aria-label={named}
                      aria-selected={active}
                      data-active={active}
                      onMouseMove={(e) => {
                        if (e.movementX || e.movementY) setCursor(i);
                      }}
                      onClick={() => activate(i)}
                      className="dlg-option flex min-h-[44px] w-full items-center gap-3 px-4 py-2 text-left"
                    >
                      {row.kind === 'place' ? (
                        <span className="min-w-0 flex-1">
                          <span className={`block truncate text-[13.5px] ${active ? 'text-accent' : 'text-ink'}`}>{row.place.name}</span>
                          <span className="block truncate text-[11px] text-ink-dim">{row.place.hint}</span>
                        </span>
                      ) : row.kind === 'event' ? (
                        <>
                          {/* the year never wraps; its qualifier ('August 2', 'c.') sits dim beneath,
                              so every row keeps the same rhythm. 88px: the widest range, '27 BCE –
                              14 CE', sets at 82 */}
                          <span className="tnum w-[88px] shrink-0">
                            <span className={`block whitespace-nowrap text-[11px] font-medium transition-colors ${active ? 'text-accent' : 'text-ink-dim'}`}>
                              {formatEventRange(row.hit.event)}
                            </span>
                            {formatEventNote(row.hit.event) && (
                              <span className="block text-[10.5px] leading-tight text-ink-dim">{formatEventNote(row.hit.event)}</span>
                            )}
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
                          {active && (
                            <span className="shrink-0 text-[10.5px] font-medium text-accent/85" aria-hidden="true">
                              Enter
                            </span>
                          )}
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
