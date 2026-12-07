import { fig } from '../../../stage/dsl';
import type { ArtRef, CastSpec, SetSpec, Vec2 } from '../../../stage/script';

/**
 * the story's look: a Greek book roll, painted. Julian wrote in Greek all his life (letters,
 * speeches, hymns, a satire on his own beard), so his story is told on his pages: columns of his
 * writing stand beside the pictures (src/stage/kit/extra/julian.ts), and the camera reads along
 * the roll from one picture to the next. the people are the same drawings everywhere.
 */

/** the boy of 337 and his half-brother */
export const BOY: ArtRef = { kit: 'child', seed: 5 };
export const GALLUS: ArtRef = { kit: 'child', seed: 11 };
/** the student among the philosophers, in a student's light cloak */
export const STUDENT: ArtRef = { kit: 'scholar', seed: 6 };
/** Caesar in Gaul, on horseback */
export const RIDER: ArtRef = { kit: 'rider-emperor', v: { beard: 'short', crown: 'none' }, seed: 6 };
/** the emperor, with the philosopher's beard and the pearl diadem */
export const JULIAN: ArtRef = { kit: 'emperor', v: { dress: 'robe', crown: 'diadem', beard: 'full', age: 'grown', seat: 'none' }, seed: 6 };
/** the army of the 350s */
export const SOLDIERS: ArtRef[] = [
  { kit: 'guard-late', seed: 3 },
  { kit: 'guard-late', v: { shield: 'egyptian-blue' }, seed: 4 },
  { kit: 'legionary', v: { era: 'late' }, seed: 5 },
  { kit: 'guard-late', v: { shield: 'ochre' }, seed: 6 },
  { kit: 'legionary', v: { era: 'late', carry: 'draco' }, seed: 7 },
];
/** n faces in a crowd, each its own drawing */
export function people(n: number, from = 0, kit = 'crowd-person'): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ kit, seed: from + i + 1 }));
}

/** the sheet: the papyrus look draws no sky and no shadows, so a plain set serves every picture */
export function sheet(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'noon' }, ground: { kind: 'sand' }, fog: { density: 0.12 }, light: { from: 'left', strength: 0.9 }, ...more };
}

/**
 * a column of his writing standing on the sheet beside a picture, h metres tall (0.62 as wide),
 * its foot at y. a letter is a column with its greeting and farewell set apart
 */
export function column(x: number, z: number, h: number, seed: number, more: { y?: number; letter?: boolean } = {}): CastSpec {
  return fig({ kit: 'julian-script', v: { shape: more.letter ? 'letter' : 'column' }, seed }, [x, more.y ?? 0, z], { h, flat: true });
}


// places, lon and lat
export const CONSTANTINOPLE: Vec2 = [28.98, 41.01];
export const MEDIOLANUM: Vec2 = [9.19, 45.46];
export const VIENNA: Vec2 = [4.87, 45.52];
export const REMI: Vec2 = [4.03, 49.26];
export const ARGENTORATUM: Vec2 = [7.75, 48.58];
export const LUTETIA: Vec2 = [2.35, 48.85];
export const SIRMIUM: Vec2 = [19.61, 44.97];
export const NAISSUS: Vec2 = [21.9, 43.32];
export const ANTIOCH: Vec2 = [36.16, 36.2];
export const TARSUS: Vec2 = [34.9, 36.92];
export const MOPSUCRENAE: Vec2 = [34.75, 37.25];
export const CARRHAE: Vec2 = [39.03, 36.87];
export const CTESIPHON: Vec2 = [44.58, 33.09];
export const SAMARRA: Vec2 = [43.82, 34.2];
export const NISIBIS: Vec2 = [41.22, 37.07];
export const SINGARA: Vec2 = [41.86, 36.33];
