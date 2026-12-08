import { describe, expect, it } from 'vitest';
import { demoStory, DEMO_SKIES } from '../demo/demo';
import '../fx/builtin';
import { FX_KINDS } from '../fx/kinds';
import { registeredFx } from '../fx/registry';
import { KIT, loadAllArts } from '../kit';
import type { CameraSpec, TransitionKind } from '../script';
import { STYLES } from '../styles';
import { checkStory } from '../timeline/check';
import { Adapt } from './adapt';
import { applyView, holdLift, lensShift, viewAt } from './camera';
import { crowdGap, layoutCrowd, walkedAt, walkPath } from './cast';
import { css, mix, pig } from './colour';
import { bucket, Sprites } from './sprites';
import { SceneRig, type Env } from './build';
import { PerspectiveCamera, type WebGLRenderer } from 'three';
import type { StageScene } from '../script';

const DEG = Math.PI / 180;

// the demo plays whatever the kit holds, so it is tested against all of it, the stories' own drawings too
await loadAllArts();

describe('crowds', () => {
  it('lays out every copy, the same way every time, far ones first', () => {
    const a = layoutCrowd({ n: 300, rows: 6, seed: 4 }, { w: 0.8, h: 1.8, face: 1, motion: 'march', variants: 0, kind: 'figure' });
    const b = layoutCrowd({ n: 300, rows: 6, seed: 4 }, { w: 0.8, h: 1.8, face: 1, motion: 'march', variants: 0, kind: 'figure' });
    expect(a.length).toBe(300);
    expect(a).toEqual(b);
    for (let i = 1; i < a.length; i++) expect(a[i].z).toBeGreaterThanOrEqual(a[i - 1].z);
  });
  it('centres a block on the cast\'s place, ranks about 0.9 m apart whatever the spear adds', () => {
    const c = layoutCrowd({ n: 100, rows: 4, jitter: 0, seed: 1 }, { w: 6.8, h: 6.8, face: 1, variants: 0, kind: 'figure' });
    const xs = c.map((p) => p.x);
    const zs = c.map((p) => p.z);
    expect(Math.abs((Math.min(...xs) + Math.max(...xs)) / 2)).toBeLessThan(1e-9);
    expect(Math.abs((Math.min(...zs) + Math.max(...zs)) / 2)).toBeLessThan(1e-9);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(24 * 0.9, 6);
    expect(crowdGap({ n: 10 }, { w: 6.8, h: 6.8, kind: 'figure' })).toEqual([0.9, 1.2]);
    expect(crowdGap({ n: 10, gap: [2, 3] }, { w: 1, h: 1, kind: 'figure' })).toEqual([2, 3]);
  });
  it('keeps step on the march, walks to its own beat otherwise', () => {
    const march = layoutCrowd({ n: 50, seed: 2 }, { w: 1, h: 1.8, face: 1, motion: 'march', variants: 0, kind: 'figure' });
    const walk = layoutCrowd({ n: 50, seed: 2 }, { w: 1, h: 1.8, face: 1, motion: 'walk', variants: 0, kind: 'figure' });
    expect(Math.max(...march.map((c) => Math.abs(c.ph)))).toBeLessThanOrEqual(0.03);
    expect(Math.max(...walk.map((c) => c.ph)) - Math.min(...walk.map((c) => c.ph))).toBeGreaterThan(0.5);
    expect(march.every((c) => c.flip === 1)).toBe(true);
  });
  it('turns some of a scattered crowd the other way, and spreads variants', () => {
    const c = layoutCrowd({ n: 60, shape: 'scatter', seed: 3 }, { w: 1, h: 1.8, face: 1, variants: 3, kind: 'figure' });
    expect(c.some((x) => x.flip === -1)).toBe(true);
    expect(new Set(c.map((x) => x.variant))).toEqual(new Set([0, 1, 2]));
    expect(layoutCrowd({ n: 5 }, { w: 1, h: 1, face: 1, variants: 0 }).every((x) => x.variant === -1)).toBe(true);
  });
  it('makes columns, wedges, arcs and lines', () => {
    for (const shape of ['column', 'wedge', 'arc', 'line'] as const) {
      expect(layoutCrowd({ n: 37, shape, seed: 5 }, { w: 1, h: 1.8, face: 1, variants: 0, kind: 'figure' }).length).toBe(37);
    }
    const line = layoutCrowd({ n: 9, shape: 'line', jitter: 0 }, { w: 1, h: 1.8, face: 1, variants: 0, kind: 'figure' });
    expect(new Set(line.map((c) => c.z)).size).toBe(1);
  });
});

describe('the camera', () => {
  const cam: CameraSpec = { keys: [{ t: 0, v: { pos: [0, 2, 20], look: [0, 2, 0], fov: 40 } }] };
  it('draws the field of view it was given at 16:9', () => {
    expect(viewAt(cam, 0, { aspect: 16 / 9, calm: true }).vfov).toBeCloseTo(40, 6);
    expect(viewAt(cam, 0, { aspect: 2.2, calm: true }).vfov).toBeCloseTo(40, 6);
  });
  it('widens on an upright phone to keep the middle 60% of the 16:9 width', () => {
    const v = viewAt(cam, 0, { aspect: 9 / 19.5, calm: true });
    const d = 20;
    const want = 0.6 * 2 * d * Math.tan(20 * DEG) * (16 / 9);
    const got = 2 * d * Math.tan((v.vfov * DEG) / 2) * (9 / 19.5);
    expect(got).toBeCloseTo(want, 4);
    expect(v.holdScale).toBeLessThan(1);
  });
  it('keeps a keep box it is given, on any screen', () => {
    const k: CameraSpec = { ...cam, keep: [30, 12] };
    for (const aspect of [16 / 9, 1, 9 / 19.5]) {
      const v = viewAt(k, 0, { aspect, calm: true });
      // on the narrowest screen the camera may have stepped back rather than widen past 100 degrees
      const dist = Math.hypot(v.pos[0] - v.look[0], v.pos[1] - v.look[1], v.pos[2] - v.look[2]);
      expect(v.vfov).toBeLessThanOrEqual(100 + 1e-9);
      const h = 2 * dist * Math.tan((v.vfov * DEG) / 2);
      expect(h * aspect).toBeGreaterThanOrEqual(30 - 1e-6);
      expect(h).toBeGreaterThanOrEqual(12 - 1e-6);
    }
  });
  it('keeps a keep box inside the look\'s frame, and leaves the default box as it was', () => {
    const k: CameraSpec = { ...cam, keep: [12, 4] };
    const aspect = 9 / 19.5;
    const v = viewAt(k, 0, { aspect, calm: true, side: 0.27 });
    const dist = Math.hypot(v.pos[0] - v.look[0], v.pos[1] - v.look[1], v.pos[2] - v.look[2]);
    // what the frame leaves of the width still holds the whole box
    expect(2 * dist * Math.tan((v.vfov * DEG) / 2) * aspect * (1 - 0.27)).toBeGreaterThanOrEqual(12 - 1e-6);
    expect(viewAt(cam, 0, { aspect, calm: true, side: 0.27 }).vfov).toBeCloseTo(viewAt(cam, 0, { aspect, calm: true }).vfov, 9);
  });
  it('moves a rider the same way at the same time, and not at all when calm', () => {
    const r: CameraSpec = { ...cam, rig: { kind: 'gallop' }, shake: 0.5 };
    const a = viewAt(r, 3.21, { aspect: 16 / 9, calm: false });
    const b = viewAt(r, 3.21, { aspect: 16 / 9, calm: false });
    expect(a).toEqual(b);
    expect(Math.abs(a.oy) + Math.abs(a.pitch)).toBeGreaterThan(0);
    const c = viewAt(r, 3.21, { aspect: 16 / 9, calm: true });
    expect([c.ox, c.oy, c.pitch, c.yaw, c.holdY]).toEqual([0, 0, 0, 0, 0]);
  });
  it('slides the lens only on screens taller than wide', () => {
    expect(lensShift(16 / 9)).toBe(0);
    expect(lensShift(1)).toBe(0);
    expect(lensShift(9 / 19.5)).toBeGreaterThan(0.05);
    expect(lensShift(0.2)).toBeLessThanOrEqual(0.24);
  });
});

describe('the pixel ratio', () => {
  it('steps down after a run of slow frames and back up after a long smooth run', () => {
    const a = new Adapt(2, 2, 1, 0);
    let t = 3000;
    let changed = false;
    for (let i = 0; i < 60 && !changed; i++) {
      t += i < 12 ? 16.7 : 45;
      changed = a.frame(t, 2, false);
    }
    expect(changed).toBe(true);
    expect(a.dpr).toBe(1.75);
    t += 600;
    for (let i = 0; i < 400; i++) {
      t += 16.7;
      a.frame(t, 2, false);
    }
    expect(a.dpr).toBe(2);
  });
  it('does not count busy frames or pauses', () => {
    const a = new Adapt(2, 2, 1, 0);
    let t = 3000;
    for (let i = 0; i < 100; i++) {
      t += 60;
      a.frame(t, 2, true);
    }
    expect(a.dpr).toBe(2);
    for (let i = 0; i < 100; i++) {
      t += 400;
      a.frame(t, 2, false);
    }
    expect(a.dpr).toBe(2);
  });
  it('caps a phone at 1.5', () => {
    expect(new Adapt(3, 1.5).dpr).toBe(1.5);
    expect(new Adapt(1, 2).dpr).toBe(1);
  });
});

describe('textures and colours', () => {
  it('draws at the smallest size step at or above what the screen needs', () => {
    expect(bucket(10)).toBe(32);
    expect(bucket(100)).toBe(128);
    expect(bucket(129)).toBe(160);
    expect(bucket(5000)).toBe(1024);
    expect(bucket(1500, 2048)).toBe(1536);
  });
  it('reads pigments as drawn, with no colour management', () => {
    expect(css('#ff8000')).toEqual([1, 128 / 255, 0]);
    expect(css('rgb(255, 0, 51)')).toEqual([1, 0, 0.2]);
    expect(pig('night')).toEqual(css('#0c1424'));
    expect(mix([0, 0, 0], [1, 1, 1], 0.25)).toEqual([0.25, 0.25, 0.25]);
  });
});

describe('effects', () => {
  it('registers every effect checkStory knows, and only those', () => {
    expect(new Set(registeredFx())).toEqual(new Set(FX_KINDS));
  });
});

describe('the demo', () => {
  const story = demoStory();
  it('passes checkStory, but for drawings the kit has not drawn yet', () => {
    const problems = checkStory(story, { kit: KIT, styles: Object.keys(STYLES), fx: FX_KINDS }).filter(
      (p) => !/not in the kit|test-post has no pose|test-block has no pose/.test(p),
    );
    expect(problems).toEqual([]);
  });
  it('shows every sky, every transition, three looks, a globe beat and a card', () => {
    const skies = new Set(story.scenes.flatMap((s) => (s.kind === 'stage' ? [s.set.sky.preset] : s.kind === 'card' && s.set ? [s.set.sky.preset] : [])));
    for (const p of DEMO_SKIES) expect(skies.has(p), p).toBe(true);
    const into = new Set(story.scenes.map((s) => s.into?.kind).filter(Boolean) as TransitionKind[]);
    for (const k of ['cut', 'dip', 'fade', 'wipe', 'iris', 'ink', 'flash', 'turn'] as const) expect(into.has(k), k).toBe(true);
    expect(new Set(story.scenes.map((s) => s.style ?? story.style)).size).toBeGreaterThanOrEqual(3);
    expect(story.scenes.some((s) => s.kind === 'globe' && (s.over?.length ?? 0) > 0)).toBe(true);
    expect(story.scenes.some((s) => s.kind === 'card')).toBe(true);
    expect(story.scenes.some((s) => s.kind === 'stage' && s.cast.some((c) => (c.crowd?.n ?? 0) >= 300 && c.motion?.kind === 'march'))).toBe(true);
    expect(story.scenes.some((s) => s.kind === 'stage' && !!s.camera.rig)).toBe(true);
  });
});

describe('texture budgets', () => {
  // planning and asking need no gpu: only building a texture does
  const renderer = { capabilities: { getMaxAnisotropy: () => 1 }, initTexture: () => undefined } as unknown as WebGLRenderer;
  const gallop = (): StageScene => {
    const s = demoStory().scenes.find((x): x is StageScene => x.kind === 'stage' && !!x.camera.rig?.hold?.length);
    if (!s) throw new Error('the demo has no first-person scene');
    return s;
  };
  const rig = (sprites: Sprites, budget: number, pxH: number, user = 1) => {
    const env: Env = { sprites, user, budget, holdBudget: 40e6, small: false, reduced: false, renderer, pxH, aspect: 16 / 9, seed: 7, style: (id) => STYLES[id] };
    return new SceneRig(env, gallop(), 3, 'cinema');
  };

  it('sizes a request without making it, and keeps a held drawing inside its own budget', () => {
    const sprites = new Sprites(renderer, 4096, 2048, 64e6);
    const art = KIT.get('hold-reins');
    if (!art) return;
    const req = { art, pose: 'gallop', paint: STYLES.cinema.held ?? STYLES.cinema.paint, paintId: 'cinema:held', light: 1 as const, px: 1000 };
    const free = sprites.plan(req);
    const held = sprites.plan({ ...req, budget: 18e6 });
    expect(free.bytes).toBeLessThanOrEqual(64e6);
    expect(held.bytes).toBeLessThanOrEqual(18e6);
    expect(held.px).toBeLessThan(free.px);
    expect(sprites.size).toBe(0);
  });

  it('draws a scene’s textures smaller, the biggest first, until they fit its budget', () => {
    const roomy = new Sprites(renderer, 4096, 2048, 64e6);
    const a = rig(roomy, 1e12, 2160);
    const need = roomy.bytesOf(1);
    expect(a.cap).toBe(Infinity);
    const tight = new Sprites(renderer, 4096, 2048, 64e6);
    const budget = need / 3;
    const b = rig(tight, budget, 2160);
    expect(b.cap).toBeLessThan(2048);
    expect(tight.bytesOf(1)).toBeLessThanOrEqual(budget);
    // nothing is dropped, only drawn smaller
    expect(tight.size).toBe(roomy.size);
    a.dispose();
    b.dispose();
    expect(roomy.size + tight.size).toBe(0);
  });

  it('gives a held drawing a lit paint in the silhouette looks, so its hands and reins read', () => {
    for (const id of ['cinema', 'shadow', 'vase-black'] as const) {
      const held = STYLES[id].held;
      expect(held, id).toBeDefined();
      expect(held!.mode, id).not.toBe('silhouette');
      // the reins, the mane and the hands are told apart
      expect(new Set([held!.roles.leather, held!.roles.dark, held!.roles.skin]).size, id).toBeGreaterThan(1);
    }
  });
});


describe('a walker moved by keys', () => {
  it('has walked as far as the keys have carried it: half way at the middle of an eased walk, all of it at the end', () => {
    const p = walkPath([
      { t: 0, v: [0, 0, 0] },
      { t: 10, v: [6, 0, 0] },
    ])!;
    expect(p).not.toBeNull();
    expect(walkedAt(p, 5)).toBeCloseTo(3, 2);
    expect(walkedAt(p, 10)).toBeCloseTo(6, 3);
    expect(walkedAt(p, 99)).toBeCloseTo(6, 3);
    expect(walkedAt(p, -2)).toBe(0);
    // eased in: the first second covers far less than a tenth of the way, so the feet step slowly too
    expect(walkedAt(p, 1)).toBeLessThan(0.1);
    expect(p.pace).toBeCloseTo(0.6, 1);
  });
  it('keeps its walking pace apart from where it stands still', () => {
    const p = walkPath([
      { t: 0, v: [0, 0, 0] },
      { t: 4, v: [4, 0, 0], ease: 'linear' },
      { t: 12, v: [4, 0, 0] },
    ])!;
    expect(p.pace).toBeCloseTo(1, 1);
    expect(walkedAt(p, 8)).toBeCloseTo(4, 3);
  });
  it('is no path at all when keyed to stay where it is (a chariot galloping in place on a coin)', () => {
    expect(
      walkPath([
        { t: 0, v: [0.2, 0.3, 0] },
        { t: 13, v: [0.2, 0.3, 0] },
      ])
    ).toBeNull();
    expect(walkPath([0, 0, 0])).toBeNull();
  });
});

describe('what the viewer holds', () => {
  it('has room under it for the most each rig lifts it: a boat most among the slow ones, a stand next to none', () => {
    expect(holdLift('boat')).toBeGreaterThan(0.025);
    expect(holdLift('stand')).toBeLessThan(0.01);
    expect(holdLift('gallop')).toBeGreaterThan(holdLift('ride'));
    expect(holdLift('boat', 0.5)).toBeCloseTo(holdLift('boat') / 2, 6);
    expect(holdLift('walk', 0)).toBe(0);
  });
  it('the lens slides on an upright screen unless the scene asks for none (a coin, an emblem)', () => {
    const v = viewAt({ keys: [{ t: 0, v: { pos: [0, 1.7, 12], look: [0, 1.7, 0] } }] }, 0, { aspect: 0.46, calm: true });
    const cam = new PerspectiveCamera();
    applyView(cam, v, 0.46);
    expect(cam.projectionMatrix.elements[9]).toBeCloseTo(lensShift(0.46), 6);
    applyView(cam, v, 0.46, 0);
    expect(cam.projectionMatrix.elements[9]).toBe(0);
  });
});
