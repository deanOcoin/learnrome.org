import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import Inline from '../../components/Inline';
import { ArrowGlyph, CloseButton, SpanBar } from '../../components/ui';
import { EVENTS, eventIndexById } from '../../data/events';
import { DUR, EASE_GLIDE, play } from '../../lib/motion';
import { preloadStory } from '../../lib/rulers';
import { rulerAddress, useShare } from '../../lib/share';
import { useStoryPlaces } from '../../lib/watchLog';
import { formatYear } from '../../types';
import { ENDINGS, neighbours, type SortKey } from '../order';
import { hasStory, loadStoryWords } from '../stories';
import type { QA, Ruler } from '../types';
import Coin from './Coin';
import { PinGlyph, PlayGlyph, ShareGlyph } from './glyphs';
import { LOOKS, datesLine, figureFor, formatArea, pronoun, reignRange, roleAndRealm, sayBy, sentence, storyLength, tidy, whenWords } from './model';

/**
 * a featured ruler's page: who they were, how they came and went, what their reign is measured
 * by and how far to trust it, the story to play, and the questions it leaves. beside the list on
 * a wide sheet; on a phone in place of it, with the way back at its head
 */

export interface PageProps {
  r: Ruler;
  /** the page stands in place of the list (a phone), so it carries the way back */
  single: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  /** the sheet's own close, carried in the page's bar when the page stands alone */
  onClose: () => void;
  onRuler: (id: string) => void;
  onPlay: (id: string) => void;
  onEvent: (eventId: string) => void;
  /** the question open in place, and the way to change it (Escape puts it away) */
  qaOpen: number | null;
  onQa: (i: number | null) => void;
  /** which way the reader moved, for the page's turn: 1 on, -1 back, 0 none */
  turn: number;
  /** what the list is sorted by: that measure leads the page's figures */
  sortKey: SortKey;
}

type Questions = { id: string; state: 'loading' | 'ready' | 'none' | 'failed'; qa: readonly QA[] };

/** the questions come with the story's own chunk: fetched as the page opens, shown before it plays */
function useQuestions(id: string): Questions {
  const [q, setQ] = useState<Questions>(() => ({ id, state: hasStory(id) ? 'loading' : 'none', qa: [] }));
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!hasStory(id)) {
      setQ({ id, state: 'none', qa: [] });
      return;
    }
    let live = true;
    setQ((was) => (was.id === id && was.state === 'ready' ? was : { id, state: 'loading', qa: [] }));
    // the questions are words: the page fetches no drawings and hangs on none
    loadStoryWords(id).then(
      (s) => live && setQ({ id, state: s ? 'ready' : 'none', qa: s?.qa ?? [] }),
      () => live && setQ({ id, state: 'failed', qa: [] }),
    );
    return () => {
      live = false;
    };
  }, [id, attempt]);
  // a flaky line: try again when the connection comes back
  useEffect(() => {
    if (q.state !== 'failed') return;
    const again = () => setAttempt((a) => a + 1);
    window.addEventListener('online', again);
    return () => window.removeEventListener('online', again);
  }, [q.state]);
  return q.id === id ? q : { id, state: hasStory(id) ? 'loading' : 'none', qa: [] };
}

function eventOf(id: string) {
  const i = eventIndexById(id);
  return i < 0 ? null : EVENTS[i];
}

export default function RulerPage({ r, single, headingRef, onBack, onClose, onRuler, onPlay, onEvent, qaOpen, onQa, turn, sortKey }: PageProps) {
  const q = useQuestions(r.id);
  const ready = hasStory(r.id);
  const near = neighbours(r.id);
  const first = r.events.map(eventOf).find(Boolean) ?? null;
  const he = pronoun(r);
  const his = he === 'she' ? 'her' : 'his';
  const ending = ENDINGS.find((e) => e.how === r.ended.how)?.label ?? '';
  const minutes = r.story ? storyLength(r.story.minutes) : null;
  // where the story was left part way, in whole seconds, or null: the press carries on from there
  // (the player does), so the button says so, as the reading's card does
  const left = useStoryPlaces().get(r.id) ?? null;

  // on a phone the bar takes the name once the page's own has scrolled up under it
  const [titled, setTitled] = useState(false);
  useEffect(() => {
    const h = headingRef.current;
    if (!single || !h || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setTitled(!e.isIntersecting && e.boundingClientRect.top < 80), { rootMargin: '-60px 0px 0px 0px' });
    io.observe(h);
    return () => io.disconnect();
  }, [single, headingRef, r.id]);

  // the page turns as the reader moves through the rulers: on from the right, back from the left
  const bodyRef = useRef<HTMLDivElement>(null);
  // the page the sheet opened on arrives with the sheet, and doesn't turn as well
  const turned = useRef(false);
  useLayoutEffect(() => {
    if (!turned.current) {
      turned.current = true;
      return;
    }
    const dx = turn > 0 ? 10 : turn < 0 ? -10 : 0;
    play(bodyRef.current, [{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: 'none' }], DUR.turn, EASE_GLIDE);
  }, [r.id, turn]);

  return (
    <article className="rl-page" aria-labelledby={`rl-page-${r.id}`} data-side={r.era === 'greeks' ? 'greek' : 'rome'} data-metal={r.coin.metal ?? 'gold'}>
      {single && (
        <div className="rl-page-back">
          <button type="button" onClick={onBack} className="btn-ghost tap -ml-2 inline-flex h-9 items-center gap-1.5 rounded-full pl-2 pr-3 text-[13.5px] font-medium text-ink-dim">
            <ArrowGlyph dir="left" size={12} />
            Rulers
          </button>
          <span className="rl-page-bar-name" data-on={titled ? '' : undefined} aria-hidden="true">
            {r.name}
          </span>
          <CloseButton onClose={onClose} />
        </div>
      )}
      <div ref={bodyRef} className="rl-page-body">
        <header className="rl-hero">
          <div className="rl-hero-coin">
            <Coin coin={r.coin} px={112} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id={`rl-page-${r.id}`} ref={headingRef} tabIndex={-1} data-autofocus={single ? '' : undefined} className="rl-page-name sheet-title">
              {r.name}
            </h2>
            {r.full && r.full !== r.name && <p className="rl-page-full">{r.full}</p>}
            <p className="rl-page-role">{roleAndRealm(r)}</p>
            {/* the dates on a line of their own, so a long name's column never breaks inside them */}
            <p className="rl-page-span tnum">
              {datesLine(r)}
              {r.legend && (
                <span className="rc-evidence ml-2 rounded-full px-1.5 align-[1px] text-[11px]" data-evidence="soft">
                  Legend
                </span>
              )}
            </p>
          </div>
        </header>

        {/* the reign on the timeline's own scale, the whole story from end to end */}
        <div className="rl-page-when" aria-hidden="true">
          <SpanBar from={Math.max(-1000, r.from)} to={Math.min(1453, r.to)} />
          <div className="rl-page-ends tnum">
            <span>1000 BCE</span>
            <span>1453 CE</span>
          </div>
        </div>

        <p className="rl-page-line prose-body">{sentence(r.line)}</p>

        <div className="rl-actions">
          {ready ? (
            <button
              type="button"
              onClick={() => onPlay(r.id)}
              // the player, the story and its drawings come as the press is on its way (the page
              // itself fetches only the story's words, for its questions)
              onPointerEnter={() => preloadStory(r.id)}
              onPointerDown={() => preloadStory(r.id)}
              onFocus={() => preloadStory(r.id)}
              // the one cream button on the page: playing the story is what the page is for
              className="btn-primary rl-play inline-flex items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold"
            >
              <PlayGlyph size={11} />
              {left === null ? 'Play the story' : 'Carry on the story'}
              {left !== null ? (
                <span className="rl-play-len tnum">
                  from {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
                </span>
              ) : (
                minutes && <span className="rl-play-len tnum">{minutes}</span>
              )}
            </button>
          ) : (
            <span className="rl-play-wait text-[12.5px] text-ink-dim">
              <PlayGlyph size={10} /> The story is still being made.
            </span>
          )}
          {first && (
            <button type="button" onClick={() => onEvent(first.id)} className="btn-ghost rl-plain inline-flex items-center gap-2 rounded-[6px] px-2.5 text-[13px] text-ink-dim">
              <PinGlyph size={13} />
              Open on the globe
            </button>
          )}
          {/* keyed, so what a press said (Link copied) never carries on to the next ruler */}
          <RulerShare key={r.id} r={r} />
        </div>
        {r.story && ready && <p className="rl-look">The story is told {LOOKS[r.story.style]}.</p>}

        <Section title={`How ${he} came to power`}>
          <p className="prose-body rl-text">{r.came}</p>
          {r.with && r.with.length > 0 && (
            <p className="rl-with">
              Ruling with {his === 'her' ? 'her' : 'him'}: {r.with.join(', ')}
            </p>
          )}
        </Section>

        <Section title="How it ended" aside={<span className="rl-ending">{ending}</span>}>
          <p className="prose-body rl-text">{r.ended.line}</p>
        </Section>

        <Measures r={r} first={sortKey} />

        {q.state !== 'none' && !(q.state === 'ready' && q.qa.length === 0) && (
          <Section title={`Questions about ${r.name}`} id={`rl-qa-${r.id}`}>
            {q.state === 'loading' && (
              <div role="status" aria-label="Loading the questions" className="space-y-3 py-2">
                {[0.86, 0.7, 0.78].map((w, i) => (
                  <div key={i} className="dlg-skeleton-bar h-[0.75em] rounded-full" style={{ width: `${w * 100}%` }} />
                ))}
              </div>
            )}
            {q.state === 'failed' && <p className="rl-text text-[13px] text-ink-dim">The questions didn&rsquo;t arrive. They will try again when the connection is back.</p>}
            {q.state === 'ready' && <Questions qa={q.qa} open={qaOpen} onOpen={onQa} onEvent={onEvent} />}
          </Section>
        )}

        {(near?.prevFeatured || near?.nextFeatured) && (
          <nav className="rl-near" aria-label="Other rulers">
            {near?.prevFeatured ? <Near r={near.prevFeatured} dir="prev" onRuler={onRuler} /> : <span />}
            {near?.nextFeatured ? <Near r={near.nextFeatured} dir="next" onRuler={onRuler} /> : <span />}
          </nav>
        )}
      </div>
    </article>
  );
}

function Section({ title, aside, children, id }: { title: string; aside?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section className="rl-section" aria-labelledby={id}>
      <div className="rl-section-head">
        <h3 id={id} className="eyebrow">
          {title}
        </h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

/**
 * the measures, each with what it counts, where it comes from and what historians make of it.
 * an ancient death figure is set as a claim with the modern view under it, the way the
 * corrections set a claim and what is actually so
 */
function Measures({ r, first }: { r: Ruler; first: SortKey }) {
  const land = figureFor(r, 'land');
  const deaths = figureFor(r, 'deaths');
  const years = figureFor(r, 'years');
  const d = r.deaths;
  const he = pronoun(r);
  return (
    <section className="rl-section" aria-label="What the reign is measured by">
      <div className="rl-section-head">
        <h3 className="eyebrow">The reign in figures</h3>
        <span className="rl-estimate">estimates, with where they come from</span>
      </div>
      {/* the measure the list is sorted by comes first, lit, so a row pressed in a ranking opens on
          the evidence for its figure */}
      <div className="rl-measures" data-first={first}>
        {r.land && (
          <div className="rl-measure surface" data-key="land">
            <div className="rl-measure-head">
              <span className="eyebrow">Land won</span>
              {r.land.when && <span className="rl-when">{whenWords(r, r.land.when)}</span>}
            </div>
            <p className="rl-measure-fig tnum">{land ? (land.nought ? 'None' : land.text) : 'No fair figure'}</p>
            {r.land.lost ? <p className="rl-measure-sub tnum">Lost {formatArea(r.land.lost)}</p> : null}
            {r.land.regained ? <p className="rl-measure-sub tnum">Won back from other Romans: {formatArea(r.land.regained)}</p> : null}
            <p className="rl-measure-text prose-body">{tidy(r.land.note)}</p>
            <p className="rl-measure-basis">{tidy(r.land.basis)}</p>
          </div>
        )}
        {d && (
          <div className="rl-measure surface" data-key="deaths">
            <div className="rl-measure-head">
              <span className="eyebrow">Deaths in war</span>
              <span className="rl-when">{whenWords(r, d.when)}</span>
            </div>
            <p className="rl-measure-fig tnum">
              {deaths ? (deaths.nought ? 'None' : deaths.text) : 'No figure'}
              {deaths && !deaths.nought && deaths.by && (
                <span className="rl-measure-by">{sayBy(deaths.by)}</span>
              )}
            </p>
            {/* low and high are left to the words below: a high can be another writer's figure
                (Pyrrhus) or a wider count (Nero's adds the rebels' own victims), and one line here
                would have called both the same thing */}
            <div className="rl-claim">
              <span className="claim-rule rl-rule" aria-hidden="true" />
              <div className="min-w-0">
                <div className="eyebrow rl-mini">What is counted</div>
                <p className="prose-body rl-measure-text">{d.counts}</p>
                <p className="rl-cite">{d.source}</p>
              </div>
            </div>
            <div className="rl-claim">
              <span className="dlg-patina-bar rl-rule" aria-hidden="true" />
              <div className="min-w-0">
                <div className="eyebrow rl-mini text-patina!">What historians think</div>
                <p className="prose-body rl-measure-text text-ink">{d.modern}</p>
              </div>
            </div>
          </div>
        )}
        <div className="rl-measure surface" data-key="years">
          <div className="rl-measure-head">
            <span className="eyebrow">Years on the throne</span>
          </div>
          <p className="rl-measure-fig tnum">{years ? years.text : r.legend ? `${Math.abs(r.to - r.from)} years, by tradition` : 'Unknown'}</p>
          <p className="rl-measure-basis">
            {r.legend
              ? `Tradition gives ${he === 'she' ? 'her' : 'him'} these years. The reign is known only from stories written down centuries later.`
              : `${datesLine(r)}.`}
          </p>
        </div>
      </div>
    </section>
  );
}

/** the questions the story leaves: rows that open in place, one at a time */
function Questions({ qa, open, onOpen, onEvent }: { qa: readonly QA[]; open: number | null; onOpen: (i: number | null) => void; onEvent: (id: string) => void }) {
  const base = useId();
  return (
    <ul className="rl-qa">
      {qa.map((x, i) => {
        const isOpen = open === i;
        const panel = `${base}-${i}`;
        return (
          <li key={i}>
            <button
              type="button"
              data-rl-qa={i}
              onClick={() => onOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              aria-controls={panel}
              className="rc-row group flex min-h-[44px] w-full items-center gap-3 py-2 text-left"
            >
              <span className="rl-q min-w-0 flex-1">{x.q}</span>
              <span className="rc-chevron shrink-0 text-ink-dim group-hover:text-ink">
                <ArrowGlyph dir="down" size={11} />
              </span>
            </button>
            <div id={panel} hidden={!isOpen}>
              {isOpen && <Answer qa={x} onEvent={onEvent} />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Answer({ qa, onEvent }: { qa: QA; onEvent: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    play(ref.current, [{ opacity: 0, transform: 'translateY(-3px)' }, { opacity: 1, transform: 'none' }], DUR.quick, EASE_GLIDE);
  }, []);
  const events = (qa.events ?? []).map(eventOf).filter((e): e is NonNullable<typeof e> => e != null);
  return (
    <div ref={ref} className="rc-peek mb-2 rounded-[12px] px-3.5 pb-1.5 pt-3">
      <p className="prose-body text-[14px] leading-[1.6] text-ink">
        <Inline text={qa.a} />
      </p>
      {events.length > 0 && (
        <ul className="mt-2.5" aria-label="On the globe">
          <li className="eyebrow" aria-hidden="true">
            On the globe
          </li>
          {events.map((e) => (
            <li key={e.id}>
              <button type="button" onClick={() => onEvent(e.id)} className="rl-go inline-flex min-h-[40px] items-center gap-1.5 text-left text-[13px] font-medium text-accent underline-offset-[3px] hover:underline">
                <PinGlyph size={13} />
                <span>
                  {e.title}
                  <span className="rl-go-year tnum">, {formatYear(e.year)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Near({ r, dir, onRuler }: { r: Ruler; dir: 'prev' | 'next'; onRuler: (id: string) => void }) {
  return (
    <button type="button" onClick={() => onRuler(r.id)} className={`rl-near-card surface plate plate-hover group ${dir === 'next' ? 'rl-near-next' : ''}`}>
      {dir === 'prev' && (
        <span className="rc-lean-left text-ink-dim">
          <ArrowGlyph dir="left" size={12} />
        </span>
      )}
      <Coin coin={r.coin} px={36} />
      <span className="min-w-0 flex-1">
        <span className="eyebrow block">{dir === 'prev' ? 'Before' : 'After'}</span>
        <span className="block truncate text-[13.5px] font-semibold text-ink">{r.name}</span>
        <span className="tnum block text-[11px] text-ink-dim">{reignRange(r)}</span>
      </span>
      {dir === 'next' && (
        <span className="rc-lean-right text-ink-dim">
          <ArrowGlyph dir="right" size={12} />
        </span>
      )}
    </button>
  );
}

/**
 * Share on a ruler's page. the ruler's own static page is what is sent: it has a title and a line
 * for a link preview, reads without the app, and leads into it
 */
function RulerShare({ r }: { r: Ruler }) {
  const sharing = useShare();
  return (
    <>
      {sharing.able && (
        <button
          type="button"
          onClick={() => sharing.press({ title: `${r.name}, ${reignRange(r)}`, url: rulerAddress(r.id) })}
          className="btn-ghost rl-plain rl-share inline-flex items-center gap-2 rounded-[6px] px-2.5 text-[13px] text-ink-dim"
        >
          <ShareGlyph size={13} />
          {sharing.said ?? 'Share'}
        </button>
      )}
      {/* what the press did, for a reader who cannot see the button's word change */}
      <span role="status" className="sr-only">
        {sharing.said ?? ''}
      </span>
    </>
  );
}
