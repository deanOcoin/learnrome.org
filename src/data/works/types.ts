// what people built on the land, and the ways they wore across it: roads, the routes of trade,
// frontier walls, and the single works a traveller went to see. each is dated, so the globe draws
// it only in the years it was there. lighter than the corpus: a line or two each, with its sources

/** [lon, lat], WGS84, two or three decimals */
export type At = [number, number];

/** one stretch of a road, a route or a wall: the years it was there and its course */
export interface Stretch {
  /** the year it was opened, or first in use. negative = BCE, never 0 */
  from: number;
  /** the last year it was kept up or in use; left out when it outlasted the story (476 CE) */
  to?: number;
  /**
   * waypoints in order, the towns and stations along it. the globe joins them with straight
   * lines, so two neighbours are never so far apart that the line leaves the road's own country:
   * across a gulf it went round, over a range it skirted
   */
  path: At[];
  /** what this stretch is, where the work was built in stages: 'Capua to Beneventum' */
  course?: string;
  /** whether this stretch's years are approximate, where that differs from the work's own `approx` */
  approx?: boolean;
}

interface Base {
  /** stable kebab-case id, never renamed: 'via-appia' */
  id: string;
  /** the name it is best known by: 'Via Appia', 'The Royal Road', "Hadrian's Wall", 'The Pharos' */
  name: string;
  /** every date given is approximate: the card says 'about' */
  approx?: boolean;
  /**
   * how it came to be, where the card's own word is the wrong one, to stand before the year: for
   * a single work in place of 'built' ('worked from' for a mine, 'founded' for a library, 'buried'
   * for an army of clay); for a line in place of 'Built' ('Begun' for a road never finished)
   */
  made?: string;
  /** who built or ordered it, to follow 'by': 'the censor Appius Claudius Caecus' */
  by?: string;
  /** Rome's own work: drawn warm, as everything Roman is */
  rome?: boolean;
  /** 1 shows from the width of the Mediterranean, 2 from a province's, 3 only close in */
  rank: 1 | 2 | 3;
  /** one or two sentences in the voice of docs/content/VOICE.md: what it was, and why it mattered */
  note: string;
  /** ancient and modern, short form: 'Livy 9.29', 'Strabo 5.3.6' */
  sources: string[];
  /** the corpus event that is about it, where there is one: 'via-appia-312bce' */
  event?: string;
}

export interface LineWork extends Base {
  /** a road was built; a route is a way goods and people took, by land or sea, that nobody built */
  kind: 'road' | 'route' | 'wall';
  /** in the order they were opened. a road carried on in stages has a stretch for each */
  stretches: Stretch[];
  /** the whole of it in words, for the card: 'Rome to Brundisium' */
  course: string;
  /** its length in km, all stretches together, where a figure can be trusted */
  km?: number;
  /** a route that went by sea */
  sea?: boolean;
  /** what it is, where the kind's own words are too loose for the card: 'A sea crossing' */
  what?: string;
  /** whether the year it was given up is approximate, where that differs from `approx` */
  toApprox?: boolean;
  /** where its name stands on the globe; the middle of its first stretch when left out */
  label?: At;
}

export interface SiteWork extends Base {
  kind: 'site';
  /** what it was, as the card's first words: 'A lighthouse', 'A bridge over the Danube' */
  what: string;
  at: At;
  /**
   * the world place it stood in, by that place's id, where it stood in one ('alexandria' for the
   * Pharos). a city's dot and its name leave no room for a second mark beside them, so such a
   * work shows on the city itself: its dot changes while the work stands, and its card says so
   */
  in?: string;
  /** the year it was finished, or first stood. may be long before the story opens (the Great Pyramid) */
  from: number;
  /** the last year it stood, when it fell inside the story (to 476 CE) */
  to?: number;
  /** what became of it then, a sentence: 'An earthquake brought it down.' */
  end?: string;
  /** whether that last year is approximate, where it differs from `approx` (a harbor dated to about 200 BCE, destroyed in 146) */
  toApprox?: boolean;
}

export type Work = LineWork | SiteWork;
