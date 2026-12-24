// what to call a corpus region at a given moment. the region names are Roman provinces, which
// is right once Rome holds them; before that (or while a rival does) a plain name fits better.
// shared by the globe and the flat map, and kept free of anything heavy

import type { ControlStatus, RegionId, RivalId } from '../types';

/** the world-layer family that stands for each of the corpus's rivals */
export const RIVAL_FAMILY: Record<RivalId, string> = {
  carthage: 'carthage',
  hellenistic: 'hellenistic',
  parthia: 'iranian',
  celtic: 'celtic',
  germanic: 'germanic',
  steppe: 'steppe',
};

export const LOCAL_NAME: Partial<Record<RegionId, string>> = {
  'africa-proconsularis': 'Africa',
  'gallia-narbonensis': 'Southern Gaul',
  'gallia-belgica': 'Belgic Gaul',
  'gallia-lugdunensis': 'Central Gaul',
  'hispania-baetica': 'Southern Iberia',
  'hispania-tarraconensis': 'Eastern Iberia',
  'hispania-interior': 'Celtiberia',
  // the Sueves' kingdom there, as Hydatius of Gallaecia calls the country
  'asturia-gallaecia': 'Gallaecia',
  'mauretania-caesariensis': 'Eastern Mauretania',
  'mauretania-tingitana': 'Western Mauretania',
  aegyptus: 'Egypt',
  achaea: 'Greece',
  macedonia: 'Macedon',
  thracia: 'Thrace',
  sicilia: 'Sicily',
  creta: 'Crete',
  'sardinia-corsica': 'Sardinia & Corsica',
  'lycia-pamphylia': 'Lycia & Pamphylia',
  'bithynia-pontus': 'Bithynia & Pontus',
  'germania-inferior': 'Lower Rhine',
  'germania-superior': 'Upper Rhine',
  'britannia-south': 'Britain',
  'britannia-north': 'Northern Britain',
  'arabia-petraea': 'Nabataea',
  asia: 'Western Anatolia',
  baleares: 'Balearic Islands',
};


// a few regions whose own name changed while Rome held them: [from year, name]
const LATER_NAME: Partial<Record<RegionId, [number, string][]>> = {
  // Cisalpine Gaul was folded into Italy in 42 BCE and stopped being a province at all
  cisalpina: [[-42, 'Northern Italy']],
};

// the three Gauls Caesar conquered were organized as provinces by Augustus from 27 BCE, and named
// then: before it the map's Gallia Lugdunensis in 52 BCE is Caesar's Gaul, by its plain name. the
// left bank of the Rhine was part of it, and has the Germanies' names from Drusus's campaigns on
const PROVINCE_FROM: Partial<Record<RegionId, number>> = {
  'gallia-lugdunensis': -27,
  'gallia-belgica': -27,
  'gallia-aquitania': -27,
  'germania-inferior': -12,
  'germania-superior': -12,
};
const EARLY_NAME: Partial<Record<RegionId, string>> = {
  'gallia-aquitania': 'Aquitania',
};

export function regionName(id: RegionId, status: ControlStatus | 'unshown', name: string, year?: number): string {
  // before Augustus's provinces, whoever holds the ground: the glass in 59 BCE and the line under it say the same
  const from = PROVINCE_FROM[id];
  if (year != null && from != null && year < from) return EARLY_NAME[id] ?? LOCAL_NAME[id] ?? name;
  // a client kingdom is no province yet: Egypt in 48 BCE, Nabataea before 106
  if (status.startsWith('rival') || status === 'client') return LOCAL_NAME[id] ?? name;
  let out = name;
  if (year != null) for (const [from, later] of LATER_NAME[id] ?? []) if (year >= from) out = later;
  return out;
}
