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
      {line.who && (
        <span className="player-line-who">
          <Inline text={line.who} />
        </span>
      )}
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
  [
    <>
      <kbd className="keycap dlg-key">-</kbd> <kbd className="keycap dlg-key">+</kbd>
    </>,
    'Slower or faster',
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
/** how long a move of the mouse or a turn of the wheel over the card holds the count (ms) */
const BUSY_MS = 4000;

export interface Onward {
  readonly next: Ruler | null;
  /** the rulers between, in a line */
  readonly note: string | null;
}

/**
 * after the story: its questions (or, asked for, its text in their place), then what next. in a
 * chain the next story starts by itself after a few seconds, said and counted. the count waits
 * while the card is in use (a mouse over it, a scroll, a keyboard's focus in it), and a press
 * anywhere, 'Stay here' among them, stops it
 */
export function EndPanel({
  name,
  qa,
  chapters,
  onward,
  chain,
  back,
  reading,
  onReading,
  onNext,
  onBack,
  onAgain,
  onSeek,
  onOpenEvent,
}: {
  name: string;
  qa: readonly QA[];
  /** the story's text, for 'Read the story' */
  chapters: readonly StoryChapter[] | null;
  /** the story's text stands where the questions were (the player holds it: Escape goes back to the questions) */
  reading: boolean;
  onReading: (on: boolean) => void;
  onward: Onward;
  chain: boolean;
  /** where the way back goes: the rulers' sheet, or the reading the story was opened over */
  back: 'rulers' | 'reading';
  onNext: (id: string) => void;
  onBack: () => void;
  onAgain: () => void;
  /** a line of the text pressed: the story plays from there */
  onSeek: (t: number) => void;
  onOpenEvent: (id: string) => void;
}) {
  const next = onward.next;
  const [left, setLeft] = useState<number | null>(chain && next ? CHAIN_WAIT : null);
  const [held, setHeld] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);
  const card = useRef<HTMLElement>(null);
  const over = useRef(false);
  const busy = useRef(0);
  const counting = left !== null && !!next;
  // the heading takes focus as the card comes, and again when its questions and its text change places
  useEffect(() => {
    head.current?.focus({ preventScroll: true });
    // on a small screen the card itself scrolls: each opens at its top
    if (card.current) card.current.scrollTop = 0;
  }, [reading]);
  useEffect(() => {
    if (!counting) return;
    const id = window.setInterval(() => {
      const at = document.activeElement;
      // the heading holds focus from the start, for a screen reader: that alone is nobody reading
      const focused = !!at && at !== head.current && !!card.current?.contains(at);
      // nor does the count run where nobody is looking: a tab left at the questions comes back to them
      const wait = over.current || performance.now() < busy.current || focused || document.hidden;
      setHeld(wait);
      if (!wait) setLeft((n) => (n === null ? null : n - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [counting]);
  useEffect(() => {
    if (left !== null && left <= 0 && next) onNext(next.id);
  }, [left, next, onNext]);
  const stop = () => setLeft(null);
  const on = (e: { target: EventTarget }, what: string) => e.target instanceof Element && !!e.target.closest(what);
  // any press or key stops the count, but not one on 'Stay here' itself, which does it: gone first, it
  // dropped the focus it held to the page
  const stopUnlessStay = (e: { target: EventTarget }) => {
    if (!on(e, '[data-stay]')) stop();
  };
  // a press on a button holds the count, for good if no click comes of it, and its click stops it: stopped
  // on the way down, the foot of the card moved and the press landed on whatever came under it
  const press = (e: { target: EventTarget }) => {
    if (on(e, 'button, a')) busy.current = Infinity;
    else stop();
  };
  const stir = () => {
    busy.current = Math.max(busy.current, performance.now() + BUSY_MS);
  };
  const title = reading ? `${name}’s story` : qa.length ? `Questions about ${name}` : `The end of ${name}’s story`;
  return (
    <div
      className="player-end"
      onPointerDownCapture={press}
      // a finger that turned out to be scrolling
      onPointerCancelCapture={stop}
      // not in the capture: the count would go before the button acts, and 'in 7 s' with it, pressed or not
      onClick={stopUnlessStay}
      onKeyDownCapture={(e) => e.key !== 'Tab' && e.key !== 'Shift' && stopUnlessStay(e)}
    >
      <section
        ref={card}
        className="player-end-card glass-strong plate-in"
        aria-labelledby="player-end-title"
        onPointerEnter={(e) => e.pointerType === 'mouse' && (over.current = true)}
        onPointerLeave={() => (over.current = false)}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          over.current = true;
          stir();
        }}
        onWheel={stir}
        onScrollCapture={stir}
      >
        <div className="player-end-scroll" key={reading ? 'text' : 'qa'}>
          <h2 id="player-end-title" ref={head} tabIndex={-1} className="player-end-title sheet-title">
            {title}
          </h2>
          {reading && chapters ? <StoryLines chapters={chapters} onSeek={onSeek} /> : qa.length > 0 && <Questions qa={qa} onOpenEvent={onOpenEvent} />}
        </div>
        {/* on a wide, tall screen one row at the card's foot. on a small one (player.css) the card
            scrolls as a whole: the line about who came between and the quiet ways out follow the
            questions or the text, and only the way on and the way between the two stay in reach */}
        <footer className="player-end-foot">
          <div className="player-end-rest">
            {next && onward.note && <p className="player-end-note">{onward.note}</p>}
            <div className="player-end-actions">
              <button type="button" className="dlg-btn player-end-btn" onClick={onAgain}>
                Watch again
              </button>
              <button type="button" className="dlg-btn player-end-btn" onClick={onBack}>
                {back === 'reading' ? 'Back to the reading' : 'Back to the rulers'}
              </button>
            </div>
          </div>
          <div className="player-end-pin">
            {chapters && (
              <button type="button" className="dlg-btn player-end-btn player-end-swap" data-on={reading ? '' : undefined} onClick={() => onReading(!reading)}>
                {reading ? (qa.length ? 'Back to the questions' : 'Hide the story’s text') : 'Read the story'}
              </button>
            )}
            {next && (
              <span className="player-end-on">
                {counting && (
                  <button
                    type="button"
                    data-stay=""
                    className="dlg-btn player-end-btn"
                    onClick={() => {
                      // the button goes with the count: the focus it held goes to the card's heading
                      head.current?.focus({ preventScroll: true });
                      stop();
                    }}
                  >
                    Stay here
                  </button>
                )}
                <button type="button" className="btn-primary player-end-next" onClick={() => onNext(next.id)}>
                  <span>Next: {next.name}</span>
                  <ArrowGlyph dir="right" size={11} />
                  {counting && (
                    <span className="player-end-count tnum" aria-hidden="true">
                      in {Math.max(0, left)} s
                    </span>
                  )}
                  {counting && <span className="player-end-drain" data-held={held ? '' : undefined} style={{ transform: `scaleX(${Math.max(0, left) / CHAIN_WAIT})` }} aria-hidden="true" />}
                </button>
              </span>
            )}
          </div>
          {/* said once, not counted aloud second by second */}
          {chain && next && (
            <p className="sr-only" role="status">
              {counting ? `${next.name}’s story plays next in a few seconds. It waits while you read here, and Stay here stops it.` : `${next.name}’s story will not start by itself.`}
            </p>
          )}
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
  onRetry,
  back,
  onEnd,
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
  /** why there are no pictures: this device can't draw them, they didn't arrive, or there is no story */
  why: 'pictures' | 'arrive' | 'missing';
  /** the pictures didn't arrive: ask for them again */
  onRetry: () => void;
  /** where the way back goes: the rulers' sheet, or the reading the story was opened over */
  back: 'rulers' | 'reading';
  /** the reader has come to the foot of the story's words: it has been read to its end */
  onEnd: () => void;
  onClose: () => void;
  onNext: (id: string) => void;
  onBack: () => void;
  onOpenEvent: (id: string) => void;
}) {
  // read to its end once the way on, under the last line, has come into view
  const foot = useRef<HTMLDivElement>(null);
  const told = !!chapters;
  useEffect(() => {
    const el = foot.current;
    if (!told || !el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && onEnd(), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [told, onEnd]);
  return (
    <div className="player-text">
      <div className="player-text-col">
        <header className="player-text-head">
          <h2 className="player-text-title">{label}</h2>
          <CloseButton onClose={onClose} />
        </header>
        <p className="player-text-why">
          {why === 'missing'
            ? `${name}’s story isn’t written yet.`
            : why === 'arrive'
              ? 'The pictures didn’t arrive. Here is the story in words.'
              : 'The pictures couldn’t play on this device, so here is the story in words.'}
          {why === 'arrive' && (
            <button type="button" className="dlg-btn player-end-btn player-text-retry" onClick={onRetry}>
              Try again
            </button>
          )}
        </p>
        {chapters && <StoryLines chapters={chapters} />}
        {qa.length > 0 && (
          <>
            <h2 className="player-end-title player-text-qa">Questions about {name}</h2>
            <Questions qa={qa} onOpenEvent={onOpenEvent} />
          </>
        )}
        <div ref={foot} className="player-end-actions player-text-actions">
          <button type="button" className="dlg-btn player-end-btn" onClick={onBack}>
            {back === 'reading' ? 'Back to the reading' : 'Back to the rulers'}
          </button>
          {onward.next && (
            <button type="button" className="btn-primary player-end-next" onClick={() => onNext(onward.next!.id)}>
              <span>Next: {onward.next.name}</span>
              <ArrowGlyph dir="right" size={11} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
