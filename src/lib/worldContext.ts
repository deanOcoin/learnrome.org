// the world layer arrives with the globe chunk; panels that describe it read it from here
import { createContext, useContext } from 'react';
import type { World } from '../globe/world';

export const WorldContext = createContext<World | null>(null);

export function useWorld(): World | null {
  return useContext(WorldContext);
}
