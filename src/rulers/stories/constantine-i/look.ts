import type { ArtRef, LitSpec, Vec2 } from '../../../stage/script';

/**
 * what the chapters share: Constantine as the kit draws him at each age, the soldiers of the late
 * army, the places on the globe, and the lands each emperor held, for the globe's highlights.
 */

// clean-shaven all his life, a heavy jaw and a hooked nose, as his coins show him
export const CONSTANTINE_YOUNG: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'none', beard: 'none', age: 'young' }, seed: 7 };
export const CONSTANTINE: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'laurel', beard: 'none', age: 'grown' }, seed: 7 };
// after 324 the diadem, and the long robe of the court
export const CONSTANTINE_LATE: ArtRef = { kit: 'emperor', v: { dress: 'robe', crown: 'diadem', beard: 'none', age: 'grown' }, seed: 7 };

export const SOLDIER: ArtRef = { kit: 'legionary', v: { era: 'late' } };
export const DRACO: ArtRef = { kit: 'legionary', v: { era: 'late', carry: 'draco' } };
export const STANDARD: ArtRef = { kit: 'legionary', v: { era: 'late', carry: 'vexillum' } };
// the guard with the sign on his shield
export const GUARD: ArtRef = { kit: 'guard-late' };

/* ------------------------------------------------------------------ places, lon and lat */

export const YORK: Vec2 = [-1.08, 53.96];
export const TRIER: Vec2 = [6.64, 49.75];
export const NICOMEDIA: Vec2 = [29.92, 40.77];
export const ROME: Vec2 = [12.48, 41.9];
export const MILVIAN: Vec2 = [12.467, 41.935];
export const MILAN: Vec2 = [9.19, 45.46];
export const ADRIANOPLE: Vec2 = [26.56, 41.68];
export const CHRYSOPOLIS: Vec2 = [29.02, 41.02];
export const BYZANTIUM: Vec2 = [28.98, 41.01];
export const NICAEA: Vec2 = [29.72, 40.43];

/* ------------------------------------------------------------------ who held what */

// Constantine's share from 306: Britain, Gaul and the Rhine
export const WEST = ['britannia-south', 'britannia-north', 'gallia-belgica', 'gallia-lugdunensis', 'gallia-aquitania', 'gallia-narbonensis', 'germania-inferior', 'germania-superior'] as const;
// Spain, his by 312 (who held it in the years between is less sure, so the earlier map leaves it plain)
export const SPAIN = ['hispania-tarraconensis', 'hispania-interior', 'asturia-gallaecia', 'hispania-baetica', 'lusitania', 'mauretania-tingitana'] as const;
// Maxentius's from 306: Italy and Africa
export const ITALY_AFRICA = [
  'cisalpina',
  'venetia',
  'liguria',
  'etruria',
  'umbria',
  'picenum',
  'latium',
  'campania',
  'samnium',
  'apulia',
  'lucania-bruttium',
  'magna-graecia',
  'sicilia',
  'sardinia-corsica',
  'africa-proconsularis',
  'numidia',
] as const;
// what Licinius lost in 316
export const BALKANS = ['pannonia', 'dalmatia', 'moesia', 'macedonia', 'epirus', 'achaea', 'illyricum-north'] as const;
// and what he kept until 324
export const EAST = [
  'thracia',
  'asia',
  'bithynia-pontus',
  'galatia',
  'cappadocia',
  'lycia-pamphylia',
  'cilicia',
  'syria',
  'commagene',
  'judaea',
  'arabia-petraea',
  'osroene',
  'mesopotamia-north',
  'middle-euphrates',
  'aegyptus',
  'cyrenaica',
  'cyprus',
  'rhodes-aegean',
  'creta',
] as const;

/** highlights for a list of regions in one ink */
export function lands(ids: readonly string[], ink: NonNullable<LitSpec['ink']>, from: number, to?: number, pulse = false): LitSpec[] {
  return ids.map((region) => ({ target: { region }, from, ink, ...(to !== undefined ? { to } : {}), ...(pulse ? { pulse } : {}) }));
}
