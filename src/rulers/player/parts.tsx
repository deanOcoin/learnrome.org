import { useEffect, useRef, type Ref } from 'react';
import { wordsO } from './core';
import Inline from '../../components/Inline';
import type { CardScene } from '../../stage/script';
import type { CaptionAt, ChapterSpan } from '../../stage/timeline/layout';
import { clockTime, shortWho, spokenTime } from './model';

// the player's own glyphs, drawn like the app's (round ends and joins), a size up for a
// player's controls: what a thumb presses over a moving picture

export function PlayGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M6.2 4.2v11.6c0 .7.8 1.1 1.4.7l8.6-5.8c.5-.4.5-1.1 0-1.4L7.6 3.5c-.6-.4-1.4 0-1.4.7Z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

export function PauseGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="5" y="4" width="3.4" height="12" rx="1.1" fill="currentColor" />
      <rect x="11.6" y="4" width="3.4" height="12" rx="1.1" fill="currentColor" />
    </svg>
  );
}

/** a chapter back or on: a bar and a triangle, as players everywhere draw it */
export function ChapterGlyph({ dir, size = 18 }: { dir: -1 | 1; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true" style={dir < 0 ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M4.5 4.6v8.8c0 .6.7 1 1.2.6l6.3-4.4c.4-.3.4-.9 0-1.2L5.7 4c-.5-.4-1.2 0-1.2.6Z" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <path d="M14.2 4v10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** the story as text: lines of a page, the first indented as a paragraph is */
export function ReadGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M4.2 3h7.8M2 6.2h10M2 9.4h10M2 12.6h6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** a quiet ring that turns while a scene's pictures are drawn (a still ring under reduced motion) */
export function Spinner({ on }: { on: boolean }) {
  return (
    <div className="player-spinner" data-on={on ? '' : undefined} aria-hidden="true">
      <svg width="30" height="30" viewBox="0 0 30 30">
        <circle cx="15" cy="15" r="11" fill="none" stroke="currentColor" strokeWidth="2" opacity=".18" />
        <path d="M15 4a11 11 0 0 1 11 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ words over the picture */

// a quote is set in quotation marks unless the writer put them in already
function quoted(text: string): string {
  return /^["“‘']/.test(text) ? text : `“${text}”`;
}

/**
 * the captions: the narration centred low on a soft band, a quote with who said it, an aside
 * smaller; a title (a place, a date) set apart at the top of the picture. each is its own element,
 * keyed by its beat, so a page translator never leaves a stale line in place. opacity is written
 * every frame by the player (capRef). while the story plays a quote names its speaker only; paused,
 * there is time for the whole attribution (`whole`)
 */
export function Captions({
  caps,
  capRef,
  chapter = null,
  chapterRef,
  whole = false,
}: {
  caps: readonly CaptionAt[];
  capRef: (key: string, el: HTMLElement | null) => void;
  /** a chapter's title set over its place and date (model.ts, chapterTitleFor) */
  chapter?: { readonly index: number; readonly title: string; readonly o: number } | null;
  chapterRef?: Ref<HTMLParagraphElement>;
  /** the story is paused: a quote's attribution in full */
  whole?: boolean;
}) {
  const titles = caps.filter((c) => c.caption.kind === 'title');
  const rest = caps.filter((c) => c.caption.kind !== 'title');
  return (
    <>
      <div className="player-place">
        {chapter && (
          <p key={`chapter-${chapter.index}`} ref={chapterRef} className="player-chapter-text player-place-chapter" style={{ opacity: chapter.o }}>
            {chapter.title}
          </p>
        )}
        {titles.map((c) => (
          <p key={c.key} ref={(el) => capRef(c.key, el)} className="player-place-text" style={{ opacity: wordsO(c.o) }}>
            <Inline text={c.caption.text} />
          </p>
        ))}
      </div>
      <div className="player-caps" aria-live="polite">
        <div className="player-caps-in">
          {rest.map((c) => (
            <p key={c.key} ref={(el) => capRef(c.key, el)} className="player-cap" data-kind={c.caption.kind ?? 'say'} style={{ opacity: wordsO(c.o) }}>
              <span className="player-cap-text">
                <Inline text={c.caption.kind === 'quote' ? quoted(c.caption.text) : c.caption.text} />
              </span>
              {c.caption.kind === 'quote' && c.caption.who && <span className="player-cap-who">
                  <Inline text={whole ? c.caption.who : shortWho(c.caption.who)} />
                </span>}
            </p>
          ))}
        </div>
      </div>
    </>
  );
}

/** a chapter's title over the picture as the chapter starts */
export function ChapterTitle({ title, o, titleRef }: { title: string; o: number; titleRef: Ref<HTMLDivElement> }) {
  return (
    <div className="player-chapter-title" ref={titleRef} style={{ opacity: o }}>
      <p className="player-chapter-text">{title}</p>
    </div>
  );
}

/** a card's words, over the backdrop the stage draws (and the emblem it hangs above them) */
export function CardWords({ card, o, cardRef }: { card: CardScene['card']; o: number; cardRef: Ref<HTMLDivElement> }) {
  return (
    <div className="player-card" data-emblem={card.emblem ? '' : undefined} ref={cardRef} style={{ opacity: o }}>
      <div className="player-card-in">
        {card.title && (
          <h2 className="player-card-title">
            <Inline text={card.title} />
          </h2>
        )}
        {card.lines?.map((l, i) => (
          <p key={i} className="player-card-line">
            <Inline text={l} />
          </p>
        ))}
        {card.figure && (
          <div className="player-figure">
            <p className="player-figure-value tnum">{card.figure.value}</p>
            <p className="player-figure-label">
              <Inline text={card.figure.label} />
            </p>
            {card.figure.note && (
              <p className="player-figure-note">
                <Inline text={card.figure.note} />
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ the scrubber */

export interface ScrubberApi {
  /** where the story is: the fill and the knob, written every frame */
  set(t: number): void;
}

/**
 * the story's time as a slider: a groove in one segment a chapter, gold up to now, a knob, and
 * under a finger or the mouse the chapter and the time it would go to. the keys are the player's
 * own (one handler for the whole layer): a second handler here would move the story twice a press.
 * a finger is captured only once its drag commits to going sideways
 */
export function Scrubber({
  length,
  chapters,
  t,
  api,
  onSeek,
  onScrub,
}: {
  length: number;
  chapters: readonly ChapterSpan[];
  /** the time when this rendered, for the slider's values (the knob follows every frame) */
  t: number;
  api: { current: ScrubberApi | null };
  onSeek: (t: number) => void;
  onScrub: (on: boolean) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const knob = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const segs = chapters.length ? chapters : [{ index: 0, title: '', start: 0, end: length, scene: 0 }];

  useEffect(() => {
    api.current = {
      set(now: number) {
        const len = Math.max(1e-6, length);
        segs.forEach((c, i) => {
          const f = fills.current[i];
          if (!f) return;
          const span = Math.max(1e-6, c.end - c.start);
          f.style.transform = `scaleX(${Math.min(1, Math.max(0, (now - c.start) / span))})`;
        });
        if (knob.current) knob.current.style.left = `${(Math.min(len, Math.max(0, now)) / len) * 100}%`;
      },
    };
    // a story that stands (carried on to a place and waiting, under reduced motion) writes no
    // frame: the knob and the fill take the time this was drawn with
    api.current.set(t);
    return () => {
      api.current = null;
    };
  });

  const timeAt = (x: number) => {
    const r = el.current!.getBoundingClientRect();
    return (Math.min(1, Math.max(0, (x - r.left) / Math.max(1, r.width))) * length);
  };

  // the time and chapter under the pointer, over the groove
  const showTip = (x: number | null) => {
    const t1 = tip.current;
    if (!t1) return;
    if (x === null) {
      t1.removeAttribute('data-on');
      return;
    }
    const at = timeAt(x);
    const c = [...segs].reverse().find((s) => s.start <= at + 1e-6);
    t1.textContent = c?.title ? `${c.title} · ${clockTime(at)}` : clockTime(at);
    const f = at / Math.max(1e-6, length);
    t1.style.left = `${f * 100}%`;
    // near either end the label leans inward rather than leave the window
    const r = el.current!.getBoundingClientRect();
    const half = t1.offsetWidth / 2;
    const room = Math.min(r.left + f * r.width, window.innerWidth - (r.left + f * r.width));
    const lean = room < half + 8 ? (f < 0.5 ? 1 : -1) * (half + 8 - room) : 0;
    t1.style.transform = `translateX(calc(-50% + ${Math.round(lean)}px))`;
    t1.setAttribute('data-on', '');
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = el.current!;
    const id = e.pointerId;
    const x0 = e.clientX;
    const y0 = e.clientY;
    // a mouse means a drag at once; a finger only once it goes sideways
    let committed = e.pointerType === 'mouse';
    let gone = false;
    const begin = () => {
      committed = true;
      try {
        target.setPointerCapture(id);
      } catch {
        // the pointer went before it could be held
      }
      target.setAttribute('data-dragging', '');
      onScrub(true);
    };
    if (committed) {
      e.preventDefault();
      begin();
      onSeek(timeAt(x0));
      showTip(x0);
    }
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== id || gone) return;
      if (!committed) {
        const dx = ev.clientX - x0;
        const dy = ev.clientY - y0;
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          gone = true;
          return end(ev, false);
        }
        begin();
      }
      onSeek(timeAt(ev.clientX));
      showTip(ev.clientX);
    };
    const end = (ev: PointerEvent, land: boolean) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      if (land) onSeek(timeAt(ev.clientX));
      if (committed) {
        target.removeAttribute('data-dragging');
        onScrub(false);
      }
      if (ev.pointerType !== 'mouse') showTip(null);
    };
    // a tap where the finger never moved goes to that moment too
    const up = (ev: PointerEvent) => ev.pointerId === id && end(ev, !gone);
    const cancel = (ev: PointerEvent) => ev.pointerId === id && end(ev, false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
  };

  const c = [...segs].reverse().find((s) => s.start <= t + 1e-6);
  return (
    <div
      ref={el}
      className="player-scrub"
      role="slider"
      tabIndex={0}
      aria-label="Story time"
      aria-valuemin={0}
      // whole seconds as the clock beside it shows them (clockTime floors), so the eye and a screen
      // reader are told the same second
      aria-valuemax={Math.floor(length + 1e-6)}
      aria-valuenow={Math.floor(Math.max(0, t) + 1e-6)}
      aria-valuetext={`${spokenTime(t)} of ${spokenTime(length)}${c?.title ? `, ${c.title}` : ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={(e) => e.pointerType === 'mouse' && showTip(e.clientX)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && !el.current?.hasAttribute('data-dragging') && showTip(null)}
    >
      <span className="player-scrub-track">
        {segs.map((s, i) => (
          <span key={s.index} className="player-scrub-seg" style={{ flexGrow: Math.max(0.001, s.end - s.start) }}>
            <span
              ref={(f) => {
                fills.current[i] = f;
              }}
              className="player-scrub-fill"
            />
          </span>
        ))}
      </span>
      <span ref={knob} className="player-scrub-knob" />
      <span ref={tip} className="player-scrub-tip tnum" aria-hidden="true" />
    </div>
  );
}
