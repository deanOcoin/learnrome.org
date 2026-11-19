// a power beyond the corpus, picked on the globe: who they were, when, and whether anyone
// around the Mediterranean had heard of them yet

import { useWorld } from '../lib/worldContext';
import { formatYear } from '../types';
import { ArrowGlyph, SpanBar } from './ui';

interface Props {
  id: string;
  year: number;
  onClose: () => void;
}

export default function PolityPanel({ id, year, onClose }: Props) {
  const world = useWorld();
  const p = world?.data.polities.find((x) => x.id === id);
  if (!p) {
    return (
      <div>
        <BackButton onClose={onClose} />
        <p className="prose-body text-ink-dim">Loading…</p>
      </div>
    );
  }
  const from = p.phases[0].from;
  const to = p.phases[p.phases.length - 1].to;
  const now = p.phases.find((ph) => year >= ph.from && year <= ph.to);
  const known = p.knownFrom != null && p.knownFrom <= year;
  // a polity can go by a different name in an early or late phase (a kingdom before it was
  // an empire). the heading is what it was in the year on screen
  const title = now?.name ?? p.name;

  return (
    <div aria-label={title}>
      <BackButton onClose={onClose} />
      <div className="tnum text-[12px] tracking-wide text-ink-dim">
        {formatYear(from)} to {formatYear(to)}
      </div>
      <h1 data-reader-title="" className="mt-1 text-[28px] leading-[1.1] text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 560, letterSpacing: '-0.01em' }}>
        {title}
      </h1>
      {title !== p.name && <p className="mt-1.5 text-[13px] text-ink-dim">Usually remembered as {p.name}.</p>}
      {p.aka && <p className="mt-1.5 text-[13px] italic text-ink-dim">Greek and Roman writers knew them as {p.aka}.</p>}
      <div className="mt-4">
        <SpanBar from={Math.max(-1000, from)} to={Math.min(1453, to)} tone="patina" />
      </div>
      <p className="prose-body mt-5 text-[16px] leading-[1.6] text-ink">{p.summary}</p>
      {now?.note && (
        <p className="prose-body mt-3 text-[14px] text-ink-dim">
          In {formatYear(year)}: {now.note}
        </p>
      )}
      <div className="mt-5 rounded-xl border border-line bg-panel-2/60 px-4 py-3 text-[13.5px] leading-snug">
        {known ? (
          <span className="text-ink">
            Known around the Mediterranean from about {formatYear(p.knownFrom!)}.
          </span>
        ) : p.knownFrom != null ? (
          <span className="text-ink">
            In {formatYear(year)} nobody in the Mediterranean world had heard of them. Word arrives around {formatYear(p.knownFrom)}.
          </span>
        ) : (
          <span className="text-ink">
            As far as we know, no Greek or Roman ever heard of them. They were living their own history, out of sight of this one.
          </span>
        )}
      </div>
      {p.phases.length > 1 && (
        <>
          <div className="mt-6 text-[10px] uppercase tracking-[0.14em] text-ink-dim">How its shape changed</div>
          <ol className="mt-2 space-y-2">
            {p.phases.map((ph, i) => (
              <li key={i} className={`rounded-lg border px-3 py-2 ${now === ph ? 'border-patina/60 bg-panel-2' : 'border-line/70'}`}>
                <div className="tnum text-[11px] text-ink-dim">
                  {formatYear(ph.from)} to {formatYear(ph.to)}
                  {ph.name && ph.name !== p.name ? `, as ${ph.name}` : ''}
                </div>
                {ph.note && <div className="text-[13px] text-ink">{ph.note}</div>}
              </li>
            ))}
          </ol>
        </>
      )}
      <div className="mt-6 border-t border-line pt-3">
        <div className="text-[10px] uppercase tracking-[0.14em] text-ink-dim">Where this comes from</div>
        <ul className="mt-1.5 space-y-1 text-[12px] text-ink-dim">
          {p.sources.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// the same way back as a region's history gives
function BackButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        // the panel is about to be replaced by the event: keep focus in the reading
        (e.currentTarget.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });
        onClose();
      }}
      className="tap mb-4 inline-flex items-center gap-1.5 text-[12px] text-accent/85 transition-colors hover:text-accent"
    >
      <ArrowGlyph dir="left" size={11} />
      Back to the event
    </button>
  );
}
