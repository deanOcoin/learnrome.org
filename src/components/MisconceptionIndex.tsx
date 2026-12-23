// every misconception in one sheet, each linking to its event. claim and
// correction are separated by texture and luminance, never by hue alone.

import { useEffect, useMemo, useRef, useState } from 'react';
import { EVENTS } from '../data/events';
import { loadAllProse } from '../lib/prose';
import type { Prose } from '../data/events/full';
import { ERAS, formatSpan, formatYear } from '../types';
import { useApp } from '../lib/useAppState';
import { motionOK } from '../lib/motion';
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

  const all = useMemo(() => {
    if (!prose) return [];
    return ERAS.map((era) => ({
      era,
      items: EVENTS.filter((e) => e.era === era.id && prose[e.id]?.misconception).map((e) => ({
        e,
        m: prose[e.id].misconception!,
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
    el?.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto', block: 'start' });
  }

  return (
    // 'Common mistakes' wherever it's offered; the sheet keeps its friendlier title
    <Veil exit={exit} label="Common mistakes" initialFocus="heading">
      <div
        className="dlg-sheet glass-strong plate-in max-w-5xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dlg-head">
          <SheetHeader
            title="Common mistakes"
            subtitle={
              <>
                {prose ? `${total} things` : 'Things'} almost everyone gets wrong about Rome, from every era of the story. None of them are silly:
                most of us were taught them.
              </>
            }
            subtitleClassName="short-480:hidden"
            onClose={exit.close}
            right={
              // Escape in the field closes the sheet too: the sheet takes it before the field does (useExit)
              <input
                value={query}
                maxLength={200}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Look for…"
                aria-label="Filter corrections"
                className="dlg-field hidden h-8 w-44 rounded-[6px] px-2.5 text-[13px] text-ink placeholder:text-ink-dim pointer-coarse:h-11 sm:block"
              />
            }
          />
          {/* a phone's: a line of its own under the heading, wide enough for a phrase. beside the
              title it broke the title in two. 16px: a phone zooms into a field set any smaller */}
          <input
            value={query}
            maxLength={200}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Look for…"
            aria-label="Filter corrections"
            className="dlg-field mt-3 h-11 w-full rounded-[6px] px-3 text-[16px] text-ink placeholder:text-ink-dim sm:hidden"
          />
        </div>

        <div ref={bodyRef} className="dlg-body scroll-slim flex gap-8 pt-3">
          {/* the eras, each with how many it has */}
          <nav className="sticky top-0 hidden w-44 shrink-0 self-start pt-2 lg:block" aria-label="Jump to era">
            <div className="eyebrow leading-5">By era</div>
            <ul className="-mx-1.5 mt-2 space-y-1">
              {all.map(({ era, items }) => {
                const active = groups.some((g) => g.era.id === era.id);
                return (
                  <li key={era.id}>
                    <button
                      type="button"
                      onClick={() => scrollToEra(era.id)}
                      disabled={!active}
                      className={`dlg-row group flex w-full items-baseline gap-2 rounded-md px-1.5 py-1 text-left text-[13px] transition-colors ${
                        // the one disabled look (.btn-*): the whole row at .35, its count included
                        active ? 'text-ink-dim hover:text-ink' : 'cursor-default text-ink-dim opacity-35'
                      }`}
                    >
                      <span className="min-w-0 flex-1 truncate">{era.name}</span>
                      <span className="tnum shrink-0 text-right">{items.length}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="rule-ticks mt-3" />
            <p className="tnum mt-2 text-[12px] text-ink-dim">
              {!prose ? '' : query ? `${shown} of ${total} shown` : `${total} total`}
            </p>
          </nav>

          <div className="min-w-0 flex-1">
            {!prose && failed && (
              <div role="alert" className="surface prose-body rounded-[14px] px-4 py-3 text-[14px] text-ink-dim">
                Some of the corrections didn't arrive. They will try again when the connection is back, or{' '}
                <button type="button" onClick={() => setAttempt((a) => a + 1)} className="text-ink underline-offset-2 hover:underline">
                  try now
                </button>
                .
              </div>
            )}
            {!prose && !failed && (
              <div role="status" aria-label="Loading the corrections" className="space-y-2 py-2">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="py-4">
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
              <section key={era.id} id={`errata-${era.id}`} className="pb-4">
                {/* the list fades out under the heading rather than meeting an edge (.dlg-sticky) */}
                <div className="dlg-sticky sticky top-0 z-10 -mx-3 flex items-baseline gap-2.5 px-3 py-2">
                  <h2 className="text-[15px] font-semibold leading-5 text-ink">{era.name}</h2>
                  <span className="tnum text-[12px] text-ink-dim">{formatSpan(era.start, era.end)}</span>
                </div>

                {/* rows between hairlines, as the paths are: they were boxes, a third of each empty */}
                <ul className="path-list">
                  {items.map(({ e, m }) => (
                    <li key={e.id}>
                      {/* going to the event closes the sheet at once; it stays up while it leaves, so
                          the camera is already on its way */}
                      <button
                        type="button"
                        onClick={() => exit.leaveWith(() => onJump(e.id), () => app.setShowMisconceptions(true))}
                        className="path-row group block w-full py-4 text-left"
                      >
                        <span className="flex gap-3">
                          <span className="claim-rule mt-1 w-[3px] shrink-0 rounded-full" aria-hidden="true" />
                          <span className="min-w-0">
                            <span className="eyebrow block text-ink-dim!">Claimed</span>
                            {/* upright: Inter has no italic, and the hatched rule and the dimmer ink set
                                the claim apart already */}
                            <span className="prose-body mt-0.5 block max-w-[68ch] text-[14px] text-ink-dim">
                              <Inline text={m.claim} />
                            </span>
                          </span>
                        </span>
                        <span className="mt-3 flex gap-3">
                          <span className="dlg-patina-bar mt-1 w-[3px] shrink-0 rounded-full" aria-hidden="true" />
                          <span className="min-w-0">
                            <span className="eyebrow block text-patina!">Actually</span>
                            <span className="prose-body mt-0.5 block max-w-[68ch] text-[14px] text-ink">
                              <Inline text={m.correction} />
                            </span>
                          </span>
                        </span>
                        <span className="tnum mt-3 flex items-center gap-2 pl-[15px] text-[12px] text-ink-dim transition-colors group-hover:text-ink">
                          <span className="shrink-0">{formatYear(e.year)}</span>
                          <span className="truncate">{e.title}</span>
                          <span className="flex opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                            <ArrowGlyph dir="right" size={10} />
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </Veil>
  );
}
