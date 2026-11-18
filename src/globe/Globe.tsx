// the globe as a React component. everything heavy (three.js, the region geometry, the world
// layer) arrives with this chunk, after the reading panel and timeline have painted

import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { GlobeEngine, type Pick, type RegionGeo, type RegionGlobe } from './engine';
import { World, type CompiledWorld } from './world';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import { STATUS_LABEL, formatYear, type ControlStatus, type RegionId, type RomeEvent } from '../types';
import type { Insets } from './camera';
import type { LonLat } from './geo';

export interface GlobeHandle {
  flyTo: (at: [number, number], distance?: number) => void;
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
  /** the reader moved the camera by hand */
  onExplore?: () => void;
  /** the globe could not start; the shell shows its fallback */
  onFailed?: () => void;
  /** the webgl context went away; it may come back (onRestored), or the page gives up */
  onLost?: () => void;
  onRestored?: () => void;
  onWorld?: (w: World) => void;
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
      hover: (h) => setTip(h && h.pick.kind !== 'land' && h.pick.kind !== 'sea' ? h : null),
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
        propsRef.current.onExplore?.();
      },
      ready: () => alive && setReady(true),
      failed: () => propsRef.current.onFailed?.(),
      lost: () => propsRef.current.onLost?.(),
      restored: () => propsRef.current.onRestored?.(),
    });
    engineRef.current = engine;
    engine.setInsets(propsRef.current.insets);
    engine.init();

    Promise.all([import('../data/regions.json'), import('../data/regions-globe.json'), import('../data/world/generated/world.gen.json')]).then(
      ([geo, globe, world]) => {
        if (!alive) return;
        engine.setRegions(geo.default as unknown as RegionGeo, globe.default as unknown as RegionGlobe, REGION_META);
        const w = new World(world.default as unknown as CompiledWorld);
        worldRef.current = w;
        setDataReady(true);
        propsRef.current.onWorld?.(w);
        // the first view: wherever the reader's event is, arrived at without a flight
        const P = propsRef.current;
        engine.setYear(P.event.year);
        engine.setRoman(P.control, [], true);
        engine.setWorld(w);
        engine.setEvent(graphicsOf(P.event, []));
        const pts = focusPoints(P.event, P.changed, engine);
        if (pts.length) engine.frame(pts, { instant: true, min: 0.3 });
        else engine.home(true);
      }
    // without the regions the globe has nothing to say; the flat map can still say it
    ).catch(() => alive && propsRef.current.onFailed?.());
    return () => {
      alive = false;
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const { event, control, insets, selectedRegion, selectedPolity, veil = true, avoid } = props;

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
    engine.setRoman(control, changed, first);
    engine.setEvent(graphicsOf(event, changed));
    if (!first && lastEvent.current !== event.id) {
      const pts = focusPoints(event, changed, engine);
      if (pts.length) engine.frame(pts, { min: 0.3 });
    }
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

  const tipBody = useMemo(() => (tip ? describe(tip.pick, props, worldRef.current) : null), [tip, props]);

  return (
    <div className="globe-host absolute inset-0 overflow-hidden" role="img" aria-label={`Globe showing ${formatYear(event.year)}: ${event.title}`}>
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
        <div className="font-semibold text-ink">{pol.name}</div>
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
