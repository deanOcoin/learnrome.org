// the one way back. whenever the reader shows anything but the reader's own place (a region's or a
// power's history, or an event reached by a link, the timeline or search), this row heads it:
// always in the same spot, always naming where it goes. one press puts the text and the globe back
// where they were, however many looks deep the reader had got. on a path the one way back from a
// wander is the path's bar, and this row stays away

import { useApp } from '../lib/useAppState';
import { formatYear } from '../types';
import { ReturnGlyph } from './ui';

// the row goes with the press, and focus would fall to the page (where Space plays the story). it
// goes to the reading, or at a phone's peek, where the reading is inert, to the sheet's own toggle
function keepFocus() {
  for (const sel of ['[data-reader-scroll]', '[data-sheet-toggle]', '[data-play]', '[data-menu]']) {
    const el = document.querySelector<HTMLElement>(sel);
    el?.focus({ preventScroll: true });
    if (el && document.activeElement === el) return;
  }
}

export default function WayBack({ className = '', compact = false, barHidden = false }: { className?: string; /** the folded reader's card: no room for the year */ compact?: boolean; /** the path's bar is off screen (a phone's sheet at full height) */ barHidden?: boolean }) {
  const app = useApp();
  const lookup = !!(app.selectedRegion || app.selectedPolity);
  if (!lookup && !app.away) return null;
  // wandered off a path, the path's own bar is already on screen saying 'Back to the path': a
  // second way back here, under another name, read as a second place to go back to. a region's or
  // a power's history still gets its row, on a path as anywhere: the bar says nothing of those
  // only where that bar is on screen and can take the reader back: it offers 'Back to the path'
  // only when the place left is one of the path's stops
  if (!lookup && !barHidden && app.tour && app.tourPos < 0 && app.tourSteps.includes(app.place)) return null;
  const to = app.events[app.place];
  if (!to) return null;
  const said = `Back to ${to.title}, ${formatYear(to.year)}`;
  return (
    <div className={`way-back flex shrink-0 items-center gap-1 ${className}`}>
      <button
        type="button"
        data-way-back=""
        onClick={() => {
          keepFocus();
          app.wayBack();
        }}
        aria-label={said}
        // a long title is cut short in a narrow reader: the whole of it on hover
        title={said}
        className="way-back-btn group flex min-h-[44px] min-w-0 flex-1 items-center gap-1.5 text-left text-[12.5px] font-medium text-accent"
      >
        <span className="way-back-arrow shrink-0">
          <ReturnGlyph size={12} />
        </span>
        {/* one line that wraps and shows only its first: the year goes to the hidden second line
            the moment the title needs its room, whole, never cut in half. the row asks nothing
            of the window's width or its own (it was a container query once, and a container has
            no width of its own: under the folded card it closed up to nothing) */}
        <span className="flex h-[18px] min-w-0 flex-wrap gap-x-1.5 overflow-hidden leading-[18px]">
          <span className="way-back-title max-w-full truncate">Back to {to.title}</span>
          {!compact && <span className="tnum whitespace-nowrap font-normal text-ink/70">· {formatYear(to.year)}</span>}
        </span>
      </button>
      {app.away && (
        // the reader would rather carry on from where they are: this becomes their place, and
        // the row goes. always in words: a close mark beside 'Back to' read as 'close this and
        // go back', which is the opposite of what it does
        <button
          type="button"
          onClick={() => {
            keepFocus();
            app.stayHere();
          }}
          title="Carry on from here, and forget the way back to where you were"
          className="way-back-stay tap flex min-h-[32px] shrink-0 items-center rounded-full px-2 text-[11.5px] font-medium text-ink/75 transition-colors [transition-duration:var(--dur-quick)] hover:text-ink"
        >
          Carry on here
        </button>
      )}
    </div>
  );
}
