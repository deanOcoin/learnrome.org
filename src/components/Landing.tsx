// first-visit overlay offering the guided paths, reachable afterwards via "Tours"

import { useMemo } from 'react';
import { TOURS } from '../data/tours';
import { EVENTS, eventIndexById } from '../data/events';
import { formatYear } from '../types';
import { Veil, SheetHeader, SpanBar, roman, AuthorLink } from './ui';

interface Props {
  firstVisit: boolean;
  onStartTour: (tourId: string) => void;
  onSurprise: () => void;
  onGlance: () => void;
  onMisconceptions: () => void;
  onClose: () => void;
}

export default function Landing({
  firstVisit,
  onStartTour,
  onSurprise,
  onGlance,
  onMisconceptions,
  onClose,
}: Props) {
  const paths = useMemo(
    () =>
      TOURS.map((t) => {
        const years = t.eventIds
          .map(eventIndexById)
          .filter((i) => i >= 0)
          .map((i) => EVENTS[i])
          .flatMap((e) => [e.year, e.yearEnd ?? e.year]);
        return {
          ...t,
          stops: t.eventIds.filter((id) => eventIndexById(id) >= 0).length,
          from: Math.min(...years),
          to: Math.max(...years),
        };
      }),
    []
  );

  return (
    <Veil onClose={onClose} label="Guided tours">
      {/* on a short screen (a small phone, a landscape laptop, 200% zoom) the introduction and
          the buttons left the paths a strip of about 64px. there the introduction and the paths
          scroll together, and the buttons below stay put, so the way out is always in view. the
          card also stops short of the veil's padding, or the veil scrolled a few px of its own */}
      <div
        className="glass-strong plate-in my-0 flex h-full max-h-none w-full max-w-3xl flex-col rounded-none sm:my-auto sm:h-auto sm:max-h-[min(94dvh,calc(100dvh-40px))] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="welcome-scroll scroll-slim flex min-h-0 flex-1 flex-col [@media(max-height:720px)]:overflow-y-auto">
        <div className="shrink-0 px-5 pt-5 sm:px-7 sm:pt-6">
          <SheetHeader
            eyebrow={firstVisit ? 'Welcome' : 'Guided paths'}
            title="Where would you like to start?"
            subtitle={
              firstVisit ? (
                <>
                  This is Roman history told on a globe that changes as you move through time, from the first villages above
                  the Tiber to the end of the western empire, with the rest of the world turning alongside it.
                  {/* on a short screen the paths need the room more than the rest of the introduction */}
                  <span className="[@media(max-height:720px)]:hidden">
                    {' '}
                    Pick a path and I’ll take you through it, or just start exploring. You can step off a path whenever you like.
                  </span>
                </>
              ) : (
                'Seven paths through the story. Each one runs in the ordinary view, so you can wander off and come back.'
              )
            }
            // a landscape phone shows the title and the paths, and scrolls for nothing else
            subtitleClassName="[@media(max-height:480px)]:hidden"
            onClose={onClose}
          />
        </div>

        <div className="welcome-paths scroll-slim fade-b min-h-0 flex-1 overflow-y-auto px-5 pb-1 pt-4 sm:px-7 [@media(max-height:720px)]:flex-none [@media(max-height:720px)]:overflow-visible [@media(max-height:720px)]:pb-7 [@media(max-height:480px)]:pb-3">
          <div className="grid gap-2.5 sm:grid-cols-2">
          {paths.map((t, i) => (
            <button
              key={t.id}
              onClick={() => onStartTour(t.id)}
              className="plate plate-hover group rounded-xl border border-line bg-panel-2/60 px-4 py-3.5 text-left transition-colors hover:border-accent/45 hover:bg-panel-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="tnum text-[10.5px] tracking-[0.18em] text-accent/70">{roman(i)}</span>
                <span className="tnum text-[10.5px] text-ink-dim">
                  {t.stops} stops, about {t.minutes} minutes
                </span>
              </div>
              <div
                className="mt-1.5 text-[15.5px] leading-snug text-ink transition-colors group-hover:text-accent"
                style={{ fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '-0.008em' }}
              >
                {t.title}
              </div>
              <p className="prose-body mt-1 text-[12.5px] leading-snug text-ink-dim">{t.pitch}</p>
              <div className="mt-3">
                {/* on the timeline's own scale, so the slice is visible before choosing */}
                <SpanBar from={t.from} to={t.to} />
                <div className="tnum mt-1 flex justify-between text-[10px] text-ink-dim/80">
                  <span>{formatYear(t.from)}</span>
                  <span>{formatYear(t.to)}</span>
                </div>
              </div>
            </button>
            ))}
          </div>
        </div>
        </div>

        <div className="shrink-0 px-5 pb-5 sm:px-7 sm:pb-6">
          <div className="rule-ticks" />
          <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[12.5px]">
            <button
              onClick={onClose}
              className="rounded-md border border-accent/45 bg-accent/12 px-3.5 py-1.5 font-medium text-accent transition-colors hover:border-accent/80 hover:bg-accent/20"
            >
              Just let me explore
            </button>
            <button
              onClick={onGlance}
              className="rounded-md border border-line bg-panel-2 px-3 py-1.5 text-ink-dim transition-colors hover:border-line-bright hover:text-ink"
            >
              Rome at a glance
            </button>
            <button
              onClick={onMisconceptions}
              className="hidden rounded-md border border-line bg-panel-2 px-3 py-1.5 text-ink-dim transition-colors hover:border-line-bright hover:text-ink sm:block"
            >
              What you probably had wrong
            </button>
            <button
              onClick={onSurprise}
              className="ml-auto rounded-md border border-line px-3 py-1.5 text-ink-dim transition-colors hover:border-line-bright hover:text-ink"
            >
              Surprise me →
            </button>
          </div>

          {/* same footnote scale as the About sheet's credits */}
          <p className="mt-3.5 text-[11px] leading-relaxed text-ink-dim">
            Maintained by <AuthorLink />
          </p>
        </div>
      </div>
    </Veil>
  );
}
