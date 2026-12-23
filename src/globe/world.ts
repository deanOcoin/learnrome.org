// the compiled world layer (src/data/world/generated/world.gen.json), asked questions by year.
// what it says in words (a power's summary and sources, the notes on phases, places and zones)
// is compiled into a second file, world-notes.gen.json, and arrives when something first wants
// to show it (src/lib/worldNotes.ts): until then those fields are simply not there

import { boxOf, inBox, inRing, pairs, type Box, type LonLat } from './geo';
import type { PolityKind, WorldFamily, WorldPlace } from '../data/world/types';

export interface CompiledPhase {
  from: number;
  to: number;
  /** its outlines. in the compiled file each is a list of edges (CompiledWorld.edges); without a
   *  table of edges (a test's own world) each is a flat run of lon, lat */
  fill: number[][];
  outer?: number[][];
  label: [number, number];
  areaKm2: number;
  /** from the notes file */
  note?: string;
  /** the polity's name in this phase, where the usual one would be wrong for the year */
  name?: string;
}

export interface CompiledPolity {
  id: string;
  name: string;
  aka?: string;
  family: WorldFamily;
  kind: PolityKind;
  rank: 1 | 2 | 3;
  knownFrom?: number;
  /** from the notes file */
  summary?: string;
  /** from the notes file */
  sources?: string[];
  phases: CompiledPhase[];
}

export interface CompiledZone {
  id: string;
  name: string;
  /** from the notes file, as are how and source */
  gloss?: string;
  knownFrom: number | null;
  how?: string;
  source?: string;
  rings: number[][];
}

/** the world layer's words, keyed by id (world-notes.gen.json). a polity's phase notes sit at
 * the phases' own indices, empty where a phase has none */
export interface WorldNotes {
  hash: string;
  polities: Record<string, { summary: string; sources: string[]; phases?: string[] }>;
  places: Record<string, string>;
  zones: Record<string, { gloss: string; how?: string; source?: string }>;
}

export interface CompiledWorld {
  hash: string;
  /** every stretch of border once: its first point and the steps from it, in hundredths of a degree.
   *  an outline names them from 1, negative where it runs one backwards */
  edges?: number[][];
  /** which part of each edge is over land: all (1), none (0), or the first and last point of each run */
  inland?: (number | number[])[];
  polities: CompiledPolity[];
  places: WorldPlace[];
  zones: CompiledZone[];
}

export interface ActivePhase {
  polity: CompiledPolity;
  phase: CompiledPhase;
  index: number;
  rings: LonLat[][];
  outer: LonLat[][];
  /** the parts of its outlines that cross land: its frontiers */
  borders: () => LonLat[][];
  box: Box;
  known: boolean;
}

/** a small, stable offset from an id, so equal-ranked fills always stack the same way */
function tieBreak(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return (h % 997) / 1e5;
}

/**
 * the order a polity's fill is drawn in. where two fills overlap the first drawn wins (the
 * stencil), so this decides who shows: great powers before lesser ones, states before peoples,
 * the larger before the smaller, held land (at most 1.59) before any outer reach (2 and up).
 * picking uses the same order, so what you point at is what you see
 */
export function drawOrder(a: ActivePhase, outer = false): number {
  const soft = a.polity.kind === 'peoples' || a.polity.kind === 'confederation';
  const area = 0.08 * (1 - Math.min(1, Math.log10(1 + a.phase.areaKm2) / 7.5));
  return 1 + (a.polity.rank - 1) * 0.2 + (soft ? 0.1 : 0) + area + tieBreak(a.polity.id) + (outer ? 1 : 0);
}

// the compiled data that already carries its notes. by the data, not the World: a fresh globe
// (after a lost context) wraps the same parsed file in a new World
const notesIn = new WeakSet<CompiledWorld>();

// the year on screen, the lens's, and two a hand may be going back and forth between
const KEEP_YEARS = 4;

export class World {
  private phaseCache = new Map<string, { rings: LonLat[][]; outer: LonLat[][]; borders: () => LonLat[][]; box: Box }>();
  private lines: (LonLat[] | undefined)[] = [];
  private zones: { z: CompiledZone; rings: LonLat[][]; box: Box }[];
  // the last few years asked for: a step asks for the same year from the fills, the names, the
  // selection and every hover, the time lens asks for its own year between them, and the answer
  // never changes. picking (drawOrder's) is made only for a year a point is asked about
  private memo = new Map<number, { active: ActivePhase[]; picking?: ActivePhase[] }>();
  // the first year each point was known; a point's arrays come from the compiled file and keep
  // their identity, so they can key the memo directly
  private knownSince = new WeakMap<LonLat, number | null>();

  constructor(readonly data: CompiledWorld) {
    this.zones = data.zones.map((z) => {
      const rings = z.rings.map(pairs);
      return { z, rings, box: boxOf(rings) };
    });
  }

  get hasZones() {
    return this.zones.length > 0;
  }

  /** the notes have been written into the data (once is for good: the data outlives this object) */
  get hasNotes() {
    return notesIn.has(this.data);
  }

  /** writes the notes file's words into the polities, places and zones they belong to */
  addNotes(n: WorldNotes) {
    if (notesIn.has(this.data)) return;
    for (const p of this.data.polities) {
      const w = n.polities[p.id];
      if (!w) continue;
      p.summary = w.summary;
      p.sources = w.sources;
      w.phases?.forEach((note, i) => {
        if (note && p.phases[i]) p.phases[i].note = note;
      });
    }
    for (const pl of this.data.places) {
      const note = n.places[pl.id];
      if (note) pl.note = note;
    }
    for (const z of this.data.zones) Object.assign(z, n.zones[z.id]);
    notesIn.add(this.data);
  }

  /** an edge's points, in the order the file has them */
  private line(n: number): LonLat[] {
    let l = this.lines[n];
    if (!l) {
      const e = this.data.edges![n - 1];
      let x = 0;
      let y = 0;
      l = [];
      for (let i = 0; i < e.length; i += 2) l.push([(x += e[i]) / 100, (y += e[i + 1]) / 100]);
      this.lines[n] = l;
    }
    return l;
  }

  /** an outline of a phase as points, closed */
  ring(outline: number[]): LonLat[] {
    if (!this.data.edges) return pairs(outline);
    const out: LonLat[] = [];
    for (const ref of outline) {
      const l = this.line(Math.abs(ref));
      // each edge ends where the next begins
      for (let i = 0; i < l.length - 1; i++) out.push(ref > 0 ? l[i] : l[l.length - 1 - i]);
    }
    if (out.length) out.push(out[0]);
    return out;
  }

  private bordersOf(outlines: number[][]): LonLat[][] {
    const { edges, inland } = this.data;
    if (!edges || !inland) return [];
    const out: LonLat[][] = [];
    for (const outline of outlines) {
      let run: LonLat[] | null = null;
      for (const ref of outline) {
        const n = Math.abs(ref);
        const land = inland[n - 1];
        const l = this.line(n);
        const last = l.length - 1;
        const spans = land === 0 ? [] : typeof land === 'number' ? [0, last] : land;
        let open = false;
        for (let k = 0; k < spans.length; k += 2) {
          // the runs in the order this outline meets them
          const at = ref > 0 ? k : spans.length - 2 - k;
          const from = ref > 0 ? spans[at] : last - spans[at + 1];
          const to = ref > 0 ? spans[at + 1] : last - spans[at];
          const pt = (i: number) => (ref > 0 ? l[i] : l[last - i]);
          // it carries straight on from the edge before
          if (from !== 0 || !run) out.push((run = [pt(from)]));
          for (let i = from + 1; i <= to; i++) run.push(pt(i));
          open = to === last;
        }
        if (!open) run = null;
      }
    }
    return out;
  }

  active(year: number): ActivePhase[] {
    const known = this.memo.get(year);
    if (known) return known.active;
    const out: ActivePhase[] = [];
    for (const p of this.data.polities) {
      const index = p.phases.findIndex((ph) => year >= ph.from && year <= ph.to);
      if (index < 0) continue;
      const phase = p.phases[index];
      const k = `${p.id}#${index}`;
      let g = this.phaseCache.get(k);
      if (!g) {
        const rings = phase.fill.map((r) => this.ring(r));
        const outer = (phase.outer ?? []).map((r) => this.ring(r));
        let borders: LonLat[][] | undefined;
        g = { rings, outer, borders: () => (borders ??= this.bordersOf(phase.fill)), box: boxOf([...rings, ...outer]) };
        this.phaseCache.set(k, g);
      }
      out.push({ polity: p, phase, index, ...g, known: p.knownFrom != null && p.knownFrom <= year });
    }
    // great powers first, then by size: the order names and fills are handed out in (the stencil
    // order itself is drawOrder's)
    out.sort((a, b) => a.polity.rank - b.polity.rank || b.phase.areaKm2 - a.phase.areaKm2);
    // shared by every caller while it is kept: read it, never sort or splice it
    this.memo.set(year, { active: out });
    if (this.memo.size > KEEP_YEARS) this.memo.delete(this.memo.keys().next().value!);
    return out;
  }

  /** zones the Mediterranean world knew of by this year */
  knownZones(year: number) {
    return this.zones.filter((z) => z.z.knownFrom != null && z.z.knownFrom <= year);
  }

  /**
   * the zone a point lies in. zones overlap, and the one that names the point is the one word of
   * it came with first: the smallest date among the zones holding it, a never-known zone only when
   * no dated one does, and the file's order between equals
   */
  zoneAt(pt: LonLat): CompiledZone | null {
    let best: CompiledZone | null = null;
    for (const z of this.zones) {
      if (!inBox(pt, z.box) || !z.rings.some((r) => inRing(pt, r))) continue;
      const k = z.z.knownFrom;
      if (!best || (k != null && (best.knownFrom == null || k < best.knownFrom))) best = z.z;
    }
    return best;
  }

  private byId: { zones: Map<string, CompiledZone>; names: Map<string, CompiledZone>; places: Map<string, WorldPlace> } | null = null;
  private lookup() {
    return (this.byId ??= {
      zones: new Map(this.data.zones.map((z) => [z.id, z])),
      names: new Map(this.data.zones.map((z) => [z.name, z])),
      places: new Map(this.data.places.map((p) => [p.id, p])),
    });
  }

  zoneById(id: string): CompiledZone | null {
    return this.lookup().zones.get(id) ?? null;
  }

  /** exact match on the classical name; names are unique (world.test.ts) */
  zoneByName(name: string): CompiledZone | null {
    return this.lookup().names.get(name) ?? null;
  }

  placeById(id: string): WorldPlace | null {
    return this.lookup().places.get(id) ?? null;
  }

  private spots = new Map<string, { at: LonLat; distance: number } | null>();

  /**
   * where to turn the globe to look at a zone, and how far out to stand. a zone's middle can lie
   * outside it (a crescent, a coast) or inside an older zone that names the ground there, so the
   * spot is a cell of a 24 by 24 grid over its largest ring that is in the ring and named by this
   * zone, the one nearest the middle of all such cells
   */
  zoneSpot(id: string): { at: LonLat; distance: number } | null {
    if (this.spots.has(id)) return this.spots.get(id)!;
    const entry = this.zones.find((z) => z.z.id === id);
    let out: { at: LonLat; distance: number } | null = null;
    if (entry) {
      const N = 24;
      const cellsOf = (ring: LonLat[], named: boolean) => {
        const b = boxOf([ring]);
        const dx = (b.lonMax - b.lonMin) / N;
        const dy = (b.latMax - b.latMin) / N;
        const cells: LonLat[] = [];
        for (let j = 0; j < N; j++) {
          for (let i = 0; i < N; i++) {
            const c: LonLat = [b.lonMin + (i + 0.5) * dx, b.latMin + (j + 0.5) * dy];
            if (inRing(c, ring) && (!named || this.zoneAt(c)?.id === id)) cells.push(c);
          }
        }
        return cells;
      };
      const pickRing = (named: boolean) => {
        let most: LonLat[] = [];
        for (const r of entry.rings) {
          const c = cellsOf(r, named);
          if (c.length > most.length) most = c;
        }
        return most;
      };
      let cells = pickRing(true);
      if (!cells.length) cells = pickRing(false);
      if (cells.length) {
        const mx = cells.reduce((a, c) => a + c[0], 0) / cells.length;
        const my = cells.reduce((a, c) => a + c[1], 0) / cells.length;
        let at = cells[0];
        let d = Infinity;
        for (const c of cells) {
          const dc = Math.hypot(c[0] - mx, c[1] - my);
          if (dc < d) {
            d = dc;
            at = c;
          }
        }
        const w = entry.box.lonMax - entry.box.lonMin;
        const h = entry.box.latMax - entry.box.latMin;
        out = {
          at: [Math.round(at[0] * 100) / 100, Math.round(at[1] * 100) / 100],
          distance: Math.min(2.4, Math.max(0.45, 0.02 * Math.hypot(Math.min(w, 180), h))),
        };
      }
    }
    this.spots.set(id, out);
    return out;
  }

  isKnown(pt: LonLat, year: number): boolean {
    if (!this.zones.length) return true;
    let since = this.knownSince.get(pt);
    if (since === undefined) {
      since = null;
      for (const z of this.zones) {
        const k = z.z.knownFrom;
        if (k != null && (since == null || k < since) && inBox(pt, z.box) && z.rings.some((r) => inRing(pt, r))) since = k;
      }
      this.knownSince.set(pt, since);
    }
    return since != null && since <= year;
  }

  /** places standing in this year, with the name they had then */
  places(year: number): { place: WorldPlace; name: string; formerly?: string }[] {
    const out: { place: WorldPlace; name: string; formerly?: string }[] = [];
    for (const pl of this.data.places) {
      if (pl.spans && !pl.spans.some(([a, b]) => year >= a && (b == null || year <= b))) continue;
      let idx = 0;
      for (let i = 1; i < pl.names.length; i++) if ((pl.names[i].from ?? Infinity) <= year) idx = i;
      out.push({ place: pl, name: pl.names[idx].name, formerly: idx > 0 ? pl.names[idx - 1].name : undefined });
    }
    return out;
  }

  /** the polity drawn at a point: held land in draw order first, then outer reach, as the fills stack */
  polityAt(pt: LonLat, year: number): ActivePhase | null {
    const active = this.active(year);
    const m = this.memo.get(year)!;
    const order = (m.picking ??= active.map((a) => [drawOrder(a), a] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]));
    for (const a of order) if (inBox(pt, a.box) && a.rings.some((r) => inRing(pt, r))) return a;
    for (const a of order) if (inBox(pt, a.box) && a.outer.some((r) => inRing(pt, r))) return a;
    return null;
  }
}
