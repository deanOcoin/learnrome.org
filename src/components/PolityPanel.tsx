// a power beyond the corpus, picked on the globe: who they were, when, and whether anyone
// around the Mediterranean had heard of them yet

import { useId } from 'react';
import { useWorld } from '../lib/worldContext';
import { useApp } from '../lib/useAppState';
import { seedSearch } from '../lib/searchSeed';
import { seedFor } from '../lib/storyName';
import { READING_NAMES } from '../data/readingNames';
import { useWorldNotes } from '../lib/worldNotes';
import { formatYear } from '../types';
import { SpanBar } from './ui';
import { useRulerIndex } from '../lib/rulers';
import { WatchStory } from './EventPanel';

interface Props {
  id: string;
  year: number;
}

// the world's names are written to sit inside a sentence ("the Seleucid Empire", "the
// Proto-Villanovan communities"): standing alone as the page's heading, the first letter is a
// capital. here, not in the data, which every sentence still reads from
const asHeading = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// the way back is the reader's own row above this (WayBack): one place for it, whatever is open
export default function PolityPanel({ id, year }: Props) {
  const world = useWorld();
  const app = useApp();
  // each section is named by its own heading
  const hid = useId();
  // the words (the summary, the notes, the sources) are a file of their own, asked for here if
  // nothing has yet; the name, the dates and the shape of its life are already in hand
  const notes = useWorldNotes(world);
  // Macedon, Epirus and the Ptolemies lead to their rulers' stories (Alexander, Pyrrhus,
  // Cleopatra), once the rulers' index is in
  const watch = useRulerIndex()?.forPolity(id, year) ?? null;
  const p = world?.data.polities.find((x) => x.id === id);
  if (!p) {
    return (
      <div>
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
  // "the Seleucid Empire" is searched as "Seleucid": "empire" alone lists every empire in the story
  const seed = seedFor(title);

  return (
    <div aria-label={title}>
      <div className="tnum text-[12px] font-medium tracking-[0.01em] text-ink-dim">
        Beyond Rome · {formatYear(from)} to {formatYear(to)}
      </div>
      <h1 data-reader-title="" className="mt-1 text-[28px] leading-[1.1] text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 650, letterSpacing: '-0.025em' }}>
        {asHeading(title)}
      </h1>
      {title !== p.name && <p className="mt-1.5 text-[13px] text-ink-dim">Usually remembered as {p.name}.</p>}
      {p.aka && <p className="mt-1.5 text-[13px] text-ink-dim">Greek and Roman writers knew them as {p.aka}.</p>}
      <div className="mt-4">
        <SpanBar from={Math.max(-1000, from)} to={Math.min(1453, to)} tone="patina" />
      </div>
      {p.summary ? (
        <p className="prose-body mt-5 text-[16px] leading-[1.7] text-ink">{p.summary}</p>
      ) : notes === 'failed' ? (
        <p role="alert" className="prose-body mt-5 text-[14px] text-ink-dim">
          The description didn&rsquo;t arrive. It will try again the next time you open one.
        </p>
      ) : (
        // on its way: bars that breathe, about the height the paragraph will take
        <div aria-label="Loading the description" role="status" className="mt-5 space-y-3">
          {[96, 100, 92, 98, 60].map((w, i) => (
            <div key={i} className="skeleton-bar h-[0.9em] rounded-full" style={{ width: `${w}%` }} />
          ))}
        </div>
      )}
      {now?.note && (
        <p className="prose-body mt-3 text-[14px] text-ink-dim">
          In {formatYear(year)}: {now.note}
        </p>
      )}
      <div className="surface mt-5 rounded-[14px] border px-4 py-3 text-[13.5px] leading-snug">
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
      {/* where the story itself mentions them: search, opened with the distinctive part of their
          name typed, offered only when the reading holds that (READING_NAMES). what it finds is a
          look from the entry the reader was on, so the way back goes there */}
      {READING_NAMES.includes(seed) && (
        <button
          type="button"
          className="polity-find mt-1.5"
          onClick={(e) => {
            // a press in Safari leaves focus where it was; search hands focus back to this button
            e.currentTarget.focus({ preventScroll: true });
            seedSearch(seed);
            app.setShowPalette(true);
          }}
        >
          Find {title} in the story
          <span aria-hidden="true">→</span>
        </button>
      )}
      {watch && <WatchStory offer={watch} onPlay={() => app.playStory(watch.id)} className="mt-1.5" />}
      {p.phases.length > 1 && (
        <section aria-labelledby={`${hid}s`}>
          <h2 id={`${hid}s`} className="eyebrow mt-6">How its shape changed</h2>
          <ol className="mt-2 space-y-2">
            {p.phases.map((ph, i) => (
              <li key={i} className={`rounded-xl border px-3 py-2 ${now === ph ? 'surface-patina phase-now' : 'surface'}`}>
                <div className={`tnum text-[11px] font-medium ${now === ph ? 'text-patina' : 'text-ink-dim'}`}>
                  {formatYear(ph.from)} to {formatYear(ph.to)}
                  {ph.name && ph.name !== p.name ? `, as ${ph.name}` : ''}
                </div>
                {ph.note && <div className="text-[13px] text-ink">{ph.note}</div>}
              </li>
            ))}
          </ol>
        </section>
      )}
      {p.sources && p.sources.length > 0 && (
        <section className="fade-rule mt-6 pt-3" aria-labelledby={`${hid}w`}>
          <h2 id={`${hid}w`} className="eyebrow">Where this comes from</h2>
          <ul className="mt-1.5 space-y-1 text-[12px] text-ink-dim">
            {p.sources.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
