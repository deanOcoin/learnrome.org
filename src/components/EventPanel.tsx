import { Fragment, Suspense, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from 'react';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import { READ_MINUTES } from '../data/events';
import { TAG_FILTERS, useApp, type Arrival } from '../lib/useAppState';
import type { ControlChange, ControlTimeline } from '../lib/resolveControl';
import { useProse } from '../lib/prose';
import type { Prose } from '../data/events/full';
import { DUR, EASE_GLIDE, motionOK, play, useStepCadence } from '../lib/motion';
import { reportNamed, reportPointed, reportThreadAt, reportThreadOpen, useLanding } from '../lib/landing';
import { eventPlace, howFar, sameGround, threadEnds } from '../lib/eventPlace';
import { lensOpen, lensReady, requestLens, subscribeLens } from '../lib/lensBridge';
import { LENS_OFFER } from '../lib/lensOffer.gen';
import { writtenWhen } from '../data/writers';
import { useReadLog } from '../lib/readLog';
import { gapPhrase, lasted, yearsBetween } from '../lib/timeWords';
import { useViewport } from '../lib/useViewport';
import { JOURNEY_GROUPS, eraFacts, journeyBetween, journeyLine, turningPointsAhead, type EraFacts } from '../lib/journey';
import { LAST_CHANGE_HERE } from '../lib/lastChange.gen';
import { globeAvailable, placesFor, placesInBody, useGlobeLost, type Place, type PlaceLinks } from '../lib/places';
import { HORIZON_EVENTS } from '../data/world/generated/horizon-events.gen';
import { HORIZON_HEARD, horizonNames } from '../lib/horizonSaid';
import { useWorld } from '../lib/worldContext';
import { peekFindTarget, takeFindTarget, useFindTargetVersion } from '../lib/findTarget';
import { ERAS, STATUS_PHRASE, formatEventDate, formatEventRange, formatSpan, formatYear, type ControlStatus, type EraId, type RegionId, type RomeEvent, type Tag } from '../types';
import Inline, { plain } from './Inline';
import { useTermLinks } from '../lib/terms';
import { STATUS_SWATCH } from '../lib/statusStyle';
import { ArrowGlyph } from './ui';
import { useNeighbours } from './Reader';
import { lazyOr } from '../lib/lazyOr';
import { eraPhrase } from './YearCaption';
import { ON_THE_GLOBE_ID } from '../lib/globeCard';
import { loadStoryIndex, preloadRulers, useRulerIndex } from '../lib/rulers';
import type { StoryIndex } from '../lib/rulerIndex';
import type { Ruled } from '../rulers/offers';
import { ERA_STORIES, STORY_EVENTS } from '../lib/storyEvents.gen';
import { useWatchLog } from '../lib/watchLog';
import { EraStories, StoryCard, StoryCardRoom, type EraStory } from './StoryCard';
import Written from './Written';

// the quiet row lives with the card; the tour bar and a power's panel still take it from here
export { WatchStory } from './StoryCard';

// the recap only ever shows at a path's last stop, so it stays out of the first paint. it's
// fetched once a path is running (EventPanel), well before the last stop. a chunk that won't
// arrive leaves the end of the path without it rather than taking the reading down
const loadRecap = () => import('./TourRecap');
const TourRecap = lazyOr(loadRecap, () => null);
// the evidence pill's notes and the found paragraph: fetched ahead whenever the open entry isn't
// well attested, so the notes are usually in before the pill is pressed. one that won't come
// leaves the pill's stock sentence alone
const loadExtras = () => import('./ReaderExtras');
const SourceNotes = lazyOr(loadExtras, () => null);
// Share at an entry's foot comes with the same small chunk, and the share helper with it: asked
// for as soon as an entry's text is in, so the button is there long before the foot is reached
// and so does the note a theme leaves under the meta line when it is turned on there
const FilterSaid = lazyOr<{ tag: Tag | 'all'; onClear: () => void }>(
  () => loadExtras().then((m) => ({ default: m.FilterSaid })),
  () => null
);
const ShareEntry = lazyOr<{ id: string; title: string }>(
  () => loadExtras().then((m) => ({ default: m.ShareEntry })),
  () => null
);

// what each era's name means (src/data/eras.ts): a kilobyte of words that only an era's first
// entry shows, so it stays out of the first paint. fetched at once where such an entry is open,
// and a few seconds after any other, so the sentence is nearly always in before it is wanted.
// one that fails is asked for again by the next entry
let eraMeans: Readonly<Record<EraId, string>> | null = null;
let eraMeansAsked: Promise<void> | null = null;
// asked again at each era's opening, so a download that failed once is tried at the next one
function useEraMeans(now: boolean, era: string | undefined) {
  const [, landed] = useState(0);
  useEffect(() => {
    if (eraMeans) return;
    const t = window.setTimeout(
      () =>
        (eraMeansAsked ??= import('../data/eras').then((m) => {
          eraMeans = m.ERA_MEANS;
        })).then(
          () => landed(1),
          () => (eraMeansAsked = null)
        ),
      now ? 0 : 4000
    );
    return () => window.clearTimeout(t);
  }, [now, era]);
  return eraMeans;
}

export type ReadingDepth = 'brief' | 'full';

/**
 * whether a year has someone to name: from Romulus on, but for the triumvirs' years (43 to 28
 * BCE), where the roster has no one man and the line says nothing. the words themselves come
 * only from the rulers' index, which arrives after first paint; this is known at first paint, so
 * the line's room is kept exactly where a line is coming and nowhere else, and nothing moves when
 * it lands. EventPanel.test.ts holds it to the index for every entry's year
 */
export const hasRulerLine = (year: number) => year >= -753 && (year < -43 || year > -28);

/**
 * who ruled in an entry's year, for the phone's sheet: null where there is no line (a desktop,
 * whose caption over the globe says it; a year with no one), else the line, its words null while
 * the index is on its way
 */
export function whoRuledIn(sheet: boolean, year: number, ix: Pick<StoryIndex, 'ruledIn'> | null): { ruled: Ruled | null } | null {
  if (!sheet || !hasRulerLine(year)) return null;
  const ruled = ix ? ix.ruledIn(year) : null;
  return ix && !ruled ? null : { ruled };
}

/**
 * the line itself: 'Who ruled: Vespasian, then Titus', each name a button that opens that ruler,
 * as under the year on a desktop. the lead-in is there for 'The Republic' and for four names in a
 * row, which mean little bare under a title; a screen reader hears the caption's own sentence.
 * one line of room from the start (most lines are one), so the index landing moves nothing
 */
export function WhoRuled({ ruled, onRuler }: { ruled: Ruled | null; onRuler: (id: string) => void }) {
  return (
    <p className="mt-1.5 min-h-[18px] text-[12px] leading-[18px] text-ink-dim">
      {ruled && (
        <>
          Who ruled<span className="sr-only"> the Romans in this year</span>:{' '}
          {ruled.parts.map((p, i) =>
            p.id ? (
              <button key={p.id} type="button" onPointerEnter={preloadRulers} onFocus={preloadRulers} onClick={() => onRuler(p.id!)} className="who-hit rounded-sm font-medium text-ink underline decoration-ink/35 decoration-dotted underline-offset-[3px]">
                {p.text}
              </button>
            ) : (
              <span key={i}>{p.text}</span>
            )
          )}
        </>
      )}
    </p>
  );
}

interface Props {
  event: RomeEvent;
  diff: ControlChange[];
  events: RomeEvent[];
  /** the reading's own links pass trail, so the entry they open offers the way back */
  onJumpToEvent: (id: string, opts?: { trail?: boolean }) => void;
  depth: ReadingDepth;
  onDepthChange: (d: ReadingDepth) => void;
  /** what the reader chose, where the reading is held at another depth for now (playback shows
   *  Short): the switch shows the choice, dimmed, never a Short nobody picked */
  chosenDepth?: ReadingDepth;
  /** in the phone's sheet: the switch is sized for a thumb, and no fold button sits over the date */
  sheet?: boolean;
  /** the caller supplies the scroll container and padding */
  bare?: boolean;
}

const RELIABILITY: Record<RomeEvent['reliability'], { label: string; hint: string }> = {
  legendary: { label: 'Legend', hint: 'What the Romans told about themselves. Treat it as story, not record.' },
  reconstructed: { label: 'Reconstructed', hint: 'The sources are thin, so modern scholars have filled the gaps.' },
  contested: { label: 'Sources disagree', hint: 'Our sources are hostile, late, or partly invented here.' },
  'well-attested': { label: 'Well attested', hint: 'Several good sources agree on this.' },
};

// what a tag's button offers, the way a person would say it. each keeps the menu's label inside,
// so the button's name contains the word it shows
const TAG_EVENTS: Record<Tag, string> = {
  military: 'military events',
  constitutional: 'constitutional events',
  succession: 'events about succession',
  economic: 'events about the economy',
  legal: 'events about law',
  religious: 'events about religion',
  social: 'events about society',
  slavery: 'events about slavery',
  'daily-life': 'events about daily life',
  culture: 'events about culture',
  spectacle: 'events about spectacle',
  infrastructure: 'events about infrastructure',
};
const tagLabel = (t: Tag) => TAG_FILTERS.find((f) => f.value === t)?.label ?? t;

// a link in the reading is about to go with the event it sits in, or a button with what it
// changes. Chrome and Firefox would drop focus to the page, where Space plays the story; hand it
// to the reading first
const keepFocus = (from: HTMLElement) => (from.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });

// where a region stands, said so it can follow 'from' or 'to', in the words a newcomer reads the
// map by (the key's own: Rome is brighter where its hold is firmer). 'the Roman core' is the key's
// own name for the brightest gold, and the honest one: before the Social War most of it was allies'
// land, not Rome's ('Rome's own land' said otherwise of Cannae's Campania). Parthia's hands are
// Persian ones once the Sasanians take over in 224
function said(s: ControlStatus, year: number): string {
  switch (s) {
    case 'core':
      return 'the Roman core';
    case 'client':
      return 'a client state under Rome';
    case 'transient':
      return 'a brief Roman hold';
    case 'lost':
      return 'former Roman land';
    case 'rival-carthage':
      return 'Carthaginian hands';
    case 'rival-hellenistic':
      return 'Hellenistic hands';
    case 'rival-parthia':
      return year < 224 ? 'Parthian hands' : 'Persian hands';
    case 'rival-celtic':
      return 'Celtic hands';
    case 'rival-germanic':
      return 'Germanic hands';
    case 'rival-steppe':
      return 'the peoples of the steppe';
    default:
      return STATUS_PHRASE[s];
  }
}

/** the end of a sentence that names one region or several: 'go from the Roman core to contested ground' */
function changeTail(from: ControlStatus, to: ControlStatus, many: boolean, year: number): string {
  if (to === 'lost') return many ? 'are lost to Rome' : 'is lost to Rome';
  // a land the map hadn't drawn before simply comes onto it; one it stops drawing leaves it
  if (to === 'unshown') return many ? 'drop off the map' : 'drops off the map';
  if (from === 'unshown') {
    const how = to === 'rival-steppe' ? 'held by the peoples of the steppe' : to.startsWith('rival-') ? `in ${said(to, year)}` : `as ${said(to, year)}`;
    return `${many ? 'come' : 'comes'} onto the map ${how}`;
  }
  return `${many ? 'go' : 'goes'} from ${said(from, year)} to ${said(to, year)}`;
}

const ROMAN_HOLD = new Set<ControlStatus>(['core', 'provincial', 'client']);

/**
 * went, knowing where the land stood before: one the map had not drawn came onto it, and one
 * coming back to a Roman standing it had held before came back (Campania after Hannibal did not
 * 'join' anything, and Moesia in 270 had been a province for centuries)
 */
function wentFrom(to: ControlStatus, from: ControlStatus | undefined, wasRoman: boolean, many: boolean, year: number): string {
  if (from === 'unshown' && to !== 'unshown' && to !== 'lost') {
    const how = to === 'rival-steppe' ? 'held by the peoples of the steppe' : to.startsWith('rival-') ? `in ${said(to, year)}` : `as ${said(to, year)}`;
    return `came onto the map ${how}`;
  }
  if (wasRoman && from && !ROMAN_HOLD.has(from) && ROMAN_HOLD.has(to)) {
    if (to === 'core') return 'came back to the Roman core';
    if (to === 'provincial') return many ? 'were Roman provinces again' : 'was a Roman province again';
    return 'came back under Rome';
  }
  return went(to, many, year);
}

// the same in the past tense, for the last change before a quiet event: [one, several]
function went(to: ControlStatus, many: boolean, year: number): string {
  const v: Record<ControlStatus, [string, string]> = {
    core: ['joined the Roman core', 'joined the Roman core'],
    provincial: ['became a Roman province', 'became Roman provinces'],
    client: ['became a client state', 'became client states'],
    contested: ['became contested ground', 'became contested ground'],
    transient: ['came briefly under Rome', 'came briefly under Rome'],
    breakaway: ['broke away from Rome', 'broke away from Rome'],
    lost: ['was lost to Rome', 'were lost to Rome'],
    unshown: ['dropped off the map', 'dropped off the map'],
    'rival-carthage': ['went to Carthage', 'went to Carthage'],
    'rival-hellenistic': ['passed into Hellenistic hands', 'passed into Hellenistic hands'],
    'rival-parthia': year < 224 ? ['went to Parthia', 'went to Parthia'] : ['went to Persia', 'went to Persia'],
    'rival-celtic': ['went to the Celts', 'went to the Celts'],
    'rival-germanic': ['went to the Germanic peoples', 'went to the Germanic peoples'],
    'rival-steppe': ['fell to the peoples of the steppe', 'fell to the peoples of the steppe'],
  };
  return v[to][many ? 1 : 0];
}

// the later events that name each event in their connects, built once per corpus
const ledTo = new WeakMap<RomeEvent[], Map<string, RomeEvent[]>>();
function laterEvents(events: RomeEvent[]): Map<string, RomeEvent[]> {
  let m = ledTo.get(events);
  if (m) return m;
  m = new Map();
  // the corpus is in year order, so each list comes out nearest first
  for (const e of events) {
    for (const id of e.connects ?? []) {
      const list = m.get(id);
      if (list) list.push(e);
      else m.set(id, [e]);
    }
  }
  ledTo.set(events, m);
  return m;
}

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

// the first late text after the page opens isn't faded: it may be the largest paint, and a fade
// from nothing would hide it from the browser's measure of when the page was ready
let firstTextShown = false;

const PULSE: Keyframe[] = [
  { transform: 'scale(1)', opacity: 0.6 },
  { transform: 'scale(2.2)', opacity: 0 },
];

// the dots light once an arrival, not once a mount: folding the side reader and opening it again,
// or closing a region's history, mounts a fresh reading on the same arrival, and nothing has
// landed then. every step, jump and Back is a new arrival, so a return still lights them
const litFor = new WeakSet<Arrival>();
// when a reading first saw each arrival, which is when its event opened in front of the reader.
// one that came while no reading was there (folded away, a region's history open) opened unseen,
// so only a landing still to come can light it
const seenAt = new WeakMap<Arrival, number>();

function StatusDot({ s, pulse = false }: { s: ControlStatus; pulse?: boolean }) {
  const fill = STATUS_SWATCH[s];
  return (
    <span
      className="status-dot align-[0.05em]"
      style={fill ? { background: fill, color: fill } : { border: '1px dashed var(--color-status-lost-outline)', color: 'var(--color-status-lost-outline)' }}
      data-hollow={fill ? undefined : ''}
      aria-hidden="true"
    >
      {pulse && <span className={`status-ring ${fill ? '' : 'border-dashed'}`} data-pulse="" />}
    </span>
  );
}

/**
 * what the three hooks below share: measure now, again when `watch` changes size (a frame later
 * where `late`, outside the observer's callback) and once more when the fonts are in (a late font
 * can move a word to the other row without changing any size). `setup` hands back the measurement,
 * or nothing where there is nothing to measure
 */
function useMeasured(watch: RefObject<HTMLElement | null>, key: unknown, setup: () => (() => void) | undefined, late = false) {
  useLayoutEffect(() => {
    const seen = watch.current;
    const mark = seen ? setup() : undefined;
    if (!seen || !mark) return;
    mark();
    let raf = 0;
    const ro = new ResizeObserver(
      late
        ? () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(mark);
          }
        : () => mark()
    );
    ro.observe(seen);
    let live = true;
    document.fonts?.ready.then(() => live && mark());
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
    // setup is made anew each render and reads only refs: the key says when to measure again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch, key]);
}

/**
 * on touch, rows of the meta line that put a button over a button are spaced a finger apart
 * (data-stacked), so each reaches 44px without taking the other's taps. a wrapped row of plain
 * words needs no room: spacing every wrap that wide left '3 min read' stranded on a line of its own
 */
function useStackedRows(ref: RefObject<HTMLElement | null>, key: unknown) {
  // the line itself is watched, and measured in the observer's own callback
  useMeasured(ref, key, () => {
    const el = ref.current;
    if (!el || !window.matchMedia?.('(pointer: coarse)').matches) return;
    return () => {
      const reach = [...el.querySelectorAll('button')].map((b) => {
        const r = b.getBoundingClientRect();
        const half = Math.max(r.width, 44) / 2;
        const mid = r.left + r.width / 2;
        return { top: r.top, bottom: r.bottom, left: mid - half, right: mid + half };
      });
      el.toggleAttribute('data-stacked', reach.some((a) => reach.some((b) => b.top >= a.bottom && b.left < a.right && b.right > a.left)));
    };
  });
}

/**
 * the reading time ends the meta line where it fits on a row with something else. where it would
 * wrap onto a row of its own (a narrow phone, a short side reader, two long themes) it isn't shown
 * (data-lone; a screen reader still hears it): a row for three words pushed the headline under the
 * fold. measured with the time in place. a change of column is seen through the heading's width,
 * never the line's own size, which this changes, and acted on a frame later, outside the
 * observer's callback
 */
function useLoneLength(line: RefObject<HTMLElement | null>, column: RefObject<HTMLElement | null>, key: unknown) {
  useMeasured(
    column,
    key,
    () => {
      const el = line.current;
      if (!el) return;
      return () => {
        el.removeAttribute('data-lone');
        const len = el.querySelector('[data-length]');
        const before = len?.previousElementSibling;
        // it's the last item, so once it wraps it's alone on its row
        if (len && before) el.toggleAttribute('data-lone', len.getBoundingClientRect().top >= before.getBoundingClientRect().bottom);
      };
    },
    true
  );
}

/**
 * how long a span lasted follows its dates where it fits on their last line. where it would make
 * the line taller (a narrow phone, a long date beside the Short and Full switch) it isn't shown
 * (data-lone; its twin is still heard), so the line never changes height. measured both ways
 * rather than by where the words land: the duration can take the date's last word down with it.
 * a change of column is seen through the heading's width, as useLoneLength sees it
 */
function useLoneLasted(line: RefObject<HTMLElement | null>, column: RefObject<HTMLElement | null>, key: unknown) {
  useMeasured(
    column,
    key,
    () => {
      const el = line.current;
      if (!el || !el.querySelector('[data-lasted]')) return;
      return () => {
        el.removeAttribute('data-lone');
        const withIt = el.getBoundingClientRect().height;
        el.setAttribute('data-lone', '');
        const without = el.getBoundingClientRect().height;
        if (withIt <= without + 0.5) el.removeAttribute('data-lone');
      };
    },
    true
  );
}

/**
 * a place pressed with the phone sheet at full brings the sheet down to half, so the globe can be
 * seen turning (AppShell), and the word went down with it, under the fold. once the sheet has
 * settled, the reading brings the word back into view a third of the way down what shows, so the
 * lines before it come too. a wheel, a touch or a key in the reading meanwhile is the reader's
 * own move and stops it, and so does another event
 */
function useBringBack(key: string) {
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), [key]);
  // foot: its foot set just above the reading's foot (an open row's actions, with its text over them)
  return (el: HTMLElement, foot = false) => {
    stop.current?.();
    const sc = el.closest<HTMLElement>('[data-reader-scroll]');
    if (!sc) return;
    const kinds = ['wheel', 'touchstart', 'keydown'] as const;
    const t0 = performance.now();
    let raf = 0;
    let last = -1;
    let still = 0;
    const end = () => {
      cancelAnimationFrame(raf);
      kinds.forEach((k) => sc.removeEventListener(k, end));
      if (stop.current === end) stop.current = null;
    };
    const tick = () => {
      // settled: the sheet's 260 ms are over and the reading has kept its height for two frames
      // (a busy phone can run late)
      const h = sc.clientHeight;
      still = h === last ? still + 1 : 0;
      last = h;
      const waited = performance.now() - t0;
      if (waited < 300 || (still < 2 && waited < 1200)) {
        raf = requestAnimationFrame(tick);
        return;
      }
      end();
      if (!el.isConnected) return;
      const s = sc.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      // the side reader's strip covers its top, and its scroll padding says how far
      const top = s.top + (parseFloat(getComputedStyle(sc).scrollPaddingTop) || 0);
      if (r.top >= top && r.bottom <= s.bottom) return;
      // the actions' foot to the reading's, but never the row's own name above the reading's top:
      // where the whole row is taller than the window it stays at the top and reads down
      const head = el.closest('li')?.getBoundingClientRect().top ?? r.top;
      const by = foot ? Math.min(r.bottom - s.bottom + 12, head - top) : r.top - top - (s.bottom - top - r.height) / 3;
      sc.scrollTo({ top: sc.scrollTop + by, behavior: motionOK() ? 'smooth' : 'auto' });
    };
    kinds.forEach((k) => sc.addEventListener(k, end, { passive: true }));
    raf = requestAnimationFrame(tick);
    stop.current = end;
  };
}

interface ChangeGroup {
  key: string;
  from: ControlStatus;
  to: ControlStatus;
  regions: RegionId[];
}

// changes that share a from and a to are one line, biggest first; a stable sort keeps the
// corpus's order between equals
function groupChanges(changes: ControlChange[], byEnd = false): ChangeGroup[] {
  const m = new Map<string, ChangeGroup>();
  for (const c of changes) {
    const key = byEnd ? c.to : `${c.from}>${c.to}`;
    const g = m.get(key);
    if (g) g.regions.push(c.region);
    else m.set(key, { key, from: c.from, to: c.to, regions: [c.region] });
  }
  return [...m.values()].sort((a, b) => b.regions.length - a.regions.length);
}

// an item that sets the punctuation after it itself: an event's title, which can wrap
type Said = ReactNode | ((after: string) => ReactNode);

/**
 * a list joined the way it's said: 'a', 'a and b', 'a, b and c', then end. a button is an inline
 * block, and Chrome will break the line right after one and start the next with its comma, so
 * each comma (and the end) is held on one line with the item before it
 */
function spoken(items: Said[], end = ''): ReactNode {
  const n = items.length;
  return items.map((it, i) => {
    const after = i === n - 1 ? end : i < n - 2 ? ',' : '';
    const held = typeof it === 'function' ? it(after) : after ? <span className="whitespace-nowrap">{it}{after}</span> : it;
    return (
      <Fragment key={i}>
        {held}
        {i < n - 2 ? ' ' : i === n - 2 ? ' and ' : ''}
      </Fragment>
    );
  });
}

function RegionName({ region, status, year, onOpen }: { region: RegionId; status: ControlStatus; year: number; onOpen: (r: RegionId, el: HTMLElement) => void }) {
  const meta = REGION_META[region];
  // the name the globe gives it in that year, as it stands then
  const name = meta ? regionName(region, status, meta.name, year) : region;
  return (
    <button
      type="button"
      onClick={(e) => onOpen(region, e.currentTarget)}
      // held with its comma, it would inherit the nowrap; a name that has to wrap reads left to right
      className="inline-hit whitespace-normal rounded-sm text-left font-medium text-ink underline decoration-ink/35 decoration-dotted underline-offset-[3px] transition-colors hover:decoration-ink hover:decoration-solid"
    >
      {name}
      <span className="sr-only">, open its history</span>
    </button>
  );
}

/**
 * an event's title in a sentence, a jump link with the trail. the punctuation after it sits inside
 * it: a title too long for the line wraps as a box as wide as the column, and punctuation held
 * beside that box lands past its far edge, a gap away from the last word
 */
function TitleLink({ event, after = '', dated = false, onPick }: { event: RomeEvent; after?: string; dated?: boolean; onPick: (id: string, el: HTMLElement) => void }) {
  return (
    <button type="button" onClick={(e) => onPick(event.id, e.currentTarget)} className="inline-hit group/title rounded-sm text-left">
      {/* dotted at rest, like the region names: on a phone there's no hover to find it by */}
      <span className="font-medium text-ink underline decoration-ink/35 decoration-dotted underline-offset-[3px] group-hover/title:decoration-solid group-hover/title:decoration-ink">{event.title}</span>
      {/* the year, for a listener, where the sentence doesn't say it */}
      {dated && <span className="sr-only">, {formatYear(event.year)}</span>}
      {after && <span aria-hidden="true">{after}</span>}
    </button>
  );
}

/**
 * changes said as sentences, one per kind of change: 'Campania, Apulia and Lucania & Bruttium go
 * from the Roman core to contested ground.' more than six names show five and the rest on request
 */
function ChangeLines({
  changes,
  year,
  nameAs,
  pulse = false,
  namesOnly = false,
  onOpen,
  onHover,
}: {
  changes: ControlChange[];
  year: number;
  /** which side of the change names the region: the status it has in the year being read */
  nameAs: 'from' | 'to';
  pulse?: boolean;
  /** a round trip under its own heading: the names alone, grouped by where they ended up */
  namesOnly?: boolean;
  onOpen: (r: RegionId, el: HTMLElement) => void;
  onHover?: (li: HTMLElement) => void;
}) {
  const groups = useMemo(() => groupChanges(changes, namesOnly), [changes, namesOnly]);
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const listRef = useRef<HTMLUListElement>(null);
  const showAll = (g: ChangeGroup) => {
    setOpen((s) => new Set(s).add(g.key));
    // the button goes with the click: keep the keyboard on the first name it uncovered (counted
    // across the line, since each name is held in a span with its comma)
    requestAnimationFrame(() => listRef.current?.querySelectorAll<HTMLElement>(`[data-group="${g.key}"] button`)[5]?.focus());
  };
  return (
    // the sentences stand further apart than their lines do (see reader-content.css)
    <ul ref={listRef} className="change-lines space-y-2.5">
      {groups.map((g) => {
        const all = g.regions.length <= 6 || open.has(g.key);
        const shown = all ? g.regions : g.regions.slice(0, 5);
        const names: ReactNode[] = shown.map((r) => <RegionName key={r} region={r} status={nameAs === 'to' ? g.to : g.from} year={year} onOpen={onOpen} />);
        if (!all)
          names.push(
            <button key="more" type="button" onClick={() => showAll(g)} className="inline-hit whitespace-normal rounded-sm text-left font-medium text-ink underline decoration-ink/35 underline-offset-[3px] hover:decoration-ink">
              {g.regions.length - 5} more
              <span className="sr-only">: show them</span>
            </button>
          );
        return (
          <li
            key={g.key}
            data-group={g.key}
            className="flex items-baseline gap-2"
            onPointerEnter={(e) => e.pointerType === 'mouse' && onHover?.(e.currentTarget)}
            onFocus={(e) => {
              // once as focus comes into the line, not again as it moves along the names
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onHover?.(e.currentTarget);
            }}
          >
            <StatusDot s={g.to} pulse={pulse} />
            <span className="min-w-0 text-ink-dim">
              {/* the names alone end on a button, which holds the full stop */}
              {spoken(names, namesOnly ? '.' : '')}
              {namesOnly ? '' : ` ${changeTail(g.from, g.to, g.regions.length > 1, year)}.`}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** lights the dots in 'On the globe' as the camera lands. it draws nothing: a flight being planned
 * starts its timer here, and used to draw the whole reading a second time to do it. mounted with the
 * reading and never keyed by the entry, or the dots would light on the first paint */
function LightDots({ card, arrival, cadence, count }: { card: RefObject<HTMLElement | null>; arrival: Arrival; cadence: ReturnType<typeof useStepCadence>; count: number }) {
  const landing = useLanding();
  // a reading that has only just mounted didn't see its arrival happen
  const fresh = useRef(true);
  useEffect(() => {
    if (!seenAt.has(arrival)) seenAt.set(arrival, fresh.current ? -Infinity : performance.now());
    fresh.current = false;
    // the event the page opened on stays still: nothing animates on the first paint
    if (arrival.from < 0 || litFor.has(arrival) || cadence === 'fast' || !motionOK() || count === 0) return;
    const now = performance.now();
    const wait = landing - now;
    // landed already, or nothing flies (the flat map, a globe still loading): light up now if the
    // event has only just opened. the short grace lets the globe report a flight that's coming
    if (wait <= 0 && now - (seenAt.get(arrival) ?? -Infinity) > 700) return;
    const t = window.setTimeout(
      () => {
        litFor.add(arrival);
        card.current?.querySelectorAll('[data-pulse]').forEach((el, k) => play(el, PULSE, 600, EASE_GLIDE, k * 70));
      },
      wait > 0 ? Math.min(wait, 6000) : 80
    );
    return () => window.clearTimeout(t);
  }, [card, arrival, landing, cadence, count]);
  return null;
}

export default function EventPanel({ event, diff, events, onJumpToEvent, depth, onDepthChange, chosenDepth = depth, sheet = false, bare = false }: Props) {
  const app = useApp();
  // each section is named by its own heading: said once, and listed with the headings
  const hid = useId();
  // the open event's place in the corpus (the shell always shows the current one)
  const index = events[app.index]?.id === event.id ? app.index : events.findIndex((e) => e.id === event.id);
  const era = ERAS.find((e) => e.id === event.era);
  // everything above the body renders from the light index at once; the prose fills in
  const { prose, failed, retry } = useProse(event);
  // an event in a featured ruler's story offers it, once the rulers' index is in (at idle). the
  // entry knows at first paint that it will (STORY_EVENTS), keeps the card's room, and asks for the
  // index at once rather than leaving the room empty until idle
  const rulerIndex = useRulerIndex();
  const watch = rulerIndex?.forEvent(event.id, event.year) ?? null;
  const storyIds = STORY_EVENTS.get(event.id);
  const offersStory = !!storyIds;
  const watchedLog = useWatchLog();
  const allParagraphs = useMemo(() => (prose?.body ?? '').split(/\n\s*\n/).filter(Boolean), [prose]);
  const brief = depth === 'brief';
  // the reading is held at a depth the reader didn't choose (Short, while the story plays)
  const held = chosenDepth !== depth;
  const paragraphs = brief ? allParagraphs.slice(0, 1) : allParagraphs;
  // what led here runs outward from the event, nearest first; ties keep the authored order
  const connects = (event.connects ?? [])
    .map((id) => events.find((e) => e.id === id))
    .filter((e): e is RomeEvent => !!e)
    .sort((a, b) => b.year - a.year);
  const led = useMemo(() => laterEvents(events), [events]);
  const cameOf = (led.get(event.id) ?? []).filter((e) => e.year >= event.year);
  // the same ground in other years, past the entries already tied to this one above
  const ground = useMemo(() => sameGround(event, events, new Set([...connects, ...cameOf].map((c) => c.id))), [event, events, connects, cameOf]);
  const rel = RELIABILITY[event.reliability];
  const minutes = READ_MINUTES[event.id];
  // the hint stays open only for the event it was opened on
  const [hintFor, setHintFor] = useState<string | null>(null);
  const hintOpen = hintFor === event.id;
  const read = useReadLog();
  const cadence = useStepCadence(app.index);
  // a phone, or anything short: room for little more than the title before the fold
  const { compact, h: viewH } = useViewport();
  // a landscape phone has about 170px for the whole reader: there the headline comes before the
  // meta line, so two of its lines show whatever the title and the themes take (a title on two
  // lines, or themes on a second row spaced a finger apart, left one line or none)
  const low = viewH <= 440;
  const metaRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  // the line moves when the screen turns, so it's measured again
  useStackedRows(metaRef, `${event.id}:${low}`);
  useLoneLength(metaRef, titleRef, `${event.id}:${low}`);
  const dateRef = useRef<HTMLDivElement>(null);
  const span = lasted(event.year, event.yearEnd);
  useLoneLasted(dateRef, titleRef, `${event.id}:${low}:${sheet}`);
  const bringBack = useBringBack(event.id);
  // a path is running: its recap comes ahead, so its last stop opens with it in place (the
  // footer's 'End of the path' scrolls to it). a failure here is the render's to retry
  useEffect(() => {
    if (app.tour) loadRecap().catch(() => {});
  }, [app.tour]);

  // the start of an era: its own first event, not a return to it (the epilogue interleaves)
  const facts = era ? eraFacts(app.timeline, events, era.id) : null;
  const eraStart = facts && facts.first === index ? facts : null;
  const opensEra = !!eraStart;
  const means = useEraMeans(opensEra, eraStart?.era.id);
  useEffect(() => {
    if (offersStory || opensEra) loadStoryIndex();
  }, [offersStory, opensEra]);
  // a story counts as watched once its player has played it to its end (StoryPlayer.tsx)

  const follow = (id: string, from: HTMLElement) => {
    keepFocus(from);
    onJumpToEvent(id, { trail: true });
  };
  const openRegion = (r: RegionId, from: HTMLElement) => {
    const m = REGION_META[r];
    keepFocus(from);
    app.setSelectedRegion(r);
    // the globe flies there; with a region to read, a folded phone sheet comes up to half
    if (m) app.requestGlobe({ at: m.labelAnchor, distance: 0.45 });
  };

  // places the text names turn the globe to them. a fresh set each render: the first mention
  // across the headline and the body is the one that links. a city of the world layer the body
  // names raises its card as the camera lands (a marker's link with the same name does too)
  const pickPlace = (place: Place, from: HTMLElement) => {
    const row = place.region ? undefined : prose?.cities?.find((c) => c.name === place.name);
    app.requestGlobe({ at: place.at, distance: 0.45, describe: row ? { kind: 'place', id: row.id } : undefined });
    bringBack(from);
  };
  // in the phone's sheet the globe is behind the reading: an open row whose event has a place of
  // its own offers to show the two together, and the sheet comes down to half as it does for a
  // place named in the text (AppShell). beside the reader the thread is in view already
  const showThread =
    sheet && globeAvailable()
      ? (c: RomeEvent) => {
          const ends = threadEnds(event, c);
          if (!ends) return undefined;
          return (from: HTMLElement, foot?: boolean) => {
            // each list keeps a row open, and the globe draws the one opened last: this one now
            reportThreadOpen(c.id, true);
            app.requestGlobe({ at: ends.there.at, and: ends.here.at });
            bringBack(from, foot);
          };
        }
      : undefined;
  // a row opening in the phone's sheet shows its thread at once, where it has one: the sheet comes
  // down from full so the line and both places are in view. either way its actions are scrolled
  // in above the dock
  const rowOpened = sheet
    ? (c: RomeEvent) => (actions: HTMLElement) => {
        const show = showThread?.(c);
        if (show) show(actions, true);
        else bringBack(actions, true);
      }
    : undefined;
  const placeLinks: PlaceLinks = { list: placesFor(event, diff), seen: new Set(), onPick: pickPlace };
  const bodyLinks: PlaceLinks = { list: placesInBody(event, diff, prose?.cities), seen: placeLinks.seen, onPick: pickPlace };
  // what the text on screen links, for the globe: those places keep their names there while the
  // rest step back. read after each render, once the headline and the body have claimed their
  // first mentions (`seen` holds a region's id, or a place's name after an @), and told only
  // when it changes (landing.ts)
  useEffect(() => {
    const keys = [...placeLinks.seen];
    reportNamed({
      event: event.id,
      // and the lands the entry changed or is about, which 'On the globe' lists whether or not the text names them
      regions: [...new Set([...keys.filter((k) => !k.startsWith('@')), ...diff.map((d) => d.region), ...(event.spatialFocus ?? [])])],
      places: keys.flatMap((k) => (k.startsWith('@') ? (prose?.cities?.find((c) => c.name === k.slice(1))?.id ?? []) : [])),
    });
  });
  // a link taken off the page under the pointer is never told the pointer left: the entry going
  // says so for it. what it named is replaced by the next entry's, and only dropped when the
  // reading itself goes (a region's history takes its place)
  useEffect(() => () => reportPointed(null), [event.id]);
  useEffect(() => () => reportNamed(null), []);
  // how far away a row's event happened, where both have a site: space said as the years are
  const far = (c: RomeEvent) => howFar(event, c);
  // the Roman words the body uses as if known, each marked once with its note (lib/terms.ts)
  const terms = useTermLinks(event.id);

  // the zones word of the wider world reached the Mediterranean from by now: said only where there
  // is a globe to show them on, and known at first render, so nothing above the body moves
  const zones = globeAvailable() ? HORIZON_EVENTS[event.id] : undefined;
  const world = useWorld();
  const pickZone = (name: string, from: HTMLElement) => {
    const z = world?.zoneByName(name);
    const spot = z && world?.zoneSpot(z.id);
    if (!z || !spot) return;
    // a click leaves focus in the reading, as a place link's does; the keyboard keeps its place
    if (!from.matches(':focus-visible')) keepFocus(from);
    app.requestGlobe({ at: spot.at, distance: spot.distance, describe: { kind: 'zone', id: z.id } });
    bringBack(from);
  };

  // the evidence pill's last line opens the sources fold, brings it to the middle of the reading
  // and gives it the keyboard
  const [sourcesFor, setSourcesFor] = useState<string | null>(null);
  const sourcesOpen = sourcesFor === event.id;
  // the fold starts shut on every entry, as it did when it was keyed by one: coming back to an
  // entry doesn't open it again
  useEffect(() => setSourcesFor(null), [event.id]);
  const toSources = (from: HTMLElement) => {
    setSourcesFor(event.id);
    const article = from.closest('article');
    requestAnimationFrame(() => {
      const fold = article?.querySelector<HTMLElement>('[data-sources]');
      const button = fold?.querySelector('button');
      if (!fold || !button) return;
      const sc = fold.closest<HTMLElement>('[data-reader-scroll]') ?? article!;
      const s = sc.getBoundingClientRect();
      const r = fold.getBoundingClientRect();
      // what shows starts below the scroll padding (the side reader's strip). a fold taller than
      // that, on a short phone, goes to the top instead, so the button that gets focus is seen
      const top = s.top + (parseFloat(getComputedStyle(sc).scrollPaddingTop) || 0);
      const room = s.bottom - top - r.height;
      sc.scrollTo({ top: sc.scrollTop + r.top - top - Math.max(0, room / 2), behavior: motionOK() ? 'smooth' : 'auto' });
      button.focus({ preventScroll: true });
    });
  };
  // a doubtful entry's notes come ahead, so the pill's hint is usually whole when it opens
  const doubtful = event.reliability !== 'well-attested';
  useEffect(() => {
    if (doubtful) loadExtras().catch(() => {});
  }, [doubtful]);

  // a search result that named a paragraph: shown, focused and tinted once the text is in. one past
  // the first while the reading is Short opens the reading to Full first, as Keep reading does
  const found = useFindTargetVersion();
  const articleRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!prose) return;
    const t = peekFindTarget(event.id);
    if (!t) return;
    if (t.part === 'body' && t.paragraph > 0 && brief) {
      onDepthChange('full');
      return;
    }
    takeFindTarget(event.id);
    let live = true;
    let cancel: (() => void) | null = null;
    loadExtras()
      .then((m) => {
        if (live) cancel = m.revealFound(articleRef.current, `${t.part}:${t.paragraph}`);
      })
      .catch(() => {});
    return () => {
      live = false;
      cancel?.();
    };
    // onDepthChange is the shell's, new each render; the target says when to look again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [found, event.id, prose, brief]);

  // the journey's groups, open for the jump they were opened on
  const journeyKey = `${event.id}:${app.jumpFrom}`;
  const [journeyOpenFor, setJourneyOpenFor] = useState<string | null>(null);
  const journeyOpen = app.jumpFrom != null && journeyOpenFor === journeyKey;

  // the dots in 'On the globe' light up as the camera lands on what they name (LightDots)
  const cardRef = useRef<HTMLElement>(null);
  const relight = (li: HTMLElement) => {
    if (cadence !== 'fast') play(li.querySelector('[data-pulse]'), PULSE, 600);
  };

  // text that arrives after its placeholder fades in rather than popping; cached text (the usual
  // case), the page's first text and text that lands mid-scrub don't move at all
  const lateRef = useRef<HTMLDivElement>(null);
  const sawPlaceholder = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!prose) {
      if (!failed) sawPlaceholder.current = event.id;
      return;
    }
    if (sawPlaceholder.current === event.id && firstTextShown && cadence !== 'fast') play(lateRef.current, [{ opacity: 0 }, { opacity: 1 }], DUR.quick);
    // once the text is in, a later change of pace finds nothing to fade
    sawPlaceholder.current = null;
    firstTextShown = true;
  }, [prose, failed, event.id, cadence]);

  // the story this entry offers, high in the reading: after the summary, before what changed on the
  // globe. its room is kept from the first paint, so the card coming in moves nothing
  const story = watch ? (
    <StoryCard key={watch.id} offer={watch} watched={watchedLog.has(watch.id)} onPlay={() => app.playStory(watch.id)} className="mt-5" />
  ) : offersStory && !rulerIndex ? (
    // the row's room where every story the entry could offer has been watched
    <StoryCardRoom watched={!!storyIds?.every((id) => watchedLog.has(id))} className="mt-5" />
  ) : null;

  const keepReading = useMemo(() => {
    if (!brief || allParagraphs.length < 2) return 0;
    const rest = allParagraphs.slice(1).reduce((n, p) => n + words(p), 0);
    // in step with the meta line's minutes, which count the body and why it matters at 230 a minute
    return Math.max(1, Math.min(minutes ?? Infinity, Math.round(rest / 230)));
  }, [brief, allParagraphs, minutes]);

  const tags = event.tags;
  // a path's line about this stop, which a phone's sheet shows in the reading (SheetHead says the first)
  const pathNote = sheet && app.tour && app.tourPos > 0 ? app.activeTour?.notes?.[event.id] : undefined;
  // on a phone nothing else says who ruled: the caption over the globe is a desktop's
  const who = whoRuledIn(sheet, event.year, rulerIndex);
  // a theme turned on from this line says so right under it, with the way to turn it off: the
  // word going gold is easy to miss under a thumb, and the chip by the timeline is a screen away
  // on a phone. only on the entry it was pressed on: the next one has its own line to read
  const [filterSaidFor, setFilterSaidFor] = useState<string | null>(null);
  const filterSaid = filterSaidFor === event.id && app.tagFilter !== 'all';

  const meta = (
    <>
      {/* one quiet line in one voice: how sure we are, the themes (each a filter), the length. on a
          phone, whose globe has no year block over it, the era comes first. the dots between them
          are drawn by the stylesheet, so a wrapped line never starts with one. the length only
          shows where it shares a row (useLoneLength) */}
      <div ref={metaRef} className="meta-line mt-1.5 flex flex-wrap items-center text-[13px] font-medium leading-[1.5] text-ink-dim">
        {sheet && era && <span>{era.name}</span>}
        <span className={sheet && era ? 'meta-sep' : undefined}>
          {/* plain words, not a chip: anything less than firm is underlined, as a word with a note is */}
          <button
            type="button"
            onClick={() => setHintFor(hintOpen ? null : event.id)}
            aria-expanded={hintOpen}
            aria-controls="evidence-hint"
            data-evidence={event.reliability === 'well-attested' ? 'firm' : 'soft'}
            className="meta-hit rc-evidence rounded-sm leading-[1.5]"
          >
            {/* in an element of its own, so a new label replaces whatever stands there (a page translator's copy) */}
            <span>{rel.label}</span>
            <span className="sr-only">: what this means</span>
          </button>
        </span>
        {tags.map((t) => {
          const on = app.tagFilter === t;
          return (
            <span key={t} className="meta-sep">
              <button
                type="button"
                // pressed again, it lets the filter go
                onClick={() => {
                  app.setTagFilter(on ? 'all' : t);
                  setFilterSaidFor(on ? null : event.id);
                }}
                aria-pressed={on}
                aria-label={`Show only ${TAG_EVENTS[t]}`}
                // a hint only when it adds to the name; the same words twice were read twice
                title={on ? 'Showing only these. Press again for every event' : undefined}
                className={`meta-hit rc-tag rounded-sm ${on ? 'text-ink' : 'text-ink-dim hover:text-ink'}`}
              >
                {tagLabel(t)}
              </button>
            </span>
          );
        })}
        {minutes != null && (
          <>
            <span data-length="" aria-hidden="true" className="meta-sep tnum">
              {`${minutes} min read`}
            </span>
            {/* heard whether or not there's room to show it */}
            <span className="sr-only">{`${minutes} min read`}</span>
          </>
        )}
      </div>

      {/* always there, so the button's aria-controls names something while it is closed. under the
          stock sentence, a doubtful entry's notes on its sources: who tells us, and what to make
          of them. they come with the text and their own small chunk, and arrive under the
          sentence, so nothing above it moves and the pill keeps the keyboard */}
      <div id="evidence-hint" hidden={!hintOpen} className="mt-1.5 text-[13px] leading-snug text-ink-dim">
        <p>{rel.hint}</p>
        {hintOpen && doubtful && prose && (
          <Suspense fallback={null}>
            <SourceNotes key={`${event.id}.notes`} sources={prose.sources} entry={event} full={!brief} onSources={toSources} />
          </Suspense>
        )}
      </div>

      {/* always there, so what it says is announced when it comes (ReaderExtras.tsx) */}
      <div role="status">
        {filterSaid && (
          <Suspense fallback={null}>
            <FilterSaid
              tag={app.tagFilter}
              onClear={() => {
                // the chip goes with the press: the reading keeps the keyboard
                if (articleRef.current) keepFocus(articleRef.current);
                app.setTagFilter('all');
              }}
            />
          </Suspense>
        )}
      </div>

      {who && <WhoRuled ruled={who.ruled} onRuler={app.openRulers} />}
    </>
  );

  return (
    <article ref={articleRef} className={bare ? '' : 'scroll-slim h-full overflow-y-auto px-6 py-6'} aria-label="Event details">
      <LightDots card={cardRef} arrival={app.arrival} cadence={cadence} count={diff.length} />
      {/* the title first, as a page's headline is. in the side reader its first line keeps clear of
          the fold button; a landscape phone has about 170px for the whole reader, and a smaller
          title leaves room to read */}
      <h1 ref={titleRef} data-reader-title="" className={`rc-title text-balance text-ink ${sheet ? 'mt-1' : 'mt-5 pr-9 short:mt-4'}`}>
        {event.title}
      </h1>

      {/* the dek, second: what happened, in a sentence */}
      <p key={`${event.id}.dek`} className="rc-dek prose-body mt-2.5 text-balance">
        <Inline text={event.headline} places={placeLinks} />
      </p>

      {/* the date line: the year being read is the current thing, so it is gold. a span of years
          says how long it lasted where that fits on the date's last line (useLoneLasted). Short and
          Full beside it as two words, the chosen one underlined: in the phone's sheet too (it was
          only in the menu there, and the first path sends a newcomer looking for it). while
          playback holds the reading at Short the words still show what the reader chose, dimmed */}
      <div className={`flex items-center justify-between gap-4 ${low ? 'mt-2.5' : 'mt-4'}`}>
        <div ref={dateRef} className="date-line tnum min-w-0 text-[13px] font-medium leading-snug text-accent">
          <span>{formatEventDate(event)}</span>
          {span && (
            <>
              <span data-lasted="" aria-hidden="true" className="whitespace-nowrap">{`, ${span}`}</span>
              {/* heard whether or not there's room to show it */}
              <span className="sr-only">{`, ${span}`}</span>
            </>
          )}
        </div>
        <div
          className="rc-depth flex shrink-0 items-center text-[13px] font-medium"
          role="group"
          aria-label={held ? 'How much to read. Short while history plays' : 'How much to read'}
          data-held={held || undefined}
        >
          {(['brief', 'full'] as const).map((d) => (
            <button key={d} type="button" onClick={() => onDepthChange(d)} aria-pressed={chosenDepth === d}>
              {d === 'brief' ? 'Short' : 'Full'}
            </button>
          ))}
        </div>
      </div>

      {meta}

      {/* on a phone the path's line for its stop is here, past its first stop (whose line, how a
          path works, the sheet's header says): the header stays one row over the reading */}
      {pathNote && <p className="rc-path-note mt-3 text-pretty text-[13.5px] leading-snug text-ink-dim">{pathNote}</p>}

      {/* the era an entry opens, folded into one closed line: the year block over the globe already
          names the era and who ruled, and the whole band ahead of the title pushed it a third of
          the way down the window */}
      {eraStart && (
        <EraLine
          key={eraStart.era.id}
          facts={eraStart}
          index={index}
          events={events}
          // nothing yet while the sentence is on its way: its room is kept
          means={means?.[eraStart.era.id]}
          first={index === 0}
          top={!compact}
          onPick={follow}
          // known at first paint, so nothing under the line moves when the rulers' index comes in
          stories={(ERA_STORIES[eraStart.era.id] ?? []).map(([id, name, minutes]) => ({ id, name, minutes }))}
          watched={watchedLog}
          onStory={(id) => app.playStory(id)}
        />
      )}

      {story}

      {/* what the entry itself does to the map, in plain words, and the way to see it against the
          map before it. what changed since the reader's last stop is their own trip, not the
          event: it waits behind a small toggle at the foot */}
      <section ref={cardRef} id={ON_THE_GLOBE_ID} className="rc-section mt-7" aria-labelledby={`${hid}g`}>
        <h2 id={`${hid}g`} className="rc-label">
          On the globe
        </h2>
        {diff.length > 0 ? (
          <div className="mt-2 text-[15px] leading-[1.6]">
            <ChangeLines key={`${event.id}.changes`} changes={diff} year={event.year} nameAs="to" pulse onOpen={openRegion} onHover={relight} />
            {zones && (
              // keyed apart from the change lines beside it: two siblings with one key were drawn twice
              <p key={`${event.id}.horizon`} className="horizon-note mt-2.5 text-ink-dim">
                <HorizonSaid names={zones} onZone={pickZone} />
              </p>
            )}
          </div>
        ) : (
          // for a mouse, the leading gives each name in the sentence a line 24px tall, its reach
          <p key={`${event.id}.quiet`} className="quiet-note prose-body mt-2 text-[15px] leading-[1.6] text-ink-dim pointer-fine:leading-[1.8]">
            {unchangedNote(event, !!zones)}
            {zones && (
              <>
                {' '}
                <HorizonSaid names={zones} onZone={pickZone} />
              </>
            )}
            <LastChange timeline={app.timeline} events={events} index={index} onOpen={openRegion} onPick={follow} />
          </p>
        )}
        <CompareRow event={event} changes={diff.length > 0} />
        {app.jumpFrom != null && (
          <JourneyNote
            key={journeyKey}
            from={app.jumpFrom}
            to={index}
            events={events}
            timeline={app.timeline}
            year={event.year}
            quiet={cadence === 'fast'}
            open={journeyOpen}
            onToggle={() => setJourneyOpenFor(journeyOpen ? null : journeyKey)}
            onOpen={openRegion}
          />
        )}
      </section>

      <div ref={lateRef}>
        <div className="rc-body prose-body mt-7 text-ink">
          {!prose && failed && (
            <div role="alert" className="rc-plane rounded-[6px] px-4 py-3 text-[14px] text-ink-dim">
              The text for this part of the story didn't arrive. It will try again when the connection is back, or{' '}
              <button
                type="button"
                onClick={(e) => {
                  keepFocus(e.currentTarget);
                  retry();
                }}
                className="text-ink underline underline-offset-2"
              >
                try now
              </button>
              .
            </div>
          )}
          {!prose && !failed && (
            <div aria-label="Loading the text" role="status" className="space-y-3">
              {[92, 100, 96, 74].map((w, i) => (
                <div key={i} className="skeleton-bar h-[0.9em] rounded-full" style={{ width: `${w}%` }} />
              ))}
            </div>
          )}
          {paragraphs.map((p, i) => (
            <p key={`${event.id}.${i}`} data-find={`body:${i}`} className={i > 0 ? 'mt-[0.9em]' : ''}>
              <Inline text={p} places={bodyLinks} terms={terms} />
            </p>
          ))}
          {keepReading > 0 && (
            <button
              type="button"
              onClick={(e) => {
                // the button goes as the rest of the text comes: the reading keeps the keyboard
                keepFocus(e.currentTarget);
                onDepthChange('full');
              }}
              // a row as tall as a finger, which was a 21px line: the words sit where they did
              className="mt-0.5 inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-medium text-ink underline decoration-ink/30 underline-offset-[4px] hover:decoration-ink"
            >
              Keep reading, about {keepReading === 1 ? 'a minute' : `${keepReading} minutes`} more
              <ArrowGlyph dir="down" size={10} />
            </button>
          )}
        </div>

        {prose && (
          // what matters, said under its own name: no box, a hairline over it as every section has
          <section className="rc-section mt-8" aria-labelledby={`${hid}w`}>
            <h2 id={`${hid}w`} className="rc-label">
              Why it matters
            </h2>
            <div className="prose-body mt-2 text-[16px] leading-[1.6] text-ink">
              {prose.whyItMatters.split(/\n\s*\n/).map((p, i) => (
                <p key={`${event.id}.${i}`} data-find={`why:${i}`} className={i > 0 ? 'mt-[0.8em]' : ''}>
                  <Inline text={p} terms={terms} />
                </p>
              ))}
            </div>
          </section>
        )}

        {prose?.misconception && (
          // the one box the reading keeps: a correction is a thing apart, and reads as one
          <section className="rc-plane mt-6 rounded-[6px] px-4 py-3.5" aria-labelledby={`${hid}m`}>
            <h2 id={`${hid}m`} className="rc-label">
              A common mistake
            </h2>
            {/* the claim is said in its quotes, set back in grey; the correction beside its rule */}
            <p key={`${event.id}.claim`} data-find="claim:0" className="prose-body mt-1.5 text-[14.5px] leading-[1.55] text-ink-dim">
              “<Inline text={prose.misconception.claim} />”
            </p>
            <p key={`${event.id}.correction`} data-find="correction:0" className="rc-correction prose-body mt-2 border-l-2 border-patina pl-3 text-[15.5px] leading-[1.55] text-ink">
              <Inline text={prose.misconception.correction} />
            </p>
          </section>
        )}

        {/* what else stood in the world that year, once the globe's world layer is in. each keyed
            child of this list has a key of its own: Sources shared this one's, and React left the
            old copies of both behind at every step */}
        {prose && <Elsewhere key={`${event.id}.elsewhere`} year={event.year} />}

        {/* both lists wait for the text: drawn under its placeholder, they were pushed down when it
            arrived, which counts as the page shifting under the reader */}
        {!brief && prose && connects.length > 0 && (
          <section className="rc-section mt-8" aria-labelledby={`${hid}l`}>
            <h2 id={`${hid}l`} className="rc-label">
              What led here
            </h2>
            <Thread key={event.id} items={connects} year={event.year} read={read} onPick={follow} onShow={showThread} onOpened={rowOpened} far={far} />
          </section>
        )}

        {!brief && prose && cameOf.length > 0 && (
          <section className="mt-6" aria-labelledby={`${hid}c`}>
            <h2 id={`${hid}c`} className="rc-label">
              What came of it
            </h2>
            <Thread key={event.id} items={cameOf} year={event.year} read={read} cap onPick={follow} onShow={showThread} onOpened={rowOpened} far={far} />
          </section>
        )}

        {/* the place itself through time: other entries the globe marks here, centuries apart */}
        {!brief && prose && ground.length > 0 && (
          <section className="mt-6" aria-labelledby={`${hid}h`}>
            <h2 id={`${hid}h`} className="rc-label">
              Here in other years
            </h2>
            <Thread key={event.id} items={ground} year={event.year} read={read} cap onPick={follow} onOpened={rowOpened} far={() => ''} />
          </section>
        )}

        {!brief && prose && <Sources key={`${event.id}.sources`} sources={prose.sources} entry={event} open={sourcesOpen} setOpen={(o) => setSourcesFor(o ? event.id : null)} />}

        {/* the entry's last quiet action, Short or Full: send someone its page. its room is kept
            while its code comes, so nothing under it moves */}
        {prose && (
          <div className="mt-3 flex min-h-[40px] items-center">
            <Suspense fallback={null}>
              {/* keyed, so a 'Link copied' never carries on to the next entry */}
              <ShareEntry key={event.id} id={event.id} title={event.title} />
            </Suspense>
          </div>
        )}

        {!brief && prose && (
          <>
            {/* only on a path, where the recap decides for itself whether this is the last stop.
                rendered from the first stop on, so the code is in by the last */}
            {app.tour && (
              <Suspense fallback={null}>
                <TourRecap />
              </Suspense>
            )}
            <NextCard index={index} sheet={sheet} />
          </>
        )}
      </div>
    </article>
  );
}

/**
 * the first event of an era says so in one closed line: 'A new era: the Middle Republic, 264 to
 * 133 BCE'. opened, it says what the era's name means, how long it runs, what Rome holds as it
 * opens and closes, the turning points to come and the rulers' stories in it. closed by default:
 * the year block over the globe already names the era, and the band all this used to be stood
 * ahead of the entry's own title
 */
function EraLine({
  facts,
  means,
  index,
  events,
  first,
  top,
  onPick,
  stories,
  watched,
  onStory,
}: {
  facts: EraFacts;
  /** what the era's name means, in a sentence; nothing while it is on its way */
  means: string | undefined;
  index: number;
  events: RomeEvent[];
  first: boolean;
  /** a column wide enough for the turning points as pills (a phone says them in a sentence) */
  top: boolean;
  onPick: (id: string, el: HTMLElement) => void;
  /** the stories of the rulers whose reigns run into the era, once the rulers' index is in */
  stories: readonly EraStory[];
  watched: ReadonlySet<string>;
  onStory: (id: string) => void;
}) {
  const id = useId();
  // keyed by its era, so a new era starts it closed again
  const [open, setOpen] = useState(false);
  const ahead = turningPointsAhead(facts, index);
  const regions = (n: number) => `${n} region${n === 1 ? '' : 's'}`;
  // the first count is the map the reader is looking at; the last is dated by the era's last
  // event, which can stop well short of the era (the epilogue's runs to 565, not 1453)
  const by = formatYear(facts.endYear);
  const held =
    facts.heldAtStart === 0
      ? `Rome holds nothing on the map yet, and ${regions(facts.heldAtEnd)} by ${by}.`
      : facts.heldAtStart === facts.heldAtEnd
        ? `Rome holds ${regions(facts.heldAtStart)} now, and as many by ${by}.`
        : `Rome holds ${regions(facts.heldAtStart)} now and ${facts.heldAtEnd} by ${by}.`;
  const count = `${facts.count} event${facts.count === 1 ? '' : 's'} in it.`;
  return (
    <section className="era-start mt-4 text-[13px] leading-[1.55] text-ink-dim" aria-labelledby={`${id}h`}>
      {/* the heading holds the fold's button, as a heading can't sit inside one. the dates keep
          together and wrap whole */}
      <h2 id={`${id}h`}>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={id} className="rc-row group flex min-h-[44px] w-full items-center gap-3 py-1 text-left">
          <span className="min-w-0 flex-1 text-pretty">
            <span className="font-semibold text-ink">{first ? 'The first era' : 'A new era'}:</span> {eraPhrase(facts.era.name)},{' '}
            <span className="tnum whitespace-nowrap">{formatSpan(facts.era.start, facts.era.end)}</span>
          </span>
          <span className="rc-chevron shrink-0 text-ink-dim group-hover:text-ink">
            <ArrowGlyph dir="down" size={11} />
          </span>
        </button>
      </h2>
      <div id={id} hidden={!open} className="pb-2">
        {open && (
          <>
            {/* what the name means, the first thing a newcomer wants of it */}
            {means && <p className="text-pretty text-ink/90">{means}</p>}
            <p className={`tnum mt-1 text-pretty ${top ? '' : 'pointer-fine:leading-[2]'}`}>
              {count} {held}
              {/* in a phone's column the pills took a row each: there the turning points run on
                  from the counts, in words, each title a link whose reach is its line */}
              {!top && ahead.length > 0 && (
                <>
                  {' '}
                  <AheadSaid key={facts.era.id} ahead={ahead} events={events} onPick={onPick} />
                </>
              )}
            </p>
            {top && ahead.length > 0 && (
              // small pills rather than a dotted run, which left a stray dot at the start of a wrapped line
              <div className="era-chips mt-2 flex flex-wrap items-center gap-x-1.5">
                <span className="mr-0.5">Turning points ahead</span>
                {ahead.map((i) => (
                  <button
                    key={events[i].id}
                    type="button"
                    onClick={(e) => onPick(events[i].id, e.currentTarget)}
                    className="chip-hit rc-chip inline-flex min-w-0 max-w-full rounded-full px-2 py-px text-[12px] font-medium"
                  >
                    {/* the title clips inside, so the pill's touch reach can still pass its edges */}
                    <span className="min-w-0 truncate">{events[i].title}</span>
                    <span className="sr-only">, {formatYear(events[i].year)}</span>
                  </button>
                ))}
              </div>
            )}
            {/* one row that runs on sideways where the column is narrow, as on a phone */}
            <EraStories offers={stories} watched={watched} onPlay={onStory} top={top} />
          </>
        )}
      </div>
    </section>
  );
}

/**
 * the turning points ahead said as a sentence, each a jump link. of four, two are named and the
 * rest come on request ('Turning points ahead: The First Settlement, Teutoburg Forest and 2
 * more.'); a third is named rather than hidden behind '1 more', as in the change lines
 */
function AheadSaid({ ahead, events, onPick }: { ahead: number[]; events: RomeEvent[]; onPick: (id: string, el: HTMLElement) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const all = open || ahead.length <= 3;
  const items: Said[] = (all ? ahead : ahead.slice(0, 2)).map((i) => (after: string) => <TitleLink event={events[i]} after={after} dated onPick={onPick} />);
  if (!all)
    items.push(
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          // the button goes with the click: keep the keyboard on the first title it uncovered
          requestAnimationFrame(() => ref.current?.querySelectorAll('button')[2]?.focus());
        }}
        className="inline-hit whitespace-normal rounded-sm text-left font-medium text-ink underline decoration-ink/35 underline-offset-[3px] hover:decoration-ink"
      >
        {ahead.length - 2} more
        <span className="sr-only">: show them</span>
      </button>
    );
  return (
    <span ref={ref}>
      {ahead.length === 1 ? 'The turning point ahead: ' : 'Turning points ahead: '}
      {spoken(items, '.')}
    </span>
  );
}

/**
 * after a jump, the 'On the globe' card first says what changed on the way, and on request which
 * regions, each group headed by what happened to it. nothing at all when nothing changed: the card
 * says that itself, and saying it twice read as two different things
 */
function JourneyNote({
  from,
  to,
  events,
  timeline,
  year,
  quiet,
  open,
  onToggle,
  onOpen,
}: {
  from: number;
  to: number;
  events: RomeEvent[];
  timeline: ControlTimeline;
  year: number;
  /** the steps are coming fast (a scrub, a held key): keep the note's place but don't show it */
  quiet: boolean;
  /** the groups are listed */
  open: boolean;
  onToggle: () => void;
  onOpen: (r: RegionId, el: HTMLElement) => void;
}) {
  const back = from > to;
  const d = useMemo(() => journeyBetween(timeline, from, to), [timeline, from, to]);
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  // it arrives with the jump, or as a scrub settles: fade in rather than pop. mounted only once
  // things settled, it pushed the reading down under the reader's eyes; held in place while
  // quiet, settling only fades it in
  useLayoutEffect(() => {
    if (!quiet) play(ref.current, [{ opacity: 0 }, { opacity: 1 }], DUR.quick);
  }, [quiet]);
  const line = journeyLine(events, from, to, d);
  if (!line) return null;
  const when = formatYear(events[from].year);
  return (
    // invisible, not unmounted: out of sight and out of the accessibility tree, but holding its box.
    // the reader's own trip, not the event: one quiet row that opens to the count and the lands
    <div ref={ref} className={`mt-2 text-[13px] leading-[1.55] ${quiet ? 'invisible' : ''}`}>
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={id} className="rc-row group flex min-h-[44px] w-full items-center gap-3 py-1 text-left">
        <span className="min-w-0 flex-1 text-ink-dim group-hover:text-ink">
          {back ? 'The map back in ' : 'What changed since '}
          <span className="tnum whitespace-nowrap">{when}</span>
          <span className="sr-only">, where you were before</span>
        </span>
        <span className="rc-chevron shrink-0 text-ink-dim group-hover:text-ink">
          <ArrowGlyph dir="down" size={11} />
        </span>
      </button>
      <div id={id} hidden={!open} className="space-y-2.5 pb-1">
        {open && (
          <>
            <p className="text-ink">{line}</p>
            {JOURNEY_GROUPS.filter((g) => d[g.key].length > 0).map((g) => (
              <div key={g.key}>
                <div className="rc-label text-[12.5px]">
                  {g.label} <span className="tnum font-medium text-ink-dim">· {d[g.key].length}</span>
                </div>
                <div className="mt-1">
                  <ChangeLines changes={d[g.key]} year={year} nameAs={back ? 'from' : 'to'} namesOnly={g.roundTrip} onOpen={onOpen} />
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

/**
 * the way to see the entry's change against the map before it: 'Compare with 217 BCE' opens the
 * globe's time lens over the entry's place (src/lib/lensBridge.ts: the reading never imports the
 * globe, which would pull three.js into the first paint). the year is the one the lens opens on
 * (lens.ts lensOfferYear), from a table made from it ahead of time (lensOffer.gen.ts), so the row and
 * the glass never disagree and a step costs nothing for it; no year, no row. pressed while the lens
 * is open, it puts it away
 */
function CompareRow({ event, changes }: { event: RomeEvent; changes: boolean }) {
  // all asked every render: a hook behind && is a hook some renders skip
  const lost = useGlobeLost();
  const open = useSyncExternalStore(subscribeLens, lensOpen, () => false);
  const ready = useSyncExternalStore(subscribeLens, lensReady, () => false);
  const year: number | undefined = LENS_OFFER[event.id];
  // over the lands the entry changed (the globe centers it on them), or over its one place
  if (!globeAvailable() || lost || !(changes || eventPlace(event)) || year == null) return null;
  // its room is kept from the first paint until the globe has what the lens chooses with (the
  // outlines, the world and the works, as the table had): the row arriving pushed the text under the
  // reader's eyes down a line, and before the works the glass opened on another year than it named
  if (!ready) return <div aria-hidden="true" className="mt-2 min-h-[44px]" />;
  // how far, as the lens's own readout says it, counted without a year 0: after a quiet entry the
  // sentence above names the last change, and a year beside it with nothing to say how it was
  // chosen read as a second, contradicting answer to the same question. the year after a city
  // fell is later, not earlier
  const apart = yearsBetween(event.year, year);
  const far = Math.abs(apart);
  return (
    <button
      type="button"
      onClick={() => requestLens({ event: event.id, toggle: true })}
      aria-pressed={open}
      className="rc-compare group mt-2 flex min-h-[44px] w-full items-center gap-2.5 text-left text-[14px] font-medium text-ink"
    >
      <LensGlyph />
      <span className="min-w-0 flex-1">
        {open ? (
          'Close the comparison'
        ) : (
          <>
            Compare with <span className="tnum whitespace-nowrap">{formatYear(year)}</span>
            {!changes && <span className="tnum whitespace-nowrap font-normal text-ink-dim">{`, ${far === 1 ? 'a year' : `${far.toLocaleString('en-US')} years`} ${apart < 0 ? 'earlier' : 'later'}`}</span>}
          </>
        )}
      </span>
    </button>
  );
}

/**
 * what else stood in the world in the entry's year: the great states the globe draws then, as the
 * world layer has them, each opening its own history and turning the globe to it. the ones the
 * Mediterranean had not heard of are said apart. the layer comes with the globe, never in the
 * first paint: before it is in, and with no globe, there is no line. it stands low in the reading,
 * so arriving late it moves nothing being read
 */
function Elsewhere({ year }: { year: number }) {
  const app = useApp();
  const id = useId();
  const world = useWorld();
  const lost = useGlobeLost();
  if (!world || lost) return null;
  // states, not peoples, and the great ones: the list is ranked and the largest come first
  const states = world.active(year).filter((a) => a.polity.rank === 1 && (a.polity.kind === 'empire' || a.polity.kind === 'kingdom'));
  const known = states.filter((a) => a.known).slice(0, 3);
  const unheard = states.filter((a) => !a.known).slice(0, 2);
  if (known.length + unheard.length < 2) return null;
  const name = (a: (typeof states)[number]) => (after: string) => (
    <button
      type="button"
      onClick={() => {
        app.setSelectedPolity(a.polity.id);
        app.requestGlobe({ at: [a.phase.label[0], a.phase.label[1]], distance: 1.2 });
      }}
      className="inline-hit whitespace-normal rounded-sm text-left font-medium text-ink underline decoration-ink/35 decoration-dotted underline-offset-[3px] transition-colors hover:decoration-ink hover:decoration-solid"
    >
      {a.phase.name ?? a.polity.name}
      <span className="sr-only">, open its history</span>
      {after && <span aria-hidden="true">{after}</span>}
    </button>
  );
  return (
    <section className="rc-section mt-8" aria-labelledby={id}>
      <h2 id={id} className="rc-label">
        Elsewhere in <span className="tnum">{formatYear(year)}</span>
      </h2>
      <p className="mt-2 text-[15px] leading-[1.7] text-ink-dim pointer-fine:leading-[1.8]">
        {known.length > 0 && <>The globe also draws {spoken(known.map(name), unheard.length ? ';' : '.')}</>}
        {unheard.length > 0 && (
          <>
            {known.length > 0 ? ' and, ' : 'The globe also draws, '}far beyond what the Mediterranean knew, {spoken(unheard.map(name), '.')}
          </>
        )}
      </p>
    </section>
  );
}

/** a small circle with a second, fainter arc inside it: the lens, drawn in the text's own ink */
function LensGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" className="shrink-0 opacity-80 group-hover:opacity-100">
      <circle cx="9" cy="9" r="7.25" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5.2 9a3.8 3.8 0 0 1 3.8-3.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

/**
 * the zones word reached the Mediterranean from by this event, as a sentence: 'By now word of the
 * Hyphasis, Britannia, Hibernia and 5 more has reached the Mediterranean world.' known at first render
 * from the light index. each name sits in the same inline box whether it is a word or, once the
 * world layer is in and there is a globe to turn, a button, so the lines break the same either way
 */
function HorizonSaid({ names, onZone }: { names: readonly string[]; onZone: (name: string, el: HTMLElement) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const world = useWorld();
  const lost = useGlobeLost();
  const live = !!world && !lost;
  const { shown, more } = horizonNames(names, open);
  const items: ReactNode[] = shown.map((n) => (
    <span key={n} className="inline-block whitespace-normal font-medium text-ink" data-zone="">
      {live ? (
        <button
          type="button"
          onClick={(e) => onZone(n, e.currentTarget)}
          className="inline-hit whitespace-normal rounded-sm text-left underline decoration-ink/35 decoration-dotted underline-offset-[3px] transition-colors hover:decoration-ink hover:decoration-solid"
        >
          {n}
          <span className="sr-only">, show it on the globe</span>
        </button>
      ) : (
        n
      )}
    </span>
  ));
  if (more)
    items.push(
      <button
        key="more"
        type="button"
        onClick={() => {
          setOpen(true);
          // the button goes with the press: the keyboard goes on to the first name it uncovered,
          // or to the reading where the names are only words
          requestAnimationFrame(() => {
            const next = ref.current?.querySelectorAll<HTMLElement>('[data-zone]')[shown.length]?.querySelector('button');
            if (next) next.focus();
            else if (ref.current) (ref.current.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });
          });
        }}
        className="inline-hit whitespace-normal rounded-sm text-left font-medium text-ink underline decoration-ink/35 underline-offset-[3px] hover:decoration-ink"
      >
        {`${more} more`}
        <span className="sr-only">: show them</span>
      </button>
    );
  return (
    <span ref={ref} data-horizon="">
      By now word of {spoken(items)} {HORIZON_HEARD}
    </span>
  );
}

// no frontier moved: say what the globe does show. a battle or a march used to be told it was
// "about how Romans lived", with its route drawn right there on the map. with the horizon's
// sentence to follow, that sentence says what the globe shows, in place of the stock one
function unchangedNote(e: RomeEvent, horizon = false): string {
  const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  const routes = (e.movements ?? []).map((m) => plain(m.label)).filter(Boolean);
  const places = (e.markers ?? []).map((m) => plain(m.label)).filter(Boolean);
  if (routes.length) return `No frontier moves. The globe draws the route${routes.length > 1 ? 's' : ''}: ${and(routes)}.`;
  if (places.length) return `No frontier moves. The globe marks where it happened: ${and(places)}.`;
  if (e.nonTerritorial) return 'No frontier moves. This one is about how Romans lived.';
  return horizon ? 'No frontier moves.' : 'No frontier moves. The globe shows the world as it stood that year.';
}

/**
 * after a quiet event, the change that made the map around it, the one the time lens looks back
 * past (lens.ts lastChangeHere, near the entry's place, never the latest change anywhere on the map:
 * Spain, for a proclamation at Isthmia). read from a small table made from lens.ts with the globe's
 * world (lastChange.gen.ts, checked against it in lens.test.ts), so it is there at first paint and
 * never arrives under the reader's eyes; lens.ts itself comes only with the globe
 */
function LastChange({ timeline, events, index, onOpen, onPick }: { timeline: ControlTimeline; events: RomeEvent[]; index: number; onOpen: (r: RegionId, el: HTMLElement) => void; onPick: (id: string, el: HTMLElement) => void }) {
  const row = LAST_CHANGE_HERE[events[index]?.id];
  const atIx = row ? events.findIndex((e) => e.id === row[0]) : -1;
  const at = atIx >= 0 ? events[atIx] : undefined;
  if (!row || !at) return null;
  const year = events[index].year;
  const now = timeline.stateAt(index);
  // where each land stood just before that change, and whether Rome had held it before: a land
  // coming onto the map, or back to Rome, is said so
  const before = timeline.stateAt(atIx - 1);
  const heldBefore = (r: RegionId) => {
    for (let k = atIx - 1; k >= 0; k--) if (ROMAN_HOLD.has(timeline.stateAt(k)[r])) return true;
    return false;
  };
  // one kind of change, or the two biggest, each with a couple of names and a count of the rest.
  // grouped by what was said of them, so 'came back' and 'joined' never share a verb
  const byWords = new Map<string, RegionId[]>();
  for (const [region, to] of row[1]) {
    const key = `${to}|${before[region] === 'unshown' ? 'new' : ROMAN_HOLD.has(to) && !ROMAN_HOLD.has(before[region]) && heldBefore(region) ? 'back' : 'plain'}`;
    byWords.set(key, [...(byWords.get(key) ?? []), region]);
  }
  const kinds = [...byWords.entries()].sort((a, b) => b[1].length - a[1].length);
  const clause = ([key, regions]: [string, RegionId[]], cap: number) => {
    const to = key.split('|')[0] as ControlStatus;
    const shown = regions.length > cap ? regions.slice(0, cap - 1) : regions;
    const names: ReactNode[] = shown.map((r) => <RegionName key={r} region={r} status={now[r]} year={year} onOpen={onOpen} />);
    if (regions.length > shown.length) names.push(`${regions.length - shown.length} more`);
    const r0 = regions[0];
    return (
      <>
        {spoken(names)} {wentFrom(to, before[r0], heldBefore(r0), regions.length > 1, at.year)}
      </>
    );
  };
  const others = kinds.slice(2).reduce((n, [, r]) => n + r.length, 0);
  // the whole span once it has closed: Pydna is 171 to 168 BCE, and Macedon went at its end. read
  // from inside a span still open (468, in the Nine Emperors' 455 to 476), its start: the year the
  // map took the change, not years still to come
  const when = (at.yearEnd ?? at.year) <= year ? formatEventRange(at) : formatYear(at.year);
  return (
    <>
      {' '}
      {/* the year whole: '9' ended one line and 'CE,' began the next */}
      The last change near here was in <span className="tnum whitespace-nowrap">{when}</span>, <TitleLink event={at} after="," onPick={onPick} /> when {clause(kinds[0], 3)}
      {kinds[1] && <>, and {clause(kinds[1], 2)}</>}
      {others > 0 && <>, with {others} more changing besides</>}.
    </>
  );
}

/**
 * a list of causes or consequences. each row says what and how far away in time, and opens in
 * place: what happened, and why it matters, under its own name. a reader who only wanted to know
 * what the thing was has it without leaving the entry they were reading (following every link in
 * turn was how a reader ended up five events from where they started). going there is a second,
 * deliberate press, and the reader's place is kept when they do. one open at a time
 */
function Thread({
  items,
  year,
  read,
  cap = false,
  onPick,
  onShow,
  onOpened,
  far,
}: {
  items: RomeEvent[];
  year: number;
  read: ReadonlySet<string>;
  /** how far away a row's event happened, in words; '' where that can't be said */
  far: (c: RomeEvent) => string;
  /** a long list shows four rows and then 'N more' in the fifth row's place. five show as five:
   *  a row saying '1 more' would only take the room of the row it hid */
  cap?: boolean;
  onPick: (id: string, el: HTMLElement) => void;
  /** for a row's event, the press that shows its thread on the globe, where there is one to show */
  onShow?: (c: RomeEvent) => ((from: HTMLElement) => void) | undefined;
  /** for a row's event, what follows its opening, told its actions */
  onOpened?: (c: RomeEvent) => (actions: HTMLElement) => void;
}) {
  const base = useId();
  const [open, setOpen] = useState<string | null>(null);
  // the list is keyed by its entry, so a new entry starts it short again
  const [whole, setWhole] = useState(false);
  const short = cap && !whole && items.length > 5;
  const rows = short ? items.slice(0, 4) : items;
  // Escape puts an open summary away, as it does whatever else is on top (the app counts one as
  // something open, so the same press doesn't also take the reader back to their place). a
  // keyboard that was inside the summary goes back to the row that opened it
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const row = listRef.current?.querySelector<HTMLElement>('.rc-row[aria-expanded="true"]');
      const inside = !!document.activeElement?.closest('.rc-peek');
      setOpen(null);
      if (inside) row?.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  // an open row keeps its thread on the globe; the list goes with its entry, and the thread with
  // it (a row taken off the page under the pointer is never told the pointer left)
  useEffect(() => {
    if (!open) return;
    reportThreadOpen(open, true);
    return () => reportThreadOpen(open, false);
  }, [open]);
  useEffect(() => () => reportThreadAt(null), []);
  return (
    <ul ref={listRef} className="mt-1">
      {rows.map((c) => {
        const seen = read.has(c.id);
        const when = gapPhrase(year, c.year);
        const away = far(c);
        const isOpen = open === c.id;
        const panel = `${base}${c.id}`;
        return (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : c.id)}
              // the globe draws the way between this event's place and that one's while the
              // pointer or the keyboard is on its row, and while the row is open (Globe.tsx).
              // a mouse only: a thumb scrolling the list would draw a line for every row it
              // crossed. and the keyboard's focus only: the focus a click leaves on a row would
              // hold its line after the pointer had gone
              onPointerEnter={(e) => e.pointerType === 'mouse' && reportThreadAt(c.id)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && reportThreadAt(null)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && reportThreadAt(c.id)}
              onBlur={() => reportThreadAt(null)}
              aria-expanded={isOpen}
              aria-controls={panel}
              // named by what and when: its text read in order says the same, less plainly
              aria-label={`${c.title}, ${when}, ${formatYear(c.year)}${away ? `, ${away}` : ''}${seen ? ', read' : ''}`}
              // real row height rather than .tap hit areas, which would overlap the next row and
              // steal its taps. a soft fill comes up behind it under the pointer (reader-content.css)
              className="rc-row group flex min-h-[44px] w-full items-center gap-3 py-1.5 text-left"
            >
              <span className="min-w-0 flex-1">
                {/* what's been read steps back, so the threads still to follow stand out */}
                <span className={`block text-[14px] font-medium leading-snug tracking-[-0.006em] ${seen ? 'text-ink-dim' : 'text-ink'}`}>{c.title}</span>
                <span className="tnum mt-0.5 block text-[11.5px] leading-snug text-ink-dim">
                  <span className="font-medium text-ink/80">{when}</span> · {formatYear(c.year)}
                  {away && ` · ${away}`}
                </span>
              </span>
              <span className="rc-chevron shrink-0 text-ink-dim group-hover:text-ink">
                <ArrowGlyph dir="down" size={11} />
              </span>
            </button>
            {/* always there, so the button's aria-controls names something while it is closed */}
            <div id={panel} hidden={!isOpen}>
              {isOpen && <Peek event={c} onOpen={(el) => onPick(c.id, el)} onShow={onShow?.(c)} onOpened={onOpened?.(c)} />}
            </div>
          </li>
        );
      })}
      {short && (
        <li>
          <button
            type="button"
            onClick={() => {
              setWhole(true);
              // the button goes with the press: the keyboard goes on to the first row it uncovered
              requestAnimationFrame(() => listRef.current?.querySelectorAll<HTMLElement>('.rc-row')[4]?.focus());
            }}
            // as tall as a row with its title on one line: the title, the gap and the when line
            // (19.25 + 2 + 15.8px) and the row's padding
            className="rc-row flex min-h-[49px] w-full items-center py-1.5 text-left text-[14px] font-medium leading-snug text-ink underline decoration-ink/35 underline-offset-[4px]"
          >
            {`${items.length - 4} more`}
            <span className="sr-only">: show them</span>
          </button>
        </li>
      )}
    </ul>
  );
}

/** what a row of a thread opens: the event in two short paragraphs, and the way to it */
function Peek({ event, onOpen, onShow, onOpened }: { event: RomeEvent; onOpen: (el: HTMLElement) => void; onShow?: (el: HTMLElement) => void; onOpened?: (actions: HTMLElement) => void }) {
  const { prose, failed } = useProse(event);
  const why = prose?.whyItMatters.split(/\n\s*\n/)[0];
  const ref = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  // it opens under the row rather than popping
  useLayoutEffect(() => {
    play(ref.current, [{ opacity: 0, transform: 'translateY(-3px)' }, { opacity: 1, transform: 'none' }], DUR.quick, EASE_GLIDE);
  }, []);
  // once, as it opens: told on every render, it would follow the text in as that arrived
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void (actions.current && onOpened?.(actions.current)), []);
  return (
    <div ref={ref} className="rc-peek mb-2 rounded-[12px] px-3.5 pb-1 pt-3">
      <p className="prose-body text-[14px] leading-[1.55] text-ink">
        <Inline text={event.headline} />
      </p>
      {why ? (
        <p className="prose-body mt-2 text-[13.5px] leading-[1.55] text-ink-dim">
          <Inline text={why} />
        </p>
      ) : (
        // the rest is on its way (another era's text can still be loading); nothing if it won't come
        !failed && (
          <div aria-hidden="true" className="mt-2.5 space-y-2">
            <div className="skeleton-bar h-[0.7em] rounded-full" style={{ width: '94%' }} />
            <div className="skeleton-bar h-[0.7em] rounded-full" style={{ width: '70%' }} />
          </div>
        )
      )}
      <div ref={actions} className="mt-1 flex flex-wrap items-center gap-x-5">
        <button
          type="button"
          onClick={(e) => onOpen(e.currentTarget)}
          className="group/open inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-medium text-ink underline decoration-ink/35 underline-offset-[4px] hover:decoration-ink"
        >
          Open this event
          <span className="sr-only">: {event.title}</span>
          <span className="rc-lean-right">
            <ArrowGlyph dir="right" size={10} />
          </span>
        </button>
        {onShow && (
          <button type="button" onClick={(e) => onShow(e.currentTarget)} className="inline-flex min-h-[44px] items-center text-[13px] font-medium text-ink/85">
            Show on the globe
            <span className="sr-only">: {event.title}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * where the entry comes from. the authors stay in view; their works, and what to make of each,
 * open under them. a list of three or four notes at the foot of every entry was a lot to pass on
 * the way to the next one, and the names alone say most of it
 */
function Sources({ sources, entry, open, setOpen }: { sources: Prose['sources']; entry: RomeEvent; open: boolean; setOpen: (open: boolean) => void }) {
  // open or shut by the entry: the evidence line's last words open it from above
  const id = useId();
  const rel = RELIABILITY[entry.reliability];
  // shut, it says how sure we are and who tells us, each writer with how long after the event they
  // wrote where that is known: the distance is most of what a reader needs to weigh them. each
  // writer once, at their first mention
  const firsts = [...new Map(sources.map((s) => [s.author, s] as const)).values()];
  const who = firsts.map((s) => {
    const when = writtenWhen(s, entry);
    return when ? `${s.author}, ${when}` : s.author;
  });
  const said = `${rel.label}. ${who.join('; ')}${sources.some((s) => s.note) ? ', with notes' : ''}.`;
  return (
    <section className="rc-section mb-1 mt-8" aria-labelledby={`${id}h`} data-sources="">
      {/* the heading holds the fold's button, as a heading can't sit inside one. its name is the
          heading's words alone, the folded summary its description: moving by headings read out
          the whole summary as the heading */}
      <h2>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={id}
          aria-labelledby={`${id}h`}
          aria-describedby={open ? undefined : `${id}s`}
          className="rc-row group flex min-h-[44px] w-full items-center gap-3 py-1.5 text-left"
        >
          <span className="min-w-0 flex-1">
            <span id={`${id}h`} className="rc-label block">
              Where this comes from
            </span>
            {!open && (
              <span id={`${id}s`} className="mt-1 line-clamp-2 block text-[13px] leading-snug text-ink-dim">
                {said}
              </span>
            )}
          </span>
          <span className="rc-chevron shrink-0 text-ink-dim group-hover:text-ink">
            <ArrowGlyph dir="down" size={11} />
          </span>
        </button>
      </h2>
      <div id={id} hidden={!open} className="pb-1">
        {/* how sure we are, in plain words, ahead of the writers it rests on */}
        <p className="text-[14px] leading-[1.5] text-ink">
          <span className="font-semibold">{rel.label}.</span> <span className="text-ink-dim">{rel.hint}</span>
        </p>
        <ul className="rc-sources mt-3 space-y-3 text-[13.5px] leading-[1.5] text-ink-dim">
          {sources.map((s, i) => (
            <li key={i}>
              {/* the work is told apart by its colour, upright like the rest; when it was written
                  follows it, in the work's own tone */}
              <span className="font-semibold text-ink">{s.author}</span>, <cite className="not-italic text-ink/80">{s.work}</cite>
              <Written source={s} entry={entry} />
              {s.note && (
                <span>
                  . <Inline text={s.note} />
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * the end of an entry, where there is nowhere next: at the very end, a way to the paths; at the
 * end of a theme, the way to every event. the next event (or stop) itself is one Next per screen:
 * the side reader's foot and the sheet's header already offer it, title and all, and a second
 * card for the same press read as another feature. it stays only where the foot is gone (a
 * landscape phone's side reader). on a path's last stop, nothing: the recap above says what's next
 */
function NextCard({ index, sheet }: { index: number; sheet: boolean }) {
  const app = useApp();
  const { onPath, next, go } = useNeighbours();
  const id = useId();
  // a look ends as any reading does, with what comes next. the way back is the row over the
  // reading and nothing else: a second 'Back to' here, beside a second 'Next', read as two more
  // features and not as the same press
  if (onPath && !next) return null;
  if (next && sheet) return null;
  if (!next) {
    // with a theme on, the end of the theme isn't the end of the story
    const filtered = app.tagFilter !== 'all' && index < app.events.length - 1;
    return (
      <section className="rc-plane mt-8 rounded-[6px] px-4 py-3.5" aria-labelledby={id}>
        <h2 id={id} className="rc-label">
          {filtered ? 'The last of this theme' : 'The end'}
        </h2>
        <p className="mt-1 font-display text-[19px] font-semibold leading-tight tracking-[-0.02em] text-ink">
          {filtered ? `That's the last of the ${TAG_EVENTS[app.tagFilter as Tag]}` : "That's the end of the story"}
        </p>
        <p className="prose-body mt-1.5 text-[15px] leading-[1.5] text-ink-dim">
          {filtered ? 'Everything else carries on without the filter.' : "If you'd like to go through it again from another side, a path is a good way in."}
        </p>
        <button
          type="button"
          onClick={(e) => {
            if (filtered) {
              // this card becomes the next one's: the reading keeps the keyboard
              keepFocus(e.currentTarget);
              app.setTagFilter('all');
            } else app.setShowLanding(true);
          }}
          className="rc-primary mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold"
        >
          {filtered ? 'Show every event' : 'Choose a path'}
          <ArrowGlyph dir="right" size={10} />
        </button>
      </section>
    );
  }
  return (
    <button
      type="button"
      onClick={(e) => {
        keepFocus(e.currentTarget);
        go(1);
      }}
      aria-label={`Read next: ${next.title}`}
      // a flat plane, shown only on a screen too short for the side reader's foot (short:)
      className="rc-plane rc-next group mt-8 hidden w-full rounded-[6px] px-4 py-3.5 text-left short:block"
    >
      <span key={`${next.id}.when`} className="rc-label tnum flex items-center gap-1.5">
        {onPath ? 'Next stop' : 'Next'} · {formatYear(next.year)}
        <span className="rc-lean-right ml-auto opacity-70 group-hover:opacity-100">
          <ArrowGlyph dir="right" size={11} />
        </span>
      </span>
      <span className="mt-1 block text-balance font-display text-[19px] font-semibold leading-tight tracking-[-0.02em] text-ink">{next.title}</span>
      <span key={`${next.id}.says`} className="prose-body mt-1.5 line-clamp-3 text-[15px] leading-[1.5] text-ink-dim">
        <Inline text={next.headline} />
      </span>
    </button>
  );
}
