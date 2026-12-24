// the time lens's authored stops: an entry, the state its lens opens on, where, and one plain line
// on what changed there. the screen is always the map at the entry, as the reading shows it, so a
// line says only what the map draws in the entry's own year and the lens's. every claim is checked
// against lensDiff in lens.test.ts; where the map's own choice overstates (a province drawn before
// it was organized), the line says what the map draws. a line is at most LINE_MAX characters, the
// four lines a laptop's glass holds, with any doubt beside the claim it qualifies, so no cut can
// leave the claim standing alone; what does not fit goes in the hedge or a note

import type { RegionId } from '../types';

/** the longest line the strip and the glass show whole on a 1280 by 800 laptop: about four lines */
export const LINE_MAX = 160;
/** and the longest a small phone's strip shows whole: two rows of an iPhone in Safari, three of a small one */
export const BRIEF_MAX = 112;

// the founding's note, kept wherever the glass shows Latium drawn as Rome's under the kings
const LATIUM = 'The map colors all of Latium for Rome from 753, a date worked out seven centuries later; the hill villages became one community slowly, and Rome’s hold on Latium came over generations.';

export interface LensPair {
  /** the entry whose reading opens on this lens: the screen is the map at that entry */
  event: string;
  /** the lens: an entry's id (its map, in its year) or a year (the map as it stood then) */
  lens: string | number;
  /** [lon, lat] of the circle's center */
  center: [number, number];
  /** the circle's radius in km, where the usual one is wrong for it */
  radiusKm?: number;
  /** what changed, as the strip under the lens says it */
  line: string;
  /** the same in fewer words, for a phone with less room, any doubt still beside its claim: at most BRIEF_MAX characters */
  brief?: string;
  /**
   * where the map's own choice for the entry overstates (a province drawn from the first year of a
   * war), what the strip keeps as a note while the entry is on the screen and the line is not this
   * pair's: whatever year the lens turns to, the map's color is still the entry's
   */
  hedge?: string;
}

export const LENS_PAIRS: LensPair[] = [
  {
    // the map colors all of Latium for Rome from the legend's date: the line says what it draws and
    // what the eighth century shows (regal.ts, the founding and the Iron Age villages; Alba Longa)
    event: 'rome-founding-753bce',
    lens: -770,
    center: [12.5, 41.9],
    line: 'Inside, 770 BCE: the Italic peoples, among them the hill villages that became Rome. Outside, 753 BCE: all of Latium drawn as Rome’s from the legend’s date.',
    brief: 'Inside, 770 BCE: the Italic peoples. Outside, 753 BCE: Latium drawn as Rome’s from the legend’s date.',
    hedge: LATIUM,
  },
  {
    event: 'dacian-wars-101ce',
    lens: 100,
    center: [23.31, 45.62],
    line: 'Inside, 100 CE: the Dacians. Outside, 101 CE: Dacia drawn as a Roman province from the first of two wars, which ended in 106.',
    brief: 'Inside, 100 CE: the Dacians. Outside, 101 CE: Dacia drawn as a Roman province, though it became one in 106.',
    hedge: 'The map draws Dacia as a Roman province from 101, the first year of the wars; it became one in 106, after the second.',
  },
  {
    event: 'aurelian-270ce',
    lens: 250,
    center: [23.31, 45.62],
    line: 'Inside, 250 CE: Dacia as a Roman province. Outside, 270 CE: Dacia lost to Rome, given up under Aurelian.',
  },
  {
    event: 'library-alexandria-285bce',
    lens: -335,
    center: [29.9, 31.2],
    line: 'Inside, 335 BCE: Egypt in the Achaemenid Empire, and no Alexandria. Outside, 285 BCE: the Ptolemaic Kingdom, Alexandria and its Library.',
    brief: 'Inside, 335 BCE: Achaemenid Egypt. Outside, 285 BCE: the Ptolemaic Kingdom, Alexandria and its Library.',
  },
  {
    event: 'bar-kokhba-132ce',
    lens: 60,
    center: [35.23, 31.78],
    radiusKm: 400,
    // the sources disagree on what set the revolt off (the entry's own reading): the colony is said
    // as Dio's cause, not as a dated fact, and first, so the doubt comes with the name
    line: 'Inside, 60 CE: Jerusalem, its Temple, Masada and Nabataea. Outside, 132 CE: Aelia Capitolina, the colony Dio blames for the revolt, with the Temple gone.',
    brief: 'Inside, 60 CE: Jerusalem and its Temple. Outside, 132 CE: Aelia Capitolina, which Dio blames for the revolt.',
    hedge: 'Our sources disagree about what set the revolt off: Dio blames the colony of Aelia Capitolina, the Historia Augusta a ban on circumcision.',
  },
  {
    event: 'gallic-empire-260ce',
    lens: 230,
    center: [8.7, 48.5],
    line: 'Inside, 230 CE: Gaul and the Rhine under Rome. Outside, 260 CE: the breakaway Gallic Empire, and the Agri Decumates lost to the Alamanni.',
    brief: 'Inside, 230 CE: Gaul and the Rhine under Rome. Outside, 260 CE: the breakaway Gallic Empire.',
  },
  {
    event: 'narbonensis-121bce',
    lens: -125,
    center: [5.37, 43.3],
    line: 'Inside, 125 BCE: the Gauls, the Ligurians and Massalia. Outside, 121 BCE: the province of Gallia Narbonensis and the new town of Aquae Sextiae.',
    brief: 'Inside, 125 BCE: the Gauls and Massalia. Outside, 121 BCE: the province of Gallia Narbonensis.',
  },
  {
    event: 'alesia-52bce',
    lens: 'gallic-wars-58bce',
    center: [4.5, 47.0],
    line: 'Inside, 58 BCE: Gaul contested as Caesar’s war began. Outside, 52 BCE: Gaul drawn as Roman to the Rhine, though Augustus organized its provinces only later.',
    brief: 'Inside, 58 BCE: Gaul contested. Outside, 52 BCE: Gaul drawn as Roman, though its provinces came with Augustus.',
    hedge: 'The map draws Gaul as Roman to the Rhine from 52 BCE, though the formal provinces had to wait for Augustus.',
  },
  {
    // the last land to change near here is Cisalpine Gaul's, which the map gives to Rome only in 146:
    // the glass said the north was Celtic in 147, and nothing of the war
    event: 'social-war-91bce',
    lens: 'cannae-216bce',
    center: [14.4, 41.6],
    line: 'Inside, 216 BCE: the south of Italy contested after Cannae. Outside, 91 BCE: all Italy drawn as Rome’s, though its allies were about to fight for citizenship.',
    brief: 'Inside, 216 BCE: southern Italy contested. Outside, 91 BCE: Italy drawn as Rome’s, its allies about to revolt.',
  },
  {
    // nor the Upper Rhine, Roman since Alesia, here: the war was over Cisalpine Gaul
    event: 'mutina-43bce',
    lens: -218,
    center: [10.93, 44.65],
    radiusKm: 300,
    line: 'Inside, 218 BCE: the Cisalpine Gauls, the Veneti and the Ligurians. Outside, 43 BCE: Gallia Cisalpina, which Antony besieged Decimus Brutus to take.',
    brief: 'Inside, 218 BCE: the Cisalpine Gauls. Outside, 43 BCE: Gallia Cisalpina, the province Antony fought to take.',
  },
  {
    // the map still draws a town in the year it ended: the lens shows the year after
    event: 'vesuvius-79ce',
    lens: 80,
    center: [14.49, 40.75],
    radiusKm: 200,
    line: 'Inside, 80 CE: Pompeii gone. Outside, 79 CE: Pompeii, in the year Vesuvius buried it and Herculaneum.',
  },
  {
    event: 'jerusalem-70ce',
    lens: 71,
    center: [35.23, 31.78],
    radiusKm: 400,
    line: 'Inside, 71 CE: Jerusalem without its Temple. Outside, 70 CE: the Second Temple, in the year Titus took the city and the Temple burned.',
    brief: 'Inside, 71 CE: Jerusalem without its Temple. Outside, 70 CE: the Second Temple, in the year it burned.',
  },
  {
    event: 'trajan-parthia-114ce',
    lens: 113,
    center: [44.58, 33.09],
    line: 'Inside, 113 CE: Mesopotamia under Parthia. Outside, 114 CE: Trajan’s conquests, marked as held only for a moment, since Hadrian gave them up in 117.',
    brief: 'Inside, 113 CE: Mesopotamia under Parthia. Outside, 114 CE: Trajan’s conquests, given up by Hadrian in 117.',
  },
  {
    event: 'teutoburg-9ce',
    lens: 5,
    center: [8.13, 52.4],
    line: 'Inside, 5 CE: Germania drawn as held by Rome, but not for long. Outside, 9 CE: the Germanic peoples hold it again after the Teutoburg Forest.',
    brief: 'Inside, 5 CE: Germania drawn as Roman, but not for long. Outside, 9 CE: the Germanic peoples hold it again.',
  },
  {
    // an entry with no one place of its own: the new power's heartland, where the map changes hands
    event: 'sassanids-224ce',
    lens: 223,
    center: [49.5, 31.5],
    radiusKm: 700,
    line: 'Inside, 223 CE: Persis, the old Achaemenid heartland. Outside, 224 CE: the Sasanian Empire, after Ardashir killed the last Arsacid ruler of Parthia.',
    brief: 'Inside, 223 CE: Persis, the old Achaemenid heartland. Outside, 224 CE: Ardashir’s Sasanian Empire.',
  },
  {
    event: 'constantinople-330ce',
    lens: 300,
    center: [28.98, 41.01],
    line: 'Inside, 300 CE: Byzantium. Outside, 330 CE: the same city, refounded as Constantinople.',
  },
  {
    event: 'britain-exit-410ce',
    lens: 300,
    center: [1.0, 50.5],
    line: 'Inside, 300 CE: Britain and northern Gaul under Rome. Outside, 410 CE: Britain and the Rhine lands lost to Rome, Gaul contested, and Lutetia called Parisius.',
    brief: 'Inside, 300 CE: Britain and northern Gaul under Rome. Outside, 410 CE: Britain no longer Roman, Gaul contested.',
  },
  {
    event: 'odoacer-476ce',
    lens: 470,
    center: [12.2, 44.42],
    line: 'Inside, 470 CE: Italy under a western emperor. Outside, 476 CE: the kingdom of Odoacer, with the same cities and roads.',
    brief: 'Inside, 470 CE: Italy under a western emperor. Outside, 476 CE: the kingdom of Odoacer.',
  },
  {
    event: 'scipio-spain-209bce',
    lens: 'hannibal-alps-218bce',
    center: [-0.98, 37.6],
    line: 'Inside, 218 BCE: southern and eastern Iberia under Carthage. Outside, 209 BCE: the same ground fought over, and Qart Hadasht taken by Rome as Carthago Nova.',
    brief: 'Inside, 218 BCE: southern Iberia under Carthage. Outside, 209 BCE: it is contested, Carthago Nova taken by Rome.',
  },
];

/**
 * where the map overstates, the note alone, with what it is about. the note follows the
 * overstatement: with a region and a span, the lens keeps it on any glass over that region while
 * either side draws it as Rome's in a year of the span, whatever the entry; with an entry and a
 * place alone, while that entry is on the screen and the place is under the glass. the entry is
 * also the reading's (hedgeOf)
 */
export interface LensHedge {
  /** the entry whose reading keeps the note */
  event?: string;
  /** [lon, lat] of the ground the note is about, for a note tied to its entry alone */
  center?: [number, number];
  /** the region the map draws as Rome's too early */
  region?: RegionId;
  /** the years, inclusive, in which that drawing overstates */
  from?: number;
  to?: number;
  /** the year it was Rome's in truth, where that is later than the note runs: a short sentence, which has no room for a note, does not put it forward before */
  truly?: number;
  hedge: string;
}

export const LENS_HEDGES: LensHedge[] = [
  {
    // a province on the map from 146; a province of its own only in 27 BCE (the historian's flag, on
    // Corinth in 146 and Athens in 86 alike)
    event: 'carthage-corinth-146bce',
    region: 'achaea',
    from: -146,
    to: -28,
    hedge: 'The map draws Achaea as a Roman province from 146; Greece was put under the watch of Macedonia’s governor, and Achaea became a province of its own only in 27 BCE.',
  },
  {
    // Latium is Rome's on the map from the legend's date, under every king (regal.ts runs to 509). its
    // towns were allies after them, until the Latin War
    region: 'latium',
    from: -753,
    to: -509,
    truly: -338,
    hedge: LATIUM,
  },
];

/** the note on where the map overstates for an entry, from its pair or its own hedge: for the reading as for the lens */
export function hedgeOf(eventId: string): string | null {
  return LENS_PAIRS.find((p) => p.event === eventId)?.hedge ?? LENS_HEDGES.find((h) => h.event === eventId)?.hedge ?? null;
}
