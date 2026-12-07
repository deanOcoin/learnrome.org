import { fig, fx } from '../../../stage/dsl';
import type { ArtRef, CameraSpec, CastSpec, FxSpec, SetSpec, Track, Vec3 } from '../../../stage/script';

/**
 * the shadow play's own pieces. the story is told as cut-outs pressed to a lit cloth at night:
 * what stands within a few metres of the cloth is sharp and black, what is held back toward the
 * lamp goes soft and pale (the shadow look's post pass does that by depth). so the puppets keep
 * to one plane near z = -1, a dark strip of ground runs along the screen's foot behind them, and
 * the scenery is held back.
 *
 * the device: Capri's cliff at night, and Sejanus as a shadow. he stands at the edge of the early
 * scenes, then grows into a huge soft shadow over Rome, a puppet held close to the lamp, until the
 * letter pulls him away from it.
 */

/** the set every scene shares: the shadow look draws no sky and no ground, only the lamp's cloth */
export const SCREEN: SetSpec = {
  sky: { preset: 'night' },
  ground: { kind: 'none' },
  fog: { density: 0 },
  light: { from: 'left' },
};

/** the eye's height in front of the screen, and the box any screen must keep */
const EYE_Y = 1.35;
export const KEEP = [7.2, 3.6] as const;

/** a camera that drifts across the screen from one look point to another */
export function drift(from: Vec3, to: Vec3, t1: number, o: { fov?: number; keep?: readonly [number, number]; y?: number } = {}): CameraSpec {
  const y = o.y ?? EYE_Y;
  return {
    keys: [
      { t: 0, v: { pos: [from[0], y, from[2] + 11.6], look: from, fov: o.fov ?? 34 } },
      { t: t1, v: { pos: [to[0], y, to[2] + 11.6], look: to, fov: o.fov ?? 34 }, ease: 'inOut' },
    ],
    keep: o.keep ?? KEEP,
  };
}

/**
 * the strip of ground along the foot of the screen, three tiles wide (each 30.6 m), its line at
 * y. it hangs just behind the puppets, so their feet sink into it rather than float over its
 * edge; the same drawing again below it, so a tall phone sees no bottom edge
 */
export function ground(edge: 'rock' | 'floor' | 'sea' | 'grass' = 'rock', z = -2.6, seed = 1, y = 0, roll = false): CastSpec[] {
  const art: ArtRef = { kit: 'tiberius-ground', v: { edge }, seed, ...(roll ? { pose: 'roll' } : {}) };
  return [0, -8.2].flatMap((dy, k) => [-30.4, 0, 30.4].map((dx) => fig(art, [dx, y + dy, z - k * 0.05], { flat: true })));
}

/** the moon, a disc cut out of the night, held a little back from the cloth so its edge is soft */
export function moon(at: Vec3 = [-9, 9, -30], h = 2.4): CastSpec {
  return fig('tiberius-moon', at, { h, flat: true });
}

/** Capri's headland with the villa on its top; facing left puts the sheer face on the left */
export function capri(at: Vec3, h: number, o: { face?: 1 | -1; lit?: boolean; tower?: 'standing' | 'fallen' | 'none'; burn?: boolean } = {}): CastSpec {
  return fig(
    { kit: 'tiberius-capri', v: { lit: o.lit ?? true, tower: o.tower ?? 'standing' }, ...(o.burn === false ? {} : { pose: 'burn' }) },
    at,
    { h, flat: true, face: o.face ?? -1 },
  );
}

/**
 * the mainland far across the water, held back toward the lamp: soft and pale, its foot lost in
 * the light. two ridges, the nearer a little darker
 */
export function hillsFar(x = -40, o: { seed?: number } = {}): CastSpec[] {
  const s = o.seed ?? 3;
  return [
    fig({ kit: 'far-hills', seed: s }, [x, -6, -420], { h: 70 }),
    fig({ kit: 'far-mountains', seed: s + 2 }, [x - 120, -20, -900], { h: 160 }),
  ];
}

/** the galley kept ready under the cliff (Suetonius, Tiberius 65), riding at anchor with a lamp lit */
export function galley(x: number, from?: number): [CastSpec, FxSpec] {
  return [
    fig({ kit: 'liburnian', v: { sail: false } }, [x, -0.02, -1.75], { h: 2.1, face: -1, flat: true, motion: { kind: 'float', speed: 0.14, amount: 0.035 }, ...(from !== undefined ? { from } : {}) }),
    fx('glow', [x + 1.25, 1.05, -1.7], { size: 0.55, colour: 'fire', strength: 0.9, flicker: 0.4 }),
  ];
}

/** a row of rolling waves along the screen's foot */
export function waves(z: number, y = -0.35, h = 0.9, from = -20, n = 6, seed = 3, face: 1 | -1 = 1): CastSpec[] {
  const w = h * 6 * 0.98;
  return Array.from({ length: n }, (_, i) => fig({ kit: 'wave', seed: seed + (i % 3) }, [from + i * w, y, z], { pose: 'roll', h, face, flat: true }));
}

/** Tiberius: lean, clean-shaven, old by the time he rules; laurel when he is emperor */
export const TIBERIUS: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'laurel', age: 'old', beard: 'none', seat: 'none' }, seed: 14 };
export const AUGUSTUS: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'laurel', age: 'old', beard: 'none', seat: 'curule' }, seed: 27 };

/** Sejanus, prefect of the guard: a soldier's helmet among the togas */
export const SEJANUS: ArtRef = { kit: 'general', v: { helmet: true, beard: 'none' }, seed: 31 };

/**
 * Sejanus as a shadow: a huge figure held back toward the lamp, soft and pale behind the scene.
 * feet well below the screen's foot, his head high over the puppets (the drawing's box leaves room
 * over the head for a raised sword: the head stands at about 0.72 of h above the feet)
 */
export function shadowOf(x: number, o: { h?: number; z?: number; foot?: number; grow?: Track<number>; show?: Track<number>; face?: 1 | -1; pose?: string } = {}): CastSpec {
  const z = o.z ?? -260;
  const h = o.h ?? 150;
  return fig({ ...SEJANUS, ...(o.pose ? { pose: o.pose } : {}) }, [x, o.foot ?? -h * 0.46, z], {
    h,
    flat: true,
    face: o.face ?? -1,
    ...(o.grow !== undefined ? { grow: o.grow } : {}),
    ...(o.show !== undefined ? { show: o.show } : {}),
  });
}

/** a torch on its stand, and the light it throws */
export function torch(at: Vec3, seed = 1): [CastSpec, FxSpec] {
  return [
    fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed }, at, { h: 2.1 }),
    fx('glow', [at[0], 2, at[2]], { size: 2.2, colour: 'fire', strength: 0.7, flicker: 0.5 }),
  ];
}
