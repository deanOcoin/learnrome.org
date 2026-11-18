// every authored world module. the build compiles these, the app never imports
// them directly (see src/data/world/generated/)

import type { WorldModule } from '../types';
import * as europeWest from './europe-west';
import * as europeEast from './europe-east';
import * as nearEast from './near-east';
import * as arabiaHorn from './arabia-horn';
import * as africa from './africa';
import * as centralAsia from './central-asia';
import * as southAsia from './south-asia';
import * as eastAsia from './east-asia';
import * as americasOceania from './americas-oceania';
import * as romanWest from './roman-west';
import * as romanEast from './roman-east';

export const WORLD_MODULES: Record<string, WorldModule> = {
  'europe-west': europeWest,
  'europe-east': europeEast,
  'near-east': nearEast,
  'arabia-horn': arabiaHorn,
  africa,
  'central-asia': centralAsia,
  'south-asia': southAsia,
  'east-asia': eastAsia,
  'americas-oceania': americasOceania,
  'roman-west': romanWest,
  'roman-east': romanEast,
};
