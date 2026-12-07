import type {
  ArtRef,
  CameraKey,
  CameraSpec,
  Caption,
  CardScene,
  CastSpec,
  CrowdSpec,
  Ease,
  FarSpec,
  FxSpec,
  GlobeScene,
  GroundSpec,
  Key,
  MotionSpec,
  SetSpec,
  SkyPreset,
  SkySpec,
  StageScene,
  Track,
  Vec3,
} from './script';

/**
 * helpers that make a story short to write and hard to get wrong. every one returns plain script
 * data (script.ts), so a story written with them is still just data: checkStory reads it, the
 * static pages read it, nothing here runs at play time.
 *
 *   stage('rubicon', 12, {
 *     chapter: 'The river',
 *     set: night({ ground: { kind: 'mud', river: { at: -6, width: 8 } } }),
 *     camera: ride({ path: [[0, 0, 20], [0, 0, -10]], t1: 12, rig: 'ride', hold: [{ kit: 'hold-horse' }] }),
 *     cast: [army('legionary', [0, 0, -30], 120, { kind: 'march' })],
 *     captions: lines(1, 'The Thirteenth waits at the bank.', 'Caesar, Suetonius says, hesitates.'),
 *     sources: ['Suetonius, Caesar 31-32'],
 *   })
 */

/* ------------------------------------------------------------------ keys */

/** a key: at scene time t the value is v, arriving by `ease` */
export function k<T>(t: number, v: T, ease?: Ease): Key<T> {
  return ease ? { t, v, ease } : { t, v };
}

/** keys from [t, v, ease?] triples */
export function keys<T>(...ks: readonly (readonly [number, T] | readonly [number, T, Ease])[]): Key<T>[] {
  return ks.map((x) => k(x[0], x[1], x[2] as Ease | undefined));
}

/** a fade in over `d` seconds from `at` (an opacity track) */
export function fadeIn(at: number, d = 0.8): Key<number>[] {
  return [k(at, 0), k(at + d, 1, 'out')];
}

/** a fade out over `d` seconds ending at `at` */
export function fadeOut(at: number, d = 0.8): Key<number>[] {
  return [k(at - d, 1), k(at, 0, 'in')];
}

/* ------------------------------------------------------------------ cameras */

export function view(pos: Vec3, look: Vec3, fov?: number, roll?: number): CameraKey {
  return { pos, look, ...(fov !== undefined ? { fov } : {}), ...(roll !== undefined ? { roll } : {}) };
}

/** a camera that holds still */
export function still(pos: Vec3, look: Vec3, fov?: number, more: Partial<CameraSpec> = {}): CameraSpec {
  return { keys: [k(0, view(pos, look, fov))], ...more };
}

type Range<T> = T | readonly [T, T];
const pair = <T>(r: Range<T>): readonly [T, T] => (Array.isArray(r) && r.length === 2 && typeof r[0] !== 'number' ? (r as readonly [T, T]) : [r as T, r as T]);
const pairN = (r: Range<number>): readonly [number, number] => (typeof r === 'number' ? [r, r] : r);

/** a dolly: the camera travels from one place to another, looking at one point or panning between two */
export function dolly(o: { from: Vec3; to: Vec3; look: Range<Vec3>; t1: number; t0?: number; fov?: Range<number>; ease?: Ease }): CameraSpec {
  const [l0, l1] = pair(o.look);
  const [f0, f1] = pairN(o.fov ?? 40);
  return { keys: [k(o.t0 ?? 0, view(o.from, l0, f0)), k(o.t1, view(o.to, l1, f1), o.ease ?? 'inOut')] };
}

/** a crane: the camera rises (or sinks) in place, keeping its eye on a point */
export function crane(o: { at: readonly [number, number]; y: readonly [number, number]; look: Range<Vec3>; t1: number; t0?: number; fov?: Range<number>; ease?: Ease }): CameraSpec {
  const [l0, l1] = pair(o.look);
  const [f0, f1] = pairN(o.fov ?? 40);
  return {
    keys: [k(o.t0 ?? 0, view([o.at[0], o.y[0], o.at[1]], l0, f0)), k(o.t1, view([o.at[0], o.y[1], o.at[1]], l1, f1), o.ease ?? 'inOut')],
  };
}

/** an orbit round a point: degrees from `from` to `to` (0 is in front, on +z), eased at both ends */
export function orbit(o: { centre: Vec3; radius: number; height: number; from: number; to: number; t1: number; t0?: number; fov?: number; steps?: number }): CameraSpec {
  const steps = Math.max(2, o.steps ?? 12);
  const t0 = o.t0 ?? 0;
  const out: Key<CameraKey>[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    // the angle eased, the keys between moving straight on: one smooth sweep
    const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    const a = ((o.from + (o.to - o.from) * e) * Math.PI) / 180;
    const pos: Vec3 = [o.centre[0] + Math.sin(a) * o.radius, o.centre[1] + o.height, o.centre[2] + Math.cos(a) * o.radius];
    out.push(k(t0 + (o.t1 - t0) * u, view(pos, o.centre, o.fov), i === 0 ? undefined : 'linear'));
  }
  return { keys: out };
}

/** a slow push in toward what the camera looks at: `by` is the share of the distance closed */
export function pushIn(o: { pos: Vec3; look: Vec3; t1: number; t0?: number; by?: number; fov?: Range<number>; ease?: Ease }): CameraSpec {
  const by = o.by ?? 0.25;
  const to: Vec3 = [o.pos[0] + (o.look[0] - o.pos[0]) * by, o.pos[1] + (o.look[1] - o.pos[1]) * by, o.pos[2] + (o.look[2] - o.pos[2]) * by];
  return dolly({ from: o.pos, to, look: o.look, t0: o.t0, t1: o.t1, fov: o.fov, ease: o.ease });
}

/**
 * first person: eyes at `eye` metres along a path of ground points, looking `ahead` metres along
 * the way, with a rig (walk, ride, gallop, boat...) and what the viewer holds
 */
export function ride(o: {
  path: readonly Vec3[];
  t1: number;
  t0?: number;
  rig?: NonNullable<CameraSpec['rig']>['kind'];
  eye?: number;
  ahead?: number;
  hold?: readonly ArtRef[];
  amount?: number;
  fov?: number;
  shake?: Track<number>;
}): CameraSpec {
  const rig = o.rig ?? 'ride';
  const eye = o.eye ?? (rig === 'ride' || rig === 'gallop' ? 2.5 : rig === 'boat' ? 2 : rig === 'kneel' ? 1 : 1.65);
  const ahead = o.ahead ?? 25;
  const pts = o.path.length >= 2 ? o.path : [o.path[0] ?? [0, 0, 10], [0, 0, -10] as Vec3];
  const t0 = o.t0 ?? 0;
  // time along the path by distance, so the pace is even
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[2] - pts[i][2]));
  const total = seg.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  const out: Key<CameraKey>[] = [];
  pts.forEach((p, i) => {
    if (i > 0) acc += seg[i - 1];
    const next = pts[Math.min(i + 1, pts.length - 1)];
    const prev = pts[Math.max(i - 1, 0)];
    const dx = next[0] - prev[0];
    const dz = next[2] - prev[2];
    const len = Math.hypot(dx, dz) || 1;
    const look: Vec3 = [p[0] + (dx / len) * ahead, eye * 0.85 + p[1], p[2] + (dz / len) * ahead];
    const t = t0 + ((o.t1 - t0) * acc) / total;
    out.push(k(t, view([p[0], p[1] + eye, p[2]], look, o.fov ?? 50), i === 0 ? undefined : pts.length > 2 ? 'linear' : 'inOut'));
  });
  return { keys: out, rig: { kind: rig, ...(o.amount !== undefined ? { amount: o.amount } : {}), ...(o.hold ? { hold: o.hold } : {}) }, ...(o.shake !== undefined ? { shake: o.shake } : {}) };
}

/* ------------------------------------------------------------------ sets */

type SetMore = Omit<Partial<SetSpec>, 'sky'> & { sky?: Partial<SkySpec> };

function preset(p: SkyPreset, base: Omit<Partial<SetSpec>, 'sky'> & { sky?: Partial<SkySpec> }) {
  return (more: SetMore = {}): SetSpec => ({
    ground: { kind: 'grass' },
    fog: { density: 0.25 },
    ...base,
    ...more,
    sky: { ...base.sky, ...more.sky, preset: p },
  });
}

export const dawn = preset('dawn', { fog: { density: 0.45 }, light: { from: 'right' } });
export const morning = preset('morning', { fog: { density: 0.3 } });
export const noon = preset('noon', { ground: { kind: 'dry' }, fog: { density: 0.15 } });
export const afternoon = preset('afternoon', { fog: { density: 0.25 }, light: { from: 'left' } });
export const dusk = preset('dusk', { fog: { density: 0.35 }, light: { from: 'left' } });
export const night = preset('night', { ground: { kind: 'dry' }, fog: { density: 0.3 } });
export const moonlit = preset('moonlit', { fog: { density: 0.3 } });
export const storm = preset('storm', { ground: { kind: 'mud' }, fog: { density: 0.55 }, weather: { kind: 'rain', amount: 0.8 } });
export const overcast = preset('overcast', { fog: { density: 0.4 } });
export const burning = preset('fire', { ground: { kind: 'stone' }, fog: { density: 0.4 }, weather: { kind: 'embers', amount: 0.6 } });
export const eclipse = preset('eclipse', { ground: { kind: 'dry' }, fog: { density: 0.25 } });
export const golden = preset('gold', { ground: { kind: 'marble' }, fog: { density: 0.15 } });
export const interior = preset('interior', { ground: { kind: 'floor' }, fog: { density: 0.6 } });

/** a far layer */
export function far(kind: FarSpec['kind'], z: number, more: Partial<Omit<FarSpec, 'kind' | 'z'>> = {}): FarSpec {
  return { kind, z, ...more };
}

/** the usual depth of a landscape: three or four layers, each further and paler */
export function layers(...kinds: readonly (readonly [FarSpec['kind'], number])[]): FarSpec[] {
  return kinds.map(([kind, z], i) => far(kind, z, { seed: i + 1 }));
}

export function ground(kind: GroundSpec['kind'], more: Partial<Omit<GroundSpec, 'kind'>> = {}): GroundSpec {
  return { kind, ...more };
}

/* ------------------------------------------------------------------ the cast */

type ArtLike = string | ArtRef;
const ref = (a: ArtLike, pose?: string): ArtRef => (typeof a === 'string' ? { kit: a, ...(pose ? { pose } : {}) } : pose && !a.pose ? { ...a, pose } : a);

/**
 * one figure, building or thing. a walker moved by keys steps as fast as its keys carry it (its feet
 * never slide), and keys ease in and out unless told: name 'linear' on a walker's keys for a
 * steady pace, as a man keeps in a march
 */
export function fig(art: ArtLike, at: Track<Vec3>, more: Partial<Omit<CastSpec, 'art' | 'at'>> & { pose?: Track<string> } = {}): CastSpec {
  return { art: ref(art), at, ...more };
}

/** an army: a crowd in ranks, marching (or walking, running, galloping) along x unless told */
export function army(
  art: ArtLike,
  at: Vec3,
  n: number,
  o: {
    kind?: Extract<MotionSpec['kind'], 'march' | 'walk' | 'run' | 'gallop'> | 'stand';
    pose?: string;
    rows?: number;
    gap?: readonly [number, number];
    shape?: CrowdSpec['shape'];
    variants?: readonly ArtLike[];
    speed?: number;
    dir?: Vec3;
    face?: 1 | -1;
    h?: number;
    jitter?: number;
    seed?: number;
    id?: string;
    from?: number;
    to?: number;
    show?: Track<number>;
  } = {},
): CastSpec {
  const kind = o.kind ?? 'march';
  return {
    ...(o.id ? { id: o.id } : {}),
    art: ref(art, o.pose),
    at,
    ...(o.h ? { h: o.h } : {}),
    ...(o.face ? { face: o.face } : {}),
    ...(kind !== 'stand' ? { motion: { kind, ...(o.speed !== undefined ? { speed: o.speed } : {}), ...(o.dir ? { dir: o.dir } : {}) } } : {}),
    crowd: {
      n,
      shape: o.shape ?? 'block',
      ...(o.rows ? { rows: o.rows } : {}),
      ...(o.gap ? { gap: o.gap } : {}),
      ...(o.jitter !== undefined ? { jitter: o.jitter } : {}),
      ...(o.variants ? { variants: o.variants.map((v) => ref(v, o.pose)) } : {}),
      seed: o.seed ?? n,
    },
    ...(o.from !== undefined ? { from: o.from } : {}),
    ...(o.to !== undefined ? { to: o.to } : {}),
    ...(o.show !== undefined ? { show: o.show } : {}),
  };
}

/** a crowd of onlookers: scattered, some turned the other way, cheering if asked */
export function crowd(art: ArtLike, at: Vec3, n: number, o: { cheer?: boolean; pose?: string; variants?: readonly ArtLike[]; spread?: number; h?: number; seed?: number; id?: string } = {}): CastSpec {
  return {
    ...(o.id ? { id: o.id } : {}),
    art: ref(art, o.pose),
    at,
    ...(o.h ? { h: o.h } : {}),
    ...(o.cheer ? { motion: { kind: 'cheer' } } : {}),
    crowd: {
      n,
      shape: 'scatter',
      ...(o.spread ? { gap: [o.spread, o.spread] } : {}),
      ...(o.variants ? { variants: o.variants.map((v) => ref(v, o.pose)) } : {}),
      seed: o.seed ?? n + 7,
    },
  };
}

/** an effect */
export function fx(kind: string, at: Track<Vec3>, p: FxSpec['p'] = {}, more: Partial<Omit<FxSpec, 'kind' | 'at' | 'p'>> = {}): FxSpec {
  return { kind, at, p, ...more };
}

/* ------------------------------------------------------------------ words */

/** how long a caption should stay up: about fifteen characters a second, 3.5 to 7 seconds */
export function readTime(text: string): number {
  return Math.round(Math.min(7, Math.max(3.5, text.length / 15 + 1)) * 10) / 10;
}

export function say(at: number, dur: number, text: string): Caption {
  return { at, dur, text };
}

export function quote(at: number, dur: number, text: string, who: string): Caption {
  return { at, dur, text, kind: 'quote', who };
}

export function title(at: number, dur: number, text: string): Caption {
  return { at, dur, text, kind: 'title' };
}

export function aside(at: number, dur: number, text: string): Caption {
  return { at, dur, text, kind: 'aside' };
}

/** narration lines one after another from `at`, each up for its reading time, a breath between */
export function lines(at: number, ...texts: readonly string[]): Caption[] {
  let t = at;
  return texts.map((text) => {
    const c = say(t, readTime(text), text);
    t += c.dur + 0.4;
    return c;
  });
}

/* ------------------------------------------------------------------ scenes */

type Base = { chapter?: string; captions?: readonly Caption[]; sources?: readonly string[]; into?: StageScene['into']; style?: StageScene['style']; still?: number };

export function stage(id: string, dur: number, o: Base & { set: SetSpec; camera: CameraSpec; cast?: readonly CastSpec[]; fx?: readonly FxSpec[] }): StageScene {
  return { kind: 'stage', id, dur, captions: [], sources: [], cast: [], ...o };
}

export function globe(id: string, dur: number, o: Base & Omit<GlobeScene, 'kind' | 'id' | 'dur' | 'captions' | 'sources'>): GlobeScene {
  return { kind: 'globe', id, dur, captions: [], sources: [], ...o };
}

export function card(id: string, dur: number, o: Base & { card: CardScene['card']; set?: SetSpec }): CardScene {
  return { kind: 'card', id, dur, captions: [], sources: [], ...o };
}
