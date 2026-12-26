// the globe: one WebGL2 canvas, a few passes a frame.
//   1. territory into an offscreen target (screen space, stencilled so the corpus wins)
//   2. the planet, tile by tile, with the territory laid into its land, lit and hazed
//   3. space, only where the planet isn't (the Milky Way and the stars of the year on screen,
//      depth-tested at the far plane), then the city lights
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
  SRGBColorSpace,
  SrcAlphaFactor,
  Texture,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  WebGLRenderer,
  GreaterStencilFunc,
  KeepStencilOp,
  type IUniform,
  RedFormat,
  UnsignedByteType,
  OrthographicCamera,
} from 'three';
import { GlobeCamera, MAX_DISTANCE, MIN_DISTANCE, bringTo, planFlight, stepFlight, cloneView, viewAt, type Flight, type Insets, type ViewState } from './camera';
import { FrameState, StoryLayer, keepScale, safeYear, toView } from './story';
import type { GlobeFrame, GlobeStoryPort, StoryLit, StoryMark, StoryRoute, StoryView } from './storyTypes';
import { Controls } from './controls';
import { TileLayer } from './tiles';
import earth from '../lib/earth.gen.json';
import { globeIsUp } from './watchdog';
import { smallScreen } from './support';
import { makeTransmittanceTexture } from './atmosphere';
import { FULLSCREEN_VERT, LAMP_FRAG, LAMP_VERT, LINE_GAPS, MILKY_BAKE_FRAG, MILKY_FRAG, SKY_FRAG } from './shaders';
import { KEEP_GEOMETRY, OverlayLayer, familyColourVar, statusColourVar } from './overlay';
import { cssLinear } from './palette';
import { LineSet, type LinePart, type LineStyle } from './lines';
import { LabelLayer, isGlyph, onSand, type LabelSpec } from './labels';
import { loadStars, skyMatrix } from './stars';
import { World, drawOrder, type ActivePhase } from './world';
import { boxOf, capOf, densify, inBox, inPolygon, pairs, raySphere, toLonLat, toVec, type Box, type LonLat } from './geo';
import { romeLands, romeName, storyLandAt, type RomeLand, type RomeName } from './romeName';
import { WORK_LOOKS, besideOf, labelOf, nearestLine, partsOf, sitesIn, stands, type WorkPart } from './works';
import { km as kmBetween } from '../lib/placeCandidates';
import type { ControlStatus, Marker, Movement, RegionId, RegionMeta, RivalId } from '../types';
import type { SiteWork, Work } from '../data/works/types';
import type { Feature, River } from '../data/terrain/types';
import { LOCAL_NAME, RIVAL_FAMILY, regionName } from '../data/regionNames';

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

export type Pick =
  | { kind: 'region'; id: RegionId; at: LonLat }
  | { kind: 'polity'; id: string; phase: number; at: LonLat }
  | { kind: 'place'; id: string; at: LonLat }
  // a horizon zone, described at this point. pick() never returns one: only raiseOnArrival and
  // a tap on dim ground make it
  | { kind: 'zone'; id: string; at: LonLat }
  // something built (a road, a wall, a wonder), and a piece of the land's own furniture (a river,
  // a sea, a range): each has a card
  | { kind: 'work'; id: string; at: LonLat }
  | { kind: 'nature'; id: string; at: LonLat }
  // an event tied to the open one, marked at its own place: a press opens it
  | { kind: 'tie'; id: string; at: LonLat }
  // the open event's own mark or its name: a press there is about the event, not the land under it
  | { kind: 'mark'; at: LonLat }
  | { kind: 'land'; at: LonLat }
  | { kind: 'sea'; at: LonLat };

type CardPick = Extract<Pick, { kind: 'place' | 'zone' | 'work' | 'nature' }>;

export interface GlobeCallbacks {
  /** what the pointer is over, or what a press landed on (pressed), where that has a card and no panel */
  hover: (p: { x: number; y: number; pick: Pick } | null, pressed?: boolean) => void;
  select: (p: Pick | null) => void;
  interact: () => void;
  /** a hand moved the view (a drag, a pinch, the wheel, a double tap): not a press that moved nothing */
  moved?: () => void;
  ready: () => void;
  failed: (why: string) => void;
  /** the browser took the webgl context away; it may hand it back */
  lost?: () => void;
  restored?: () => void;
  /** a card raised by a press or on arrival, which stays until something puts it away; null puts it away.
   *  'move' is the same card at a new screen position */
  card?: (c: { x: number; y: number; pick: Pick } | null, by: 'press' | 'arrival' | 'move') => void;
  /** a story's Roman lands: the state after a corpus event (the app's own fold of its events), null for an id it doesn't know */
  romanAfter?: (eventId: string) => Record<RegionId, ControlStatus> | null;
  /** a story took the globe: whatever the app had raised over it goes */
  storyBegan?: () => void;
  /** the time lens asked for from outside the app (the debug hook): the app owns its state */
  lens?: (ask: LensAsk | null) => void;
  /** a story ended and its layers are gone: give the globe the app's picture back and take the camera back to `back` */
  storyEnded?: (back: ViewState | null, watched: boolean) => void;
}

/** the time lens on screen: css px, and the corpus as it stood in its year */
export interface Lens {
  x: number;
  y: number;
  r: number;
  year: number;
  control: Record<RegionId, ControlStatus>;
  /** an authored pair's place, while the glass shows the pair's own year: its name stays in the glass */
  own?: LonLat;
}

/** a lens asked for by place or by screen point, and by an event or a year */
export interface LensAsk {
  x?: number;
  y?: number;
  at?: LonLat;
  r?: number;
  event?: string;
  year?: number;
  /** the state of the map after this entry */
  index?: number;
  /** the camera has brought the ground under where the glass goes: open there, wherever that is */
  placed?: boolean;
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

// the corpus's golds. a name whose point lies on one, or on the pale sand below (SAND), is set in
// ivory, never thinned, on a denser dark halo (names.css .gl-ground): there a name's ink at its
// usual step was no brighter than the ground (Samosata 1.6:1 on Trajan's gold, the Euphrates 2.5:1,
// Damascus, Petra and Memphis under 1.5:1 on the sand), and a grayscale shot lost it
const GOLD = new Set(['core', 'provincial', 'transient', 'breakaway']);

// Rome's own name on its land (romeName.ts), in the type of a great power's and the accent gold.
// it shows from the whole planet in to this many surface px a degree, which is where the
// capital's dot and its word "Rome" come in (16, a first-rank place's minZoom): the two are never
// on screen together, and by 18 the provinces' own names (Etruria, then Latium) have the land.
// under a story it obeys `names` like any name of the app's (its id is not a story's).
// beside an entry's own mark it steps a line up or down rather than go unshown (35 entries mark
// something near Rome), and where it still has no room, or the view is closer than its zoom, the
// capital's dot and word are owed the place at any zoom: the two share a label group, so only one
// of them is ever drawn. where an entry's own marker already says "Rome" on Rome (12 do), that is
// the word there, and neither of these is printed beside it
const ROME_NAME_ID = 'rome-land';
const ROME_NAME_MAX_ZOOM = 16;

// while a story runs, faded fills keep their geometry for many more years than the app needs:
// Alexander's opening alone shows about 150 phases, and a story steps back and forth over them
const STORY_KEEP = 640;
// a story asks for a shot's imagery a few seconds before it flies there; held this long
const PREFETCH_HOLD_MS = 15000;
// years a story steps through faster than this (ms apart) land whole, with no fade
const FAST_STEP_MS = 450;
// how long the globe's room must hold still before a flight under way is aimed into it: a turned
// phone's size and the insets that go with it come a moment apart, and a window's edge is dragged
const ROOM_STILL_MS = 50;
// a slice of warming ahead, when the page has no idle time to offer
const WARM_SLICE_MS = 4;

// how many of the lens's year's names the glass holds at most
const LENS_NAMES = 4;
// an authored pair's own place is the lens year's city this near the pair's center, km (Pompeii's
// center has none in 80 CE: Neapolis, 22 km off, is not the pair's place)
const OWN_PLACE_KM = 15;
// the Roman borders the time lens cuts at its rim, and draws again inside it for its own year
const LENS_LINES = ['province', 'frontierGlow', 'frontier', 'contested', 'rival', 'lost'] as const;
// the one slow pulse of the changed lands' edges as the lens's year changes, seconds; and their
// strength after it, and at its height
const LENS_PULSE = 1.8;
const LENS_EDGE = 0.78;
const LENS_EDGE_PEAK = 1;

const STYLES: Record<string, LineStyle> = {
  province: { colour: '--color-ink', width: 0.8, opacity: 0.2 },
  // the empire's outer edge: a firm gold line with a soft band of gold either side of it, so the
  // edge of Rome reads from orbit (as a hairline it was no heavier than a province's border)
  frontier: { colour: '--color-status-core', width: 1.7, opacity: 0.9 },
  frontierGlow: { colour: '--color-status-core', width: 8, opacity: 0.2 },
  contested: { colour: '--color-status-core', width: 1.3, opacity: 0.85, dash: [5, 3.5] },
  rival: { colour: '--color-ink', width: 0.9, opacity: 0.26 },
  lost: { colour: '--color-status-lost-outline', width: 1.3, opacity: 0.85, dash: [5, 4] },
  focus: { colour: '--color-ink', width: 1.4, opacity: 0.8, dash: [2, 4] },
  // cream, not gold: a selected Roman province would vanish against its own fill otherwise
  selection: { colour: '--color-ink', width: 2.2, opacity: 0.95 },
  selectionGlow: { colour: '--color-accent', width: 9, opacity: 0.28 },
  // the region a link in the reading points at: its edge, plain, for as long as the pointer is on the word
  point: { colour: '--color-ink', width: 1.6, opacity: 0.9 },
  movement: { colour: '--color-ink', width: 2, opacity: 0.92, lit: false },
  // dotted: a tie between two events, not a road anyone took. cream as the selection is, and for
  // its reason: most threads cross Roman land. the dark band under it carries the dots over gold
  // and pale desert alike, where two px of cream at 0.4 under them was lost
  thread: { colour: '--color-ink', width: 2.6, opacity: 1, lit: false, dash: [2.6, 4.4] },
  threadUnder: { colour: '--color-space', width: 6, opacity: 0.5, lit: false },
  migration: { colour: '--color-ink', width: 2.4, opacity: 0.7, lit: false, dash: [7, 4] },
  // these go into the territory, whose shader draws a lighter edge wherever two fills differ
  // (GLOBE_FRAG cutAt). a firm border between two states of one color only has to differ enough to
  // wake it, and then shows as a softer edge of the same kind. dark, it was a line between two bright ones
  worldFirm: { colour: '--color-ink', width: 1.2, opacity: 0.026, lit: false },
  worldSoft: { colour: '--color-ink', width: 1.0, opacity: 0.12, lit: false, dash: [2, 4] },
  // what was built. Rome's roads are warm and fine, anyone else's cool, as on the land itself; a
  // route is broken into short dashes, since nobody built it (dots are the thread's); a wall is
  // heavier, a row of stones. each has the dark edge a pale line needs over sand. the rivers are
  // quieter than any of them
  road: { colour: '--color-road', width: 1.3, opacity: 0.9, rim: 0.9 },
  roadOther: { colour: '--color-route', width: 1.3, opacity: 0.85, rim: 0.9 },
  route: { colour: '--color-route', width: 1.6, opacity: 0.88, dash: [4.5, 3.5], rim: 0.9 },
  wall: { colour: '--color-road', width: 2.4, opacity: 0.9, dash: [2.4, 1.8] },
  wallOther: { colour: '--color-route', width: 2.4, opacity: 0.85, dash: [2.4, 1.8] },
  river: { colour: '--color-river', width: 1.15, opacity: 0.62 },
};

// how wide a view may be, in degrees across the free area, and still draw each rank of work or
// river. by the view's width rather than its scale, so a phone and a desktop framing the same
// country draw the same lines. the names beside them go by scale as every name does, since a
// name needs its room in pixels
const WORK_SPAN = [120, 70, 30];
const RIVER_SPAN = [64, 24];
const SITE_ZOOM = [14, 30, 55];
const LINE_NAME_ZOOM = [30, 48, 80];
const RIVER_NAME_ZOOM = [20, 40, 70];
const FEATURE_ZOOM = [7, 18, 40];
// roads and rivers have their full width from this many surface px a degree, and narrow to this
// share of it further out
const FULL_WIDTH_ZOOM = 22;
const FAR_WIDTH = 0.55;
// the events tied to the open one are marked while the view is no wider than this, in degrees:
// from further out they are six names over the whole planet's
const TIE_SPAN = 90;
// how near a line a pointer has to be to mean it, css px
const LINE_REACH = 7;
// the least time between two makings of the names, ms
const NAMES_MS = 100;
// a stretch opened in the step just taken draws itself along its course in this long, seconds
const DRAW_IN = 1.6;
// the reading is about a few places: every other name steps back to this share of its strength,
// and further while a link in the text is pointed at
const FOCUS_DIM = 0.42;
const POINT_DIM = 0.3;

/** a power's name as a label starts it: 'the kingdom of Odoacer' is 'Kingdom of Odoacer' beside 'Gepids' */
const onMap = (name: string) => name.replace(/^the /, '').replace(/^./, (c) => c.toUpperCase());

export class GlobeEngine {
  private renderer: WebGLRenderer;
  readonly cam = new GlobeCamera();
  /** where a flight is going, for asking for its tiles early */
  private destCam = new GlobeCamera();
  private controls: Controls;
  private tiles: TileLayer | null = null;
  private overlay: OverlayLayer | null = null;
  private overlayRT: WebGLRenderTarget;
  private painted = -1;
  private paintedView = new Matrix4();
  private paintedProjection = new Matrix4();
  /** the time lens's year, drawn only while the lens is open; made on first use, let go on close */
  private lensRT: WebGLRenderTarget | null = null;
  private lens: Lens | null = null;
  /** the lens's year's borders, drawn only inside the glass */
  private lensLines = new Map<string, LineSet>();
  // the last year's borders, fading out while the new year's come up (a pair of sets for each kind)
  private lensLinesOut = new Map<string, LineSet>();
  private lensLineKeys = new Map<string, string>();
  private lensKey = '';
  /** the edges of the lands whose standing differs between the two years, inside the glass: a set a colour */
  private lensDiff: LineSet[] = [];
  private lensDiffKey = '';
  /** seconds into the one slow pulse those edges give as the lens's year changes */
  private lensPulse = LENS_PULSE;
  private lensProj = new Matrix4();
  private lensNarrow = new Matrix4();
  private milkyRT: WebGLRenderTarget | null = null;
  private spaceScene = new Scene();
  private globeScene = new Scene();
  // the city lights draw after space: their glow overhangs the limb, and the Milky Way, opaque,
  // would otherwise paint over it
  private lampScene = new Scene();
  private skyScene = new Scene();
  private lineScene = new Scene();
  private labels: LabelLayer;
  private shared: Record<string, IUniform>;
  private world: World | null = null;
  private regions: { id: string; polys: LonLat[][][]; box: Box }[] = [];
  /** the regions each named point lies in (regionsAt), by "lon,lat" */
  private readonly pointRegions = new Map<string, readonly string[]>();
  /** the regions as land Rome's name can stand on */
  private romeLands: RomeLand[] = [];
  /** each region's area, steradians: how big its land is for its name, seen from far out */
  private landSize = new Map<string, number>();
  private regionMeta: Partial<Record<RegionId, RegionMeta>> = {};
  private arcs: RegionGlobe['arcs'] = [];
  private control: Record<string, ControlStatus> = {};
  private year = 0;
  private event: EventGraphics | null = null;
  private selection: { kind: 'region' | 'polity'; id: string } | null = null;
  private romanLines = new Map<string, LineSet>();
  /** the statuses the borders in romanLines were built for */
  private romanKey = '';
  private worldLines: { firm: LineSet; soft: LineSet } | null = null;
  private eventLines: LineSet[] = [];
  /** the way between this event's place and another's, and the name at its far end */
  private thread: { lines: LineSet[]; ends: string; drawn: number; at: LonLat; text: string; mark?: string; id?: string } | null = null;
  // what was built and the water (works.ts): the stretches standing in the year, drawn by look and
  // rank; the ones opened in the last step, drawing themselves in; the single works by where they
  // show; the rivers, the great ones apart from the rest
  private works: readonly Work[] = [];
  private workParts: WorkPart[] = [];
  private standing: WorkPart[] = [];
  /** null until a year has been drawn: the first one draws nothing in */
  private workKey: string | null = null;
  private workLines = new Map<string, LineSet>();
  /** the works that stood in the time lens's year, drawn only inside its glass (a set for each look and rank) */
  private lensWorks = new Map<string, LineSet>();
  private lensWorksKey = '';
  /** the stretches each of those sets holds now, by their keys */
  private workLaid = new Map<string, string>();
  /** where each standing line's name stands this year: worked out as the lines change, not for every pass over the names */
  private lineNames: { work: WorkPart['work']; look: WorkPart['look']; at: LonLat; off: readonly [number, number] }[] = [];
  /** which side of its course each river's name stands on, by the river's id */
  private riverOff = new Map<string, readonly [number, number]>();
  /** the stretches a step opened, still drawing themselves in: a batch a step, each with how far it has got */
  private drawing: { keys: Set<string>; sets: Map<string, LineSet>; drawn: number }[] = [];
  /** the open entry's own work, heavier, by look and rank (layOwn), and the stretches it holds */
  private ownWork = new Map<string, LineSet>();
  private ownKey = '';
  private sites: { own: SiteWork[]; inPlace: Map<string, SiteWork[]> } = { own: [], inPlace: new Map() };
  private rivers: { river: River; great: boolean; line: LonLat[]; box: Box }[] = [];
  private riverNames: readonly River[] = [];
  private riverLines: LineSet[] = [];
  private features: readonly Feature[] = [];
  /** the events tied to the open one that have a mark of their own, each at its place */
  private ties: { id: string; at: LonLat; text: string; glyph: string }[] = [];
  /** the places and regions the reading names: their names stand, the rest step back */
  private focus: { places: ReadonlySet<string>; regions: ReadonlySet<string> } | null = null;
  /** the place a link in the reading points at, and the region where it is one */
  private point: { at: LonLat; region?: string } | null = null;
  /** the story on the globe keeps the works and the rivers under it (the opening's film) */
  private storyWorks = false;
  private lamps: Points | null = null;
  private flight: Flight | null = null;
  /** where the flight under way should land, worked out again: for one aimed by the room there was (frame) */
  private aim: (() => ViewState) | null = null;
  /** when the room last changed during that flight, until it is aimed again (aimAgain) */
  private roomAt = 0;
  // the loop draws only when something changed, and parks (no requestAnimationFrame at all)
  // when nothing did; setting dirty wakes it. it used to wake sixty times a second to find
  // nothing to draw
  private _dirty = true;
  private get dirty() {
    return this._dirty;
  }
  private set dirty(v: boolean) {
    this._dirty = v;
    if (v) this.wake();
  }
  /** init has started the loop; before that nothing may schedule a frame */
  private running = false;
  /** the controls moved the camera since the last frame (a drag counts as motion for adapt) */
  private userMoved = false;
  private lastHover = '';
  private lastRender = 0;
  /** adapt() ignores the frames before this: shaders still compiling, the first tiles landing */
  private settledAt = Infinity;
  private intervals: number[] = [];
  private fastFrames = 0;
  // names are rebuilt at most once a frame, however many setters ran before it (a step of
  // one event sets the year, the map and the event, and used to rebuild them three times)
  private labelsDirty = false;
  private labelsBuiltAt = -Infinity;
  // what the world layer last drew, so a step that changes nothing there costs nothing
  private worldKey = '';
  private lampKey = '';
  private selectionKey = '';
  private raf = 0;
  private last = performance.now();
  private disposed = false;
  private gaveUp = false;
  /** a frame threw: it would throw again every frame, so the globe stops and the page falls back */
  private broken = false;
  private contextLost = false;
  private ro: ResizeObserver;
  private density: MediaQueryList | null = null;
  private knownCanvas = [document.createElement('canvas'), document.createElement('canvas')];
  private atmosphere = makeTransmittanceTexture();
  private knownTex: CanvasTexture[];
  /** the planet's color in one coarse picture, its halves drawn in as the first two tiles land (init) */
  private planetTex: Texture;
  private knownFront = 0;
  private knownKey = '';
  private dpr = 1;
  private dprLimit = 2;
  private resizeDue = false;
  private fullDetail = false;
  private detailTimer = 0;
  /** the lowest drawing ratio that proved too slow this visit */
  private tooSlowAt = Infinity;
  private slowFrames = 0;
  private reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private hoverAt: { x: number; y: number } | null = null;
  // the pointer's shape over the globe: a hand over what a press opens, a grab hand over the rest,
  // a grabbing one while it is dragged. decided only where the hover card's pick already ran
  // (reportHover) and at a drag's two ends, and written to the element only when it changes
  private pressable = false;
  private dragging = false;
  private cursor = '';
  /** the map is not the event's (Rome growing behind the opening): a press there opens nothing, so no hand */
  private noHand = false;
  // the card for a place or a zone: waiting for the camera to land, or up and followed so it
  // stays by its point while the camera or the insets move
  private pendingCard: CardPick | null = null;
  private raisedCard: { pick: CardPick; x: number; y: number } | null = null;
  private cardScratch = { x: 0, y: 0, front: false, facing: 0 };
  private cardVec = new Vector3();
  private ready = false;
  private insetTarget: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
  private labelRoot: HTMLElement;
  // a ruler's story on this globe (story.ts): its layers, the frame it last drew, the function
  // the loop asks for the next one, and the view the app had before it began
  private storyLayer: StoryLayer;
  private frameState = new FrameState();
  private driver: (() => GlobeFrame | null) | null = null;
  private storyOn = false;
  /** no frames at all: the story's stage covers the globe */
  private suspended = false;
  private storyBack: ViewState | null = null;
  private storyYearAt = -Infinity;
  private storyRomanAt = -Infinity;
  private keepLimit = KEEP_GEOMETRY;
  private frameCbs = new Set<() => void>();
  private port: GlobeStoryPort | null = null;
  private warmYears: number[] = [];
  /** every year a story asked to warm: a later cast's lit lands are warmed for them too */
  private warmedYears = new Set<number>();
  private warmWork: (() => void)[] = [];
  private warmHandle: { idle: boolean; id: number } | null = null;
  private warmCam = new GlobeCamera();
  private projVec = new Vector3();
  private projScratch = { x: 0, y: 0, front: false, facing: 0 };

  constructor(
    private host: HTMLElement,
    labelRoot: HTMLElement,
    private cb: GlobeCallbacks
  ) {
    this.labelRoot = labelRoot;
    const canvas = document.createElement('canvas');
    canvas.className = 'globe-canvas';
    host.prepend(canvas);
    // ?debug=globe keeps the last frame readable (so screenshots of an idle globe aren't blank)
    // and hands the engine to the console. it works in development and in test builds made
    // with VITE_GLOBE_DEBUG=1; a public build carries neither the hook nor its cost
    const debug = import.meta.env.DEV || (import.meta.env.VITE_GLOBE_DEBUG === '1' && new URLSearchParams(location.search).get('debug') === 'globe');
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

    const planet = document.createElement('canvas');
    planet.width = 1024;
    planet.height = 512;
    this.planetTex = new Texture(planet);
    this.planetTex.flipY = false;
    this.planetTex.wrapS = RepeatWrapping;
    this.planetTex.colorSpace = SRGBColorSpace;

    // only the colour is ever read: the depth and stencil were resolved and stored every frame for nothing
    this.overlayRT = new WebGLRenderTarget(1, 1, { samples: 4, stencilBuffer: true, depthBuffer: true, resolveDepthBuffer: false, resolveStencilBuffer: false, storeMultisampledDepthBuffer: false });
    this.shared = {
      uSun: { value: new Vector3(0.5, 0.5, 0.7).normalize() },
      uCamPos: { value: new Vector3() },
      uViewport: { value: new Vector2(1, 1) },
      uViewportCss: { value: new Vector2(1, 1) },
      uDpr: { value: 1 },
      uOverlay: { value: this.overlayRT.texture },
      // never read while the lens is closed (uLens.z 0): the territory stands in for it
      uOverlayLens: { value: this.overlayRT.texture },
      uLens: { value: new Vector4(0, 0, 0, 1) },
      // where the works' lines are cut under the regions' names (labels.ts gaps), buffer px
      uGaps: { value: Array.from({ length: LINE_GAPS }, () => new Vector4()) },
      // the lens's own target covers only its square: x, y of its corner and 1 / its size, buffer px
      uLensBox: { value: new Vector4(0, 0, 1, 1) },
      // added to gl_FragCoord by the fills' patterns, so a hatch keeps its phase in the lens's target
      uFragOffset: { value: new Vector2(0, 0) },
      // how far the lands outside an open lens have stepped back (eased in the loop)
      uLensDim: { value: 0 },
      // the planet seen whole: its far-view light (render)
      uFar: { value: 0 },
      // the luminance of a province's gold, the one Rome's golds are set against bright ground by (GLOBE_FRAG)
      uRomeY: { value: lumOf(cssLinear('--color-status-provincial')) },
      uPlanet: { value: this.planetTex },
      uKnownA: { value: this.knownTex[0] },
      uKnownB: { value: this.knownTex[1] },
      uKnownMix: { value: 1 },
      uVeil: { value: 1 },
      uTransmittance: { value: this.atmosphere.tex },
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
        uniforms: { uInvViewProj: this.shared.uInvViewProj, uCamPos: this.shared.uCamPos, uSky: this.shared.uSky, uMilky: { value: this.bakeMilky(quad) } },
        // drawn after the planet, at the far plane, so the depth test skips every pixel the planet
        // already covers
        depthTest: true,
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
          uFar: this.shared.uFar,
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
    this.labels.onChange = () => (this.dirty = true);
    this.storyLayer = new StoryLayer({
      shared: this.shared,
      world: () => this.world,
      territory: () => this.overlay?.scene ?? null,
      region: (id) => {
        const r = this.regions.find((x) => x.id === id);
        return r ? { polys: r.polys, outline: this.outlineOf(id as RegionId) } : null;
      },
    });
    // while a story drives, a hand on the globe changes nothing: the controls are off, and what a
    // press already under way still reports (a lift, a mouse passing over) is let go here
    this.controls = new Controls(host, this.cam, {
      change: () => {
        if (this.storyOn) return;
        this.flight = null;
        this.tiles?.release();
        this.userMoved = true;
        this.dirty = true;
        this.cb.moved?.();
      },
      interact: () => {
        if (this.storyOn) return;
        this.flight = null;
        this.tiles?.release();
        // a hand on the globe: whatever card was coming, or up, is no longer what it asked for
        this.cancelCard();
        this.cb.interact();
      },
      // a pointer moving over a still globe needs a pick, not a frame: the names it can land on
      // are the ones already drawn
      hover: (x, y) => {
        if (this.storyOn) return;
        this.hoverAt = { x, y };
        this.wake();
      },
      leave: () => {
        if (this.storyOn) return;
        this.hoverAt = null;
        this.lastHover = '';
        this.cb.hover(null);
      },
      tap: (x, y) => {
        if (this.storyOn) return;
        const p = this.pick(x, y);
        // a city has no panel of its own; a touch screen has no hover, so a tap shows its card
        // empty ground the Mediterranean had not heard of: what it was, and when word came.
        // with something selected the tap only clears it (select, below); the next one asks
        const zone = p && (p.kind === 'land' || p.kind === 'sea') ? this.dimZone(p.at) : null;
        if (p?.kind === 'place' || p?.kind === 'work' || p?.kind === 'nature') this.cb.hover({ x, y, pick: p }, true);
        else if (p && zone) {
          const pick: CardPick = { kind: 'zone', id: zone, at: p.at };
          this.pendingCard = null;
          this.raisedCard = { pick, x, y };
          this.cb.card?.({ x, y, pick }, 'press');
        } else this.cb.select(p);
      },
      doubleTap: (x, y) => {
        if (this.storyOn) return;
        const g = this.controls.hit(x, y);
        if (!g) return;
        const to = cloneView(this.cam.view);
        to.target.copy(g);
        to.distance = Math.max(0.05, this.cam.view.distance / 2.6);
        this.flyTo(to);
        this.cb.moved?.();
      },
      drag: (on) => {
        this.dragging = on;
        if (!on && this.dpr < Math.min(window.devicePixelRatio || 1, 2)) this.dirty = true;
        this.setCursor();
      },
    });
    this.controls.glide = !this.reduceMotion;
    this.setCursor();
    this.watchDensity();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
  }

  async init() {
    try {
      this.shared.uSlopeK.value = earth.slopeK;
      const anisotropy = Math.min(smallScreen() ? 4 : 8, this.renderer.capabilities.getMaxAnisotropy());
      const tiles = (this.tiles = new TileLayer(earth, this.shared, anisotropy, () => (this.dirty = true), smallScreen()));
      this.planetTex.anisotropy = anisotropy;
      tiles.color.onBase = (x, image) => {
        (this.planetTex.image as HTMLCanvasElement).getContext('2d')!.drawImage(image, x * 512, 0);
        // sent up once, whole: until then the shader reads black, and Rome's gold is as it is over forest
        if (tiles.baseReady()) this.planetTex.needsUpdate = true;
      };
      tiles.preload();
      // compile the heavy shaders in the background (KHR_parallel_shader_compile where the GPU
      // driver has it), so the first frame doesn't freeze the page while they build
      const warm = new Scene();
      const patch = this.tiles.warmup();
      warm.add(patch);
      this.cam.update();
      await Promise.all([
        this.atmosphere.fill(),
        this.renderer.compileAsync(warm, this.cam.cam),
        this.renderer.compileAsync(this.spaceScene, this.cam.cam),
        this.renderer.compileAsync(this.skyScene, this.cam.cam),
      ]).catch(() => undefined);
      // the warm-up material stays alive: disposing it would release the very program it built
      if (this.disposed) return;
    } catch (e) {
      // an engine already thrown away (a remount, a dev reload) has nobody left to tell
      if (!this.disposed) this.cb.failed(String(e));
      return;
    }
    if (this.disposed) return;
    this.running = true;
    this.settledAt = performance.now() + 3000;
    this.loop();
  }

  /** the stars, once the planet is up: nobody waits for them, and the curtain waits for the planet */
  private hangStars() {
    loadStars(this.shared)
      .then((p) => {
        if (!p || this.disposed) return;
        this.spaceScene.add(p);
        this.dirty = true;
      })
      .catch(() => undefined);
  }

  /** a frame is wanted: schedule one unless one is coming (or the globe is gone or broken) */
  private wake() {
    if (this.raf || !this.running || this.disposed || this.broken || this.contextLost || this.suspended) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  // ------------------------------------------------------------ data in

  setRegions(geo: RegionGeo, globe: RegionGlobe, meta: Partial<Record<RegionId, RegionMeta>>) {
    this.pointRegions.clear();
    this.regions = geo.features.map((f) => {
      const polys = f.geometry.coordinates.map((poly) => poly.map((ring) => ring.map((p) => [p[0], p[1]] as LonLat)));
      return { id: f.id, polys, box: boxOf(polys.map((p) => p[0])) };
    });
    this.regionMeta = meta;
    this.arcs = globe.arcs;
    this.romeLands = romeLands(this.regions, (id) => meta[id as RegionId]?.labelAnchor);
    this.landSize = new Map(this.romeLands.map((l) => [l.id, l.area]));
    this.painted = -1;
    this.overlay = new OverlayLayer(this.shared, globe.fills);
    this.overlay.setKeepLimit(this.keepLimit);
    for (const k of ['province', 'frontierGlow', 'frontier', 'contested', 'rival', 'lost', 'focus', 'selectionGlow', 'selection', 'point']) {
      this.romanLines.set(k, new LineSet(this.lineScene, this.shared, STYLES[k], k === 'selection' || k === 'point' ? 4 : k === 'selectionGlow' ? 3 : 1));
    }
    // the year on screen's borders stop at the lens's rim; inside it, the lens's year's own
    for (const k of LENS_LINES) {
      this.romanLines.get(k)!.mat.uniforms.uLensSide.value = 1;
      for (const into of [this.lensLines, this.lensLinesOut]) {
        into.get(k)?.dispose();
        const l = new LineSet(this.lineScene, this.shared, STYLES[k], 1);
        l.mat.uniforms.uLensSide.value = -1;
        into.set(k, l);
      }
    }
    this.lensLineKeys.clear();
    this.lensKey = '';
    if (this.lens) this.overlay.setLensRoman(this.lens.control);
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
    // new line sets: whatever the borders were built for, these have nothing yet
    this.romanKey = '';
    // the world layer may have landed first: now there's somewhere to draw it
    if (this.world) {
      this.worldKey = '';
      this.applyYear(true);
    }
    // a story already running draws its whole frame again, onto what has just arrived
    this.frameState.reset();
    this.dirty = true;
  }

  setWorld(world: World) {
    this.world = world;
    this.worldKey = '';
    this.lampKey = '';
    this.selectionKey = '';
    this.applyYear(true);
    this.frameState.reset();
    this.relabel();
  }

  /** the world layer's year; instant: no fade (a story stepping fast, or handing the globe back) */
  setYear(year: number, instant = false) {
    if (year === this.year) return;
    this.year = year;
    this.shared.uSky.value = skyMatrix(year, 0.8);
    this.applyYear(instant);
    this.applyWorks(instant);
    this.relabel();
  }

  /** from: the entry's own place, where its change of the map spreads out from (overlay.ts RIPPLE_MS) */
  setRoman(control: Record<RegionId, ControlStatus>, changed: RegionId[], instant: boolean, from?: LonLat | null, spreading = false) {
    this.control = control;
    // the flash waits for the flight that is taking the camera there (Globe.tsx frames first)
    const lands = this.flight ? this.flight.start + this.flight.duration : 0;
    this.overlay?.setRoman(control, new Set(changed), instant || this.reduceMotion, lands, from && !this.storyOn ? toVec(from[0], from[1]) : null, spreading);
    this.rebuildRomanLines(spreading);
    // the year on screen changed under an open lens: what differs between the two is new
    if (this.lens) this.rebuildLensDiff();
    this.relabel();
    this.dirty = true;
  }

  /**
   * the reading's 'What led here' and 'What came of it' as a line on the globe: from the earlier
   * event's place to the later one's, drawn in that direction, the far end named. look: fly to
   * hold both ends if the far one is out of sight (a row opened, not a pointer passing over one).
   * atOnce: drawn whole, as the event's journeys are when the globe is handed back after a story
   */
  setThread(t: { from: LonLat; to: LonLat; at: LonLat; text: string; mark?: string; id?: string } | null, look = false, atOnce = false) {
    if (!t && !this.thread) return;
    const ends = t ? `${t.from}>${t.to} ${t.text}` : '';
    // the row under the pointer, opened: the line it drew stays as it is
    if (ends !== this.thread?.ends) {
      this.thread?.lines.forEach((l) => l.dispose());
      this.thread = null;
      if (t && !this.storyOn) {
        // which way it runs, earlier to later: a solid chevron at its middle, sized to the thread
        const a = toVec(t.from[0], t.from[1]);
        const b = toVec(t.to[0], t.to[1]);
        const mid = a.clone().add(b).normalize();
        const along = b.clone().addScaledVector(mid, -b.dot(mid)).normalize();
        const side = mid.clone().cross(along).normalize();
        const len = a.angleTo(b);
        // a short thread still gets a head it can show, never longer than a fifth of the thread
        const h = Math.min(Math.max(len * 0.055, Math.min(0.004, len * 0.2)), 0.012);
        const at = (f: number, s: number) => toLonLat(mid.clone().addScaledVector(along, h * f).addScaledVector(side, h * s).normalize());
        const chevron = [at(-0.35, 0.45), at(0.35, 0), at(-0.35, -0.45)];
        const under = new LineSet(this.lineScene, this.shared, STYLES.threadUnder, 7);
        const dots = new LineSet(this.lineScene, this.shared, STYLES.thread, 8);
        const head = new LineSet(this.lineScene, this.shared, { ...STYLES.thread, dash: undefined }, 8);
        under.set([[t.from, t.to], chevron]);
        dots.set([[t.from, t.to]]);
        head.set([chevron]);
        const lines = [under, dots, head];
        const drawn = this.reduceMotion || atOnce ? 1 : 0;
        for (const l of lines) l.hold(l.style.opacity, drawn);
        this.thread = { lines, ends, drawn, at: t.at, text: t.text, mark: t.mark, id: t.id };
      }
    }
    if (t && look && this.thread && !this.inView(t.at)) {
      this.frame([t.from, t.to], { min: 0.3 });
      this.cb.moved?.();
    }
    this.relabel();
    this.dirty = true;
  }

  /** whether a place is on this side of the planet and inside the free area, from where the camera is or where its flight will land */
  private inView(at: LonLat): boolean {
    let c = this.cam;
    if (this.flight) {
      c = this.roomCam();
      c.view = cloneView(this.flight.to);
      c.update();
    }
    const p = c.project(toVec(at[0], at[1]), { x: 0, y: 0, front: false, facing: 0 });
    const f = c.free();
    return p.front && p.facing > 0.2 && p.x > f.x + 24 && p.x < f.x + f.w - 24 && p.y > f.y + 24 && p.y < f.y + f.h - 24;
  }

  /** the regions an event changed, lit softly at once: for events the reader is passing through */
  glow(changed: RegionId[]) {
    if (this.reduceMotion || !changed.length) return;
    this.overlay?.glow(new Set(changed));
    this.dirty = true;
  }

  /** the roads, routes, walls and single works: drawn for the year on screen from now on */
  setWorks(works: readonly Work[]) {
    this.works = works;
    this.workParts = partsOf(works);
    this.workKey = null;
    // every look and rank has its set from the start, faded with the view like the rest: a stretch
    // that has drawn itself in joins a set already at its strength, with no blink between
    for (const look of WORK_LOOKS) for (const rank of [1, 2, 3]) this.workSet(look, rank);
    this.applyWorks(true);
    this.warmWorks();
    this.rebuildLensWorks();
    this.relabel();
  }

  /**
   * every stretch's buffers are built in idle time, so the first run through the centuries does
   * not stop to build each road as it opens. asked again when a story ends, which drops whatever
   * was still waiting (a part already built is passed over)
   */
  private warmWorks() {
    for (const p of this.workParts) this.warmWork.push(() => this.workSet(p.look, p.work.rank).warm(p.key, () => [p.line]));
    this.scheduleWarm(0);
  }

  /** the set of lines for one look and rank of work */
  private workSet(look: WorkPart['look'], rank: number): LineSet {
    let set = this.workLines.get(look + rank);
    if (!set) {
      this.workLines.set(look + rank, (set = new LineSet(this.lineScene, this.shared, STYLES[look], 2)));
      // cut under a region's name that could not step off it (labels.ts gaps)
      set.mat.uniforms.uGapOn.value = 1;
    }
    return set;
  }

  /** the rivers, with their courses (flat lon, lat runs, as the build writes them), and the seas, straits and ranges */
  setTerrain(rivers: readonly River[], courses: Readonly<Record<string, number[][]>>, features: readonly Feature[]) {
    this.riverNames = rivers;
    this.features = features;
    this.rivers = rivers.flatMap((river) =>
      (courses[river.id] ?? []).map((flat) => {
        const line = pairs(flat);
        return { river, great: river.rank === 1, line, box: boxOf([line]) };
      })
    );
    this.riverOff = new Map(rivers.map((r) => [r.id, besideOf(r.label, this.rivers.filter((x) => x.river === r).map((x) => x.line))]));
    for (const l of this.riverLines) l.dispose();
    // under the borders and the roads: a river is the ground, not a mark on it
    this.riverLines = [true, false].map((great) => {
      const l = new LineSet(this.lineScene, this.shared, STYLES.river, 0);
      // unseen until the view is close enough for them (gateLines)
      l.set(this.rivers.filter((r) => r.great === great).map((r) => r.line), 0);
      return l;
    });
    this.relabel();
  }

  /** the events tied to the open one, each marked at its place and named as it will be on arrival */
  setTies(ties: { id: string; at: LonLat; text: string; glyph: string }[]) {
    if (!ties.length && !this.ties.length) return;
    this.ties = ties;
    this.relabel();
  }

  /** the world places (by id) and regions the reading names, whose names stand while the rest step back; null for none */
  setFocus(focus: { places: readonly string[]; regions: readonly string[] } | null) {
    const next = focus && (focus.places.length || focus.regions.length) ? { places: new Set(focus.places), regions: new Set(focus.regions) } : null;
    if (!next && !this.focus) return;
    this.focus = next;
    this.relabel();
  }

  /** the place a link in the reading points at: a ring on it, or its outline where it is a region; null as the pointer leaves */
  setPoint(point: { at: LonLat; region?: string } | null) {
    if (!point && !this.point) return;
    this.point = point;
    this.romanLines.get('point')?.set(point?.region && !this.storyOn ? this.outlineOf(point.region as RegionId) : []);
    this.relabel();
  }

  /**
   * the event's journeys, focus and markers. drawn: its journeys whole at once (the globe handed
   * back after a story). passing: an entry on the way to another, whose own road stays as it stands
   */
  setEvent(g: EventGraphics, drawn = false, passing = false) {
    this.event = g;
    for (const l of this.eventLines) l.dispose();
    this.eventLines = [];
    for (const m of g.movements) {
      const l = new LineSet(this.lineScene, this.shared, m.kind === 'migration' ? STYLES.migration : STYLES.movement, 6);
      l.set([m.path]);
      l.mat.uniforms.uProgress.value = this.reduceMotion || drawn ? 1 : 0;
      l.opacity = l.target;
      l.mat.uniforms.uOpacity.value = l.target;
      this.eventLines.push(l);
    }
    const focus = this.romanLines.get('focus');
    focus?.set(g.focus.flatMap((id) => this.outlineOf(id)));
    if (!drawn && !passing) this.drawOwn(g.id);
    // the last entry's own work steps back to the weight of the rest, and this one's (once drawn) stands out
    this.layOwn(new Set(this.drawing.flatMap((b) => [...b.keys])));
    this.relabel();
    this.dirty = true;
  }

  /**
   * the road or the wall an entry is about draws itself as the entry opens, however the reader
   * came to rest on it. unseen: only what the view is not showing yet (the reader came to rest
   * after passing through, and a road already whole in front of them would blink to be redrawn)
   */
  drawOwn(event: string, unseen = false) {
    if (!event || this.reduceMotion || this.storyOn) return;
    const busy = new Set(this.drawing.flatMap((b) => [...b.keys]));
    // (in the view as it is now, not where a flight just planned will land)
    const f = this.cam.free();
    const here = (at: LonLat) => {
      const q = this.cam.project(toVec(at[0], at[1]), { x: 0, y: 0, front: false, facing: 0 });
      return q.front && q.facing > 0.2 && q.x > f.x && q.x < f.x + f.w && q.y > f.y && q.y < f.y + f.h;
    };
    const shown = (p: WorkPart) => (this.workLines.get(p.look + p.work.rank)?.opacity ?? 0) > 0.05 && p.line.some(here);
    const own = this.standing.filter((p) => p.work.event === event && !busy.has(p.key) && !(unseen && shown(p)));
    if (!own.length) return;
    this.drawIn(own);
    this.layWorks();
  }

  setSelection(sel: { kind: 'region' | 'polity'; id: string } | null) {
    this.selection = sel;
    // a selected polity is re-outlined on every change of year, but only a new phase changes it
    const phase = sel?.kind === 'polity' && this.world ? this.world.active(this.year).find((p) => p.polity.id === sel.id)?.index : undefined;
    const key = sel ? `${sel.kind}:${sel.id}#${phase ?? ''}` : '';
    if (key === this.selectionKey) return;
    this.selectionKey = key;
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
      outline(a ? a.borders() : []);
    }
    this.dirty = true;
  }

  /** the part of the screen the chrome leaves free; the planet glides to centre itself in it */
  setInsets(i: Insets, instant = false) {
    const zoom = this.tieZoom();
    this.insetTarget = { ...i };
    if (instant || this.reduceMotion || !this.ready) this.cam.insets = { ...i };
    // the ties show by the width of the free area: the reader folded or opened changes it by a third
    if (this.ties.length && this.tieZoom() !== zoom) this.relabel();
    if (this.flight) this.roomAt = performance.now();
    this.dirty = true;
  }

  /**
   * the room a flight was aimed into has changed on its way (a path's stop brings a phone's sheet
   * back up, playback offers a story, the phone is turned). once it holds still the flight is aimed
   * into it: planned anew while it is hardly off the ground, eased over while there is way left to
   * do that in, and otherwise it lands first and the rest is a flight of its own
   */
  private aimAgain(f: Flight, now: number) {
    // (with reduced motion a flight has no length: it lands on its first frame)
    const t = f.duration > 0 ? (now - f.start) / f.duration : 1;
    if (t < 1 && (t > 0.7 || now - this.roomAt < ROOM_STILL_MS)) return;
    this.roomAt = 0;
    const to = this.aim?.();
    if (!to || Math.abs(to.distance - f.to.distance) < 1e-6) return;
    if (t < 0.1 || t >= 1) return this.fly(to);
    bringTo(f, to.distance, now);
    this.sendAhead(to);
  }

  /** a camera in the room the view will have once its insets settle */
  private roomCam(): GlobeCamera {
    const c = this.destCam;
    c.setSize(this.cam.width, this.cam.height);
    c.insets = { ...this.insetTarget };
    return c;
  }

  /** how close the view has to be for the tied events' marks: by the room the globe will have once its insets settle */
  private tieZoom(): number {
    return Math.max(1, this.cam.width - this.insetTarget.left - this.insetTarget.right) / TIE_SPAN;
  }

  /** chrome over the globe that names should keep clear of, css px */
  setAvoid(rects: { x: number; y: number; w: number; h: number; year?: true }[]) {
    this.labels.avoid = rects.map((r) => [r.x, r.y, r.x + r.w, r.y + r.h]);
    this.labels.yearAt = rects.findIndex((r) => r.year);
    this.dirty = true;
  }

  setVeil(on: boolean) {
    this.shared.uVeil.value = on ? 1 : 0;
    this.relabel();
    this.dirty = true;
  }

  // ------------------------------------------------------------ the camera

  /** fly to show every point, centred in the free area; `whole` stands back far enough for the whole planet */
  frame(points: LonLat[], opts: { instant?: boolean; min?: number; max?: number; whole?: boolean } = {}) {
    const cap = capOf(points);
    if (!cap) return;
    const r = Math.max(cap.radius, 0.012);
    const aim = (): ViewState => {
      // into the room it will have: a row that comes or goes with the entry may still be gliding
      const c = this.roomCam();
      let d = opts.whole ? c.globeDistance() : c.distanceToFit(r);
      if (opts.min != null) d = Math.max(d, opts.min);
      if (opts.max != null) d = Math.min(d, opts.max);
      return { target: cap.center.clone(), distance: d, heading: 0, tilt: 0 };
    };
    if (opts.instant) {
      this.cam.view = aim();
      this.flight = null;
      this.tiles?.release();
      this.dirty = true;
    } else this.flyTo(aim(), aim);
  }

  // fit the rectangle the card leaves, as the empire is much wider than it is tall
  private empireView(insets: Insets): ViewState {
    const points = EMPIRE;
    const pad = 0.92;
    const cap = capOf(points)!;
    const c = this.destCam;
    c.setSize(this.cam.width, this.cam.height);
    c.insets = insets;
    const f = c.free();
    const hw = (f.w * pad) / 2;
    const hh = (f.h * pad) / 2;
    const vs = points.map(([lo, la]) => toVec(lo, la));
    const target = cap.center.clone();
    const o = { x: 0, y: 0, front: false, facing: 0 };
    const box = [0, 0, 0, 0];
    // true when every point is in front and inside the padded area; leaves their box behind
    const fits = (d: number) => {
      c.view = { target: target.clone(), distance: d, heading: 0, tilt: 0 };
      c.update();
      box[0] = box[1] = Infinity;
      box[2] = box[3] = -Infinity;
      let ok = true;
      for (const v of vs) {
        c.project(v, o);
        if (!o.front) ok = false;
        box[0] = Math.min(box[0], o.x);
        box[1] = Math.min(box[1], o.y);
        box[2] = Math.max(box[2], o.x);
        box[3] = Math.max(box[3], o.y);
      }
      return ok && box[0] >= f.cx - hw && box[2] <= f.cx + hw && box[1] >= f.cy - hh && box[3] <= f.cy + hh;
    };
    // the nearest distance that fits: farther always fits better, so a bisection finds it
    const nearest = () => {
      let lo = MIN_DISTANCE * 4;
      let hi = MAX_DISTANCE;
      if (fits(lo)) return lo;
      for (let i = 0; i < 24; i++) {
        const mid = (lo + hi) / 2;
        if (fits(mid)) hi = mid;
        else lo = mid;
      }
      return hi;
    };
    let d = nearest();
    // the cap's centre is not the middle of what the points cover on screen: look at that middle
    // instead (twice is enough), and fit again
    for (let pass = 0; pass < 2; pass++) {
      fits(d);
      const { origin, dir } = c.ray((box[0] + box[2]) / 2, (box[1] + box[3]) / 2);
      const t = raySphere(origin, dir);
      if (t < 0) break;
      target.copy(origin.addScaledVector(dir, t)).normalize();
      d = nearest();
    }
    return { target, distance: d, heading: 0, tilt: 0 };
  }

  frameEmpire() {
    const to = this.empireView(this.insetTarget);
    const v = this.cam.view;
    // the film has already landed here. a second flight would keep drawing the same view
    if (!this.flight && !v.tilt && !v.heading && v.target.distanceToSquared(to.target) < 1e-16 && Math.abs(v.distance - to.distance) < 1e-8) return;
    this.flyTo(to);
  }

  /** when the camera will have landed (performance.now() time): now if nothing is flying */
  landsAt(): number {
    return this.flight ? this.flight.start + this.flight.duration : performance.now();
  }

  /** `aim` works out where to again, if the room changes on the way (aimAgain) */
  flyTo(to: ViewState, aim: (() => ViewState) | null = null) {
    this.controls.stopSpin();
    // a card stays by the place it describes: once the camera moves off, it would point at
    // nothing. always, since a card a tap opened leaves no hover key behind
    this.lastHover = '';
    this.cb.hover(null);
    // the same for a card waiting to land or up: one that should come with this flight is asked
    // for after it (raiseOnArrival)
    this.cancelCard();
    this.fly(to);
    this.aim = aim;
    this.roomAt = 0;
  }

  private fly(to: ViewState) {
    this.flight = planFlight(this.cam.view, to, performance.now(), this.reduceMotion);
    this.sendAhead(to);
    this.dirty = true;
  }

  /** the tiles of where the flight is going, asked for before those of everywhere it passes */
  private sendAhead(to: ViewState) {
    if (!this.tiles) return;
    // one flight replacing another: the first one's destination is no longer where we're going
    this.tiles.release();
    const c = this.roomCam();
    c.view = cloneView(to);
    c.update();
    this.tiles.prefetch(c, this.landsAt() + 1500);
  }

  /** show the card for a place, a zone, a work or a river at `pick.at` once the camera has landed (on the next frame if nothing is flying) */
  raiseOnArrival(pick: CardPick): void {
    const had = this.cardPlace();
    if (this.raisedCard) {
      this.raisedCard = null;
      this.cb.card?.(null, 'move');
    }
    this.pendingCard = { ...pick, at: [pick.at[0], pick.at[1]] };
    if (this.cardPlace() !== had) this.relabel();
    this.dirty = true;
  }

  /** forget a card that is waiting to be raised, and put a raised one away */
  cancelCard(): void {
    const had = this.cardPlace();
    this.pendingCard = null;
    if (this.raisedCard) {
      this.raisedCard = null;
      this.cb.card?.(null, 'move');
    }
    if (had) this.relabel();
  }

  /** the place whose card is coming or up: its name stays on the globe under the card */
  private cardPlace(): string | null {
    const p = this.pendingCard ?? this.raisedCard?.pick;
    return p?.kind === 'place' ? p.id : null;
  }

  /** the zone a tap on this ground would describe: only with nothing selected, the veil on and the ground dim that year */
  private dimZone(at: LonLat): string | null {
    const w = this.world;
    if (this.selection || this.shared.uVeil.value < 0.5 || !w?.hasZones || w.isKnown(at, this.year)) return null;
    return w.zoneAt(at)?.id ?? null;
  }

  /** after a frame: raise a card whose camera has landed, and keep a raised one by its point */
  private followCard() {
    const pending = this.pendingCard;
    const card = pending ?? this.raisedCard?.pick;
    if (!card || (pending && this.flight)) return;
    const p = this.cam.project(toVec(card.at[0], card.at[1], this.cardVec), this.cardScratch);
    if (pending) {
      this.pendingCard = null;
      // landed facing away (a point on the far side is never asked for, but a flight can be
      // cut short): nothing to point at, so no card
      if (!p.front) {
        if (card.kind === 'place') this.relabel();
        return;
      }
      this.raisedCard = { pick: card, x: p.x, y: p.y };
      this.cb.card?.({ x: p.x, y: p.y, pick: card }, 'arrival');
      return;
    }
    const r = this.raisedCard!;
    if (!p.front) {
      this.raisedCard = null;
      if (card.kind === 'place') this.relabel();
      this.cb.card?.(null, 'move');
    } else if (Math.abs(p.x - r.x) > 0.5 || Math.abs(p.y - r.y) > 0.5) {
      r.x = p.x;
      r.y = p.y;
      this.cb.card?.({ x: p.x, y: p.y, pick: card }, 'move');
    }
  }

  /** the whole planet, the Mediterranean in front */
  home(instant = false) {
    this.frame([[22, 30]], { whole: true, instant });
  }

  zoom(factor: number) {
    const to = cloneView(this.cam.view);
    to.distance *= factor;
    this.flyTo(to);
  }

  /** turn the globe a step from the keyboard, in screen directions */
  turn(dx: number, dy: number) {
    if (this.storyOn) return;
    this.flight = null;
    // as under a hand: a card that was to come with the flight has no landing to come on
    this.cancelCard();
    this.controls.push(dx, dy);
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
      this._dirty = true;
      // a test's frames come back to back, and it reads the names straight after: none are held over
      this.labelsBuiltAt = -Infinity;
      this.last = performance.now() - 50;
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.loop();
      // frames a test draws back to back say nothing about the device: adapt() never sees them
      this.lastRender = 0;
    }
  }

  /** dev and tests: jump straight to a view */
  debugView(lon: number, lat: number, distance: number, heading = 0, tilt = 0) {
    this.setView({ ...viewAt(lon, lat, distance), heading, tilt });
  }

  /** jump straight to a view, no flight */
  setView(to: ViewState) {
    this.flight = null;
    this.tiles?.release();
    this.cam.view = cloneView(to);
    this.dirty = true;
  }

  view() {
    return { lonlat: toLonLat(this.cam.view.target), distance: this.cam.view.distance, heading: this.cam.view.heading, tilt: this.cam.view.tilt };
  }

  // ------------------------------------------------------------ a story on the globe

  /** the first frame with the whole planet's imagery is up, and there is a context to draw on: a story begun on a lost one would never be asked for a frame */
  get isReady(): boolean {
    return this.ready && !this.disposed && !this.contextLost;
  }

  /** a story has the globe (between its begin and its end): the app's own setters should wait */
  get storyActive(): boolean {
    return this.storyOn;
  }

  /** how a ruler's story drives this globe (storyTypes.ts). one port for the life of the engine */
  story(): GlobeStoryPort {
    if (this.port) return this.port;
    const ready = () => this.isReady;
    const view = (v: ViewState): StoryView => {
      const [lon, lat] = toLonLat(v.target);
      return { at: [lon, lat], d: v.distance / keepScale(this.cam.width, this.cam.height), heading: (v.heading * 180) / Math.PI, tilt: (v.tilt * 180) / Math.PI };
    };
    this.port = {
      get ready() {
        return ready();
      },
      begin: (cast) => this.storyBegin(cast),
      drive: (fn) => {
        if (this.disposed) return;
        this.driver = fn;
        this.dirty = true;
      },
      prefetch: (v) => this.storyPrefetch(v),
      prewarm: (years) => this.storyPrewarm(years),
      view: () => view(this.cam.view),
      empire: (insets) => {
        // on a turn the shell may ask for the new fit before the resize observer runs
        if (this.cam.width !== this.host.clientWidth || this.cam.height !== this.host.clientHeight) this.resize();
        return view(this.empireView(insets));
      },
      project: (at) => {
        const p = this.cam.project(toVec(at[0], at[1], this.projVec), this.projScratch);
        return { x: p.x, y: p.y, front: p.front };
      },
      onFrame: (cb) => {
        this.frameCbs.add(cb);
        return () => {
          this.frameCbs.delete(cb);
        };
      },
      chrome: (insets, avoid) => {
        // only while the story has the globe: the hand-back restores the app's own insets
        if (this.disposed || !this.storyOn) return;
        this.setInsets({ top: insets.top, right: insets.right, bottom: insets.bottom, left: insets.left }, true);
        this.setAvoid(avoid.map((r) => ({ x: r.x, y: r.y, w: r.w, h: r.h })));
      },
      suspend: () => this.suspend(),
      resume: () => this.resume(),
      end: () => this.storyEnd(),
    };
    return this.port;
  }

  private storyBegin(cast: { readonly routes: readonly StoryRoute[]; readonly marks: readonly StoryMark[]; readonly lit: readonly StoryLit[]; readonly works?: boolean }) {
    if (this.disposed) return;
    this.storyWorks = !!cast.works;
    if (!this.storyOn) {
      this.storyOn = true;
      this.cb.storyBegan?.();
      // where the app's camera was, or was going: where it goes back to at the end
      this.storyBack = cloneView(this.flight ? this.flight.to : this.cam.view);
      this.flight = null;
      this.tiles?.release();
      this.controls.stopSpin();
      this.controls.enabled = false;
      this.hoverAt = null;
      this.lastHover = '';
      this.cb.hover(null);
      this.cancelCard();
      this.pressable = false;
      // the app's own marks step aside while the story draws its own: its event's journeys and
      // markers, the selection; the story has the whole window, so no insets and nothing to avoid
      this.setEvent({ id: '', markers: [], movements: [], focus: [], changed: [] });
      this.setThread(null);
      this.romanLines.get('point')?.set([]);
      this.setSelection(null);
      this.setInsets({ top: 0, right: 0, bottom: 0, left: 0 }, true);
      this.setAvoid([]);
      this.keepLimit = STORY_KEEP;
      this.overlay?.setKeepLimit(STORY_KEEP);
    }
    this.setCursor();
    this.storyLayer.begin(cast, this.labels);
    this.frameState.reset();
    // the years warmed before this cast came: its lit lands are built for them now (the fills and
    // borders already there are passed over at no cost)
    if (cast.lit.length && this.warmedYears.size) {
      for (const y of this.warmedYears) if (!this.warmYears.includes(y)) this.warmYears.push(y);
      this.scheduleWarm(0);
    }
    this.relabel();
  }

  /** a story's frame: the view, the year, Rome's lands, then its own layers. true when anything changed */
  private applyStoryFrame(f: GlobeFrame): boolean {
    if (!this.storyOn) return false;
    const d = this.frameState.step(f, this.cam.view, keepScale(this.cam.width, this.cam.height));
    let changed = !!d.view;
    const now = performance.now();
    if (d.year != null) {
      // a seek lands whole. the film's first frame also clears the reader's previous year
      const fast = f.flowing ? this.storyYearAt === -Infinity : now - this.storyYearAt < FAST_STEP_MS;
      this.storyYearAt = now;
      this.setYear(d.year, fast);
      changed = true;
    }
    if (d.roman != null) {
      const control = this.cb.romanAfter?.(d.roman);
      if (control) {
        const fast = f.flowing ? this.storyRomanAt === -Infinity : now - this.storyRomanAt < FAST_STEP_MS;
        this.storyRomanAt = now;
        const moved = fast || f.flowing ? [] : (Object.keys(control) as RegionId[]).filter((k) => (this.control[k] ?? 'unshown') !== control[k]);
        this.setRoman(control, moved, fast, null, f.flowing);
        changed = true;
      }
    }
    if (!f.flowing && this.romanKey === 'growing') {
      this.rebuildRomanLines();
      changed = true;
    }
    // a lit polity's shape follows the year even when its light doesn't change
    if (d.layers || d.year != null) {
      const filtered = !!this.labels.only;
      this.storyLayer.apply(f, this.year, this.labels);
      if (filtered !== !!this.labels.only) this.relabel();
      changed = true;
    }
    return changed;
  }

  private storyPrefetch(v: StoryView) {
    if (!this.tiles || this.disposed) return;
    const c = this.warmCam;
    c.setSize(this.cam.width, this.cam.height);
    c.insets = { ...this.insetTarget };
    c.view = toView(v, undefined, keepScale(this.cam.width, this.cam.height));
    c.update();
    this.tiles.prefetch(c, performance.now() + PREFETCH_HOLD_MS);
  }

  private storyPrewarm(years: readonly number[]) {
    if (this.disposed) return;
    for (const y of years) {
      const s = safeYear(y, null);
      this.warmedYears.add(s);
      if (!this.warmYears.includes(s)) this.warmYears.push(s);
    }
    this.keepLimit = STORY_KEEP;
    this.overlay?.setKeepLimit(STORY_KEEP);
    this.scheduleWarm(0);
  }

  // warming runs in the page's idle time (or short slices on a timer), not in the frame loop: it
  // builds geometry into caches and never draws or sets anything the frame shows, and it has to
  // go on while the stage covers a suspended globe
  private scheduleWarm(delay: number) {
    if (this.warmHandle || this.disposed || (!this.warmYears.length && !this.warmWork.length)) return;
    const run = (deadline?: IdleDeadline) => {
      this.warmHandle = null;
      if (this.disposed) return;
      const budget = deadline && !deadline.didTimeout ? Math.max(1, Math.min(8, deadline.timeRemaining())) : WARM_SLICE_MS;
      // nothing to build into yet: the world or the regions are still on their way
      if (!this.world || !this.overlay) return this.scheduleWarm(500);
      this.warmSlice(budget);
      this.scheduleWarm(0);
    };
    if (!delay && typeof requestIdleCallback === 'function') this.warmHandle = { idle: true, id: requestIdleCallback(run, { timeout: 300 }) };
    else this.warmHandle = { idle: false, id: window.setTimeout(run, delay || 30) };
  }

  private warmSlice(budget: number) {
    const w = this.world!;
    const o = this.overlay!;
    const t0 = performance.now();
    while (performance.now() - t0 < budget) {
      const job = this.warmWork.shift();
      if (job) {
        job();
        continue;
      }
      const y = this.warmYears.shift();
      if (y === undefined) return;
      for (const a of w.active(y)) {
        const key = `${a.polity.id}#${a.index}`;
        this.warmWork.push(() => o.warm(key, () => a.rings.map((r) => [r])));
        if (a.outer.length) this.warmWork.push(() => o.warm(`${key}#outer`, () => a.outer.map((r) => [r])));
        const soft = a.polity.kind === 'peoples' || a.polity.kind === 'confederation';
        const lines = soft ? this.worldLines?.soft : this.worldLines?.firm;
        if (lines) this.warmWork.push(() => lines.warm(key, a.borders));
        this.warmWork.push(() => void this.storyLayer.warm(a));
      }
    }
  }

  private cancelWarm() {
    const h = this.warmHandle;
    this.warmHandle = null;
    if (h?.idle) cancelIdleCallback(h.id);
    else if (h) clearTimeout(h.id);
    this.warmYears = [];
    this.warmWork = [];
  }

  /** no frames at all (the stage covers the globe); its canvas keeps its last frame */
  suspend() {
    if (this.suspended || this.disposed) return;
    this.suspended = true;
    clearTimeout(this.detailTimer);
    this.detailTimer = 0;
    this.fullDetail = false;
    if (this.raf > 0) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.controls.enabled = false;
    // hidden, never display: none, or names made meanwhile would measure as nothing
    this.labelRoot.style.visibility = 'hidden';
  }

  resume() {
    if (!this.suspended || this.disposed) return;
    this.suspended = false;
    this.controls.enabled = !this.storyOn;
    this.labelRoot.style.visibility = '';
    // the window may have turned while it slept
    this.resize();
    this.dirty = true;
  }

  private storyEnd() {
    this.driver = null;
    if (!this.storyOn || this.disposed) return;
    const watched = !this.suspended;
    this.storyOn = false;
    this.storyLayer.clear(this.labels);
    // the filter has gone. leaving the old marks in place for one frame shows every one at full ink
    this.labelsBuiltAt = -Infinity;
    this.frameState.reset();
    this.cancelWarm();
    this.warmedYears.clear();
    if (this.workParts.length) this.warmWorks();
    this.keepLimit = KEEP_GEOMETRY;
    this.overlay?.setKeepLimit(KEEP_GEOMETRY);
    this.tiles?.release();
    if (this.romanKey === 'growing') this.rebuildRomanLines();
    this.storyYearAt = this.storyRomanAt = -Infinity;
    this.controls.stopSpin();
    const back = this.storyBack;
    this.storyBack = null;
    if (this.suspended) {
      this.suspended = false;
      this.labelRoot.style.visibility = '';
      this.resize();
    }
    this.controls.enabled = true;
    this.setCursor();
    this.relabel();
    if (this.cb.storyEnded) this.cb.storyEnded(back, watched);
    else if (back) {
      if (watched) this.flyTo(back);
      else this.setView(back);
    }
  }

  // ------------------------------------------------------------ derived state

  private outlineOf(id: RegionId): LonLat[][] {
    const r = this.regions.find((x) => x.id === id);
    if (!r) return [];
    return r.polys.flatMap((p) => p.map((ring) => densify(ring, 0.5)));
  }

  private rebuildRomanLines(spreading = false) {
    // the gold edge follows the advancing fill. drawing the finished border now gives
    // away the whole province, sometimes several changes of the map ahead
    if (spreading) {
      if (this.romanKey !== 'growing') {
        this.romanKey = 'growing';
        for (const k of LENS_LINES) {
          const l = this.romanLines.get(k);
          l?.setParts([]);
          l?.hold(0);
        }
      }
      return;
    }
    // most steps leave every region where it was: the borders already built are right, and
    // building them again (five buffers sent to the GPU) was a scrub's cost. a step that moves some
    // joins the arcs each set already built (setParts), as the world's borders are
    const key = this.regions.map((r) => this.control[r.id as RegionId] ?? '').join(',');
    if (key === this.romanKey) return;
    this.romanKey = key;
    const groups = this.romanGroups(this.control);
    for (const [k, parts] of Object.entries(groups)) this.romanLines.get(k)?.setParts(parts);
    this.romanLines.get('frontierGlow')?.setParts(groups.frontier);
  }

  /** the lens's year's borders, built only when its statuses change */
  private rebuildLensLines() {
    const lens = this.lens;
    const key = lens ? this.regions.map((r) => lens.control[r.id as RegionId] ?? '').join(',') : '';
    if (key === this.lensKey) return;
    this.lensKey = key;
    const groups = lens ? this.romanGroups(lens.control) : null;
    // each year's borders come up from nothing as its fills dissolve in, and the last year's go as
    // they come (animated with the rest). a kind whose borders are the same in both years stays as
    // it is, so the frontier the two years share never blinks
    for (const k of LENS_LINES) {
      const parts = groups ? (k === 'frontierGlow' ? groups.frontier : groups[k]) : [];
      const lk = parts.map((p) => p.key).join(',');
      const was = this.lensLines.get(k);
      const spare = this.lensLinesOut.get(k);
      if (!was || !spare) continue;
      if (lk === this.lensLineKeys.get(k) && was.mesh) continue;
      this.lensLineKeys.set(k, lk);
      // the old set fades from where it is; the spare takes the new year's lines from nothing
      was.target = 0;
      this.lensLinesOut.set(k, was);
      this.lensLines.set(k, spare);
      spare.setParts(parts);
      spare.hold(0);
      if (spare.mesh) spare.mesh.visible = true;
      spare.target = parts.length ? spare.style.opacity : 0;
      if (this.reduceMotion || !groups) {
        spare.hold(spare.target);
        was.hold(0);
      }
    }
  }

  /**
   * only the difference glows: the lands whose standing differs between the lens's year and the
   * year on screen get a bright edge inside the glass, in their colour in the lens's year (the
   * names' ivory where that year leaves them to the world layer), and one slow pulse as either
   * year changes. a set of lines a colour, made only when the two years' statuses change
   */
  private rebuildLensDiff() {
    const lens = this.lens;
    const key = lens ? this.regions.map((r) => `${this.control[r.id as RegionId] ?? ''}>${lens.control[r.id as RegionId] ?? ''}`).join(',') : '';
    if (key === this.lensDiffKey) return;
    this.lensDiffKey = key;
    for (const l of this.lensDiff) l.dispose();
    this.lensDiff = [];
    if (!lens || this.storyOn) return;
    const shown = (s: string) => s !== 'unshown' && s !== 'lost';
    const byColour = new Map<string, LonLat[][]>();
    for (const r of this.regions) {
      const now = this.control[r.id as RegionId] ?? 'unshown';
      const then = lens.control[r.id as RegionId] ?? 'unshown';
      if (now === then || (!shown(now) && !shown(then))) continue;
      const colour = (shown(then) && statusColourVar(then)) || '--color-ink';
      const lines = byColour.get(colour) ?? [];
      lines.push(...this.outlineOf(r.id as RegionId));
      byColour.set(colour, lines);
    }
    for (const [colour, lines] of byColour) {
      const l = new LineSet(this.lineScene, this.shared, { colour, width: 2, opacity: LENS_EDGE, lit: false }, 5);
      l.mat.uniforms.uLensSide.value = -1;
      // bright: the land's own colour a third of the way to white
      const c = cssLinear(colour);
      l.mat.uniforms.uColor.value = c.map((v) => v + (1 - v) * 0.35);
      l.set(lines, 0);
      this.lensDiff.push(l);
    }
    this.lensPulse = this.reduceMotion ? LENS_PULSE : 0;
    this.pulseLensDiff();
  }

  /** where the changed lands' edges are in their pulse: up out of nothing, a slow swell, and settled */
  private pulseLensDiff() {
    const t = this.lensPulse / LENS_PULSE;
    const rise = Math.min(1, this.lensPulse / 0.3);
    const swell = t < 1 ? Math.sin(Math.PI * t) : 0;
    const o = (LENS_EDGE + (LENS_EDGE_PEAK - LENS_EDGE) * swell) * (this.reduceMotion ? 1 : rise);
    for (const l of this.lensDiff) {
      l.hold(o);
      l.mat.uniforms.uWidth.value = 2 + swell;
    }
  }

  /**
   * the roads, walls and works that stood in the lens's year, inside its glass: the year on screen's
   * stop at the rim while it is open, so Via Appia at 312 against 343 BCE is a road there and none
   * here. each set shows as strongly as the year on screen's of its look and rank (gateLines)
   */
  private rebuildLensWorks() {
    const lens = this.lens && !this.storyOn ? this.lens : null;
    const side = lens ? 1 : 0;
    for (const l of this.workLines.values()) l.mat.uniforms.uLensSide.value = side;
    for (const l of this.ownWork.values()) l.mat.uniforms.uLensSide.value = side;
    for (const b of this.drawing) for (const l of b.sets.values()) l.mat.uniforms.uLensSide.value = side;
    const parts = lens ? this.workParts.filter((p) => stands(p.from, p.to, lens.year)) : [];
    const key = lens ? `${lens.year}:${parts.map((p) => p.key).join(',')}` : '';
    if (key === this.lensWorksKey) return;
    this.lensWorksKey = key;
    for (const look of WORK_LOOKS) {
      for (const rank of [1, 2, 3]) {
        const id = look + rank;
        const mine = parts.filter((p) => p.look === look && p.work.rank === rank);
        let set = this.lensWorks.get(id);
        if (!set) {
          if (!mine.length) continue;
          set = new LineSet(this.lineScene, this.shared, STYLES[look], 2);
          set.mat.uniforms.uLensSide.value = -1;
          this.lensWorks.set(id, set);
        }
        set.setParts(mine.map((p) => ({ key: p.key, lines: () => [p.line] })), 0);
        set.hold(this.workLines.get(id)?.opacity ?? 0);
      }
    }
    this.dirty = true;
  }

  /** the borders by kind, as parts (lines.ts setParts): an arc's and a region's shape never change, only which kind they are */
  private romanGroups(control: Record<string, ControlStatus>): Record<string, LinePart[]> {
    const groups: Record<string, LinePart[]> = { province: [], frontier: [], contested: [], rival: [], lost: [] };
    this.arcs.forEach((arc, i) => {
      const sa = control[arc.a] ?? 'unshown';
      const sb = control[arc.b] ?? 'unshown';
      const ra = ROMAN.has(sa);
      const rb = ROMAN.has(sb);
      const line: LinePart = { key: `a${i}`, lines: () => [pairs(arc.line)] };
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
    });
    for (const r of this.regions) if (control[r.id] === 'lost') groups.lost.push({ key: `r${r.id}`, lines: () => this.outlineOf(r.id as RegionId) });
    return groups;
  }

  // ------------------------------------------------------------ the time lens

  /**
   * open, move or close the time lens. inside its circle the territory and Rome's frontier are
   * the lens's year's, over the same ground; outside, the year on screen. the extra pass (the
   * corpus drawn again into a second target, cut to the lens's square) runs only while it is open
   */
  applyLens(l: Lens | null) {
    const was = this.lens;
    this.lens = l;
    if (!l) {
      this.shared.uLens.value.set(0, 0, 0, 1);
      this.shared.uOverlayLens.value = this.overlayRT.texture;
      this.lensRT?.dispose();
      this.lensRT = null;
      this.labels.setLens(null);
    } else {
      if (!this.lensRT) {
        // sized to the lens's square in render(): a few MB, where a second window-sized target with
        // its four samples was over a hundred on a large screen
        this.lensRT = new WebGLRenderTarget(1, 1, { samples: 4, stencilBuffer: true, depthBuffer: true, resolveDepthBuffer: false, resolveStencilBuffer: false, storeMultisampledDepthBuffer: false });
        this.shared.uOverlayLens.value = this.lensRT.texture;
      }
      this.labels.setLens([l.x, l.y, l.r]);
    }
    if (!was || !l || was.control !== l.control || was.year !== l.year) {
      this.overlay?.setLensRoman(l ? l.control : null, !was ? (this.reduceMotion ? 'instant' : 'now') : this.reduceMotion ? 'instant' : 'lens');
      this.rebuildLensLines();
      this.rebuildLensDiff();
      this.rebuildLensWorks();
      this.relabel();
    }
    // moved: the few names the glass holds are the ones now under it (made at most every NAMES_MS)
    else if (was.x !== l.x || was.y !== l.y || was.r !== l.r) this.relabel();
    this.dirty = true;
  }

  /** where a place is on screen, css px; null behind the planet */
  screenOf(at: LonLat): { x: number; y: number } | null {
    this.cam.update();
    const p = this.cam.project(toVec(at[0], at[1]), { x: 0, y: 0, front: false, facing: 0 });
    return p.front ? { x: p.x, y: p.y } : null;
  }

  /** the ground under a point of the screen, css px; null off the planet */
  groundAt(x: number, y: number): LonLat | null {
    this.cam.update();
    const g = this.controls.hit(x, y);
    return g ? toLonLat(g) : null;
  }

  /** for shooting and the console: ask the app for a lens (null closes it) */
  setLens(ask: LensAsk | null) {
    this.cb.lens?.(ask);
  }

  private applyYear(instant: boolean) {
    if (!this.world || !this.overlay) return;
    const active = this.world.active(this.year);
    // most steps from one event to the next leave every polity in the same phase, and then the
    // fills and borders already drawn are right; rebuilding them was most of a step's cost
    const key = active.map((a) => `${a.polity.id}#${a.index}${a.known ? '' : '?'}`).join(',');
    if (key !== this.worldKey) {
      this.worldKey = key;
      this.applyWorld(active, instant);
    }
    this.updateLamps();
    this.updateKnown(instant);
    if (this.selection?.kind === 'polity') this.setSelection(this.selection);
    this.dirty = true;
  }

  private applyWorld(active: ActivePhase[], instant: boolean) {
    if (!this.overlay) return;
    const wanted = new Map<string, { build: () => LonLat[][][]; colour: string; strength: number; order: number }>();
    const firm: { key: string; lines: () => LonLat[][] }[] = [];
    const soft: { key: string; lines: () => LonLat[][] }[] = [];
    for (const a of active) {
      const soft_ = a.polity.kind === 'peoples' || a.polity.kind === 'confederation';
      const base = soft_ ? 0.36 : 0.5;
      const strength = a.known ? base : base * 0.45;
      const colour = familyColourVar(a.polity.family);
      // where two fills overlap the first drawn wins (the stencil); world.ts's drawOrder fixes
      // that order, and picking follows it
      wanted.set(`${a.polity.id}#${a.index}`, { build: () => a.rings.map((r) => [r]), colour, strength, order: drawOrder(a) });
      if (a.outer.length) wanted.set(`${a.polity.id}#${a.index}#outer`, { build: () => a.outer.map((r) => [r]), colour, strength: strength * 0.5, order: drawOrder(a, true) });
      (soft_ ? soft : firm).push({ key: `${a.polity.id}#${a.index}`, lines: a.borders });
    }
    this.overlay.setWorld(wanted, instant || this.reduceMotion);
    this.worldLines?.firm.setParts(firm);
    this.worldLines?.soft.setParts(soft);
  }

  /**
   * the roads, routes and walls standing in the year, and the single works. a stretch opened by
   * the step just taken draws itself along its course; the first year drawn, a year passed
   * through and reduced motion have every stretch whole. the opening's film is about them, so
   * under it they draw in however fast its years go by
   */
  private applyWorks(instant: boolean) {
    if (!this.works.length) return;
    this.sites = sitesIn(this.works, this.year);
    const standing = this.workParts.filter((p) => stands(p.from, p.to, this.year));
    const key = standing.map((p) => p.key).join(',');
    if (key === this.workKey) return;
    const had = this.workKey == null ? null : new Set(this.standing.map((p) => p.key));
    // only what the view is close enough to draw: a road opened out of sight is simply there
    const span = this.viewSpan();
    const opened = had && !this.reduceMotion && this.extras && (!instant || this.storyOn) ? standing.filter((p) => !had.has(p.key) && span <= WORK_SPAN[p.work.rank - 1]) : [];
    this.workKey = key;
    this.standing = standing;
    // the provinces' names keep clear of the roads where they can (labels.ts)
    this.labels.setRoads(standing.map((p) => p.line));
    this.lineNames = [];
    const seen = new Set<string>();
    for (const p of standing) {
      if (seen.has(p.work.id)) continue;
      seen.add(p.work.id);
      const at = labelOf(p.work, this.year);
      // beside the stretch it stands on, clear of the line's own stroke
      if (at) this.lineNames.push({ work: p.work, look: p.look, at, off: besideOf(at, standing.filter((s) => s.work === p.work).map((s) => s.line)) });
    }
    // a step back in time took away a stretch that was still being drawn: its batch goes, and what is left of it stands whole
    const there = new Set(standing.map((p) => p.key));
    this.drawing = this.drawing.filter((b) => {
      const whole = [...b.keys].every((k) => there.has(k));
      if (!whole) for (const l of b.sets.values()) l.dispose();
      return whole;
    });
    if (opened.length) this.drawIn(opened);
    this.layWorks();
    this.dirty = true;
  }

  /** these stretches leave the standing lines and draw themselves along their courses, as one batch: a set of lines for each look and rank among them, under the id of the standing set it will join */
  private drawIn(parts: WorkPart[]) {
    const sets = new Map<string, LineSet>();
    for (const look of WORK_LOOKS) {
      for (const rank of [1, 2, 3]) {
        const lines = parts.filter((p) => p.look === look && p.work.rank === rank).map((p) => p.line);
        if (!lines.length) continue;
        const l = new LineSet(this.lineScene, this.shared, STYLES[look], 2);
        l.mat.uniforms.uGapOn.value = 1;
        l.set(lines);
        l.hold(0, 0);
        // under an open lens the year on screen's works stop at its rim
        if (this.lens) l.mat.uniforms.uLensSide.value = 1;
        sets.set(look + rank, l);
      }
    }
    this.drawing.push({ keys: new Set(parts.map((p) => p.key)), sets, drawn: 0 });
  }

  /** every standing stretch that is not still drawing itself in, as one set of lines for each look and rank. a set whose stretches are the ones it has is left as it is */
  private layWorks() {
    const busy = new Set(this.drawing.flatMap((b) => [...b.keys]));
    for (const look of WORK_LOOKS) {
      for (const rank of [1, 2, 3]) {
        const parts = this.standing.filter((p) => p.look === look && p.work.rank === rank && !busy.has(p.key));
        const id = look + rank;
        const laid = parts.map((p) => p.key).join(',');
        if (laid === (this.workLaid.get(id) ?? '')) continue;
        this.workLaid.set(id, laid);
        this.workSet(look, rank).setParts(parts.map((p) => ({ key: p.key, lines: () => [p.line] })));
      }
    }
    this.layOwn(busy);
  }

  /**
   * the road, route or wall the open entry is about, over its own stretches once they have drawn
   * themselves in: a step heavier, in ivory on a dark casing, so the subject stands out of every
   * other line on the land (the Via Appia was drawn at the weight of the road beside it and of the
   * provinces' borders). gone under a story and when the entry changes
   */
  private layOwn(busy: Set<string>) {
    const id = this.event?.id;
    const parts = id && !this.storyOn ? this.standing.filter((p) => p.work.event === id && !busy.has(p.key)) : [];
    const key = parts.map((p) => p.key).join(',');
    if (key === this.ownKey) return;
    this.ownKey = key;
    // the names step off it before any other line (labels.ts)
    this.labels.setOwnRoads(parts.map((p) => p.line));
    for (const l of this.ownWork.values()) l.dispose();
    this.ownWork.clear();
    for (const look of WORK_LOOKS) {
      for (const rank of [1, 2, 3]) {
        const lines = parts.filter((p) => p.look === look && p.work.rank === rank).map((p) => p.line);
        if (!lines.length) continue;
        const base = STYLES[look];
        const l = new LineSet(this.lineScene, this.shared, { ...base, colour: '--color-ink', width: base.width + 1, opacity: 1, rim: Math.max(1.2, base.rim ?? 0) }, 3);
        // it comes up from nothing over the line already there, rather than blink on
        l.set(lines, 0);
        l.target = 0;
        if (this.lens) l.mat.uniforms.uLensSide.value = 1;
        // a region's name steps off it where it can; where it cannot (Latium, between Rome's name
        // and the road's own), the road is cut under the name rather than run through its letters
        l.mat.uniforms.uGapOn.value = 1;
        this.ownWork.set(look + rank, l);
      }
    }
    this.dirty = true;
  }

  /**
   * the stretches drawing themselves in move on; one that has arrived joins the rest. each shows as
   * strongly as the standing set it will join, which the view fades, so nothing pops as it joins,
   * and it draws only while it can be seen: a flight in from far away finds the road still to
   * draw. true while any is on its way
   */
  private drawWorks(dt: number): boolean {
    if (!this.drawing.length) return false;
    const on = this.extras;
    for (const b of this.drawing) {
      let seen = 0;
      for (const [id, l] of b.sets) {
        const o = this.workLines.get(id)?.opacity ?? 0;
        seen = Math.max(seen, o);
        l.hold(o, b.drawn);
      }
      // a ruler's story took the globe part way, or the view is too wide for it and no flight is
      // bringing the camera closer: finished unseen
      if (!on || (seen < 0.05 && !this.flight)) b.drawn = 1;
      else if (seen >= 0.05) b.drawn = Math.min(1, b.drawn + dt / DRAW_IN);
    }
    if (this.drawing.some((b) => b.drawn >= 1)) {
      for (const b of this.drawing) if (b.drawn >= 1) for (const l of b.sets.values()) l.dispose();
      this.drawing = this.drawing.filter((b) => b.drawn < 1);
      this.layWorks();
    }
    return true;
  }

  /** how many degrees the free area spans across, at the scale of what the camera looks at */
  private viewSpan(): number {
    return this.cam.free().w / Math.max(1e-6, this.cam.pxPerDegree());
  }

  /** whether the works and the rivers are on the globe: always but under a ruler's story, which has the land to itself */
  private get extras(): boolean {
    return !this.storyOn || this.storyWorks;
  }

  /**
   * fade each set of lines in or out as the view comes close enough for it, or goes too wide, and
   * draw them finer from far out: at a province's scale a road is a line, at a continent's the
   * same width is a rope
   */
  private gateLines() {
    const span = this.viewSpan();
    const on = this.extras;
    const fine = Math.min(1, Math.max(FAR_WIDTH, this.cam.pxPerDegree() / FULL_WIDTH_ZOOM));
    const size = (l: LineSet) => {
      l.mat.uniforms.uWidth.value = l.style.width * fine;
      l.mat.uniforms.uRim.value = (l.style.rim ?? 0) * fine;
    };
    for (const [id, l] of this.workLines) {
      l.target = on && span <= WORK_SPAN[Number(id.slice(-1)) - 1] ? l.style.opacity : 0;
      size(l);
    }
    // the entry's own work shows as its rank's set does, over it
    for (const [id, l] of this.ownWork) {
      l.target = on && span <= WORK_SPAN[Number(id.slice(-1)) - 1] ? l.style.opacity : 0;
      size(l);
    }
    for (const b of this.drawing) b.sets.forEach(size);
    for (const [id, l] of this.lensWorks) {
      l.target = this.lens ? (this.workLines.get(id)?.target ?? 0) : 0;
      size(l);
    }
    this.riverLines.forEach((l, i) => {
      l.target = on && span <= RIVER_SPAN[i] ? l.style.opacity : 0;
      size(l);
    });
  }

  /** the road, wall or river a point of the ground is on, to within a few pixels: only among those the view draws */
  private lineAt(at: LonLat): Pick | null {
    if (!this.extras) return null;
    const reach = LINE_REACH / Math.max(1e-6, this.cam.pxPerDegree());
    const span = this.viewSpan();
    const part = nearestLine(at, this.standing.filter((p) => span <= WORK_SPAN[p.work.rank - 1]), reach);
    if (part) return { kind: 'work', id: part.work.id, at };
    const river = nearestLine(at, this.rivers.filter((r) => span <= RIVER_SPAN[r.great ? 0 : 1]), reach);
    return river ? { kind: 'nature', id: river.river.id, at } : null;
  }

  private updateLamps() {
    if (!this.world) return;
    const lit = this.world.places(this.year).filter((p) => p.place.rank <= 2);
    const key = lit.map((p) => p.place.id).join(',');
    if (key === this.lampKey && this.lamps) return;
    this.lampKey = key;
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
      this.lampScene.add(this.lamps);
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
    // when another frontier opens mid-fade, start where the light has reached
    const mix = this.shared.uKnownMix.value;
    if (!instant && !this.reduceMotion && mix < 1) {
      const front = this.knownCanvas[this.knownFront].getContext('2d')!;
      front.save();
      front.globalAlpha = 1 - mix;
      front.drawImage(c, 0, 0);
      front.restore();
      this.knownTex[this.knownFront].needsUpdate = true;
    }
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

  private relabel() {
    this.labelsDirty = true;
    this.dirty = true;
  }

  private rebuildLabels() {
    // a story can pass through dozens of years without showing a single name from the map
    if (this.labels.only) {
      const own = this.storySpecs(romeName(this.control, this.year, this.romeLands, this.arcs));
      this.groundNames(own);
      this.labels.set(own);
      return;
    }
    const specs: LabelSpec[] = [];
    const statusRank: Record<string, number> = { core: 60, provincial: 50, client: 40, contested: 45, transient: 42, breakaway: 44 };
    const shown = (s: string) => s !== 'unshown' && s !== 'lost';
    // a corpus region held by someone other than Rome is named for whoever held it, when the
    // world layer knows them (Carthage, not "Africa Proconsularis", in 216 BCE)
    const takenOver = new Set<string>();
    // the power whose name stands in for a region's, by its label's id
    const standsFor = new Map<string, string>();
    const polityLabels: LabelSpec[] = [];
    if (this.world) {
      for (const a of this.world.active(this.year)) {
        const host = this.regionsAt(a.phase.label).find((id) => shown(this.control[id] ?? 'unshown'));
        if (host) {
          // the corpus has the say over its regions. a polity only names one when it is the
          // kind of power the corpus says held it (a Hellenistic kingdom where the corpus has a
          // Hellenistic rival); under Rome, or under a different rival, it defers
          const s = this.control[host] ?? 'unshown';
          const rival = s.startsWith('rival-') ? (s.slice(6) as RivalId) : null;
          if (!rival || RIVAL_FAMILY[rival] !== a.polity.family) continue;
          takenOver.add(host);
          standsFor.set(`p:${a.polity.id}`, host);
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
          text: onMap(a.phase.name ?? a.polity.name),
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
        // from far out a land smaller than its name goes unnamed, and a name never leaves its land (labels.ts)
        land: this.landSize.get(r.id),
      });
    }
    specs.push(...polityLabels);
    // inside the time lens: the lands whose standing differs between its year and the year on
    // screen, named as they were then. everything else is said by the fills and the frontier
    const lens = this.lens;
    if (lens && !this.storyOn) {
      const said: LabelSpec[] = [];
      for (const r of this.regions) {
        const now = this.control[r.id] ?? 'unshown';
        const then = lens.control[r.id as RegionId] ?? 'unshown';
        if (now === then || (!shown(then) && !shown(now))) continue;
        const m = this.regionMeta[r.id as RegionId];
        if (!m) continue;
        said.push({
          id: `lens:${r.id}`,
          at: m.labelAnchor,
          // unshown then: the land's own name, not the province it was yet to be (the Nabataean
          // kingdom's ground in 60 CE is not Arabia Petraea)
          text: shown(then) ? regionName(r.id as RegionId, then, m.name, lens.year) : LOCAL_NAME[r.id as RegionId] ?? m.name,
          kind: 'region',
          priority: 2400 + (statusRank[then] ?? 30) - m.labelMinZoom * 10,
          minZoom: 9 + m.labelMinZoom * 9,
          variant: `gl-lens${then.startsWith('rival') ? ' gl-rival' : ''}`,
          muted: !shown(then),
          lens: true,
        });
      }
      // and the world's powers and places of the lens's year that the year on screen does not
      // have, or calls by another name: the Achaemenid Empire under the glass over Egypt in 431
      // BCE, Carthage over Tunisia before 146. where the lens's corpus holds the ground, it names it
      if (this.world) {
        const nowPowers = new Set(this.world.active(this.year).map((a) => `${a.polity.id}#${a.phase.name ?? a.polity.name}`));
        // a power whose own name stands far off (the Achaemenid Empire's is in Iran) is named in the
        // glass where it holds the ground below the glass's middle
        const g = this.controls.hit(lens.x, lens.y + lens.r * 0.3);
        const mid = g ? toLonLat(g) : null;
        const thenAt = mid ? this.world.polityAt(mid, lens.year) : null;
        const nowAt = mid ? this.world.polityAt(mid, this.year) : null;
        const nameOf = (a: { polity: { name: string }; phase: { name?: string } } | null) => (a ? a.phase.name ?? a.polity.name : '');
        // the power that holds the glass's middle then is another than now's (Egypt Persian in 431
        // BCE, Alexander's in 331, while Persia still stood elsewhere): it is named there
        const under = thenAt && nameOf(thenAt) !== nameOf(nowAt) ? thenAt.polity.id : undefined;
        for (const a of this.world.active(lens.year)) {
          const name = a.phase.name ?? a.polity.name;
          if (nowPowers.has(`${a.polity.id}#${name}`) && a.polity.id !== under) continue;
          const p0 = this.screenOf(a.phase.label);
          const near = !!p0 && (p0.x - lens.x) ** 2 + (p0.y - lens.y) ** 2 < lens.r * lens.r;
          const at = near || a.polity.id !== under || !mid ? a.phase.label : mid;
          if (this.regionsAt(at).some((id) => shown(lens.control[id as RegionId] ?? 'unshown'))) continue;
          said.push({
            id: `lens:p:${a.polity.id}`,
            at,
            text: onMap(name),
            kind: 'polity',
            priority: 2300 + (3 - a.polity.rank) * 40,
            minZoom: a.polity.rank === 1 ? 0 : a.polity.rank === 2 ? 11 : 22,
            variant: 'gl-lens gl-rival',
            lens: true,
          });
        }
        const nowPlaces = new Map(this.world.places(this.year).map((p) => [p.place.id, p.name]));
        const thenPlaces = this.world.places(lens.year);
        // the places the line speaks of come before the lands: a city renamed (Byzantium under the
        // glass over Constantinople, Jerusalem over Aelia Capitolina), founded or gone, and an
        // authored pair's own place by whatever name, which the regions' names had crowded out
        let mine: (typeof thenPlaces)[number] | null = null;
        if (lens.own) {
          let best = OWN_PLACE_KM;
          for (const p of thenPlaces) {
            const d = (p.place.rank ?? 3) > 2 ? Infinity : kmBetween(p.place.at, lens.own);
            if (d <= best) [best, mine] = [d, p];
          }
        }
        for (const p of thenPlaces) {
          const rank = p.place.rank ?? 3;
          const changed = nowPlaces.get(p.place.id) !== p.name && rank <= 2;
          if (!changed && p !== mine) continue;
          // the pair's own place under the same name in both years is a bearing, after what changed
          // (the Second Temple's ring at Jerusalem in 71 CE): where they meet it steps a line aside
          said.push({ id: `lens:c:${p.place.id}`, at: p.place.at, text: p.name, kind: 'region', priority: changed ? 2600 - rank * 20 : 2550, minZoom: rank === 1 || p === mine ? 0 : 14, variant: 'gl-lens', lens: true, nudge: !changed });
        }
        // a place the year on screen has and the glass's later year has lost (Pompeii in 80 CE
        // against 79) is a hollow ring there, its name in limestone: a destruction shows in the
        // glass, not only an absence. an earlier glass, where it was not yet built, shows nothing
        if (lens.year > this.year) {
          const then = new Set(thenPlaces.map((p) => p.place.id));
          for (const p of this.world.places(this.year)) {
            const rank = p.place.rank ?? 3;
            if (then.has(p.place.id) || rank > 2) continue;
            said.push({ id: `lens:g:${p.place.id}`, at: p.place.at, text: p.name, kind: 'place', priority: 2660 - rank * 20, minZoom: rank === 1 ? 0 : 14, glyph: 'gone', variant: 'gl-lens gl-gone', lens: true });
          }
        }
      }
      // and a work, the same way (the Second Temple in 71 CE against 70)
      if (lens.year > this.year && this.works.length) {
        const then = sitesIn(this.works, lens.year);
        const stood = new Set([...then.own, ...[...then.inPlace.values()].flat()].map((w) => w.id));
        for (const w of [...this.sites.own, ...[...this.sites.inPlace.values()].flat()]) {
          if (stood.has(w.id) || w.rank > 2) continue;
          said.push({ id: `lens:g:${w.id}`, at: w.at, text: w.name.replace(/^The (.)/, (_, c: string) => c.toUpperCase()), kind: 'place', priority: 2670 - w.rank * 20, minZoom: w.rank === 1 ? 0 : 14, glyph: 'gone', variant: 'gl-lens gl-gone', lens: true });
        }
      }
      // a few, the largest lands first: where a whole country changed hands (Italy in 476 against
      // 117) every province of it differs, and seven names filled the glass
      const inGlass = said.filter((x) => {
        const p = this.screenOf(x.at);
        return p && (p.x - lens.x) ** 2 + (p.y - lens.y) ** 2 < lens.r * lens.r;
      });
      // the places first, but never all of the few: where lands changed hands too, the largest of
      // them keeps its name
      const ranked = inGlass.sort((a, b) => b.priority - a.priority);
      const isPlace = (x: LabelSpec) => x.id.startsWith('lens:c:') || x.id.startsWith('lens:g:');
      const places = ranked.filter(isPlace);
      const head = places.slice(0, LENS_NAMES - 1);
      // then the lands, and only then the places left over: a fourth place never takes a land's slot
      specs.push(...[...head, ...ranked.filter((x) => !isPlace(x)), ...places.slice(head.length)].slice(0, LENS_NAMES));
    }
    const carded = this.cardPlace();
    const extras = this.extras;
    // Rome, named as the powers are. above every province and city it could meet, so at the widths
    // it shows at nothing of the app's takes its place; an event's markers and journeys (pinned)
    // still do. when the city of Rome's card is up, its dot says "Rome" at any zoom: the land's
    // name steps aside for it there, so the word is never printed twice in one place
    const named = romeName(this.control, this.year, this.romeLands, this.arcs);
    // the entry's own marker says "Rome": the land's name would be the same word a line away
    const marked = named?.text === 'Rome' && !!this.event?.markers.some((m) => m.label === 'Rome');
    const rome = carded === 'rome' || marked ? null : named;
    if (rome) {
      // the eastern empire's name has other places to stand when a pinned journey has its first
      [rome, ...rome.others].forEach((c, i) => {
        specs.push({ id: i ? `${ROME_NAME_ID}:${i}` : ROME_NAME_ID, at: c.at, text: rome.text, kind: 'polity', priority: 900 - i, maxZoom: ROME_NAME_MAX_ZOOM, variant: 'gl-rank-1 gl-rome', group: ROME_NAME_ID, nudge: true });
      });
    }
    // the city's word stands in for the land's name wherever that is not drawn. not before Rome holds
    // any land: the opening says "no Rome yet" over the villages of 1000 BCE, and a name from the
    // whole planet out would say otherwise
    const owed = rome?.text === 'Rome';
    // the entry's marks and its thread are pinned: one that carries a place's name at that place
    // ('Granicus', 'Chaeronea, 338 BCE') stands for it, and the place's own name, printed too, said the
    // word twice. a tie shows only from near, so a place under one keeps its name
    const marks: { text: string; at: LonLat; pinned?: boolean }[] = [
      ...(this.event?.markers ?? []).map((m) => ({ text: m.label, at: m.at, pinned: true })),
      ...(this.storyOn ? [] : this.ties),
      ...(this.thread ? [{ text: this.thread.text, at: this.thread.at, pinned: true }] : []),
    ];
    const near = (a: LonLat, b: LonLat) => Math.abs(a[0] - b[0]) < 0.3 && Math.abs(a[1] - b[1]) < 0.3;
    const markedAt = (name: string, at: LonLat) => marks.find((m) => m.pinned && (m.text === name || m.text.startsWith(`${name},`)) && near(m.at, at));
    const opens = new Map<(typeof marks)[number], string>();
    if (this.world) {
      for (const { place, name } of this.world.places(this.year)) {
        const unknown = !this.world.isKnown(place.at, this.year);
        const veiled = unknown && this.shared.uVeil.value > 0.5;
        // the place a card describes keeps its dot and name under the card, at any zoom
        // a city with a work standing in it that year wears the works' mark in place of its dot
        const glyph = extras && this.sites.inPlace.has(place.id) ? 'work' : 'dot';
        // the mark keeps the name there at any zoom, card or not, and its press opens the card
        const mark = markedAt(name, place.at);
        if (mark) {
          opens.set(mark, place.id);
          continue;
        }
        if (place.id === carded) {
          specs.push({ id: `c:${place.id}`, at: place.at, text: name, kind: 'place', priority: 1000, pinned: true, muted: unknown, variant: `gl-rank-${place.rank}`, glyph, press: true });
          continue;
        }
        specs.push({
          id: `c:${place.id}`,
          at: place.at,
          text: name,
          kind: 'place',
          // Rome is the one city the whole story is about: it outranks the region names around it,
          // which otherwise took its place in the Mediterranean view
          priority: place.id === 'rome' ? 600 : 100 + (3 - place.rank) * 50 - (veiled ? 60 : 0),
          minZoom: place.id === 'rome' && owed ? 0 : (place.rank === 1 ? 16 : place.rank === 2 ? 30 : 55) + (veiled ? 30 : 0),
          muted: unknown,
          variant: `gl-rank-${place.rank}`,
          glyph,
          press: true,
          // a great city with a mark on its spot steps to the other side of it rather than go
          // unnamed (Athens under "Plato's Academy, 399–387 BCE" in 336 BCE)
          nudge: place.rank <= 2 && marks.some((m) => near(m.at, place.at)),
          ...(place.id === 'rome' && owed ? { group: ROME_NAME_ID, nudge: true } : null),
        });
      }
    }
    if (extras) this.extraLabels(specs);
    if (this.event) {
      this.event.markers.forEach((m, i) => {
        const place = opens.get(marks[i]);
        // pressable either way: a mark that names a place opens that place's card, any other of
        // the entry's own marks brings the globe back to the entry (pick, onOwnMark)
        specs.push({ id: place ? `c:${place}` : `m:${this.event!.id}:${i}`, at: m.at, text: m.label, kind: 'marker', priority: 2000, pinned: true, glyph: isGlyph(m.type) ? m.type : undefined, variant: `gl-${m.type}`, press: true });
      });
      this.event.movements.forEach((m, i) => {
        if (m.path.length < 2) return;
        const mid = m.path[Math.floor(m.path.length / 2)];
        specs.push({ id: `v:${this.event!.id}:${i}`, at: mid, text: m.label, kind: 'movement', priority: 1500, pinned: true, along: m.path });
        specs.push({ id: `a:${this.event!.id}:${i}`, at: m.path[m.path.length - 1], text: '', kind: 'arrow', priority: 1600, pinned: true, glyph: 'arrow', angleFrom: m.path[m.path.length - 2] });
      });
    }
    if (this.thread) {
      // the mark the event at the far end puts there itself, so it looks as it will on arrival.
      // an event with no mark is placed by its region, and named as a region is
      // a press on the name opens the event it names, as a press on its mark does before the thread is drawn
      const { at, text, mark, id } = this.thread;
      if (mark && isGlyph(mark)) specs.push({ id: 'thread', at, text, kind: 'marker', priority: 1900, pinned: true, whole: true, glyph: mark, press: !!id });
      else specs.push({ id: 'thread', at, text, kind: 'region', priority: 1900, pinned: true, whole: true, nudge: true, press: !!id });
    }
    if (!this.storyOn) {
      // the events tied to this one, each at its place: quieter than the entry's own marks, and
      // not the one a thread already names in full
      // by the view's width, as the roads are, so a phone and a desktop framing the same sea agree
      const tieZoom = this.tieZoom();
      for (const t of this.ties) {
        if (this.thread && this.thread.at[0] === t.at[0] && this.thread.at[1] === t.at[1]) continue;
        specs.push({ id: `t:${t.id}`, at: t.at, text: t.text, kind: 'marker', priority: 1700, minZoom: tieZoom, glyph: isGlyph(t.glyph) ? t.glyph : 'tie', variant: 'gl-tie', press: true, nudge: true });
      }
      this.rankNames(specs);
      this.stepBack(specs, standsFor);
      const pt = this.point;
      if (pt && !pt.region) specs.push({ id: 'point', at: pt.at, text: '', kind: 'marker', priority: 2600, pinned: true, over: true, glyph: 'ring', variant: 'gl-point' });
    }
    if (this.storyLayer.active) specs.push(...this.storySpecs(named));
    this.groundNames(specs);
    // called from inside the frame, which places the new names straight away
    this.labels.set(specs);
  }

  /**
   * a story's own names. its name for Rome's land stands where the globe's own would, on Latium to
   * 476 (the film's frames hand the engine the app's own fold of the corpus, so named is the app's),
   * whether the story shows the map's names or only its own
   */
  private storySpecs(named: RomeName | null): LabelSpec[] {
    const specs = this.storyLayer.labelSpecs();
    for (const s of specs) if (s.kind === 'polity') s.at = storyLandAt(s.text, s.at, named);
    return specs;
  }

  /**
   * the names whose point lies on Rome's gold or on bright sand (GOLD, SAND) carry gl-ground, which
   * names.css sets in ivory on a deeper halo. Rome's own gold name and the sea's names are left as
   * they are. a flag of its own (labels.ts toggles the class on the name it has), never the variant
   */
  private groundNames(specs: LabelSpec[]) {
    for (const s of specs) {
      if (!s.text || s.kind === 'arrow') continue;
      const v = s.variant ?? '';
      if (v.includes('gl-rome') || v.includes('gl-sea') || v.includes('gl-strait')) continue;
      if (this.onGold(s.at) || onSand(s.at)) s.ground = true;
    }
  }

  /** inside a region the corpus shows in one of Rome's golds this year */
  private onGold(at: LonLat): boolean {
    return this.regionsAt(at).some((id) => GOLD.has(this.control[id as RegionId] ?? ''));
  }

  /**
   * the regions a point lies in. the shapes never change, only who holds them, so each point is
   * tested once: testing every name against the gold each time the names were rebuilt was a
   * sixth of a desktop scrub's script
   */
  private regionsAt(at: LonLat): readonly string[] {
    const key = `${at[0]},${at[1]}`;
    let ids = this.pointRegions.get(key);
    if (!ids) {
      ids = this.regions.filter((r) => inBox(at, r.box) && r.polys.some((p) => inPolygon(at, p))).map((r) => r.id);
      // a story's marks move as it plays, each frame a new point: start over rather than keep them all
      if (this.pointRegions.size > 8000) this.pointRegions.clear();
      this.pointRegions.set(key, ids);
    }
    return ids;
  }

  /** the single works with a mark of their own, the names of roads, routes and walls, the rivers, the seas and the ranges */
  private extraLabels(specs: LabelSpec[]) {
    const veil = this.shared.uVeil.value > 0.5;
    // what the Mediterranean had not heard of keeps its name until you come close, as a place does
    const far = (at: LonLat) => !!this.world && !this.world.isKnown(at, this.year);
    // without its article, and with a capital of its own where the article had it ('The grain run from Alexandria')
    const bare = (name: string) => name.replace(/^The (.)/, (_, c: string) => c.toUpperCase());
    for (const w of this.sites.own) {
      const unknown = far(w.at);
      // a step under a city of its rank: Plato's Academy took Athens' spot in 336 BCE
      specs.push({ id: `w:${w.id}`, at: w.at, text: bare(w.name), kind: 'place', priority: 100 + (3 - w.rank) * 45, minZoom: SITE_ZOOM[w.rank - 1] + (unknown && veil ? 30 : 0), muted: unknown, glyph: 'work', variant: 'gl-work', press: true });
    }
    // the entry's own road keeps its name ahead of the lands it runs through: a province's name
    // stepping off the road took the spot the Via Appia's own name had (312 BCE)
    const ownEvent = this.storyOn ? undefined : this.event?.id;
    for (const { work: w, look, at, off } of this.lineNames) {
      const unknown = far(at);
      const priority = w.event != null && w.event === ownEvent ? 1450 : 80 + (3 - w.rank) * 30;
      specs.push({ id: `w:${w.id}`, at, off, text: bare(w.name), kind: 'feature', priority, minZoom: LINE_NAME_ZOOM[w.rank - 1] + (unknown && veil ? 30 : 0), muted: unknown, variant: `gl-line gl-${look}`, press: true });
    }
    for (const r of this.riverNames) {
      const unknown = far(r.label);
      specs.push({ id: `n:${r.id}`, at: r.label, off: this.riverOff.get(r.id), text: r.name, kind: 'feature', priority: 70 + (3 - r.rank) * 25, minZoom: RIVER_NAME_ZOOM[r.rank - 1] + (unknown && veil ? 30 : 0), muted: unknown, variant: 'gl-river', press: true });
    }
    for (const f of this.features) {
      if (f.from != null && this.year < f.from) continue;
      const unknown = far(f.at);
      specs.push({ id: `n:${f.id}`, at: f.at, text: f.name, kind: 'feature', priority: 60 + (3 - f.rank) * 25, minZoom: FEATURE_ZOOM[f.rank - 1] + (unknown && veil ? 30 : 0), muted: unknown, variant: `gl-${f.kind}`, press: true });
    }
  }

  /**
   * the names in the order they matter to the story: Rome's own name, the city of Rome and the
   * entry's own marks, journeys and lens at full strength; the great powers next; lesser powers
   * and the provinces a step back; towns, roads, rivers and the land's own names quietest. a share
   * of each one's ink (labels.ts keeps its halo and a floor), so a crowded year reads in that
   * order. the reading's own places are lifted out of it again by stepBack
   */
  private rankNames(specs: LabelSpec[]) {
    for (const s of specs) {
      if (s.pinned || s.lens || s.group === ROME_NAME_ID || s.id === 'c:rome' || s.kind === 'marker' || s.kind === 'movement' || s.kind === 'arrow') continue;
      const v = s.variant ?? '';
      if (s.kind === 'polity') s.dim = v.includes('gl-rank-1') || v.includes('gl-rival') ? 0.75 : v.includes('gl-soft') ? 0.55 : 0.68;
      else if (s.kind === 'region') s.dim = v.includes('gl-rival') ? 0.6 : 0.8;
      else if (s.kind === 'place') s.dim = v.includes('gl-rank-1') ? 0.8 : v.includes('gl-rank-2') ? 0.6 : 0.48;
      else if (s.kind === 'feature') s.dim = 0.5;
    }
  }

  /**
   * the reading names a few places: their names stand, at any scale, and every other name steps
   * back, so the eye finds them. further back while a link in the text is pointed at, when only
   * that place keeps its full strength. the entry's own marks and journeys, a thread and Rome's
   * own name are never stepped back: they are what the entry is about
   */
  private stepBack(specs: LabelSpec[], standsFor: ReadonlyMap<string, string>) {
    const f = this.focus;
    const pt = this.point;
    if (!f && !pt) return;
    const named = (s: LabelSpec) => {
      if (!f) return false;
      if (s.kind === 'place') return s.id.startsWith('c:') && f.places.has(s.id.slice(2));
      if (s.kind === 'region') return f.regions.has(s.id.slice(2));
      return s.kind === 'polity' && f.regions.has(standsFor.get(s.id) ?? '');
    };
    const pointed = (s: LabelSpec) => !!pt && (pt.region ? s.id === `r:${pt.region}` || standsFor.get(s.id) === pt.region : s.at[0] === pt.at[0] && s.at[1] === pt.at[1]);
    const mine = specs.filter(named);
    // nothing of what it names is on the globe this year: nothing to step back for
    if (!mine.length && !pt) return;
    for (const s of specs) {
      if (s.pinned || s.kind === 'marker' || s.kind === 'movement' || s.kind === 'arrow' || s.group === ROME_NAME_ID) continue;
      const on = mine.includes(s);
      if (on) {
        s.minZoom = 0;
        s.priority += 600;
        s.nudge = true;
        s.strong = true;
        // the places the reading is about stand with Rome's own name, whatever their rank
        s.dim = undefined;
      }
      // the land a link points at is named from far out however small, as the reading's own are
      if (pt?.region && pointed(s)) s.keep = true;
      if (pt) s.dim = pointed(s) ? 1 : on ? 0.7 : POINT_DIM;
      else if (!on) s.dim = FOCUS_DIM;
    }
  }

  // ------------------------------------------------------------ picking

  pick(x: number, y: number): Pick | null {
    const g = this.controls.hit(x, y);
    if (!g) return null;
    const at = toLonLat(g);
    // a name first, then the open event's own marks, then a line, then the land under them all
    const name = this.labels.pressed(x, y);
    if (name === 'thread' && this.thread?.id) return { kind: 'tie', id: this.thread.id, at };
    if (name?.startsWith('m:')) return { kind: 'mark', at };
    if (name) {
      const id = name.slice(2);
      const kind = ({ c: 'place', w: 'work', n: 'nature', t: 'tie' } as const)[name[0] as 'c' | 'w' | 'n' | 't'];
      if (kind) return { kind, id, at };
    }
    const line = this.lineAt(at);
    if (line) return line;
    // a fingertip's reach round the entry's own marks comes after a road or a wall under it: one
    // meeting at the mark (the Via Aemilia at the Rubicon) could not be pressed at all
    if (!name && this.onOwnMark(x, y)) return { kind: 'mark', at };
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

  /** a finger's width of the open event's marks or their names, which pressed() finds only to the pixel */
  private onOwnMark(x: number, y: number): boolean {
    if (!this.event?.markers.length) return false;
    // a name is about 20px tall: looked for a little above and below, it is as tall as a fingertip
    if (this.labels.pressed(x, y - 10)?.startsWith('m:') || this.labels.pressed(x, y + 10)?.startsWith('m:')) return true;
    return this.event.markers.some((m) => {
      const p = this.cam.project(toVec(m.at[0], m.at[1], this.projVec), this.projScratch);
      return p.front && Math.hypot(p.x - x, p.y - y) <= 24;
    });
  }

  // ------------------------------------------------------------ the frame

  /** a window dragged to a screen of another density keeps its size, so the observer never hears of it and
   *  the globe stayed soft. the query names one density, so it is asked afresh after each change */
  private watchDensity = () => {
    this.density?.removeEventListener('change', this.watchDensity);
    this.density = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    this.density.addEventListener('change', this.watchDensity);
    this.resize();
  };

  private resize = () => {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (!w || !h) return;
    this.resizeDue = false;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.fullDetail ? 2 : this.dprLimit);
    this.renderer.setDrawingBufferSize(w, h, this.dpr);
    this.renderer.domElement.style.width = `${w}px`;
    this.renderer.domElement.style.height = `${h}px`;
    this.cam.setSize(w, h);
    if (this.flight) this.roomAt = performance.now();
    if (this.ties.length) this.relabel();
    const { width: bw, height: bh } = this.renderer.domElement;
    this.painted = -1;
    this.overlayRT.setSize(bw, bh);
    this.shared.uViewport.value.set(bw, bh);
    this.shared.uViewportCss.value.set(w, h);
    this.shared.uDpr.value = this.dpr;
    // a road's gap moves in buffer pixels even when the name stays still on the page
    this.writeGaps();
    this.dirty = true;
  };

  private loop = () => {
    // -1 while this runs, so nothing touched below (a fling's coast reporting a change, a fade)
    // can wake() a frame of its own: the loop asks for the next one itself. with 0 here, every
    // coasting frame asked twice, two callbacks landed in the next frame, and it compounded
    // to dozens of renders a frame after a fling
    this.raf = -1;
    if (this.disposed || this.broken || this.contextLost || this.suspended) {
      this.raf = 0;
      return;
    }
    const now = performance.now();
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    let animating = false;
    // a story driving the globe: its frame for now, applied before anything else moves. the
    // loop keeps asking every frame while it drives, but draws only when the frame changed
    const driven = this.driver !== null;
    if (driven) {
      let f: GlobeFrame | null = null;
      try {
        f = this.driver!();
      } catch (e) {
        // a story's mistake stops the story, not the globe; the error still reaches the console
        this.driver = null;
        queueMicrotask(() => {
          throw e;
        });
      }
      if (f && this.applyStoryFrame(f)) animating = true;
    }
    // nothing of the app's moves the camera under a story
    if (this.storyOn) this.flight = null;
    if (this.flight) {
      if (this.roomAt) this.aimAgain(this.flight, now);
      const done = stepFlight(this.flight, now, this.cam.view);
      if (done) this.flight = null;
      animating = true;
    }
    if (!this.storyOn && this.controls.step(dt * 1000)) animating = true;
    if (this.overlay?.animate(dt)) animating = true;
    for (const l of this.romanLines.values()) if (l.animate(dt)) animating = true;
    for (const l of this.lensLines.values()) if (l.animate(dt, 0.4)) animating = true;
    for (const l of this.lensLinesOut.values()) if (l.animate(dt, 0.4)) animating = true;
    if (this.lensPulse < LENS_PULSE) {
      this.lensPulse = Math.min(LENS_PULSE, this.lensPulse + dt);
      this.pulseLensDiff();
      animating = true;
    }
    // the lands outside an open lens step back over a moment; closed, the shader drops it at once
    const ld = this.shared.uLensDim;
    const dimTo = this.lens ? 1 : 0;
    if (ld.value !== dimTo) {
      ld.value = dimTo === 0 || this.reduceMotion ? dimTo : Math.min(1, ld.value + dt / 0.4);
      animating = true;
    }
    if (this.worldLines) {
      const firm = this.worldLines.firm.animate(dt);
      const soft = this.worldLines.soft.animate(dt);
      if (firm || soft) {
        animating = true;
        this.painted = -1;
      }
    }
    for (const l of this.eventLines) {
      const p = l.mat.uniforms.uProgress;
      if (p.value < 1) {
        p.value = Math.min(1, p.value + dt / 1.5);
        animating = true;
      }
    }
    if (this.drawWorks(dt)) animating = true;
    this.gateLines();
    // a set the view has faded out is not drawn at all: clear, it still cost its draw every frame
    const fade = (l: LineSet) => {
      if (l.animate(dt)) animating = true;
      if (l.mesh) l.mesh.visible = l.opacity > 0.002;
    };
    this.workLines.forEach(fade);
    this.ownWork.forEach(fade);
    this.lensWorks.forEach(fade);
    this.riverLines.forEach(fade);
    const th = this.thread;
    if (th && th.drawn < 1) {
      th.drawn = Math.min(1, th.drawn + dt / 0.45);
      for (const l of th.lines) l.hold(l.style.opacity, th.drawn);
      animating = true;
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
    if (!this._dirty && !animating) {
      // only motion needs a cheaper frame. leave a map at rest at full detail, once the
      // last tiles have settled and the reader has stopped dragging
      if (!driven && !this.dragging && !this.detailTimer && this.dpr < Math.min(window.devicePixelRatio || 1, 2)) {
        this.detailTimer = window.setTimeout(() => {
          this.detailTimer = 0;
          if (this.dragging || this.suspended || this.disposed || this.driver) return;
          this.fullDetail = true;
          this.resizeDue = this.dirty = true;
        }, 600);
      }
      if (driven) {
        // the story's frame is the one on screen (paused, or holding a shot): ask again next frame
        this.lastRender = 0;
        this.raf = requestAnimationFrame(this.loop);
        return;
      }
      // nothing to draw: answer a hover against the frame on screen, and park
      if (this.hoverAt) this.reportHover();
      this.lastRender = 0;
      this.raf = 0;
      return;
    }
    if (this.detailTimer) {
      clearTimeout(this.detailTimer);
      this.detailTimer = 0;
    }
    if (this.fullDetail && (animating || this.userMoved)) {
      this.fullDetail = false;
      this.resizeDue = true;
    }
    // changing the canvas size clears it. do that before drawing, never before presenting
    if (this.resizeDue) this.resize();
    this._dirty = false;
    // the next frame is asked for now, so anything render() marks dirty doesn't ask twice
    this.raf = requestAnimationFrame(this.loop);
    const rebuilt = this.labelsDirty;
    const building = this.overlay?.building ?? false;
    const t0 = performance.now();
    try {
      this.render();
    } catch (e) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.broken = true;
      if (!this.gaveUp) {
        this.gaveUp = true;
        this.cb.failed(`render: ${String(e)}`);
      }
      return;
    }
    this.followCard();
    if (this.hoverAt) this.reportHover();
    const cost = performance.now() - t0;
    // the film can move names on every frame. a quick layout still tells us about the gpu
    const busy = building || !!this.tiles?.uploading || (rebuilt && (cost > 9 || this.dpr <= 1.5));
    this.adapt(t0, cost, animating || this.userMoved, busy);
    this.userMoved = false;
    // the story's own DOM (a caption on a place, a route's head) moves in the frame the canvas did
    for (const cb of this.frameCbs) {
      try {
        cb();
      } catch (e) {
        queueMicrotask(() => {
          throw e;
        });
      }
    }
  };

  /** while on, the pointer is never a hand: what is on the globe is a look, not the map a press would answer for */
  setNoHand(on: boolean) {
    this.noHand = on;
    this.setCursor();
  }

  /** the pointer's shape for what is under it now; nothing is written unless it changed */
  private setCursor() {
    const c = this.storyOn ? '' : this.dragging ? 'grabbing' : this.pressable && !this.noHand ? 'pointer' : 'grab';
    if (c === this.cursor) return;
    this.cursor = c;
    this.host.style.cursor = c;
  }

  private reportHover() {
    const { x, y } = this.hoverAt!;
    this.hoverAt = null;
    const p = this.pick(x, y);
    // a press here opens something: a land with a history, a power, a city, or dim ground's card
    this.pressable = !!p && (((p.kind === 'land' || p.kind === 'sea') && this.dimZone(p.at) !== null) || (p.kind !== 'land' && p.kind !== 'sea'));
    this.setCursor();
    // the same thing under the pointer only needs its card moved, and only every few pixels
    const key = p ? `${p.kind}:${'id' in p ? p.id : ''}:${Math.round(x / 4)}:${Math.round(y / 4)}` : '';
    if (key === this.lastHover) return;
    this.lastHover = key;
    this.cb.hover(p ? { x, y, pick: p } : null);
  }

  /**
   * drop resolution on devices that can't keep up while something moves (a flight, a fling, a
   * drag), and give it back after a run of smooth frames. the signal is the time from one drawn
   * frame to the next, so a device bound by its GPU counts too (render() alone only times the
   * javascript). frames that are slow for a reason of their own don't count: textures going up,
   * names being laid out, fills being built, the first seconds while shaders compile, and the
   * frame after any of those. 60 fps is the bar even on a 120 Hz screen; a phone held at 30 by
   * low-power mode is measured against its own pace, and anything under about 25 fps is slow
   * whatever its pace. without those rules a first visit's tile uploads read as a slow device
   * and left the globe at half resolution for the rest of the session
   */
  private adapt(start: number, cpuMs: number, moving: boolean, busy: boolean) {
    const prev = this.lastRender;
    // only the time between two clean frames counts: measured from a busy one, the next gap
    // would carry the upload or the layout that made it busy
    const clean = moving && !busy && start >= this.settledAt;
    this.lastRender = clean ? start : 0;
    if (!clean || !prev) return;
    const gap = start - prev;
    if (gap > 250) return;
    this.intervals.push(gap);
    if (this.intervals.length > 90) this.intervals.shift();
    if (this.intervals.length < 10) return;
    const base = Math.max(1000 / 60, Math.min(...this.intervals));
    // slower than the device's own best pace, or under about 25 fps whatever its pace: a device
    // that is slow all the time never sets a fast baseline to fall behind
    const slow = gap > base * 1.6 || gap > 38 || cpuMs > 22;
    if (slow) {
      // a missed refresh in every three is already visible on a large retina display
      this.slowFrames += this.dpr > 1.5 ? 2 : 1;
      this.fastFrames = 0;
    } else {
      this.slowFrames = Math.max(0, this.slowFrames - 1);
      this.fastFrames++;
    }
    if (this.slowFrames > 20 && this.dpr > 1) {
      // a ratio that proved too slow is not tried again this visit: a borderline phone went back
      // and forth through the film, each switch reallocating the canvas and its targets
      this.tooSlowAt = Math.min(this.tooSlowAt, this.dpr);
      this.dprLimit = Math.max(1, this.dpr - 0.5);
      this.slowFrames = 0;
      this.fastFrames = 0;
      this.intervals.length = 0;
      this.resizeDue = this.dirty = true;
    } else if (this.fastFrames > 300 && this.dprLimit < 2 && this.dprLimit + 0.5 < this.tooSlowAt && (window.devicePixelRatio || 1) > this.dpr) {
      // five seconds of smooth motion: one bad patch (a tab switch, a busy page) wasn't the device
      this.dprLimit = Math.min(2, this.dprLimit + 0.5);
      this.fastFrames = 0;
      this.intervals.length = 0;
      this.resizeDue = this.dirty = true;
    }
  }

  private render() {
    const cam = this.cam;
    cam.update();
    const sh = this.shared;
    sh.uCamPos.value.copy(cam.position);
    // studio light from the upper left, so whatever you look at is lit and the terminator
    // falls across the far limb. with the planet seen whole it comes a little more from the
    // side, so the night takes the far edge as it does in a photograph of the Earth
    const d = cam.view.distance;
    const far = Math.min(1, Math.max(0, (d - 1.6) / 0.7));
    sh.uFar.value = far * far * (3 - 2 * far);
    const f = sh.uFar.value;
    const back = cam.forward.clone().negate();
    sh.uSun.value
      .copy(cam.right)
      .multiplyScalar(-0.6 - 0.07 * f)
      .addScaledVector(cam.up, 0.55 - 0.065 * f)
      .addScaledVector(back, 0.58 - 0.04 * f)
      .normalize();
    sh.uPxPerRad.value = cam.focalPx() / Math.max(1e-6, cam.view.distance);
    // relief exaggeration eases off as you come in, so mountains read from orbit without
    // turning into cliffs up close
    sh.uExag.value = 3 + 9 * Math.min(1, Math.max(0, (d - 0.08) / 2.2));
    sh.uTintFade.value = 0.5 + 0.5 * Math.min(1, Math.max(0, (d - 0.05) / 0.5));
    sh.uInvViewProj.value.multiplyMatrices(cam.cam.projectionMatrix, cam.cam.matrixWorldInverse).invert();

    // true while a texture waits for its upload, or before the tiles exist at all
    const loading = this.tiles ? this.tiles.update(cam, !!this.flight) : true;
    // most frames draw the patches the last one did: the scene is filled again only when they change
    const patches = this.tiles?.meshes ?? [];
    const drawn = this.globeScene.children;
    if (patches.length !== drawn.length || patches.some((m, i) => m !== drawn[i])) {
      this.globeScene.clear();
      for (const m of patches) this.globeScene.add(m);
    }
    if (loading) this.dirty = true;

    const r = this.renderer;
    // labels, new imagery and a road drawing in can all ask for frames over the same territory
    const reuse = !this.lens && !this.storyLayer.lightingLand;
    if (this.overlay && (!reuse || this.painted !== this.overlay.revision || !this.paintedView.equals(cam.cam.matrixWorldInverse) || !this.paintedProjection.equals(cam.cam.projectionMatrix))) {
      this.painted = reuse ? this.overlay.revision : -1;
      this.paintedView.copy(cam.cam.matrixWorldInverse);
      this.paintedProjection.copy(cam.cam.projectionMatrix);
      this.overlay.cull(cam.position);
      r.setRenderTarget(this.overlayRT);
      r.setClearColor(0x000000, 0);
      r.clear(true, true, true);
      r.render(this.overlay.scene, cam.cam);
      const lens = this.lens;
      if (lens && this.lensRT) this.renderLens(lens, this.lensRT);
    }
    r.setRenderTarget(null);
    r.setClearColor(0x000000, 1);
    r.clear(true, true, true);
    // the planet first, writing depth; then space only where the planet isn't; then the lights.
    // where the planet fills the whole window (a phone held close, most of the film) the stars and
    // the air around the limb have no pixel to draw in: their passes are skipped, not shaded and thrown away
    r.render(this.globeScene, cam.cam);
    const open = !this.planetFills();
    if (open) r.render(this.spaceScene, cam.cam);
    r.render(this.lampScene, cam.cam);
    if (open) r.render(this.skyScene, cam.cam);
    // the names are placed before the lines are drawn: a road is cut under a region's name that
    // could not step off it (labels.ts gaps), in this frame and not the one after
    if (this.labelsDirty) {
      // the names are made again at most every NAMES_MS: events passed through faster than that
      // (a drag along the timeline) each asked for all of them, and making and placing them was a
      // quarter of such a step. the one a reader rests on always gets its own, a moment later at
      // the most. a story's marks come with their frame, so a story is never made to wait
      const now = performance.now();
      if (!this.storyOn && now - this.labelsBuiltAt < NAMES_MS) this.dirty = true;
      else {
        this.labelsDirty = false;
        this.labelsBuiltAt = now;
        this.rebuildLabels();
      }
    }
    this.labels.update(cam);
    if (this.labels.gapsMoved) this.writeGaps();
    r.render(this.lineScene, cam.cam);
    if (this.storyLayer.active) r.render(this.storyLayer.screen, cam.cam);

    if (!this.ready && this.tiles?.baseReady()) {
      this.ready = true;
      this.cb.ready();
      // the shell's watchdog can stop waiting
      globeIsUp();
      this.hangStars();
    } else if (!this.ready && !this.gaveUp && this.tiles?.baseFailed()) {
      this.gaveUp = true;
      this.cb.failed('imagery');
    }
  }

  /** the label pass's gaps to the line shader: css px from the top left to buffer px from the bottom left */
  private writeGaps() {
    const dpr = this.dpr;
    const H = this.shared.uViewport.value.y;
    const out = this.shared.uGaps.value as Vector4[];
    const gaps = this.labels.gaps;
    for (let i = 0; i < out.length; i++) {
      const g = gaps[i];
      if (g) out[i].set(g[0] * dpr, H - g[3] * dpr, g[2] * dpr, H - g[1] * dpr);
      else out[i].set(0, 0, 0, 0);
    }
  }

  /**
   * the lens's year into its own target, which covers only the lens's square: the camera's
   * projection is narrowed to that square (a scale and shift in clip space), so the second pass
   * costs the lens's pixels and its memory, not the window's
   */
  private renderLens(lens: Lens, rt: WebGLRenderTarget) {
    const r = this.renderer;
    const sh = this.shared;
    const cam = this.cam.cam;
    const dpr = this.dpr;
    const W = sh.uViewport.value.x;
    const H = sh.uViewport.value.y;
    const cx = lens.x * dpr;
    const cy = H - lens.y * dpr;
    const rr = lens.r * dpr;
    sh.uLens.value.set(cx, cy, rr, Math.max(1.5, 2.2 * dpr));
    const S = 2 * Math.ceil(rr + 4);
    const x0 = Math.floor(cx - S / 2);
    const y0 = Math.floor(cy - S / 2);
    if (rt.width !== S || rt.height !== S) rt.setSize(S, S);
    sh.uLensBox.value.set(x0, y0, 1 / S, 1 / S);
    // clip space of the whole window to clip space of the square
    const kx = W / S;
    const ky = H / S;
    const ox = ((x0 + S / 2) / W) * 2 - 1;
    const oy = ((y0 + S / 2) / H) * 2 - 1;
    const proj = this.lensProj.copy(cam.projectionMatrix);
    const narrow = this.lensNarrow.set(kx, 0, 0, -ox * kx, 0, ky, 0, -oy * ky, 0, 0, 1, 0, 0, 0, 0, 1);
    cam.projectionMatrix.premultiply(narrow);
    // the world's borders are widened in the target's own pixels
    const vw = sh.uViewportCss.value;
    const vwx = vw.x;
    const vwy = vw.y;
    vw.set(S / dpr, S / dpr);
    sh.uFragOffset.value.set(x0, y0);
    try {
      r.setRenderTarget(rt);
      r.clear(true, true, true);
      const overlay = this.overlay!;
      overlay.drawLens(() => r.render(overlay.scene, cam));
    } finally {
      cam.projectionMatrix.copy(proj);
      vw.set(vwx, vwy);
      sh.uFragOffset.value.set(0, 0);
    }
  }

  /** the Milky Way over the whole sky, worked out once into a texture (MILKY_BAKE_FRAG) */
  private bakeMilky(quad: PlaneGeometry) {
    // a texel is about a sixth of a degree, finer than the band's finest cloud
    const rt = new WebGLRenderTarget(2048, 1024, { depthBuffer: false, stencilBuffer: false, format: RedFormat, type: UnsignedByteType, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false, wrapS: RepeatWrapping, wrapT: ClampToEdgeWrapping });
    const scene = new Scene();
    const mesh = new Mesh(quad, new ShaderMaterial({ vertexShader: FULLSCREEN_VERT, fragmentShader: MILKY_BAKE_FRAG, depthTest: false, depthWrite: false }));
    mesh.frustumCulled = false;
    scene.add(mesh);
    const was = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(rt);
    this.renderer.render(scene, new OrthographicCamera());
    this.renderer.setRenderTarget(was);
    mesh.material.dispose();
    this.milkyRT = rt;
    return rt.texture;
  }

  /** every corner of the window looks at the planet: it covers all of it (its outline is convex) */
  private planetFills(): boolean {
    const { width: w, height: h } = this.cam;
    for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) {
      const { origin, dir } = this.cam.ray(x, y);
      // a corner must reach the ground itself (a hair inside it): one that only crosses the air
      // above the limb still shows the sky's glow
      if (raySphere(origin, dir, 0.999) < 0) return false;
    }
    return true;
  }

  // keeping the context lets the browser give it back after a gpu reset or a long spell in a
  // background tab; the page decides how long to wait before settling for the flat map
  private lost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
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
    clearTimeout(this.detailTimer);
    cancelAnimationFrame(this.raf);
    this.cancelWarm();
    this.driver = null;
    this.frameCbs.clear();
    this.ro.disconnect();
    this.density?.removeEventListener('change', this.watchDensity);
    this.controls.dispose();
    // after a lost context the GPU objects died with it, and deleting them now would only
    // trouble the context that replaced it
    if (this.contextLost) {
      this.labels.dispose();
      this.renderer.domElement.remove();
      return;
    }
    this.storyLayer.clear(this.labels);
    this.tiles?.dispose();
    this.overlay?.dispose();
    this.labels.dispose();
    for (const l of this.romanLines.values()) l.dispose();
    for (const l of this.eventLines) l.dispose();
    this.thread?.lines.forEach((l) => l.dispose());
    for (const l of this.workLines.values()) l.dispose();
    for (const l of this.ownWork.values()) l.dispose();
    for (const l of this.lensWorks.values()) l.dispose();
    for (const b of this.drawing) for (const l of b.sets.values()) l.dispose();
    for (const l of this.riverLines) l.dispose();
    this.worldLines?.firm.dispose();
    this.worldLines?.soft.dispose();
    this.overlayRT.dispose();
    this.lensRT?.dispose();
    for (const l of this.lensLines.values()) l.dispose();
    for (const l of this.lensLinesOut.values()) l.dispose();
    for (const l of this.lensDiff) l.dispose();
    this.milkyRT?.dispose();
    for (const t of this.knownTex) t.dispose();
    this.planetTex.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

/** the luminance of a linear colour */
function lumOf(c: readonly [number, number, number]): number {
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
