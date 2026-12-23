// the keyboard's shortcuts, as a list: every key and what it does, all on show at once. (it was a
// drawn keyboard, each key saying its use only under the pointer: fourteen things to hover over
// one at a time to learn what was there)

import { dockFor } from '../lib/useViewport';
import { useExit } from '../lib/useExit';
import { globeAvailable } from '../lib/places';
import { Veil, SheetHeader } from './ui';

interface Props {
  onClose: () => void;
}

interface Row {
  /** the keys to press, in order: more than one is held together */
  keys: string[];
  /** said aloud in place of a cap that is only a mark */
  say?: string;
  action: string;
  /** shown only where it works */
  only?: () => boolean;
}

const MAC = typeof navigator !== 'undefined' && /Mac|iP(hone|ad|od)/.test(navigator.platform);

// an arrow key's cap carries a drawn arrow: the type's own arrows came out about 5px tall
const ARROWS: Record<string, string> = { '→': 'M2 7h10M8.5 3.5 12 7l-3.5 3.5', '←': 'M12 7H2M5.5 3.5 2 7l3.5 3.5' };

const GROUPS: { name: string; rows: Row[] }[] = [
  {
    name: 'Through the story',
    rows: [
      // each line says what the key does in the app (useAppState's and the shell's key handlers):
      // on a path the arrows walk its stops, Shift lands on an era's first entry, and End is the
      // corpus's last entry by year (565 CE), which is not 1453
      { keys: ['→'], say: 'Right arrow', action: 'The next event, or the next stop on a path' },
      { keys: ['←'], say: 'Left arrow', action: 'The event before, or the stop before' },
      { keys: ['Shift', '→'], say: 'Shift and right arrow', action: 'The start of the next era' },
      { keys: ['Shift', '←'], say: 'Shift and left arrow', action: 'The start of the era before' },
      // useAppState's: a presenter's clicker sends these, and away from the reading they step as
      // the arrows do (in the reading they scroll it, as the note under the list says)
      { keys: ['Page Down'], action: 'As the right arrow' },
      { keys: ['Page Up'], action: 'As the left arrow' },
      { keys: ['Space'], action: 'Play through history, or pause' },
      { keys: ['Home'], action: 'The first entry, 1000 BCE' },
      { keys: ['End'], action: 'The last entry' },
    ],
  },
  {
    name: 'Reading',
    rows: [
      { keys: ['/'], say: 'Slash', action: 'Search for an event, a person, a place or a year' },
      // the one that works from a text field too (useAppState's, before its input check)
      { keys: [MAC ? '⌘' : 'Ctrl', 'K'], say: MAC ? 'Command K' : 'Control K', action: 'Search, even while typing' },
      { keys: ['B'], action: 'Switch between Short and Full' },
      { keys: ['R'], action: 'The rulers, and their stories' },
      // one at a time: help over the welcome closes to the welcome
      { keys: ['Esc'], say: 'Escape', action: 'Close what’s on top, or go back to where you were reading' },
      { keys: ['?'], say: 'Question mark', action: 'This list' },
    ],
  },
  {
    name: 'The globe',
    rows: [
      // the reader beside the globe (Reader.tsx); a phone's sheet has its own handle. with the
      // globe's keys, since it gives the globe the window: the two columns stay even
      { keys: ['H'], action: 'Fold the reading away, or bring it back', only: () => dockFor(window.innerWidth, window.innerHeight) === 'side' },
      { keys: ['F'], action: 'Center the globe on this event' },
      { keys: ['W'], action: 'Pull back to see the whole world' },
      { keys: ['N'], action: 'Turn north up and look straight down' },
      // the globe's own (Globe.tsx), so only where there is a globe
      { keys: ['T'], action: 'Compare with another year', only: globeAvailable },
      { keys: ['+'], say: 'Plus', action: 'Closer' },
      { keys: ['−'], say: 'Minus', action: 'Further away' },
      { keys: ['J'], action: 'Look further left' },
      { keys: ['L'], action: 'Look further right' },
      { keys: ['I'], action: 'Look further up' },
      { keys: ['K'], action: 'Look further down' },
      // useAppState's P. dropped where a page can't go full screen (an iPhone)
      { keys: ['P'], action: 'Full screen, for a projector', only: () => document.fullscreenEnabled },
    ],
  },
];

// ? opens this sheet and ? closes it, the same way Escape does (and, pressed while it leaves,
// keeps it). not from a text field, where the app never takes it for help either: it's a '?'
const isHelpKey = (e: KeyboardEvent) => e.key === '?' && !(e.target as Element | null)?.closest?.('input, textarea, select');

export default function ShortcutsHelp({ onClose }: Props) {
  const exit = useExit(onClose, isHelpKey);
  return (
    <Veil exit={exit} label="Keyboard shortcuts">
      <div
        className="dlg-sheet glass-strong plate-in sm:max-w-2xl lg:max-w-4xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dlg-head">
          <SheetHeader title="Keyboard shortcuts" subtitle="Everything you can do without the mouse." subtitleClassName="short-480:hidden" onClose={exit.close} />
        </div>

        {/* two columns where there is room: the story's keys and the reading's beside the globe's, the
            longest list. wider on a large screen, so most actions keep to one line and the whole
            list still fits a laptop's window */}
        <div className="dlg-body scroll-slim pt-5">
          <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {GROUPS.map((g, k) => (
              <section key={g.name} className={k === 2 ? 'sm:col-start-2 sm:row-span-2 sm:row-start-1' : 'sm:col-start-1'} aria-label={g.name}>
                <h2 className="eyebrow">{g.name}</h2>
                <dl className="mt-1.5">
                  {g.rows.filter((r) => !r.only || r.only()).map((r) => (
                    <div key={r.keys.join('+')} className="flex min-h-[32px] items-center gap-3 py-0.5">
                      <dt className={`flex ${k === 2 ? 'w-[66px]' : 'w-[84px]'} shrink-0 items-center gap-1`}>
                        {r.say && <span className="sr-only">{r.say}</span>}
                        {r.keys.map((c) => (
                          // a cap as it is drawn everywhere else a key is named; not a button, and
                          // unread where the words above say it better
                          <kbd key={c} aria-hidden={r.say ? true : undefined} className="keycap dlg-key tnum pointer-events-none flex h-7 min-w-7 items-center justify-center px-1.5 text-[12px] font-medium text-ink">
                            {ARROWS[c] ? (
                              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                                <path d={ARROWS[c]} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            ) : (
                              c
                            )}
                          </kbd>
                        ))}
                      </dt>
                      <dd className="text-[13px] leading-snug text-ink">{r.action}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>

          <p className="mt-5 text-[12px] leading-relaxed text-ink-dim">
            {/* true of the reading: with focus in it, these three scroll the entry (useAppState's readerKey) */}
            While the keyboard is in the reading, Space, Home, End, Page Up and Page Down move through the entry itself, as
            on any page. None of these are needed: almost everything has a button on screen too. With a mouse, drag the
            globe to spin it, scroll to come closer, and right-drag to tilt toward the horizon.
          </p>
        </div>
      </div>
    </Veil>
  );
}
