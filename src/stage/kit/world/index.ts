import type { KitArt } from '../types';
import { FAR } from './far';
import { NATURE } from './nature';
import { PLACES } from './places';
import { EMBLEMS, PROPS } from './props';
import { ROME } from './rome';
import { ENGINES, SHIPS } from './ships';

/** buildings, nature, ships, engines, props, emblems and the far layers (kit-world owns this folder) */
export const WORLD: readonly KitArt[] = [...ROME, ...PLACES, ...SHIPS, ...ENGINES, ...NATURE, ...PROPS, ...EMBLEMS, ...FAR];
