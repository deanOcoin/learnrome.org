import { useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowGlyph } from '../../components/ui';
import { EVENTS, eventIndexById } from '../../data/events';
import { DUR, EASE_GLIDE, play } from '../../lib/motion';
import { formatYear } from '../../types';
import { SORTS, type SortKey } from '../order';
import type { Ruler } from '../types';
import Coin from './Coin';
import { PinGlyph, PlayGlyph } from './glyphs';
import { NOUGHT_TITLES, UNKNOWN_TITLES, figureFor, formatArea, reignRange, sayBy, sentence, storyLength, type ListModel, type RankedRow } from './model';

/**
 * the list: eras in time order with the key rulers picked out, or one ranked list for a measure.
 * a featured row opens the ruler's page; a grey row opens its card in place, under it, as the
 * reading's causes and consequences do. arrows move between rows, Home and End to either end,
 * and the list is one stop for Tab (the row last visited)
 */

export interface ListProps {
  model: ListModel;
  /** the page that's open, marked in the list */
  open: string | null;
  /** the grey card open in place */
  card: string | null;
  onCard: (id: string | null) => void;
  onOpen: (id: string) => void;
  /** a press is coming: fetch the story's chunk */
  onWarm: (id: string) => void;
  onEvent: (eventId: string) => void;
  /** the row that takes Tab into the list */
  cursor: string | null;
  onCursor: (id: string) => void;
  /** the folds under a ranked list, open or shut */
  folds: Readonly<Record<string, boolean>>;
  onFold: (which: string, open: boolean) => void;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** a ruler's side, for the colour of a bar: Rome warm, the Greeks cool, as on the map */
const side = (r: Ruler) => (r.era === 'greeks' ? 'greek' : 'rome');

function roleLine(r: Ruler): string {
  return `${cap(r.role)} · ${reignRange(r)}${r.legend ? ', by tradition' : ''}`;
}

// a pointer that rests on a row for a moment means to press it; one passing over on its way down
// the list doesn't, and fetching every story it crossed would fill the line for nothing
let resting = 0;
function intent(then: (() => void) | null) {
  window.clearTimeout(resting);
  if (then) resting = window.setTimeout(then, 140);
}

/** the rows the arrows walk, in the order they show */
function rowsIn(root: HTMLElement | null): HTMLElement[] {
  return root ? [...root.querySelectorAll<HTMLElement>('[data-rl-row]')].filter((el) => el.getClientRects().length > 0) : [];
}

export default function RulerList(p: ListProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { model } = p;

  // the arrows move between rows, and the page doesn't scroll under them
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = (e.target as HTMLElement).closest<HTMLElement>('[data-rl-row]');
    if (!at || e.altKey || e.ctrlKey || e.metaKey) return;
    const rows = rowsIn(ref.current);
    const i = rows.indexOf(at);
    let to: HTMLElement | undefined;
    if (e.key === 'ArrowDown') to = rows[Math.min(rows.length - 1, i + 1)];
    else if (e.key === 'ArrowUp') to = rows[Math.max(0, i - 1)];
    else if (e.key === 'Home') to = rows[0];
    else if (e.key === 'End') to = rows[rows.length - 1];
    else return;
    e.preventDefault();
    e.stopPropagation();
    if (!to || to === at) return;
    to.focus({ preventScroll: true });
    // a row coming in under a sticky heading is brought clear of it
    to.scrollIntoView({ block: 'nearest' });
    const id = to.dataset.rlRow;
    if (id) p.onCursor(id);
  };

  const row = (r: Ruler, extra?: { rank?: RankedRow; compact?: boolean }) =>
    r.tier === 'featured' ? <FeatureRow key={r.id} r={r} p={p} rank={extra?.rank} compact={extra?.compact} /> : <GreyRow key={r.id} r={r} p={p} rank={extra?.rank} />;

  return (
    <div ref={ref} onKeyDown={onKeyDown} className="rl-list" data-measure={model.kind === 'ranked' ? model.key : 'time'}>
      {model.kind === 'groups' ? (
        model.groups.map((g) => (
          <section key={g.era} className="rl-era" aria-labelledby={`rl-era-${g.era}`}>
            {/* the era stays in view as its rulers run under it, the corrections' pattern (.dlg-sticky) */}
            <div className="rl-era-head dlg-sticky">
              <h3 id={`rl-era-${g.era}`} className="text-[13px] font-semibold leading-[16.5px] text-ink">
                {g.title}
              </h3>
              <span className="tnum text-[10.5px] text-ink-dim">{reignRange({ from: g.first, to: g.last })}</span>
              <span className="dlg-fade-line h-px flex-1" />
              <span className="tnum text-[10.5px] text-ink-dim">{g.rulers.length}</span>
            </div>
            <ul className="rl-rows">{g.rulers.map((r) => row(r))}</ul>
          </section>
        ))
      ) : (
        <>
          {model.ranked.length > 0 && (
            <ol className="rl-rows" aria-label={`Ranked by ${SORTS.find((x) => x.key === model.key)?.label.toLowerCase() ?? ''}`}>
              {model.ranked.map((x) => row(x.r, { rank: x }))}
            </ol>
          )}
          {model.noughts.length > 0 && (
            <Fold which="noughts" title={NOUGHT_TITLES[model.key]} rulers={model.noughts} p={p} row={(r) => row(r, { compact: true })} />
          )}
          {model.unknown.length > 0 && (
            <Fold
              which="unknown"
              title={UNKNOWN_TITLES[model.key]}
              note={unknownNote(model.key)}
              rulers={model.unknown}
              p={p}
              row={(r) => row(r, { compact: true })}
            />
          )}
          {model.count === 0 && <p className="prose-body py-8 text-center text-[13.5px] text-ink-dim">No ruler ended that way.</p>}
        </>
      )}
    </div>
  );
}

// said plainly: what the rows under the divider lack, and that it isn't counted as nought. careful
// with "the sources give none": for some grey reigns they do, and the roster simply doesn't count them
function unknownNote(key: Exclude<SortKey, 'time'>): string {
  if (key === 'years') return 'Their reigns come from tradition alone, so they are not ranked.';
  if (key === 'land') return 'Legend, or land with no fair figure. They are not ranked, and never as nought.';
  return 'No figure is given for these reigns, so they are not ranked, and never as nought.';
}

/** a group under a ranked list: a divider with its count, the rows folded away when there are many */
function Fold({ which, title, note, rulers, p, row }: { which: string; title: string; note?: string; rulers: readonly Ruler[]; p: ListProps; row: (r: Ruler) => ReactNode }) {
  const id = useId();
  // open unless there are a lot of them: a long run of the same nought is reference, not reading
  const open = p.folds[which] ?? rulers.length <= 8;
  return (
    <section className="rl-fold">
      <button
        type="button"
        data-rl-row={`fold:${which}`}
        tabIndex={p.cursor === `fold:${which}` ? 0 : -1}
        onFocus={() => p.onCursor(`fold:${which}`)}
        onClick={() => p.onFold(which, !open)}
        aria-expanded={open}
        aria-controls={id}
        className="rc-row rl-fold-row group flex min-h-[44px] w-full items-center gap-3 py-1.5 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2.5">
            <span className="text-[13px] font-semibold text-ink/85">{title}</span>
            <span className="tnum text-[11.5px] text-ink-dim">{rulers.length}</span>
          </span>
          {note && <span className="mt-0.5 block text-[11.5px] leading-snug text-ink-dim">{note}</span>}
        </span>
        <span className="rc-chevron shrink-0 text-ink-dim group-hover:text-ink">
          <ArrowGlyph dir="down" size={11} />
        </span>
      </button>
      <ul id={id} hidden={!open} className="rl-rows rl-tail">
        {open && rulers.map(row)}
      </ul>
    </section>
  );
}

function FeatureRow({ r, p, rank, compact }: { r: Ruler; p: ListProps; rank?: RankedRow; compact?: boolean }) {
  const current = p.open === r.id;
  const common = {
    'data-rl-row': r.id,
    tabIndex: p.cursor === r.id ? 0 : -1,
    onFocus: () => {
      p.onCursor(r.id);
      p.onWarm(r.id);
    },
    onPointerEnter: () => intent(() => p.onWarm(r.id)),
    onPointerLeave: () => intent(null),
    onPointerDown: () => p.onWarm(r.id),
    onClick: () => p.onOpen(r.id),
    'aria-current': current ? ('true' as const) : undefined,
  };
  const minutes = r.story ? storyLength(r.story.minutes) : null;

  if (rank || compact) {
    const fig = rank?.fig;
    return (
      <li>
        <button type="button" {...common} className="rl-rank group" data-side={side(r)}>
          <span className="rl-rank-n tnum" aria-hidden={!rank}>
            {rank ? rank.rank : ''}
          </span>
          <Coin coin={r.coin} px={44} />
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline gap-3">
              <span className="rl-name min-w-0">
                {r.name}
                {minutes && (
                  <span className="rl-has-story" title={`Story, ${minutes}`}>
                    <PlayGlyph size={9} />
                    <span className="sr-only">, has a story of {r.story?.minutes} minutes</span>
                  </span>
                )}
              </span>
              {fig && <span className="rl-fig tnum ml-auto shrink-0">{fig.text}</span>}
            </span>
            <span className="flex items-baseline gap-3">
              <span className="rl-meta tnum min-w-0">
                {reignRange(r)}
                {fig?.when ? `, ${fig.when}` : ''}
              </span>
              {fig?.by && <span className="rl-by ml-auto shrink-0">{sayBy(fig.by)}</span>}
            </span>
            {rank && (
              <span className="rl-bar" aria-hidden="true">
                <span style={{ width: `${Math.max(0.6, rank.share * 100)}%` }} />
              </span>
            )}
          </span>
        </button>
      </li>
    );
  }

  return (
    <li>
      <button type="button" {...common} className="rl-feature plate plate-hover group" data-side={side(r)}>
        <span className="rl-feature-coin">
          <Coin coin={r.coin} px={56} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-3">
            <span className="rl-name min-w-0 truncate">{r.name}</span>
            {minutes && (
              <span className="rl-story ml-auto shrink-0">
                {/* a small ivory ring, the story's mark; its length in limestone */}
                <span className="rl-story-ring">
                  <PlayGlyph size={8} />
                </span>
                <span aria-hidden="true">{`Story, ${minutes}`}</span>
                <span className="sr-only">{`, a story of ${r.story?.minutes} minutes`}</span>
              </span>
            )}
          </span>
          <span className="rl-meta tnum block">{roleLine(r)}</span>
          <span className="rl-line block">{r.line}</span>
        </span>
      </button>
    </li>
  );
}

function GreyRow({ r, p, rank }: { r: Ruler; p: ListProps; rank?: RankedRow }) {
  const id = useId();
  const open = p.card === r.id;
  const fig = rank?.fig;
  return (
    <li>
      <button
        type="button"
        data-rl-row={r.id}
        tabIndex={p.cursor === r.id ? 0 : -1}
        onFocus={() => p.onCursor(r.id)}
        onClick={() => p.onCard(open ? null : r.id)}
        aria-expanded={open}
        aria-controls={id}
        className={`rc-row rl-grey group ${rank ? 'rl-grey-ranked' : ''}`}
        data-side={side(r)}
      >
        {rank && <span className="rl-rank-n tnum">{rank.rank}</span>}
        <Coin coin={r.coin} px={rank ? 36 : 40} grey />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2.5">
            <span className={`rl-grey-name min-w-0 ${fig ? '' : 'truncate'}`}>{r.name}</span>
            {fig ? (
              <span className="rl-fig rl-fig-grey tnum ml-auto shrink-0">{fig.text}</span>
            ) : (
              <span className="rl-grey-years tnum shrink-0">{reignRange(r)}</span>
            )}
          </span>
          {fig ? <span className="rl-grey-years tnum block">{reignRange(r)}</span> : <span className="rl-grey-line block">{r.line}</span>}
          {rank && (
            <span className="rl-bar rl-bar-grey" aria-hidden="true">
              <span style={{ width: `${Math.max(0.6, rank.share * 100)}%` }} />
            </span>
          )}
        </span>
        <span className="rc-chevron shrink-0 self-center text-ink-dim group-hover:text-ink">
          <ArrowGlyph dir="down" size={11} />
        </span>
      </button>
      {/* always there, so the button's aria-controls names something while it is closed */}
      <div id={id} hidden={!open}>
        {open && <GreyCard r={r} onEvent={p.onEvent} />}
      </div>
    </li>
  );
}

/** what a grey row opens: its card, how it ended, and the way to it on the globe */
function GreyCard({ r, onEvent }: { r: Ruler; onEvent: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  // it opens under the row rather than popping
  useLayoutEffect(() => {
    play(ref.current, [{ opacity: 0, transform: 'translateY(-3px)' }, { opacity: 1, transform: 'none' }], DUR.quick, EASE_GLIDE);
  }, []);
  const first = r.events.map((e) => EVENTS[eventIndexById(e)]).find(Boolean);
  const lost = r.land?.lost ? formatArea(r.land.lost) : null;
  const years = figureFor(r, 'years');
  return (
    <div ref={ref} className="rc-peek rl-card mb-2 rounded-[12px] px-3.5 pb-1.5 pt-3">
      <p className="prose-body text-[13.5px] leading-[1.55] text-ink">{sentence(r.card ?? r.line)}</p>
      <dl className="rl-card-facts mt-2.5 text-[12.5px] leading-snug">
        <div>
          <dt className="eyebrow">How it ended</dt>
          <dd className="text-ink-dim">{r.ended.line}</dd>
        </div>
        {r.land && (r.land.gained || lost) ? (
          <div>
            <dt className="eyebrow">{r.land.gained ? 'Land won' : 'Land lost'}</dt>
            <dd className="text-ink-dim">
              <span className="tnum text-ink/85">{r.land.gained ? formatArea(r.land.gained) : lost}</span>. {r.land.note}
            </dd>
          </div>
        ) : null}
        {years && (
          <div>
            <dt className="eyebrow">Years on the throne</dt>
            <dd className="tnum text-ink-dim">
              {years.text}
              {r.span ? `, ${r.span}` : ''}
            </dd>
          </div>
        )}
      </dl>
      {first && (
        <button type="button" onClick={() => onEvent(first.id)} className="rl-go group mt-1.5 mb-1 flex min-h-[44px] items-center gap-2.5 text-left">
          <span className="rl-go-pin">
            <PinGlyph size={13} />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-medium text-ink group-hover:underline underline-offset-[3px]">Open on the globe</span>
            <span className="rl-go-what tnum block text-[12px]">
              <span className="sr-only">: </span>
              {first.title}, {formatYear(first.year)}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
