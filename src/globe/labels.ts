// names on the globe are real text in the DOM, so they're crisp at any size, use the app's
// typefaces and never smear when the planet turns. each frame they're projected, culled at the
// horizon, gated by zoom and packed greedily by priority so nothing overprints anything else

import { Vector3 } from 'three';
import { toVec, type LonLat } from './geo';
import type { GlobeCamera } from './camera';
import { LINE_GAPS } from './shaders';
import { wordRects } from './lensPlace';

// a feature is a name set on the thing itself with no point of its own: a sea, a range, a river, a road
export type LabelKind = 'region' | 'polity' | 'place' | 'marker' | 'movement' | 'arrow' | 'feature';

/** the small marks drawn before a name: a city's dot, an event marker's symbol, an arrowhead, a story's marks */
export type GlyphName = 'dot' | 'battle' | 'siege' | 'political' | 'founding' | 'disaster' | 'arrow' | 'death' | 'crown' | 'ship' | 'city' | 'work' | 'tie' | 'ring' | 'gone';

// the marks are built with DOM calls from this table rather than parsed from markup, so no
// string ever becomes HTML here (and a Trusted Types policy would have nothing to object to)
const SVG_NS = 'http://www.w3.org/2000/svg';
const SHAPES: Record<Exclude<GlyphName, 'dot'>, { tag: 'path' | 'circle'; attrs: Record<string, string>; fill?: boolean }[]> = {
  battle: [{ tag: 'path', attrs: { d: 'M -4 -4 L 4 4 M -4 4 L 4 -4' } }],
  siege: [{ tag: 'path', attrs: { d: 'M -4 -4 H 4 V 4 H -4 Z' } }],
  political: [{ tag: 'path', attrs: { d: 'M 0 -5 L 5 0 L 0 5 L -5 0 Z' } }],
  founding: [
    { tag: 'circle', attrs: { r: '4.2' } },
    { tag: 'circle', attrs: { r: '1.2' }, fill: true },
  ],
  disaster: [{ tag: 'path', attrs: { d: 'M 0 -5 V 5 M -4.3 -2.5 L 4.3 2.5 M -4.3 2.5 L 4.3 -2.5' } }],
  arrow: [{ tag: 'path', attrs: { d: 'M -4 -4 L 4 0 L -4 4 Z' }, fill: true }],
  // the stories' marks. a death is a sun setting on a horizon: a sword point down read as a
  // cross, which says a creed the dead often didn't hold, and a ring is the founding's mark
  death: [{ tag: 'path', attrs: { d: 'M -5.4 2.4 H 5.4 M -3.6 2.4 A 3.6 3.6 0 0 1 3.6 2.4 M 0 -3.6 V -5.4 M -3.4 -2.2 L -4.6 -3.4 M 3.4 -2.2 L 4.6 -3.4' } }],
  crown: [{ tag: 'path', attrs: { d: 'M -4.6 3.6 L -5 -2.6 L -2.4 0.4 L 0 -4.4 L 2.4 0.4 L 5 -2.6 L 4.6 3.6 Z' } }],
  // a galley: hull, mast and a square sail
  ship: [
    { tag: 'path', attrs: { d: 'M -5.4 1.4 H 5.4 L 3.6 4.4 H -3.6 Z' } },
    { tag: 'path', attrs: { d: 'M 0 1.4 V -5.2 M -2.8 -4 H 2.8 V -0.6 H -2.8 Z' } },
  ],
  // a walled town: towers either side of a gate
  city: [{ tag: 'path', attrs: { d: 'M -5 4.4 V -3.4 H -2.6 V -1 H 2.6 V -3.4 H 5 V 4.4 Z M -1.1 4.4 V 1.6 H 1.1 V 4.4' } }],
  // something built: an arch on its two piers
  work: [{ tag: 'path', attrs: { d: 'M -4.2 4.6 V -0.4 A 4.2 4.2 0 0 1 4.2 -0.4 V 4.6 M -5.6 4.6 H -2.8 M 2.8 4.6 H 5.6' } }],
  // an event tied to the open one, where it has no mark of its own: a small open ring
  tie: [{ tag: 'circle', attrs: { r: '3.2' } }],
  // the place a link in the reading points at
  ring: [{ tag: 'circle', attrs: { r: '5' } }],
  // inside the time lens, a place or a work its year no longer has: a hollow ring where it stood
  gone: [{ tag: 'circle', attrs: { r: '3.6' } }],
};

// the planet in cells of this many degrees a side. a pass asks only the names in the cells the
// camera can see, and from a province's height that is a few of them: the cities of the rest of
// the world, which is most of the list, are not asked about at all
const CELL = 20;
const COLS = 360 / CELL;
const ROWS = 180 / CELL;
const cellOf = (at: LonLat) => Math.floor(((((at[0] + 180) % 360) + 360) % 360) / CELL) + COLS * Math.min(ROWS - 1, Math.max(0, Math.floor((at[1] + 90) / CELL)));
const CENTERS = Array.from({ length: COLS * ROWS }, (_, i) => toVec(-180 + ((i % COLS) + 0.5) * CELL, -90 + (Math.floor(i / COLS) + 0.5) * CELL));
// a cell's corners lie no further than this from its middle (14.2 degrees, on the equator), radians
const CELL_REACH = (15 * Math.PI) / 180;
// a name stepped back for the reading keeps its halo and at least this much of its ink: dimmed as a
// whole, its halo went with it, and a river or a province on sand could not be read across a room
const DIM_FLOOR = 0.55;
// an entry's own name where the interface stands: there, and out of its words' way. the areas kept
// clear have some air round what stands in them, and a name that reaches into the air alone is not under it
const UNDER_DIM = 0.3;
const UNDER_BY = 8;
const setDim = (el: HTMLElement, dim: number | undefined) =>
  dim == null ? el.style.removeProperty('--gl-dim') : el.style.setProperty('--gl-dim', (DIM_FLOOR + (1 - DIM_FLOOR) * dim).toFixed(3));

// ground the imagery shows as bright sand, as [west, south, east, north]: the Sahara with the
// deserts of Libya and Egypt, Sinai, Arabia, the Syrian desert and the plain of the two rivers,
// Iran's deserts, Central Asia's, the Thar, the Taklamakan and the Gobi. coarse, which is enough to
// say which names need the deeper halo (engine.ts groundNames); the sea's own names are never on it
export const SAND: readonly (readonly [number, number, number, number])[] = [
  [-17, 15, 33, 31],
  [32, 22, 36, 31.3],
  [34.5, 12, 60, 29.5],
  [36, 29, 47, 36],
  [50, 27, 62, 35.5],
  [52, 37, 68, 44.5],
  [69, 24, 75, 30],
  [76, 36.5, 91, 41.5],
  [94, 39, 112, 46],
];

/** on bright sand, by SAND */
export function onSand(at: LonLat): boolean {
  return SAND.some(([w, s, e, n]) => at[0] >= w && at[0] <= e && at[1] >= s && at[1] <= n);
}

type Rect = [number, number, number, number];
const overlaps = (a: Rect, b: Rect, gap: number) => a[0] - gap < b[2] && a[2] + gap > b[0] && a[1] - gap < b[3] && a[3] + gap > b[1];

/**
 * where a journey's name stands, as its center: beside the middle of the line as drawn on screen,
 * on whichever side keeps clear of what is held (the marks, their names, the arrowheads), upper
 * side first. null: the line is shorter than the name, or neither side is clear
 */
export function besideLine(line: readonly { x: number; y: number }[], w: number, h: number, held: readonly Rect[]): [number, number] | null {
  let len = 0;
  for (let i = 1; i < line.length; i++) len += Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y);
  if (len < w + 12) return null;
  let left = len / 2;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1];
    const b = line[i];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    if (seg < left || seg === 0) {
      left -= seg;
      continue;
    }
    const ux = (b.x - a.x) / seg;
    const uy = (b.y - a.y) / seg;
    const mx = a.x + ux * left;
    const my = a.y + uy * left;
    // the normal, and how far the name's box reaches along it, so its near edge sits a few px off the line
    const off = (w / 2) * Math.abs(uy) + (h / 2) * Math.abs(ux) + 5;
    const sides: [number, number][] = [
      [mx - uy * off, my + ux * off],
      [mx + uy * off, my - ux * off],
    ];
    sides.sort((p, q) => p[1] - q[1]);
    for (const [x, y] of sides) {
      const r: Rect = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
      if (!held.some((q) => overlaps(r, q, 3))) return [x, y];
    }
    return null;
  }
  return null;
}

export function isGlyph(name: string): name is GlyphName {
  // not "in": that also answers yes to constructor, toString and the rest of Object.prototype
  return name === 'dot' || Object.hasOwn(SHAPES, name);
}

function glyphElement(name: GlyphName): Element {
  if (name === 'dot') {
    const dot = document.createElement('span');
    dot.className = 'gl-dot';
    return dot;
  }
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'gl-glyph');
  svg.setAttribute('viewBox', '-6 -6 12 12');
  svg.setAttribute('aria-hidden', 'true');
  for (const shape of SHAPES[name]) {
    const el = document.createElementNS(SVG_NS, shape.tag);
    for (const [k, v] of Object.entries(shape.attrs)) el.setAttribute(k, v);
    if (shape.fill) el.setAttribute('class', 'gl-fill');
    svg.appendChild(el);
  }
  return svg;
}

export interface LabelSpec {
  id: string;
  at: LonLat;
  text: string;
  kind: LabelKind;
  /** higher wins a collision */
  priority: number;
  /** surface px per degree needed before it shows */
  minZoom?: number;
  maxZoom?: number;
  muted?: boolean;
  /** extra class: rank-1, glyph-battle, ... */
  variant?: string;
  /** the mark drawn before the text */
  glyph?: GlyphName;
  /** degrees, for arrowheads */
  angleFrom?: LonLat;
  /** a journey's line: its name stands beside the line's middle, clear of the marks, and goes where the line is shorter than the name */
  along?: readonly LonLat[];
  /** always shown, still takes space */
  pinned?: boolean;
  /** drawn over whatever is there and takes no room: the ring round a place the reading points at, whose own name stays */
  over?: boolean;
  /**
   * a centred name set off its point, as [across, up] in halves of its own box and a few px more:
   * the name of a road, a wall or a river stands beside its line, where the line's own stroke
   * does not run through it (works.ts besideOf)
   */
  off?: readonly [number, number];
  /** no css fade: its opacity is set every frame by its owner (a story's marks) */
  instant?: boolean;
  /** a css colour variable its ink takes instead of the names' own (a story's arrowhead in its route's colour) */
  ink?: string;
  /** one name offered at several places (Rome's own): the first of a group to find room is the only one shown */
  group?: string;
  /**
   * may step aside for something pinned rather than go unshown: a centred name a line up or down,
   * a place's name to the other side of its dot or a line off it (as a pinned marker's does)
   */
  nudge?: boolean;
  /**
   * there to be read (the far end of a thread), so not cut by the side of the free area: a
   * centred name is slid along, and a marker's goes to the other side of its point while the
   * point itself is clear of the side
   */
  whole?: boolean;
  /** a press on it opens something (a card, an event): found by pressed() */
  press?: boolean;
  /** stepped back, its ink at this share of its strength (its halo kept): the reading is about other places */
  dim?: number;
  /** one of the places the reading is about: set a little stronger. a class on the name it already has, so it never blinks as that changes */
  strong?: boolean;
  /**
   * its point lies on Rome's gold or on bright sand (engine.ts groundNames): ivory on a deeper halo
   * (names.css). a class on the name it already has, as strong is: carried in the variant, every
   * name whose ground flipped was made again with its fade on the very step that changed the map
   */
  ground?: boolean;
  /** the reading's own land or the one a link points at: from far out it keeps its name however small its land (only another name takes its room) */
  keep?: boolean;
  /** a name of the time lens's year: shown only whole inside the lens, where every other name gives way */
  lens?: boolean;
  /**
   * a region's name: its land's area, steradians. from far out (FAR_NAMES) a land smaller on
   * screen than its name goes unnamed, and at any distance the name steps aside for another only
   * where its land has room for the step (landHolds); otherwise it goes rather than leave its land
   */
  land?: number;
}

// from this far out (earth radii from the surface: the planet seen whole), a region's name shows
// only where its land is about as wide on screen as the name. from planetary distance the small
// lands' names stacked into a ladder (Armenia, Northern Mesopotamia, Middle Euphrates, Mesopotamia
// over a thumb's width of map), and one pushed off its land read as the name of another
export const FAR_NAMES = 2.2;
const FAR_FIT = 0.85;

/** a land of this area (steradians) at this scale (px a radian) is wide enough for a name this wide */
export function landHolds(land: number, pxPerRad: number, w: number): boolean {
  return Math.sqrt(land) * pxPerRad >= FAR_FIT * w;
}

/** a straight stretch from a to b passes through the rectangle */
export function crosses(r: readonly [number, number, number, number], ax: number, ay: number, bx: number, by: number): boolean {
  if (Math.max(ax, bx) < r[0] || Math.min(ax, bx) > r[2] || Math.max(ay, by) < r[1] || Math.min(ay, by) > r[3]) return false;
  const inside = (x: number, y: number) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
  if (inside(ax, ay) || inside(bx, by)) return true;
  // which side of the stretch each corner lies on: corners on both sides mean it runs through
  const side = (x: number, y: number) => Math.sign((bx - ax) * (y - ay) - (by - ay) * (x - ax));
  const s = [side(r[0], r[1]), side(r[2], r[1]), side(r[0], r[3]), side(r[2], r[3])];
  return s.some((v) => v > 0) && s.some((v) => v < 0);
}

/** the stretches of a set (x0, y0, x1, y1 each) whose bounds meet the rectangle: crosses() is false for all the others, there and anywhere inside it */
export function nearStretches(set: readonly number[], r: readonly [number, number, number, number]): number[] {
  const out: number[] = [];
  for (let i = 0; i < set.length; i += 4) {
    if (Math.max(set[i], set[i + 2]) < r[0] || Math.min(set[i], set[i + 2]) > r[2] || Math.max(set[i + 1], set[i + 3]) < r[1] || Math.min(set[i + 1], set[i + 3]) > r[3]) continue;
    out.push(set[i], set[i + 1], set[i + 2], set[i + 3]);
  }
  return out;
}

/** a land of this area at this scale keeps its name a line of this height off its point and still on it */
export function landRoom(land: number, pxPerRad: number, step: number, h: number): boolean {
  return (Math.sqrt(land) * pxPerRad) / 2 >= Math.abs(step) + h;
}

/** the same for a step to one side: the name's far end stays on the land */
export function sideRoom(land: number, pxPerRad: number, step: number, w: number): boolean {
  return step === 0 || (Math.sqrt(land) * pxPerRad) / 2 >= Math.abs(step) + w / 2;
}

// px past the window's edge that a road still counts: a name's point may stand 60 past it, and the
// name reach its own width and a little more again
const OUT = 400;

/** how many names' rectangles the roads can be cut under at once (shaders.ts LINE_FRAG) */
export const GAPS = LINE_GAPS;

interface Live {
  spec: LabelSpec;
  /** made only once it is first in view (build): most of the world's names never are on a visit */
  el?: HTMLDivElement;
  pos: Vector3;
  w: number;
  h: number;
  shown: boolean;
  /** what was last written to the element, so a frame that moves nothing writes nothing */
  op: string;
  tf: string;
  /** the name sits left of its point (a marker that would have run into another) */
  flip: boolean;
  /** the name's own span, and how far it is moved up or down off its point's line */
  t?: HTMLSpanElement;
  dy: number;
  /** its place in the list it was given in: between two of one priority, the earlier has the room */
  order: number;
  /** the last pass that looked at it */
  pass: number;
  /** the dimming written to the element, which follows spec.dim only while the name shows */
  dim: number | undefined;
  /** gl-ground as the element has it, which likewise follows spec.ground only while the name shows */
  ground: boolean;
}

export class LabelLayer {
  private live = new Map<string, Live>();
  /** the names by cell of the planet (cellOf), and the ones the last pass left showing */
  private cells = new Map<number, Live[]>();
  private showing: Live[] = [];
  private pass = 0;
  /** what was drawn last frame, for hit-testing names under the pointer */
  private drawn: { id: string; press: boolean; rect: [number, number, number, number] }[] = [];
  /** screen rectangles the chrome sits in (the year, the key, the buttons): names keep clear */
  avoid: [number, number, number, number][] = [];
  /** which of them is the big year's: as wide as any year needs, and mostly air beside a short one */
  yearAt = -1;
  private yearLines: Rect[] = [];
  private yearReadAt = -Infinity;
  /** the time lens, css px: x, y, radius. only its own names stand inside it */
  private lensCircle: [number, number, number] | null = null;

  setLens(c: [number, number, number] | null) {
    const was = this.lensCircle;
    if (!c && !was) return;
    if (c && was && c[0] === was[0] && c[1] === was[1] && c[2] === was[2]) return;
    // a phone's key hides while the glass is open, and comes back as it closes
    if (!c !== !was) this.keyStale = true;
    this.lensCircle = c;
    this.stale = true;
    this.onChange?.();
  }
  /** names that may show; the rest are hidden (a story's cinematic shot quiets the app's names). null: all */
  only: ((s: LabelSpec) => boolean) | null = null;
  private roads: readonly (readonly LonLat[])[] = [];
  private roadPts: Vector3[][] = [];
  private ownRoads: readonly (readonly LonLat[])[] = [];
  private ownPts: Vector3[][] = [];
  /**
   * the roads, routes and walls on the land: a region's name keeps clear of them where it can (a
   * line or two up or down, or a step to one side, on its own land), and where it cannot, the
   * lines are cut under it (gaps), rather than have the Via Appia run through LATIUM
   */
  setRoads(lines: readonly (readonly LonLat[])[]) {
    if (lines === this.roads) return;
    this.roads = lines;
    this.roadPts = lines.map((l) => l.map((p) => toVec(p[0], p[1])));
    this.stale = true;
  }
  /** the open entry's own road or wall, drawn heavier (engine.ts layOwn): a name steps off it first, and has it cut under it only where it cannot */
  setOwnRoads(lines: readonly (readonly LonLat[])[]) {
    if (lines === this.ownRoads) return;
    this.ownRoads = lines;
    this.ownPts = lines.map((l) => l.map((p) => toVec(p[0], p[1])));
    this.stale = true;
  }
  /**
   * where the lines are cut this pass, css px: the regions' names that still lie over a road. the
   * line shader leaves those rectangles empty (engine.ts writes them to uGaps), at most GAPS of them
   */
  gaps: Rect[] = [];
  /** the gaps changed in the last pass */
  gapsMoved = false;
  /** the folded key at the foot of the map (Legend.tsx): read from the page once per layout, never per frame */
  private keyEl: Element | null = null;
  private keyBox: Rect | null = null;
  private keyStale = true;
  private keyAt = 0;
  /** an opacity of the owner's own, by id, times the fade toward the limb; 0 hides and frees the space */
  readonly alpha = new Map<string, number>();
  private measure: Live[] = [];
  private scratch = { x: 0, y: 0, front: false, facing: 0 };
  private tmp = new Vector3();
  private tmp2 = new Vector3();
  // what the last pass placed the names for: the camera's two matrices, the window, the chrome
  private seen = new Float64Array(34);
  private seenAvoid: unknown = null;
  private stale = true;

  constructor(private root: HTMLElement) {
    // a name measured before its web font arrived has the fallback font's width, which puts its
    // collision box and its centring off for good. measure everything again once fonts land
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.addEventListener) fonts.addEventListener('loadingdone', this.remeasure);
  }

  private remeasure = () => {
    for (const l of this.live.values()) if (l.el && !this.measure.includes(l)) this.measure.push(l);
    this.stale = true;
    this.onChange?.();
  };

  /** the layer needs a frame (fonts arrived and the names were measured again) */
  onChange?: () => void;

  set(specs: LabelSpec[]) {
    this.stale = true;
    const keep = new Set(specs.map((s) => s.id));
    for (const [id, l] of this.live) {
      // keep the map's own names through their fade while only the story's marks are being set
      if (!keep.has(id) && !(this.only && !l.spec.instant)) {
        l.el?.remove();
        this.live.delete(id);
      }
    }
    for (const s of specs) {
      const cur = this.live.get(s.id);
      if (cur && cur.spec.text === s.text && cur.spec.variant === s.variant && cur.spec.muted === s.muted && !cur.spec.glyph === !s.glyph && cur.spec.instant === s.instant && cur.spec.ink === s.ink) {
        if (cur.el && s.glyph && cur.spec.glyph !== s.glyph) {
          // a city's dot becomes the works' arch, and back, on the name it already has: remade, the
          // name blinked for every such city as a story began and ended
          cur.el.replaceChild(glyphElement(s.glyph), cur.el.firstElementChild!);
          if (!this.measure.includes(cur)) this.measure.push(cur);
        }
        if (cur.el && !cur.spec.strong !== !s.strong) {
          cur.el.classList.toggle('gl-named', !!s.strong);
          // a heavier face is a wider name
          if (!this.measure.includes(cur)) this.measure.push(cur);
        }
        // the same width either way: only its ink and halo change. like the dimming below, only on
        // a name that shows: toggled on every name whose ground flipped at each step of a scrub, the
        // class restyled hundreds of hidden names and their text (a hidden name takes it as it shows)
        if (cur.el && cur.shown && cur.ground !== !!s.ground) {
          cur.el.classList.toggle('gl-ground', !!s.ground);
          cur.ground = !!s.ground;
        }
        // the dimming is written only to a name that shows. written to every name at each step (the
        // reading's places change with the entry) it restyled hundreds of hidden names, their text
        // and their marks, through an inherited property, and the next pass's measure paid for all
        // of it: a desktop scrub's style work went up by half. a hidden name takes it as it shows
        if (cur.el && cur.shown && cur.dim !== s.dim) {
          setDim(cur.el, s.dim);
          cur.dim = s.dim;
        }
        cur.spec = s;
        toVec(s.at[0], s.at[1], cur.pos);
        continue;
      }
      cur?.el?.remove();
      const l: Live = { spec: s, pos: toVec(s.at[0], s.at[1]), w: 0, h: 0, shown: false, op: '0', tf: '', flip: false, dy: 0, order: 0, pass: 0, dim: s.dim, ground: !!s.ground };
      this.live.set(s.id, l);
    }
    this.cells.clear();
    specs.forEach((s, i) => {
      const l = this.live.get(s.id)!;
      l.order = i;
      const cell = cellOf(s.at);
      const list = this.cells.get(cell);
      if (list) list.push(l);
      else this.cells.set(cell, [l]);
    });
  }

  /**
   * a name's element, as its spec stands now, hidden and in the page's layout. made as the name
   * first comes into view: made for every name on Earth as the world arrived, four in five were
   * never seen
   */
  private build(l: Live) {
    const s = l.spec;
    const el = document.createElement('div');
    el.className = `gl-label gl-${s.kind}${s.variant ? ` ${s.variant}` : ''}${s.muted ? ' gl-muted' : ''}${s.strong ? ' gl-named' : ''}${s.ground ? ' gl-ground' : ''}`;
    el.setAttribute('aria-hidden', 'true');
    if (s.glyph) el.appendChild(glyphElement(s.glyph));
    if (s.text) {
      const t = document.createElement('span');
      t.className = 'gl-t';
      t.textContent = s.text;
      el.appendChild(t);
      l.t = t;
    }
    el.style.opacity = '0';
    el.style.visibility = 'hidden';
    if (s.instant) el.style.transition = 'none';
    if (s.ink) el.style.setProperty('--color-ink', `var(${s.ink})`);
    setDim(el, s.dim);
    l.dim = s.dim;
    l.ground = !!s.ground;
    this.root.appendChild(el);
    l.el = el;
  }

  update(cam: GlobeCamera) {
    // nothing that places a name has changed since the last pass (the camera, the window, the
    // names, the chrome they keep clear of): they are where they belong. most frames after a step
    // are like that, a fill fading under a camera that has landed, and this pass was the costliest
    // script in them. a story's marks take a new opacity every frame and its filter ends without
    // a word to this layer, so a pass under either always runs, and so does the one after it
    const pm = cam.cam.projectionMatrix.elements;
    const vm = cam.cam.matrixWorldInverse.elements;
    const seen = this.seen;
    const resized = seen[32] !== cam.width || seen[33] !== cam.height;
    let same = !this.stale && !this.only && !this.alpha.size && this.avoid === this.seenAvoid && !resized;
    for (let i = 0; same && i < 16; i++) same = seen[i] === pm[i] && seen[16 + i] === vm[i];
    if (same) return;
    // names grow with a wide window (index.css, --gl-u), and the film's four lands change size when a phone turns
    if (resized) this.measure = [...this.live.values()].filter((l) => l.el);
    // a new layout: the key may stand somewhere else
    if (resized || this.avoid !== this.seenAvoid) this.keyStale = true;
    seen.set(pm);
    seen.set(vm, 16);
    seen[32] = cam.width;
    seen[33] = cam.height;
    this.seenAvoid = this.avoid;
    this.stale = !!this.only || this.alpha.size > 0;
    const camPos = cam.position;
    const focal = cam.focalPx();
    const W = cam.width;
    const H = cam.height;
    const cands: { l: Live; x: number; y: number; fade: number; px: number }[] = [];
    const only = this.only;
    const alphas = this.alpha.size ? this.alpha : null;
    const height = Math.max(1e-6, camPos.length() - 1);
    const pass = ++this.pass;
    // the cells any part of which is on this side of the horizon: the rest are not looked at
    const nadir = this.tmp2.copy(camPos).normalize();
    const reach = Math.cos(Math.min(Math.PI, Math.acos(Math.min(1, 1 / camPos.length())) + CELL_REACH));
    for (const [cell, list] of this.cells) {
      if (CENTERS[cell].dot(nadir) < reach) continue;
      for (const l of list) {
        l.pass = pass;
        const own = alphas?.get(l.spec.id) ?? 1;
        if ((only && !only(l.spec)) || own <= 0.004) {
          this.hide(l);
          continue;
        }
        const s = l.spec;
        // most names fail one of these on any view: past the horizon, or the view not close enough
        // for them. both are asked before the name is projected, which is the dearer question
        // (0 at the horizon, 1 straight below the camera, as project() has it)
        const facing = (l.pos.dot(camPos) - 1) / height;
        if (facing <= 0) {
          this.hide(l);
          continue;
        }
        // ease out toward the limb, where the planet foreshortens everything
        const fade = Math.min(1, Math.max(0, (facing - 0.04) / 0.16));
        // px a radian of the surface here, foreshortening aside
        let px = 0;
        if (!s.pinned) {
          const dist = this.tmp.copy(l.pos).sub(camPos).length();
          px = focal / Math.max(1e-6, dist);
          const zoom = px * (Math.PI / 180);
          if (fade <= 0.02 || (s.minZoom != null && zoom < s.minZoom) || (s.maxZoom != null && zoom > s.maxZoom)) {
            this.hide(l);
            continue;
          }
        }
        const p = cam.project(l.pos, this.scratch);
        if (!p.front || p.x < -60 || p.y < -30 || p.x > W + 60 || p.y > H + 30) {
          this.hide(l);
          continue;
        }
        cands.push({ l, x: p.x, y: p.y, fade: fade * own, px });
      }
    }
    // a name left showing in a cell the camera has since turned from was not looked at: it goes
    for (const l of this.showing) if (l.pass !== pass) this.hide(l);
    this.showing = [];
    // a name enters the page the first time it is in view. one on the far side or under
    // the veil was laid out all the same, and its letters fetched the web font's other subsets: a
    // name in Japan pulled 133 KB of extended Latin into a first visit that never showed it, and the
    // font's arrival counted the opening card as painted again (12-07)
    // in the order they were given: where two marks meet, the later lies over the earlier
    for (const { l } of cands.filter((c) => !c.l.el).sort((a, b) => a.l.order - b.l.order)) {
      this.build(l);
      this.measure.push(l);
    }
    // one layout read for everything new
    if (this.measure.length) {
      for (const l of this.measure) {
        l.w = l.el!.offsetWidth;
        l.h = l.el!.offsetHeight;
      }
      this.measure = [];
    }
    cands.sort((a, b) => (b.l.spec.pinned ? 1e6 : 0) + b.l.spec.priority - ((a.l.spec.pinned ? 1e6 : 0) + a.l.spec.priority) || a.l.order - b.l.order);
    // every pinned marker's point, and the spot its name would take, is held before any name is
    // placed: a name never lies on a mark placed after it (Taxila over the Hindu Kush), and a name
    // moved aside never takes a later mark's spot (Bactra's onto the one "Darius dies" needed). a
    // marker's own name may still start at its own point
    const marks = cands.filter((c) => c.l.spec.pinned && c.l.spec.kind === 'marker' && !c.l.spec.over);
    // an arrowhead is held as a point is: 'Rubicon' was printed through the head of the march past it
    const points = [...marks, ...cands.filter((c) => c.l.spec.kind === 'arrow')].map((c) => ({ r: [c.x - 7, c.y - 7, c.x + 7, c.y + 7] as [number, number, number, number], k: 'point', id: c.l.spec.id }));
    const claims = marks.map((c) => ({ r: [c.x - 5, c.y - c.l.h / 2, c.x + c.l.w, c.y + c.l.h / 2] as [number, number, number, number], k: 'claim', id: c.l.spec.id }));
    // a journey's name set at the middle point of its path printed over that point's mark and the
    // arrowhead ('Legio XIII crosses' on the Rubicon, 49 BCE): it stands beside its line instead,
    // clear of every mark, mark's name and arrowhead, or not at all. where it stands is then held
    // too: with Rome's point held, the Allia's name went up a line onto "Brennus to Rome" (390 BCE).
    // stories have no routes named this way, so their layouts are unchanged
    // gathered only when a journey has a name to place: built every frame for nothing, it was a
    // sixth of the pass's cost on an entry with no journey
    let held: Rect[] | null = null;
    const beside = new Map<Live, [number, number] | null>();
    const routes: { r: Rect; k: string; id: string }[] = [];
    for (const c of cands) {
      const s = c.l.spec;
      if (!s.pinned || s.kind !== 'movement' || !s.text) continue;
      let at: [number, number] | null = [c.x, c.y];
      if (s.along) {
        held ??= [...this.avoid, ...points.map((p) => p.r), ...claims.map((p) => p.r), ...routes.map((p) => p.r)];
        const line = s.along.map((a) => cam.project(toVec(a[0], a[1], this.tmp), { x: 0, y: 0, front: false, facing: 0 })).filter((p) => p.front);
        at = besideLine(line, c.l.w, c.l.h, held);
        beside.set(c.l, at);
      }
      if (!at) continue;
      const r: Rect = [at[0] - c.l.w / 2, at[1] - c.l.h / 2, at[0] + c.l.w / 2, at[1] + c.l.h / 2];
      held?.push(r);
      routes.push({ r, k: 'claim', id: s.id });
    }
    // the folded key, as the page lays it out (a story has the window to itself)
    const key = only ? null : this.keyRect();
    const placed: { r: [number, number, number, number]; k: string; id?: string }[] = [...this.avoid.map((r) => ({ r, k: 'avoid' })), ...(key ? [{ r: key, k: 'avoid' }] : []), ...points, ...claims, ...routes];
    const gaps: Rect[] = [];
    this.drawn = [];
    const pad = 3;
    const free = cam.free();
    const lo = free.x + pad;
    const hi = free.x + free.w - pad;
    let groups: Set<string> | null = null;
    const lensAt = this.lensCircle;
    // the roads on screen as stretches (x0, y0, x1, y1 each), made only if a region's name asks;
    // the entry's own among them, which is never cut
    let roadSegs: number[] | null = null;
    let ownSegs: number[] | null = null;
    for (const c of cands) {
      const { l } = c;
      const s = l.spec;
      if (s.group && groups?.has(s.group)) {
        this.hide(l);
        continue;
      }
      let x = c.x;
      let y = c.y;
      if (beside.has(l)) {
        const at = beside.get(l);
        if (!at) {
          this.hide(l);
          continue;
        }
        [x, y] = at;
      }
      let rect: [number, number, number, number];
      let flip = false;
      let dy = 0;
      // the lines under this name are cut (a region's name over a road it could not step off)
      let gap = false;
      // two territory names on one line need more than a word space between them, or they
      // read as a single name ('Kingdom of Mauretania Masaesyli' across Algeria in 216 BCE).
      // a city's dot already separates it, so cities keep the tight spacing (a wider gap there
      // hid Rome beside the Cannae marker)
      const wide = s.kind === 'polity' || s.kind === 'region' || s.kind === 'feature';
      // the reading covers the window past the free area. a point well under it is left there
      const whole = s.whole && x > lo - 60 && x < hi + 60;
      // names: 1 counts only what has a name (a point under a name still reads; a name over a
      // name does not), 2 not the interface either, nor the spot a later mark's name would like
      const hits = (q: [number, number, number, number], names = 0) =>
        (whole && (q[0] < lo || q[2] > hi)) ||
        placed.some(({ r, k, id }) => {
          if (id === s.id || (names && k === 'point') || (names > 1 && (k === 'avoid' || k === 'claim'))) return false;
          // a mark of the year on screen held under the glass is not drawn there: the glass's own
          // names may stand on its spot (Pompeii's ring in 80 CE, where the entry marks Pompeii in 79)
          if (s.lens && lensAt && (k === 'point' || k === 'claim') && rectHitsCircle(r, lensAt, 4)) return false;
          // the film's four short names stand closer than a map's long ones on a narrow phone
          const gx = wide && (k === 'polity' || k === 'region' || k === 'feature') ? (s.instant ? 6 : 12) : pad;
          return q[0] - gx < r[2] && q[2] + gx > r[0] && q[1] - pad < r[3] && q[3] + pad > r[1];
        });
      if (s.kind === 'place' || s.kind === 'marker') {
        // the point sits on the location, the name to its right
        rect = [x - 5, y - l.h / 2, x + l.w, y + l.h / 2];
        // two events marked in one place (the sack of Rome and the Allia, 390 BCE) printed one
        // name over the other: the second puts its name on the other side of its point, or a
        // line above or below, while its mark stays on the place
        if ((s.pinned || s.nudge) && !s.over && hits(rect)) {
          const line = l.h + 1;
          // (and a longer step, for a mark a pixel or two from the other's: from as far out as the
          // whole planet the Hyphasis stood on the Hydaspes, and a line either way still touched it)
          const far = l.h + 6;
          const ways: [boolean, number][] = [[false, 0], [true, 0], [false, -line], [false, line], [true, -line], [true, line], [false, -far], [false, far], [true, -far], [true, far]];
          // first a place that covers nothing, then one that covers no other name, and with the
          // interface all round it (a phone on its side) at least not on the first one's name
          search: for (const names of [0, 1, 2]) {
            for (const [f, d] of ways) {
              const q: [number, number, number, number] = f ? [x - l.w, y - l.h / 2 + d, x + 5, y + l.h / 2 + d] : [x - 5, y - l.h / 2 + d, x + l.w, y + l.h / 2 + d];
              if (!hits(q, names)) {
                rect = q;
                flip = f;
                dy = d;
                break search;
              }
            }
          }
        }
      } else if (s.kind === 'arrow') {
        rect = [x - 6, y - 6, x + 6, y + 6];
      } else {
        // from far out a land smaller on screen than its name goes unnamed (powers, places and the
        // entry's own marks are not lands, and stay; nor do the reading's own lands and the one it
        // points at, which only another name can take the room of)
        if (s.land != null && !s.pinned && !s.lens && !s.strong && !s.keep && height > FAR_NAMES && !landHolds(s.land, c.px, l.w)) {
          this.hide(l);
          continue;
        }
        if (s.off) {
          x += s.off[0] * (l.w / 2 + 4);
          y -= -s.off[1] * (l.h / 2 + 3);
        }
        rect = [x - l.w / 2, y - l.h / 2, x + l.w / 2, y + l.h / 2];
        if (whole) {
          const dx = Math.max(lo - rect[0], Math.min(0, hi - rect[2]));
          x += dx;
          rect[0] += dx;
          rect[2] += dx;
        }
        // a region's name keeps clear of the roads drawn through its land where it can: a line or
        // two up or down, or a step to one side, still on its land and over nothing else. where it
        // cannot, it keeps clear of the entry's own road at least, and the lines still under it are
        // cut there (gaps), so the name reads over them
        if (s.kind === 'region' && s.land != null && !s.pinned && !s.lens && (this.roadPts.length || this.ownPts.length)) {
          const line = l.h + 2;
          const side = l.w / 3 + 4;
          // only the stretches any step below could reach: with every road on Earth asked for every
          // step of every name, a turn of the globe in 117 CE made 76,000 of these tests a frame
          const about: Rect = [rect[0] - 2 * side, rect[1] - 2 * line, rect[2] + 2 * side, rect[3] + 2 * line];
          const segs = nearStretches((roadSegs ??= this.projectRoads(cam, this.roadPts)), about);
          const own = nearStretches((ownSegs ??= this.projectRoads(cam, this.ownPts)), about);
          const crossed = (q: Rect, set: number[]) => {
            for (let i = 0; i < set.length; i += 4) if (crosses(q, set[i], set[i + 1], set[i + 2], set[i + 3])) return true;
            return false;
          };
          if (crossed(rect, segs) || crossed(rect, own)) {
            const steps: [number, number][] = [
              [0, -line],
              [0, line],
              [-side, 0],
              [side, 0],
              [0, -2 * line],
              [0, 2 * line],
              [-2 * side, 0],
              [2 * side, 0],
              [-side, -line],
              [side, -line],
              [-side, line],
              [side, line],
            ];
            const land = s.land;
            const room = ([dx, dy]: [number, number]) => landRoom(land, c.px, dy, l.h) && sideRoom(land, c.px, dx, l.w);
            // first a step clear of every line, then one clear of the entry's own
            search: for (const all of [true, false]) {
              for (const [dx, dy] of steps) {
                if (!room([dx, dy])) continue;
                const q: Rect = [rect[0] + dx, rect[1] + dy, rect[2] + dx, rect[3] + dy];
                if ((all && crossed(q, segs)) || crossed(q, own) || hits(q)) continue;
                rect = q;
                x += dx;
                y += dy;
                break search;
              }
              if (!crossed(rect, own)) break;
            }
            gap = crossed(rect, segs);
          }
        }
        // Rome's name beside an entry's own mark (Cannae's, a few pixels east of Latium from far
        // out): a line above it, or below, where it would otherwise not be on the globe at all
        if (s.nudge && hits(rect)) {
          for (const d of [-(l.h + 2), l.h + 2]) {
            // a region's name steps aside only where its land has room for the step: pushed a line
            // off a small land it stood on another's (Armenia's on the Euphrates bend). it goes instead
            if (s.land != null && !s.pinned && !landRoom(s.land, c.px, d, l.h)) continue;
            const q: [number, number, number, number] = [rect[0], rect[1] + d, rect[2], rect[3] + d];
            if (!hits(q)) {
              rect = q;
              y += d;
              break;
            }
          }
        }
      }
      // the lens shows another year: the year on screen's names stay out of it, and its own stay in
      const lc = this.lensCircle;
      if (lc ? (s.lens ? !rectInCircle(rect, lc, 10) : rectHitsCircle(rect, lc, 4)) : s.lens) {
        this.hide(l);
        continue;
      }
      const hit = hits(rect);
      // a name the window edge would cut in half reads worse than no name at all
      const cut = rect[0] < pad || rect[1] < pad || rect[2] > cam.width - pad || rect[3] > cam.height - pad;
      if ((hit || cut) && !s.pinned) {
        this.hide(l);
        continue;
      }
      if (!s.over) {
        placed.push({ r: rect, k: s.kind });
        this.drawn.push({ id: s.id, press: !!s.press, rect });
      }
      if (gap && gaps.length < GAPS) gaps.push([rect[0] - 2, rect[1] - 1, rect[2] + 2, rect[3] + 1]);
      if (s.group) (groups ??= new Set()).add(s.group);
      const el = l.el!;
      let tf: string;
      if (s.kind === 'arrow' && s.angleFrom) {
        const from = cam.project(toVec(s.angleFrom[0], s.angleFrom[1], this.tmp), { x: 0, y: 0, front: false, facing: 0 });
        const ang = Math.atan2(y - from.y, x - from.x);
        tf = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${ang.toFixed(3)}rad)`;
      } else if (s.kind === 'place' || s.kind === 'marker') {
        tf = `translate3d(${(flip ? x + 4 - l.w : x - 4).toFixed(1)}px, ${(y - l.h / 2).toFixed(1)}px, 0)`;
        if (flip !== l.flip) {
          el.classList.toggle('gl-flip', flip);
          l.flip = flip;
        }
        if (dy !== l.dy && l.t) {
          l.t.style.transform = dy ? `translateY(${dy}px)` : '';
          l.dy = dy;
        }
      } else {
        x -= l.w / 2;
        y -= l.h / 2;
        tf = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
      if (tf !== l.tf) {
        el.style.transform = tf;
        l.tf = tf;
      }
      // an entry's own name is never hidden: with nowhere to go but the year or a button, it steps back
      const meets = (q: Rect, air = 0) => rect[0] + air < q[2] && rect[2] - air > q[0] && rect[1] < q[3] && rect[3] > q[1];
      const under = !!s.pinned && !s.lens && this.avoid.some((r, i) => meets(r, UNDER_BY) && (i !== this.yearAt || this.yearWords().some((q) => meets(q))));
      const op = (under ? c.fade * UNDER_DIM : c.fade).toFixed(2);
      if (op !== l.op) {
        if (l.op === '0') {
          if (l.dim !== s.dim) {
            setDim(el, s.dim);
            l.dim = s.dim;
          }
          if (l.ground !== !!s.ground) {
            el.classList.toggle('gl-ground', !!s.ground);
            l.ground = !!s.ground;
          }
          el.style.visibility = '';
        }
        el.style.opacity = op;
        l.op = op;
      }
      l.shown = true;
      this.showing.push(l);
    }
    const was = this.gaps;
    this.gapsMoved = gaps.length !== was.length || gaps.some((g, i) => g[0] !== was[i][0] || g[1] !== was[i][1] || g[2] !== was[i][2] || g[3] !== was[i][3]);
    this.gaps = gaps;
  }

  /** the big year and the lines under it as the page draws them, a box a line: read at most four times a second (the year counts as the camera flies), and only while a name of the entry's stands in their room */
  private yearWords(): Rect[] {
    const now = performance.now();
    if (now - this.yearReadAt < 250) return this.yearLines;
    this.yearReadAt = now;
    const el = this.root.ownerDocument.querySelector('.stage-caption');
    const o = this.root.getBoundingClientRect();
    return (this.yearLines = el ? wordRects(el).map((b): Rect => [b.left - o.left, b.top - o.top, b.right - o.left, b.bottom - o.top]) : []);
  }

  /**
   * the folded key's box, css px in this layer's frame. read from the page only when the layout
   * changed (a resize, the chrome moved, the glass opened or closed) or the button left the page;
   * while there is none (the key is open) it is looked for again at most twice a second
   */
  private keyRect(): Rect | null {
    const now = performance.now();
    if (this.keyEl && !this.keyEl.isConnected) {
      this.keyEl = null;
      this.keyStale = true;
    }
    if (!this.keyEl && now - this.keyAt > 500) this.keyStale = true;
    if (!this.keyStale) return this.keyBox;
    this.keyStale = false;
    this.keyAt = now;
    this.keyBox = null;
    const el = this.root.ownerDocument.querySelector('button[aria-label="Open the key to the globe"]');
    this.keyEl = el;
    if (!el) return null;
    // hidden (a phone's glass is open): its room is the map's
    const seen = (el as HTMLElement & { checkVisibility?: (o: object) => boolean }).checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;
    const b = el.getBoundingClientRect();
    if (!seen || b.width <= 0 || b.height <= 0) return null;
    const o = this.root.getBoundingClientRect();
    this.keyBox = [b.left - o.left, b.top - o.top, b.right - o.left, b.bottom - o.top];
    return this.keyBox;
  }

  /**
   * the roads on this side of the planet and near the window, projected, as flat stretches; a line
   * breaks at the horizon. near is further out than a name cut by the window's edge can step (OUT)
   */
  private projectRoads(cam: GlobeCamera, lines: readonly Vector3[][]): number[] {
    const out: number[] = [];
    const eye = cam.position;
    const p = { x: 0, y: 0, front: false, facing: 0 };
    for (const line of lines) {
      let had = false;
      let ax = 0;
      let ay = 0;
      for (const v of line) {
        const q = v.dot(eye) > 1 ? cam.project(v, p) : null;
        if (!q || !q.front) {
          had = false;
          continue;
        }
        if (had && Math.max(ax, q.x) > -OUT && Math.min(ax, q.x) < cam.width + OUT && Math.max(ay, q.y) > -OUT && Math.min(ay, q.y) < cam.height + OUT) out.push(ax, ay, q.x, q.y);
        ax = q.x;
        ay = q.y;
        had = true;
      }
    }
    return out;
  }

  /** the topmost name a press opens under a screen point, if any */
  pressed(x: number, y: number): string | null {
    for (let i = this.drawn.length - 1; i >= 0; i--) {
      const d = this.drawn[i];
      if (!d.press) continue;
      const [a, b, c, e] = d.rect;
      if (x >= a - 4 && x <= c + 4 && y >= b - 4 && y <= e + 4) return d.id;
    }
    return null;
  }

  // the state is kept here rather than read back from the element: reading style for every
  // hidden name, every frame, was a fifth of the label pass. hidden as well as clear (once it has
  // faded, index.css): a name that had ever been placed kept its compositor layer for the rest of
  // the visit, 250 of them after thirty events to show fifty names
  private hide(l: Live) {
    if (l.el && l.op !== '0') {
      l.el.style.opacity = '0';
      l.el.style.visibility = 'hidden';
      l.op = '0';
    }
    l.shown = false;
  }

  dispose() {
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    fonts?.removeEventListener?.('loadingdone', this.remeasure);
    for (const l of this.live.values()) l.el?.remove();
    this.live.clear();
  }
}

/** some of the rectangle lies within the circle, widened by pad */
function rectHitsCircle(r: [number, number, number, number], c: [number, number, number], pad: number): boolean {
  const dx = c[0] - Math.max(r[0], Math.min(c[0], r[2]));
  const dy = c[1] - Math.max(r[1], Math.min(c[1], r[3]));
  return dx * dx + dy * dy < (c[2] + pad) * (c[2] + pad);
}

/** all of the rectangle lies within the circle, pad inside its rim */
function rectInCircle(r: [number, number, number, number], c: [number, number, number], pad: number): boolean {
  const R = Math.max(0, c[2] - pad);
  for (const x of [r[0], r[2]]) for (const y of [r[1], r[3]]) if ((x - c[0]) ** 2 + (y - c[1]) ** 2 > R * R) return false;
  return true;
}
