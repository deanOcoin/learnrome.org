import type { KitArt } from '../types';
import { ANIMALS } from './animals';
import { COIN } from './emblems';
import { HOLDS } from './holds';
import { PEOPLE } from './people';
import { RIDERS } from './riders';

/**
 * people, riders, animals, what a first-person viewer holds, and the coins (kit-figures owns
 * this folder). the rulers list draws its coins with drawCoinPortrait from ./coin directly,
 * which brings in nothing else
 */
export const FIGURES: readonly KitArt[] = [...PEOPLE, ...RIDERS, ...ANIMALS, ...HOLDS, COIN];
