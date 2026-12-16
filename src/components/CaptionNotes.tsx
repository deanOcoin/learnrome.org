// under the big year (YearCaption.tsx): the era's name as a button that says what the name means,
// and the quiet line that names who ruled Rome in the year on screen. a file of its own because
// the caption is in first paint and none of this is needed there: the caption fetches it once the
// page is at rest, and until then the era's name is the plain word it always was

import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { ERA_MEANS } from '../data/eras';
import { preloadRulers } from '../lib/rulers';
import type { Ruled } from '../rulers/offers';
import { ERAS, formatSpan } from '../types';
import '../styles/chrome.css';

type Era = (typeof ERAS)[number];

/** an era as a heading names it: 'The Principate', 'The Regal period' (YearCaption's eraPhrase, capital first) */
const eraFull = (name: string) => (/al$/.test(name) ? `The ${name} period` : `The ${name}`);

interface NameProps {
  era: Era;
  open: boolean;
  noteId: string;
  btn: RefObject<HTMLButtonElement | null>;
  onToggle: () => void;
}

/** the era's name, pressed for its note. the same press puts the note away */
export function EraName({ era, open, noteId, btn, onToggle }: NameProps) {
  return (
    <button ref={btn} type="button" className="era-name" aria-expanded={open} aria-controls={noteId} aria-label={`${era.name}: what the era’s name means`} onClick={onToggle}>
      {era.name}
    </button>
  );
}

interface UnderProps {
  era: Era;
  open: boolean;
  noteId: string;
  btn: RefObject<HTMLButtonElement | null>;
  /** who ruled, from the rulers' small index; null until it arrives, and where the roster has no one */
  ruled: Ruled | null;
  /** the move on screen: a new one puts the note away */
  at: number;
  onClose: () => void;
  onRuler: (id: string) => void;
}

/** the ruler's line and, under it, the era's note while it is open */
export function Under({ era, open, noteId, btn, ruled, at, onClose, onRuler }: UnderProps) {
  const noteRef = useRef<HTMLDivElement>(null);
  const whoRef = useRef<HTMLDivElement>(null);
  const whoHeld = useRef(false);
  const close = useRef(onClose);
  close.current = onClose;

  // a move can take the name the keyboard was on out of the line (Vespasian's, as 79 turns to
  // 80). focus then goes to the first name of the new line, or to the era's name, never to the page
  useLayoutEffect(() => {
    if (!whoHeld.current || (document.activeElement && document.activeElement !== document.body)) return;
    (whoRef.current?.querySelector<HTMLElement>('.who-name') ?? btn.current)?.focus({ preventScroll: true });
  }, [ruled?.text, btn]);

  // a move puts the note away: it was about the era that was on screen
  useEffect(() => close.current(), [at]);

  // a press anywhere else closes it, or Escape. Escape then closes the note and nothing more:
  // unstopped, it went on to the shell, which took it for 'back to where you were reading'. with
  // a dialog up the key is the dialog's, and the note just goes
  useEffect(() => {
    if (!open) return;
    const inside = (t: EventTarget | null) => t instanceof Node && (!!btn.current?.contains(t) || !!noteRef.current?.contains(t));
    const down = (e: PointerEvent) => {
      if (!inside(e.target)) close.current();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (!document.querySelector('[aria-modal="true"]')) e.stopPropagation();
      close.current();
    };
    document.addEventListener('pointerdown', down, true);
    window.addEventListener('keydown', key, true);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      window.removeEventListener('keydown', key, true);
    };
  }, [open, btn]);

  return (
    <>
      {/* its room is kept whether or not there is a line, so the note under it never moves */}
      <div ref={whoRef} className="who-ruled" onFocus={() => (whoHeld.current = true)} onBlur={() => (whoHeld.current = false)}>
        {ruled && (
          <p className="who-line">
            <span className="sr-only">Who ruled the Romans in this year: </span>
            {ruled.parts.map((p, i) => {
              if (!p.id) {
                // the comma that follows a name goes with the name (below): only the rest is said here
                const prev = ruled.parts[i - 1];
                const text = prev?.id ? p.text.replace(/^\S+/, '') : p.text;
                return text ? <span key={i}>{text}</span> : null;
              }
              // a name is a button, and a line could break between it and its comma, so 476's second
              // line began ', Zeno and Basiliscus': the name and the comma after it are kept together
              const next = ruled.parts[i + 1];
              const lead = next && !next.id ? (/^\S+/.exec(next.text)?.[0] ?? '') : '';
              return (
                // by the ruler, so a name that stays through a move keeps its button and the focus on it
                <span key={p.id} className="who-unit">
                  <button type="button" className="who-name" onPointerEnter={preloadRulers} onFocus={preloadRulers} onClick={() => onRuler(p.id!)}>
                    {p.text}
                  </button>
                  {lead}
                </span>
              );
            })}
          </p>
        )}
      </div>
      {/* always here, so a screen reader hears the note as it opens */}
      <div id={noteId} aria-live="polite">
        {open && (
          <div ref={noteRef} className="era-note" role="note">
            <p className="era-note-name">
              {eraFull(era.name)}, {formatSpan(era.start, era.end)}
            </p>
            <p className="era-note-means">{ERA_MEANS[era.id]}</p>
          </div>
        )}
      </div>
    </>
  );
}
