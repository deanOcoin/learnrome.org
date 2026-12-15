// when each ancient writer the corpus cites was writing, [from, to] (negative is BCE), in that
// order, so a source can say how far it stands from its event: Polybius on Cannae about 70 years
// later, Livy about 200, Plutarch about 300. approximate by nature, and the reading says 'about'.
// a writer is here only where a round number can be trusted (no Homer, no Plato's dialogues, no
// Justin) and the thing cited is writing (not Trajan's Column). a modern historian has no entry
// and gets no line. the name is the corpus's own `author`, and writers.test.ts fails on one no
// entry cites

import { writingGap } from '../lib/timeWords';
import type { RomeEvent, Source } from '../types';

export const WROTE: Readonly<Record<string, readonly [number, number]>> = {
  Pindar: [-498, -446],
  Aeschylus: [-472, -472],
  Herodotus: [-440, -425],
  Thucydides: [-431, -400],
  Xenophon: [-380, -354],
  Demosthenes: [-351, -322],
  'Aristotle (attributed)': [-330, -322],
  'Cato the Elder': [-170, -149],
  // a hostage in Rome from 167; the writing began some years in
  Polybius: [-165, -119],
  Cicero: [-81, -43],
  'Diodorus Siculus': [-60, -30],
  Caesar: [-58, -44],
  'Unknown officer': [-47, -40],
  'Unknown soldier': [-45, -40],
  Sallust: [-44, -35],
  Virgil: [-42, -19],
  Horace: [-35, -8],
  Vitruvius: [-30, -20],
  'Dionysius of Halicarnassus': [-30, -7],
  Livy: [-27, 17],
  // the Res Gestae as he left it, in his seventy-sixth year
  Augustus: [13, 14],
  // the Geography as it stands was finished under Tiberius, whatever was drafted before
  Strabo: [17, 23],
  'Velleius Paterculus': [29, 30],
  Seneca: [41, 65],
  // under Claudius or under Vespasian: either way four centuries after Alexander
  'Quintus Curtius Rufus': [41, 79],
  Asconius: [54, 57],
  Petronius: [60, 66],
  'Pliny the Elder': [70, 79],
  Josephus: [75, 79],
  'The Vindolanda garrison': [85, 130],
  Plutarch: [96, 120],
  Frontinus: [97, 98],
  'Pliny the Younger': [97, 113],
  Tacitus: [98, 120],
  Suetonius: [119, 122],
  Arrian: [120, 160],
  'Simon bar Kosiba': [132, 135],
  'Aelius Aristides': [143, 155],
  Appian: [145, 165],
  Apuleius: [150, 180],
  Pausanias: [150, 180],
  Galen: [150, 210],
  // the Institutes
  Gaius: [158, 164],
  'Aulus Gellius': [160, 180],
  Lucian: [160, 180],
  Celsus: [170, 180],
  'Marcus Aurelius': [170, 180],
  Athenaeus: [190, 230],
  'Cassius Dio': [200, 229],
  Herodian: [244, 251],
  Cyprian: [249, 258],
  'Shapur I': [260, 270],
  // the Scythica ran down to Aurelian
  Dexippus: [270, 275],
  'Panegyrici Latini': [289, 321],
  Eusebius: [300, 325],
  'Diocletian and colleagues': [301, 301],
  Lactantius: [303, 311],
  // the laws as they were issued, from Constantine's to the year the code came out
  'Codex Theodosianus': [312, 438],
  Themistius: [350, 388],
  Julian: [355, 363],
  Athanasius: [356, 362],
  'Aurelius Victor': [358, 361],
  Eutropius: [364, 370],
  Symmachus: [364, 402],
  // it claims to be six men writing under Diocletian and Constantine; it is one, near 400
  'Historia Augusta': [370, 400],
  'Ammianus Marcellinus': [380, 395],
  'John Chrysostom': [380, 407],
  Vegetius: [383, 450],
  Claudian: [395, 404],
  Macrobius: [400, 435],
  // the letters and prefaces of the years around the sack
  Jerome: [409, 414],
  // the City of God
  Augustine: [413, 426],
  Possidius: [432, 437],
  'Prosper of Aquitaine': [433, 455],
  'Socrates Scholasticus': [435, 443],
  Sozomen: [439, 450],
  'Salvian of Marseille': [439, 451],
  'Sidonius Apollinaris': [455, 485],
  // on the embassy to Attila in 449; the history came a generation on
  Priscus: [465, 480],
  Hydatius: [468, 469],
  'Victor of Vita': [484, 489],
  Zosimus: [498, 518],
  Gildas: [510, 545],
  // the first edition, which is the one that holds 476 and 480
  'Marcellinus Comes': [518, 519],
  'Anonymus Valesianus': [527, 550],
  // the Digest, compiled from jurists centuries older
  Justinian: [530, 533],
  Procopius: [540, 560],
  Jordanes: [551, 552],
};

// a work written at a known remove from the rest of its author's: looked up first, by how the
// citation begins. Cicero found Archimedes's tomb in 75 BCE and told of it thirty years on.
// null for a work no one date can be put on, which then says nothing
const WORKS: Readonly<Record<string, readonly [number, number] | null>> = {
  'Xenophon, Memorabilia': null,
  'Demosthenes, Philippics': [-351, -341],
  'Cicero, On the Republic': [-54, -51],
  'Cicero, De Re Publica': [-54, -51],
  'Cicero, Brutus': [-46, -46],
  'Cicero, Tusculan Disputations': [-45, -45],
  'Sallust, The Conspiracy of Catiline': [-42, -41],
  // summaries made in the fourth century CE of books Livy wrote under Augustus: neither date is
  // theirs. the same for Zonaras's twelfth-century summary of Dio, where it is the thing cited;
  // Dio's own books that survive abridged are still his telling, and keep his date
  'Livy, Periochae': null,
  'Cassius Dio, Roman History (Zonaras epitome)': null,
  // the lives of the emperors came before the Parallel Lives, under the Flavians
  'Plutarch, Galba': [79, 96],
  'Josephus, Jewish Antiquities': [93, 94],
  'Tacitus, Agricola': [98, 98],
  'Tacitus, Germania': [98, 98],
  'Lactantius, On the Deaths of the Persecutors': [314, 315],
  'Eusebius, Life of Constantine': [337, 339],
  // the plea for the Altar of Victory, eight years before the law of 392 it is cited under
  'Symmachus, Relationes': [384, 385],
};

// a note that already says when its source was written, or how near it stood: 'he wrote seven
// centuries later', 'nearly contemporary', 'a fourth-century epitome', 'from the 360s'. the note's
// own words are the better ones, and a second figure beside them only quarrels with the first
const SAYS_WHEN =
  /\b(?:wr(?:ote|itten|iting)|composed|compiled|published|contemporar\w*|eyewitness\w*|at the time|after the fact|living memory|period itself|later|(?:years?|decades?|centur(?:y|ies)|generations?) (?:after|afterwards?|earlier|before|on|removed|old)|\w+-century|century (?:BCE|CE)|in \d+ (?:BCE|CE)|\d{2,4}s)\b/i;

// cited in an entry for something that happened long after it (Tacitus on Seneca's death, under
// the trial of Socrates; Livy and Cicero on what Rome took from Solon's laws in the 450s): the
// years from the entry are not how far the writer stood from what he tells
const OF_LATER: Readonly<Record<string, readonly string[]>> = {
  'solon-594bce': ['Livy', 'Cicero'],
  'parthenon-447bce': ['Suetonius'],
  'peloponnesian-war-431bce': ['Tacitus'],
  'socrates-399bce': ['Tacitus'],
  'alexandria-331bce': ['Suetonius'],
  'greek-doctors-219bce': ['Suetonius'],
  'delos-166bce': ['Appian'],
};

/** how far a source stands from the entry that cites it: 'about 70 years later'. '' for a writer not dated here, and where the source's note says it already */
export function writtenWhen(source: Source, entry: Pick<RomeEvent, 'year' | 'yearEnd' | 'dateNote'> & { id?: string }): string {
  if (source.note && SAYS_WHEN.test(source.note)) return '';
  if (entry.id && OF_LATER[entry.id]?.includes(source.author)) return '';
  const cited = `${source.author}, ${source.work}`;
  const work = Object.keys(WORKS).find((k) => cited.startsWith(k));
  const wrote = work ? WORKS[work] : WROTE[source.author];
  return wrote ? writingGap(entry.year, entry.yearEnd, wrote, entry.dateNote?.startsWith('c.')) : '';
}

export const DATED_WORKS = Object.keys(WORKS);
export const CITED_FOR_LATER = Object.entries(OF_LATER).flatMap(([id, authors]) => authors.map((author) => [id, author] as const));
