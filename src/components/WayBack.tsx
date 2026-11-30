// the one way back. whenever the reader shows anything but the reader's own place (a region's or a
// power's history, or an event reached by a link, the timeline or search), this row heads it:
// always in the same spot, always naming where it goes. one press puts the text and the globe back
// where they were, however many looks deep the reader had got

import { useApp } from '../lib/useAppState';
import { formatYear } from '../types';
import { ArrowGlyph } from './ui';

// the row goes with the press, and focus would fall to the page (where Space plays the story). it
// goes to the reading, or at a phone's peek, where the reading is inert, to the sheet's own toggle
function keepFocus() {
  for (const sel of ['[data-reader-scroll]', '[data-sheet-toggle]', '[data-play]', '[data-menu]']) {
    const el = document.querySelector<HTMLElement>(sel);
    el?.focus({ preventScroll: true });
    if (el && document.activeElement === el) return;
  }
}

export default function WayBack({ className = '' }: { className?: string }) {
  const app = useApp();
  const lookup = !!(app.selectedRegion || app.selectedPolity);
  if (!lookup && !app.away) return null;
  const to = app.events[app.place];
  if (!to) return null;
  return (
    <div className={`way-back flex shrink-0 items-center gap-2 ${className}`}>
      <button
        type="button"
        data-way-back=""
        onClick={() => {
          keepFocus();
          app.wayBack();
        }}
        aria-label={`Back to ${to.title}, ${formatYear(to.year)}`}
        className="way-back-btn group flex min-h-[44px] min-w-0 flex-1 items-center gap-1.5 text-left text-[12.5px] font-medium text-accent"
      >
        <span className="way-back-arrow shrink-0">
          <ArrowGlyph dir="left" size={11} />
        </span>
        <span className="truncate">Back to {to.title}</span>
        <span className="tnum shrink-0 font-normal text-ink-dim">· {formatYear(to.year)}</span>
      </button>
      {app.away && (
        // the reader would rather carry on from here: this becomes their place, and the row goes
        <button
          type="button"
          onClick={() => {
            keepFocus();
            app.stayHere();
          }}
          title="Carry on from here instead"
          className="tap shrink-0 rounded-full px-2 py-1 text-[11.5px] font-medium text-ink-dim transition-colors [transition-duration:var(--dur-quick)] hover:text-ink"
        >
          Stay here
        </button>
      )}
    </div>
  );
}
