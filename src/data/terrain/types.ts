// the lay of the land under the names Rome gave it: the rivers its frontiers ran along, the seas
// it sailed, the ranges it crossed. none of it is dated: the Rhine was there throughout. the
// rivers' courses come from Natural Earth (scripts/build-rivers.mjs); everything said is written here

/** [lon, lat], WGS84, two or three decimals */
export type At = [number, number];

export interface River {
  /** stable kebab-case id, the ancient name: 'rhenus' */
  id: string;
  /** as Roman writers named it, or Greek ones where Rome never reached it: 'Rhenus' */
  name: string;
  /** what it is called now, to follow 'today': 'the Rhine'. the same as the name where the name never changed */
  today: string;
  /** where its name stands on the globe: a point on the river itself */
  label: At;
  /** 1 shows from the width of the Mediterranean, 2 from a province's, 3 only close in */
  rank: 1 | 2 | 3;
  /** one sentence in the voice of docs/content/VOICE.md: why it matters to this story */
  note: string;
  /** the names its lines carry in Natural Earth's rivers file, which the build takes */
  source: string[];
}

export interface Feature {
  /** stable kebab-case id: 'mare-adriaticum' */
  id: string;
  kind: 'sea' | 'strait' | 'range' | 'desert';
  /** what it is, where the kind's own word is too loose for the card: 'An ocean', 'A gulf' */
  word?: string;
  /** the first year the name is fair, where it is younger than the story ('our sea' is not a name of 1000 BCE); before it the globe leaves the feature unnamed */
  from?: number;
  /** as Roman writers named it: 'Mare Hadriaticum' */
  name: string;
  /** what it is called now, to follow 'today': 'the Adriatic Sea' */
  today: string;
  /** where its name stands: open water for a sea, the crest for a range */
  at: At;
  rank: 1 | 2 | 3;
  /** one sentence in the voice of docs/content/VOICE.md */
  note: string;
}
