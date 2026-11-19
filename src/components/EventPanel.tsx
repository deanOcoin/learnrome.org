import { useMemo, useState } from 'react';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import { useApp } from '../lib/useAppState';
import type { ControlChange } from '../lib/resolveControl';
import { useProse } from '../lib/prose';
import { STATUS_PHRASE, formatEventDate, formatYear, type ControlStatus, type RegionId, type RomeEvent } from '../types';
import { ERAS } from '../types';
import Inline, { plain } from './Inline';

export type ReadingDepth = 'brief' | 'full';

interface Props {
  event: RomeEvent;
  diff: ControlChange[];
  events: RomeEvent[];
  onJumpToEvent: (id: string) => void;
  depth: ReadingDepth;
  onDepthChange: (d: ReadingDepth) => void;
  /** the phone sheet keeps the depth control in the menu */
  hideDepthToggle?: boolean;
  /** the caller supplies the scroll container and padding */
  bare?: boolean;
}

const RELIABILITY: Record<RomeEvent['reliability'], { label: string; hint: string }> = {
  legendary: { label: 'Legend', hint: 'What the Romans told about themselves. Treat it as story, not record.' },
  reconstructed: { label: 'Reconstructed', hint: 'The sources are thin, so modern scholars have filled the gaps.' },
  contested: { label: 'Sources disagree', hint: 'Our sources are hostile, late, or partly invented here.' },
  'well-attested': { label: 'Well attested', hint: 'Several good sources agree on this.' },
};

const STATUS_SWATCH: Partial<Record<ControlStatus, string>> = {
  core: 'var(--color-status-core)',
  provincial: 'var(--color-status-provincial)',
  client: 'var(--color-status-client)',
  contested: 'var(--color-status-contested)',
  transient: 'var(--color-status-provincial)',
  breakaway: 'var(--color-status-provincial)',
  'rival-carthage': 'var(--color-rival-carthage)',
  'rival-hellenistic': 'var(--color-rival-hellenistic)',
  'rival-parthia': 'var(--color-rival-parthia)',
  'rival-celtic': 'var(--color-rival-celtic)',
  'rival-germanic': 'var(--color-rival-germanic)',
  'rival-steppe': 'var(--color-rival-steppe)',
};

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

function StatusDot({ s }: { s: ControlStatus }) {
  const fill = STATUS_SWATCH[s];
  return (
    <span
      // forced colours would paint every dot the same, or not at all, and the colour is the point
      className="forced-color-adjust-none inline-block h-2.5 w-2.5 shrink-0 rounded-full align-[0.05em]"
      style={fill ? { background: fill } : { border: '1px dashed var(--color-status-lost-outline)' }}
      aria-hidden="true"
    />
  );
}

export default function EventPanel({ event, diff, events, onJumpToEvent, depth, onDepthChange, hideDepthToggle = false, bare = false }: Props) {
  const era = ERAS.find((e) => e.id === event.era);
  // everything above the body renders from the light index at once; the prose fills in
  const { prose, failed, retry } = useProse(event);
  const allParagraphs = (prose?.body ?? '').split(/\n\s*\n/).filter(Boolean);
  const brief = depth === 'brief';
  const paragraphs = brief ? allParagraphs.slice(0, 1) : allParagraphs;
  const connects = (event.connects ?? []).map((id) => events.find((e) => e.id === id)).filter((e): e is RomeEvent => !!e);
  const led = useMemo(() => laterEvents(events), [events]);
  const cameOf = (led.get(event.id) ?? []).filter((e) => e.year >= event.year).slice(0, 4);
  const rel = RELIABILITY[event.reliability];
  // the hint stays open only for the event it was opened on
  const [hintFor, setHintFor] = useState<string | null>(null);
  const hintOpen = hintFor === event.id;

  const app = useApp();
  const openRegion = (r: RegionId, from: HTMLElement) => {
    const m = REGION_META[r];
    // the row is about to go with the event. Chrome and Firefox would drop focus to the page,
    // where Space plays the story; hand it to the reading, and the history takes it from there
    (from.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });
    app.setSelectedRegion(r);
    // the globe flies there; with a region to read, a folded phone sheet comes up to half
    if (m) app.requestGlobe({ at: m.labelAnchor, distance: 0.45 });
  };

  return (
    <article className={bare ? '' : 'scroll-slim h-full overflow-y-auto px-6 py-6'} aria-label="Event details">
      <div className="flex items-center justify-between gap-3 pr-9">
        <div className="tnum text-[13px] font-medium tracking-wide text-accent">{formatEventDate(event)}</div>
        {!hideDepthToggle && (
          <div className="flex shrink-0 overflow-hidden rounded-full border border-line text-[11px]" role="group" aria-label="How much to read">
            {(['brief', 'full'] as const).map((d) => (
              <button
                key={d}
                onClick={() => onDepthChange(d)}
                aria-pressed={depth === d}
                className={`px-2.5 py-1 transition-colors ${depth === d ? 'bg-panel-3 text-accent' : 'text-ink-dim hover:text-ink'}`}
              >
                {d === 'brief' ? 'Short' : 'Full'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* a landscape phone has about 170px for the whole reader: a smaller title leaves room to read */}
      <h1 className="mt-1.5 text-[29px] leading-[1.08] text-ink [@media(max-height:440px)]:text-[24px]" style={{ fontFamily: 'var(--font-display)', fontWeight: 560, letterSpacing: '-0.012em' }}>
        {event.title}
      </h1>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-ink-dim">
        {era && <span>{era.name}</span>}
        <span aria-hidden="true">·</span>
        <button
          onClick={() => setHintFor(hintOpen ? null : event.id)}
          aria-expanded={hintOpen}
          aria-controls="evidence-hint"
          className={`tap rounded-full border border-dashed px-1.5 leading-[1.5] transition-colors ${
            event.reliability === 'well-attested' ? 'border-line text-ink-dim hover:text-ink' : 'border-accent/45 text-accent hover:border-accent'
          }`}
        >
          {rel.label}
          <span className="sr-only">: what this means</span>
        </button>
        {event.tags.length > 0 && <span aria-hidden="true">·</span>}
        {event.tags.map((t, i) => (
          <span key={t}>
            {t.replace('-', ' ')}
            {i < event.tags.length - 1 ? ',' : ''}
          </span>
        ))}
      </div>

      {/* always there, so the button's aria-controls names something while it is closed */}
      <p id="evidence-hint" hidden={!hintOpen} className="mt-1.5 text-[12px] leading-snug text-ink-dim">
        {rel.hint}
      </p>

      <p className="prose-body mt-4 text-[18px] leading-[1.45] text-ink [@media(max-height:440px)]:mt-3" style={{ fontWeight: 500 }}>
        <Inline text={event.headline} />
      </p>

      {/* what changed, straight from the control delta */}
      <section className="mt-5 rounded-xl border border-line/80 bg-panel-2/55 px-4 py-3" aria-label="On the globe">
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-ink-dim">On the globe</div>
        {diff.length > 0 ? (
          <ul className="mt-1.5 text-[13px]">
            {diff.map((c) => {
              const meta = REGION_META[c.region];
              // the name the globe gives it in this year, as it stands after the change
              const name = meta ? regionName(c.region, c.to, meta.name, event.year) : c.region;
              return (
                <li key={c.region}>
                  {/* each row opens that region's history and turns the globe to it */}
                  <button onClick={(e) => openRegion(c.region, e.currentTarget)} className="group flex w-full items-baseline gap-2 rounded-md py-[3px] text-left text-ink">
                    <StatusDot s={c.to} />
                    <span>
                      <span className="font-medium decoration-accent/50 underline-offset-2 group-hover:text-accent group-hover:underline">{name}</span>
                      <span className="text-ink-dim">
                        {' '}
                        from {STATUS_PHRASE[c.from]} to {STATUS_PHRASE[c.to]}
                      </span>
                      <span className="sr-only">. Open its history</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="prose-body mt-1.5 text-[13.5px] text-ink-dim">{unchangedNote(event)}</p>
        )}
      </section>

      <div className="prose-body mt-6 text-[16.5px] leading-[1.68] text-ink">
        {!prose && failed && (
          <div role="alert" className="rounded-xl border border-line/80 bg-panel-2/55 px-4 py-3 text-[14px] text-ink-dim">
            The text for this part of the story didn't arrive. It will try again when the connection is back, or{' '}
            <button onClick={retry} className="text-accent underline-offset-2 hover:underline">
              try now
            </button>
            .
          </div>
        )}
        {!prose && !failed && (
          <div aria-label="Loading the text" role="status" className="space-y-3">
            {[92, 100, 96, 74].map((w, i) => (
              <div key={i} className="h-[0.9em] rounded bg-line/60" style={{ width: `${w}%` }} />
            ))}
          </div>
        )}
        {paragraphs.map((p, i) => (
          <p key={i} className={i > 0 ? 'mt-[0.9em]' : ''}>
            <Inline text={p} />
          </p>
        ))}
        {brief && allParagraphs.length > 1 && (
          <button onClick={() => onDepthChange('full')} className="mt-3 text-[13px] text-accent hover:underline">
            Keep reading ({allParagraphs.length - 1} more paragraph{allParagraphs.length > 2 ? 's' : ''}) →
          </button>
        )}
      </div>

      {prose && (
        <section className="mt-6 rounded-xl border-l-[3px] border-accent bg-panel-2/55 px-4 py-3.5" aria-label="Why it matters">
          <div className="text-[10.5px] uppercase tracking-[0.14em] text-accent">Why it matters</div>
          <div className="prose-body mt-1.5 text-[15px] leading-[1.6] text-ink">
            {prose.whyItMatters.split(/\n\s*\n/).map((p, i) => (
              <p key={i} className={i > 0 ? 'mt-[0.8em]' : ''}>
                <Inline text={p} />
              </p>
            ))}
          </div>
        </section>
      )}

      {prose?.misconception && (
        <section className="plate plate-patina mt-4 rounded-xl border border-line/80 bg-panel-2/55 px-4 py-3.5" aria-label="A common mistake">
          <div className="text-[10.5px] uppercase tracking-[0.14em] text-ink-dim">A common mistake</div>
          <p className="prose-body mt-1.5 text-[14px] italic text-ink-dim">
            “<Inline text={prose.misconception.claim} />”
          </p>
          <p className="prose-body mt-2 border-l-2 border-patina pl-3 text-[15px] leading-[1.55] text-ink">
            <Inline text={prose.misconception.correction} />
          </p>
        </section>
      )}

      {/* both lists wait for the text: drawn under its placeholder, they were pushed down when it
          arrived, which counts as the page shifting under the reader */}
      {!brief && prose && connects.length > 0 && (
        <section className="mt-6" aria-label="What led here">
          <div className="text-[10.5px] uppercase tracking-[0.14em] text-ink-dim">What led here</div>
          {/* real row height rather than .tap hit areas, which would overlap the next link and steal its taps */}
          <div className="mt-1.5 flex flex-col">
            {connects.map((c) => (
              <button key={c.id} onClick={() => onJumpToEvent(c.id)} className="tnum group flex min-h-[44px] items-center gap-2 text-left text-[13.5px] text-ink-dim hover:text-ink">
                <span className="text-accent/70 group-hover:text-accent" aria-hidden="true">
                  ←
                </span>
                <span>
                  {formatYear(c.year)} · {c.title}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {!brief && prose && cameOf.length > 0 && (
        <section className="mt-6" aria-label="What came of it">
          <div className="text-[10.5px] uppercase tracking-[0.14em] text-ink-dim">What came of it</div>
          <div className="mt-1.5 flex flex-col">
            {cameOf.map((c) => (
              <button key={c.id} onClick={() => onJumpToEvent(c.id)} className="tnum group flex min-h-[44px] items-center gap-2 text-left text-[13.5px] text-ink-dim hover:text-ink">
                <span className="text-accent/70 group-hover:text-accent" aria-hidden="true">
                  →
                </span>
                <span>
                  {formatYear(c.year)} · {c.title}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {!brief && prose && (
        <section className="mb-1 mt-6 border-t border-line/80 pt-3.5" aria-label="Where this comes from">
          <div className="text-[10.5px] uppercase tracking-[0.14em] text-ink-dim">Where this comes from</div>
          <ul className="mt-2 space-y-2 text-[12.5px] leading-snug text-ink-dim">
            {prose.sources.map((s, i) => (
              <li key={i}>
                <span className="text-ink">{s.author}</span>, <em>{s.work}</em>
                {s.note && (
                  <span>
                    . <Inline text={s.note} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

// no frontier moved: say what the globe does show. a battle or a march used to be told it was
// "about how Romans lived", with its route drawn right there on the map
function unchangedNote(e: RomeEvent): string {
  const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  const routes = (e.movements ?? []).map((m) => plain(m.label)).filter(Boolean);
  const places = (e.markers ?? []).map((m) => plain(m.label)).filter(Boolean);
  if (routes.length) return `No frontier moves this time. The globe draws the route${routes.length > 1 ? 's' : ''}: ${and(routes)}.`;
  if (places.length) return `No frontier moves this time. The globe marks where it happened: ${and(places)}.`;
  if (e.nonTerritorial) return 'The borders stay put this time. This one is about how Romans lived, not where their frontiers ran.';
  return 'No frontier moves this time. The globe shows the world as it stood that year.';
}
