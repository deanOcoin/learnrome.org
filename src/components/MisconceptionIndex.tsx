// every misconception in one sheet, each linking to its event. claim and
// correction are separated by texture and luminance, never by hue alone.

import { useEffect, useMemo, useRef, useState } from 'react';
import { EVENTS } from '../data/events';
import { loadAllProse } from '../lib/prose';
import type { Prose } from '../data/events/full';
import { ERAS, formatYear } from '../types';
import { useApp } from '../lib/useAppState';
import { useExit } from '../lib/useExit';
import { Veil, SheetHeader, ArrowGlyph } from './ui';
import Inline from './Inline';

interface Props {
  onJump: (eventId: string) => void;
  onClose: () => void;
}

export default function MisconceptionIndex({ onJump, onClose }: Props) {
  const app = useApp();
  const exit = useExit(onClose);
  const [query, setQuery] = useState('');
  const bodyRef = useRef<HTMLDivElement>(null);
  // the one screen that needs every era's prose. one era that fails used to leave the skeleton
  // up for good; now it says so, offers a retry, and tries again by itself (after 1, 2, 4 ...
  // seconds, then every 30, and when the connection comes back), as the reader does
  const [prose, setProse] = useState<Record<string, Prose> | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    let timer = 0;
    loadAllProse().then(
      (p) => {
        if (!live) return;
        setFailed(false);
        setProse(p);
      },
      () => {
        if (!live) return;
        setFailed(true);
        // a flaky line never fires 'online': keep trying, further apart, while the note shows
        timer = window.setTimeout(() => setAttempt((a) => a + 1), Math.min(1000 * 2 ** attempt, 30000));
      }
    );
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [attempt]);
  useEffect(() => {
    if (!failed) return;
    const again = () => setAttempt((a) => a + 1);
    window.addEventListener('online', again);
    return () => window.removeEventListener('online', again);
  }, [failed]);

  // numbered from the unfiltered corpus so an entry keeps its number under any filter
  const all = useMemo(() => {
    if (!prose) return [];
    let n = 0;
    return ERAS.map((era) => ({
      era,
      items: EVENTS.filter((e) => e.era === era.id && prose[e.id]?.misconception).map((e) => ({
        e,
        m: prose[e.id].misconception!,
        n: ++n,
      })),
    })).filter((g) => g.items.length > 0);
  }, [prose]);

  const total = all.reduce((s, g) => s + g.items.length, 0);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all
      .map((g) => ({
        ...g,
        items: g.items.filter(
          ({ e, m }) =>
            m.claim.toLowerCase().includes(q) ||
            m.correction.toLowerCase().includes(q) ||
            e.title.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [all, query]);

  const shown = groups.reduce((s, g) => s + g.items.length, 0);

  function scrollToEra(eraId: string) {
    const el = bodyRef.current?.querySelector(`#errata-${eraId}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    // 'Common mistakes' wherever it's offered; the sheet keeps its friendlier title
    <Veil exit={exit} label="Common mistakes" initialFocus="heading">
      <div
        className="glass-strong plate-in my-0 flex h-full max-h-none w-full max-w-5xl flex-col rounded-none sm:my-auto sm:h-auto sm:max-h-[94dvh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 px-5 pt-5 sm:px-7 sm:pt-6">
          <SheetHeader
            eyebrow="Common mistakes"
            title="What you probably had wrong"
            subtitle={
              <>
                {prose ? `${total} things` : 'Things'} almost everyone gets wrong about Rome, from every era of the story. None of them are silly
                mistakes, and most of us were taught them. It turns out that fixing something you already believe sticks
                far better than learning a new fact from scratch.
              </>
            }
            onClose={exit.close}
            right={
              // Escape in the field closes the sheet too: the sheet takes it before the field does (useExit)
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Look for…"
                aria-label="Filter corrections"
                className="dlg-field h-8 w-28 rounded-lg px-2.5 text-[12px] text-ink placeholder:text-ink-dim/70 sm:w-40"
              />
            }
          />
        </div>

        <div ref={bodyRef} className="scroll-slim flex min-h-0 flex-1 gap-6 overflow-y-auto px-5 pb-6 pt-4 sm:px-7">
          {/* sticky era rail with count bars */}
          <nav className="sticky top-0 hidden w-40 shrink-0 self-start lg:block" aria-label="Jump to era">
            {/* held to the 15px line the 10px label had */}
            <div className="eyebrow leading-[15px]">By era</div>
            <ul className="mt-2.5 space-y-1">
              {all.map(({ era, items }) => {
                const active = groups.some((g) => g.era.id === era.id);
                return (
                  <li key={era.id}>
                    <button
                      type="button"
                      onClick={() => scrollToEra(era.id)}
                      disabled={!active}
                      className={`dlg-row group flex w-full items-baseline gap-2 rounded-md px-1.5 py-1 text-left text-[12px] transition-colors ${
                        // the one disabled look (.btn-*): the whole row at .35, its count included
                        active ? 'text-ink-dim hover:text-ink' : 'cursor-default text-ink-dim opacity-35'
                      }`}
                    >
                      <span className="tnum w-5 shrink-0 text-[11px] font-medium text-accent/80">{items.length}</span>
                      <span className="min-w-0 flex-1 truncate">{era.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="rule-ticks mt-3" />
            <p className="tnum mt-2 px-1.5 text-[10.5px] text-ink-dim/70">
              {!prose ? '' : query ? `${shown} of ${total} shown` : `${total} total`}
            </p>
          </nav>

          <div className="min-w-0 flex-1">
            {!prose && failed && (
              <div role="alert" className="surface prose-body rounded-[14px] px-4 py-3 text-[14px] text-ink-dim">
                Some of the corrections didn't arrive. They will try again when the connection is back, or{' '}
                <button type="button" onClick={() => setAttempt((a) => a + 1)} className="text-accent underline-offset-2 hover:underline">
                  try now
                </button>
                .
              </div>
            )}
            {!prose && !failed && (
              <div role="status" aria-label="Loading the corrections" className="space-y-2 py-2">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="surface rounded-xl px-4 py-3.5">
                    <div className="dlg-skeleton-bar h-[0.8em] w-1/2 rounded-full" />
                    <div className="dlg-skeleton-bar mt-3 h-[0.8em] w-full rounded-full opacity-70" />
                    <div className="dlg-skeleton-bar mt-1.5 h-[0.8em] w-4/5 rounded-full opacity-70" />
                  </div>
                ))}
              </div>
            )}
            {prose && groups.length === 0 && (
              <p className="prose-body py-10 text-center text-[13.5px] text-ink-dim">
                Nothing matches “{query}”.
              </p>
            )}

            {groups.map(({ era, items }) => (
              <section key={era.id} id={`errata-${era.id}`} className="scroll-mt-2 pt-1 first:pt-0">
                {/* the list fades out under the heading rather than meeting an edge (.dlg-sticky) */}
                <div className="dlg-sticky sticky top-0 z-10 -mx-1 flex items-baseline gap-3 px-1 py-2">
                  {/* held to the 16.5px line the 11px heading had */}
                  <h2 className="eyebrow text-gold leading-[16.5px]">{era.name}</h2>
                  <span className="tnum text-[10.5px] text-ink-dim/70">
                    {formatYear(era.start)} – {formatYear(era.end)}
                  </span>
                  <span className="dlg-fade-line h-px flex-1" />
                  <span className="tnum text-[10.5px] text-ink-dim/70">{items.length}</span>
                </div>

                <div className="mb-5 mt-2 space-y-2">
                  {items.map(({ e, m, n }) => (
                    // going to the event closes the sheet at once; it stays up while it leaves, so the
                    // camera is already on its way
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => exit.leaveWith(() => onJump(e.id), () => app.setShowMisconceptions(true))}
                      className="plate plate-hover plate-patina dlg-card dlg-card-patina group block w-full rounded-xl px-4 py-3.5 text-left"
                    >
                      <div className="flex gap-3.5">
                        <span className="tnum shrink-0 pt-0.5 text-[11px] tabular-nums text-ink-dim/50">
                          {String(n).padStart(2, '0')}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex gap-2.5">
                            <span className="claim-rule mt-1 w-[3px] shrink-0 rounded-full" aria-hidden="true" />
                            <div className="min-w-0">
                              <div className="eyebrow leading-[14.25px] text-ink-dim/70!">Claimed</div>
                              {/* upright: Inter has no italic, and the hatched rule and the dimmer ink set
                                  the claim apart already */}
                              <p className="prose-body mt-0.5 max-w-[68ch] text-[13.5px] text-ink-dim">
                                <Inline text={m.claim} />
                              </p>
                            </div>
                          </div>
                          <div className="mt-2.5 flex gap-2.5">
                            <span className="dlg-patina-bar mt-1 w-[3px] shrink-0 rounded-full" aria-hidden="true" />
                            <div className="min-w-0">
                              <div className="eyebrow leading-[14.25px] text-patina!">Actually</div>
                              <p className="prose-body mt-0.5 max-w-[68ch] text-[13.5px] text-ink">
                                <Inline text={m.correction} />
                              </p>
                            </div>
                          </div>
                          <div className="tnum mt-2.5 flex items-center gap-2 text-[11px] text-ink-dim/70 transition-colors group-hover:text-accent">
                            <span>{formatYear(e.year)}</span>
                            <span className="opacity-40">·</span>
                            <span className="truncate">{e.title}</span>
                            <span className="flex opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                              <ArrowGlyph dir="right" size={10} />
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </Veil>
  );
}
