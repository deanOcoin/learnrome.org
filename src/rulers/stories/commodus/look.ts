import { fig } from '../../../stage/dsl';
import type { ArtRef, CastSpec, SetSpec, Vec2 } from '../../../stage/script';

/**
 * the story's look: a gladiator mosaic, the kind Roman floors were laid with from Libya to the
 * Moselle (Zliten, Nennig): figures on pale sand under a pale sky, outlined in dark stones, the
 * beasts running among them. the arena scenes keep to that ground; the ostrich runs through the
 * story from the first picture to Dio's seat. Commodus is one drawing throughout
 * (src/stage/kit/extra/commodus.ts), in the dress of each part of his life.
 */

export const ROME: Vec2 = [12.48, 41.9];
export const VINDOBONA: Vec2 = [16.37, 48.21];
export const SIRMIUM: Vec2 = [19.61, 44.97];
export const AQUILEIA: Vec2 = [13.37, 45.77];
export const CARNUNTUM: Vec2 = [16.87, 48.11];

/** the emperor in the dress of each part of his life */
export const HERCULES: ArtRef = { kit: 'commodus-emperor', v: { dress: 'lion', holds: 'club' }, seed: 1 };
export const HUNTER: ArtRef = { kit: 'commodus-emperor', v: { dress: 'tunic', holds: 'bow' }, seed: 1 };
export const SECUTOR: ArtRef = { kit: 'commodus-emperor', v: { dress: 'secutor', holds: 'none' }, seed: 1 };
export const WITH_HEAD: ArtRef = { kit: 'commodus-emperor', v: { dress: 'tunic', holds: 'ostrich' }, seed: 1 };
export const AT_EASE: ArtRef = { kit: 'commodus-emperor', v: { dress: 'tunic', holds: 'cup' }, seed: 1 };
export const NARCISSUS: ArtRef = { kit: 'commodus-emperor', v: { dress: 'athlete', holds: 'none' }, seed: 5 };
export const MARCIA: ArtRef = { kit: 'woman', v: { empress: true }, seed: 19 };

/** the arena on a bright day: pale sand and a pale sky, the ground of a gladiator mosaic */
export function arena(more: Partial<SetSpec> = {}): SetSpec {
  return {
    sky: { preset: 'noon', sun: { az: -35, el: 40 }, clouds: 0.1 },
    ground: { kind: 'sand', tint: 'tessera-cream' },
    fog: { density: 0.1 },
    light: { from: 'left', strength: 1.05 },
    ...more,
  };
}

/** the far side of the amphitheatre: its tiers, the senators' row on the podium, the emperor's box; shade darkens the tiers */
export function cavea(z: number, x = 0, seed = 3, box = true, shade = false): CastSpec {
  return fig({ kit: 'commodus-cavea', v: { box, shade }, seed }, [x, 0, z], { flat: true });
}

/** a room of the palace at night: lamplight, a marble floor */
export function night(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'interior' }, ground: { kind: 'marble', tint: 'tessera-grey' }, fog: { density: 0.34 }, light: { from: 'right', strength: 0.85 }, ...more };
}
