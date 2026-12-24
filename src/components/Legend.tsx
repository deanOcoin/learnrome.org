// the key. folded to a small chip until it's wanted, and only ever listing what is actually
// on the globe this year, so it reads as a description of the picture, not a catalogue

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { ControlStatus, RegionId } from '../types';
import type { Work } from '../data/works/types';
import { globeAvailable } from '../lib/places';
import { useExit } from '../lib/useExit';
import { KeyGlyph } from './ui';
import '../styles/chrome.css';

// the open key's head, its label for Rome and about eight rows: with less room than this (a
// phone with a path's bar above and the reading at half height gave it 125px, three rows) it
// opens over the foot of the screen instead, where it can be read
const ROOM_FOR_EIGHT = 232;

// whether a list has more than it shows, below or above. it scrolled with no sign that it did: the
// rows stopped at the foot as if that were all of them. read after every render (the rows change with
// the year) and as it scrolls or changes size
function useMoreBelow(ref: RefObject<HTMLElement | null>): string | undefined {
  // 'below', 'above', 'both', or nothing: which ends have rows out of sight
  const [more, setMore] = useState<string | undefined>(undefined);
  useLayoutEffect(() => {
    const el = ref.current;
    // folded: nothing is out of sight, and the next opening starts from that
    if (!el) return setMore(undefined);
    const read = () => {
      const below = el.scrollHeight - el.scrollTop - el.clientHeight > 2;
      const above = el.scrollTop > 2;
      setMore(below && above ? 'both' : below ? 'below' : above ? 'above' : undefined);
    };
    read();
    el.addEventListener('scroll', read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', read);
      ro.disconnect();
    };
  });
  return more;
}

const RAMP: { label: string; fill: string }[] = [
  { label: 'Roman core', fill: 'var(--color-status-core)' },
  { label: 'Province', fill: 'var(--color-status-provincial)' },
  { label: 'Client state', fill: 'var(--color-status-client)' },
  { label: 'Contested', fill: 'var(--color-status-contested)' },
];

// one entry per colour: a corpus rival and the world family it belongs to share a hue
// since: who wears the color from each year on, as the peoples it is named for leave the map or come
// under Rome's own colors or a rival's; null while those cover everyone who would wear it
type Power = { key: string; rival?: string; families: string[]; label: string; since?: [number, string | null][]; fill: string };
export const wearers = (p: Power, year: number) => (p.since?.filter(([from]) => year >= from).pop() ?? [0, p.label])[1];
export const POWERS: Power[] = [
  { key: 'carthage', rival: 'rival-carthage', families: ['carthage'], label: 'Phoenicia', since: [[-814, 'Carthage and Phoenicia'], [-332, 'Carthage'], [-149, null]], fill: 'var(--color-rival-carthage)' },
  { key: 'hellenistic', rival: 'rival-hellenistic', families: ['hellenistic'], label: 'Greek and Hellenistic', fill: 'var(--color-rival-hellenistic)' },
  { key: 'iranian', rival: 'rival-parthia', families: ['iranian'], label: 'Persia: Achaemenid, Parthian, Sasanian', fill: 'var(--color-rival-parthia)' },
  { key: 'celtic', rival: 'rival-celtic', families: ['celtic'], label: 'Celtic peoples', fill: 'var(--color-rival-celtic)' },
  { key: 'iberian', families: ['iberian'], label: 'Balearic islanders', since: [[-800, 'Iberians, Tartessos, Basques'], [-500, 'Iberians, Basques, Cynetes'], [-237, 'Basques, Cynetes, Balearic islanders'], [-153, 'Basques and Balearic islanders'], [-122, null]], fill: 'var(--color-world-iberian)' },
  { key: 'germanic', rival: 'rival-germanic', families: ['germanic'], label: 'Germanic peoples', fill: 'var(--color-rival-germanic)' },
  { key: 'steppe', rival: 'rival-steppe', families: ['steppe'], label: 'Peoples of the steppe', fill: 'var(--color-rival-steppe)' },
  { key: 'italic', families: ['italic'], label: 'Etruscans and Italic peoples', since: [[-396, 'Italic peoples, Ligurians, Veneti'], [-272, 'Ligurians, Veneti, Raeti, Sardinians'], [-238, 'Ligurians, Veneti, Raeti'], [-181, 'Ligurians and Raeti'], [-121, 'Raeti'], [-16, null]], fill: 'var(--color-world-italic)' },
  { key: 'balkan', families: ['balkan'], label: 'Thracians and Illyrians', since: [[-150, 'Thracians, Dacians, Illyrians'], [-26, 'Dacians and Illyrians'], [-16, 'Dacians'], [107, 'Free Dacians'], [470, 'Slavs']], fill: 'var(--color-world-balkan)' },
  { key: 'near-eastern', families: ['near-eastern'], label: 'Assyria and the old Near East', since: [[-609, 'Babylon and the old Near East'], [-539, 'Peoples of the Caucasus']], fill: 'var(--color-world-near-eastern)' },
  { key: 'nile', families: ['nile'], label: 'Egypt', since: [[-850, 'Egypt and Kush'], [-712, 'Kush'], [-664, 'Egypt and Kush'], [-525, 'Kush'], [-404, 'Egypt and Kush'], [-343, 'Kush'], [50, 'Kush and Aksum'], [351, 'Aksum and Nubia']], fill: 'var(--color-world-nile)' },
  { key: 'african', families: ['african'], label: 'Africa', fill: 'var(--color-world-african)' },
  { key: 'arabian', families: ['arabian'], label: 'Arabia', fill: 'var(--color-world-arabian)' },
  { key: 'indian', families: ['indian'], label: 'India', fill: 'var(--color-world-indian)' },
  { key: 'central-asian', families: ['central-asian'], label: 'Central Asia', fill: 'var(--color-world-central-asian)' },
  { key: 'chinese', families: ['chinese'], label: 'China', fill: 'var(--color-world-chinese)' },
  { key: 'east-asian', families: ['east-asian'], label: 'Korea, Japan, south-east Asia', fill: 'var(--color-world-east-asian)' },
  { key: 'americas', families: ['americas'], label: 'The Americas', fill: 'var(--color-world-americas)' },
  { key: 'oceanic', families: ['oceanic'], label: 'Australia and the Pacific', fill: 'var(--color-world-oceanic)' },
];

// the lines and the mark of what was built, and the rivers: each as the globe draws it
const LINES = {
  road: { label: 'Road', stroke: 'var(--color-road)', width: 1.8 },
  route: { label: 'Trade route', stroke: 'var(--color-route)', width: 1.8, dash: '4 3' },
  wall: { label: 'Frontier wall', stroke: 'var(--color-road)', width: 2.8, dash: '2.6 1.8' },
  river: { label: 'River', stroke: 'var(--color-river)', width: 1.6 },
} as const;

/** cool: a road or a wall in a year when none of them is Rome's, drawn as the globe draws it then */
function LineSwatch({ kind, cool = false }: { kind: keyof typeof LINES | 'work'; cool?: boolean }) {
  if (kind === 'work') {
    // the arch a work wears on the globe (labels.ts)
    return (
      <svg width="14" height="14" viewBox="-7 -7 14 14" className="swatch shrink-0" fill="none" stroke="var(--color-ink)" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
        <path d="M -4.2 4.6 V -0.4 A 4.2 4.2 0 0 1 4.2 -0.4 V 4.6 M -5.6 4.6 H -2.8 M 2.8 4.6 H 5.6" />
      </svg>
    );
  }
  const l = LINES[kind];
  return (
    <svg width="14" height="14" className="swatch shrink-0" aria-hidden="true">
      <path d={kind === 'river' ? 'M 0 9 C 4 3, 9 12, 14 5' : 'M 0 10 L 14 4'} fill="none" stroke={cool ? 'var(--color-route)' : l.stroke} strokeWidth={l.width} strokeDasharray={'dash' in l ? l.dash : undefined} strokeLinecap="round" />
    </svg>
  );
}

function Swatch({ fill, pattern }: { fill?: string; pattern?: 'hatch' | 'dots' | 'lost' | 'veil' }) {
  if (pattern === 'hatch') {
    return (
      <svg width="14" height="14" className="swatch shrink-0 overflow-hidden rounded-[4px]" aria-hidden="true">
        <rect width="14" height="14" rx="4" fill="var(--color-status-provincial)" />
        <path d="M -2 4 L 4 -2 M 0 14 L 14 0 M 10 16 L 16 10" stroke="var(--color-sea)" strokeWidth="2.4" />
      </svg>
    );
  }
  if (pattern === 'dots') {
    return (
      <svg width="14" height="14" className="swatch shrink-0 rounded-[4px]" aria-hidden="true">
        <rect width="14" height="14" rx="4" fill="var(--color-status-provincial)" />
        {[4, 10].flatMap((x) => [4, 10].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" fill="var(--color-sea)" />))}
      </svg>
    );
  }
  if (pattern === 'lost') {
    return (
      <svg width="14" height="14" className="swatch shrink-0" aria-hidden="true">
        <rect x="1" y="1" width="12" height="12" rx="2" fill="none" stroke="var(--color-status-lost-outline)" strokeWidth="1.5" strokeDasharray="3 2" />
      </svg>
    );
  }
  if (pattern === 'veil') {
    return <span className="swatch dlg-swatch legend-veil h-3.5 w-3.5 shrink-0 rounded-[4px]" aria-hidden="true" />;
  }
  // lit along its top (.dlg-swatch), so it reads as a chip of the globe
  return <span className="swatch dlg-swatch h-3.5 w-3.5 shrink-0 rounded-[4px]" style={{ background: fill }} aria-hidden="true" />;
}

interface Props {
  /** the year on the globe: which roads, routes and walls stand in it */
  year: number;
  control: Record<RegionId, ControlStatus>;
  /** world families on the globe this year */
  families: Set<string>;
  /** some of the planet is still beyond the Mediterranean world's knowledge */
  veiled: boolean;
  onAbout: () => void;
  /** room above the key's anchor, so the open key never runs under the top bar */
  maxH?: number;
  /** room beside the key's anchor, so the open key stops short of the globe buttons */
  maxW?: number;
  /** the theme filter's chip, on a dock too narrow for it beside the open key: it sits beside the
   *  folded key and at the top of the open one, so it never stacks up into the year caption */
  chip?: ReactNode;
  /** a sheet has opened over the app: the open key folds away rather than stand behind it */
  sheetUp?: boolean;
  /** whether it is open, which the app keeps: a phone's Back folds it */
  open: boolean;
  onOpen: (open: boolean) => void;
}

export default function Legend({ year, control, families, veiled, onAbout, maxH, maxW, chip, sheetUp = false, open, onOpen: setOpen }: Props) {
  // a sheet opened over it (the paths, search, a menu): the key is folded at once, so it is not
  // left open behind the sheet and found there when the sheet goes
  useEffect(() => {
    if (sheetUp && open) setOpen(false);
  }, [sheetUp, open, setOpen]);
  // what was built: the file the globe has fetched already, asked for as the key first opens.
  // where there is no globe there are no lines to explain
  const [works, setWorks] = useState<readonly Work[] | null>(null);
  useEffect(() => {
    if (!open || works || !globeAvailable()) return;
    let live = true;
    void import('../data/works').then(
      (m) => live && setWorks(m.WORKS),
      () => undefined
    );
    return () => {
      live = false;
    };
  }, [open, works]);
  // the kinds standing in the year, and whether any of each is Rome's: before 312 BCE the only
  // road is Persia's and for three centuries the only walls are China's, cool on the globe
  const built = useMemo(() => {
    const kinds = new Map<Work['kind'], boolean>();
    for (const w of works ?? []) {
      const here = (from: number, to?: number) => from <= year && (to == null || year <= to);
      if (w.kind === 'site' ? here(w.from, w.to) : w.stretches.some((s) => here(s.from, s.to))) kinds.set(w.kind, !!w.rome || !!kinds.get(w.kind));
    }
    return kinds;
  }, [works, year]);
  // folding plays the key out the way the sheets leave, and the chip comes back after it (never
  // on first paint: only once the key has been folded)
  const [folded, setFolded] = useState(false);
  const exit = useExit(() => {
    setOpen(false);
    setFolded(true);
  });
  const hideRef = useRef<HTMLButtonElement>(null);
  const showRef = useRef<HTMLButtonElement>(null);
  // Escape folds the open key, as it closes a sheet: unless a sheet is up, whose own it is
  const closeRef = useRef(exit.close);
  closeRef.current = exit.close;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('[aria-modal="true"]')) return;
      closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  // the button you pressed disappears as the key opens or folds; keep focus on its counterpart.
  // before paint, so focus never rests on the page for a frame. only when `open` really changes:
  // a has-run flag let StrictMode's second mount put focus on the chip as the page loaded
  const was = useRef(open);
  useLayoutEffect(() => {
    if (was.current === open) return;
    was.current = open;
    if (!document.activeElement || document.activeElement === document.body) (open ? hideRef : showRef).current?.focus();
  }, [open]);
  // the part that scrolls when the room is short, and the list of everyone else inside it
  const bodyRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const bodyMore = useMoreBelow(bodyRef);
  const listMore = useMoreBelow(listRef);
  // too little room above the anchor: laid over the foot of the screen (over the reading), so the
  // globe above stays in view while the key is read. decided as it opens and kept while it is
  // open, so a sheet moving under it never swaps one for the other mid-read
  const [over, setOver] = useState(false);
  // beside the globe with room to spare, the list of everyone else keeps to under a third of the
  // screen and scrolls on its own, so the lines under it stay in sight. where the room is short
  // enough that the key scrolls anyway, the list runs its length instead and the key scrolls as
  // one: a list that scrolls inside a list that scrolls is a trap for a finger. set once the key
  // is seen to scroll and kept until it folds (letting the list out only makes the key longer)
  const [whole, setWhole] = useState(false);
  // both are decided in the render that opens it, by its button or by the browser's Forward
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setOver(maxH != null && maxH < ROOM_FOR_EIGHT);
      setWhole(false);
    }
  } else if (bodyMore && !whole) setWhole(true);
  const oneScroll = over || whole;
  const present = useMemo(() => new Set(Object.values(control)), [control]);
  const powers = POWERS.filter((p) => ((p.rival && present.has(p.rival as ControlStatus)) || p.families.some((f) => families.has(f))) && wearers(p, year));
  const roman = RAMP.filter((_, i) => present.has((['core', 'provincial', 'client', 'contested'] as ControlStatus[])[i]));

  return (
    <div className="pointer-events-auto">
      {open ? (
        ((panel) => (over ? createPortal(panel, document.body) : panel))(
        <div
          ref={exit.ref}
          onAnimationStart={exit.onAnimationStart}
          onAnimationEnd={exit.onAnimationEnd}
          data-leaving={exit.leaving ? '' : undefined}
          // folding, it only stops taking the pointer. it isn't modal: made inert with focus on
          // Hide, it dropped focus to the page for the length of the exit
          className={`glass-strong plate-in flex flex-col overflow-hidden rounded-[6px] px-3.5 pt-2.5 text-[12px] leading-tight ${over ? 'key-over' : 'w-[min(300px,calc(100vw-24px))]'} ${exit.leaving ? 'pointer-events-none' : 'pointer-events-auto'}`}
          style={
            over
              ? undefined
              : {
                  maxHeight: maxH ? Math.max(72, maxH) : undefined,
                  // the notch insets come off the room too, since the key and the buttons both clear them.
                  // never narrower than 210, where the two columns of names still fit
                  width: maxW ? `max(210px, min(300px, calc(100vw - 24px), calc(${maxW}px - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px))))` : undefined,
                }
          }
          role="region"
          aria-label="Key to the globe"
        >
          {/* held to the 15px line the 10px label had. on a touch screen the head is a finger's
              height, its top in the plane's own padding, so Hide is a whole 44px target: its reach
              (.tap) was cut by the plane's edge to 27 */}
          <div className="flex shrink-0 items-center justify-between pointer-coarse:-mt-2.5 pointer-coarse:min-h-11">
            <span className="eyebrow leading-[15px]">Key</span>
            <button ref={hideRef} type="button" onClick={exit.close} className="btn-ghost tap rounded-full px-1.5 py-0.5 focus-visible:[outline-offset:-3px]! text-[12px] text-ink-dim hover:text-ink pointer-coarse:-mr-2 pointer-coarse:h-11 pointer-coarse:px-3" aria-label="Hide the key">
              Hide
            </button>
          </div>
          {/* everything under the head scrolls as one when the room is short, and fades at the foot
              while there is more below */}
          <div ref={bodyRef} className="key-scroll scroll-slim -mx-3.5 min-h-0 overflow-y-auto px-3.5 pb-3" data-more={bodyMore}>
          {chip && <div className="mt-2 flex">{chip}</div>}
          <div className="mt-2 text-[12px] font-medium text-ink-dim">Rome, brighter where its hold is firmer</div>
          <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {(roman.length ? roman : RAMP).map((s) => (
              <div key={s.label} className="flex items-center gap-1.5 text-ink">
                <Swatch fill={s.fill} />
                {s.label}
              </div>
            ))}
            {present.has('breakaway') && (
              <div className="flex items-center gap-1.5 text-ink">
                <Swatch pattern="hatch" />
                Breakaway
              </div>
            )}
            {present.has('transient') && (
              <div className="flex items-center gap-1.5 text-ink">
                <Swatch pattern="dots" />
                Held, briefly
              </div>
            )}
            {present.has('lost') && (
              <div className="flex items-center gap-1.5 text-ink">
                <Swatch pattern="lost" />
                Once Roman
              </div>
            )}
          </div>
          {powers.length > 0 && (
            <>
              <div className="mt-3 text-[12px] font-medium text-ink-dim">Everyone else</div>
              <div ref={listRef} className={`mt-1.5 space-y-1.5 ${oneScroll ? '' : 'key-scroll scroll-slim max-h-[30dvh] overflow-y-auto pr-1'}`} data-more={oneScroll ? undefined : listMore}>
                {powers.map((p) => (
                  <div key={p.key} className="flex items-center gap-1.5 text-ink">
                    <Swatch fill={p.fill} />
                    {wearers(p, year)}
                  </div>
                ))}
              </div>
            </>
          )}
          {works && (
            <>
              <div className="mt-3 text-[12px] font-medium text-ink-dim">Press a road, a wall or a river on the globe to see what it is</div>
              <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
                {(['road', 'route', 'wall'] as const)
                  .filter((k) => built.has(k))
                  .map((k) => (
                    <div key={k} className="flex items-center gap-1.5 text-ink">
                      <LineSwatch kind={k} cool={k !== 'route' && !built.get(k)} />
                      {LINES[k].label}
                    </div>
                  ))}
                <div className="flex items-center gap-1.5 text-ink">
                  <LineSwatch kind="river" />
                  {LINES.river.label}
                </div>
                {built.has('site') && (
                  <div className="flex items-center gap-1.5 text-ink">
                    <LineSwatch kind="work" />
                    Something built
                  </div>
                )}
              </div>
            </>
          )}
          {veiled && (
            <div className="mt-3 flex items-center gap-1.5 text-ink">
              <Swatch pattern="veil" />
              Not yet known to the Mediterranean world
            </div>
          )}
          <button type="button" onClick={onAbout} className="mt-3 text-left text-[12px] text-ink-dim underline decoration-line-bright/0 underline-offset-2 transition-colors hover:text-ink hover:decoration-line-bright">
            How to read the globe, and what it can’t tell you
          </button>
          </div>
        </div>
        )
      ) : (
        // marked so the shell can tell the folded key from the open one (a card keeps clear of it)
        <div className="flex items-end gap-2" data-key-folded="">
        <button
          ref={showRef}
          type="button"
          onClick={() => setOpen(true)}
          // an ivory mark and its name on the fade, as the globe's own buttons are: it was the last
          // boxed thing on the globe, and its 11px limestone word fell under 4.5:1 over the desert.
          // the halo (.key-fold) holds it on sand and snow; a finger's 44px on a touch screen
          className={`key-fold btn-ghost tap flex h-9 select-none items-center gap-1.5 rounded-[6px] pl-1 pr-2.5 pointer-coarse:h-11 pointer-coarse:pl-2 pointer-coarse:pr-3.5 ${folded ? 'key-return' : ''}`}
          aria-label="Open the key to the globe"
        >
          <KeyGlyph />
          <span className="whitespace-nowrap text-[12px] font-medium">Key</span>
        </button>
        {chip}
        </div>
      )}
    </div>
  );
}
