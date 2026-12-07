import type { KitArt } from '../kit/types';
import { isPigment } from '../paint/pigments';
import type {
  ArtRef,
  CardScene,
  CastSpec,
  GlobeScene,
  Key,
  Scene,
  SetSpec,
  StageScene,
  Story,
  StyleId,
  Track,
  TransitionKind,
} from '../script';
import { isKeyed } from './tracks';

/**
 * a story checked before anyone sees it: every problem as a plain sentence naming the scene, so
 * a writer (or a test over every story) can fix it without opening the engine. an empty list is a
 * story the stage can play exactly as written.
 */

export interface CheckOpts {
  /** the kit's drawings by id */
  readonly kit: ReadonlyMap<string, KitArt>;
  /** the style ids that exist */
  readonly styles: Iterable<StyleId | string>;
  /** the fx kinds the engine knows */
  readonly fx: Iterable<string>;
}

export const CAPTION_MAX = 110;
export const YEAR_MIN = -1000;
export const YEAR_MAX = 1453;

const TRANSITIONS: readonly TransitionKind[] = ['cut', 'dip', 'fade', 'wipe', 'iris', 'ink', 'flash', 'turn'];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// a colour written out rather than named: a hash and hex digits, rgb(...), hsl(...)
const HEX = /#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?)\s*\(/;

export function checkStory(story: Story, o: CheckOpts): string[] {
  const out: string[] = [];
  const styles = new Set<string>(o.styles);
  const fx = new Set<string>(o.fx);
  const say = (scene: string | null, msg: string) => out.push(scene ? `${scene}: ${msg}` : msg);

  if (!ID.test(story.id)) say(null, `the story id "${story.id}" is not kebab-case`);
  if (!styles.has(story.style)) say(null, `the story's style "${story.style}" is not a style`);
  if (story.scenes.length === 0) say(null, 'the story has no scenes');
  if (story.scenes.length > 0 && !story.scenes[0].chapter) say(story.scenes[0].id, 'the first scene must open a chapter');

  const seen = new Set<string>();
  for (const scene of story.scenes) {
    const sid = scene.id || '(no id)';
    if (!ID.test(scene.id)) say(sid, 'the scene id is not kebab-case');
    if (seen.has(scene.id)) say(sid, 'two scenes share this id');
    seen.add(scene.id);
    checkBase(scene, (m) => say(sid, m), styles);
    if (scene.kind === 'stage') checkStage(scene, (m) => say(sid, m), o, fx);
    else if (scene.kind === 'globe') checkGlobe(scene, (m) => say(sid, m), o, fx);
    else if (scene.kind === 'card') checkCard(scene, (m) => say(sid, m), o);
    else say(sid, `the scene kind "${(scene as { kind: string }).kind}" is not stage, globe or card`);
  }

  // no colour may be written out anywhere in a story: pigments are named
  walkStrings(story, (s, path) => {
    if (HEX.test(s)) say(null, `a colour is written out at ${path} ("${s.slice(0, 40)}"); name a pigment instead`);
  });
  return out;
}

type Say = (msg: string) => void;

function checkBase(scene: Scene, say: Say, styles: Set<string>): void {
  if (!(scene.dur > 0) || !Number.isFinite(scene.dur)) say(`the duration ${scene.dur} must be more than zero`);
  if (scene.style !== undefined && !styles.has(scene.style)) say(`the style "${scene.style}" is not a style`);
  if (scene.chapter !== undefined && !scene.chapter.trim()) say('the chapter title is empty');
  if (!Array.isArray(scene.sources) || scene.sources.length === 0) say('the scene lists no sources');
  if (scene.still !== undefined && (scene.still < 0 || scene.still > scene.dur)) say(`the still time ${scene.still} is outside the scene`);
  if (scene.into) {
    if (!TRANSITIONS.includes(scene.into.kind)) say(`the transition "${scene.into.kind}" is not one the stage knows`);
    if (scene.into.dur !== undefined && !(scene.into.dur >= 0)) say('the transition time must be zero or more');
    if (scene.into.colour !== undefined) pigmentOk(scene.into.colour, 'the transition colour', say);
  }
  scene.captions.forEach((c, i) => {
    const n = `caption ${i + 1}`;
    if (!(c.dur > 0)) say(`${n} has a duration of ${c.dur}; it must be more than zero`);
    if (c.at < 0 || c.at + c.dur > scene.dur + 1e-6) say(`${n} runs ${c.at} to ${c.at + c.dur}, outside the scene's ${scene.dur} seconds`);
    if (c.text.length > CAPTION_MAX) say(`${n} is ${c.text.length} characters; at most ${CAPTION_MAX}`);
    if (!c.text.trim()) say(`${n} is empty`);
    if (c.kind === 'quote' && !c.who) say(`${n} is a quote but says nobody said it (who)`);
  });
}

function checkStage(scene: StageScene, say: Say, o: CheckOpts, fx: Set<string>): void {
  checkSet(scene.set, say, o);
  const cam = scene.camera;
  if (!cam.keys.length) say('the camera has no keys');
  keysOk(cam.keys, scene.dur, 'the camera', say);
  cam.keys.forEach((k, i) => {
    if (!vecOk(k.v.pos, 3) || !vecOk(k.v.look, 3)) say(`camera key ${i + 1} has a position or look that is not three numbers`);
    else if (k.v.pos[0] === k.v.look[0] && k.v.pos[1] === k.v.look[1] && k.v.pos[2] === k.v.look[2]) say(`camera key ${i + 1} looks at where it stands`);
    if (k.v.fov !== undefined && !(k.v.fov > 1 && k.v.fov < 170)) say(`camera key ${i + 1} has a field of view of ${k.v.fov}`);
  });
  trackOk(cam.shake, scene.dur, 'the camera shake', say);
  if (cam.keep && !(cam.keep[0] > 0 && cam.keep[1] >= 0)) say('the camera keep box must be a positive width and height');
  if (cam.rig?.hold) cam.rig.hold.forEach((a, i) => artOk(a, `the held art ${i + 1}`, say, o));
  castsOk(scene.cast, scene.dur, say, o);
  fxOk(scene.fx, scene.dur, say, o, fx);
}

function checkGlobe(scene: GlobeScene, say: Say, o: CheckOpts, fx: Set<string>): void {
  const yearKeys = isKeyed(scene.year) ? scene.year : null;
  keysOk(yearKeys ?? [], scene.dur, 'the year', say);
  const years = yearKeys ? yearKeys.map((k) => k.v) : [scene.year as number];
  for (const y of years) {
    if (!Number.isInteger(y)) say(`the year ${y} is not a whole year`);
    if (y === 0) say('the year 0 does not exist (1 BCE is followed by 1 CE)');
    if (y < YEAR_MIN || y > YEAR_MAX) say(`the year ${y} is outside ${YEAR_MIN} to ${YEAR_MAX}`);
  }
  if (isKeyed(scene.roman)) keysOk(scene.roman, scene.dur, 'the Roman lands', say);
  if (!scene.shots.length) say('the globe has no shots');
  keysOk(scene.shots, scene.dur, 'the shots', say);
  scene.shots.forEach((k, i) => {
    if (!lonLatOk(k.v.at)) say(`shot ${i + 1} is at ${String(k.v.at)}, not a longitude and latitude`);
    if (!(k.v.d >= 0.02 && k.v.d <= 7)) say(`shot ${i + 1} has a distance of ${k.v.d} earth radii; 0.035 to 7 is what the globe can do`);
    if (k.v.tilt !== undefined && !(k.v.tilt >= 0 && k.v.tilt <= 68)) say(`shot ${i + 1} tilts ${k.v.tilt} degrees; 0 to 68`);
  });
  const ids = new Set<string>();
  const unique = (id: string, what: string) => {
    if (ids.has(id)) say(`two ${what}s share the id "${id}"`);
    ids.add(id);
  };
  for (const r of scene.routes ?? []) {
    unique(r.id, 'route');
    if (r.path.length < 2) say(`the route "${r.id}" needs two or more points`);
    r.path.forEach((p, i) => {
      if (!lonLatOk(p)) say(`point ${i + 1} of the route "${r.id}" is not a longitude and latitude`);
    });
    if (!(r.from < r.to)) say(`the route "${r.id}" must start (${r.from}) before it ends (${r.to})`);
    if (r.from < 0 || r.to > scene.dur + 1e-6) say(`the route "${r.id}" runs outside the scene`);
  }
  for (const m of scene.marks ?? []) {
    unique(m.id, 'mark');
    if (!lonLatOk(m.at)) say(`the mark "${m.id}" is not at a longitude and latitude`);
    if (m.from < 0 || m.from > scene.dur) say(`the mark "${m.id}" appears outside the scene`);
    if (m.to !== undefined && !(m.to > m.from)) say(`the mark "${m.id}" goes before it comes`);
  }
  for (const l of scene.lit ?? []) {
    if (l.to !== undefined && !(l.to > l.from)) say('a highlight goes before it comes');
    if (l.from < 0 || l.from > scene.dur) say('a highlight starts outside the scene');
    if ('area' in l.target) {
      const a = l.target.area;
      if (!a.id) say('a lit area has no id');
      if (a.ring.length < 3) say(`the lit area "${a.id}" needs a ring of three points or more`);
      if (![...a.ring, ...(a.border ?? []).flat()].every((p) => lonLatOk(p))) say(`a point of the lit area "${a.id}" is not a longitude and latitude`);
      if ((a.border ?? []).some((b) => b.length < 2)) say(`a border of the lit area "${a.id}" needs two points or more`);
    }
  }
  if (scene.over) castsOk(scene.over, scene.dur, say, o);
  void fx;
}

function checkCard(scene: CardScene, say: Say, o: CheckOpts): void {
  if (scene.set) checkSet(scene.set, say, o);
  const c = scene.card;
  if (!c.title && !c.lines?.length && !c.figure) say('the card says nothing (no title, lines or figure)');
  if (c.emblem) artOk(c.emblem, 'the emblem', say, o);
}

function checkSet(set: SetSpec, say: Say, o: CheckOpts): void {
  const sky = set.sky;
  if (sky.tint) pigmentOk(sky.tint, 'the sky tint', say);
  if (sky.sun && !(sky.sun.el >= -20 && sky.sun.el <= 90)) say(`the sun stands ${sky.sun.el} degrees high`);
  if (sky.moon && !(sky.moon.el >= -20 && sky.moon.el <= 90)) say(`the moon stands ${sky.moon.el} degrees high`);
  for (const [k, v] of [
    ['stars', sky.stars],
    ['clouds', sky.clouds],
  ] as const) {
    if (v !== undefined && !(v >= 0 && v <= 1)) say(`the sky's ${k} must be 0 to 1`);
  }
  if (set.ground?.tint) pigmentOk(set.ground.tint, 'the ground tint', say);
  if (set.ground?.river && !(set.ground.river.width > 0)) say('the river needs a width');
  const wobble = set.ground?.river?.wobble;
  if (wobble !== undefined && !(wobble >= 0 && wobble <= 2)) say('the river wobble is a share of its width, 0 to 2');
  if (set.fog) {
    if (!(set.fog.density >= 0 && set.fog.density <= 1)) say('the fog density must be 0 to 1');
    if (set.fog.colour) pigmentOk(set.fog.colour, 'the fog colour', say);
  }
  for (const f of set.far ?? []) {
    const id = `far-${f.kind}`;
    if (!(f.z < 0)) say(`the far layer ${f.kind} must stand behind (z below 0), not at ${f.z}`);
    artOk({ kit: id, v: f.v, seed: f.seed }, `the far layer ${f.kind}`, say, o, true);
  }
  if (set.weather) {
    const w = set.weather.amount;
    if (isKeyed(w)) w.forEach((k) => (k.v < 0 || k.v > 1) && say('the weather amount must be 0 to 1'));
    else if (typeof w === 'number' && (w < 0 || w > 1)) say('the weather amount must be 0 to 1');
  }
  if (set.light?.strength !== undefined && !(set.light.strength >= 0 && set.light.strength <= 2)) say('the light strength must be 0 to 2');
}

function castsOk(cast: readonly CastSpec[], dur: number, say: Say, o: CheckOpts): void {
  const ids = new Set<string>();
  cast.forEach((c, i) => {
    const name = c.id ? `the cast "${c.id}"` : `cast ${i + 1}`;
    if (c.id) {
      if (ids.has(c.id)) say(`two casts share the id "${c.id}"`);
      ids.add(c.id);
    }
    const art = artOk(c.art, name, say, o);
    trackOk(c.at, dur, `${name}'s place`, say);
    trackOk(c.show, dur, `${name}'s opacity`, say);
    trackOk(c.turn, dur, `${name}'s turn`, say);
    trackOk(c.grow, dur, `${name}'s growth`, say);
    trackOk(c.pose, dur, `${name}'s pose`, say);
    if (isKeyed(c.at)) c.at.forEach((k) => !vecOk(k.v, 3) && say(`${name} has a place that is not three numbers`));
    else if (!vecOk(c.at as readonly number[], 3)) say(`${name} has a place that is not three numbers`);
    if (art && c.pose !== undefined) {
      const poses = isKeyed(c.pose) ? c.pose.map((k) => k.v) : [c.pose as string];
      for (const p of poses) if (!(p in art.poses)) say(`${name}: ${art.id} has no pose "${p}" (it has ${Object.keys(art.poses).join(', ')})`);
    }
    if (c.h !== undefined && !(c.h > 0)) say(`${name} has a height of ${c.h}`);
    if (c.from !== undefined && c.to !== undefined && !(c.from < c.to)) say(`${name} goes (${c.to}) before it comes (${c.from})`);
    if ((c.from !== undefined && (c.from < 0 || c.from > dur)) || (c.to !== undefined && (c.to < 0 || c.to > dur + 1e-6))) say(`${name} comes or goes outside the scene`);
    if (c.crowd) {
      if (!(c.crowd.n >= 1) || !Number.isInteger(c.crowd.n)) say(`${name}'s crowd must be a whole number of one or more`);
      if (c.crowd.n > 2000) say(`${name}'s crowd of ${c.crowd.n} is more than the stage draws (2000)`);
      if (c.crowd.jitter !== undefined && !(c.crowd.jitter >= 0 && c.crowd.jitter <= 1)) say(`${name}'s jitter must be 0 to 1`);
      c.crowd.variants?.forEach((v, vi) => artOk(v, `${name}'s variant ${vi + 1}`, say, o));
      if (c.on === 'camera') say(`${name} is a crowd fixed to the camera`);
    }
    if (c.motion?.dir && !vecOk(c.motion.dir, 3)) say(`${name}'s motion direction is not three numbers`);
  });
}

function fxOk(list: readonly { kind: string; at?: Track<readonly [number, number, number]>; from?: number; to?: number; p?: Record<string, unknown> }[] | undefined, dur: number, say: Say, o: CheckOpts, fx: Set<string>): void {
  (list ?? []).forEach((f, i) => {
    const name = `the ${f.kind} effect (${i + 1})`;
    if (!fx.has(f.kind)) say(`there is no effect called "${f.kind}"`);
    trackOk(f.at, dur, name, say);
    if (f.from !== undefined && f.to !== undefined && !(f.from < f.to)) say(`${name} ends before it starts`);
    if ((f.from !== undefined && (f.from < 0 || f.from > dur)) || (f.to !== undefined && f.to > dur + 1e-6)) say(`${name} runs outside the scene`);
    const p = f.p ?? {};
    for (const [k, v] of Object.entries(p)) {
      if ((k === 'colour' || k === 'color' || k.endsWith('Colour')) && typeof v === 'string') pigmentOk(v, `${name}'s ${k}`, say);
    }
    if (typeof p.art === 'string') artOk({ kit: p.art }, name, say, o);
  });
}

/* ------------------------------------------------------------------ small checks */

function artOk(a: ArtRef, name: string, say: Say, o: CheckOpts, far = false): KitArt | null {
  const art = o.kit.get(a.kit);
  if (!art) {
    say(`${name} draws "${a.kit}", which is not in the kit`);
    return null;
  }
  if (far && art.kind !== 'far') say(`${name}: ${a.kit} is not a far layer`);
  if (a.pose !== undefined && !(a.pose in art.poses)) say(`${name}: ${a.kit} has no pose "${a.pose}" (it has ${Object.keys(art.poses).join(', ')})`);
  for (const [k, v] of Object.entries(a.v ?? {})) {
    const allowed = art.options?.[k];
    if (!allowed) say(`${name}: ${a.kit} has no option "${k}"`);
    else if (!allowed.includes(v)) say(`${name}: ${a.kit}'s ${k} cannot be ${String(v)} (it can be ${allowed.join(', ')})`);
  }
  return art;
}

function keysOk(keys: readonly Key<unknown>[], dur: number, name: string, say: Say): void {
  let last = -Infinity;
  keys.forEach((k, i) => {
    if (!Number.isFinite(k.t)) say(`${name}: key ${i + 1} has no time`);
    if (k.t < last) say(`${name}: key ${i + 1} at ${k.t} comes before the key before it (${last})`);
    if (k.t < 0 || k.t > dur + 1e-6) say(`${name}: key ${i + 1} at ${k.t} is outside the scene's ${dur} seconds`);
    last = k.t;
  });
}

function trackOk(track: Track<unknown> | undefined, dur: number, name: string, say: Say): void {
  if (isKeyed(track)) keysOk(track, dur, name, say);
}

function pigmentOk(name: string, what: string, say: Say): void {
  if (!isPigment(name)) say(`${what} "${name}" is not a pigment`);
}

function vecOk(v: readonly number[] | undefined, n: number): boolean {
  return Array.isArray(v) && v.length === n && v.every((x) => typeof x === 'number' && Number.isFinite(x));
}

function lonLatOk(p: readonly number[]): boolean {
  return vecOk(p, 2) && p[0] >= -180 && p[0] <= 180 && p[1] >= -90 && p[1] <= 90;
}

// every string in the story with its path, for the colour rule
function walkStrings(v: unknown, fn: (s: string, path: string) => void, path = 'story'): void {
  if (typeof v === 'string') fn(v, path);
  else if (Array.isArray(v)) v.forEach((x, i) => walkStrings(x, fn, `${path}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walkStrings(x, fn, `${path}.${k}`);
}
