import { REGION_META } from '../data/regionMeta';
import type { ControlChange } from '../lib/resolveControl';
import { useProse } from '../lib/prose';
import { STATUS_PHRASE, formatEventDate, formatYear, type ControlStatus, type RomeEvent } from '../types';
import { ERAS } from '../types';
import Inline from './Inline';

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

function StatusDot({ s }: { s: ControlStatus }) {
  const fill = STATUS_SWATCH[s];
  return (
    <span
      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full align-[0.05em]"
      style={fill ? { background: fill } : { border: '1px dashed var(--color-status-lost-outline)' }}
      aria-hidden="true"
    />
  );
}

export default function EventPanel({ event, diff, events, onJumpToEvent, depth, onDepthChange, hideDepthToggle = false, bare = false }: Props) {
  const era = ERAS.find((e) => e.id === event.era);
  // everything above the body renders from the light index at once; the prose fills in
  const prose = useProse(event);
  const allParagraphs = (prose?.body ?? '').split(/\n\s*\n/).filter(Boolean);
  const brief = depth === 'brief';
  const paragraphs = brief ? allParagraphs.slice(0, 1) : allParagraphs;
  const connects = (event.connects ?? []).map((id) => events.find((e) => e.id === id)).filter((e): e is RomeEvent => !!e);
  const rel = RELIABILITY[event.reliability];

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

      <h1 className="mt-1.5 text-[29px] leading-[1.08] text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 560, letterSpacing: '-0.012em' }}>
        {event.title}
      </h1>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-ink-dim">
        {era && <span>{era.name}</span>}
        <span aria-hidden="true">·</span>
        <span title={rel.hint} className={event.reliability === 'well-attested' ? '' : 'text-accent'}>
          {rel.label}
        </span>
        {event.tags.length > 0 && <span aria-hidden="true">·</span>}
        {event.tags.map((t, i) => (
          <span key={t}>
            {t.replace('-', ' ')}
            {i < event.tags.length - 1 ? ',' : ''}
          </span>
        ))}
      </div>

      <p className="prose-body mt-4 text-[18px] leading-[1.45] text-ink" style={{ fontWeight: 500 }}>
        <Inline text={event.headline} />
      </p>

      {/* what changed, straight from the control delta */}
      <section className="mt-5 rounded-xl border border-line/80 bg-panel-2/55 px-4 py-3" aria-label="On the globe">
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-ink-dim">On the globe</div>
        {diff.length > 0 ? (
          <ul className="mt-2 space-y-1.5 text-[13px]">
            {diff.map((c) => (
              <li key={c.region} className="flex items-baseline gap-2 text-ink">
                <StatusDot s={c.to} />
                <span>
                  <span className="font-medium">{REGION_META[c.region]?.name ?? c.region}</span>
                  <span className="text-ink-dim">
                    {' '}
                    from {STATUS_PHRASE[c.from]} to {STATUS_PHRASE[c.to]}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="prose-body mt-1.5 text-[13.5px] text-ink-dim">
            The borders stay put this time. This one is about how Romans lived, not where their frontiers ran.
          </p>
        )}
      </section>

      <div className="prose-body mt-6 text-[16.5px] leading-[1.68] text-ink">
        {!prose && (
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

      {!brief && connects.length > 0 && (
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
