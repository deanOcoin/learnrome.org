// the globe as a React component. everything heavy (three.js, the region geometry, the world
// layer) arrives with this chunk, after the reading panel and timeline have painted

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { GlobeEngine, type LensAsk, type Pick, type RegionGeo, type RegionGlobe } from './engine';
import { LensStrip, TimeLens, noChange, relationOf, type LensTick } from './TimeLens';
import { onLensRequest, setLensOffer, setLensOpen } from '../lib/lensBridge';
import { LENS_KM, changedHere, lensBetween, lensCaveats, lensDefault, lensDiff, lensLine, lensState, stateInYear, type LensDeps, type LensRule, type LensState, type RegionShapes } from '../lib/lens';
import { km } from '../lib/placeCandidates';
import { motionOK } from '../lib/motion';
import { useViewport } from '../lib/useViewport';
import { World, type CompiledWorld } from './world';
import { useWorldNotesState, wantWorldNotes } from '../lib/worldNotes';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import { STATUS_LABEL, formatEventRange, formatYear, type ControlStatus, type RegionId, type RomeEvent } from '../types';
import { reachBeyond, type Insets } from './camera';
import { angleBetween, inPolygon, toVec, type LonLat } from './geo';
import { ON_THE_GLOBE_ID, type CardTarget } from '../lib/globeCard';
import { cardFor, cardSaid, cardPosition, natureCard, workCard, workInPlaceCard, type Card, type CardFit } from './card';
import { handBack } from './story';
import { sitesIn, stands } from './works';
import type { GlobeStoryPort } from './storyTypes';
import type { Work } from '../data/works/types';
import type { Feature, River } from '../data/terrain/types';
import { buildControlTimeline } from '../lib/resolveControl';
import { eventPlace, threadEnds } from '../lib/eventPlace';
import { loadEraProse, peekProse } from '../lib/prose';
import { reportThreadAt, reportWandered, threadNow, useNamed, usePointed, useThread, useWandered } from '../lib/landing';
import { gapPhrase } from '../lib/timeWords';
// the names' treatments the engine decides by the ground under them (gl-ground), with the globe's chunk
import '../styles/names.css';

export interface GlobeHandle {
  /** turn to a point; with `describe`, raise that place's or zone's card when the camera lands */
  flyTo: (at: [number, number], distance?: number, describe?: CardTarget) => void;
  /** fly to hold these places in the free area together */
  frame: (points: [number, number][]) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  /** a step's turn from the keyboard, in screen directions: 1, 0 looks further right */
  turn: (dx: number, dy: number) => void;
  northUp: () => void;
  frameEvent: () => void;
  home: () => void;
  /** fly to the empire at its widest, Britain to Mesopotamia, held in the free area (the opening, while Rome grows) */
  frameEmpire: () => void;
  /**
   * the way a ruler's story drives this globe; null until the globe is ready. while a story has
   * it (begin to end) the globe stands aside: the app's props wait, a hand on it does nothing,
   * and at the end it takes the app's picture back
   */
  story: () => GlobeStoryPort | null;
}

export interface GlobeProps {
  event: RomeEvent;
  events: RomeEvent[];
  control: Record<RegionId, ControlStatus>;
  lastChanged: Partial<Record<RegionId, number>>;
  changed: RegionId[];
  selectedRegion: RegionId | null;
  selectedPolity: string | null;
  insets: Insets;
  /** dim what the Mediterranean world hadn't heard of yet */
  veil?: boolean;
  /** chrome floating over the globe that names should keep clear of */
  avoid?: { x: number; y: number; w: number; h: number }[];
  onSelectRegion: (id: RegionId | null) => void;
  onSelectPolity: (id: string | null) => void;
  /** an event tied to the open one was pressed at its place on the globe */
  onOpenEvent?: (id: string) => void;
  /** the reader moved the view by hand (called for every such move: keep it cheap) */
  onExplore?: () => void;
  /** the globe could not start; the shell shows its fallback */
  onFailed?: () => void;
  /** the webgl context went away; it may come back (onRestored), or the page gives up */
  onLost?: () => void;
  onRestored?: () => void;
  onWorld?: (w: World) => void;
  /** a new event's camera flight is planned: it lands this many ms from now (0 for no flight) */
  onLanding?: (msFromNow: number) => void;
  /** insets of the area a card may cover: clear of the top bar, the reader, the timeline dock, the globe's buttons and the phone's sheet */
  cardRoom?: Insets;
  /** the folded key at the foot of the globe, in cardRoom's frame (its foot an inset like cardRoom's, h its height): a card that would lie over it goes above it */
  cardKey?: KeyBox;
  /** words for the app's live region (the globe is an image to a screen reader) */
  onSay?: (text: string) => void;
  /** a first visit's opening: the planet whole rather than the event */
  opening?: boolean;
  /** the first frame is up and the curtain lifting */
  onReady?: () => void;
  /**
   * the camera is not the event's for now (Rome growing behind the opening): a new event changes
   * the map and flies nowhere, and its markers and journeys are not drawn. when it ends and the map goes back to the event it left, there is
   * no flight either: the camera rests where it is, or stays in the hand that stopped it
   */
  still?: boolean;
}

interface Tip {
  x: number;
  y: number;
  pick: Pick;
  /** raised by a press or on arrival: stays until something puts it away, a pointer passing over empty ground leaves it */
  held: boolean;
  /** how much a place's or a zone's card says: steps down while it is taller than its room */
  fit: CardFit;
  /** a city's card pressed again: which of the works standing there it shows now, counted from 1 (0 or absent, the city itself) */
  sub?: number;
  /** set when even the barest card had no room above the key: placed as if there were no key,
   *  for as long as the room and the key it was decided against stay as they were */
  keyless?: { room: Insets; key: KeyBox };
}

type KeyBox = { left: number; right: number; bottom: number; h: number };

// events that come quicker than this are someone passing through (a drag along the timeline, a
// held key): the map keeps up with each, whole, and the camera sets off for the one they rest on.
// it used to begin a flight for every event passed, none of which got anywhere, and ask for each
// place's imagery on the way. a flight already under way is left to land: stopping it dead showed
// as a jolt, and after two quick presses as a camera that froze before going on. the same measure
// as useStepCadence's 'fast'
const PASSING_MS = 350;

const samePick = (a: Pick, b: Pick) => a.kind === b.kind && ('id' in a ? a.id : '') === ('id' in b ? b.id : '');
const FITS: CardFit[] = ['full', 'short', 'bare'];

/** what was built and the land's own names, for the cards: they come once the globe is up */
interface Lore {
  works: readonly Work[];
  work: ReadonlyMap<string, Work>;
  nature: ReadonlyMap<string, River | Feature>;
}
const NO_LORE: Lore = { works: [], work: new Map(), nature: new Map() };

const Globe = forwardRef<GlobeHandle, GlobeProps>(function Globe(props, ref) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GlobeEngine | null>(null);
  const worldRef = useRef<World | null>(null);
  const [ready, setReady] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  const [tip, setTip] = useState<Tip | null>(null);
  const [lore, setLore] = useState(NO_LORE);
  const loreNow = useRef(lore);
  loreNow.current = lore;
  // the tied event under the pointer, whose thread the globe draws as its row in the reading would
  const tieAt = useRef<string | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  // the card showing, for the engine's callbacks (which outlive any one render)
  const tipNow = useRef(tip);
  tipNow.current = tip;
  // the card that was up as a press began: the press itself puts every card away, so a press on
  // the same city again has to be told from a first one by what it found
  const downTip = useRef<Tip | null>(null);
  /** the card that came on arrival and is still to be said */
  const sayRef = useRef<Pick | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  // the time lens: where it is on screen and which state of the map it shows (an entry's, in a
  // year: lens.ts). the engine draws the glass, TimeLens holds the rim and the strip says what differs
  const [lens, setLens] = useState<LensAt | null>(null);
  const lensRef = useRef(lens);
  lensRef.current = lens;
  // 0 to 1 while it grows out of the entry's place, 1 once open
  const [grow, setGrow] = useState(1);
  // a hand or the keyboard is on the lens: the globe's own cards stay down
  const lensHeld = useRef(false);
  // the entry a swap of the two years opened: the camera stays with the lens rather than fly to it
  const swapTo = useRef<string | null>(null);
  // a swap under way: the entry it opened, until the event prop brings it (the glass holds till then)
  const swapping = useRef<{ id: string; at: number } | null>(null);
  // the region outlines as lens.ts reads them (what setRegions was given)
  const regionsRef = useRef<RegionShapes | null>(null);
  const [hostSize, setHostSize] = useState({ w: 1, h: 1 });
  // the reading is a sheet under the map (a phone, a tablet upright, a short window): it drops to its
  // peek as the lens opens, so the glass waits for that and the map follows the glass, at any width.
  // the shell's own rule (useViewport), never the user agent
  const sheetDock = useRef(false);
  sheetDock.current = useViewport().dock === 'bottom';
  // the world layer has come: the lens can compare powers, places and how much was known
  const [worldIn, setWorldIn] = useState(false);
  const lensDeps = (): LensDeps | null => (regionsRef.current ? { regions: regionsRef.current, world: worldRef.current, works: loreNow.current.works } : null);
  /** the ground under a lens and how far its rim reaches, km; null off the planet. `ground`: the ground under a point of the screen, the camera's own by default */
  const lensGeo = (v: { x: number; y: number; r: number }, ground?: (x: number, y: number) => LonLat | null) => {
    const engine = engineRef.current;
    if (!engine) return null;
    const g = ground ?? ((x: number, y: number) => engine.groundAt(x, y));
    const c = g(v.x, v.y);
    if (!c) return null;
    const edge = g(v.x + v.r, v.y) ?? g(v.x - v.r, v.y) ?? g(v.x, v.y - v.r) ?? g(v.x, v.y + v.r);
    return { center: c, radiusKm: Math.max(40, Math.round((edge ? km(c, edge) : LENS_KM) / 10) * 10) };
  };
  /**
   * the entry's own lens: the state lens.ts chooses and its circle, centered on the land that
   * changed inside it and fitted to that land (an authored pair keeps its own circle). the reading's
   * row is offered from this and the glass opens on it, so the two always say the same year
   */
  const lensChoice = (k: number, i: number, deps: LensDeps): { state: LensState; center: LonLat; radiusKm: number; pair: LensAt['pair'] } | null => {
    const P = propsRef.current;
    const c = lensDefault(k, deps);
    if (!c) return null;
    const state = { index: c.index, year: c.year };
    let center: LonLat = [c.center[0], c.center[1]];
    let radiusKm = c.radiusKm;
    if (fitsChanged(c.rule)) {
      const d = lensDiff(i, state, center, radiusKm, deps);
      const fit = changedFit(center, radiusKm, d.territory.filter((t) => t.share > 0).map((t) => t.region), deps.regions);
      if (fit) ({ center, radiusKm } = fit);
    }
    const pair = c.rule === 'authored' && c.line && P.events[k] ? { event: P.events[k].id, index: c.index, year: c.year, at: center, line: c.line } : undefined;
    return { state, center, radiusKm, pair };
  };
  /** where the first land an entry's own change moved is named (Pompey's East for an entry with no one place); null where it moved none */
  const ownChangeAt = (k: number): LonLat | null => {
    const P = propsRef.current;
    const e = P.events[k];
    if (!e || k <= 0) return null;
    const tl = buildControlTimeline(P.events);
    const a = tl.stateAt(k - 1);
    const b = tl.stateAt(k);
    const id = (Object.keys(e.control ?? {}) as RegionId[]).find((r) => a[r] !== b[r] && REGION_META[r]);
    return (id && REGION_META[id]?.labelAnchor) || null;
  };
  /** the states of the map that change something inside a circle: the rim's ticks */
  const ticksAt = (center: LonLat, radiusKm: number): LensTick[] => {
    const deps = lensDeps();
    const P = propsRef.current;
    if (!deps) return [];
    const at = new Map(P.events.map((e, k) => [e.id, k]));
    return lensBetween(0, P.events.length - 1, center, radiusKm, deps)
      .map((id) => at.get(id))
      .filter((k): k is number => k != null)
      .map((k) => ({ index: k, year: P.events[k].year }));
  };
  const lensFor = (ask: (LensAsk & { keep?: LensKeep }) | null): LensAt | null => {
    const host = hostRef.current;
    const engine = engineRef.current;
    const deps = lensDeps();
    if (!ask || !host || !engine || !deps) return null;
    const P = propsRef.current;
    const w = host.clientWidth;
    const h = host.clientHeight;
    const ins = P.insets;
    const free = { l: ins.left, r: w - ins.right, t: ins.top, b: h - ins.bottom };
    // a phone on its side: the screen's year block stands over the top of the map, and the glass
    // keeps clear of it (read from the page, so the globe never imports the shell). the whole block
    // with the strip's air, as the strip measures it: the year's own line alone left the era and the
    // ruler under it beneath the glass at 667x375
    let block: ScreenBox | null = null;
    if (h < 500 && w > h) {
      const cap = document.querySelector('.stage-caption');
      const cs = cap && getComputedStyle(cap);
      const seen = !!cs && cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0';
      block = yearBlock(seen ? wordsBox(cap!) : null, host.getBoundingClientRect(), free);
    }
    const fw = Math.max(1, free.r - free.l);
    const narrow = fw < 600;
    // a path's bar over the top of the map: the glass and its readout keep below it (at 1280x800
    // the glass's top went under it, readout and all); a bar low on the screen is not in the way
    // (the one shown: a story's offer shares the class and may be in the page unseen)
    let barBottom = 0;
    for (const el of document.querySelectorAll('.path-bar')) barBottom = Math.max(barBottom, el.getBoundingClientRect().height > 0 ? el.getBoundingClientRect().bottom : 0);
    if (barBottom > 0) {
      const b = Math.round(barBottom - host.getBoundingClientRect().top + 8);
      if (b > free.t && b < (free.t + free.b) / 2) free.t = b;
    }
    const i = Math.max(0, P.events.findIndex((e) => e.id === P.event.id));
    const k = ask.event ? P.events.findIndex((e) => e.id === ask.event) : i;
    // the camera may still be gliding into the free area the chrome has just set (a phone's sheet
    // dropping to its peek as the lens opens): everything is measured where the ground will be once
    // it has, so the glass is placed on the ground it will show
    const sh = settleShift(engine.cam.insets, P.insets, w, h);
    const scr = (at: LonLat) => {
      const q = engine.screenOf(at);
      return q ? { x: q.x + sh.x, y: q.y + sh.y } : null;
    };
    const own = !ask.at && ask.x == null;
    let center: LonLat | null = null;
    let radiusKm = LENS_KM;
    let state: LensState | null = null;
    // an authored pair's own sentence, kept with the glass for as long as it sits on the pair's place
    let pair: LensAt['pair'] = undefined;
    // the entry's own: over the land its change touched, on the state before it (lensChoice)
    const k0 = k < 0 ? i : k;
    // an entry with no place of its own opens only on a real change, never on a century back
    const placeless = own && !eventPlace(P.events[k0]);
    if (own) {
      const c = lensChoice(k0, i, deps);
      if (c) ({ center, radiusKm, state, pair } = c);
      // lens.ts chose nothing: the entry's own ground where it has any (its place, or the first land
      // its own change moved), not whatever is mid-screen (the Twelve Tables opened over Athens)
      else if (!ask.keep) center = eventPlace(P.events[k0])?.at ?? ownChangeAt(k0);
    }
    // the second look, once the camera has brought the ground under where the glass goes
    if (ask.keep) ({ state, radiusKm, pair } = ask.keep);
    if (ask.at) center = ask.at;
    else if (ask.x != null && ask.y != null) center = engine.groundAt(ask.x - sh.x, ask.y - sh.y);
    if (!center) center = engine.groundAt((free.l + free.r) / 2 - sh.x, (free.t + free.b) / 2 - sh.y);
    if (!center) return null;
    if (ask.year != null) state = stateInYear(ask.year);
    if (ask.index != null) state = lensState(ask.index);
    if (!state) {
      // the last change to the ground here before the year on screen, else about a century back
      // (there is no year 0: a century before 50 CE is 51 BCE), never before the map's first year
      const s = fallbackState(i, P.event.year, ticksAt(center, radiusKm).filter((t) => t.index <= i && t.index > 0), placeless);
      // nothing earlier to hold up here: said, and the glass stays shut (the first stop of the first
      // path opened on 1100 BCE, a year the map does not have, with nothing in it)
      if (typeof s === 'string') {
        P.onSay?.(`${s}.`);
        return null;
      }
      state = s;
    }
    // on screen: where the ground is, if that is in the free area; else the free area's middle
    const p = scr(center);
    const inFree = (q: { x: number; y: number } | null) => !!q && q.x > free.l && q.x < free.r && q.y > free.t && q.y < free.b;
    const at = inFree(p) ? p! : { x: (free.l + free.r) / 2, y: (free.t + free.b) / 2 };
    // the rim's reach in px: the ground radiusKm north of the centre, on screen
    const north = scr([center[0], Math.min(89, center[1] + radiusKm / 111.2)]);
    const px = north && p ? Math.hypot(north.x - p.x, north.y - p.y) : 200;
    const fh = Math.max(1, free.b - free.t);
    let r = Math.round(
      ask.r ??
        (narrow
          ? Math.min(fw * 0.47, fh * 0.4, Math.max(fw * 0.45, px))
          : Math.min(320, Math.max(140, px), fh * 0.36, fw * 0.36))
    );
    let x = fw > 2 * r + 16 ? Math.min(free.r - r - 8, Math.max(free.l + r + 8, at.x)) : (free.l + free.r) / 2;
    // on a wide map the strip stands beside the glass when it fits neither under nor over it: the
    // glass is no wider than leaves its narrow column (160 px and the gap) on one side
    if (!narrow && ask.r == null) {
      const side = Math.max(free.r - 8 - x, x - (free.l + 8)) - 14 - 160;
      if (side < r) r = Math.max(140, Math.round(side));
    }
    let y = fh > 2 * r + 16 ? Math.min(free.b - r - 8, Math.max(free.t + r + 8, at.y)) : (free.t + free.b) / 2;
    // the year block over a phone's map on its side is in the way only where the glass meets it: the
    // glass steps right of it, else below it, and is made smaller only where neither fits (it covers
    // a corner, and keeping the whole map's top clear of it halved the glass)
    if (block && Math.hypot(Math.min(block.r, Math.max(block.l, x)) - x, Math.min(block.b, Math.max(block.t, y)) - y) < r + 4) {
      if (block.r + r + 8 <= free.r - r - 8) x = Math.round(block.r + r + 8);
      else if (block.b + 4 + r <= free.b - r - 8) y = Math.round(block.b + 4 + r);
      else {
        // smaller, beside the words or below them, whichever leaves the larger glass
        const beside = Math.floor((free.r - block.r - 16) / 2);
        const below = Math.round((free.b - 8 - (block.b + 4)) / 2);
        if (beside >= below && beside >= 40) {
          r = beside;
          x = Math.round(block.r + r + 8);
          y = Math.min(free.b - r - 8, Math.max(free.t + r + 8, y));
        } else {
          r = Math.max(40, below);
          y = Math.round(block.b + 4 + r);
        }
      }
    }
    // on a phone the strip can only go under the glass: where the map is tall enough, the glass sits
    // up enough to leave it room, but never back over the year block it stepped below (at 667x375 it
    // went up over the era and the ruler). a tablet's map is wide: its strip goes under, over or beside
    if (narrow && fh > 2 * r + 16 && free.b - (y + r) < LENS_STRIP_ROOM) {
      const up = Math.max(y - r * 0.5, Math.min(y, free.b - r - LENS_STRIP_ROOM), free.t + r + 8);
      if (!block || Math.hypot(Math.min(block.r, Math.max(block.l, x)) - x, Math.min(block.b, Math.max(block.t, up)) - up) >= r + 4) y = up;
    }
    // and the map moves with it: the camera brings the place under the glass, so the ground compared
    // is the ground the entry is about (a phone's width, or a sheet under the map at any width; beside
    // the reading the glass is on its place already, or held off the reading's edge)
    const shift = mapFollows(sheetDock.current, fw) && p && inFree(p) ? { x: Math.round(x - p.x), y: Math.round(y - p.y) } : { x: 0, y: 0 };
    const ground = (gx: number, gy: number) => engine.groundAt(gx - shift.x - sh.x, gy - shift.y - sh.y);
    // it never opens on nothing: what the glass will show once the camera has settled
    const geo = lensGeo({ x, y, r }, ground);
    const shows = !!geo && lensDiff(i, state, geo.center, geo.radiusKm, deps).layers.length > 0;
    // the ground asked for is off the free area, or the entry's own circle is not what the glass would
    // show (it covers less ground at this zoom): the camera brings the circle under the glass first,
    // and the glass opens once it has landed. for the entry's own lens the circle fills the glass,
    // so the lens opens on the year the reading's row offered, with what differs inside it
    if (!ask.placed && (!inFree(p) || (own && !shows))) {
      const v = engine.view();
      let to: LonLat = center;
      let distance = v.distance;
      if (own) distance = engine.cam.distanceForArc((radiusKm * 1.04) / 6371, r);
      else {
        const mid = scr(v.lonlat);
        // the ground that will sit where the view's middle is once the place stands at (x, y)
        const aim = p && mid ? engine.groundAt(mid.x + p.x - x - sh.x, mid.y + p.y - y - sh.y) : null;
        to = aim ?? center;
      }
      // the lens's own flight, not the reader's: the entry's look is over, the way back stays as it was
      looked.current = null;
      engine.flyTo({ target: toVec(to[0], to[1]), distance, heading: v.heading, tilt: v.tilt });
      const wait = Math.max(0, engine.landsAt() - performance.now());
      lensPending.current = true;
      const c = center;
      const s = state;
      const askedOn = P.event.id;
      pendingAsk.current = window.setTimeout(() => {
        if (engineRef.current !== engine || !lensPending.current) return;
        // the reader has moved on during the flight: the lens was for the entry they left
        if (propsRef.current.event.id !== askedOn) return closeLensRef.current();
        lensPending.current = false;
        finishLensRef.current(lensForRef.current({ ...ask, at: c, placed: true, r: own ? r : ask.r, keep: { state: s, radiusKm, pair } }));
      }, wait + 40);
      return null;
    }
    if (!shows) {
      P.onSay?.(`${noChange(state.year, P.event.year)}.`);
      return null;
    }
    // it grows out of the entry's place, where it is on screen now
    const place = eventPlace(P.event)?.at;
    const from = (place && engine.screenOf(place)) || { x, y };
    return { x, y, r, index: state.index, year: state.year, fx: from.x, fy: from.y, pair, shift: shift.x || shift.y ? shift : undefined };
  };
  const lensForRef = useRef(lensFor);
  lensForRef.current = lensFor;
  // what had the keyboard when the lens was asked for: it has it back when the lens closes
  const lensOpener = useRef<HTMLElement | null>(null);
  /** open a lens, growing out of the entry's place (at once under reduced motion) */
  const openLens = (l: LensAt | null) => {
    setLens(l);
    setGrow(l && motionOK() ? 0 : 1);
  };
  const openLensRef = useRef(openLens);
  openLensRef.current = openLens;
  // a lens asked for and not open yet: waiting for a phone's sheet to drop, or for the camera to
  // bring its ground under the glass
  const lensPending = useRef(false);
  const pendingAsk = useRef(0);
  /** the lens asked for is placed (or not): open it with the keyboard in it, or say it stays shut */
  const finishLens = (l: LensAt | null) => {
    if (lensPending.current) return;
    openLensRef.current(l);
    if (l) requestAnimationFrame(() => document.querySelector<HTMLElement>('.time-lens')?.focus({ preventScroll: true }));
    else if (!lensRef.current) setLensOpen(false);
  };
  const finishLensRef = useRef(finishLens);
  finishLensRef.current = finishLens;
  /**
   * open the lens asked for. where the reading is a sheet (a phone, a tablet upright) it drops to its
   * peek as the lens opens and the map grows under it, so the glass is placed once that has settled:
   * measured while the sheet was up, the entry's place moved down under a glass that stayed (Dacia's
   * glass over the Baltic on an upright tablet, where the map is wider than a phone's)
   */
  const askLens = (ask: LensAsk & { keep?: LensKeep }) => {
    window.clearTimeout(pendingAsk.current);
    lensPending.current = false;
    const engine = engineRef.current;
    const host = hostRef.current;
    if (!engine || !host) return;
    if (!lensRef.current) lensOpener.current = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    const P = propsRef.current;
    if (lensRef.current || !mapFollows(sheetDock.current, host.clientWidth - P.insets.left - P.insets.right)) return finishLens(lensForRef.current(ask));
    // the map's first state has nothing earlier to hold up: said at once, and a phone's sheet is
    // left where it was rather than dropped for a glass that will not open
    const deps = lensDeps();
    const k = P.events.findIndex((e) => e.id === (ask.event ?? P.event.id));
    if (!ask.at && ask.x == null && ask.index == null && ask.year == null && deps && k >= 0 && k <= stateInYear(LENS_SPAN[0]).index && !lensDefault(k, deps)) {
      P.onSay?.(`${NOTHING_EARLIER}.`);
      return;
    }
    setLensOpen(true);
    lensPending.current = true;
    const t0 = performance.now();
    let key = JSON.stringify(P.insets);
    let since = t0;
    const askedOn = P.event.id;
    const tick = () => {
      if (engineRef.current !== engine || !lensPending.current) return;
      if (propsRef.current.event.id !== askedOn) return closeLensRef.current();
      const now = performance.now();
      const ins = propsRef.current.insets;
      const k = JSON.stringify(ins);
      if (k !== key) {
        key = k;
        since = now;
      }
      // the chrome has had its say (nothing new for a moment) and the camera has nearly caught up
      const s = settleShift(engine.cam.insets, ins, host.clientWidth, host.clientHeight);
      if ((now - since >= 120 && Math.hypot(s.x, s.y) < 6) || now - t0 > 1500) {
        lensPending.current = false;
        return finishLens(lensForRef.current(ask));
      }
      pendingAsk.current = window.setTimeout(tick, 32);
    };
    pendingAsk.current = window.setTimeout(tick, 32);
  };
  const askLensRef = useRef(askLens);
  askLensRef.current = askLens;
  /** close the lens, or let go of one still being placed */
  const closeLens = () => {
    window.clearTimeout(pendingAsk.current);
    const was = lensPending.current;
    lensPending.current = false;
    setLens(null);
    if (was && !lensRef.current) setLensOpen(false);
  };
  const closeLensRef = useRef(closeLens);
  closeLensRef.current = closeLens;
  // the event last put on the globe: a story that ends on another one frames that instead
  const lastEvent = useRef<string | null>(null);
  // the event the globe showed when `still` began: going back to it when still ends is no flight
  const stillFrom = useRef<string | null>(null);
  // when the event last changed, and the look at it that waits for the reader to rest there
  const steppedAt = useRef(-Infinity);
  const restTimer = useRef(0);
  // false while events go by faster than anyone reads them: what belongs to one entry alone (its
  // tied events' marks, the names its text picks out) waits for the one the reader rests on
  const [rested, setRested] = useState(true);
  const changedAt = useRef(-Infinity);
  // the row of 'What led here' or 'What came of it' the reader is on, as a line from the cause's
  // place to its effect's: only where both have a place, and not the same one. read as things
  // stand, so the story's end (set up once, with the engine) can ask for it too
  const thread = useThread();
  const threadLine = () => {
    const { event, events, still } = propsRef.current;
    const id = threadNow()?.id;
    const other = id && !still ? events.find((e) => e.id === id) : undefined;
    const ends = other && threadEnds(event, other);
    if (!ends) return null;
    const { here, there } = ends;
    const [from, to] = event.connects?.includes(other.id) ? [there.at, here.at] : [here.at, there.at];
    // an end placed by its region is marked as a tie is, so its name and year read as a place's
    // and a date, not as the region's own name in capitals
    return { from, to, at: there.at, text: there.said, mark: there.mark ?? 'tie', id: other.id };
  };

  // what the camera last framed for the entry, while the camera is still on it: null once anything
  // else has moved it (a hand, a link, a button, a story, the opening's planet)
  const looked = useRef<string | null>(null);
  const lookAt = (engine: GlobeEngine, e: RomeEvent, changed: RegionId[], instant = false) => {
    const pts = focusPoints(e, changed, loreNow.current.works, worldRef.current, regionsRef.current);
    // the first stop is about one river crossing: the camera goes down to it, not out to Latium
    if (e.id === FIRST_STOP) engine.frame([TIBER_CROSSING], { min: FIRST_STOP_DISTANCE, max: FIRST_STOP_DISTANCE, instant });
    else if (pts.length) engine.frame(pts, { min: 0.3, instant });
    else engine.home(instant);
    looked.current = `${e.id} ${pts.join(' ')}`;
  };
  // what the entry's look takes in came later (its road, the world's cities, its own text): framed
  // again with it, unless something has moved the camera off the entry since
  const lookAgain = () => {
    const engine = engineRef.current;
    const P = propsRef.current;
    if (!engine || engine.storyActive || P.still || P.opening || !looked.current?.startsWith(`${P.event.id} `)) return;
    const pts = focusPoints(P.event, P.changed, loreNow.current.works, worldRef.current, regionsRef.current);
    if (`${P.event.id} ${pts.join(' ')}` !== looked.current) lookAt(engine, P.event, P.changed);
  };

  // one engine for the life of the component
  useEffect(() => {
    const host = hostRef.current;
    const labels = labelRef.current;
    if (!host || !labels) return;
    let alive = true;
    // a story has the globe: nothing the app shows on it (cards, hover, a selection, the reader
    // wandering off) comes from it until the story ends
    const quiet = () => engineRef.current?.storyActive === true;
    const engine: GlobeEngine = new GlobeEngine(host, labels, {
      hover: (h, pressed) => {
        if (quiet()) return;
        // the lens in a hand or holding the keyboard: no card comes up under it
        if (lensHeld.current) return void setTip((t) => (t?.held ? t : null));
        const tie = h?.pick.kind === 'tie' ? h.pick.id : null;
        if (tie !== tieAt.current) {
          tieAt.current = tie;
          reportThreadAt(tie);
        }
        // a pointer over the globe is someone about to ask what something is: the words the
        // cards say come now, ahead of the first card (they are a file of their own, see
        // worldNotes.ts). someone who never touches the globe never fetches them
        if (h) wantWorldNotes(worldRef.current);
        if (h && h.pick.kind !== 'land' && h.pick.kind !== 'sea' && h.pick.kind !== 'mark') {
          // something with a card of its own under the pointer takes the place of whatever shows,
          // except the very thing a held card already describes (its name stays under the card)
          const now = tipNow.current;
          // (kept through a pointer's own reports: the press is told 300 ms after it lifts, and a
          // mouse that drifts meanwhile reports the same city again)
          const was = pressed ? downTip.current : null;
          if (pressed) downTip.current = null;
          // a city pressed while its card is up: the works standing in it, one card to a press, and
          // round to the city again
          if (was && h.pick.kind === 'place' && samePick(was.pick, h.pick)) {
            const n = sitesIn(loreNow.current.works, propsRef.current.event.year).inPlace.get(h.pick.id)?.length ?? 0;
            if (n) return setTip({ ...h, held: false, fit: 'full', sub: ((was.sub ?? 0) + 1) % (n + 1) });
          }
          if (now?.held && samePick(now.pick, h.pick)) return;
          if (now?.held) engineRef.current?.cancelCard();
          setTip({ ...h, held: false, fit: 'full', sub: now && samePick(now.pick, h.pick) ? now.sub : 0 });
        } else setTip((t) => (t?.held ? t : null));
      },
      card: (c, by) => {
        if (quiet() && c) return;
        if (!c) {
          setTip((t) => (t?.held ? null : t));
          return;
        }
        if (by === 'move') {
          setTip((t) => (t?.held && samePick(t.pick, c.pick) ? { ...t, x: c.x, y: c.y } : t));
          return;
        }
        const w = worldRef.current;
        // nothing to say about it (the world has not arrived, an id it does not know): no card
        if (!cardOf(c.pick, w, loreNow.current, propsRef.current.event.year)) {
          engineRef.current?.cancelCard();
          return;
        }
        wantWorldNotes(w);
        // a card that came by itself is said in the live region, once its words are in
        sayRef.current = by === 'arrival' ? c.pick : null;
        setTip({ ...c, held: true, fit: 'full' });
      },
      select: (p) => {
        if (quiet()) return;
        const P = propsRef.current;
        if (p?.kind === 'tie') return void P.onOpenEvent?.(p.id);
        // the open event's own mark: back to its reading and its place, as Center the globe does
        if (p?.kind === 'mark') {
          P.onSelectRegion(null);
          P.onSelectPolity(null);
          frameEvent();
          reportWandered(false);
          return;
        }
        if (p?.kind === 'place' || p?.kind === 'work' || p?.kind === 'nature') return;
        if (!p || p.kind === 'land' || p.kind === 'sea') {
          P.onSelectRegion(null);
          P.onSelectPolity(null);
        } else if (p.kind === 'region') P.onSelectRegion(p.id);
        else if (p.kind === 'polity') P.onSelectPolity(p.id);
      },
      interact: () => {
        if (quiet()) return;
        downTip.current = tipNow.current;
        setTip(null);
        wantWorldNotes(worldRef.current);
      },
      // only once the view has really moved: a press that moved nothing lit the way back to an
      // event the globe was still showing
      moved: () => {
        // a hand on the globe is the reader's own look: the one waiting for them to rest is off
        window.clearTimeout(restTimer.current);
        looked.current = null;
        if (!quiet()) propsRef.current.onExplore?.();
      },
      ready: () => {
        if (!alive) return;
        setReady(true);
        propsRef.current.onReady?.();
        // what was built and the lay of the land come now, behind the first frame: small files,
        // and a globe they never reach says nothing wrong without them
        void import('../data/works').then(
          (m) => {
            if (!alive) return;
            setLore((l) => ({ ...l, works: m.WORKS, work: new Map(m.WORKS.map((w) => [w.id, w])) }));
            engine.setWorks(m.WORKS);
          },
          () => undefined
        );
        void import('../data/terrain').then(
          (m) => {
            if (!alive) return;
            setLore((l) => ({ ...l, nature: new Map<string, River | Feature>([...m.RIVERS, ...m.FEATURES].map((n) => [n.id, n])) }));
            engine.setTerrain(m.RIVERS, m.COURSES, m.FEATURES);
          },
          () => undefined
        );
      },
      failed: () => propsRef.current.onFailed?.(),
      lost: () => propsRef.current.onLost?.(),
      restored: () => propsRef.current.onRestored?.(),
      // a story's Roman lands are the app's own fold of the corpus at that event
      romanAfter: (id) => {
        const P = propsRef.current;
        const i = P.events.findIndex((e) => e.id === id);
        return i < 0 ? null : buildControlTimeline(P.events).stateAt(i);
      },
      storyBegan: () => {
        looked.current = null;
        // a lens still being placed is let go: the story has the globe
        window.clearTimeout(pendingAsk.current);
        lensPending.current = false;
        if (alive) {
          setTip(null);
          setLens(null);
        }
      },
      lens: (ask) => {
        if (!alive) return;
        if (ask) askLensRef.current(ask);
        else closeLensRef.current();
      },
      // the story is over: the app's picture as the props hold it now, and the camera back where
      // it was (or on the app's new event, if the story ended by opening one)
      storyEnded: (back, watched) => {
        if (!alive) return;
        const P = propsRef.current;
        const moved = lastEvent.current !== null && lastEvent.current !== P.event.id;
        // the opening's film ends on Rome at its widest, which the shell has on the globe by now as
        // a look that is not the entry's (still): the camera holds the empire, as when that look
        // begins by itself, and the step back to the entry it left will be no flight
        const rest = !!P.still;
        if (rest && stillFrom.current == null) stillFrom.current = lastEvent.current ?? P.event.id;
        handBack(
          engine,
          {
            insets: P.insets,
            avoid: P.avoid ?? [],
            veil: P.veil ?? true,
            year: P.event.year,
            control: P.control,
            graphics: rest ? { id: P.event.id, markers: [], movements: [], focus: [], changed: P.changed } : graphicsOf(P.event, P.changed),
            selection: P.selectedRegion ? { kind: 'region', id: P.selectedRegion } : P.selectedPolity ? { kind: 'polity', id: P.selectedPolity } : null,
          },
          {
            view: back,
            watched,
            reframe: rest
              ? () => engine.frameEmpire()
              : moved
              ? () => {
                  lookAt(engine, P.event, P.changed, !watched);
                  P.onLanding?.(Math.max(0, engine.landsAt() - performance.now()));
                }
              : null,
          }
        );
        // a row left open under the story still has its line to show, whole, as the entry's own
        // journeys come back
        if (!moved) engine.setThread(threadLine(), false, true);
        engine.setTies(P.still || P.opening || !restedNow.current ? [] : tiesOf(P.event, P.events));
        // and the names the reading picks out, which changed under the story unseen (the film ends on
        // a map that is not the entry's: every name at its own strength)
        engine.setFocus(P.still ? null : focusNow.current);
        engine.setPoint(pointedNow.current);
        if (lastEvent.current !== null) lastEvent.current = P.event.id;
      },
    });
    engineRef.current = engine;
    engine.setInsets(propsRef.current.insets);
    // the first view is the reader's event, framed before anything loads, so the first tiles
    // asked for are the ones that will be on screen rather than the whole planet's. a first
    // visit opens on the whole planet instead: it is the thing to see first
    {
      const P = propsRef.current;
      if (P.opening) engine.home(true);
      else lookAt(engine, P.event, P.changed, true);
    }
    engine.init();

    // the Roman layer needs only the region shapes (about 80 KB) and draws as soon as they land;
    // the world layer, far bigger, follows when it arrives. without the regions the globe has
    // nothing to say (the flat map can still say it); without the world it still tells the story
    Promise.all([retryImport(() => import('../data/regions.json')), retryImport(() => import('../data/regions-globe.json'))])
      .then(([geo, globe]) => {
        if (!alive) return;
        regionsRef.current = geo.default as unknown as RegionShapes;
        engine.setRegions(geo.default as unknown as RegionGeo, globe.default as unknown as RegionGlobe, REGION_META);
        const P = propsRef.current;
        // landing under a story (a slow line), the shapes are taken and the story's frame draws on them
        if (!engine.storyActive) {
          engine.setYear(P.event.year);
          engine.setRoman(P.control, [], true);
          engine.setEvent(graphicsOf(P.event, []));
        }
        setDataReady(true);
      })
      .catch(() => alive && propsRef.current.onFailed?.());
    retryImport(() => import('../data/world/generated/world.gen.json'), true)
      .then((world) => {
        if (!alive) return;
        const w = new World(world.default as unknown as CompiledWorld);
        worldRef.current = w;
        setWorldIn(true);
        if (!engine.storyActive) engine.setYear(propsRef.current.event.year);
        engine.setWorld(w);
        propsRef.current.onWorld?.(w);
        // a city the entry's title names can be looked at now
        lookAgain();
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      window.clearTimeout(pendingAsk.current);
      lensPending.current = false;
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const { event, control, insets, selectedRegion, selectedPolity, veil = true, avoid } = props;

  // the opening: the glass grows out of the entry's place in about 240 ms, showing the year on
  // screen, and then the lens's year dissolves in through it
  useEffect(() => {
    if (grow >= 1) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const t = Math.min(1, (performance.now() - t0) / LENS_GROW_MS);
      setGrow(t);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grow < 1]);
  const growing = !!lens && grow < 1;
  const ease = 1 - (1 - grow) ** 3;
  const lensView = lens && growing ? { x: lens.fx + (lens.x - lens.fx) * ease, y: lens.fy + (lens.y - lens.fy) * ease, r: Math.max(2, lens.r * ease) } : lens;

  // the lens's year drawn by the engine: a new entry keeps the glass where it is, on the year it
  // shows. a new year redraws the glass's borders and edges, so while the rim turns quickly the glass
  // takes a new year at most every LENS_YEAR_MS (the last one always), and follows the hand at once
  const lensYearAt = useRef<{ at: number; year: number; control: Record<RegionId, ControlStatus> | null }>({ at: 0, year: 0, control: null });
  const lensYearTimer = useRef(0);
  useEffect(() => {
    const engine = engineRef.current;
    window.clearTimeout(lensYearTimer.current);
    if (!engine || !dataReady) return;
    if (!lens || !lensView || engine.storyActive) {
      engine.applyLens(null);
      lensYearAt.current = { at: 0, year: 0, control: null };
      return;
    }
    // a swap of the two years: the glass waits for the entry it opened, and then both years change
    // together, so the glass never shows a moment that is neither (the event's own effect, below,
    // gives the year on screen in the same commit)
    const sw = swapping.current;
    if (sw && sw.id !== event.id && performance.now() - sw.at < 1500) return;
    swapping.current = null;
    const P = propsRef.current;
    const year = growing ? P.event.year : lens.year;
    const ctl = growing ? P.control : buildControlTimeline(P.events).stateAt(lens.index);
    const was = lensYearAt.current;
    const apply = (y: number, c: Record<RegionId, ControlStatus>) => {
      // the authored pair's place keeps its name in the glass while it shows the pair's own year
      const pr = lens.pair;
      const own = pr && pr.event === P.event.id && pr.year === y && !growing ? pr.at : undefined;
      engine.applyLens({ x: lensView.x, y: lensView.y, r: lensView.r, year: y, control: c, own });
      if (y !== was.year || c !== was.control) lensYearAt.current = { at: performance.now(), year: y, control: c };
    };
    const soon = !sw && was.control && (year !== was.year || ctl !== was.control) && performance.now() - was.at < LENS_YEAR_MS;
    if (!soon || !was.control) return apply(year, ctl);
    apply(was.year, was.control);
    lensYearTimer.current = window.setTimeout(() => apply(year, ctl), LENS_YEAR_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lens, grow, dataReady, event.id, control]);

  // what the lens says: its ticks, the line, the entries in between and the notes. made once the
  // lens rests for a moment, so a drag or a turn of the rim pays for none of it
  const [settled, setSettled] = useState<LensAt | null>(null);
  useEffect(() => {
    if (!lens) return setSettled(null);
    if (!settled || settled === lens) return setSettled(lens);
    const t = window.setTimeout(() => setSettled(lens), 120);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lens]);
  // the ground under the lens moves when the camera does (a hand, a flight to another entry): looked
  // at twice a second while it is open, and what the lens says is made again once it rests
  const [viewKey, setViewKey] = useState('');
  useEffect(() => {
    if (!lens) return;
    const t = window.setInterval(() => {
      const v = engineRef.current?.view();
      if (!v) return;
      // and where the camera looks from, which moves the ground on screen too (a sheet, a lens's shift)
      const ci = engineRef.current?.cam.insets;
      const k = `${v.lonlat[0].toFixed(2)},${v.lonlat[1].toFixed(2)},${v.distance.toFixed(3)},${v.heading.toFixed(2)},${v.tilt.toFixed(2)},${ci ? Math.round(ci.top - ci.bottom) + ',' + Math.round(ci.left - ci.right) : ''}`;
      setViewKey((was) => (was === k ? was : k));
    }, 500);
    return () => window.clearInterval(t);
  }, [!!lens]);
  // the ticks for where the lens is, kept between its turns (a turn does not move the ground)
  const geoKey = settled ? `${Math.round(settled.x / 6)},${Math.round(settled.y / 6)},${Math.round(settled.r / 6)}` : '';
  const lensGeoNow = useMemo(() => (settled ? lensGeo(settled) : null), [geoKey, dataReady, event.id, viewKey]);
  const lensTicks = useMemo(() => (lensGeoNow ? ticksAt(lensGeoNow.center, lensGeoNow.radiusKm) : []), [lensGeoNow, lore.works, worldIn]);
  const ticksNow = useRef(lensTicks);
  ticksNow.current = lensTicks;
  const lastInfo = useRef<LensInfo | null>(null);
  const lensInfo = useMemo((): LensInfo | null => {
    const deps = lensDeps();
    if (!settled || !deps) return null;
    // the glass and the screen trade years in one commit; until the entry has come, the words stay
    const sw = swapping.current;
    if (sw && sw.id !== event.id && lastInfo.current) return lastInfo.current;
    const P = propsRef.current;
    const i = Math.max(0, P.events.findIndex((e) => e.id === P.event.id));
    const state = { index: settled.index, year: settled.year };
    const empty = noChange(state.year, P.event.year);
    if (!lensGeoNow) return { line: '', empty, rows: [], more: 0, notes: [] };
    const { center, radiusKm } = lensGeoNow;
    const d = lensDiff(i, state, center, radiusKm, deps);
    if (!d.layers.length) return { line: '', empty, rows: [], more: 0, notes: [] };
    const between = lensBetween(i, state, center, radiusKm, deps);
    const byId = new Map(P.events.map((e) => [e.id, e]));
    const rows = between
      .map((id) => byId.get(id))
      .filter((e): e is RomeEvent => !!e && e.id !== P.event.id)
      .map((e) => ({ id: e.id, year: formatYear(e.year), title: e.title }));
    const notes = lensCaveats(d, between, (id) => {
      const e = byId.get(id);
      return e ? peekProse(e)?.sources : null;
    });
    // the historian's sentence holds wherever the glass sits on the pair's place, while it shows the
    // pair's own two states
    const pr = settled.pair;
    const own = pr && pr.event === P.event.id && pr.index === state.index && pr.year === state.year && km(pr.at, center) <= radiusKm * 0.8;
    // the rows shown say what each changed inside the circle, where a title may not (Arabia Petraea
    // under Trajan's Dacian wars, in a lens on Jerusalem)
    const shown = rows.slice(-4).map((row) => ({ ...row, here: changedHere(row.id, center, radiusKm, deps) ?? undefined }));
    return { line: own ? pr.line : lensLine(d), empty: null, rows: shown, more: Math.max(0, rows.length - 4), notes: notes.slice(0, 2) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled?.index, settled?.year, settled?.pair, lensGeoNow, event.id, lore.works, worldIn]);
  if (lensInfo) lastInfo.current = lensInfo;
  // a screen reader hears what the glass shows each time its year settles
  const { onSay: sayLens } = props;
  const saidLens = useRef('');
  useEffect(() => {
    if (!settled || !lensInfo || growing) {
      if (!settled) saidLens.current = '';
      return;
    }
    const words = lensWords(settled.year, lensInfo);
    if (words === saidLens.current) return;
    saidLens.current = words;
    sayLens?.(words);
  }, [lensInfo, settled, growing, sayLens]);
  // on a phone the map is the lens's while it is open: the key and the pills over the map step aside
  const lensNarrow = hostSize.w - insets.left - insets.right < 600;
  useEffect(() => {
    if (lens) document.documentElement.setAttribute('data-lens-open', lensNarrow ? 'narrow' : 'wide');
    else document.documentElement.removeAttribute('data-lens-open');
    return () => document.documentElement.removeAttribute('data-lens-open');
  }, [!!lens, lensNarrow]);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const ro = new ResizeObserver(() => setHostSize({ w: host.clientWidth, h: host.clientHeight }));
    ro.observe(host);
    return () => ro.disconnect();
  }, []);
  // Escape closes the lens before anything else it would close
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || (!lensRef.current && !lensPending.current)) return;
      e.preventDefault();
      e.stopPropagation();
      closeLensRef.current();
    };
    window.addEventListener('keydown', onEsc, true);
    return () => window.removeEventListener('keydown', onEsc, true);
  }, []);
  // T opens the lens over the entry's change, and closes it
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 't' && e.key !== 'T') return;
      const t = e.target as HTMLElement;
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector('[aria-modal="true"]') || engineRef.current?.storyActive) return;
      e.preventDefault();
      if (lensRef.current || lensPending.current) closeLensRef.current();
      // the glass takes the keyboard as it opens, so its arrows turn it at once
      else askLensRef.current({});
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  // the chrome's button and the reading's link ask through the bridge (src/lib/lensBridge.ts), so
  // neither imports the globe; and they are told whether it is open, to show their button lit
  useEffect(
    () =>
      onLensRequest((req) => {
        if (engineRef.current?.storyActive) return;
        if ((lensRef.current || lensPending.current) && req.toggle) return void closeLensRef.current();
        askLensRef.current({ event: req.event, at: req.at, index: req.index });
      }),
    []
  );
  useEffect(() => setLensOpen(!!lens), [lens]);
  useEffect(
    () => () => {
      setLensOpen(false);
      setLensOffer(null);
    },
    []
  );
  // what the lens would open on for this entry, for the reading's row: the year lens.ts chooses,
  // where something inside its circle differs
  // the same choice the glass opens on (lensChoice), and only once the world and the works are in, so
  // the year it names never changes after it shows (a city's fall needs the world, a road's the works).
  // entries passed through (a scrub, a held key) wait for the one the reader rests on: weighing the
  // lens for each in passing was a third of a desktop scrub's script, and the reading keeps the
  // row's room meanwhile. on a calm step it is weighed at once, before the step paints: a row
  // arriving a frame after the text pushed the text down under the reader's eyes. the entries either
  // side are weighed while the reader rests, so a step to the next or the last one finds its year
  // ready instead of weighing it inside the step (a long task on a slow phone)
  const offers = useMemo(() => new Map<string, { event: string; year: number } | null>(), [dataReady, lore.works, worldIn]);
  const offerAt = (i: number) => {
    const e = propsRef.current.events[i];
    const deps = lensDeps();
    if (!e || !deps || !worldIn || !lore.works.length) return null;
    if (offers.has(e.id)) return offers.get(e.id) ?? null;
    const c = lensChoice(i, i, deps);
    const offer = c && lensDiff(i, c.state, c.center, c.radiusKm, deps).layers.length ? { event: e.id, year: c.state.year } : null;
    offers.set(e.id, offer);
    return offer;
  };
  useEffect(() => {
    if (!rested) return;
    const i = propsRef.current.events.findIndex((e) => e.id === event.id);
    setLensOffer(i >= 0 ? offerAt(i) : null);
    if (i < 0) return;
    const ahead = () => {
      offerAt(i + 1);
      offerAt(i - 1);
    };
    // no idle callback in Safari: a moment after the step there
    if (typeof requestIdleCallback === 'function') {
      const h = requestIdleCallback(ahead, { timeout: 2000 });
      return () => cancelIdleCallback(h);
    }
    const t = window.setTimeout(ahead, 600);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id, dataReady, lore.works, worldIn, rested]);
  const lensIsOpen = !!lens;
  useEffect(() => {
    if (lensIsOpen) return;
    lensHeld.current = false;
    const back = lensOpener.current;
    lensOpener.current = null;
    // only if the keyboard was in the lens as it closed: a press elsewhere has put it where it wants
    if (back?.isConnected && (!document.activeElement || document.activeElement === document.body)) back.focus({ preventScroll: true });
  }, [lensIsOpen]);
  /** to the next state that changes something inside, earlier (-1) or later (1) */
  const stepLens = (d: -1 | 1) => {
    setLens((l) => {
      if (!l) return l;
      // a year at a time, to its last change here: two entries of one year would show one year twice
      const ticks = ticksNow.current;
      const years = d > 0 ? ticks.filter((t) => t.year > l.year) : ticks.filter((t) => t.year < l.year);
      if (!years.length) return l;
      const y = d > 0 ? years[0].year : years[years.length - 1].year;
      const next = years.filter((t) => t.year === y).pop()!;
      return { ...l, index: next.index, year: next.year };
    });
  };
  /** the rim turned: onto a tick, or to a year between them (the map as it stood then) */
  const turnLens = (year: number, tick: LensTick | null) => {
    setLens((l) => {
      if (!l) return l;
      const s = tick ? { index: tick.index, year: tick.year } : stateInYear(year);
      return s.index === l.index && s.year === l.year ? l : { ...l, index: s.index, year: s.year };
    });
  };
  /**
   * step through: the lens's year becomes the globe's, and the year on screen moves into the
   * glass. the camera stays where the lens is, so the same ground changes in both at once
   */
  const swapLens = () => {
    const l = lensRef.current;
    const P = propsRef.current;
    if (!l || !P.onOpenEvent) return;
    const i = P.events.findIndex((e) => e.id === P.event.id);
    if (i < 0) return;
    const target = swapTarget(l);
    // the glass on the entry's own state: nothing to trade
    if (target?.id === P.event.id) return;
    if (!target) {
      // nothing of this ground's own to open: no jump to an entry about somewhere else
      const words = `No entry here in ${formatYear(l.year)}`;
      P.onSay?.(`${words}.`);
      setSwapNote({ text: words, index: l.index, year: l.year });
      return;
    }
    swapTo.current = target.id;
    swapping.current = { id: target.id, at: performance.now() };
    const next = { ...l, index: i, year: P.event.year };
    setLens(next);
    setSettled(next);
    // an entry from before the year the glass showed (nothing here changed between them): said, so the
    // screen's year is no surprise
    if (target.year !== l.year) {
      const why = `${formatYear(target.year)}: the last entry here before ${formatYear(l.year)}`;
      P.onSay?.(`${why}.`);
      setSwapNote({ text: why, index: next.index, year: next.year });
    }
    P.onOpenEvent(target.id);
  };
  /**
   * the entry a swap opens: the latest whose place lies under the glass's middle, from the state the glass
   * shows back to the last change to this ground before it. every one of them shows the ground
   * inside as the glass does; an entry about somewhere else (the last of the year, a far war that
   * also moved a border here) is never the one
   */
  const swapTarget = (l: LensAt): RomeEvent | null => {
    const P = propsRef.current;
    const engine = engineRef.current;
    const ticks = ticksNow.current.filter((t) => t.index <= l.index);
    const from = ticks.length ? ticks[ticks.length - 1].index : 0;
    // in the glass and on the ground it is about: within the near circle of its middle (the distance
    // the reading's 'near here' uses), however wide the glass is drawn. a phone's glass takes in
    // Greece from over Dacia, and a double-tap opened Plutarch's Parallel Lives at Chaeronea, while
    // Judaea's own province (6 CE, at Caesarea) is the step Bar Kokhba's glass should offer
    const geo = lensGeo(l);
    const inside = (e: RomeEvent) => {
      const at = eventPlace(e)?.at;
      const q = at && engine?.screenOf(at);
      return !!q && !!geo && Math.hypot(q.x - l.x, q.y - l.y) < l.r * 0.95 && km(geo.center, at) <= Math.min(geo.radiusKm, LENS_KM * 0.6);
    };
    for (let k = l.index; k >= from; k--) if (P.events[k] && inside(P.events[k])) return P.events[k];
    // else the change to this ground in the lens's own year, wherever its entry is set
    const last = ticks[ticks.length - 1];
    return last && last.year === l.year ? P.events[last.index] ?? null : null;
  };
  // what the glass says for a moment when a swap has nothing to open
  const [swapNote, setSwapNote] = useState<{ text: string; index: number; year: number } | null>(null);
  useEffect(() => {
    if (!swapNote) return;
    const t = window.setTimeout(() => setSwapNote(null), 2600);
    return () => window.clearTimeout(t);
  }, [swapNote]);
  // and it goes as the glass turns to another state, or closes
  useEffect(() => setSwapNote((n) => (n && lens && n.index === lens.index && n.year === lens.year ? n : null)), [lens?.index, lens?.year, !!lens]);
  // what Return, a double-click or a double tap would open, named before it happens (the slider's
  // description); null where there is nothing to open
  const swapTitle = useMemo(() => {
    if (!settled) return null;
    const t = swapTarget(settled);
    // with its year first: an entry from before the glass's year is no surprise ('85 CE, The Agri Decumates')
    return t && t.id !== event.id ? `${formatYear(t.year)}, ${t.title}` : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled, lensTicks, event.id, viewKey]);

  // a card belongs to the moment it was raised: a new event moves the camera away from it, and
  // Escape puts it away like everything else that floats over the globe (the app sees the card
  // in the capture phase and leaves the reader alone)
  useEffect(() => {
    setTip(null);
    engineRef.current?.cancelCard();
  }, [event.id]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setTip(null);
      engineRef.current?.cancelCard();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // each of these waits while a story has the globe: the story's end applies the props as they
  // are by then, all at once (storyEnded, above)
  // (and while a phone's lens is open, the map moves to keep the entry's place under the glass)
  const lensShift = lens?.shift;
  useEffect(() => {
    const engine = engineRef.current;
    if (engine && !engine.storyActive) engine.setInsets(shiftedInsets(insets, lensShift));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insets, lensShift?.x, lensShift?.y]);

  useEffect(() => {
    const engine = engineRef.current;
    if (engine && !engine.storyActive) engine.setVeil(veil);
  }, [veil]);

  // while still, a press on the globe only ends the look (romeGrowsRun): no hand over it
  const noHand = !!props.still;
  useEffect(() => {
    engineRef.current?.setNoHand(noHand);
  }, [noHand]);

  // the lens's readout is chrome over the globe too: the glass's own names keep clear of its year
  const readout = lens && grow >= 1 ? { x: lens.x - 92, y: lens.y - lens.r + Math.round(lens.r * 0.16) - 4, w: 184, h: 62 } : null;
  const avoidKey = JSON.stringify(readout ? [...(avoid ?? []), readout] : avoid ?? []);
  useEffect(() => {
    const engine = engineRef.current;
    if (engine && !engine.storyActive) engine.setAvoid(JSON.parse(avoidKey));
  }, [avoidKey]);

  // a new event: the map changes, then the camera goes to look at what changed.
  // keyed on the event and the control state, both stable per event, so an unrelated re-render
  // never replays the change flash
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !dataReady || engine.storyActive) return;
    const { changed } = propsRef.current;
    const first = lastEvent.current == null;
    const now = performance.now();
    const passing = !first && now - steppedAt.current < PASSING_MS;
    steppedAt.current = now;
    engine.setYear(event.year, passing);
    // while still, and on the step back to the event it began from, the camera is left alone
    const still = !!propsRef.current.still;
    if (still && stillFrom.current == null) stillFrom.current = lastEvent.current ?? event.id;
    const back = !still && stillFrom.current === event.id;
    if (!still) stillFrom.current = null;
    if (!first && lastEvent.current !== event.id) looked.current = null;
    // a swap of the lens's two years: the camera stays on the ground the lens is over
    const swapped = swapTo.current === event.id;
    swapTo.current = null;
    // the flight is planned first, so the change flash can be timed to land with the camera
    if (!first && lastEvent.current !== event.id && !still && !back && !swapped) {
      const look = () => {
        if (engine.storyActive || propsRef.current.still) return false;
        // an event with nothing to point at goes back to the whole Mediterranean, rather than
        // leaving the last event's place on screen under this one's title
        lookAt(engine, event, changed);
        propsRef.current.onLanding?.(Math.max(0, engine.landsAt() - performance.now()));
        return true;
      };
      if (passing) {
        const before = lastEvent.current;
        restTimer.current = window.setTimeout(() => {
          // the one they rested on: its change flashes as any step's does, timed to this landing
          if (look()) {
            engine.setRoman(control, changed, false);
            // and the road it is about draws itself now, as on a step straight to it, unless it
            // is already whole in front of the reader
            engine.drawOwn(event.id, true);
          }
          // a story began first: the camera is where the entry before left it, so the story's
          // end frames this one, as it does an entry opened under it
          else if (engine.storyActive) lastEvent.current = before;
        }, PASSING_MS);
      } else look();
    }
    // passed through, the map is this event's at once: a fade begun on every step left it
    // showing a blend of the last few, behind the year under the pointer. what it changed glows
    // for a moment, so the eye finds where the map is being redrawn
    // a step's change spreads out from the entry's own place, nearest land first
    engine.setRoman(control, changed, first || passing, eventPlace(event)?.at);
    if (passing) engine.glow(changed);
    // while still the look is at Rome's lands: no event's markers or journeys over them
    engine.setEvent(still ? { id: event.id, markers: [], movements: [], focus: [], changed } : graphicsOf(event, changed), false, passing);
    lastEvent.current = event.id;
    // the next event, or the globe going, takes the look that was waiting for this one
    return () => window.clearTimeout(restTimer.current);
  }, [event, control, dataReady]);

  // the reader's thread, as its row changes. not keyed on the event: the lists are their entry's
  // own and take their row back as it changes, and a row of the last entry paired with this one
  // would send the camera after nothing
  useEffect(() => {
    const engine = engineRef.current;
    if (engine && dataReady && !engine.storyActive) engine.setThread(threadLine(), thread?.opened);
  }, [thread, dataReady]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !dataReady || engine.storyActive) return;
    engine.setSelection(selectedRegion ? { kind: 'region', id: selectedRegion } : selectedPolity ? { kind: 'polity', id: selectedPolity } : null);
  }, [selectedRegion, selectedPolity, dataReady]);

  // an entry that came hard on the last is being passed through: rested again once nothing has
  // followed it for as long (the same measure the camera waits by)
  useEffect(() => {
    const now = performance.now();
    const quick = now - changedAt.current < PASSING_MS;
    changedAt.current = now;
    if (!quick) return setRested(true);
    setRested(false);
    const t = window.setTimeout(() => setRested(true), PASSING_MS);
    return () => window.clearTimeout(t);
  }, [event.id]);

  // the events tied to this one, each at its place: a press there opens it, as its row in the
  // reading does. not while the map is another moment's (Rome growing behind the opening)
  // nor over the whole planet a first visit opens on, where six dated names would be the picture
  const still = !!props.still;
  const opening = !!props.opening;
  const restedNow = useRef(rested);
  restedNow.current = rested;
  useEffect(() => {
    const engine = engineRef.current;
    if (engine && dataReady && !engine.storyActive) engine.setTies(still || opening || !rested ? [] : tiesOf(event, propsRef.current.events));
  }, [event, still, opening, rested, dataReady]);

  // the places the entry's text names keep their names on the globe while the rest step back.
  // only for the entry the globe shows, and only while the globe is on it: a reader who has
  // turned it away is reading the map, and has every name at its own strength
  const wandered = useWandered();

  const focus = useNamed(!still && !opening && !wandered && rested ? event.id : null);
  const focusNow = useRef(focus);
  focusNow.current = focus;
  useEffect(() => {
    const engine = engineRef.current;
    if (engine && dataReady && !engine.storyActive) engine.setFocus(focus);
  }, [focus, dataReady]);

  // and the one a link under the pointer names is picked out
  const pointed = usePointed();
  const pointedNow = useRef(pointed);
  pointedNow.current = pointed;
  useEffect(() => {
    const engine = engineRef.current;
    if (engine && dataReady && !engine.storyActive) engine.setPoint(pointed);
  }, [pointed, dataReady]);

  // the works came, or the entry's text: look again with them
  useEffect(() => lookAgain(), [lore.works]);
  useEffect(() => {
    if (!peekProse(event)) loadEraProse(event.era).then(lookAgain, () => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id]);

  const frameEvent = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.storyActive) return;
    const P = propsRef.current;
    lookAt(engine, P.event, P.changed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the engine when the app may move it: not while a story has it. whatever it is asked to do,
  // the camera is not the entry's own look from then on
  const free = () => {
    const engine = engineRef.current;
    if (!engine || engine.storyActive) return null;
    looked.current = null;
    return engine;
  };

  useImperativeHandle(
    ref,
    () => ({
      flyTo: (at, distance = 0.22, describe) => {
        const engine = free();
        if (!engine) return;
        engine.frame([at], { min: distance, max: distance });
        if (!describe) return;
        // the words are fetched while the camera flies, so the card lands with them
        const w = worldRef.current;
        wantWorldNotes(w);
        // a place's card points at the place itself, a zone's at the spot the request looked at
        const pt = (describe.kind === 'place' ? w?.placeById(describe.id)?.at : null) ?? at;
        engine.raiseOnArrival({ kind: describe.kind, id: describe.id, at: [pt[0], pt[1]] });
      },
      zoomIn: () => free()?.zoom(1 / 1.8),
      zoomOut: () => free()?.zoom(1.8),
      frame: (points) => free()?.frame(points, { min: 0.3 }),
      turn: (dx, dy) => free()?.turn(dx, dy),
      northUp: () => free()?.northUp(),
      frameEvent,
      home: () => {
        const engine = free();
        if (!engine) return;
        // the whole planet, turned toward the entry's place where that lies far from the
        // Mediterranean: seen from over Greece, the Hydaspes sat on the dark limb
        const at = eventPlace(propsRef.current.event)?.at;
        const d = engine.cam.globeDistance();
        if (at && angleBetween(toVec(...at), toVec(...HOME)) > FAR_FROM_HOME) engine.frame([HOME, at], { min: d, max: d });
        else engine.home();
      },
      frameEmpire: () => free()?.frameEmpire(),
      story: () => {
        const engine = engineRef.current;
        return engine?.isReady ? engine.story() : null;
      },
    }),
    [frameEvent]
  );

  // a card over a power or a place says a line about it, from the notes file: a card already
  // up when the notes arrive gains its line
  const notes = useWorldNotesState();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tipBody = useMemo(() => (tip ? describe(tip.pick, props, worldRef.current, lore, tip.fit, tip.sub) : null), [tip, props, notes, lore]);

  // a card that came on arrival is said once, when its words are in (or could not come)
  const { onSay } = props;
  useEffect(() => {
    const said = sayRef.current;
    if (!said) return;
    const w = worldRef.current;
    if (!tip?.held || !samePick(tip.pick, said)) {
      sayRef.current = null;
      return;
    }
    if (notes === 'loading') return;
    sayRef.current = null;
    const card = cardOf(said, w, loreNow.current, propsRef.current.event.year);
    if (card) onSay?.(cardSaid(card));
  }, [tip, notes, onSay]);

  // the card is measured and placed before it paints (hidden until then, so it never shows in
  // the wrong spot): in the room the app gives it, clear of the bars, the reader and the sheet.
  // a card taller than its room says less, a step at a time
  const room = props.cardRoom ?? insets;
  const keyBox = props.cardKey;
  useLayoutEffect(() => {
    const el = tipRef.current;
    const host = hostRef.current;
    if (!el || !host || !tip) return;
    const s = el.style;
    s.visibility = 'hidden';
    s.left = '0px';
    s.top = '0px';
    // never wider than its room: on a small phone the room left of the globe's buttons is
    // narrower than a card's usual measure, and a clamped card ran under them
    s.maxWidth = `min(16rem, ${Math.max(0, host.clientWidth - room.left - room.right - 16)}px)`;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let pos = cardPosition(tip, w, h, host.clientWidth, host.clientHeight, room);
    // a card that would lie over the folded key goes above it (12px clear), saying less first if it
    // must there too. where even the barest has no room above the key, the card is placed again as
    // if there were no key, words and all: over the key, as it was before the key counted
    const k = keyBox;
    const H = host.clientHeight;
    const keyTop = k ? H - k.bottom - k.h : 0;
    const keyless = !!tip.keyless && tip.keyless.room === room && tip.keyless.key === k;
    if (pos && k && !keyless && pos.left < k.right && k.left < pos.left + w && pos.top < H - k.bottom && keyTop < pos.top + h) {
      let above = cardPosition(tip, w, h, host.clientWidth, H, { ...room, bottom: Math.max(room.bottom, H - keyTop + 4) });
      // pressed beside the key, below its top: held above the key, the card is clear of its place
      // when it ends at least 12px above the point, as a card set above its point does
      if (above && !above.clear && above.top + h <= tip.y - 12) above = { ...above, clear: true };
      if (!above && tip.fit === FITS[FITS.length - 1]) {
        setTip((t) => (t === tip ? { ...t, fit: FITS[0], keyless: { room, key: k } } : t));
        return;
      }
      pos = above;
    }
    // a card that would have to lie over the place it describes says less first (the spec steps
    // down only for a card taller than its room; on a phone at half sheet a city's card fits the
    // room and still covered the city's name)
    if (!pos || !pos.clear) {
      const next = FITS[FITS.indexOf(tip.fit) + 1];
      if (next) {
        setTip((t) => (t === tip ? { ...t, fit: next } : t));
        return;
      }
    }
    const p = pos ?? cardPosition(tip, w, h, host.clientWidth, host.clientHeight, room, true)!;
    s.left = `${p.left}px`;
    s.top = `${p.top}px`;
    s.visibility = 'visible';
  }, [tip, tipBody, room, keyBox]);

  return (
    <>
    <div className="globe-host absolute inset-0 overflow-hidden" role="img" aria-label={`Globe showing ${formatYear(event.year)}: ${event.title}`} aria-describedby={ON_THE_GLOBE_ID}>
      <div ref={hostRef} className="absolute inset-0 touch-none select-none" />
      <div ref={labelRef} className="gl-labels pointer-events-none absolute inset-0 overflow-hidden" />
      <div className={`globe-curtain pointer-events-none absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`} />
      {tip && tipBody && (
        <div ref={tipRef} className="globe-tip pointer-events-none absolute z-20 max-w-64 rounded-xl px-3 py-2 text-xs">
          {tipBody}
        </div>
      )}
    </div>
    {lens && lensView && dataReady && (
      <TimeLens
        {...lensMore(lens.index, swapNote?.text ?? null, swapTitle)}
        view={lensView}
        year={lens.year}
        nowYear={event.year}
        relation={relationOf(lens, event.year, props.events.findIndex((e) => e.id === event.id))}
        ticks={lensTicks}
        span={LENS_SPAN}
        empty={lensInfo?.empty ?? null}
        bounds={hostSize}
        room={insets}
        touch={coarse}
        growing={growing}
        onMove={(x, y) => setLens((l) => (l ? { ...l, x, y } : l))}
        onTurn={turnLens}
        onStep={stepLens}
        onSwap={swapLens}
        onClose={() => setLens(null)}
        onHeld={(held) => {
          lensHeld.current = held;
          if (held) setTip((t) => (t?.held ? t : null));
        }}
      />
    )}
    {lens && !growing && dataReady && lensInfo && !lensInfo.empty && lensInfo.line && (
      <LensStrip
        view={lens}
        bounds={hostSize}
        room={insets}
        line={lensInfo.line}
        // a phone's map has room for the line, the two latest entries and one note
        rows={lensNarrow ? lensInfo.rows.slice(-2) : lensInfo.rows}
        more={lensInfo.more + (lensNarrow ? Math.max(0, lensInfo.rows.length - 2) : 0)}
        notes={lensNarrow ? lensInfo.notes.slice(0, 1) : lensInfo.notes}
        onOpen={(id) => props.onOpenEvent?.(id)}
      />
    )}
    </>
  );
});

/** the time lens on screen, css px, the state of the map it shows, and where it grew from */
interface LensAt extends LensState {
  x: number;
  y: number;
  r: number;
  fx: number;
  fy: number;
  /** the historian's pair it opened on: its line holds while the glass shows that pair's two states over its place */
  pair?: { event: string; index: number; year: number; at: LonLat; line: string };
  /** on a phone, how far the map moves (px) while the lens is open, so the entry's place stays under a glass lifted over its strip */
  shift?: { x: number; y: number };
}

/** what the strip and the readout say about the glass */
interface LensInfo {
  line: string;
  empty: string | null;
  rows: { id: string; year: string; title: string; here?: string }[];
  more: number;
  notes: string[];
}

/** what a lens asked for keeps while the camera brings its ground under the glass */
interface LensKeep {
  state: LensState;
  radiusKm: number;
  pair: LensAt['pair'];
}

// how long the lens takes to grow out of the entry's place
const LENS_GROW_MS = 240;
// the room under the glass a phone's strip needs: its line, an entry or two and a note
const LENS_STRIP_ROOM = 170;
// the quickest the glass takes one year after another while its rim turns
const LENS_YEAR_MS = 70;
// the years the rim runs through, the corpus's own: the epilogue's few entries after 476 are
// reached by a step past its end, and would have taken two fifths of the rim
const LENS_SPAN: [number, number] = [-1000, 476];
// what the lens says where it has nothing to hold up: the map's first state, or an entry with no
// place of its own where nothing in the circle changed before it
export const NOTHING_EARLIER = 'Nothing earlier on this map';
export const NO_EARLIER_CHANGE = 'No earlier change here on this map';

/**
 * the state a lens opens on where nothing chose one, for the entry at i in `year`: the state before
 * the last change inside the circle up to the entry (`before`, the rim's ticks), else about a
 * century back (there is no year 0: a century before 50 CE is 51 BCE) but never before the map's
 * first year; an entry with no place of its own only on a real change. what to say where there is
 * nothing earlier to hold up
 */
export function fallbackState(i: number, year: number, before: readonly { index: number }[], placeless: boolean): LensState | string {
  if (before.length) return lensState(before[before.length - 1].index - 1);
  const s = placeless ? null : stateInYear(Math.max(LENS_SPAN[0], year > 0 && year - 100 <= 0 ? year - 101 : year - 100));
  if (s && s.index < i) return s;
  return s || i === 0 ? NOTHING_EARLIER : NO_EARLIER_CHANGE;
}

const coarse = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

/**
 * what TimeLens is told beyond its view: the state the glass shows (so a hand turned back to where it
 * began restores that state), a short note in the readout ('No entry here in 100 CE' after a swap
 * with nothing to open) and the title Return would open
 */
function lensMore(index: number, note: string | null, swapTitle: string | null): { index: number; note: string | null; swapTitle: string | null } {
  return { index, note, swapTitle };
}

/**
 * where the glass waits for the chrome to settle before it is placed, and the map moves to keep the
 * entry's place under a glass held off it: a sheet under the map at any width (a phone, a tablet
 * upright, a short window: the sheet drops to its peek as the lens opens), or a map narrower than
 * 600 px beside the reading. a wide map beside the reading has its glass placed at once, on its place
 */
export function mapFollows(sheet: boolean, freeW: number): boolean {
  return sheet || freeW < 600;
}

/** fit the glass to the land that changed: never for a pair (its own circle) or a work (Hadrian's Wall, not the land near it) */
export function fitsChanged(rule: LensRule): boolean {
  return rule !== 'authored' && rule !== 'built';
}

/** what a screen reader hears as the glass settles: its line, which names both years (the slider says the lens's); the year only where nothing differs */
export function lensWords(year: number, info: { line: string; empty: string | null }): string {
  return info.empty ? `${formatYear(year)}. ${info.empty}.` : info.line;
}

type ScreenBox = { l: number; t: number; r: number; b: number };

/**
 * the extent of an element's words, not its box: the year's caption keeps a fixed width once its
 * ruler line wraps, and a glass that kept clear of the empty part shrank to its floor beside it
 */
function wordsBox(el: Element): { left: number; top: number; right: number; bottom: number; width: number; height: number } {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let l = Infinity;
  let t = Infinity;
  let r = -Infinity;
  let b = -Infinity;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent?.trim()) continue;
    range.selectNodeContents(n);
    for (const q of range.getClientRects()) {
      // a visually hidden line (the screen reader's 'who ruled') is a pixel: no words to keep clear of
      if (q.width <= 1 || q.height <= 1) continue;
      l = Math.min(l, q.left);
      t = Math.min(t, q.top);
      r = Math.max(r, q.right);
      b = Math.max(b, q.bottom);
    }
  }
  return l < r ? { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t } : el.getBoundingClientRect();
}

/**
 * the year's block over the top of a phone's map on its side, in the host's frame with the strip's
 * 8 px of air, where it hangs from the upper half of the free area and reaches into it; else null.
 * at 667x375 the whole block (the year, its era, its ruler) reaches past the free area's middle
 */
export function yearBlock(cap: { left: number; top: number; right: number; bottom: number; width: number; height: number } | null, host: { left: number; top: number }, free: ScreenBox): ScreenBox | null {
  if (!cap || cap.width <= 0 || cap.height <= 0) return null;
  if (cap.top - host.top >= (free.t + free.b) / 2 || cap.left - host.left >= free.r) return null;
  return { l: cap.left - host.left - 8, t: cap.top - host.top - 8, r: cap.right - host.left + 8, b: cap.bottom - host.top + 8 };
}

/** the middle of the free area insets leave on a w by h screen, as the camera keeps it (camera.ts free) */
function freeMiddle(i: Insets, w: number, h: number) {
  return { x: i.left + Math.max(80, w - i.left - i.right) / 2, y: i.top + Math.max(80, h - i.top - i.bottom) / 2 };
}

/**
 * how far the ground will still move on screen while the camera glides from the insets it has to
 * the ones it was given: the free area's middle is where the camera looks, so a change of insets
 * moves everything on screen by the same amount
 */
export function settleShift(now: Insets, to: Insets, w: number, h: number): { x: number; y: number } {
  const a = freeMiddle(now, w, h);
  const b = freeMiddle(to, w, h);
  return { x: b.x - a.x, y: b.y - a.y };
}

/** insets that move the ground on screen by (x, y) px and leave the free area as large: the camera looks at a point that far off the middle */
export function shiftedInsets(i: Insets, s: { x: number; y: number } | undefined): Insets {
  return s ? { top: i.top + s.y, right: i.right - s.x, bottom: i.bottom - s.y, left: i.left + s.x } : i;
}

/**
 * the land that changed inside a circle, as a center and a reach: the middle of the changed regions'
 * own ground in it, by a grid over the circle, and where that middle falls in the sea between them
 * (the coasts round the eastern Mediterranean) the changed ground nearest it. null where none of
 * their ground is in the circle
 */
export function changedFit(center: LonLat, radiusKm: number, regions: readonly string[], shapes: RegionShapes): { center: LonLat; radiusKm: number } | null {
  const want = new Set(regions);
  const polys: { rings: LonLat[][]; box: [number, number, number, number] }[] = [];
  for (const f of shapes.features) {
    if (!want.has(f.id)) continue;
    for (const poly of f.geometry.coordinates) {
      const rings = poly.map((ring) => ring.map((q): LonLat => [q[0], q[1]]));
      const box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
      for (const [lon, lat] of rings[0] ?? []) {
        box[0] = Math.min(box[0], lon);
        box[1] = Math.min(box[1], lat);
        box[2] = Math.max(box[2], lon);
        box[3] = Math.max(box[3], lat);
      }
      polys.push({ rings, box });
    }
  }
  if (!polys.length) return null;
  const onIt = (q: LonLat) => polys.some(({ rings, box }) => q[0] >= box[0] && q[0] <= box[2] && q[1] >= box[1] && q[1] <= box[3] && inPolygon(q, rings));
  const cos = Math.max(0.05, Math.cos((center[1] * Math.PI) / 180));
  const N = 8;
  const step = radiusKm / N;
  const hit: LonLat[] = [];
  for (let dy = -N; dy <= N; dy++) {
    for (let dx = -N; dx <= N; dx++) {
      const q: LonLat = [center[0] + (dx * step) / (111.2 * cos), center[1] + (dy * step) / 111.2];
      if (km(center, q) <= radiusKm && onIt(q)) hit.push(q);
    }
  }
  if (!hit.length) return null;
  // the middle, in a flat frame about the circle's center (near enough at a few hundred km)
  let sx = 0;
  let sy = 0;
  for (const q of hit) {
    sx += q[0] - center[0];
    sy += q[1] - center[1];
  }
  let mid: LonLat = [center[0] + sx / hit.length, center[1] + sy / hit.length];
  if (!onIt(mid)) mid = hit.reduce((a, b) => (km(b, mid) < km(a, mid) ? b : a));
  const reach = hit.map((q) => km(mid, q)).sort((a, b) => a - b);
  // most of it, not the last stray corner of a big region
  const far = reach[Math.min(reach.length - 1, Math.floor(reach.length * 0.9))];
  return { center: mid, radiusKm: Math.min(1800, Math.max(260, Math.round((far * 1.1 + 100) / 10) * 10)) };
}



export default Globe;

function graphicsOf(e: RomeEvent, changed: RegionId[]) {
  return { id: e.id, markers: e.markers ?? [], movements: e.movements ?? [], focus: e.nonTerritorial ? e.spatialFocus ?? [] : [], changed };
}

// the first stop of the first path, the villages above the last easy crossing of the Tiber: the
// camera holds the crossing (Tiber Island) from about 480 km up, as close as the imagery stays sharp on a phone
const FIRST_STOP = 'iron-age-villages-1000bce';
const TIBER_CROSSING: LonLat = [12.4777, 41.8906];
const FIRST_STOP_DISTANCE = 0.075;

// the middle of the engine's home view, and how far (radians) a place may lie from it before the
// whole planet is turned toward it
const HOME: LonLat = [22, 30];
const FAR_FROM_HOME = 0.6;

/** what the camera should look at for an event: its markers, journeys and the road or wall it is about, else the places its own words name; and the regions it touched */
function focusPoints(e: RomeEvent, changed: RegionId[], works: readonly Work[], world: World | null, shapes: RegionShapes | null = null): LonLat[] {
  const pts: LonLat[] = [];
  for (const m of e.markers ?? []) pts.push(m.at);
  for (const mv of e.movements ?? []) pts.push(...mv.path);
  // as much of the entry's own work as stood by its end
  for (const w of works) {
    if (w.event !== e.id || w.kind === 'site') continue;
    for (const s of w.stretches) if (stands(s.from, s.to, e.yearEnd ?? e.year)) pts.push(...s.path);
  }
  const regions = new Set<RegionId>([...changed, ...(e.spatialFocus ?? [])]);
  if (!pts.length) pts.push(...wordPlaces(e, world, regions.size === 0));
  for (const id of regions) {
    const m = REGION_META[id];
    if (m) pts.push(m.labelAnchor);
  }
  // and the far end of a changed land its name alone leaves out of a broad frame (Mesopotamia's, to
  // the head of the Persian Gulf in 114)
  pts.push(...reachBeyond(pts, changed.map((id) => ({ id, anchor: REGION_META[id]?.labelAnchor })), shapes));
  return pts;
}

/**
 * where an entry with no mark of its own is, by its own words: a city its title names (the peace of
 * 201 is about Carthage, though only Spain changed). with no region to look at either, the cities
 * its text links, as the reading links them, and failing those Rome, where its text says Rome
 */
const wordPatterns = new Map<string, RegExp>();
/** a name as a whole word, made once */
function wholeWord(name: string): RegExp {
  let re = wordPatterns.get(name);
  if (!re) wordPatterns.set(name, (re = new RegExp(`(^|[^\\p{L}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'u')));
  return re;
}

function wordPlaces(e: RomeEvent, world: World | null, alone: boolean): LonLat[] {
  const y = e.year;
  const titled = (world?.data.places ?? []).filter((pl) => {
    if (pl.id === 'rome' || (pl.spans && !pl.spans.some(([a, b]) => y >= a && (b == null || y <= b)))) return false;
    // the name it bore that year, as the globe writes it
    let name = pl.names[0].name;
    for (const n of pl.names) if ((n.from ?? Infinity) <= y) name = n.name;
    // the plain test first: a pattern built for every place in the world at every step was most
    // of a step's cost on a slow phone
    return name.length > 3 && e.title.includes(name) && wholeWord(name).test(e.title);
  });
  if (titled.length || !alone) return titled.map((pl) => pl.at);
  const prose = peekProse(e);
  if (prose?.cities?.length) return prose.cities.map((c) => c.at);
  const rome = REGION_META.latium?.labelAnchor;
  return rome && prose && /\bRome\b/.test(`${e.title} ${prose.body}`) ? [rome] : [];
}

/**
 * the events that led to this one and put a mark of their own on the globe, the nearest in time
 * first, six at most. what came of it is not marked: the globe shows the world as it stood that
 * year, and Trasimene's swords on the map of 390 BCE said otherwise. a row of What came of it
 * still draws its line when pointed at (the thread)
 */
function tiesOf(e: RomeEvent, events: RomeEvent[]) {
  const tied = events.filter((o) => o.year <= e.year && (e.connects?.includes(o.id) || o.connects?.includes(e.id)));
  return tied
    .map((o) => ({ o, there: threadEnds(e, o)?.there }))
    .filter((t) => t.there?.mark)
    .sort((a, b) => Math.abs(a.o.year - e.year) - Math.abs(b.o.year - e.year))
    .slice(0, 6)
    .map(({ o, there }) => ({ id: o.id, at: there!.at, text: there!.said, glyph: there!.mark! }));
}

/** the card for whatever has one of its own words: a place, a zone, a work, a river or a sea. null where there is nothing to say yet */
function cardOf(p: Pick, world: World | null, lore: Lore, year: number, fit: CardFit = 'full', sub = 0): Card | null {
  if (p.kind === 'place' || p.kind === 'zone') {
    if (!world) return null;
    const here = p.kind === 'place' ? sitesIn(lore.works, year).inPlace.get(p.id) : undefined;
    const card = cardFor({ kind: p.kind, id: p.id }, world, year, fit, here);
    // the city pressed again: one of the works standing in it, under the city's name that year
    return card && here && sub > 0 && sub <= here.length ? workInPlaceCard(here, sub - 1, card.title, fit) : card;
  }
  if (p.kind === 'work') {
    const w = lore.work.get(p.id);
    return w ? workCard(w, fit) : null;
  }
  if (p.kind === 'nature') {
    const n = lore.nature.get(p.id);
    return n ? natureCard(n, fit) : null;
  }
  return null;
}

function describe(p: Pick, props: GlobeProps, world: World | null, lore: Lore, fit: CardFit, sub = 0) {
  if (p.kind === 'place' || p.kind === 'zone' || p.kind === 'work' || p.kind === 'nature') {
    const card = cardOf(p, world, lore, props.event.year, fit, sub);
    return card ? <CardBody card={card} /> : null;
  }
  if (p.kind === 'tie') {
    const e = props.events.find((x) => x.id === p.id);
    if (!e) return null;
    return (
      <>
        <div className="font-semibold text-ink">{e.title}</div>
        <div className="tnum text-ink-dim">
          {formatEventRange(e)}, {gapPhrase(props.event.year, e.year)}
        </div>
        <div className="mt-1 text-ink">Press to open it</div>
      </>
    );
  }
  if (p.kind === 'region') {
    const meta = REGION_META[p.id];
    if (!meta) return null;
    const status = props.control[p.id] ?? 'unshown';
    const idx = props.lastChanged[p.id];
    const since = idx != null ? props.events[idx] : undefined;
    return (
      <>
        <div className="font-semibold text-ink">{regionName(p.id, status, meta.name, props.event.year)}</div>
        <div className="text-ink-dim">{meta.modernHint}</div>
        <div className="mt-1 text-ink">
          {STATUS_LABEL[status]}
          {since && status !== 'unshown' && (
            <span className="text-ink-dim">
              {' '}
              since {formatYear(since.year)}, {since.title}
            </span>
          )}
        </div>
      </>
    );
  }
  if (p.kind === 'polity' && world) {
    const pol = world.data.polities.find((x) => x.id === p.id);
    if (!pol) return null;
    const ph = pol.phases[p.phase];
    const known = pol.knownFrom != null && pol.knownFrom <= props.event.year;
    return (
      <>
        {/* the phase's own name where it has one, as the label and the panel show it */}
        <div className="font-semibold text-ink">{ph?.name ?? pol.name}</div>
        {pol.aka && <div className="text-ink-dim">Known to Greeks and Romans as {pol.aka}</div>}
        <div className="tnum mt-1 text-ink-dim">
          {formatYear(pol.phases[0].from)} to {formatYear(pol.phases[pol.phases.length - 1].to)}
          {ph?.note ? `. ${ph.note}` : ''}
        </div>
        {!known && <div className="mt-1 text-ink-dim italic">Beyond what the Mediterranean world knew in {formatYear(props.event.year)}</div>}
      </>
    );
  }
  return null;
}

/** a place's or a zone's card: its name, then its lines in their tones */
function CardBody({ card }: { card: Card }) {
  return (
    <>
      <div className="font-semibold text-ink">{card.title}</div>
      {card.lines.map((l, i) => (
        <div key={i} className={l.tone === 'note' ? 'prose-body mt-1 text-[12.5px] leading-snug text-ink' : l.tone === 'ink' ? 'text-ink' : 'text-ink-dim'}>
          {l.text}
        </div>
      ))}
    </>
  );
}

/**
 * a data chunk that fails is asked for again after a moment, and (when it can wait) again once
 * the connection comes back. this relies on the engine fetching a failed module afresh, as
 * Chrome does; an engine that keeps the failure simply ends where it would have anyway
 */
function retryImport<T>(load: () => Promise<T>, untilOnline = false): Promise<T> {
  return load()
    .catch(() => new Promise<void>((r) => setTimeout(r, 800)).then(load))
    .catch((e) => {
      if (!untilOnline) throw e;
      // then on a slowing timer as well as when the connection comes back: a flaky line or a 503
      // never fires 'online', and waiting for it alone lost the world layer for the visit
      return new Promise<T>((resolve) => {
        const waits = [5000, 15000, 45000, 120000];
        let busy = false;
        let timer = 0;
        const done = (v: T) => {
          window.removeEventListener('online', again);
          window.clearTimeout(timer);
          resolve(v);
        };
        const schedule = () => {
          const w = waits.shift();
          if (w != null) timer = window.setTimeout(again, w);
        };
        const again = () => {
          if (busy) return;
          busy = true;
          window.clearTimeout(timer);
          load().then(done, () => {
            busy = false;
            schedule();
          });
        };
        window.addEventListener('online', again);
        schedule();
      });
    });
}
