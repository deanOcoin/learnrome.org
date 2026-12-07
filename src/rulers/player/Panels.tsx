import { memo, useEffect, useRef, useState, type ReactNode } from 'react';
import Inline from '../../components/Inline';
import { ArrowGlyph, CloseButton, CloseGlyph } from '../../components/ui';
import { EVENTS, eventIndexById } from '../../data/events';
import { MOVED } from '../../data/events/moved';
import { formatYear } from '../../types';
import type { QA, Ruler } from '../types';
import { clockTime, type StoryChapter, type StoryLine } from './model';

/* ------------------------------------------------------------------ the story as text */

function LineText({ line }: { line: StoryLine }) {
  return (
    <>
      <span className="player-line-text" data-kind={line.kind}>
        <Inline text={line.text} />
      </span>
      {line.who && <span className="player-line-who">{line.who}</span>}
    </>
  );
}

/** every chapter and its lines; with onSeek each line is a way to go to that moment */
export const StoryLines = memo(function StoryLines({ chapters, now, onSeek }: { chapters: readonly StoryChapter[]; now?: StoryLine | null; onSeek?: (t: number) => void }) {
  return (
    <div className="player-lines">
      {chapters.map((c) => (
        <section key={c.index} className="player-lines-chapter">
          {c.title && <h3 className="player-lines-title">{c.title}</h3>}
          <ol>
            {c.lines.map((l, i) => (
              <li key={`${l.scene}.${i}`}>
                {onSeek ? (
                  <button type="button" className="player-line" data-now={now === l ? '' : undefined} onClick={() => onSeek(l.t)}>
                    <span className="player-line-time tnum">{clockTime(l.t)}</span>
                    <span className="player-line-body">
                      <LineText line={l} />
                    </span>
                  </button>
                ) : (
                  <p className="player-line" data-still="">
                    <span className="player-line-body">
                      <LineText line={l} />
                    </span>
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
});

/** "Read instead": the story as text by chapter beside (or, on a phone, over) the pictures */
export function ReadInstead({ chapters, now, onSeek, onClose }: { chapters: readonly StoryChapter[]; now: StoryLine | null; onSeek: (t: number) => void; onClose: () => void }) {
  const head = useRef<HTMLHeadingElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    head.current?.focus({ preventScroll: true });
    // open where the story is
    scroller.current?.querySelector<HTMLElement>('[data-now]')?.scrollIntoView({ block: 'center' });
  }, []);
  return (
    <aside className="player-read glass-strong plate-in" aria-labelledby="player-read-title">
      <header className="player-panel-head">
        <h2 id="player-read-title" ref={head} tabIndex={-1} className="player-panel-title sheet-title">
          Read instead
        </h2>
        <CloseButton onClose={onClose} />
      </header>
      <div ref={scroller} className="player-read-scroll">
        <StoryLines chapters={chapters} now={now} onSeek={onSeek} />
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ the keys */

const KEYS: readonly [ReactNode, string][] = [
  [
    <>
      <kbd className="keycap dlg-key">Space</kbd> or <kbd className="keycap dlg-key">K</kbd>
    </>,
    'Play or pause',
  ],
  [
    <>
      <kbd className="keycap dlg-key" aria-label="Left arrow">
        <ArrowGlyph dir="left" size={10} />
      </kbd>{' '}
      <kbd className="keycap dlg-key" aria-label="Right arrow">
        <ArrowGlyph dir="right" size={10} />
      </kbd>
    </>,
    'Back or on 5 seconds',
  ],
  [
    <>
      <kbd className="keycap dlg-key">[</kbd> <kbd className="keycap dlg-key">]</kbd>
    </>,
    'Chapter before or after (or Shift and an arrow)',
  ],
  [
    <>
      <kbd className="keycap dlg-key">Home</kbd> <kbd className="keycap dlg-key">End</kbd>
    </>,
    'The start or the end',
  ],
  [<kbd className="keycap dlg-key">Esc</kbd>, 'Close the story'],
  [<kbd className="keycap dlg-key">?</kbd>, 'These keys'],
];

export function KeyList({ onClose }: { onClose: () => void }) {
  return (
    <div className="player-keys glass-strong plate-in" role="group" aria-label="Keys">
      <div className="player-keys-head">
        <p className="player-keys-title">Keys</p>
        <button type="button" className="btn-ghost tap flex h-7 w-7 items-center justify-center rounded-full text-ink-dim" onClick={onClose} aria-label="Close the keys">
          <CloseGlyph size={10} />
        </button>
      </div>
      <dl className="player-keys-list">
        {KEYS.map(([k, what], i) => (
          <div key={i} className="player-keys-row">
            <dt>{k}</dt>
            <dd>{what}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ------------------------------------------------------------------ the questions */

function eventOf(id: string) {
  const real = eventIndexById(id) >= 0 ? id : Object.prototype.hasOwnProperty.call(MOVED, id) ? MOVED[id] : null;
  if (!real) return null;
  const e = EVENTS[eventIndexById(real)];
  return e ? { id: real, title: e.title, year: e.year } : null;
}

/** the questions after the story, rows that open in place; an event they touch opens on the globe */
export const Questions = memo(function Questions({ qa, onOpenEvent }: { qa: readonly QA[]; onOpenEvent: (id: string) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ol className="player-qa">
      {qa.map((x, i) => {
        const on = open === i;
        const events = (x.events ?? []).map(eventOf).filter((e): e is NonNullable<ReturnType<typeof eventOf>> => !!e);
        return (
          <li key={i} className="player-qa-row" data-open={on ? '' : undefined}>
            <button type="button" className="player-qa-q" aria-expanded={on} onClick={() => setOpen(on ? null : i)}>
              <span className="player-qa-q-text">
                <Inline text={x.q} />
              </span>
              <span className="player-qa-mark" aria-hidden="true">
                <ArrowGlyph dir={on ? 'up' : 'down'} size={11} />
              </span>
            </button>
            {on && (
              <div className="player-qa-a">
                <p className="prose-body">
                  <Inline text={x.a} />
                </p>
                {events.length > 0 && (
                  <ul className="player-qa-events">
                    {events.map((e) => (
                      <li key={e.id}>
                        <button type="button" className="player-qa-event" onClick={() => onOpenEvent(e.id)}>
                          <span>{e.title}</span>
                          <span className="player-qa-event-year tnum">{formatYear(e.year)}</span>
                          <ArrowGlyph dir="right" size={10} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
});

/* ------------------------------------------------------------------ the end */

/** seconds a chain waits on its next story */
export const CHAIN_WAIT = 8;

export interface Onward {
  readonly next: Ruler | null;
  /** the rulers between, in a line */
  readonly note: string | null;
}

/**
 * after the story: its questions, then what next. in a chain the next story starts by itself after
 * a few seconds, said and counted; any press stops the count
 */
export function EndPanel({
  name,
  qa,
  onward,
  chain,
  onNext,
  onBack,
  onAgain,
  onOpenEvent,
}: {
  name: string;
  qa: readonly QA[];
  onward: Onward;
  chain: boolean;
  onNext: (id: string) => void;
  onBack: () => void;
  onAgain: () => void;
  onOpenEvent: (id: string) => void;
}) {
  const [left, setLeft] = useState<number | null>(chain && onward.next ? CHAIN_WAIT : null);
  const head = useRef<HTMLHeadingElement>(null);
  const next = onward.next;
  useEffect(() => {
    head.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (left === null || !next) return;
    if (left <= 0) {
      onNext(next.id);
      return;
    }
    const id = window.setTimeout(() => setLeft((n) => (n === null ? null : n - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [left, next, onNext]);
  const stop = () => setLeft(null);
  return (
    <div className="player-end" onPointerDownCapture={stop} onKeyDownCapture={stop}>
      <section className="player-end-card glass-strong plate-in" aria-labelledby="player-end-title">
        <div className="player-end-scroll">
          <h2 id="player-end-title" ref={head} tabIndex={-1} className="player-end-title sheet-title">
            {qa.length ? `Questions about ${name}` : `The end of ${name}’s story`}
          </h2>
          {qa.length > 0 && <Questions qa={qa} onOpenEvent={onOpenEvent} />}
        </div>
        <footer className="player-end-foot">
          {next && onward.note && <p className="player-end-note">{onward.note}</p>}
          <div className="player-end-actions">
            <button type="button" className="dlg-btn player-end-btn" onClick={onAgain}>
              Watch again
            </button>
            <button type="button" className="dlg-btn player-end-btn" onClick={onBack}>
              Back to the rulers
            </button>
            {next && (
              <button type="button" className="btn-accent player-end-next" onClick={() => onNext(next.id)}>
                <span>Next: {next.name}</span>
                <ArrowGlyph dir="right" size={11} />
                {left !== null && (
                  <span className="player-end-count tnum" aria-live="polite">
                    in {left} s
                  </span>
                )}
                {left !== null && <span className="player-end-drain" style={{ animationDuration: `${CHAIN_WAIT}s` }} aria-hidden="true" />}
              </button>
            )}
          </div>
        </footer>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ no pictures */

/**
 * the story in words, for a device whose pictures can't play (no WebGL2, the stage failed, the
 * context went for good): every line, the questions, and the way on
 */
export function TextTelling({
  label,
  name,
  chapters,
  qa,
  onward,
  why,
  onClose,
  onNext,
  onBack,
  onOpenEvent,
}: {
  label: string;
  name: string;
  chapters: readonly StoryChapter[] | null;
  qa: readonly QA[];
  onward: Onward;
  why: 'pictures' | 'missing';
  onClose: () => void;
  onNext: (id: string) => void;
  onBack: () => void;
  onOpenEvent: (id: string) => void;
}) {
  return (
    <div className="player-text">
      <div className="player-text-col">
        <header className="player-text-head">
          <h2 className="player-text-title">{label}</h2>
          <CloseButton onClose={onClose} />
        </header>
        <p className="player-text-why">
          {why === 'missing' ? `${name}’s story isn’t written yet.` : 'The pictures couldn’t play on this device, so here is the story in words.'}
        </p>
        {chapters && <StoryLines chapters={chapters} />}
        {qa.length > 0 && (
          <>
            <h2 className="player-end-title player-text-qa">Questions about {name}</h2>
            <Questions qa={qa} onOpenEvent={onOpenEvent} />
          </>
        )}
        <div className="player-end-actions player-text-actions">
          <button type="button" className="dlg-btn player-end-btn" onClick={onBack}>
            Back to the rulers
          </button>
          {onward.next && (
            <button type="button" className="btn-accent player-end-next" onClick={() => onNext(onward.next!.id)}>
              <span>Next: {onward.next.name}</span>
              <ArrowGlyph dir="right" size={11} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
