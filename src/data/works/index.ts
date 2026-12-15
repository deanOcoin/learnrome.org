// every work the globe can draw, in one list. fetched with the globe, never with the first paint

import { ROADS } from './roads';
import { ROUTES } from './routes';
import { SITES } from './sites';
import { WALLS } from './walls';
import type { Work } from './types';

export type { At, LineWork, SiteWork, Stretch, Work } from './types';

export const WORKS: Work[] = [...ROADS, ...ROUTES, ...WALLS, ...SITES];
