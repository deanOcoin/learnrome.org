// a ruler's story on the app's own globe: what it adds (routes and their heads, marks, lit lands)
// and how one frame of it becomes the picture. the engine asks the story for a frame from inside
// its own loop (engine.ts, the driver hook) and hands it here: nothing in a story runs on a clock
// of its own, so the same frame always draws the same picture.
//
// the pure parts (great circles, the year rule, which parts of a frame changed, the hand-back)
// are exported for the tests; StoryLayer needs three.js and the DOM's colours

import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, NormalBlending, Points, Scene, ShaderMaterial, Sphere, Vector3, type IUniform } from 'three';
import { FILL_FRAG, FILL_VERT, HEAD_FRAG, HEAD_VERT, RING_FRAG, RING_VERT } from './shaders';
import { LineSet } from './lines';
import { fillGeometry } from './mesh';
import { cssLinear } from './palette';
import { angleBetween, densify, slerp, toLonLat, toVec, type LonLat } from './geo';
import { isGlyph, type LabelLayer, type LabelSpec } from './labels';
import { flightAt, planFlight, type Flight, type Insets, type ViewState } from './camera';
import type { ActivePhase, World } from './world';
import type { GlobeFrame, StoryLit, StoryMark, StoryRoute, StoryView, LonLat as StoryLonLat } from './storyTypes';
import type { ControlStatus, RegionId } from '../types';

const D2R = Math.PI / 180;

/* ------------------------------------------------------------------ pure */

/**
 * how much further back a story's shots stand on this screen. a shot is composed for 16:9 with
 * what matters in the middle 60% of its width (the stage's keep box); a screen narrower than that
 * box (a phone held upright) moves the camera back until the box fits its width, and the sky and
 * the planet fill the rest
 */
export function keepScale(w: number, h: number): number {
  if (!(w > 0) || !(h > 0)) return 1;
  return Math.max(1, (0.6 * 16) / 9 / (w / h));
}

/** a story's view as the camera's: degrees to radians, the point as a unit vector, d times the screen's keep scale */
export function toView(v: StoryView, out?: ViewState, scale = 1): ViewState {
  const o = out ?? { target: new Vector3(), distance: 1, heading: 0, tilt: 0 };
  toVec(v.at[0], v.at[1], o.target);
  o.distance = v.d * scale;
  o.heading = (v.heading ?? 0) * D2R;
  o.tilt = (v.tilt ?? 0) * D2R;
  return o;
}

/** a longitude moved by whole turns to lie within 180 degrees of the one before it */
function unwrap(lon: number, prev: number): number {
  let l = lon;
  while (l - prev > 180) l -= 360;
  while (l - prev < -180) l += 360;
  return l;
}

/**
 * waypoints joined along great circles, as an army or a ship takes them, no step longer than
 * stepDeg of arc. longitudes run on past 180 rather than wrap, so the straight lon/lat densify
 * the line builder does between neighbours never cuts across the planet
 */
export function greatCircle(path: readonly StoryLonLat[], stepDeg = 0.4): LonLat[] {
  if (!path.length) return [];
  const out: LonLat[] = [[path[0][0], path[0][1]]];
  const a = new Vector3();
  const b = new Vector3();
  const p = new Vector3();
  for (let i = 1; i < path.length; i++) {
    toVec(path[i - 1][0], path[i - 1][1], a);
    toVec(path[i][0], path[i][1], b);
    const n = Math.max(1, Math.ceil(angleBetween(a, b) / D2R / stepDeg));
    for (let k = 1; k <= n; k++) {
      slerp(a, b, k / n, p).normalize();
      const [lon, lat] = toLonLat(p);
      out.push([unwrap(lon, out[out.length - 1][0]), lat]);
    }
  }
  return out;
}

/**
 * how far along a route each waypoint falls, 0 to 1 of its length: the progress at which the
 * line reaches a battle or a winter camp (what a story keys its route to)
 */
export function routeStops(path: readonly StoryLonLat[]): number[] {
  const a = new Vector3();
  const b = new Vector3();
  const acc = [0];
  for (let i = 1; i < path.length; i++) {
    toVec(path[i - 1][0], path[i - 1][1], a);
    toVec(path[i][0], path[i][1], b);
    acc.push(acc[i - 1] + angleBetween(a, b));
  }
  const total = acc[acc.length - 1];
  return acc.map((x) => (total > 0 ? x / total : 0));
}

/** the points of a drawn line and the arc length run up to each, as the line shader measures it */
export interface Along {
  pts: Vector3[];
  /** radians of arc from the start to each point */
  cum: number[];
  total: number;
}

export function alongOf(line: LonLat[]): Along {
  const pts = line.map(([lo, la]) => toVec(lo, la));
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i - 1].angleTo(pts[i]));
  return { pts, cum, total: cum[cum.length - 1] ?? 0 };
}

/** the point a fraction f of the way along, by arc length: where the line's head is */
export function pointAlong(a: Along, f: number, out = new Vector3()): Vector3 {
  if (!a.pts.length) return out.set(0, 0, 1);
  const s = Math.min(1, Math.max(0, f)) * a.total;
  let lo = 0;
  let hi = a.cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (a.cum[mid] <= s) lo = mid;
    else hi = mid;
  }
  const seg = a.cum[hi] - a.cum[lo];
  const t = seg > 0 ? (s - a.cum[lo]) / seg : 0;
  return slerp(a.pts[lo], a.pts[hi] ?? a.pts[lo], Math.min(1, Math.max(0, t)), out).normalize();
}

/**
 * the world layer's year for a frame's: a whole year, and never 0. there was no year 0 (the
 * layer's phases end at -1 and start at 1, and in "year 0" whole polities vanish), so a 0 keeps
 * the year already shown, or steps to the side of zero it was asked from
 */
export function safeYear(y: number, shown: number | null): number {
  const keep = shown != null && shown !== 0 ? shown : null;
  if (!Number.isFinite(y)) return keep ?? -1;
  const r = Math.round(y);
  if (r !== 0) return r;
  return keep ?? (y < 0 ? -1 : 1);
}

/** a GlobeInk name or a css variable, as the css variable the globe reads colour from */
export function inkVar(ink: string): string {
  if (ink.startsWith('--')) return ink;
  switch (ink) {
    case 'rome':
      return '--color-status-core';
    case 'rival':
      return '--color-rival-parthia';
    case 'ink':
      return '--color-ink';
    case 'sea':
      return '--color-patina';
    default:
      return '--color-accent';
  }
}

/**
 * a colour (linear rgb) lifted toward white until it is at least this bright. lines drawn over the
 * planet in a story's ink must read over dark sea and over territory of their own hue; the cool
 * inks a rival takes (a slate blue, a sea teal) vanish there at their own darkness
 */
export function lift(c: readonly [number, number, number], minLum: number): [number, number, number] {
  const lum = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  if (lum >= minLum) return [c[0], c[1], c[2]];
  // luminance is linear in the mix toward white: solve for the share that reaches minLum
  const k = (minLum - lum) / Math.max(1e-6, 1 - lum);
  return [c[0] + (1 - c[0]) * k, c[1] + (1 - c[1]) * k, c[2] + (1 - c[2]) * k];
}

const viewKey = (v: StoryView) => `${v.at[0]},${v.at[1]},${v.d},${v.heading ?? 0},${v.tilt ?? 0}`;

function sameNumbers(a: Readonly<Record<string, number>>, b: Readonly<Record<string, number>> | null): boolean {
  if (!b) return false;
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  for (const k of ka) {
    const y = b[k];
    if (y === undefined || Math.abs(a[k] - y) > 1e-5) return false;
  }
  return true;
}

function sameLit(a: GlobeFrame['lit'], b: GlobeFrame['lit'] | null): boolean {
  if (!b) return false;
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  for (const k of ka) {
    const x = a[k];
    const y = b[k];
    if (!y || Math.abs(x.o - y.o) > 1e-5 || Math.abs(x.pulse - y.pulse) > 1e-5) return false;
  }
  return true;
}

/** what a frame changes against the one before it */
export interface FrameDiff {
  /** the camera's new view, or null when it stays */
  view: ViewState | null;
  /** the world layer's new year, or null */
  year: number | null;
  /** the corpus event whose Roman lands to show now, or null for no change */
  roman: string | null;
  /** routes, marks, lit lands or names changed */
  layers: boolean;
}

/**
 * the last frame applied, so the next one changes only what moved: the same frame twice is no
 * work and no new picture (a paused story costs nothing but the question). flights are planned
 * once per pair of views and evaluated at the story's u
 */
export class FrameState {
  private view = '';
  private flightKey = '';
  private flight: Flight | null = null;
  private year: number | null = null;
  private roman: string | null = null;
  private routes: GlobeFrame['routes'] | null = null;
  private marks: GlobeFrame['marks'] | null = null;
  private lit: GlobeFrame['lit'] | null = null;
  private names: GlobeFrame['names'] | null = null;
  private routesO = -1;

  /** forget everything: the next frame is applied whole */
  reset() {
    this.routesO = -1;
    this.view = '';
    this.flightKey = '';
    this.flight = null;
    this.year = null;
    this.roman = null;
    this.routes = this.marks = this.lit = null;
    this.names = null;
  }

  /** the year now shown, as the year rule reads it */
  get shownYear() {
    return this.year;
  }

  /** scale: keepScale for the screen; a new one (the phone turned) applies the view again */
  step(f: GlobeFrame, out: ViewState, scale = 1): FrameDiff {
    const d: FrameDiff = { view: null, year: null, roman: null, layers: false };
    const v = f.view;
    if ('from' in v) {
      const key = `${viewKey(v.from)}>${viewKey(v.to)}*${scale}`;
      const k = `${key}@${v.u}`;
      if (k !== this.view) {
        this.view = k;
        if (key !== this.flightKey || !this.flight) {
          this.flightKey = key;
          // planned at time 0 with motion on: only its path is used, never its clock
          this.flight = planFlight(toView(v.from, undefined, scale), toView(v.to, undefined, scale), 0, false);
        }
        flightAt(this.flight, v.u, out);
        d.view = out;
      }
    } else {
      const k = `${viewKey(v)}*${scale}`;
      if (k !== this.view) {
        this.view = k;
        d.view = toView(v, out, scale);
      }
    }
    const y = safeYear(f.year, this.year);
    if (y !== this.year) {
      this.year = y;
      d.year = y;
    }
    if (f.roman != null && f.roman !== this.roman) {
      this.roman = f.roman;
      d.roman = f.roman;
    }
    if (!sameNumbers(f.routes, this.routes)) {
      this.routes = { ...f.routes };
      d.layers = true;
    }
    const ro = f.routesO ?? 1;
    if (Math.abs(ro - this.routesO) > 1e-5) {
      this.routesO = ro;
      d.layers = true;
    }
    if (!sameNumbers(f.marks, this.marks)) {
      this.marks = { ...f.marks };
      d.layers = true;
    }
    if (!sameLit(f.lit, this.lit)) {
      this.lit = Object.fromEntries(Object.entries(f.lit).map(([k, x]) => [k, { o: x.o, pulse: x.pulse }]));
      d.layers = true;
    }
    if (f.names !== this.names) {
      this.names = f.names;
      d.layers = true;
    }
    return d;
  }
}

/**
 * the order a beat's marks are named in, first to last: east to west, the order they were given
 * where two share a meridian. a mark's name runs right of its point, and the label layer moves a
 * name off whatever was placed before it, so naming the eastern ones first keeps every name clear
 * of the points east of it as well as of their names (Alexandria's name lay over Pelusium's
 * point). the layer moves only names, never points: a point named first is never covered
 */
export function markOrder(marks: readonly { readonly at: StoryLonLat }[]): number[] {
  return marks.map((_, i) => i).sort((a, b) => marks[b].at[0] - marks[a].at[0] || a - b);
}

/* ------------------------------------------------------------------ handing the globe back */

type Rect = { x: number; y: number; w: number; h: number };

/** the engine's setters the hand-back uses (GlobeEngine has them all) */
export interface HandBackTarget<G> {
  setInsets(i: Insets, instant?: boolean): void;
  setAvoid(rects: Rect[]): void;
  setVeil(on: boolean): void;
  setYear(year: number, instant?: boolean): void;
  setRoman(control: Record<RegionId, ControlStatus>, changed: RegionId[], instant: boolean): void;
  setEvent(g: G, drawn?: boolean): void;
  setSelection(sel: { kind: 'region' | 'polity'; id: string } | null): void;
  flyTo(to: ViewState): void;
  setView(to: ViewState): void;
}

/** the app's own picture, as Globe.tsx's props hold it when the story ends */
export interface AppPicture<G> {
  insets: Insets;
  avoid: Rect[];
  veil: boolean;
  year: number;
  control: Record<RegionId, ControlStatus>;
  graphics: G;
  selection: { kind: 'region' | 'polity'; id: string } | null;
}

/**
 * give the globe back as the app has it now: its year (no fade), Rome's lands (no flash), its
 * event's lines already drawn, the selection, the veil, the chrome's insets and the names' room,
 * then the camera: back to where it was (a flight if someone was watching, a cut if the globe was
 * covered), or to the app's new event if the story opened one (`reframe`)
 */
export function handBack<G>(t: HandBackTarget<G>, app: AppPicture<G>, back: { view: ViewState | null; watched: boolean; reframe: (() => void) | null }) {
  // the insets first, so a framing measures the free area the app will have. a flight back to a
  // view needs no measuring, and the planet glides to its place beside the chrome as it flies
  t.setInsets(app.insets, !back.watched || !!back.reframe);
  t.setAvoid(app.avoid);
  t.setVeil(app.veil);
  t.setYear(app.year, true);
  t.setRoman(app.control, [], true);
  t.setEvent(app.graphics, true);
  t.setSelection(app.selection);
  if (back.reframe) back.reframe();
  else if (back.view) {
    if (back.watched) t.flyTo(back.view);
    else t.setView(back.view);
  }
}

/* ------------------------------------------------------------------ drawing it */

/** what the story's layers need from the engine */
export interface StoryEnv {
  shared: Record<string, IUniform>;
  world(): World | null;
  /** the territory target's scene, once the regions have landed */
  territory(): Scene | null;
  /** a corpus region's polygons and outline */
  region(id: string): { polys: LonLat[][][]; outline: LonLat[][] } | null;
}

interface RouteGfx {
  spec: StoryRoute;
  along: Along;
  /** where an arrowhead goes once the route has arrived, and a point a little before it for its bearing */
  end: LonLat;
  before: LonLat;
  ink: string;
  line: LineSet;
  glow: LineSet;
  /** a dark edge under the line, so it reads over bright desert and over the borders it crosses */
  casing: LineSet;
  head: Points;
  headMat: ShaderMaterial;
}

interface LitGfx {
  spec: StoryLit;
  order: number;
  mat: ShaderMaterial;
  mesh: Mesh | null;
  /** the polity phase or region the mesh shows now */
  key: string;
  edge: LineSet;
  halo: LineSet;
}

interface LitShape {
  geom: BufferGeometry | null;
  outline: LonLat[][];
}

const ROUTE_ORDER = 20;
// the newest stretch of a route runs hot behind its head, as if still being drawn (css px)
const TAIL_PX = 70;
const LIT_ORDER = 10;
// the least a story's lines may be bright (linear luminance): the accent's gold is about 0.41
const LINE_LUM = 0.3;
// a lit land: a wash in the territory, under the borders, and its edge drawn crisp on top. the
// wash is strong enough to carry its own hue over the polity's usual colour beneath it
const LIT_WASH = 0.62;

export class StoryLayer {
  /** drawn onto the finished frame after the app's lines: lit edges, routes, their heads */
  readonly screen = new Scene();
  private routes = new Map<string, RouteGfx>();
  private marks: StoryMark[] = [];
  /** one point a mark: the ring that lands it */
  private rings: { points: Points; mat: ShaderMaterial; k: Float32Array } | null = null;
  private lit = new Map<string, LitGfx>();
  // lit shapes by polity phase or region; a phase's shape never changes, so it can't go stale
  private shapes = new Map<string, LitShape>();
  private names: GlobeFrame['names'] = 'all';
  private tmp = new Vector3();
  active = false;

  constructor(private env: StoryEnv) {}

  /** the story's cast: replaces whatever was there */
  begin(cast: { readonly routes: readonly StoryRoute[]; readonly marks: readonly StoryMark[]; readonly lit: readonly StoryLit[] }, labels: LabelLayer) {
    // a new beat's cast: the shapes already built stay, the years it warmed are still warm
    this.clear(labels, false);
    this.active = true;
    const sh = this.env.shared;
    cast.routes.forEach((r, i) => {
      const line = greatCircle(r.path);
      // the line builder densifies again in lon/lat, which leaves points this close alone, so
      // the head found by arc length here sits exactly where the shader stops drawing
      const dense = densify(line, 0.4);
      const ink = inkVar(r.ink);
      const w = r.width ?? 3;
      const order = ROUTE_ORDER + i * 4;
      const glow = new LineSet(this.screen, sh, { colour: ink, width: w * 4, opacity: 1, lit: false }, order);
      const casing = new LineSet(this.screen, sh, { colour: '--color-space', width: w + 2.6, opacity: 1, lit: false, dash: r.dashed ? [w * 2.2, w * 1.8] : undefined }, order + 1);
      const main = new LineSet(this.screen, sh, { colour: ink, width: w, opacity: 1, lit: false, dash: r.dashed ? [w * 2.2, w * 1.8] : undefined }, order + 2);
      for (const l of [glow, casing, main]) {
        l.set([dense], 1);
        l.hold(0, 0);
      }
      main.mat.uniforms.uColor.value = lift(cssLinear(ink), LINE_LUM);
      const headMat = new ShaderMaterial({
        vertexShader: HEAD_VERT,
        fragmentShader: HEAD_FRAG,
        uniforms: {
          uAt: { value: new Vector3(0, 0, 1) },
          uCamPos: sh.uCamPos,
          uDpr: sh.uDpr,
          uSize: { value: Math.max(24, w * 8) },
          uColor: { value: lift(cssLinear(ink), LINE_LUM) },
          uOpacity: { value: 0 },
        },
        transparent: true,
        blending: NormalBlending,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
      });
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(new Float32Array(3), 3));
      g.boundingSphere = new Sphere(new Vector3(), 1.01);
      const head = new Points(g, headMat);
      head.frustumCulled = false;
      head.renderOrder = order + 3;
      head.visible = false;
      this.screen.add(head);
      // the arrowhead's bearing from about a degree back along the line, steadier than the last step
      const before = dense[Math.max(0, dense.length - 4)] ?? dense[0];
      this.routes.set(r.id, { spec: r, along: alongOf(dense), end: dense[dense.length - 1], before, ink, line: main, glow, casing, head, headMat });
    });
    this.marks = [...cast.marks];
    if (this.marks.length) {
      const pos = new Float32Array(this.marks.length * 3);
      const v = new Vector3();
      this.marks.forEach((m, i) => {
        toVec(m.at[0], m.at[1], v);
        pos.set([v.x, v.y, v.z], i * 3);
      });
      const k = new Float32Array(this.marks.length);
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(pos, 3));
      g.setAttribute('aK', new BufferAttribute(k, 1));
      g.boundingSphere = new Sphere(new Vector3(), 1.01);
      const mat = new ShaderMaterial({
        vertexShader: RING_VERT,
        fragmentShader: RING_FRAG,
        uniforms: { uCamPos: sh.uCamPos, uDpr: sh.uDpr, uSize: { value: 92 }, uColor: { value: cssLinear('--color-ink') } },
        transparent: true,
        blending: NormalBlending,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
      });
      const points = new Points(g, mat);
      points.frustumCulled = false;
      points.renderOrder = ROUTE_ORDER + cast.routes.length * 4 + 1;
      this.screen.add(points);
      this.rings = { points, mat, k };
    }
    cast.lit.forEach((l, i) => {
      const ink = inkVar(l.ink);
      const mat = new ShaderMaterial({
        vertexShader: FILL_VERT,
        fragmentShader: FILL_FRAG,
        uniforms: {
          uCamPos: sh.uCamPos,
          uDpr: sh.uDpr,
          uColor: { value: cssLinear(ink) },
          uStrength: { value: 0 },
          uPattern: { value: 0 },
          uPulse: { value: 0 },
        },
        transparent: true,
        blending: NormalBlending,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
        side: DoubleSide,
      });
      const halo = new LineSet(this.screen, sh, { colour: ink, width: 7, opacity: 1, lit: false }, LIT_ORDER + i * 2);
      const edge = new LineSet(this.screen, sh, { colour: ink, width: 1.5, opacity: 1, lit: false }, LIT_ORDER + i * 2 + 1);
      edge.mat.uniforms.uColor.value = lift(cssLinear(ink), LINE_LUM);
      this.lit.set(l.id, { spec: l, order: i, mat, mesh: null, key: '', edge, halo });
    });
  }

  /** the marks as names on the globe, pinned above everything the app names, and the arrowheads of routes that have arrived */
  labelSpecs(): LabelSpec[] {
    if (!this.active) return [];
    const arrows: LabelSpec[] = [];
    for (const [id, r] of this.routes) {
      if (r.along.pts.length < 2) continue;
      arrows.push({ id: `s>${id}`, at: r.end, text: '', kind: 'arrow', priority: 2900, pinned: true, instant: true, glyph: 'arrow', angleFrom: r.before, ink: r.ink });
    }
    const rank = new Map(markOrder(this.marks).map((i, r) => [i, r]));
    const marks = this.marks.map((m, i): LabelSpec => {
      // a land's name: no mark, centred on its point, in a power's own type. it steps a line up or
      // down for a neighbor's (on a phone two lands' names are wider than the lands), and is not
      // pinned: where it still has no room it is left out, since one name over another reads as neither
      if (m.glyph === 'land') {
        return { id: `s:${m.id}`, at: [m.at[0], m.at[1]] as LonLat, text: m.text ?? '', kind: 'polity', priority: 3000 + (this.marks.length - (rank.get(i) ?? i)), nudge: true, instant: true, variant: 'gl-story gl-rank-1', ink: m.ink };
      }
      const glyph = m.glyph && isGlyph(m.glyph) ? m.glyph : 'dot';
      return {
        id: `s:${m.id}`,
        at: [m.at[0], m.at[1]] as LonLat,
        text: m.text ?? '',
        kind: 'marker',
        priority: 3000 + (this.marks.length - (rank.get(i) ?? i)),
        pinned: true,
        instant: true,
        glyph,
        variant: `gl-story gl-${glyph}`,
      };
    });
    return marks.concat(arrows);
  }

  /** a frame's routes, marks, lit lands and names; the engine has already set the year */
  apply(f: GlobeFrame, year: number, labels: LabelLayer) {
    // a beat on its way out fades its lines with its marks (crossBeats)
    const ro = Math.min(1, Math.max(0, f.routesO ?? 1));
    for (const [id, r] of this.routes) {
      const p = f.routes[id];
      if (p === undefined || p <= 0 || ro <= 0.002) {
        labels.alpha.set(`s>${id}`, 0);
        r.line.hold(0, 0);
        r.glow.hold(0, 0);
        r.casing.hold(0, 0);
        r.head.visible = false;
        continue;
      }
      const prog = Math.min(1, p);
      // the arrowhead takes over from the head as the route arrives
      labels.alpha.set(`s>${id}`, ro * Math.min(1, Math.max(0, (prog - 0.996) / 0.004)));
      r.line.hold(ro, prog);
      r.glow.hold(0.16 * ro, prog);
      r.casing.hold(0.5 * ro, prog);
      // the head shows where the army has got to; once it has arrived the line says it all
      const headO = ro * Math.min(1, (1 - prog) / 0.004);
      r.line.mat.uniforms.uTail.value = TAIL_PX * headO;
      r.head.visible = headO > 0.002;
      if (r.head.visible) {
        (r.headMat.uniforms.uAt.value as Vector3).copy(pointAlong(r.along, prog, this.tmp));
        r.headMat.uniforms.uOpacity.value = headO;
      }
    }
    let landing = false;
    this.marks.forEach((m, i) => {
      const raw = f.marks[m.id];
      const o = raw === undefined ? 0 : Math.min(1, Math.max(0, raw));
      labels.alpha.set(`s:${m.id}`, o);
      // the ring that opens round a mark as it lands: none round a land's name, which marks no point
      const k = m.glyph === 'land' ? 0 : o;
      if (this.rings && this.rings.k[i] !== k) {
        this.rings.k[i] = k;
        landing = true;
      }
    });
    if (this.rings && landing) (this.rings.points.geometry.getAttribute('aK') as BufferAttribute).needsUpdate = true;
    for (const [id, l] of this.lit) this.applyLit(l, f.lit[id], year);
    if (f.names !== this.names) {
      this.names = f.names;
      labels.only = f.names === 'all' ? null : f.names === 'story' ? (s) => s.id.startsWith('s:') : () => false;
    }
  }

  private applyLit(l: LitGfx, v: { readonly o: number; readonly pulse: number } | undefined, year: number) {
    const o = v ? Math.min(1, Math.max(0, v.o)) : 0;
    if (o <= 0.002) {
      if (l.mesh) l.mesh.visible = false;
      l.edge.hold(0);
      l.halo.hold(0);
      return;
    }
    const want = this.litKey(l.spec, year);
    const scene = this.env.territory();
    if (want && (want.key !== l.key || (!l.mesh && scene))) {
      const shape = this.shapeOf(want.key, want.make);
      const fresh = want.key !== l.key;
      l.key = want.key;
      if (l.mesh) {
        l.mesh.parent?.remove(l.mesh);
        l.mesh = null;
      }
      // the territory may not be there yet (the regions still on their way): tried again next frame
      if (shape.geom && scene) {
        l.mesh = new Mesh(shape.geom, l.mat);
        l.mesh.frustumCulled = false;
        // in the territory, over the fills and under the borders (which draw at 4)
        l.mesh.renderOrder = 3 + l.order * 0.01;
        scene.add(l.mesh);
      }
      if (fresh) {
        l.edge.set(shape.outline, 1);
        l.halo.set(shape.outline, 1);
      }
    } else if (!want && l.key) {
      // the polity is not there this year
      l.key = '';
      if (l.mesh) {
        l.mesh.parent?.remove(l.mesh);
        l.mesh = null;
      }
      l.edge.set([], 1);
      l.halo.set([], 1);
    }
    const pulse = v ? Math.min(1, Math.max(0, v.pulse)) : 0;
    if (l.mesh) {
      l.mesh.visible = true;
      l.mat.uniforms.uStrength.value = o * LIT_WASH;
      // the fill's pulse goes toward cream: a little of it reads as light, a lot as a wash of milk
      l.mat.uniforms.uPulse.value = pulse * o * 0.22;
    }
    l.edge.hold(o * (0.8 + 0.2 * pulse));
    l.halo.hold(o * (0.14 + 0.16 * pulse));
  }

  /** what a lit target shows in a year: the polity's phase standing then, the region, or the story's own area */
  private litKey(s: StoryLit, year: number): { key: string; make: () => LitShape } | null {
    if (s.target.kind === 'area') {
      // the story's own land: the ring is drawn loosely and the globe washes only the land in it
      // (the fill is laid into the land, shaders.ts), so its edge is only what the story asks for
      const a = s.target;
      return {
        key: `a:${a.id}`,
        make: () => ({
          geom: fillGeometry([[a.ring.map(([x, y]): LonLat => [x, y])]]),
          outline: (a.border ?? []).map((b) => densify(b.map(([x, y]): LonLat => [x, y]), 0.5)),
        }),
      };
    }
    if (s.target.kind === 'region') {
      const id = s.target.id;
      return {
        key: `r:${id}`,
        make: () => {
          const r = this.env.region(id);
          return { geom: r ? fillGeometry(r.polys) : null, outline: r ? r.outline : [] };
        },
      };
    }
    const w = this.env.world();
    if (!w) return null;
    const a = w.active(year).find((x) => x.polity.id === s.target.id);
    return a ? { key: `p:${a.polity.id}#${a.index}`, make: () => polityShape(a) } : null;
  }

  private shapeOf(key: string, make: () => LitShape): LitShape {
    let s = this.shapes.get(key);
    if (!s) {
      s = make();
      this.shapes.set(key, s);
    }
    return s;
  }

  /** build a lit polity's shape for a year ahead of time; false when there was nothing to build */
  warm(a: ActivePhase): boolean {
    if (![...this.lit.values()].some((l) => l.spec.target.kind === 'polity' && l.spec.target.id === a.polity.id)) return false;
    const key = `p:${a.polity.id}#${a.index}`;
    if (this.shapes.has(key)) return false;
    this.shapes.set(key, polityShape(a));
    return true;
  }

  /** drop the cast: routes, heads, marks, lit lands; the names come back. shapes: the built lit shapes too (the story is over) */
  clear(labels: LabelLayer, shapes = true) {
    for (const r of this.routes.values()) {
      r.line.dispose();
      r.glow.dispose();
      r.casing.dispose();
      this.screen.remove(r.head);
      r.head.geometry.dispose();
      r.headMat.dispose();
    }
    this.routes.clear();
    if (this.rings) {
      this.screen.remove(this.rings.points);
      this.rings.points.geometry.dispose();
      this.rings.mat.dispose();
      this.rings = null;
    }
    for (const l of this.lit.values()) {
      l.mesh?.parent?.remove(l.mesh);
      l.mat.dispose();
      l.edge.dispose();
      l.halo.dispose();
    }
    this.lit.clear();
    if (shapes) {
      for (const s of this.shapes.values()) s.geom?.dispose();
      this.shapes.clear();
    }
    this.marks = [];
    labels.alpha.clear();
    labels.only = null;
    this.names = 'all';
    this.active = false;
  }
}

function polityShape(a: ActivePhase): LitShape {
  return {
    geom: fillGeometry(a.rings.map((r) => [r])),
    outline: a.phase.border.map((b) => densify(pairsOf(b), 0.5)),
  };
}

function pairsOf(flat: number[]): LonLat[] {
  const out: LonLat[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push([flat[i], flat[i + 1]]);
  return out;
}
