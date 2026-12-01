// the globe as a React component. everything heavy (three.js, the region geometry, the world
// layer) arrives with this chunk, after the reading panel and timeline have painted

import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { GlobeEngine, type Pick, type RegionGeo, type RegionGlobe } from './engine';
import { World, type CompiledWorld } from './world';
import { useWorldNotesState, wantWorldNotes } from '../lib/worldNotes';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import { STATUS_LABEL, formatYear, type ControlStatus, type RegionId, type RomeEvent } from '../types';
import type { Insets } from './camera';
import type { LonLat } from './geo';
import { ON_THE_GLOBE_ID, type CardTarget } from '../lib/globeCard';

export interface GlobeHandle {
  /** turn to a point; with `describe`, raise that place's or zone's card when the camera lands */
  flyTo: (at: [number, number], distance?: number, describe?: CardTarget) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  northUp: () => void;
  frameEvent: () => void;
  home: () => void;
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
  /** insets of the area a card may cover: clear of the top bar, the reader, the timeline dock and the phone's sheet */
  cardRoom?: Insets;
  /** words for the app's live region (the globe is an image to a screen reader) */
  onSay?: (text: string) => void;
}

interface Tip {
  x: number;
  y: number;
  pick: Pick;
}

const Globe = forwardRef<GlobeHandle, GlobeProps>(function Globe(props, ref) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GlobeEngine | null>(null);
  const worldRef = useRef<World | null>(null);
  const [ready, setReady] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  const [tip, setTip] = useState<Tip | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  // one engine for the life of the component
  useEffect(() => {
    const host = hostRef.current;
    const labels = labelRef.current;
    if (!host || !labels) return;
    let alive = true;
    const engine = new GlobeEngine(host, labels, {
      hover: (h) => {
        // a pointer over the globe is someone about to ask what something is: the words the
        // cards say come now, ahead of the first card (they are a file of their own, see
        // worldNotes.ts). someone who never touches the globe never fetches them
        if (h) wantWorldNotes(worldRef.current);
        setTip(h && h.pick.kind !== 'land' && h.pick.kind !== 'sea' ? h : null);
      },
      select: (p) => {
        const P = propsRef.current;
        if (p?.kind === 'place') return;
        if (!p || p.kind === 'land' || p.kind === 'sea') {
          P.onSelectRegion(null);
          P.onSelectPolity(null);
        } else if (p.kind === 'region') P.onSelectRegion(p.id);
        else if (p.kind === 'polity') P.onSelectPolity(p.id);
      },
      interact: () => {
        setTip(null);
        wantWorldNotes(worldRef.current);
      },
      // only once the view has really moved: a press that moved nothing lit the way back to an
      // event the globe was still showing
      moved: () => propsRef.current.onExplore?.(),
      ready: () => alive && setReady(true),
      failed: () => propsRef.current.onFailed?.(),
      lost: () => propsRef.current.onLost?.(),
      restored: () => propsRef.current.onRestored?.(),
    });
    engineRef.current = engine;
    engine.setInsets(propsRef.current.insets);
    // the first view is the reader's event, framed before anything loads, so the first tiles
    // asked for are the ones that will be on screen rather than the whole planet's
    {
      const P = propsRef.current;
      const pts = focusPoints(P.event, P.changed, engine);
      if (pts.length) engine.frame(pts, { instant: true, min: 0.3 });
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
        engine.setYear(P.event.year);
        engine.setRoman(P.control, [], true);
        engine.setEvent(graphicsOf(P.event, []));
        setDataReady(true);
      })
      .catch(() => alive && propsRef.current.onFailed?.());
    retryImport(() => import('../data/world/generated/world.gen.json'), true)
      .then((world) => {
        if (!alive) return;
        const w = new World(world.default as unknown as CompiledWorld);
        worldRef.current = w;
        engine.setYear(propsRef.current.event.year);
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

  // a city's card belongs to the moment it was tapped: a new event moves the camera away from
  // it, and Escape puts it away like everything else that floats over the globe
  useEffect(() => setTip(null), [event.id]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTip(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    engineRef.current?.setInsets(insets);
  }, [insets]);

  useEffect(() => {
    engineRef.current?.setVeil(veil);
  }, [veil]);

  const avoidKey = JSON.stringify(avoid ?? []);
  useEffect(() => {
    engineRef.current?.setAvoid(JSON.parse(avoidKey));
  }, [avoidKey]);

  // a new event: the map changes, then the camera goes to look at what changed
  const lastEvent = useRef<string | null>(null);
  // keyed on the event and the control state, both stable per event, so an unrelated re-render
  // never replays the change flash
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !dataReady) return;
    const { changed } = propsRef.current;
    engine.setYear(event.year);
    const first = lastEvent.current == null;
    // the flight is planned first, so the change flash can be timed to land with the camera
    if (!first && lastEvent.current !== event.id) {
      const pts = focusPoints(event, changed, engine);
      // an event with nothing to point at goes back to the whole Mediterranean, rather than
      // leaving the last event's place on screen under this one's title
      if (pts.length) engine.frame(pts, { min: 0.3 });
      else engine.home();
      propsRef.current.onLanding?.(Math.max(0, engine.landsAt() - performance.now()));
    }
    engine.setRoman(control, changed, first);
    engine.setEvent(graphicsOf(event, changed));
    lastEvent.current = event.id;
  }, [event, control, dataReady]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !dataReady) return;
    engine.setSelection(selectedRegion ? { kind: 'region', id: selectedRegion } : selectedPolity ? { kind: 'polity', id: selectedPolity } : null);
  }, [selectedRegion, selectedPolity, dataReady]);

  const frameEvent = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const P = propsRef.current;
    const pts = focusPoints(P.event, P.changed, engine);
    if (pts.length) engine.frame(pts, { min: 0.3 });
    else engine.home();
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      flyTo: (at, distance = 0.22) => engineRef.current?.frame([at], { min: distance, max: distance }),
      zoomIn: () => engineRef.current?.zoom(1 / 1.8),
      zoomOut: () => engineRef.current?.zoom(1.8),
      northUp: () => engineRef.current?.northUp(),
      frameEvent,
      home: () => engineRef.current?.home(),
    }),
    [frameEvent]
  );

  // a card over a power or a place says a line about it, from the notes file: a card already
  // up when the notes arrive gains its line
  const notes = useWorldNotesState();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tipBody = useMemo(() => (tip ? describe(tip.pick, props, worldRef.current) : null), [tip, props, notes]);

  return (
    <div className="globe-host absolute inset-0 overflow-hidden" role="img" aria-label={`Globe showing ${formatYear(event.year)}: ${event.title}`} aria-describedby={ON_THE_GLOBE_ID}>
      <div ref={hostRef} className="absolute inset-0 touch-none select-none" />
      <div ref={labelRef} className="gl-labels pointer-events-none absolute inset-0 overflow-hidden" />
      <div className={`globe-curtain pointer-events-none absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`} />
      {tip && tipBody && (
        <div
          className="globe-tip pointer-events-none absolute z-20 max-w-64 rounded-lg px-3 py-2 text-xs"
          style={tipPlace(tip, hostRef.current, props.insets)}
        >
          {tipBody}
        </div>
      )}
    </div>
  );
});

// the card stays in the part of the screen the globe has to itself: never under the reader,
// the timeline or the sheet. near the bottom it opens upward
function tipPlace(tip: { x: number; y: number }, host: HTMLElement | null, insets: GlobeProps['insets']): React.CSSProperties {
  const w = host?.clientWidth ?? 9999;
  const h = host?.clientHeight ?? 9999;
  const left = Math.max(insets.left + 8, Math.min(tip.x + 16, w - insets.right - 264));
  const below = tip.y + 16 + 140 < h - insets.bottom;
  return below ? { left, top: tip.y + 16 } : { left, top: tip.y - 12, transform: 'translateY(-100%)' };
}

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

function describe(p: Pick, props: GlobeProps, world: World | null) {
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
  if (p.kind === 'place' && world) {
    const pl = world.data.places.find((x) => x.id === p.id);
    if (!pl) return null;
    const year = props.event.year;
    let idx = 0;
    for (let i = 1; i < pl.names.length; i++) if ((pl.names[i].from ?? Infinity) <= year) idx = i;
    const later = pl.names.slice(idx + 1);
    const earlier = pl.names.slice(0, idx);
    return (
      <>
        <div className="font-semibold text-ink">{pl.names[idx].name}</div>
        {earlier.length > 0 && <div className="text-ink-dim">Earlier {earlier.map((n) => n.name).join(', then ')}</div>}
        {later.length > 0 && (
          <div className="text-ink-dim">
            Later {later.map((n) => `${n.name} (${formatYear(n.from!)})`).join(', then ')}
          </div>
        )}
        {pl.modern && <div className="text-ink-dim">Today {pl.modern}</div>}
        {pl.note && <div className="prose-body mt-1 text-[12.5px] leading-snug text-ink">{pl.note}</div>}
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
