import { fig } from '../../../stage/dsl';
import type { ArtRef, CastSpec, SetSpec, Vec2 } from '../../../stage/script';

/**
 * the story's look: an Egyptian painting on papyrus. the scenes are laid out as a painter lays out
 * a wall, in registers: bands of colour (src/stage/kit/extra/cleopatra.ts) rule the picture into
 * rows, the figures stand on them in profile, and the camera mostly reads along a row, square on,
 * as a reader unrolls a papyrus. the people are the same drawings everywhere.
 */

export const CLEO_SEATED: ArtRef = { kit: 'woman', v: { queen: true, crown: 'uraeus', seat: 'throne' }, seed: 7 };
export const CAESAR: ArtRef = { kit: 'general', v: { helmet: false, beard: 'none' }, seed: 4 };
export const ANTONY: ArtRef = { kit: 'general', v: { helmet: false, beard: 'short' }, seed: 9 };
export const MAID: ArtRef = { kit: 'woman', v: { veil: true }, seed: 22 };

/** a Ptolemy as the temple walls paint him */
export const king = (seed: number, more: Record<string, string> = {}): ArtRef => ({ kit: 'cleopatra-pharaoh', v: { as: 'king', ...more }, seed });
export const queen = (more: Record<string, string> = {}): ArtRef => ({ kit: 'cleopatra-pharaoh', v: { as: 'queen', ...more }, seed: 7 });

/** the wall: the papyrus look draws no sky and no shadows, so a plain set with a low fog serves every room */
export function wall(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'noon' }, ground: { kind: 'sand' }, fog: { density: 0.12 }, light: { from: 'left', strength: 0.9 }, ...more };
}

/**
 * a band ruling the wall into registers, tiled from x0 to x1 with its top at y: blocks, water,
 * sky or ground. h is the band's height (it tiles at eight times that)
 */
export function band(kind: 'blocks' | 'water' | 'sky' | 'ground', y: number, z: number, x0: number, x1: number, h = 0.5): CastSpec[] {
  const w = h * 8;
  const n = Math.max(1, Math.ceil((x1 - x0) / w));
  return Array.from({ length: n }, (_, i) => fig({ kit: 'cleopatra-band', v: { kind } }, [x0 + w / 2 + i * w, y - h, z], { h, flat: true }));
}

/** a row of figures standing on one line, each its own drawing, spaced evenly */
export function row(arts: readonly ArtRef[], x0: number, gap: number, y: number, z: number, more: Partial<CastSpec> = {}): CastSpec[] {
  return arts.map((a, i) => fig(a, [x0 + i * gap, y, z], { flat: true, ...more }));
}

// places, lon and lat
export const ALEXANDRIA: Vec2 = [29.91, 31.21];
export const PELUSIUM: Vec2 = [32.55, 31.04];
export const ASCALON: Vec2 = [34.55, 31.67];
export const PHARSALUS: Vec2 = [22.38, 39.3];
export const TARSUS: Vec2 = [34.89, 36.92];
export const PHILIPPI: Vec2 = [24.28, 41.01];
export const ACTIUM: Vec2 = [20.77, 38.96];
export const ROME: Vec2 = [12.48, 41.9];
