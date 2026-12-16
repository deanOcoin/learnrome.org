// the stops of the path being walked, opened from the count in its bar ('4 of 30'): what is
// coming, what has been read, where a story waits, and a way to any of them. a list that drops
// from the bar on a wide screen, a sheet from the foot of the screen on a phone. a modal like the
// menu: focus goes in (to the stop you are on) and comes back to the count, Escape and a press
// outside close it. loaded when first opened, so it costs first paint nothing

import { useLayoutEffect, useRef } from 'react';
import type { Tour, RomeEvent } from '../types';
import { formatEventRange } from '../types';
import { useExit } from '../lib/useExit';
import { useModalFocus } from '../lib/useModalFocus';
import { useReadLog } from '../lib/readLog';
import { storyMinutes, useRulerIndex } from '../lib/rulers';
import { storyAt, storyWords } from '../lib/pathStories';

interface Props {
  tour: Tour;
  /** the stops' events, in the path's order */
  stops: readonly RomeEvent[];
  /** the stop the reader is on (0-based), or -1 off the path */
  at: number;
  asSheet: boolean;
  /** where the list drops from the bar (a wide screen) */
  place?: React.CSSProperties;
  onGo: (stop: number) => void;
  onClose: () => void;
}

export default function PathStops({ tour, stops, at, asSheet, place, onGo, onClose }: Props) {
  const exit = useExit(onClose);
  // focus starts on the stop the reader is on (marked data-autofocus), which is also scrolled to
  useModalFocus(exit.ref, 'heading');
  const read = useReadLog();
  const ix = useRulerIndex();
  const here = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    here.current?.scrollIntoView({ block: 'center' });
  }, []);

  const list = (
    <ol className="recap-stops px-2 pb-1">
      {stops.map((e, k) => {
        const on = k === at;
        const seen = read.has(e.id);
        const story = storyAt(ix, e);
        return (
          <li key={e.id}>
            <button
              ref={on ? here : undefined}
              type="button"
              data-autofocus={on ? '' : undefined}
              aria-current={on ? 'step' : undefined}
              onClick={() => exit.leaveWith(() => onGo(k))}
              className="recap-stop text-left"
            >
              <span className={`recap-num tnum pt-px text-right text-[12px] ${on ? 'text-accent' : 'text-ink-dim'}`}>
                {seen && !on ? (
                  <>
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className="ml-auto mt-[3px]">
                      <path d="M2.2 6.4 4.8 9l5-5.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="sr-only">Stop {k + 1}, read.</span>
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">{k + 1}</span>
                    <span className="sr-only">
                      Stop {k + 1}
                      {on ? ', where you are.' : '.'}
                    </span>
                  </>
                )}
              </span>
              <span className="min-w-0">
                <span className={`block text-pretty text-[13.5px] leading-snug ${on ? 'font-medium text-ink' : 'text-ink'}`}>{e.title}</span>
                <span className="tnum mt-0.5 block text-[11.5px] leading-snug text-ink-dim">
                  {formatEventRange(e)}
                  {story && (
                    <span className="text-ink/85">
                      , with {storyWords(story)}
                      <span aria-hidden="true">, {storyMinutes(story.minutes)}</span>
                      <span className="sr-only">, {story.minutes} minutes</span>
                    </span>
                  )}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );

  const head = (
    <h2 className="px-3 pb-1.5 pt-2 text-[13px] font-semibold leading-snug text-ink">
      {tour.title}
      <span className="mt-0.5 block text-[11.5px] font-normal text-ink-dim">
        {stops.length} stops{at >= 0 ? `, and you are at stop ${at + 1}` : ''}
      </span>
    </h2>
  );

  const root = {
    ref: exit.ref,
    ...exit.backdrop,
    onAnimationStart: exit.onAnimationStart,
    onAnimationEnd: exit.onAnimationEnd,
    'data-leaving': exit.leaving ? '' : undefined,
    inert: exit.leaving,
    role: 'dialog',
    'aria-modal': !exit.leaving,
    'aria-label': 'The path’s stops',
  } as const;

  if (asSheet) {
    return (
      <div {...root} className="veil-in dlg dlg-veil-sheet fixed inset-0 z-50 flex flex-col justify-end">
        <div className="menu-sheet glass-strong plate-in flex max-h-[72dvh] flex-col rounded-t-3xl pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]" onClick={(e) => e.stopPropagation()}>
          <div className="flex h-7 shrink-0 items-center justify-center" aria-hidden="true">
            <span className="dlg-grip h-1 w-10 rounded-full" />
          </div>
          <div className="shrink-0 px-2">{head}</div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2">{list}</div>
          <div className="shrink-0 px-5 pt-2">
            <button type="button" onClick={exit.close} className="dlg-btn h-11 w-full rounded-xl text-[13px]">
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div {...root} className="dlg fixed inset-0 z-50">
      <div className="glass-strong plate-in absolute flex flex-col overflow-hidden rounded-2xl p-1" style={place} onClick={(e) => e.stopPropagation()}>
        <div className="shrink-0">{head}</div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{list}</div>
      </div>
    </div>
  );
}
