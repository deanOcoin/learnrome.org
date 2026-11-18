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


export function regionName(id: RegionId, status: ControlStatus | 'unshown', name: string): string {
  return status.startsWith('rival') ? (LOCAL_NAME[id] ?? name) : name;
}
