// the few things worth a button on a globe: closer, further, another year through the time
// lens, back to the story, the whole world, and north up. everything else is a gesture

import { useSyncExternalStore } from 'react';
import { useWandered } from '../lib/landing';
import { useApp } from '../lib/useAppState';
// the bridge, never the globe: the lens is opened by an event the globe listens for (invariant 11)
import { lensOpen, requestLens, subscribeLens } from '../lib/lensBridge';

interface Props {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFrame: () => void;
  onWorld: () => void;
  onNorth: () => void;
  /** touch screens pinch to zoom, so they only get the buttons a gesture can't do */
  minimal?: boolean;
  /** the globe is up to open the time lens: its button shows */
  lens?: boolean;
}

export default function GlobeControls({ onZoomIn, onZoomOut, onFrame, onWorld, onNorth, minimal, lens = false }: Props) {
  const open = useSyncExternalStore(subscribeLens, lensOpen, () => false);
  // the globe has been turned away from the event: the way back to it is lit, and says what it
  // shows for a few seconds (and again under a pointer or the keyboard), so the lit mark isn't a
  // riddle. 'Show', the word the places named in the reading use, not 'Back to': that is the
  // reader's own row, for their place in the story, and the two can differ during a look
  const wandered = useWandered();
  const app = useApp();
  const show = `Show ${app.event.title}`;
  // (not while the time lens is open: on a phone it lay across the lens)
  const hint = wandered && !open ? (
    <span key={app.event.id} className="ctl-back-label" aria-hidden="true">
      {show}
    </span>
  ) : null;
  // 44px under a finger wherever the column stands, 36 under a mouse
  const size = minimal ? 'h-11 w-11' : 'h-9 w-9 pointer-coarse:h-11 pointer-coarse:w-11';
  // the dim colour is set once, on the column; gold is kept for gold things
  const btn = `btn-ghost ctl-btn ${size} hit relative flex items-center justify-center rounded-full`;
  // and the way back to the event is one of them, once the globe has been turned away from it
  const frame = `${btn} ${wandered ? 'ctl-back' : ''}`;
  // lit while the lens is open, and a second press closes it
  const lensBtn = lens ? (
    <button type="button" className={btn} onClick={() => requestLens({ toggle: true })} aria-pressed={open} aria-label="Compare with another year" aria-keyshortcuts="T" title="Compare with another year (T)">
      <LensGlyph />
    </button>
  ) : null;
  if (minimal) {
    return (
      <div className="glass ctl-col hit-col flex flex-col rounded-full" role="group" aria-label="Globe">
        {lensBtn}
        <button type="button" className={frame} onClick={onFrame} aria-label={wandered ? `${show} on the globe again` : 'Center the globe on this event'}>
          <FrameGlyph />
          {hint}
        </button>
        <button type="button" className={btn} onClick={onWorld} aria-label="The whole world">
          <WorldGlyph />
        </button>
      </div>
    );
  }
  return (
    <div className="glass ctl-col hit-col flex flex-col rounded-full" role="group" aria-label="Globe">
      <button type="button" className={btn} onClick={onZoomIn} aria-label="Zoom in" title="Zoom in (+)">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M7 2.5v9M2.5 7h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <button type="button" className={btn} onClick={onZoomOut} aria-label="Zoom out" title="Zoom out (−)">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M2.5 7h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <span className="ctl-sep mx-2 h-px" aria-hidden="true" />
      {lensBtn}
      <button type="button" className={frame} onClick={onFrame} aria-label={wandered ? `${show} on the globe again` : 'Center the globe on this event'} title="Center the globe on this event (F)">
        <FrameGlyph />
        {hint}
      </button>
      <button type="button" className={btn} onClick={onWorld} aria-label="The whole world" title="The whole world (W)">
        <WorldGlyph />
      </button>
      <button type="button" className={btn} onClick={onNorth} aria-label="North up, looking straight down" title="North up (N)">
        <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden="true">
          <path d="M7 1.5 10.5 9H3.5Z" fill="currentColor" />
          <path d="M3.5 9 7 14.5 10.5 9" stroke="currentColor" strokeWidth="1.5" opacity=".8" />
        </svg>
      </button>
    </div>
  );
}

// a turn of the clock: the lens shows the same ground in another year
function LensGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.7 8a5.3 5.3 0 1 0 1.55-3.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M2.5 2.4v2.4h2.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 5.3V8l1.9 1.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FrameGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="2.2" fill="currentColor" />
      <path d="M8 1.5v2.6M8 11.9v2.6M1.5 8h2.6M11.9 8h2.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.5" opacity=".8" />
    </svg>
  );
}

function WorldGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
      <ellipse cx="8" cy="8" rx="2.6" ry="6" stroke="currentColor" strokeWidth="1.2" opacity=".85" />
      <path d="M2.3 6h11.4M2.3 10h11.4" stroke="currentColor" strokeWidth="1.2" opacity=".85" />
    </svg>
  );
}
