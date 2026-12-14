// when each ancient writer the corpus cites was writing, [from, to] (negative is BCE), so a source
// can say how far it stands from its event: Polybius on Cannae about 70 years later, Livy about
// 200, Plutarch about 300. approximate by nature, and the reading says 'about'. a writer is only
// here if the dates are not in dispute (no Homer, no Plato's dialogues, no Justin) and the thing
// cited is writing (not Trajan's Column). a modern historian has no entry and gets no line.
// the name is the corpus's own `author`, and witnesses.test.ts fails on one no entry cites

import { witnessGap } from '../lib/timeWords';

export const WROTE: Readonly<Record<string, readonly [number, number]>> = {
  Aeschylus: [-472, -472],
  Pindar: [-498, -446],
  Herodotus: [-450, -425],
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
  'Dionysius of Halicarnassus': [-30, -7],
  Vitruvius: [-30, -20],
  Livy: [-27, 17],
  Strabo: [-20, 23],
  // the Res Gestae as he left it, in his seventy-sixth year
  Augustus: [13, 14],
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
  Pausanias: [150, 180],
  // the Institutes
  Gaius: [158, 164],
  Apuleius: [150, 180],
  Galen: [150, 210],
  Lucian: [160, 180],
  'Aulus Gellius': [160, 180],
  'Marcus Aurelius': [170, 180],
  Celsus: [170, 180],
  Athenaeus: [190, 230],
  'Cassius Dio': [200, 229],
  Herodian: [235, 250],
  Cyprian: [249, 258],
  Dexippus: [250, 275],
  'Shapur I': [260, 270],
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
  // the letters and prefaces of the years around the sack
  Jerome: [409, 414],
  'Ammianus Marcellinus': [380, 395],
  'John Chrysostom': [380, 407],
  Vegetius: [383, 450],
  // the City of God
  Augustine: [413, 426],
  Claudian: [395, 404],
  Macrobius: [400, 435],
  Possidius: [432, 437],
  'Prosper of Aquitaine': [433, 455],
  'Socrates Scholasticus': [435, 443],
  Sozomen: [439, 450],
  'Salvian of Marseille': [439, 451],
  Hydatius: [450, 469],
  // on the embassy to Attila in 449; the history came a generation on
  Priscus: [465, 480],
  'Sidonius Apollinaris': [455, 485],
  'Victor of Vita': [484, 489],
  Zosimus: [498, 518],
  Gildas: [510, 545],
  'Marcellinus Comes': [518, 534],
  'Anonymus Valesianus': [527, 550],
  // the Digest, compiled from jurists centuries older
  Justinian: [530, 533],
  Procopius: [540, 560],
  Jordanes: [551, 552],
};

// a work written at a known remove from the rest of its author's: looked up first, by how the
// citation begins. Cicero found Archimedes's tomb in 75 BCE and told of it thirty years on
const WORKS: Readonly<Record<string, readonly [number, number]>> = {
  'Cicero, Tusculan Disputations': [-45, -45],
  'Cicero, On the Republic': [-54, -51],
  'Cicero, Brutus': [-46, -46],
  'Josephus, Jewish Antiquities': [93, 94],
  // the lives of the emperors came before the Parallel Lives, under the Flavians
  'Plutarch, Galba': [79, 96],
  'Tacitus, Agricola': [98, 98],
  'Tacitus, Germania': [98, 98],
  'Eusebius, Life of Constantine': [337, 339],
  'Lactantius, On the Deaths of the Persecutors': [314, 315],
};

/** how far a source stands from an event of these years: 'about 70 years later', or '' */
export function writtenWhen(source: { author: string; work: string }, year: number, yearEnd?: number): string {
  const cited = `${source.author}, ${source.work}`;
  const work = Object.keys(WORKS).find((k) => cited.startsWith(k));
  const wrote = work ? WORKS[work] : WROTE[source.author];
  return wrote ? witnessGap(year, yearEnd, wrote) : '';
}

export const DATED_WORKS = Object.keys(WORKS);
