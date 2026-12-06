import { TEST_PAINTS } from '../kit/testPaints';
import type { StyleId } from '../script';
import type { StyleDef } from './types';

/**
 * every style, by id. a placeholder until the styles are written (the styles builder owns this
 * folder): each one passes the frame through untouched, so the engine can run meanwhile.
 */
const PASS = 'vec4 post(vec2 uv) { return texture2D(tScene, uv); }';

function placeholder(id: StyleId, mode: keyof typeof TEST_PAINTS): StyleDef {
  return {
    id,
    about: 'a placeholder: the frame as drawn',
    paint: TEST_PAINTS[mode],
    world: { sky: 'natural', fog: true, ground: 'natural' },
    post: { frag: PASS, grain: 0.04, vignette: 0.25 },
    words: 'plain',
    frame: 'none',
    into: 'dip',
  };
}

export const STYLES: Readonly<Record<StyleId, StyleDef>> = {
  cinema: placeholder('cinema', 'silhouette'),
  'vase-black': placeholder('vase-black', 'silhouette'),
  'vase-red': placeholder('vase-red', 'flat'),
  relief: placeholder('relief', 'painted'),
  mosaic: placeholder('mosaic', 'flat'),
  'gold-mosaic': placeholder('gold-mosaic', 'painted'),
  fresco: placeholder('fresco', 'flat'),
  coin: placeholder('coin', 'painted'),
  papyrus: placeholder('papyrus', 'line'),
  ink: placeholder('ink', 'line'),
  theatre: placeholder('theatre', 'painted'),
  shadow: placeholder('shadow', 'silhouette'),
  blueprint: placeholder('blueprint', 'line'),
  stone: placeholder('stone', 'painted'),
  woodcut: placeholder('woodcut', 'line'),
};

export function styleOf(id: StyleId): StyleDef {
  return STYLES[id];
}
