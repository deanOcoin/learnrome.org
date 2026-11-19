// the globe: one WebGL2 canvas, four passes a frame.
//   1. territory into an offscreen target (screen space, stencilled so the corpus wins)
//   2. space: the Milky Way and the stars of the year on screen
//   3. the planet, tile by tile, with the territory laid into its land, lit and hazed
//   4. the sky around the limb, then borders and journeys on top
// names are DOM text positioned over the canvas each frame (labels.ts)

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Points,
  Sphere,
  ClampToEdgeWrapping,
  CustomBlending,
  LinearFilter,
  LinearSRGBColorSpace,
  Matrix3,
  Matrix4,
  Mesh,
  NoToneMapping,
  OneFactor,
  AddEquation,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SrcAlphaFactor,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  WebGLRenderer,
  GreaterStencilFunc,
  KeepStencilOp,
  type IUniform,
} from 'three';
import { GlobeCamera, planFlight, stepFlight, cloneView, viewAt, type Flight, type Insets, type ViewState } from './camera';
import { Controls } from './controls';
import { TileLayer, type EarthManifest } from './tiles';
import { makeTransmittanceTexture } from './atmosphere';
import { FULLSCREEN_VERT, LAMP_FRAG, LAMP_VERT, MILKY_FRAG, SKY_FRAG } from './shaders';
import { OverlayLayer, familyColourVar } from './overlay';
import { LineSet, type LineStyle } from './lines';
import { LabelLayer, type LabelSpec } from './labels';
import { loadStars, skyMatrix } from './stars';
import { World } from './world';
import { boxOf, capOf, densify, inBox, inPolygon, toLonLat, toVec, type Box, type LonLat } from './geo';
import type { ControlStatus, Marker, Movement, RegionId, RegionMeta, RivalId } from '../types';
import { RIVAL_FAMILY, regionName } from '../data/regionNames';

export type Pick =
  | { kind: 'region'; id: RegionId; at: LonLat }
  | { kind: 'polity'; id: string; phase: number; at: LonLat }
  | { kind: 'place'; id: string; at: LonLat }
  | { kind: 'land'; at: LonLat }
  | { kind: 'sea'; at: LonLat };

export interface GlobeCallbacks {
  hover: (p: { x: number; y: number; pick: Pick } | null) => void;
  select: (p: Pick | null) => void;
  interact: () => void;
  ready: () => void;
  failed: (why: string) => void;
  /** the browser took the webgl context away; it may hand it back */
  lost?: () => void;
  restored?: () => void;
}

export interface RegionGeo {
  features: { id: string; geometry: { coordinates: number[][][][] } }[];
}

export interface RegionGlobe {
  fills: Record<string, number[][][][]>;
  arcs: { a: string; b: string; line: number[] }[];
}

export interface EventGraphics {
  id: string;
  markers: Marker[];
  movements: Movement[];
  focus: RegionId[];
  changed: RegionId[];
}

const ROMAN = new Set(['core', 'provincial', 'client', 'contested', 'transient', 'breakaway']);

const STYLES: Record<string, LineStyle> = {
  province: { colour: '--color-ink', width: 0.8, opacity: 0.2 },
  frontier: { colour: '--color-status-core', width: 1.5, opacity: 0.75 },
  contested: { colour: '--color-status-core', width: 1.3, opacity: 0.85, dash: [5, 3.5] },
  rival: { colour: '--color-ink', width: 0.9, opacity: 0.26 },
  lost: { colour: '--color-status-lost-outline', width: 1.3, opacity: 0.85, dash: [5, 4] },
  focus: { colour: '--color-ink', width: 1.4, opacity: 0.8, dash: [2, 4] },
  // cream, not gold: a selected Roman province would vanish against its own fill otherwise
  selection: { colour: '--color-ink', width: 2.2, opacity: 0.95 },
  selectionGlow: { colour: '--color-accent', width: 9, opacity: 0.28 },
  movement: { colour: '--color-ink', width: 2, opacity: 0.92, lit: false },
  migration: { colour: '--color-ink', width: 2.4, opacity: 0.7, lit: false, dash: [7, 4] },
  worldFirm: { colour: '--color-sea', width: 1.1, opacity: 0.6, lit: false },
  worldSoft: { colour: '--color-sea', width: 1.0, opacity: 0.45, lit: false, dash: [2, 4] },
};

const GLYPHS: Record<string, string> = {
  battle: '<svg class="gl-glyph" viewBox="-6 -6 12 12" aria-hidden="true"><path d="M -4 -4 L 4 4 M -4 4 L 4 -4"/></svg>',
  siege: '<svg class="gl-glyph" viewBox="-6 -6 12 12" aria-hidden="true"><path d="M -4 -4 H 4 V 4 H -4 Z"/></svg>',
  political: '<svg class="gl-glyph" viewBox="-6 -6 12 12" aria-hidden="true"><path d="M 0 -5 L 5 0 L 0 5 L -5 0 Z"/></svg>',
  founding: '<svg class="gl-glyph" viewBox="-6 -6 12 12" aria-hidden="true"><circle r="4.2"/><circle r="1.2" class="gl-fill"/></svg>',
  disaster: '<svg class="gl-glyph" viewBox="-6 -6 12 12" aria-hidden="true"><path d="M 0 -5 V 5 M -4.3 -2.5 L 4.3 2.5 M -4.3 2.5 L 4.3 -2.5"/></svg>',
  arrow: '<svg class="gl-glyph" viewBox="-6 -6 12 12" aria-hidden="true"><path d="M -4 -4 L 4 0 L -4 4 Z" class="gl-fill"/></svg>',
};

export class GlobeEngine {
  private renderer: WebGLRenderer;
  readonly cam = new GlobeCamera();
  private controls: Controls;
  private tiles: TileLayer | null = null;
  private overlay: OverlayLayer | null = null;
  private overlayRT: WebGLRenderTarget;
  private spaceScene = new Scene();
  private globeScene = new Scene();
  private skyScene = new Scene();
  private lineScene = new Scene();
  private labels: LabelLayer;
  private shared: Record<string, IUniform>;
  private world: World | null = null;
  private regions: { id: string; polys: LonLat[][][]; box: Box }[] = [];
  private regionMeta: Partial<Record<RegionId, RegionMeta>> = {};
  private arcs: RegionGlobe['arcs'] = [];
  private control: Record<string, ControlStatus> = {};
  private year = 0;
  private event: EventGraphics | null = null;
  private selection: { kind: 'region' | 'polity'; id: string } | null = null;
  private romanLines = new Map<string, LineSet>();
  private worldLines: { firm: LineSet; soft: LineSet } | null = null;
  private eventLines: LineSet[] = [];
  private lamps: Points | null = null;
  private flight: Flight | null = null;
  private dirty = true;
  private raf = 0;
  private last = performance.now();
  private disposed = false;
  private gaveUp = false;
  private contextLost = false;
  private ro: ResizeObserver;
  private knownCanvas = [document.createElement('canvas'), document.createElement('canvas')];
  private knownTex: CanvasTexture[];
  private knownFront = 0;
  private knownKey = '';
  private dpr = 1;
  private dprLimit = 2;
  private slowFrames = 0;
  private reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private hoverAt: { x: number; y: number } | null = null;
  private ready = false;
  private insetTarget: Insets = { top: 0, right: 0, bottom: 0, left: 0 };

  constructor(
    private host: HTMLElement,
    labelRoot: HTMLElement,
    private cb: GlobeCallbacks
  ) {
    const canvas = document.createElement('canvas');
    canvas.className = 'globe-canvas';
    host.prepend(canvas);
    // ?debug=globe keeps the last frame readable (so screenshots of an idle globe aren't blank)
    // and hands the engine to the console
    const debug = import.meta.env.DEV || new URLSearchParams(location.search).get('debug') === 'globe';
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: debug });
    if (debug) (window as unknown as { __globe: GlobeEngine }).__globe = this;
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.toneMapping = NoToneMapping;
    this.renderer.autoClear = false;
    this.renderer.sortObjects = true;
    canvas.addEventListener('webglcontextlost', this.lost, false);
    canvas.addEventListener('webglcontextrestored', this.restored, false);

    for (const c of this.knownCanvas) {
      c.width = 1024;
      c.height = 512;
      const g = c.getContext('2d')!;
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
    }
    this.knownTex = this.knownCanvas.map((c) => {
      const t = new CanvasTexture(c);
      // row 0 of the canvas is the north edge, and the shader samples it that way round
      t.flipY = false;
      t.wrapS = RepeatWrapping;
      t.wrapT = ClampToEdgeWrapping;
      t.minFilter = LinearFilter;
      t.magFilter = LinearFilter;
      t.generateMipmaps = false;
      return t;
    });

    this.overlayRT = new WebGLRenderTarget(1, 1, { samples: 4, stencilBuffer: true, depthBuffer: true });
    this.shared = {
      uSun: { value: new Vector3(0.5, 0.5, 0.7).normalize() },
      uCamPos: { value: new Vector3() },
      uViewport: { value: new Vector2(1, 1) },
      uViewportCss: { value: new Vector2(1, 1) },
      uDpr: { value: 1 },
      uOverlay: { value: this.overlayRT.texture },
      uKnownA: { value: this.knownTex[0] },
      uKnownB: { value: this.knownTex[1] },
      uKnownMix: { value: 1 },
      uVeil: { value: 1 },
      uTransmittance: { value: makeTransmittanceTexture() },
      uExag: { value: 8 },
      uSlopeK: { value: 20 },
      uExposure: { value: 0.3 },
      uPxPerRad: { value: 1000 },
      uTintFade: { value: 1 },
      uInvViewProj: { value: new Matrix4() },
      uSky: { value: new Matrix3() },
    };

    const quad = new PlaneGeometry(2, 2);
    const milky = new Mesh(
      quad,
      new ShaderMaterial({
        vertexShader: FULLSCREEN_VERT,
        fragmentShader: MILKY_FRAG,
        uniforms: { uInvViewProj: this.shared.uInvViewProj, uCamPos: this.shared.uCamPos, uSky: this.shared.uSky },
        depthTest: false,
        depthWrite: false,
      })
    );
    milky.frustumCulled = false;
    milky.renderOrder = -2;
    this.spaceScene.add(milky);
    const sky = new Mesh(
      quad,
      new ShaderMaterial({
        vertexShader: FULLSCREEN_VERT,
        fragmentShader: SKY_FRAG,
        uniforms: {
          uInvViewProj: this.shared.uInvViewProj,
          uCamPos: this.shared.uCamPos,
          uSun: this.shared.uSun,
          uExposure: this.shared.uExposure,
          uTransmittance: this.shared.uTransmittance,
        },
        depthTest: false,
        depthWrite: false,
        transparent: true,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: SrcAlphaFactor,
        blendEquation: AddEquation,
      })
    );
    sky.frustumCulled = false;
    this.skyScene.add(sky);

    this.labels = new LabelLayer(labelRoot);
    this.controls = new Controls(host, this.cam, {
      change: () => {
        this.flight = null;
        this.dirty = true;
      },
      interact: () => {
        this.flight = null;
        this.cb.interact();
      },
      hover: (x, y) => {
        this.hoverAt = { x, y };
        this.dirty = true;
      },
      leave: () => {
        this.hoverAt = null;
        this.cb.hover(null);
      },
      tap: (x, y) => {
        const p = this.pick(x, y);
        // a city has no panel of its own; a touch screen has no hover, so a tap shows its card
        if (p?.kind === 'place') this.cb.hover({ x, y, pick: p });
        else this.cb.select(p);
      },
      doubleTap: (x, y) => {
        const g = this.controls.hit(x, y);
        if (!g) return;
        const to = cloneView(this.cam.view);
        to.target.copy(g);
        to.distance = Math.max(0.05, this.cam.view.distance / 2.6);
        this.flyTo(to);
      },
    });
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
  }

  async init(base = '') {
    try {
      const res = await fetch(`${base}/earth/manifest.json`);
      const manifest = (await res.json()) as EarthManifest;
      if (this.disposed) return;
      this.shared.uSlopeK.value = manifest.slopeK;
      const small = Math.min(window.innerWidth, window.innerHeight) < 600;
      this.tiles = new TileLayer(`${base}/earth`, manifest, this.shared, Math.min(8, this.renderer.capabilities.getMaxAnisotropy()), () => (this.dirty = true), small);
      this.tiles.preload();
      // compile the heavy shaders in the background (KHR_parallel_shader_compile where the GPU
      // driver has it), so the first frame doesn't freeze the page while they build
      const warm = new Scene();
      const patch = this.tiles.warmup();
      warm.add(patch);
      this.cam.update();
      await Promise.all([
        this.renderer.compileAsync(warm, this.cam.cam),
        this.renderer.compileAsync(this.spaceScene, this.cam.cam),
        this.renderer.compileAsync(this.skyScene, this.cam.cam),
      ]).catch(() => undefined);
      // the warm-up material stays alive: disposing it would release the very program it built
      if (this.disposed) return;
      loadStars(`${base}/sky/stars.bin`, this.shared).then((p) => {
        if (!p || this.disposed) return;
        this.spaceScene.add(p);
        this.dirty = true;
      });
    } catch (e) {
      // an engine already thrown away (a remount, a dev reload) has nobody left to tell
      if (!this.disposed) this.cb.failed(String(e));
      return;
    }
    if (this.disposed) return;
    this.loop();
  }

  // ------------------------------------------------------------ data in

  setRegions(geo: RegionGeo, globe: RegionGlobe, meta: Partial<Record<RegionId, RegionMeta>>) {
    this.regions = geo.features.map((f) => {
      const polys = f.geometry.coordinates.map((poly) => poly.map((ring) => ring.map((p) => [p[0], p[1]] as LonLat)));
      return { id: f.id, polys, box: boxOf(polys.map((p) => p[0])) };
    });
    this.regionMeta = meta;
    this.arcs = globe.arcs;
    this.overlay = new OverlayLayer(this.shared, globe.fills);
    for (const k of ['province', 'frontier', 'contested', 'rival', 'lost', 'focus', 'selectionGlow', 'selection']) {
      this.romanLines.set(k, new LineSet(this.lineScene, this.shared, STYLES[k], k === 'selection' ? 4 : k === 'selectionGlow' ? 3 : 1));
    }
    const firm = new LineSet(this.overlay.scene, this.shared, STYLES.worldFirm, 4, 'overlay');
    const soft = new LineSet(this.overlay.scene, this.shared, STYLES.worldSoft, 4, 'overlay');
    // world borders live in the territory target: under the corpus, above the world's fills
    for (const l of [firm, soft]) {
      l.mat.stencilWrite = true;
      l.mat.stencilRef = 3;
      l.mat.stencilFunc = GreaterStencilFunc;
      l.mat.stencilFail = KeepStencilOp;
      l.mat.stencilZPass = KeepStencilOp;
      l.mat.stencilWriteMask = 0;
    }
    this.worldLines = { firm, soft };
    this.dirty = true;
  }

  setWorld(world: World) {
    this.world = world;
    this.applyYear(true);
    this.rebuildLabels();
  }

  setYear(year: number) {
    if (year === this.year) return;
    this.year = year;
    this.shared.uSky.value = skyMatrix(year, 0.8);
    this.applyYear(false);
    this.rebuildLabels();
  }

  setRoman(control: Record<RegionId, ControlStatus>, changed: RegionId[], instant: boolean) {
    this.control = control;
    this.overlay?.setRoman(control, new Set(changed), instant || this.reduceMotion);
    this.rebuildRomanLines();
    this.rebuildLabels();
    this.dirty = true;
  }

  setEvent(g: EventGraphics) {
    this.event = g;
    for (const l of this.eventLines) l.dispose();
    this.eventLines = [];
    for (const m of g.movements) {
      const l = new LineSet(this.lineScene, this.shared, m.kind === 'migration' ? STYLES.migration : STYLES.movement, 6);
      l.set([m.path]);
      l.mat.uniforms.uProgress.value = this.reduceMotion ? 1 : 0;
      l.opacity = l.target;
      l.mat.uniforms.uOpacity.value = l.target;
      this.eventLines.push(l);
    }
    const focus = this.romanLines.get('focus');
    focus?.set(g.focus.flatMap((id) => this.outlineOf(id)));
    this.rebuildLabels();
    this.dirty = true;
  }

  setSelection(sel: { kind: 'region' | 'polity'; id: string } | null) {
    this.selection = sel;
    const line = this.romanLines.get('selection');
    const glow = this.romanLines.get('selectionGlow');
    const outline = (lines: LonLat[][]) => {
      line?.set(lines);
      glow?.set(lines);
    };
    if (!sel) {
      this.overlay?.select(null);
      outline([]);
    } else if (sel.kind === 'region') {
      const r = this.regions.find((x) => x.id === sel.id);
      this.overlay?.select(r ? r.polys : null, '--color-ink');
      outline(this.outlineOf(sel.id as RegionId));
    } else if (this.world) {
      const a = this.world.active(this.year).find((p) => p.polity.id === sel.id);
      this.overlay?.select(a ? a.rings.map((r) => [r]) : null, '--color-ink');
      outline(a ? a.phase.border.map((b) => densify(pairsOf(b), 0.5)) : []);
    }
    this.dirty = true;
  }

  /** the part of the screen the chrome leaves free; the planet glides to centre itself in it */
  setInsets(i: Insets, instant = false) {
    this.insetTarget = { ...i };
    if (instant || this.reduceMotion || !this.ready) this.cam.insets = { ...i };
    this.dirty = true;
  }

  /** chrome over the globe that names should keep clear of, css px */
  setAvoid(rects: { x: number; y: number; w: number; h: number }[]) {
    this.labels.avoid = rects.map((r) => [r.x, r.y, r.x + r.w, r.y + r.h]);
    this.dirty = true;
  }

  setVeil(on: boolean) {
    this.shared.uVeil.value = on ? 1 : 0;
    this.rebuildLabels();
    this.dirty = true;
  }

  // ------------------------------------------------------------ the camera

  /** fly to show every point, centred in the free area */
  frame(points: LonLat[], opts: { instant?: boolean; min?: number; max?: number } = {}) {
    const cap = capOf(points);
    if (!cap) return;
    const r = Math.max(cap.radius, 0.012);
    let d = this.cam.distanceToFit(r);
    if (opts.min != null) d = Math.max(d, opts.min);
    if (opts.max != null) d = Math.min(d, opts.max);
    const to: ViewState = { target: cap.center.clone(), distance: d, heading: 0, tilt: 0 };
    if (opts.instant) {
      this.cam.view = to;
      this.flight = null;
      this.dirty = true;
    } else this.flyTo(to);
  }

  flyTo(to: ViewState) {
    this.controls.stopSpin();
    this.flight = planFlight(this.cam.view, to, performance.now(), this.reduceMotion);
    this.dirty = true;
  }

  /** the whole planet, the Mediterranean in front */
  home(instant = false) {
    const to = viewAt(22, 30, this.cam.globeDistance());
    if (instant) {
      this.cam.view = to;
      this.dirty = true;
    } else this.flyTo(to);
  }

  zoom(factor: number) {
    const to = cloneView(this.cam.view);
    to.distance *= factor;
    this.flyTo(to);
  }

  northUp() {
    const to = cloneView(this.cam.view);
    to.heading = 0;
    to.tilt = 0;
    this.flyTo(to);
  }

  /** dev: draw frames without requestAnimationFrame, which a hidden tab never fires */
  debugFrames(n = 1) {
    for (let i = 0; i < n; i++) {
      this.dirty = true;
      this.last = performance.now() - 50;
      cancelAnimationFrame(this.raf);
      this.loop();
    }
  }

  /** dev and tests: jump straight to a view */
  debugView(lon: number, lat: number, distance: number, heading = 0, tilt = 0) {
    this.flight = null;
    this.cam.view = { ...viewAt(lon, lat, distance), heading, tilt };
    this.dirty = true;
  }

  view() {
    return { lonlat: toLonLat(this.cam.view.target), distance: this.cam.view.distance, heading: this.cam.view.heading, tilt: this.cam.view.tilt };
  }

  // ------------------------------------------------------------ derived state

  private outlineOf(id: RegionId): LonLat[][] {
    const r = this.regions.find((x) => x.id === id);
    if (!r) return [];
    return r.polys.flatMap((p) => p.map((ring) => densify(ring, 0.5)));
  }

  private rebuildRomanLines() {
    const groups: Record<string, LonLat[][]> = { province: [], frontier: [], contested: [], rival: [], lost: [] };
    for (const arc of this.arcs) {
      const sa = this.control[arc.a] ?? 'unshown';
      const sb = this.control[arc.b] ?? 'unshown';
      const ra = ROMAN.has(sa);
      const rb = ROMAN.has(sb);
      const line = pairsOf(arc.line);
      if (ra && rb) {
        if (sa === 'contested' || sb === 'contested') groups.contested.push(line);
        else groups.province.push(line);
      } else if (ra || rb) {
        const s = ra ? sa : sb;
        if (s === 'contested') groups.contested.push(line);
        else groups.frontier.push(line);
      } else if (sa.startsWith('rival') || sb.startsWith('rival')) {
        if (sa !== sb) groups.rival.push(line);
      }
    }
    for (const r of this.regions) if (this.control[r.id] === 'lost') groups.lost.push(...this.outlineOf(r.id as RegionId));
    for (const [k, lines] of Object.entries(groups)) this.romanLines.get(k)?.set(lines);
  }

  private applyYear(instant: boolean) {
    if (!this.world || !this.overlay) return;
    const active = this.world.active(this.year);
    const wanted = new Map<string, { build: () => LonLat[][][]; colour: string; strength: number; order: number }>();
    const firm: LonLat[][] = [];
    const soft: LonLat[][] = [];
    for (const a of active) {
      const soft_ = a.polity.kind === 'peoples' || a.polity.kind === 'confederation';
      const base = soft_ ? 0.36 : 0.5;
      const strength = a.known ? base : base * 0.45;
      const colour = familyColourVar(a.polity.family);
      // where two fills overlap the first drawn wins (the stencil), so draw in a fixed order:
      // great powers before lesser ones, states before peoples, the larger before the smaller,
      // held land before outer reach
      const area = 0.08 * (1 - Math.min(1, Math.log10(1 + a.phase.areaKm2) / 7.5));
      const order = 1 + (a.polity.rank - 1) * 0.2 + (soft_ ? 0.1 : 0) + area + tieBreak(a.polity.id);
      wanted.set(`${a.polity.id}#${a.index}`, { build: () => a.rings.map((r) => [r]), colour, strength, order });
      if (a.outer.length) wanted.set(`${a.polity.id}#${a.index}#outer`, { build: () => a.outer.map((r) => [r]), colour, strength: strength * 0.5, order: order + 1 });
      for (const b of a.phase.border) (soft_ ? soft : firm).push(pairsOf(b));
    }
    this.overlay.setWorld(wanted, instant || this.reduceMotion);
    this.updateLamps();
    this.worldLines?.firm.set(firm);
    this.worldLines?.soft.set(soft);
    this.updateKnown(instant);
    if (this.selection?.kind === 'polity') this.setSelection(this.selection);
    this.dirty = true;
  }

  private updateLamps() {
    if (!this.world) return;
    const lit = this.world.places(this.year).filter((p) => p.place.rank <= 2);
    const pos = new Float32Array(lit.length * 3);
    const size = new Float32Array(lit.length);
    lit.forEach(({ place }, i) => {
      const v = toVec(place.at[0], place.at[1]);
      pos.set([v.x, v.y, v.z], i * 3);
      size[i] = place.rank === 1 ? 7 : 4.5;
    });
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('size', new BufferAttribute(size, 1));
    g.boundingSphere = new Sphere(new Vector3(), 1.01);
    if (!this.lamps) {
      this.lamps = new Points(
        g,
        new ShaderMaterial({
          vertexShader: LAMP_VERT,
          fragmentShader: LAMP_FRAG,
          uniforms: { uSun: this.shared.uSun, uCamPos: this.shared.uCamPos, uDpr: this.shared.uDpr },
          blending: AdditiveBlending,
          transparent: true,
          depthTest: true,
          depthWrite: false,
        })
      );
      this.lamps.frustumCulled = false;
      this.lamps.renderOrder = 1;
    } else {
      this.lamps.geometry.dispose();
      this.lamps.geometry = g;
    }
  }

  private updateKnown(instant: boolean) {
    if (!this.world?.hasZones) return;
    const known = this.world.knownZones(this.year);
    const key = known.map((z) => z.z.id).join(',');
    if (key === this.knownKey) return;
    this.knownKey = key;
    const back = 1 - this.knownFront;
    const c = this.knownCanvas[back];
    const g = c.getContext('2d')!;
    g.save();
    g.fillStyle = '#000';
    g.fillRect(0, 0, c.width, c.height);
    // soft edges: the edge of the known world was a blur of rumour, not a line
    if ('filter' in g) g.filter = 'blur(7px)';
    g.fillStyle = '#fff';
    for (const z of known) {
      g.beginPath();
      for (const ring of z.rings) {
        ring.forEach(([lon, lat], i) => {
          const x = ((lon + 180) / 360) * c.width;
          const y = ((90 - lat) / 180) * c.height;
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        });
        g.closePath();
      }
      g.fill();
    }
    g.restore();
    this.knownTex[back].needsUpdate = true;
    this.knownFront = back;
    // crossfade from the old horizon to the new one
    this.shared.uKnownA.value = this.knownTex[1 - back];
    this.shared.uKnownB.value = this.knownTex[back];
    this.shared.uKnownMix.value = instant || this.reduceMotion ? 1 : 0;
  }

  private rebuildLabels() {
    const specs: LabelSpec[] = [];
    const statusRank: Record<string, number> = { core: 60, provincial: 50, client: 40, contested: 45, transient: 42, breakaway: 44 };
    const shown = (s: string) => s !== 'unshown' && s !== 'lost';
    // a corpus region held by someone other than Rome is named for whoever held it, when the
    // world layer knows them (Carthage, not "Africa Proconsularis", in 216 BCE)
    const takenOver = new Set<string>();
    const polityLabels: LabelSpec[] = [];
    if (this.world) {
      for (const a of this.world.active(this.year)) {
        const host = this.regions.find((r) => shown(this.control[r.id] ?? 'unshown') && inBox(a.phase.label, r.box) && r.polys.some((p) => inPolygon(a.phase.label, p)));
        if (host) {
          // the corpus has the say over its regions. a polity only names one when it is the
          // kind of power the corpus says held it (a Hellenistic kingdom where the corpus has a
          // Hellenistic rival); under Rome, or under a different rival, it defers
          const s = this.control[host.id] ?? 'unshown';
          const rival = s.startsWith('rival-') ? (s.slice(6) as RivalId) : null;
          if (!rival || RIVAL_FAMILY[rival] !== a.polity.family) continue;
          takenOver.add(host.id);
        }
        // the world isn't labelled from the start: a people the Mediterranean hadn't heard of
        // keeps its name until you come close enough to go looking for it. that goes by the
        // land as well as the people: nobody in Constantinople could have named the Guptas,
        // but India had been on the map since Megasthenes, so the name stands where the veil
        // doesn't fall (places are judged the same way, by where they are)
        const heardOf = a.known || this.world.isKnown(a.phase.label, this.year);
        const veiled = !heardOf && this.shared.uVeil.value > 0.5;
        polityLabels.push({
          id: `p:${a.polity.id}`,
          at: a.phase.label,
          text: (a.phase.name ?? a.polity.name).replace(/^the /, ''),
          kind: 'polity',
          priority: 300 + (3 - a.polity.rank) * 60 + Math.min(40, Math.log10(1 + a.phase.areaKm2) * 4) - (veiled ? 120 : 0) + (host ? 150 : 0),
          minZoom: (a.polity.rank === 1 ? 0 : a.polity.rank === 2 ? 11 : 22) + (veiled ? 26 : 0),
          muted: !heardOf,
          variant: host ? 'gl-rival' : `gl-rank-${a.polity.rank}${a.polity.kind === 'peoples' || a.polity.kind === 'confederation' ? ' gl-soft' : ''}`,
        });
      }
    }
    for (const r of this.regions) {
      const s = this.control[r.id] ?? 'unshown';
      if (!shown(s) || takenOver.has(r.id)) continue;
      const m = this.regionMeta[r.id as RegionId];
      if (!m) continue;
      const rival = s.startsWith('rival');
      specs.push({
        id: `r:${r.id}`,
        at: m.labelAnchor,
        // the Roman province names only make sense once there's a province
        text: regionName(r.id as RegionId, s, m.name, this.year),
        kind: 'region',
        priority: 500 + (statusRank[s] ?? 30) - m.labelMinZoom * 10,
        minZoom: 9 + m.labelMinZoom * 9,
        variant: rival ? 'gl-rival' : undefined,
      });
    }
    specs.push(...polityLabels);
    if (this.world) {
      for (const { place, name } of this.world.places(this.year)) {
        const unknown = !this.world.isKnown(place.at, this.year);
        const veiled = unknown && this.shared.uVeil.value > 0.5;
        specs.push({
          id: `c:${place.id}`,
          at: place.at,
          text: name,
          kind: 'place',
          priority: 100 + (3 - place.rank) * 50 - (veiled ? 60 : 0),
          minZoom: (place.rank === 1 ? 16 : place.rank === 2 ? 30 : 55) + (veiled ? 30 : 0),
          muted: unknown,
          variant: `gl-rank-${place.rank}`,
          glyph: '<span class="gl-dot"></span>',
        });
      }
    }
    if (this.event) {
      this.event.markers.forEach((m, i) => {
        specs.push({ id: `m:${this.event!.id}:${i}`, at: m.at, text: m.label, kind: 'marker', priority: 2000, pinned: true, glyph: GLYPHS[m.type], variant: `gl-${m.type}` });
      });
      this.event.movements.forEach((m, i) => {
        if (m.path.length < 2) return;
        const mid = m.path[Math.floor(m.path.length / 2)];
        specs.push({ id: `v:${this.event!.id}:${i}`, at: mid, text: m.label, kind: 'movement', priority: 1500, pinned: true });
        specs.push({ id: `a:${this.event!.id}:${i}`, at: m.path[m.path.length - 1], text: '', kind: 'arrow', priority: 1600, pinned: true, glyph: GLYPHS.arrow, angleFrom: m.path[m.path.length - 2] });
      });
    }
    this.labels.set(specs);
    this.dirty = true;
  }

  // ------------------------------------------------------------ picking

  pick(x: number, y: number): Pick | null {
    const g = this.controls.hit(x, y);
    if (!g) return null;
    const at = toLonLat(g);
    const place = this.labels.hitPlace(x, y);
    if (place) return { kind: 'place', id: place.slice(2), at };
    for (const r of this.regions) {
      if (!inBox(at, r.box)) continue;
      if (r.polys.some((p) => inPolygon(at, p))) {
        const s = this.control[r.id] ?? 'unshown';
        if (s !== 'unshown') return { kind: 'region', id: r.id as RegionId, at };
        break;
      }
    }
    if (this.world) {
      const a = this.world.polityAt(at, this.year);
      if (a) return { kind: 'polity', id: a.polity.id, phase: a.index, at };
    }
    return { kind: 'land', at };
  }

  // ------------------------------------------------------------ the frame

  private resize = () => {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (!w || !h) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.dprLimit);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = `${w}px`;
    this.renderer.domElement.style.height = `${h}px`;
    this.cam.setSize(w, h);
    const bw = Math.round(w * this.dpr);
    const bh = Math.round(h * this.dpr);
    this.overlayRT.setSize(bw, bh);
    this.shared.uViewport.value.set(bw, bh);
    this.shared.uViewportCss.value.set(w, h);
    this.shared.uDpr.value = this.dpr;
    this.dirty = true;
  };

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    let animating = false;
    if (this.flight) {
      const done = stepFlight(this.flight, now, this.cam.view);
      if (done) this.flight = null;
      animating = true;
    }
    if (this.controls.step(dt * 1000)) animating = true;
    if (this.overlay?.animate(dt)) animating = true;
    for (const l of this.romanLines.values()) if (l.animate(dt)) animating = true;
    if (this.worldLines) {
      if (this.worldLines.firm.animate(dt)) animating = true;
      if (this.worldLines.soft.animate(dt)) animating = true;
    }
    for (const l of this.eventLines) {
      const p = l.mat.uniforms.uProgress;
      if (p.value < 1) {
        p.value = Math.min(1, p.value + dt / 1.5);
        animating = true;
      }
    }
    const ins = this.cam.insets;
    const tgt = this.insetTarget;
    if (ins.top !== tgt.top || ins.right !== tgt.right || ins.bottom !== tgt.bottom || ins.left !== tgt.left) {
      const k = 1 - Math.exp(-dt / 0.12);
      const ease = (a: number, b: number) => (Math.abs(b - a) < 0.5 ? b : a + (b - a) * k);
      this.cam.insets = { top: ease(ins.top, tgt.top), right: ease(ins.right, tgt.right), bottom: ease(ins.bottom, tgt.bottom), left: ease(ins.left, tgt.left) };
      animating = true;
    }
    const km = this.shared.uKnownMix;
    if (km.value < 1) {
      km.value = Math.min(1, km.value + dt / 1.2);
      animating = true;
    }
    if (!this.dirty && !animating) return;
    this.dirty = false;
    const t0 = performance.now();
    this.render();
    if (this.hoverAt) {
      const { x, y } = this.hoverAt;
      const p = this.pick(x, y);
      this.cb.hover(p ? { x, y, pick: p } : null);
      this.hoverAt = null;
    }
    this.adapt(performance.now() - t0, animating);
  };

  // drop resolution on devices that can't keep up, but only while something is moving
  private adapt(ms: number, moving: boolean) {
    if (!moving) return;
    if (ms > 22) this.slowFrames++;
    else this.slowFrames = Math.max(0, this.slowFrames - 1);
    if (this.slowFrames > 20 && this.dpr > 1) {
      this.dprLimit = Math.max(1, this.dpr - 0.5);
      this.slowFrames = 0;
      this.resize();
    }
  }

  private render() {
    const cam = this.cam;
    cam.update();
    const sh = this.shared;
    sh.uCamPos.value.copy(cam.position);
    // studio light from the upper left, so whatever you look at is lit and the terminator
    // falls across the far limb
    const back = cam.forward.clone().negate();
    sh.uSun.value.copy(cam.right).multiplyScalar(-0.6).addScaledVector(cam.up, 0.55).addScaledVector(back, 0.58).normalize();
    sh.uPxPerRad.value = cam.focalPx() / Math.max(1e-6, cam.view.distance);
    // relief exaggeration eases off as you come in, so mountains read from orbit without
    // turning into cliffs up close
    const d = cam.view.distance;
    sh.uExag.value = 3 + 9 * Math.min(1, Math.max(0, (d - 0.08) / 2.2));
    sh.uTintFade.value = 0.5 + 0.5 * Math.min(1, Math.max(0, (d - 0.05) / 0.5));
    sh.uInvViewProj.value.multiplyMatrices(cam.cam.projectionMatrix, cam.cam.matrixWorldInverse).invert();

    const loading = this.tiles ? this.tiles.update(cam) : true;
    this.globeScene.clear();
    if (this.tiles) for (const m of this.tiles.meshes) this.globeScene.add(m);
    if (this.lamps) this.globeScene.add(this.lamps);
    if (loading) this.dirty = true;

    const r = this.renderer;
    if (this.overlay) {
      r.setRenderTarget(this.overlayRT);
      r.setClearColor(0x000000, 0);
      r.clear(true, true, true);
      r.render(this.overlay.scene, cam.cam);
    }
    r.setRenderTarget(null);
    r.setClearColor(0x000000, 1);
    r.clear(true, true, true);
    r.render(this.spaceScene, cam.cam);
    r.render(this.globeScene, cam.cam);
    r.render(this.skyScene, cam.cam);
    r.render(this.lineScene, cam.cam);
    this.labels.update(cam);

    if (!this.ready && this.tiles?.baseReady()) {
      this.ready = true;
      this.cb.ready();
    } else if (!this.ready && !this.gaveUp && this.tiles?.baseFailed()) {
      this.gaveUp = true;
      this.cb.failed('imagery');
    }
  }

  // keeping the context lets the browser give it back after a gpu reset or a long spell in a
  // background tab; the page decides how long to wait before settling for the flat map
  private lost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.raf);
    this.contextLost = true;
    if (this.disposed) return;
    if (this.cb.lost) this.cb.lost();
    else this.cb.failed('context lost');
  };

  private restored = () => {
    if (!this.disposed) this.cb.restored?.();
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.controls.dispose();
    // after a lost context the GPU objects died with it, and deleting them now would only
    // trouble the context that replaced it
    if (this.contextLost) {
      this.labels.dispose();
      this.renderer.domElement.remove();
      return;
    }
    this.tiles?.dispose();
    this.overlay?.dispose();
    this.labels.dispose();
    for (const l of this.romanLines.values()) l.dispose();
    for (const l of this.eventLines) l.dispose();
    this.worldLines?.firm.dispose();
    this.worldLines?.soft.dispose();
    this.overlayRT.dispose();
    for (const t of this.knownTex) t.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

/** a small, stable offset from an id, so equal-ranked fills always stack the same way */
function tieBreak(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return (h % 997) / 1e5;
}

function pairsOf(flat: number[]): LonLat[] {
  const out: LonLat[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push([flat[i], flat[i + 1]]);
  return out;
}

