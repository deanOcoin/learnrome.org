import type { StyleId } from '../script';
import { COIN, RELIEF, STONE } from './looks/carved';
import { BLUEPRINT, INK, PAPYRUS, WOODCUT } from './looks/drawn';
import { CINEMA, SHADOW, THEATRE } from './looks/film';
import { VASE_BLACK, VASE_RED } from './looks/pottery';
import { GOLD_MOSAIC, MOSAIC } from './looks/tiles';
import { FRESCO } from './looks/wall';
import type { StyleDef } from './types';

/**
 * every style, by id: what the kit draws with in it (paint), what the world is (a sky or a flat
 * field, fog, a ground), the finishing pass (post, run by buildPostShader in post.ts), how the
 * captions look, the frame the pass draws and the style's own transition.
 *
 * colours come only from the pigments table (src/stage/paint/pigments.ts), by name.
 */
export const STYLES: Readonly<Record<StyleId, StyleDef>> = {
  cinema: CINEMA,
  'vase-black': VASE_BLACK,
  'vase-red': VASE_RED,
  relief: RELIEF,
  mosaic: MOSAIC,
  'gold-mosaic': GOLD_MOSAIC,
  fresco: FRESCO,
  coin: COIN,
  papyrus: PAPYRUS,
  ink: INK,
  theatre: THEATRE,
  shadow: SHADOW,
  blueprint: BLUEPRINT,
  stone: STONE,
  woodcut: WOODCUT,
};

/** in the order the lab shows them: the ancient objects first, then the lit and drawn looks */
export const STYLE_IDS: readonly StyleId[] = [
  'vase-black',
  'vase-red',
  'relief',
  'mosaic',
  'gold-mosaic',
  'fresco',
  'coin',
  'stone',
  'papyrus',
  'ink',
  'woodcut',
  'blueprint',
  'theatre',
  'shadow',
  'cinema',
];

export function styleOf(id: StyleId): StyleDef {
  return STYLES[id];
}

export { buildPostShader } from './post';
export { frameInsets } from './frame';
export type { Insets } from './frame';
export type { PostOpts, PostShader } from './post';
