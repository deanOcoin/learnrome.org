import type { StyleId } from '../stage/script';

/**
 * the rulers: who ruled, when, how they came and went, and what their wars cost. types only.
 *
 * the measures that can be sorted (land, deaths) are estimates and say so: every number carries
 * what it counts, where it comes from and how far a historian trusts it, and a ruler with no
 * figure sorts last, never as nought.
 */

export type RulerEra =
  | 'kings' // Rome's kings, 753 to 509 BCE (tradition)
  | 'republic' // the Republic's men who ruled alone: Sulla, Caesar
  | 'greeks' // Philip, Alexander, Pyrrhus, Cleopatra
  | 'principate' // Augustus to the Severans
  | 'crisis' // 235 to 284
  | 'late' // Diocletian to Theodosius
  | 'west' // the West's last emperors, to 476
  | 'east'; // emperors at Constantinople, from 395, and the epilogue to 1453

export type Ending =
  | 'murdered'
  | 'battle'
  | 'natural'
  | 'suicide'
  | 'executed'
  | 'deposed'
  | 'abdicated'
  | 'legend'
  | 'unknown';

export interface Land {
  /** km2 taken from others during the reign; null when there is no fair figure */
  readonly gained: number | null;
  /** km2 given up or lost */
  readonly lost?: number | null;
  /** km2 won back from other Romans (a civil war's reunion is not a conquest) */
  readonly regained?: number | null;
  /** what was won or lost, in a line */
  readonly note: string;
  /** how the figure was reached and from what (published series, or a rough sum of provinces) */
  readonly basis: string;
  /** whether the land was won in the reign, before it (as a general: Caesar's Gaul), or both */
  readonly when?: 'reign' | 'before' | 'both';
}

export interface Deaths {
  /** the headline figure used to sort; null when the sources give none */
  readonly figure: number | null;
  /** the lowest and highest figures the sources or historians give for the same count, when they differ */
  readonly low?: number;
  readonly high?: number;
  /** what is counted: "the enemy dead in his Gallic war", "a massacre he ordered" */
  readonly counts: string;
  /** the ancient source: author, work, book and chapter */
  readonly source: string;
  /** what modern historians make of it */
  readonly modern: string;
  /** whether the deaths fall in the reign, before it (as a general), or both */
  readonly when: 'reign' | 'before' | 'both';
}

/** the features of a ruler's coin portrait, drawn by the kit */
export interface Coin {
  readonly beard: 'none' | 'stubble' | 'short' | 'full' | 'philosopher';
  readonly hair: 'short' | 'curls' | 'long' | 'bald' | 'veiled' | 'bun';
  readonly crown: 'none' | 'laurel' | 'diadem' | 'radiate' | 'helmet' | 'pearls' | 'lion' | 'elephant' | 'crown';
  readonly nose?: 'straight' | 'hooked' | 'snub';
  readonly age?: 'young' | 'grown' | 'old';
  readonly face?: 'lean' | 'round' | 'heavy';
  readonly woman?: boolean;
  /** the metal the coin is struck in */
  readonly metal?: 'gold' | 'silver' | 'bronze';
}

export interface Ruler {
  /** kebab-case and permanent: it is an address (/?r=, /rulers/<id>/) */
  readonly id: string;
  /** as an English reader knows them: 'Trajan' */
  readonly name: string;
  /** 'Marcus Ulpius Traianus' */
  readonly full?: string;
  /** other names a reader might search by, a few and certain: 'Octavian' for Augustus. search only, never shown */
  readonly aka?: readonly string[];
  /** 'king', 'emperor', 'emperor in the east', 'queen of Egypt', 'dictator'... (sentence case) */
  readonly role: string;
  /** where they ruled: 'Rome', 'the West', 'Constantinople', 'Macedon', 'Epirus', 'Egypt' */
  readonly realm: string;
  readonly era: RulerEra;
  /** years, BCE negative, never 0 */
  readonly from: number;
  readonly to: number;
  /** when the years mislead: 'June 68 to January 69' */
  readonly span?: string;
  /** how they came to power, in a sentence */
  readonly came: string;
  readonly ended: { readonly how: Ending; readonly line: string };
  /** the kings: what is told is tradition, not record */
  readonly legend?: boolean;
  /** featured rulers have a story and five or more questions; grey ones a short card */
  readonly tier: 'featured' | 'grey';
  /** the list's line: what they are remembered for */
  readonly line: string;
  /** grey: a little more, two or three sentences */
  readonly card?: string;
  readonly land?: Land;
  readonly deaths?: Deaths;
  /** corpus event ids in or about the reign, in time order */
  readonly events: readonly string[];
  /** the world layer's polity, for rulers outside Rome (Macedon, Egypt...) */
  readonly polity?: string;
  readonly coin: Coin;
  /** featured: the story's length and look */
  readonly story?: { readonly minutes: number; readonly style: StyleId };
  /** sons and partners folded into this entry */
  readonly with?: readonly string[];
  /** years the line under the year names someone under this entry beyond its own reign: a partner
   *  folded in ('Gordian II', 238), or the ruler himself in law (Julius Nepos, 476 to 480) */
  readonly lineYears?: readonly (readonly [name: string, from: number, to: number])[];
}

/** a question a reader might ask after the story, and its answer (*emphasis* allowed) */
export interface QA {
  readonly q: string;
  readonly a: string;
  /** corpus events the answer touches, to open on the globe */
  readonly events?: readonly string[];
}
