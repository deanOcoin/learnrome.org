import type { KitArt } from '../types';
import { ANIMALS } from './animals';
import { COIN } from './emblems';
import { FRONT } from './front';
import { HOLDS } from './holds';
import { PEOPLE } from './people';
import { RIDERS } from './riders';

/**
 * people (in profile, and face on), riders, animals, what a first-person viewer holds, and the coins (kit-figures owns
 * this folder). the rulers list draws its coins with drawCoinPortrait from ./coin directly,
 * which brings in nothing else
 */
export const FIGURES: readonly KitArt[] = [...PEOPLE, ...FRONT, ...RIDERS, ...ANIMALS, ...HOLDS, COIN];
