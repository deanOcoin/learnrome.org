// the globe as a React component. everything heavy (three.js, the region geometry, the world
// layer) arrives with this chunk, after the reading panel and timeline have painted

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { GlobeEngine, type Pick, type RegionGeo, type RegionGlobe } from './engine';
import { World, type CompiledWorld } from './world';
import { useWorldNotesState, wantWorldNotes } from '../lib/worldNotes';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import { STATUS_LABEL, formatYear, type ControlStatus, type RegionId, type RomeEvent } from '../types';
import type { Insets } from './camera';
import type { LonLat } from './geo';
import { ON_THE_GLOBE_ID, type CardTarget } from '../lib/globeCard';
import { cardFor, cardSaid, cardPosition, type Card, type CardFit } from './card';
import { handBack } from './story';
import type { GlobeStoryPort } from './storyTypes';
import { buildControlTimeline } from '../lib/resolveControl';
import { threadEnds } from '../lib/eventPlace';
import { threadNow, useThread } from '../lib/landing';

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
  /** set when even the barest card had no room above the key: placed as if there were no key,
   *  for as long as the room and the key it was decided against stay as they were */
  keyless?: { room: Insets; key: KeyBox };
}

type KeyBox = { left: number; right: number; bottom: number; h: number };

// the empire of 117 CE, by its corners: Hadrian's wall country, Cape St Vincent, the Atlas coast,
// the First Cataract, the head of the Gulf, the Caspian side of Armenia, and Dacia's north
const EMPIRE: LonLat[] = [
  [-3, 55.5],
  [-9.5, 37],
  [-8, 32],
  [33, 24],
  [50, 30],
  [50, 40.5],
  [25, 48.5],
];

// events that come quicker than this are someone passing through (a drag along the timeline, a
// held key): the map keeps up with each, whole, and the camera sets off for the one they rest on.
// it used to begin a flight for every event passed, none of which got anywhere, and ask for each
// place's imagery on the way. a flight already under way is left to land: stopping it dead showed
// as a jolt, and after two quick presses as a camera that froze before going on. the same measure
// as useStepCadence's 'fast'
const PASSING_MS = 350;

const samePick = (a: Pick, b: Pick) => a.kind === b.kind && ('id' in a ? a.id : '') === ('id' in b ? b.id : '');
const FITS: CardFit[] = ['full', 'short', 'bare'];

const Globe = forwardRef<GlobeHandle, GlobeProps>(function Globe(props, ref) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GlobeEngine | null>(null);
  const worldRef = useRef<World | null>(null);
  const [ready, setReady] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  const [tip, setTip] = useState<Tip | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  // the card showing, for the engine's callbacks (which outlive any one render)
  const tipNow = useRef(tip);
  tipNow.current = tip;
  /** the card that came on arrival and is still to be said */
  const sayRef = useRef<Pick | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  // the event last put on the globe: a story that ends on another one frames that instead
  const lastEvent = useRef<string | null>(null);
  // the event the globe showed when `still` began: going back to it when still ends is no flight
  const stillFrom = useRef<string | null>(null);
  // when the event last changed, and the look at it that waits for the reader to rest there
  const steppedAt = useRef(-Infinity);
  const restTimer = useRef(0);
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
    return { from, to, at: there.at, text: there.said, mark: there.mark };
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
      hover: (h) => {
        if (quiet()) return;
        // a pointer over the globe is someone about to ask what something is: the words the
        // cards say come now, ahead of the first card (they are a file of their own, see
        // worldNotes.ts). someone who never touches the globe never fetches them
        if (h) wantWorldNotes(worldRef.current);
        if (h && h.pick.kind !== 'land' && h.pick.kind !== 'sea') {
          // something with a card of its own under the pointer takes the place of whatever shows,
          // except the very thing a held card already describes (its name stays under the card)
          const now = tipNow.current;
          if (now?.held && samePick(now.pick, h.pick)) return;
          if (now?.held) engineRef.current?.cancelCard();
          setTip({ ...h, held: false, fit: 'full' });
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
        const target = c.pick.kind === 'place' || c.pick.kind === 'zone' ? { kind: c.pick.kind, id: c.pick.id } : null;
        // nothing to say about it (the world has not arrived, an id it does not know): no card
        if (!w || !target || !cardFor(target, w, propsRef.current.event.year)) {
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
        if (p?.kind === 'place') return;
        if (!p || p.kind === 'land' || p.kind === 'sea') {
          P.onSelectRegion(null);
          P.onSelectPolity(null);
        } else if (p.kind === 'region') P.onSelectRegion(p.id);
        else if (p.kind === 'polity') P.onSelectPolity(p.id);
      },
      interact: () => {
        if (quiet()) return;
        setTip(null);
        wantWorldNotes(worldRef.current);
      },
      // only once the view has really moved: a press that moved nothing lit the way back to an
      // event the globe was still showing
      moved: () => {
        // a hand on the globe is the reader's own look: the one waiting for them to rest is off
        window.clearTimeout(restTimer.current);
        if (!quiet()) propsRef.current.onExplore?.();
      },
      ready: () => {
        if (!alive) return;
        setReady(true);
        propsRef.current.onReady?.();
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
        if (alive) setTip(null);
      },
      // the story is over: the app's picture as the props hold it now, and the camera back where
      // it was (or on the app's new event, if the story ended by opening one)
      storyEnded: (back, watched) => {
        if (!alive) return;
        const P = propsRef.current;
        const moved = lastEvent.current !== null && lastEvent.current !== P.event.id;
        handBack(
          engine,
          {
            insets: P.insets,
            avoid: P.avoid ?? [],
            veil: P.veil ?? true,
            year: P.event.year,
            control: P.control,
            graphics: graphicsOf(P.event, P.changed),
            selection: P.selectedRegion ? { kind: 'region', id: P.selectedRegion } : P.selectedPolity ? { kind: 'polity', id: P.selectedPolity } : null,
          },
          {
            view: back,
            watched,
            reframe: moved
              ? () => {
                  const pts = focusPoints(P.event, P.changed, engine);
                  if (pts.length) engine.frame(pts, { min: 0.3, instant: !watched });
                  else engine.home(!watched);
                  P.onLanding?.(Math.max(0, engine.landsAt() - performance.now()));
                }
              : null,
          }
        );
        // a row left open under the story still has its line to show, whole, as the entry's own
        // journeys come back
        if (!moved) engine.setThread(threadLine(), false, true);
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
      const pts = focusPoints(P.event, P.changed, engine);
      if (P.opening) engine.home(true);
      else if (pts.length) engine.frame(pts, { instant: true, min: 0.3 });
      else engine.home(true);
    }
    engine.init();

    // the Roman layer needs only the region shapes (about 80 KB) and draws as soon as they land;
    // the world layer, far bigger, follows when it arrives. without the regions the globe has
    // nothing to say (the flat map can still say it); without the world it still tells the story
    Promise.all([retryImport(() => import('../data/regions.json')), retryImport(() => import('../data/regions-globe.json'))])
      .then(([geo, globe]) => {
        if (!alive) return;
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
        if (!engine.storyActive) engine.setYear(propsRef.current.event.year);
        engine.setWorld(w);
        propsRef.current.onWorld?.(w);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const { event, control, insets, selectedRegion, selectedPolity, veil = true, avoid } = props;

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
  useEffect(() => {
    const engine = engineRef.current;
    if (engine && !engine.storyActive) engine.setInsets(insets);
  }, [insets]);

  useEffect(() => {
    const engine = engineRef.current;
    if (engine && !engine.storyActive) engine.setVeil(veil);
  }, [veil]);

  // while still, a press on the globe only ends the look (romeGrowsRun): no hand over it
  const noHand = !!props.still;
  useEffect(() => {
    engineRef.current?.setNoHand(noHand);
  }, [noHand]);

  const avoidKey = JSON.stringify(avoid ?? []);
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
    // the flight is planned first, so the change flash can be timed to land with the camera
    if (!first && lastEvent.current !== event.id && !still && !back) {
      const look = () => {
        if (engine.storyActive || propsRef.current.still) return false;
        const pts = focusPoints(event, changed, engine);
        // an event with nothing to point at goes back to the whole Mediterranean, rather than
        // leaving the last event's place on screen under this one's title
        if (pts.length) engine.frame(pts, { min: 0.3 });
        else engine.home();
        propsRef.current.onLanding?.(Math.max(0, engine.landsAt() - performance.now()));
        return true;
      };
      if (passing) {
        const before = lastEvent.current;
        restTimer.current = window.setTimeout(() => {
          // the one they rested on: its change flashes as any step's does, timed to this landing
          if (look()) engine.setRoman(control, changed, false);
          // a story began first: the camera is where the entry before left it, so the story's
          // end frames this one, as it does an entry opened under it
          else if (engine.storyActive) lastEvent.current = before;
        }, PASSING_MS);
      } else look();
    }
    // passed through, the map is this event's at once: a fade begun on every step left it
    // showing a blend of the last few, behind the year under the pointer. what it changed glows
    // for a moment, so the eye finds where the map is being redrawn
    engine.setRoman(control, changed, first || passing);
    if (passing) engine.glow(changed);
    // while still the look is at Rome's lands: no event's markers or journeys over them
    engine.setEvent(still ? { id: event.id, markers: [], movements: [], focus: [], changed } : graphicsOf(event, changed));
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

  const frameEvent = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.storyActive) return;
    const P = propsRef.current;
    const pts = focusPoints(P.event, P.changed, engine);
    if (pts.length) engine.frame(pts, { min: 0.3 });
    else engine.home();
  }, []);

  // the engine when the app may move it: not while a story has it
  const free = () => {
    const engine = engineRef.current;
    return engine && !engine.storyActive ? engine : null;
  };

  useImperativeHandle(
    ref,
    () => ({
      flyTo: (at, distance = 0.22, describe) => {
        const engine = engineRef.current;
        if (!engine || engine.storyActive) return;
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
      home: () => free()?.home(),
      frameEmpire: () => free()?.frameWithin(EMPIRE, 0.92),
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
  const tipBody = useMemo(() => (tip ? describe(tip.pick, props, worldRef.current, tip.fit) : null), [tip, props, notes]);

  // a card that came on arrival is said once, when its words are in (or could not come)
  const { onSay } = props;
  useEffect(() => {
    const said = sayRef.current;
    if (!said) return;
    const w = worldRef.current;
    if (!tip?.held || !samePick(tip.pick, said) || !w || (said.kind !== 'place' && said.kind !== 'zone')) {
      sayRef.current = null;
      return;
    }
    if (notes === 'loading') return;
    sayRef.current = null;
    const card = cardFor({ kind: said.kind, id: said.id }, w, propsRef.current.event.year);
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
  );
});

export default Globe;

function graphicsOf(e: RomeEvent, changed: RegionId[]) {
  return { id: e.id, markers: e.markers ?? [], movements: e.movements ?? [], focus: e.nonTerritorial ? e.spatialFocus ?? [] : [], changed };
}

/** what the camera should look at for an event: its markers, journeys and the regions it touched */
function focusPoints(e: RomeEvent, changed: RegionId[], engine: GlobeEngine): LonLat[] {
  const pts: LonLat[] = [];
  for (const m of e.markers ?? []) pts.push(m.at);
  for (const mv of e.movements ?? []) pts.push(...mv.path);
  const regions = new Set<RegionId>([...changed, ...(e.spatialFocus ?? [])]);
  for (const id of regions) {
    const m = REGION_META[id];
    if (m) pts.push(m.labelAnchor);
  }
  void engine;
  return pts;
}

function describe(p: Pick, props: GlobeProps, world: World | null, fit: CardFit) {
  if ((p.kind === 'place' || p.kind === 'zone') && world) {
    const card = cardFor({ kind: p.kind, id: p.id }, world, props.event.year, fit);
    return card ? <CardBody card={card} /> : null;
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
