// the world beyond the authored Roman corpus: polities, places and how far the
// Mediterranean world could see. lighter detail than the 72 Roman regions, and
// the corpus always wins where it has an opinion (see docs/content/WORLD.md).

/** [lon, lat] pairs, WGS84, any winding. must not cross the antimeridian */
export type Ring = [number, number][];

/**
 * colour family. the first six share a hue with the Roman layer's rival
 * statuses, so the same power reads as one colour across both layers
 */
export type WorldFamily =
  | 'hellenistic' // Greek poleis, Macedon, the successor kingdoms, Greco-Bactria
  | 'iranian' // Medes, Achaemenids, Parthians, Sasanians
  | 'carthage' // Phoenician cities and Carthage
  | 'celtic' // Hallstatt and La Tène peoples, Celtiberians, Britons
  | 'iberian' // the peoples of Iberia and Aquitaine who weren't Celts: Iberians, Tartessos, the Cynetes, the Vascones and Aquitani, the Balearic islanders
  | 'germanic' // Germanic peoples and the successor kingdoms
  | 'steppe' // Cimmerians, Scythians, Sarmatians, Xiongnu, Xianbei, Huns
  | 'italic' // Etruscans, Samnites and other peoples of Italy before Rome took them
  | 'balkan' // Thracians, Getae and Dacians, Illyrians, Paeonians
  | 'near-eastern' // Assyria, Babylon, Urartu, Lydia, Phrygia, the Levantine kingdoms
  | 'nile' // pharaonic Egypt, Kush and Meroë, Aksum, the Nile and the Horn
  | 'african' // Numidia, Mauretania, the Garamantes, peoples south of the Sahara
  | 'arabian' // Saba, Himyar, Nabataea, the Arab kingdoms
  | 'indian' // the Mahajanapadas, Maurya, Satavahana, Gupta, the Tamil kingdoms
  | 'central-asian' // Sogdia, the Yuezhi and Kushans, the Tarim city-states
  | 'chinese' // Zhou, the Warring States, Qin, Han and their successors
  | 'east-asian' // Korea, Japan, Vietnam and the mainland south-east
  | 'americas' // the Americas
  | 'oceanic'; // Australia and the Pacific

/**
 * empire / kingdom / city-states draw with a firm edge. confederation and
 * peoples draw soft, because they were zones of peoples rather than states
 * with borders, and a hard line would claim more than anyone knows
 */
export type PolityKind = 'empire' | 'kingdom' | 'city-states' | 'confederation' | 'peoples';

export interface PolityPhase {
  /** first year of this shape, inclusive. negative = BCE, no year 0 */
  from: number;
  /** last year of this shape, inclusive */
  to: number;
  /**
   * seed outline(s). draw generously over open sea, the build clips to land.
   * never let a ring cross onto land you don't mean to include
   */
  rings: Ring[];
  /** held loosely: tributaries, protectorates, raiding grounds. drawn lighter */
  outer?: Ring[];
  /** what changed at the start of this phase, one short line */
  note?: string;
  /**
   * what to call the polity during this phase, when its usual name would be wrong
   * then: 'the Parthian kingdom' before there was an empire. omit to use the polity's
   */
  name?: string;
  /** label position override, otherwise the build picks the visual centre */
  label?: [number, number];
}

export interface WorldPolity {
  /** stable kebab-case id, never renamed: 'han', 'xiongnu', 'maurya' */
  id: string;
  /** conventional English name modern historians use: 'Han China', 'the Xiongnu' */
  name: string;
  /** what Greek or Roman writers called it, if they knew it: 'the Seres' */
  aka?: string;
  family: WorldFamily;
  kind: PolityKind;
  /** ordered, non-overlapping in time */
  phases: PolityPhase[];
  /**
   * year the Mediterranean world first had concrete knowledge of this people
   * or place. omit when it never did within the app's range
   */
  knownFrom?: number;
  /** 1 = the great powers, shown from far out. 3 = only when zoomed in */
  rank: 1 | 2 | 3;
  /** one to three sentences in the voice of docs/content/VOICE.md */
  summary: string;
  /** ancient and modern, short form: 'Sima Qian, Shiji 110', 'Strabo 11.8' */
  sources: string[];
}

export interface PlaceName {
  name: string;
  /** year this name took effect. omitted on the first entry = from the start */
  from?: number;
  /** why the name changed, one short line */
  note?: string;
}

export type PlaceKind = 'city' | 'port' | 'fort' | 'sanctuary' | 'site';

export interface WorldPlace {
  /** stable kebab-case id */
  id: string;
  /** [lon, lat], two decimals */
  at: [number, number];
  /** chronological */
  names: PlaceName[];
  /**
   * years the place existed as a settlement, inclusive, null = still standing
   * at the end of the range. omit when it stood throughout
   */
  spans?: [number, number | null][];
  /** 1 = capitals and great cities, 2 = major, 3 = minor */
  rank: 1 | 2 | 3;
  kind?: PlaceKind;
  /** modern name, for the tooltip */
  modern?: string;
  /** one line in the VOICE.md voice: why this place matters */
  note?: string;
  /** for places outside the Mediterranean world: when it first became known there */
  knownFrom?: number;
}

/**
 * one patch of the Mediterranean world's mental map. the known world at year Y
 * is the union of zones with knownFrom <= Y. zones cover land and sea
 */
export interface HorizonZone {
  id: string;
  /** the classical name: 'Serica', 'Thule', 'Aethiopia' */
  name: string;
  /** the modern gloss: 'the Tarim basin and northern China' */
  gloss: string;
  /** null = never known within the app's range */
  knownFrom: number | null;
  /** how word of it arrived, one or two sentences in the VOICE.md voice */
  how?: string;
  source?: string;
  rings: Ring[];
}

/** a checkpoint the world build asserts: who held this point in this year */
export interface WorldCheck {
  year: number;
  at: [number, number];
  /** polity id, or null for "nobody in the data" */
  expect: string | null;
  why: string;
}

/** what each authored region module exports */
export interface WorldModule {
  polities: WorldPolity[];
  places: WorldPlace[];
  checks: WorldCheck[];
}
